import type { ApiErrorBody, ContactRequest, FieldErrors } from "@/types/api";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

/** Longer than the backend's SMTP timeouts, so the visitor hears the real outcome. */
const TIMEOUT_MS = 40_000;

export class ApiError extends Error {
  constructor(
    message: string,
    /** HTTP status, or 0 when no response was received. */
    readonly status: number,
    readonly fields: FieldErrors = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function sendEnquiry(body: ContactRequest): Promise<void> {
  if (!API_URL) throw new ApiError("Enquiries are not available right now.", 0);

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new ApiError("We could not reach the atelier. Please check your connection and try again.", 0);
  }
  if (response.ok) return;

  const problem = (await response.json().catch(() => ({}))) as ApiErrorBody;
  throw new ApiError(
    problem.error ?? "Your enquiry could not be delivered. Please try again.",
    response.status,
    problem.fields,
  );
}
