import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

interface HookUser {
  email: string;
  new_email?: string;
}

interface HookEmailData {
  token: string;
  token_hash: string;
  redirect_to: string;
  email_action_type: string;
  site_url: string;
  token_new?: string;
  token_hash_new?: string;
}

interface ActionCopy {
  subject: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
}

const ACTION_COPY: Record<string, ActionCopy> = {
  signup: {
    subject: "Your AuraSpend verification code",
    headline: "Verify your private ledger account",
    subtitle:
      "Enter this 6-digit code in AuraSpend to complete account verification.",
    ctaLabel: "Confirm Email Address",
  },
  recovery: {
    subject: "Reset your AuraSpend password",
    headline: "Password recovery verification",
    subtitle: "Use this one-time code to reset your AuraSpend password.",
    ctaLabel: "Reset Password",
  },
  magiclink: {
    subject: "Your AuraSpend login verification code",
    headline: "Login verification code",
    subtitle: "Enter this code to authenticate into AuraSpend.",
    ctaLabel: "Verify Login",
  },
  email_change: {
    subject: "Confirm your updated AuraSpend email",
    headline: "Confirm email change",
    subtitle: "Use this verification code to confirm your email address update.",
    ctaLabel: "Confirm Email Update",
  },
  reauthentication: {
    subject: "AuraSpend security confirmation code",
    headline: "Confirm sensitive action",
    subtitle: "Enter this security code to confirm your account action.",
    ctaLabel: "Verify Action",
  },
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildVerifyUrl(
  baseUrl: string,
  tokenHash: string,
  actionType: string,
  redirectTo: string
): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const params = new URLSearchParams({
    token: tokenHash,
    type: actionType,
  });
  if (redirectTo) {
    params.set("redirect_to", redirectTo);
  }
  return `${cleanBase}/auth/v1/verify?${params.toString()}`;
}

async function sendViaBrevo(params: {
  apiKey: string;
  senderEmail: string;
  senderName: string;
  recipientEmail: string;
  subject: string;
  headline: string;
  subtitle: string;
  otpCode: string;
  verifyUrl: string;
  ctaLabel: string;
}): Promise<void> {
  const {
    apiKey,
    senderEmail,
    senderName,
    recipientEmail,
    subject,
    headline,
    subtitle,
    otpCode,
    verifyUrl,
    ctaLabel,
  } = params;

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
          <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#334155;">${escapeHtml(subtitle)}</p>
          <div style="margin:0 0 22px;padding:18px 20px;background-color:#f8fafc;border:1px solid #c4cddb;border-radius:10px;text-align:center;">
            <span style="display:block;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#475569;margin-bottom:8px;">One-Time Verification Code</span>
            <span style="font-family:'SFMono-Regular',Consolas,monospace;font-size:32px;font-weight:700;letter-spacing:0.26em;color:#1d4ed8;">${escapeHtml(otpCode)}</span>
          </div>
          <p style="margin:0 0 18px;font-size:13px;line-height:1.5;color:#475569;">Or confirm directly via secure link:</p>
          <a href="${escapeHtml(verifyUrl)}" style="display:inline-block;padding:11px 20px;background-color:#0f172a;color:#f8fafc;text-decoration:none;border-radius:8px;font-size:13px;font-weight:700;">${escapeHtml(ctaLabel)}</a>
          <p style="margin:24px 0 0;font-size:11px;color:#475569;border-top:1px solid #c4cddb;padding-top:14px;">If you did not request this code, ignore this message safely.</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const textContent = `${headline}\n\n${subtitle}\n\nVerification OTP: ${otpCode}\n\nDirect Link: ${verifyUrl}\n`;

  const response = await fetch(BREVO_ENDPOINT, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: recipientEmail }],
      subject,
      htmlContent,
      textContent,
    }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Brevo API error (${response.status}): ${errBody.slice(0, 240)}`);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const rawHookSecret = Deno.env.get("SEND_EMAIL_HOOK_SECRET")?.trim();
  const brevoApiKey = Deno.env.get("BREVO_API_KEY")?.trim();
  const senderEmail = Deno.env.get("BREVO_SENDER_EMAIL")?.trim();
  const senderName =
    Deno.env.get("BREVO_SENDER_NAME")?.trim() || "AuraSpend Vault";

  if (!rawHookSecret || !brevoApiKey || !senderEmail) {
    return new Response(
      JSON.stringify({
        error:
          "Missing SEND_EMAIL_HOOK_SECRET, BREVO_API_KEY, or BREVO_SENDER_EMAIL secret.",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const hookSecret = rawHookSecret.replace("v1,whsec_", "");
  const payload = await req.text();
  const headers = Object.fromEntries(req.headers);

  let event: { user: HookUser; email_data: HookEmailData };
  try {
    const wh = new Webhook(hookSecret);
    event = wh.verify(payload, headers) as {
      user: HookUser;
      email_data: HookEmailData;
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Invalid webhook signature";
    return new Response(JSON.stringify({ error: message }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const { user, email_data } = event;
    const actionType = email_data.email_action_type || "signup";
    const copy = ACTION_COPY[actionType] ?? ACTION_COPY.signup;
    const authBaseUrl = Deno.env.get("SUPABASE_URL")?.trim() || email_data.site_url;

    const dispatches: Array<{
      recipientEmail: string;
      otpCode: string;
      tokenHash: string;
    }> = [];

    if (
      actionType === "email_change" &&
      user.new_email &&
      email_data.token_new &&
      email_data.token_hash_new
    ) {
      // Supabase Secure Email Change reverses _new token_hash pairs
      dispatches.push({
        recipientEmail: user.email,
        otpCode: email_data.token,
        tokenHash: email_data.token_hash_new,
      });
      dispatches.push({
        recipientEmail: user.new_email,
        otpCode: email_data.token_new,
        tokenHash: email_data.token_hash,
      });
    } else {
      const targetEmail =
        actionType === "email_change" && user.new_email
          ? user.new_email
          : user.email;
      dispatches.push({
        recipientEmail: targetEmail,
        otpCode: email_data.token || email_data.token_new || "",
        tokenHash: email_data.token_hash || email_data.token_hash_new || "",
      });
    }

    for (const item of dispatches) {
      await sendViaBrevo({
        apiKey: brevoApiKey,
        senderEmail,
        senderName,
        recipientEmail: item.recipientEmail,
        subject: copy.subject,
        headline: copy.headline,
        subtitle: copy.subtitle,
        otpCode: item.otpCode,
        verifyUrl: buildVerifyUrl(
          authBaseUrl,
          item.tokenHash,
          actionType,
          email_data.redirect_to
        ),
        ctaLabel: copy.ctaLabel,
      });
    }

    return new Response(JSON.stringify({}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Email dispatch failed";
    return new Response(JSON.stringify({ error: message }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }
});
