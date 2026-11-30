export interface Env {
  port: number;
  allowedOrigins: string[];
}

/** Parses and validates configuration, failing at startup rather than mid-request. */
export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  const port = Number(source.PORT ?? 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }

  const allowedOrigins = (source.FRONTEND_URL ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .map(toOrigin);
  if (allowedOrigins.length === 0) {
    throw new Error("FRONTEND_URL must contain at least one origin");
  }

  return { port, allowedOrigins };
}

function toOrigin(value: string): string {
  const url = URL.canParse(value) ? new URL(value) : null;
  if (!url || !["http:", "https:"].includes(url.protocol) || url.hostname.includes("*")) {
    throw new Error("FRONTEND_URL entries must be full http(s) origins; wildcards are not allowed");
  }
  return url.origin;
}
