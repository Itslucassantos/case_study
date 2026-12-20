import { getIdentity } from "@/container";
import { sessionCookie } from "@/shared/http/session-cookie";
import { clientIp, readJson } from "../../_lib/auth";
import { errorResponse, parseBody } from "../../_lib/http";
import { loginBody } from "../../_lib/project-schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { email, password } = parseBody(loginBody, await readJson(request));
    const result = await getIdentity().login.execute({ email, password, ip: clientIp(request) });
    if (!result.ok) return errorResponse(result.error);

    const { token, expiresAt, user } = result.value;
    return Response.json(
      { data: { email: user.email } },
      { headers: { "Set-Cookie": sessionCookie(token, expiresAt) } },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
