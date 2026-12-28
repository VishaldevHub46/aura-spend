import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Connect, type Plugin } from "vite";
import authHandler from "./api/auth/[action].ts";
import ledgerHandler from "./api/ledger/[resource].ts";

const PROJECT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SERVER_ENV_KEYS = [
  "GMAIL_USER",
  "GMAIL_APP_PASSWORD",
  "EMAIL_SENDER_NAME",
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_SECURE",
  "DATABASE_URL",
  "AUTH_SESSION_SECRET",
] as const;

function syncServerEnv(mode: string): void {
  const envVars = loadEnv(mode, PROJECT_DIR, "");
  for (const key of SERVER_ENV_KEYS) {
    const val = envVars[key]?.trim();
    if (val) {
      process.env[key] = val;
    }
  }
}

function attachApiMiddleware(middlewares: Connect.Server, mode: string): void {
  middlewares.use((req: IncomingMessage, res: ServerResponse, next) => {
    const pathname = new URL(req.url ?? "/", "http://localhost").pathname;
    if (!pathname.startsWith("/api/")) {
      next();
      return;
    }

    // Re-read .env.local on local /api/* calls so edits take effect without restarting Vite
    syncServerEnv(mode);

    if (pathname.startsWith("/api/auth/")) {
      void authHandler(req, res).catch((err) => {
        if (!res.writableEnded) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : "Auth handler failure.",
            })
          );
        }
      });
      return;
    }

    if (pathname.startsWith("/api/ledger/")) {
      void ledgerHandler(req, res).catch((err) => {
        if (!res.writableEnded) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(
            JSON.stringify({
              error:
                err instanceof Error ? err.message : "Ledger handler failure.",
            })
          );
        }
      });
      return;
    }

    next();
  });
}

function auraspendApiPlugin(): Plugin {
  let activeMode = "development";
  return {
    name: "auraspend-vercel-api-dev",
    config(_, { mode }) {
      activeMode = mode;
      syncServerEnv(mode);
    },
    configureServer(server) {
      attachApiMiddleware(server.middlewares, activeMode);
    },
    configurePreviewServer(server) {
      attachApiMiddleware(server.middlewares, activeMode);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), auraspendApiPlugin()],
});
