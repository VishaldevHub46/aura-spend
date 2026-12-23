import { useEffect, useRef, useState } from "react";
import { ShieldAlert } from "lucide-react";

interface GoogleAccountsIdApi {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: "outline" | "filled_black" | "filled_blue";
      size?: "large" | "medium" | "small";
      text?: "signin_with" | "signup_with" | "continue_with";
      shape?: "rectangular" | "pill";
      width?: number;
    }
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsIdApi;
      };
    };
  }
}

interface GoogleAuthButtonProps {
  mode: "login" | "signup";
  colorMode: "light" | "dark";
  onCredential: (credentialJwt: string) => void;
}

const GIS_SCRIPT_SRC = "https://accounts.google.com/gsi/client";

/**
 * Official Google Identity Services (GIS) Sign-In button wrapper.
 * Requires VITE_GOOGLE_CLIENT_ID in environment config; never spoofs or bypasses Google Auth.
 */
export function GoogleAuthButton({
  mode,
  colorMode,
  onCredential,
}: GoogleAuthButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onCredential);
  const [scriptError, setScriptError] = useState(false);
  const clientId = (
    import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
  )?.trim();

  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;

    const initializeGoogleButton = () => {
      const idApi = window.google?.accounts?.id;
      const container = containerRef.current;
      if (!idApi || !container || cancelled) return;

      container.innerHTML = "";
      idApi.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response.credential) {
            callbackRef.current(response.credential);
          }
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      idApi.renderButton(container, {
        theme: colorMode === "dark" ? "filled_black" : "outline",
        size: "large",
        text: mode === "signup" ? "signup_with" : "signin_with",
        shape: "rectangular",
        width: 340,
      });
    };

    if (window.google?.accounts?.id) {
      initializeGoogleButton();
      return () => {
        cancelled = true;
      };
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GIS_SCRIPT_SRC}"]`
    );
    if (existing) {
      existing.addEventListener("load", initializeGoogleButton);
      return () => {
        cancelled = true;
        existing.removeEventListener("load", initializeGoogleButton);
      };
    }

    const script = document.createElement("script");
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogleButton;
    script.onerror = () => {
      if (!cancelled) setScriptError(true);
    };
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [clientId, mode, colorMode]);

  if (!clientId) {
    return (
      <div className="rounded-lg border border-(--border-hairline) bg-(--bg-canvas) px-4 py-3 text-left">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-(--accent)" />
          <div className="space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-wider text-(--text-primary)">
              Google Auth Requires Client ID
            </p>
            <p className="text-xs leading-relaxed text-(--text-secondary)">
              Set{" "}
              <code className="font-mono text-[11px] text-(--accent)">
                VITE_GOOGLE_CLIENT_ID
              </code>{" "}
              in{" "}
              <code className="font-mono text-[11px] text-(--text-primary)">
                .env.local
              </code>{" "}
              to enable live Google Identity verification.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (scriptError) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-(--danger)/30 bg-(--danger-soft) px-3 py-2 text-xs text-(--danger)"
      >
        Unable to load Google Identity script. Check network access and reload.
      </p>
    );
  }

  return (
    <div className="flex min-h-[44px] w-full items-center justify-center overflow-hidden rounded-lg border border-(--border-hairline) bg-(--bg-canvas) p-1">
      <div ref={containerRef} className="flex justify-center" />
    </div>
  );
}
