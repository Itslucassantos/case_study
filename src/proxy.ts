import { NextResponse, type NextRequest } from "next/server";
import { getSessionService } from "@/container";
import { SESSION_COOKIE } from "@/shared/http/session-cookie";

/**
 * Early guard for the admin pages: visitors without a valid session go to the login page.
 * It only checks the signed cookie. Every write endpoint still verifies the session itself.
 */
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token && (await getSessionService().verify(token))) return NextResponse.next();

  const prefix = request.nextUrl.pathname.startsWith("/pt/") ? "/pt" : "";
  return NextResponse.redirect(new URL(`${prefix}/login`, request.url));
}

// Portuguese lives under /pt, English at the root (plan, decision D3).
export const config = { matcher: ["/admin/:path*", "/pt/admin/:path*"] };
