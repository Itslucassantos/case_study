import { SignJWT, jwtVerify } from "jose";
import type { SessionService } from "../application/ports/session-service";

export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

export class JoseSessionService implements SessionService {
  private readonly key: Uint8Array;

  constructor(
    secret: string,
    private readonly ttlSeconds = SESSION_TTL_SECONDS,
    private readonly now: () => Date = () => new Date(),
  ) {
    this.key = new TextEncoder().encode(secret);
  }

  async issue(userId: string) {
    const issuedAt = this.now();
    const expiresAt = new Date(issuedAt.getTime() + this.ttlSeconds * 1000);
    const token = await new SignJWT({})
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(userId)
      .setIssuedAt(issuedAt)
      .setExpirationTime(expiresAt)
      .sign(this.key);
    return { token, expiresAt };
  }

  async verify(token: string) {
    try {
      const { payload } = await jwtVerify(token, this.key, {
        algorithms: ["HS256"],
        currentDate: this.now(),
      });
      return payload.sub ? { userId: payload.sub } : null;
    } catch {
      return null;
    }
  }
}
