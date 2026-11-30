import { t, type Static } from "elysia";

export const ENQUIRY_TYPES = [
  "Product enquiry",
  "Bespoke jewellery consultation",
  "Customization enquiry",
  "General enquiry",
] as const;

/** Deliberately strict and linear-time: one @, no spaces or control characters, a dotted domain. */
export const EMAIL_PATTERN =
  "^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$";

/** Shape and upper bounds. Minimum lengths are checked after trimming, in normalizeEnquiry. */
export const contactSchema = t.Object(
  {
    /** Generated once per submission, so a retry or double click cannot send two emails. */
    requestId: t.String({ pattern: "^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$" }),
    name: t.String({ maxLength: 100 }),
    email: t.String({ maxLength: 254 }),
    enquiryType: t.String({ maxLength: 60 }),
    productId: t.Optional(t.String({ pattern: "^[a-z0-9-]{0,60}$" })),
    message: t.String({ maxLength: 4000 }),
    /** Honeypot: hidden from people, filled in by form bots. */
    website: t.Optional(t.String({ maxLength: 200 })),
    /** Milliseconds between the form appearing and being sent. */
    elapsedMs: t.Number({ minimum: 0 }),
  },
  { additionalProperties: false },
);

export type ContactBody = Static<typeof contactSchema>;
export type ContactField = "name" | "email" | "enquiryType" | "message";
export type FieldErrors = Partial<Record<ContactField, string>>;

export interface Enquiry {
  name: string;
  email: string;
  enquiryType: string;
  productId: string;
  message: string;
}

/**
 * Control, invisible and bidirectional characters can forge headers or disguise text. Line breaks and
 * tabs are handled separately, and the two joiners stay because Indic scripts and emoji need them.
 */
const UNSAFE = /(?![\t\n\r\u200c\u200d])[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu;
const INVISIBLE = /[\p{Cf}\s]/gu;

const singleLine = (value: string) => value.replace(UNSAFE, "").replace(/\s+/g, " ").trim();
const multiLine = (value: string) => value.replace(/\r\n?/g, "\n").replace(UNSAFE, "").replace(/\n{4,}/g, "\n\n\n").trim();

export function normalizeEnquiry(body: ContactBody): { enquiry: Enquiry; errors: FieldErrors } {
  const enquiry: Enquiry = {
    name: singleLine(body.name),
    email: body.email.trim(),
    enquiryType: body.enquiryType,
    productId: body.productId ?? "",
    message: multiLine(body.message),
  };

  const errors: FieldErrors = {};
  if (enquiry.name.replace(INVISIBLE, "").length < 2) errors.name = "Please enter your full name.";
  if (!new RegExp(EMAIL_PATTERN).test(enquiry.email)) errors.email = "Please enter a valid email address.";
  if (!(ENQUIRY_TYPES as readonly string[]).includes(enquiry.enquiryType)) {
    errors.enquiryType = "Please choose an enquiry type.";
  }
  if (enquiry.message.replace(INVISIBLE, "").length < 10) errors.message = "Please write at least 10 characters.";
  return { enquiry, errors };
}
