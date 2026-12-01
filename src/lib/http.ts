export async function readJson(request: Request): Promise<Record<string, unknown> | { error: string }> {
  let text = "";
  try {
    text = await request.text();
  } catch {
    return { error: "Could not read the request." };
  }
  if (text.length > 50_000) return { error: "That request is too large." };
  if (!text.trim()) return {};
  try {
    const parsed = JSON.parse(text) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { error: "Expected a JSON object." };
    return parsed as Record<string, unknown>;
  } catch {
    return { error: "Expected JSON." };
  }
}

export function isReadError(value: Record<string, unknown> | { error: string }): value is { error: string } {
  return Object.keys(value).length === 1 && "error" in value && typeof value.error === "string";
}

/**
 * Public form endpoints only accept JSON. A cross-site HTML form can only send
 * urlencoded, multipart, or text/plain bodies, and a cross-site fetch with a JSON
 * content type needs a CORS preflight this app never grants. So requiring JSON
 * blocks other sites from making visitors' browsers post to these endpoints.
 */
export function isJsonRequest(request: Request): boolean {
  const type = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  return type === "application/json";
}

export const JSON_REQUIRED_ERROR = "Send the form as JSON.";
