export const SESSION_COOKIE = "session";

const base = () =>
  `${SESSION_COOKIE}=%VALUE%; Path=/; HttpOnly; SameSite=Lax${
    process.env.NODE_ENV === "production" ? "; Secure" : ""
  }`;

export const sessionCookie = (token: string, expiresAt: Date) =>
  `${base().replace("%VALUE%", token)}; Expires=${expiresAt.toUTCString()}`;

export const clearedSessionCookie = () => `${base().replace("%VALUE%", "")}; Max-Age=0`;

/** The session token from a request's Cookie header, if any. */
export function readSessionToken(request: Request): string | undefined {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [name, ...value] = part.trim().split("=");
    if (name === SESSION_COOKIE) return value.join("=") || undefined;
  }
  return undefined;
}
