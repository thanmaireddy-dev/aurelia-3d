import { afterAll, beforeAll, beforeEach, describe, expect, test } from "bun:test";
import { createServer, type AddressInfo, type Server } from "node:net";
import { SMTPServer } from "smtp-server";
import type { SmtpConfig } from "../src/config/env";
import type { Enquiry } from "../src/schemas/contact";
import { renderEnquiry } from "../src/services/enquiry-email";
import { createMailer, MailError } from "../src/services/mailer";

// Talks real SMTP to a server on this machine, so the Nodemailer integration is exercised on Bun.
const messages: { from: string; to: string[]; raw: string; user: string }[] = [];
let rejectRecipient = false;

const server = new SMTPServer({
  authOptional: false,
  allowInsecureAuth: true,
  onAuth: (auth, _session, callback) =>
    auth.username === "shop@example.com" && auth.password === "app-password"
      ? callback(null, { user: auth.username })
      : callback(new Error("Invalid login")),
  onRcptTo: (_address, _session, callback) => callback(rejectRecipient ? new Error("No such mailbox") : null),
  onData: (stream, session, callback) => {
    const chunks: Buffer[] = [];
    stream.on("data", (chunk: Buffer) => chunks.push(chunk));
    stream.on("end", () => {
      const from = session.envelope.mailFrom;
      messages.push({
        from: from ? from.address : "",
        to: session.envelope.rcptTo.map((recipient) => recipient.address),
        raw: Buffer.concat(chunks).toString(),
        user: String(session.user),
      });
      callback();
    });
  },
});

let silent: Server;
let config: SmtpConfig;

beforeAll(async () => {
  server.on("error", () => undefined);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  silent = createServer(() => undefined);
  await new Promise<void>((resolve) => silent.listen(0, "127.0.0.1", resolve));
  config = {
    host: "127.0.0.1",
    port: (server.server.address() as AddressInfo).port,
    user: "shop@example.com",
    pass: "app-password",
    receiver: "owner@example.com",
  };
});
afterAll(() => {
  server.close(() => undefined);
  silent.close();
});
beforeEach(() => {
  messages.length = 0;
  rejectRecipient = false;
});

const enquiry: Enquiry = {
  name: "Zoë <b>Rao</b>",
  email: "zoe@example.com",
  enquiryType: "Product enquiry",
  productId: "aurelia-solitaire",
  message: "Hello <script>alert(1)</script>\nSecond line & more",
};
const local = { allowInsecure: true, timeoutMs: 400 };
const failureCode = async (promise: Promise<void>) => {
  const error = await promise.then(
    () => null,
    (reason: unknown) => reason,
  );
  expect(error).toBeInstanceOf(MailError);
  return (error as MailError).code;
};

describe("SMTP delivery", () => {
  test("authenticates and delivers with the visitor as reply-to", async () => {
    await createMailer(config, local)(enquiry);
    expect(messages).toHaveLength(1);
    const [message] = messages;
    expect(message?.user).toBe("shop@example.com");
    expect(message?.from).toBe("shop@example.com");
    expect(message?.to).toEqual(["owner@example.com"]);
    expect(message?.raw).toMatch(/^From: AURELIA Enquiries <shop@example\.com>/m);
    expect(message?.raw).toMatch(/^Reply-To: .*<zoe@example\.com>/m);
  });

  test("a hostile name cannot add recipients or headers", async () => {
    await createMailer(config, local)({ ...enquiry, name: "X\r\nBcc: victim@example.com" });
    expect(messages[0]?.to).toEqual(["owner@example.com"]);
    const headers = messages[0]?.raw.split("\r\n\r\n")[0];
    expect(headers).toContain("Reply-To:");
    expect(headers).not.toMatch(/^Bcc:/m);
  });

  test("wrong credentials fail", async () => {
    expect(await failureCode(createMailer({ ...config, pass: "wrong" }, local)(enquiry))).toBe("EAUTH");
    expect(messages).toHaveLength(0);
  });

  test("a rejected recipient fails", async () => {
    rejectRecipient = true;
    await failureCode(createMailer(config, local)(enquiry));
    expect(messages).toHaveLength(0);
  });

  test("an unreachable server fails", async () => {
    await failureCode(createMailer({ ...config, port: 1 }, local)(enquiry));
  });

  test("a silent server times out instead of hanging", async () => {
    const port = (silent.address() as AddressInfo).port;
    await failureCode(createMailer({ ...config, port }, local)(enquiry));
  });

  test("refuses to log in over an untrusted TLS certificate", async () => {
    await failureCode(createMailer(config, { timeoutMs: 1500 })(enquiry));
    expect(messages).toHaveLength(0);
  });
});

describe("email content", () => {
  test("escapes visitor HTML", () => {
    const { html } = renderEnquiry(enquiry);
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<b>Rao");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;<br>Second line &amp; more");
    expect(html).toContain("Aurelia Solitaire");
  });
  test("includes a plain text version", () => {
    expect(renderEnquiry(enquiry).text).toContain("Email: zoe@example.com");
  });
});
