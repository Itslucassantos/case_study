import { getIdentity } from "@/container";
import { DomainError } from "@/shared/kernel/domain-error";
import { readSessionToken } from "@/shared/http/session-cookie";

/** Throws UNAUTHORIZED unless the request carries a valid admin session. */
export async function requireAdmin(request: Request) {
  const result = await getIdentity().getCurrentUser.execute({ token: readSessionToken(request) });
  if (!result.ok) throw result.error;
  return result.value;
}

/** Client IP as set by the hosting platform (Vercel overwrites `x-forwarded-for`). */
export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new DomainError("VALIDATION", "Request body must be valid JSON");
  }
}
