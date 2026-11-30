export type ContactField = "name" | "email" | "enquiryType" | "message";
export type FieldErrors = Partial<Record<ContactField, string>>;

/** Mirrors contactSchema in the backend. */
export interface ContactRequest {
  requestId: string;
  name: string;
  email: string;
  enquiryType: string;
  productId: string;
  message: string;
  website: string;
  elapsedMs: number;
}

export interface ApiErrorBody {
  error?: string;
  code?: string;
  fields?: FieldErrors;
}
