import { HttpError } from "./http.ts";

const BREVO_EMAIL_API = "https://api.brevo.com/v3/smtp/email";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Dispatches a transactional 6-digit OTP email via Brevo v3 API using server-only secrets.
 * Never reads or exposes VITE_* client environment variables.
 */
export async function sendBrevoOtpEmail(params: {
  recipientEmail: string;
  recipientName: string;
  otpCode: string;
  kind: "signup" | "resend";
}): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
  const senderName =
    process.env.BREVO_SENDER_NAME?.trim() || "AuraSpend Vault";

  if (!apiKey || !senderEmail) {
    throw new HttpError(
      503,
      "Brevo email credentials are missing. Set server-only BREVO_API_KEY and BREVO_SENDER_EMAIL in .env.local (or Vercel Environment Variables).",
      "brevo_not_configured"
    );
  }

  const subject =
    params.kind === "resend"
      ? "Your new AuraSpend verification code"
      : "Verify your AuraSpend account";
  const headline = "Confirm your private ledger email";
  const intro =
    "Enter this 6-digit one-time code in AuraSpend within 10 minutes to finish creating your account, then log in with your password.";

  const htmlContent = `<!DOCTYPE html>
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

  const textContent = `${headline}\n\n${intro}\n\nVerification OTP: ${params.otpCode}\n\nValid for 10 minutes.\n`;

  const response = await fetch(BREVO_EMAIL_API, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: params.recipientEmail, name: params.recipientName }],
      subject,
      htmlContent,
      textContent,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    if (response.status === 401 || response.status === 403) {
      throw new HttpError(
        502,
        "Brevo rejected the API key or sender address. Verify BREVO_API_KEY and BREVO_SENDER_EMAIL in your Brevo dashboard.",
        "brevo_auth_error"
      );
    }
    throw new HttpError(
      502,
      `Brevo email dispatch failed (HTTP ${response.status})${errText ? `: ${errText.slice(0, 140)}` : "."}`,
      "brevo_delivery_failed"
    );
  }
}
