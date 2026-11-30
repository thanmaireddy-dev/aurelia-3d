import type { HealthResponse } from "@/types/api";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    /** HTTP status, or 0 when no response was received. */
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_URL) throw new ApiError("NEXT_PUBLIC_API_URL is not configured", 0);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { signal: AbortSignal.timeout(15_000), ...init });
  } catch {
    throw new ApiError("The service could not be reached", 0);
  }

  if (!response.ok) throw new ApiError(`Request failed (${response.status})`, response.status);
  return (await response.json()) as T;
}

export const getHealth = () => request<HealthResponse>("/health");
