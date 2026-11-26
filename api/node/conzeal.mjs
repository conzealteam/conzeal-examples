// Tiny CONZEAL API client. Node 18+ (global fetch), no dependencies.
// Every answer is JSON. Errors are { error: "CODE", message: "text" } with an HTTP status.

export const API = (process.env.CONZEAL_API || "https://conzeal.xyz").replace(/\/+$/, "");

export class ConzealError extends Error {
  constructor(status, code, message) {
    super(`${status} ${code}: ${message}`);
    this.status = status;
    this.code = code;
  }
}

export async function call(path, { method = "GET", body, headers = {} } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { accept: "application/json", ...(body ? { "content-type": "application/json" } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ConzealError(res.status, data?.error ?? "HTTP", data?.message ?? res.statusText);
  return data;
}
