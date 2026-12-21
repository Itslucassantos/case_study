import { NextResponse, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { getSessionService } from "@/container";
import { routing } from "@/i18n/routing";
import { SESSION_COOKIE } from "@/shared/http/session-cookie";

const handleLocale = createIntlMiddleware(routing);

// Admin pages in any language: /admin, /pt/admin, /en/admin.
const ADMIN_PATH = new RegExp(`^(?:/(${routing.locales.join("|")}))?/admin(?:/|$)`, "i");

/**
 * Picks the language from the URL and guards the admin pages: visitors without a valid session go
 * to the login page. It only checks the signed cookie. Every write endpoint still verifies the
 * session itself.
 */
export async function proxy(request: NextRequest) {
  const admin = ADMIN_PATH.exec(request.nextUrl.pathname);
  if (admin) {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    if (!token || !(await getSessionService().verify(token))) {
      const prefix = admin[1]?.toLowerCase() === "pt" ? "/pt" : "";
      return NextResponse.redirect(new URL(`${prefix}/login`, request.url));
    }
  }
  return handleLocale(request);
}

// Every page, but not the API, Next.js internals or files.
export const config = { matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"] };
