import { Elysia } from "elysia";
import type { Env } from "./config/env";
import { corsPolicy } from "./plugins/cors";
import { contactRoutes, type ContactOptions } from "./routes/contact";
import { healthRoutes } from "./routes/health";
import { createMailer } from "./services/mailer";
import { RequestError } from "./utils/read-json";

/** Builds the app without binding a port. Tests pass their own mailer and clock. */
export const createApp = (
  env: Env,
  { send = env.smtp && createMailer(env.smtp), now }: Partial<Pick<ContactOptions, "send" | "now">> = {},
) =>
  new Elysia()
    .use(corsPolicy(env.allowedOrigins))
    // Global, so it also covers the instance index.ts wraps around this one for Vercel.
    .onError({ as: "global" }, ({ code, error, set }) => {
      if (code === "NOT_FOUND") {
        set.status = 404;
        return { error: "Not found", code: "not_found" };
      }
      if (code === "VALIDATION" || code === "PARSE") {
        set.status = 400;
        return { error: "Invalid request", code: "invalid" };
      }
      if (error instanceof RequestError) {
        set.status = error.status;
        return { error: error.message, code: error.code };
      }
      // Log the error class only: messages can contain visitor data or connection details.
      console.error("Unhandled error:", error instanceof Error ? error.name : "unknown");
      set.status = 500;
      return { error: "Something went wrong", code: "internal" };
    })
    .use(healthRoutes)
    .use(contactRoutes({ env, send, now }));
