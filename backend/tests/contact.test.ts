import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { PRODUCTS } from "../../frontend/data/products";
import { ENQUIRY_TYPES as FRONTEND_TYPES } from "../../frontend/data/site";
import { validateEnquiry } from "../../frontend/lib/validate-enquiry";
import { createApp } from "../src/create-app";
import { loadEnv } from "../src/config/env";
import { EMAIL_PATTERN, ENQUIRY_TYPES, contactSchema, type Enquiry } from "../src/schemas/contact";
import { MailError } from "../src/services/mailer";

const ORIGIN = "https://aurelia.example";
let sent: Enquiry[] = [];
let time = 0;
let failure: Error | null = null;

const build = (extra: Record<string, string> = {}) =>
  createApp(loadEnv({ FRONTEND_URL: ORIGIN, VERCEL: "1", ...extra }), {
    now: () => time,
    send: async (enquiry) => {
      await Bun.sleep(5);
      if (failure) throw failure;
      sent.push(enquiry);
    },
  });

let app = build();
beforeEach(() => {
  sent = [];
  time = 1_000_000;
  failure = null;
  app = build();
});

const valid = () => ({
  requestId: crypto.randomUUID(),
  name: "Asha Rao",
  email: "asha@example.com",
  enquiryType: "Product enquiry",
  productId: "aurelia-solitaire",
  message: "Could the solitaire be made in rose gold?",
  website: "",
  elapsedMs: 9000,
});

const post = (body: unknown, headers: Record<string, string> = {}, target = app) =>
  target.handle(
    new Request("https://api.aurelia.example/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", origin: ORIGIN, "x-real-ip": "203.0.113.7", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

const read = async (res: Response) => ({ status: res.status, body: (await res.json()) as Record<string, unknown> });

describe("accepting enquiries", () => {
  test("sends a valid enquiry", async () => {
    const res = await post(valid());
    expect(res.headers.get("access-control-allow-origin")).toBe(ORIGIN);
    expect(await read(res)).toEqual({ status: 200, body: { ok: true } });
    expect(sent).toHaveLength(1);
    expect(sent[0]?.message).toBe("Could the solitaire be made in rose gold?");
  });

  test("the piece is optional", async () => {
    const { productId: _, ...body } = valid();
    expect((await post(body)).status).toBe(200);
  });

  test("strips control and bidirectional characters", async () => {
    await post({ ...valid(), name: "Asha\r\nBcc: victim@example.com\u202e", message: "Line one\r\nLine\u0000 two here" });
    expect(sent[0]?.name).toBe("Asha Bcc: victim@example.com");
    expect(sent[0]?.message).toBe("Line one\nLine two here");
  });
});

describe("validation", () => {
  const cases: [field: string, value: string][] = [
    ["name", " "],
    ["name", "\u200b\u200b\u200b"],
    ["email", "asha"],
    ["email", "asha@example"],
    ["email", "a b@example.com"],
    ["email", "asha@example.com\r\nBcc: x@example.com"],
    ["email", "a@example.com,b@example.com"],
    ["email", "<a@example.com>"],
    ["enquiryType", "Free money"],
    ["message", "short"],
    ["message", "                        "],
  ];
  test.each(cases)("rejects %s = %j", async (field, value) => {
    const { status, body } = await read(await post({ ...valid(), [field]: value }));
    expect(status).toBe(422);
    expect(Object.keys(body.fields as object)).toEqual([field]);
    expect(sent).toHaveLength(0);
  });

  test.each([
    ["missing field", { ...valid(), email: undefined }],
    ["wrong type", { ...valid(), message: 42 }],
    ["over-long message", { ...valid(), message: "x".repeat(4001) }],
    ["bad product id", { ...valid(), productId: "../../etc" }],
    ["bad request id", { ...valid(), requestId: "1" }],
    ["array", []],
    ["null", null],
  ])("rejects %s with a generic 400", async (_, body) => {
    expect(await read(await post(body))).toEqual({ status: 400, body: { error: "Invalid request", code: "invalid" } });
    expect(sent).toHaveLength(0);
  });

  test("rejects malformed JSON", async () => {
    expect((await post("{nope")).status).toBe(400);
  });

  test("never echoes submitted data back", async () => {
    const text = await (await post({ ...valid(), message: 42, name: "SECRET-NAME" })).text();
    expect(text).not.toContain("SECRET-NAME");
  });
});

describe("abuse protection", () => {
  test("rejects a filled honeypot without claiming success", async () => {
    expect((await read(await post({ ...valid(), website: "https://spam.example" }))).body.code).toBe("rejected");
    expect(sent).toHaveLength(0);
  });

  test("rejects instant submissions", async () => {
    expect((await read(await post({ ...valid(), elapsedMs: 300 }))).body.code).toBe("too_fast");
  });

  test("limits one visitor, then recovers", async () => {
    for (let i = 0; i < 5; i++) expect((await post(valid())).status).toBe(200);
    const limited = await post(valid());
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("retry-after"))).toBe(600);
    expect((await post(valid(), { "x-real-ip": "203.0.113.8" })).status).toBe(200);
    time += 10 * 60_000;
    expect((await post(valid())).status).toBe(200);
  });

  test("limits the whole service", async () => {
    for (let i = 0; i < 60; i++) expect((await post(valid(), { "x-real-ip": `198.51.100.${i}` })).status).toBe(200);
    expect((await post(valid(), { "x-real-ip": "192.0.2.1" })).status).toBe(429);
  });

  test("ignores a spoofed IP header when not behind the platform proxy", async () => {
    const direct = build({ VERCEL: "" });
    for (let i = 0; i < 5; i++) await post(valid(), { "x-real-ip": `10.0.0.${i}` }, direct);
    expect((await post(valid(), { "x-real-ip": "10.0.0.99" }, direct)).status).toBe(429);
  });

  test("invalid attempts do not use up the visitor's allowance", async () => {
    for (let i = 0; i < 20; i++) await post({ ...valid(), message: "short" });
    expect((await post(valid())).status).toBe(200);
  });

  test("double clicks send one email", async () => {
    const body = valid();
    const results = await Promise.all([post(body), post(body), post(body)]);
    expect(results.map((res) => res.status)).toEqual([200, 200, 200]);
    expect(sent).toHaveLength(1);
  });

  test("rejects other origins", async () => {
    const res = await post(valid(), { origin: "https://evil.example" });
    expect(res.status).toBe(403);
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
    expect(sent).toHaveLength(0);
  });

  test.each(["text/plain", "application/x-www-form-urlencoded"])("rejects %s bodies", async (type) => {
    expect((await post(valid(), { "content-type": type })).status).toBe(415);
    expect(sent).toHaveLength(0);
  });

  test("rejects oversized bodies, even with a false length", async () => {
    expect((await post({ ...valid(), extra: "x".repeat(60_000) })).status).toBe(413);
  });

  test("preflight allows JSON posts from the site", async () => {
    const res = await app.handle(
      new Request("https://api.aurelia.example/api/contact", {
        method: "OPTIONS",
        headers: { origin: ORIGIN, "access-control-request-method": "POST", "access-control-request-headers": "content-type" },
      }),
    );
    expect(res.status).toBe(204);
    expect(res.headers.get("access-control-allow-headers")?.toLowerCase()).toContain("content-type");
  });
});

