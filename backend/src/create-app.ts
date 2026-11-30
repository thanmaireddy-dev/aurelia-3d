import { Elysia } from "elysia";
import type { Env } from "./config/env";
import { corsPolicy } from "./plugins/cors";
import { healthRoutes } from "./routes/health";

/** Builds the app without binding a port, so tests can call `app.handle()` directly. */
export const createApp = (env: Env) =>
  new Elysia()
    .use(corsPolicy(env.allowedOrigins))
    .onError(({ code, error, set }) => {
      if (code === "NOT_FOUND") {
        set.status = 404;
        return { error: "Not found" };
      }
      if (code === "VALIDATION" || code === "PARSE") {
        set.status = 400;
        return { error: "Invalid request" };
      }
      // Log the error class only: messages can contain visitor data or connection details.
      console.error("Unhandled error:", error instanceof Error ? error.name : "unknown");
      set.status = 500;
      return { error: "Something went wrong" };
    })
    .use(healthRoutes);
