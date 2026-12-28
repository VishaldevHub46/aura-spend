import nodemailer from "nodemailer";
import { HttpError } from "./http.ts";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Dispatches a transactional 6-digit OTP email through Gmail SMTP (smtp.gmail.com)
 * using server-only GMAIL_USER and GMAIL_APP_PASSWORD environment variables.
 */
export async function sendOtpEmail(params: {
  recipientEmail: string;
  recipientName: string;
  otpCode: string;
  kind: "signup" | "resend";
}): Promise<void> {
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  const senderName =
    process.env.EMAIL_SENDER_NAME?.trim() || "AuraSpend Vault";

  if (!gmailUser || !gmailAppPassword) {
    throw new HttpError(
      503,
      "Gmail SMTP credentials are missing. Set server-only GMAIL_USER and GMAIL_APP_PASSWORD in .env.local (or Vercel Environment Variables).",
      "gmail_smtp_not_configured"
    );
  }

  const smtpHost = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpSecure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : smtpPort === 465;

  if (smtpHost === "smtp.gmail.com" && gmailAppPassword.length !== 16) {
    throw new HttpError(
      502,
      `GMAIL_APP_PASSWORD must be a 16-character Google App Password (currently ${gmailAppPassword.length} chars — regular Gmail account passwords are rejected by smtp.gmail.com). Enable 2-Step Verification and generate one at https://myaccount.google.com/apppasswords.`,
      "gmail_app_password_invalid"
    );
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: gmailUser,
      pass: gmailAppPassword,
    },
  });

  const subject =
    params.kind === "resend"
      ? "Your new AuraSpend verification code"
      : "Verify your AuraSpend account";
  const headline = "Confirm your private ledger email";
  const intro =
    "Enter this 6-digit one-time code in AuraSpend within 10 minutes to finish creating your account, then log in with your password.";

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:32px 16px;background-color:#e8ecf2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background-color:#f2f5f9;border:1px solid #c4cddb;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:20px 28px;background-color:#0f172a;color:#f8fafc;">
          <span style="font-size:13px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;">AuraSpend Vault</span>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <h1 style="margin:0 0 10px;font-size:20px;font-weight:700;color:#0f172a;">${escapeHtml(headline)}</h1>
          <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#334155;">${escapeHtml(intro)}</p>
          <div style="margin:0 0 22px;padding:18px 20px;background-color:#f8fafc;border:1px solid #c4cddb;border-radius:10px;text-align:center;">
            <span style="display:block;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#475569;margin-bottom:8px;">One-Time Verification Code</span>
            <span style="font-family:'SFMono-Regular',Consolas,monospace;font-size:32px;font-weight:700;letter-spacing:0.28em;color:#1d4ed8;">${escapeHtml(params.otpCode)}</span>
          </div>
          <p style="margin:24px 0 0;font-size:11px;color:#475569;border-top:1px solid #c4cddb;padding-top:14px;">Sent for ${escapeHtml(params.recipientName || "Private Ledger")}. If you did not request this verification, you can safely ignore this message.</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `${headline}\n\n${intro}\n\nVerification OTP: ${params.otpCode}\n\nValid for 10 minutes.\n`;

  try {
    await transporter.sendMail({
      from: `"${senderName.replace(/"/g, "")}" <${gmailUser}>`,
      to: params.recipientEmail,
      subject,
      text,
      html,
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : "SMTP delivery failed.";
    if (raw.includes("535") || /invalid login|eauth|badcredentials/i.test(raw)) {
      throw new HttpError(
        502,
        "Gmail SMTP authentication failed. Verify GMAIL_USER and a valid 16-character Google App Password (with 2-Step Verification enabled).",
        "gmail_smtp_auth_failed"
      );
    }
    throw new HttpError(
      502,
      `Email delivery failed: ${raw.slice(0, 140)}`,
      "smtp_delivery_failed"
    );
  }
}
