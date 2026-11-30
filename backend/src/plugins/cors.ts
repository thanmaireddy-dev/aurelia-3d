import { cors } from "@elysiajs/cors";

/** Exact-match allow-list: scheme, host and port must all agree. */
export const corsPolicy = (allowedOrigins: string[]) =>
  cors({
    origin: (request) => allowedOrigins.includes(request.headers.get("origin") ?? ""),
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
    credentials: false,
  });
