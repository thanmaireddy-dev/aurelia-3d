import { ENQUIRY_TYPES } from "../data/site";
import type { ContactField, FieldErrors } from "../types/api";

export const LIMITS = { name: 100, email: 254, message: 4000 } as const;

const EMAIL = /^[^\s@<>(),;:"[\]\\]{1,64}@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;

/** Immediate feedback for the visitor. The backend applies its own checks and has the final say. */
export function validateEnquiry(values: Record<ContactField, string>): FieldErrors {
  const errors: FieldErrors = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your full name.";
  if (!values.email.trim()) errors.email = "Please enter your email address.";
  else if (!EMAIL.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (!(ENQUIRY_TYPES as readonly string[]).includes(values.enquiryType)) {
    errors.enquiryType = "Please choose an enquiry type.";
  }
  if (values.message.trim().length < 10) errors.message = "Please write at least 10 characters.";
  return errors;
}
