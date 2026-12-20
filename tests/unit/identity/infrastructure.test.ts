import { describe, expect, it } from "vitest";
import { BcryptPasswordHasher } from "@/modules/identity/infrastructure/bcrypt-password-hasher";
import { InMemoryLoginThrottle } from "@/modules/identity/infrastructure/in-memory-login-throttle";
import { JoseSessionService } from "@/modules/identity/infrastructure/jose-session.service";
import {
  clearedSessionCookie,
  readSessionToken,
  sessionCookie,
} from "@/shared/http/session-cookie";

const SECRET = "unit-test-secret-unit-test-secret";

describe("JoseSessionService", () => {
  it("verifies its own tokens", async () => {
    const sessions = new JoseSessionService(SECRET);
    const { token, expiresAt } = await sessions.issue("u1");
    expect(await sessions.verify(token)).toEqual({ userId: "u1" });
    expect(expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it("rejects tokens signed with another secret, edited, or expired", async () => {
    const sessions = new JoseSessionService(SECRET);
    const { token } = await sessions.issue("u1");

    const other = await new JoseSessionService("another-secret-another-secret-xx").issue("u1");
    expect(await sessions.verify(other.token)).toBeNull();

    const [header, payload, signature] = token.split(".");
    const forged = btoa(JSON.stringify({ sub: "attacker" })).replaceAll("=", "");
    expect(await sessions.verify(`${header}.${forged}.${signature}`)).toBeNull();
    expect(payload).toBeTruthy();

    let now = new Date("2026-01-01T00:00:00Z");
    const clocked = new JoseSessionService(SECRET, 60, () => now);
    const issued = await clocked.issue("u1");
    now = new Date("2026-01-01T00:00:30Z");
    expect(await clocked.verify(issued.token)).toEqual({ userId: "u1" });
    now = new Date("2026-01-01T00:01:01Z");
    expect(await clocked.verify(issued.token)).toBeNull();
  });

  it("rejects unsigned tokens (alg none)", async () => {
    const enc = (o: object) => btoa(JSON.stringify(o)).replaceAll("=", "");
    const unsigned = `${enc({ alg: "none" })}.${enc({ sub: "u1" })}.`;
    expect(await new JoseSessionService(SECRET).verify(unsigned)).toBeNull();
  });
});

describe("InMemoryLoginThrottle", () => {
  it("blocks at the limit and recovers when the window passes", () => {
    let now = 0;
    const throttle = new InMemoryLoginThrottle(2, 1000, () => now);
    throttle.recordFailure(["a"]);
    expect(throttle.check(["a"]).blocked).toBe(false);
    throttle.recordFailure(["a"]);
    expect(throttle.check(["a"])).toEqual({ blocked: true, retryAfterSeconds: 1 });
    expect(throttle.check(["b"]).blocked).toBe(false);
    now = 1001;
    expect(throttle.check(["a"]).blocked).toBe(false);
  });

  it("blocks when any key is over the limit, and reset clears them", () => {
    const throttle = new InMemoryLoginThrottle(1, 1000, () => 0);
    throttle.recordFailure(["ip", "email"]);
    expect(throttle.check(["other-ip", "email"]).blocked).toBe(true);
    throttle.reset(["ip", "email"]);
    expect(throttle.check(["ip", "email"]).blocked).toBe(false);
  });
});

describe("BcryptPasswordHasher", () => {
  it("hashes with a salt and verifies", async () => {
    const hasher = new BcryptPasswordHasher(4);
    const [a, b] = [await hasher.hash("secret"), await hasher.hash("secret")];
    expect(a).not.toBe(b);
    expect(await hasher.verify("secret", a)).toBe(true);
    expect(await hasher.verify("Secret", a)).toBe(false);
  });
});

describe("session cookie", () => {
  it("is HttpOnly and SameSite=Lax, and is cleared with Max-Age=0", () => {
    const cookie = sessionCookie("abc.def.ghi", new Date("2026-12-31T00:00:00Z"));
    expect(cookie).toContain("session=abc.def.ghi;");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Expires=Thu, 31 Dec 2026 00:00:00 GMT");
    expect(clearedSessionCookie()).toMatch(/^session=; .*Max-Age=0$/);
  });

  it("reads the token among other cookies", () => {
    const request = (cookie?: string) =>
      new Request("http://x", { headers: cookie ? { cookie } : {} });
    expect(readSessionToken(request("a=1; session=tok.en.x; b=2"))).toBe("tok.en.x");
    expect(readSessionToken(request("a=1"))).toBeUndefined();
    expect(readSessionToken(request("session="))).toBeUndefined();
    expect(readSessionToken(request())).toBeUndefined();
  });
});
