/** A rejection that is safe to show to the caller. */
export class RequestError extends Error {
  constructor(
    readonly status: 400 | 403 | 413 | 415,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "RequestError";
  }
}

/** Reads a JSON body of at most `maxBytes`. A declared length can be false, so bytes are counted. */
export async function readJson(request: Request, maxBytes: number): Promise<unknown> {
  // Requiring JSON forces a CORS preflight, which closes the plain HTML form route for other sites.
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    throw new RequestError(415, "unsupported", "Please send JSON.");
  }

  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new RequestError(413, "too_large", "That message is too long.");
    }
    chunks.push(value);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new RequestError(400, "invalid", "Invalid request");
  }
}
