import { TypeCompiler } from "@sinclair/typebox/compiler";
import { Elysia } from "elysia";
import type { Env } from "../config/env";
import { contactSchema, normalizeEnquiry } from "../schemas/contact";
import { MailError, type SendEnquiry } from "../services/mailer";
import { createOnce } from "../utils/once";
import { readJson } from "../utils/read-json";
import { createRateLimiter } from "../utils/rate-limiter";

/** Faster than anyone can fill in the form. */
const MIN_ELAPSED_MS = 2500;
const MAX_BODY_BYTES = 24_000;
const TEN_MINUTES = 10 * 60_000;

const bodyCheck = TypeCompiler.Compile(contactSchema);

export interface ContactOptions {
  env: Pick<Env, "allowedOrigins" | "trustProxy">;
  /** Null when SMTP is not configured. */
  send: SendEnquiry | null;
  now?: () => number;
}

export const contactRoutes = ({ env, send, now }: ContactOptions) => {
  const perVisitor = createRateLimiter({ limit: 5, windowMs: TEN_MINUTES, now });
  // Protects the mailbox and Gmail's daily quota from many addresses at once.
  const overall = createRateLimiter({ limit: 60, windowMs: TEN_MINUTES, now });
  const once = createOnce();

  return new Elysia({ name: "contact" }).post(
    "/api/contact",
    async ({ request, server, set, status }) => {
      set.headers["cache-control"] = "no-store";

      const origin = request.headers.get("origin");
      if (origin && !env.allowedOrigins.includes(origin)) {
        return status(403, { error: "This origin is not allowed.", code: "forbidden" });
      }
      const body = await readJson(request, MAX_BODY_BYTES);
      if (!bodyCheck.Check(body)) return status(400, { error: "Invalid request", code: "invalid" });

      if (body.website) return status(400, { error: "Your enquiry could not be accepted.", code: "rejected" });
      if (body.elapsedMs < MIN_ELAPSED_MS) {
        return status(400, { error: "That was very quick. Please try again in a moment.", code: "too_fast" });
      }

      const { enquiry, errors } = normalizeEnquiry(body);
      if (Object.keys(errors).length > 0) {
        return status(422, { error: "Please check the highlighted fields.", code: "invalid", fields: errors });
      }
      if (!send) {
        return status(503, { error: "Enquiries are not available right now.", code: "unavailable" });
      }

      // x-real-ip is only trustworthy where the platform overwrites it. Elsewhere use the socket.
      const visitor =
        (env.trustProxy ? request.headers.get("x-real-ip") : server?.requestIP(request)?.address) ?? "unknown";
      const wait = perVisitor.take(visitor) || overall.take("all");
      if (wait > 0) {
        set.headers["retry-after"] = String(wait);
        return status(429, { error: "Too many enquiries. Please try again later.", code: "rate_limited" });
      }

      try {
        await once(body.requestId, () => send(enquiry));
      } catch (error) {
        console.error("Contact email failed:", error instanceof MailError ? error.code : "EUNKNOWN");
        return status(502, { error: "Your enquiry could not be delivered. Please try again.", code: "delivery_failed" });
      }
      return { ok: true };
    },
    {
      // The body is read by hand so its size, type and origin are checked before it is parsed.
      parse: "none",
    },
  );
};
