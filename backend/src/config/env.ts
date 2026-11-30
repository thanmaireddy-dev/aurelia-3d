export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  receiver: string;
}

export interface Env {
  port: number;
  allowedOrigins: string[];
  /** Null when no SMTP variable is set: the API runs, and contact requests answer 503. */
  smtp: SmtpConfig | null;
  /** True on Vercel, where the platform overwrites the client IP header and it can be trusted. */
  trustProxy: boolean;
}

type Source = Record<string, string | undefined>;

/** Parses and validates configuration, failing at startup rather than mid-request. */
export function loadEnv(source: Source = process.env): Env {
  const allowedOrigins = (source.FRONTEND_URL ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .map(toOrigin);
  if (allowedOrigins.length === 0) {
    throw new Error("FRONTEND_URL must contain at least one origin");
  }

  return {
    port: toPort("PORT", source.PORT ?? "3001"),
    allowedOrigins,
    smtp: loadSmtp(source),
    trustProxy: Boolean(source.VERCEL),
  };
}

function loadSmtp(source: Source): SmtpConfig | null {
  const names = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "CONTACT_RECEIVER"] as const;
  const read = (name: (typeof names)[number]) => source[name]?.trim() ?? "";

  // Half a configuration is always a mistake. Messages name the variable and never its value.
  const missing = names.filter((name) => !read(name));
  if (missing.length === names.length) return null;
  if (missing.length > 0) throw new Error(`Incomplete SMTP configuration, missing: ${missing.join(", ")}`);
  const placeholder = names.find((name) => read(name).startsWith("your-"));
  if (placeholder) throw new Error(`${placeholder} still holds the example placeholder`);

  return {
    host: read("SMTP_HOST"),
    port: toPort("SMTP_PORT", read("SMTP_PORT")),
    user: read("SMTP_USER"),
    // Google displays app passwords in groups of four separated by spaces.
    pass: read("SMTP_HOST") === "smtp.gmail.com" ? read("SMTP_PASS").replace(/\s/g, "") : read("SMTP_PASS"),
    receiver: read("CONTACT_RECEIVER"),
  };
}

function toPort(name: string, value: string): number {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`${name} must be an integer between 1 and 65535`);
  }
  return port;
}

function toOrigin(value: string): string {
  const url = URL.canParse(value) ? new URL(value) : null;
  if (!url || !["http:", "https:"].includes(url.protocol) || url.hostname.includes("*")) {
    throw new Error("FRONTEND_URL entries must be full http(s) origins; wildcards are not allowed");
  }
  return url.origin;
}