describe("delivery failures", () => {
  const log = () => spyOn(console, "error").mockImplementation(() => undefined);
  let spy = log();
  beforeEach(() => {
    spy = log();
  });
  afterEach(() => {
    spy.mockRestore();
  });

  test("reports failure, logs only a code, and allows a retry with the same id", async () => {
    failure = new MailError("EAUTH");
    const body = valid();
    expect((await read(await post(body))).body.code).toBe("delivery_failed");
    const logged = JSON.stringify(spy.mock.calls);
    expect(logged).toContain("EAUTH");
    expect(logged).not.toContain("asha@example.com");

    failure = null;
    expect((await post(body)).status).toBe(200);
    expect(sent).toHaveLength(1);
  });

  test("an unexpected error never leaks its message", async () => {
    failure = new Error("password is hunter2");
    const res = await post(valid());
    expect(res.status).toBe(502);
    expect((await res.text()) + JSON.stringify(spy.mock.calls)).not.toContain("hunter2");
  });

  test("answers 503 when SMTP is not configured", async () => {
    const unconfigured = createApp(loadEnv({ FRONTEND_URL: ORIGIN }));
    expect((await post(valid(), {}, unconfigured)).status).toBe(503);
  });
});

describe("frontend and backend agree", () => {
  test("on enquiry types", () => {
    expect([...FRONTEND_TYPES]).toEqual([...ENQUIRY_TYPES]);
  });
  test.each(["first.last+tag@sub.example.co.in", "o'neil@example.ie", "a@b.co"])("that %s is a valid email", (email) => {
    expect(validateEnquiry({ name: "Asha Rao", email, enquiryType: "General enquiry", message: "Long enough message" })).toEqual({});
    expect(email).toMatch(new RegExp(EMAIL_PATTERN));
  });
  test("on product ids", () => {
    const pattern = new RegExp(contactSchema.properties.productId.pattern ?? "$^");
    for (const product of PRODUCTS) expect(product.id).toMatch(pattern);
  });
});

describe("SMTP configuration", () => {
  const smtp = {
    FRONTEND_URL: ORIGIN,
    SMTP_HOST: "smtp.gmail.com",
    SMTP_PORT: "465",
    SMTP_USER: "a@example.com",
    SMTP_PASS: "abcd efgh ijkl mnop",
    CONTACT_RECEIVER: "b@example.com",
  };
  test("removes the spaces Google shows in app passwords", () => {
    expect(loadEnv(smtp).smtp?.pass).toBe("abcdefghijklmnop");
  });
  test("is off when nothing is set", () => {
    expect(loadEnv({ FRONTEND_URL: ORIGIN }).smtp).toBeNull();
  });
  test("fails on partial configuration without printing values", () => {
    expect(() => loadEnv({ ...smtp, SMTP_PASS: "" })).toThrow(/missing: SMTP_PASS$/);
  });
  test("fails on leftover placeholders", () => {
    expect(() => loadEnv({ ...smtp, SMTP_PASS: "your-gmail-app-password" })).toThrow(/placeholder/);
  });
});
