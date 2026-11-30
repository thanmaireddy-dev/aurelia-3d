import { createTransport } from "nodemailer";
import type { SmtpConfig } from "../config/env";
import type { Enquiry } from "../schemas/contact";
import { renderEnquiry } from "./enquiry-email";

/** Resolves only once the SMTP server has accepted the message for the receiver. */
export type SendEnquiry = (enquiry: Enquiry) => Promise<void>;

/** Carries a safe code for logs. SMTP error messages can contain addresses, so they are dropped. */
export class MailError extends Error {
  constructor(readonly code: string) {
    super("Email delivery failed");
    this.name = "MailError";
  }
}

interface MailerOptions {
  /** For tests against a local server. Never set in production. */
  allowInsecure?: boolean;
  timeoutMs?: number;
}

export function createMailer(config: SmtpConfig, options: MailerOptions = {}): SendEnquiry {
  const timeout = options.timeoutMs ?? 10_000;
  const transport = createTransport({
    host: config.host,
    port: config.port,
    // Port 465 is TLS from the first byte. Any other port must upgrade with STARTTLS before login.
    secure: config.port === 465,
    requireTLS: config.port !== 465 && !options.allowInsecure,
    ignoreTLS: options.allowInsecure ?? false,
    auth: { user: config.user, pass: config.pass },
    connectionTimeout: timeout,
    greetingTimeout: timeout,
    socketTimeout: timeout,
  });

  return async (enquiry) => {
    const { subject, text, html } = renderEnquiry(enquiry);
    try {
      const result = await transport.sendMail({
        // The sender must be our own mailbox: forging the visitor's address would fail SPF and DMARC.
        from: { name: "AURELIA Enquiries", address: config.user },
        to: config.receiver,
        replyTo: { name: enquiry.name, address: enquiry.email },
        subject,
        text,
        html,
        disableFileAccess: true,
        disableUrlAccess: true,
      });
      if (result.accepted.length === 0) throw new MailError("ENOTACCEPTED");
    } catch (error) {
      if (error instanceof MailError) throw error;
      const code = (error as { code?: unknown }).code;
      throw new MailError(typeof code === "string" && /^[A-Z_0-9]{1,40}$/.test(code) ? code : "EUNKNOWN");
    }
  };
}
