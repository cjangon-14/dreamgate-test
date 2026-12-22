/** Small helpers shared by the JSON API routes. */

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export function json(body: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set("cache-control", "no-store");
  headers.set("x-robots-tag", "noindex");
  return Response.json(body, { ...init, headers });
}

/** Turns thrown errors into JSON. Unexpected ones are logged and never described to the caller. */
export async function api(run: () => Promise<Response>): Promise<Response> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message }, { status: error.status });
    console.error("[api]", error);
    return json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

const MAX_BODY = 16_384;

/**
 * Reads the JSON body of a write. The custom header can't be sent by a form or
 * link on another site, and there is no CORS policy here to allow it, which
 * keeps other sites from acting with a signed-in member of staff's cookie.
 */
export async function readWrite(request: Request, method = "POST"): Promise<Record<string, unknown>> {
  if (request.method !== method) throw new HttpError(405, "Method not allowed.");
  if (request.headers.get("x-dream-gate") !== "1") throw new HttpError(403, "Request refused.");
  const text = await request.text();
  if (text.length > MAX_BODY) throw new HttpError(413, "That request is too large.");
  try {
    const body: unknown = JSON.parse(text || "{}");
    if (body && typeof body === "object" && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {
    // handled below
  }
  throw new HttpError(400, "Send a JSON object.");
}
