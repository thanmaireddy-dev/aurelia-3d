import { describe, expect, test } from "bun:test";
import { createApp } from "../src/create-app";
import { loadEnv } from "../src/config/env";

const ALLOWED = "https://aurelia.example";
const app = createApp(loadEnv({ FRONTEND_URL: ALLOWED }));
const get = (path: string, origin?: string) =>
  app.handle(new Request(`http://localhost${path}`, { headers: origin ? { origin } : {} }));

describe("GET /health", () => {
  test("reports ok on the Bun runtime", async () => {
    const res = await get("/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok", service: "aurelia-api", runtime: "bun" });
  });
});

describe("CORS", () => {
  test("allows the configured origin", async () => {
    const res = await get("/health", ALLOWED);
    expect(res.headers.get("access-control-allow-origin")).toBe(ALLOWED);
  });

  test.each([
    "https://evil.example",
    "http://aurelia.example",
    "https://aurelia.example.evil.com",
    "https://aurelia.example:8443",
    "null",
  ])("rejects %s", async (origin) => {
    const res = await get("/health", origin);
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
  });

  test("answers preflight only for the allowed origin", async () => {
    const preflight = (origin: string) =>
      app.handle(
        new Request("http://localhost/health", {
          method: "OPTIONS",
          headers: { origin, "access-control-request-method": "GET" },
        }),
      );
    expect((await preflight(ALLOWED)).headers.get("access-control-allow-origin")).toBe(ALLOWED);
    expect((await preflight("https://evil.example")).headers.get("access-control-allow-origin")).toBeNull();
  });
});

test("the Vercel entrypoint default-exports a working app", async () => {
  process.env.FRONTEND_URL = ALLOWED;
  const { default: entry } = await import("../src/index");
  const res = await entry.fetch(new Request("https://api.aurelia.example/health", { headers: { origin: ALLOWED } }));
  expect(res.status).toBe(200);
  expect(res.headers.get("access-control-allow-origin")).toBe(ALLOWED);
});

test.each(["/nope", "/api/nope"])("the Vercel entrypoint answers %s with our own JSON 404", async (path) => {
  process.env.FRONTEND_URL = ALLOWED;
  const { default: entry } = await import("../src/index");
  const res = await entry.fetch(new Request(`https://api.aurelia.example${path}`));
  expect(res.status).toBe(404);
  expect(await res.json()).toEqual({ error: "Not found", code: "not_found" });
});

test("the root describes the API instead of looking broken", async () => {
  const res = await get("/");
  expect(res.status).toBe(200);
  expect(await res.json()).toMatchObject({ service: "aurelia-api", status: "ok" });
});

test("unknown routes return a safe 404", async () => {
  const res = await get("/nope");
  expect(res.status).toBe(404);
  expect(await res.json()).toEqual({ error: "Not found", code: "not_found" });
});

describe("loadEnv", () => {
  test("normalises several origins", () => {
    expect(loadEnv({ FRONTEND_URL: "https://a.com/, http://localhost:3100" }).allowedOrigins).toEqual([
      "https://a.com",
      "http://localhost:3100",
    ]);
  });

  test.each(["*", "", "aurelia.example", "https://*.vercel.app"])("rejects FRONTEND_URL=%p", (value) => {
    expect(() => loadEnv({ FRONTEND_URL: value })).toThrow();
  });

  test("rejects a bad port", () => {
    expect(() => loadEnv({ FRONTEND_URL: ALLOWED, PORT: "abc" })).toThrow();
  });
});
