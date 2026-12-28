import type { IncomingMessage, ServerResponse } from "node:http";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Connect, type Plugin } from "vite";
import authHandler from "./api/auth/[action].ts";
import ledgerHandler from "./api/ledger/[resource].ts";

function attachApiMiddleware(middlewares: Connect.Server): void {
  middlewares.use((req: IncomingMessage, res: ServerResponse, next) => {
    const pathname = new URL(req.url ?? "/", "http://localhost").pathname;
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
  return {
    name: "auraspend-vercel-api-dev",
    config(_, { mode }) {
      const envVars = loadEnv(mode, process.cwd(), "");
      for (const [key, value] of Object.entries(envVars)) {
        if (!process.env[key]) {
          process.env[key] = value;
        }
      }
    },
    configureServer(server) {
      attachApiMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachApiMiddleware(server.middlewares);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), auraspendApiPlugin()],
});
