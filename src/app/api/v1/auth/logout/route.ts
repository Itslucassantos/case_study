import { clearedSessionCookie } from "@/shared/http/session-cookie";

export const dynamic = "force-dynamic";

/** Sessions are stateless, so logging out clears the cookie. It works with or without a session. */
export function POST() {
  return new Response(null, { status: 204, headers: { "Set-Cookie": clearedSessionCookie() } });
}
