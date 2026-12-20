import { beforeEach, describe, expect, it } from "vitest";
import { GetCurrentUser } from "@/modules/identity/application/use-cases/get-current-user";
import { Login } from "@/modules/identity/application/use-cases/login";
import { InMemoryLoginThrottle } from "@/modules/identity/infrastructure/in-memory-login-throttle";
import { JoseSessionService } from "@/modules/identity/infrastructure/jose-session.service";
import { FakeHasher, FakeUsers } from "./fakes";

const SECRET = "unit-test-secret-unit-test-secret";
let hasher: FakeHasher;
let sessions: JoseSessionService;
let login: Login;

const attempt = (password: string, email = "owner@example.com", ip = "1.1.1.1") =>
  login.execute({ email, password, ip });

beforeEach(() => {
  hasher = new FakeHasher();
  sessions = new JoseSessionService(SECRET);
  login = new Login(new FakeUsers(), hasher, sessions, new InMemoryLoginThrottle());
});

describe("Login", () => {
  it("returns a session for the right credentials, ignoring email case and spaces", async () => {
    const result = await attempt("correct-password", "  Owner@Example.COM ");
    expect(result).toMatchObject({ ok: true, value: { user: { id: "u1" } } });
    if (result.ok) expect(await sessions.verify(result.value.token)).toEqual({ userId: "u1" });
  });

  it("gives the same answer for a wrong password, an unknown email and a malformed email", async () => {
    const wrong = await attempt("nope");
    const unknown = await attempt("nope", "nobody@example.com");
    const malformed = await attempt("nope", "not-an-email");
    for (const result of [wrong, unknown, malformed]) {
      expect(result).toMatchObject({
        ok: false,
        error: { code: "UNAUTHORIZED", message: "Invalid email or password" },
      });
    }
  });

  it("checks a hash even when the email is unknown", async () => {
    await attempt("nope", "nobody@example.com");
    expect(hasher.verifyCalls).toBe(1);
  });

  it("blocks after 5 failures, even with the right password", async () => {
    for (let i = 0; i < 5; i++) await attempt("nope");
    expect(await attempt("correct-password")).toMatchObject({
      ok: false,
      error: { code: "RATE_LIMITED" },
    });
  });

  it("blocks one email across different IPs", async () => {
    for (let i = 0; i < 5; i++) await attempt("nope", "owner@example.com", `9.9.9.${i}`);
    expect(await attempt("correct-password", "owner@example.com", "8.8.8.8")).toMatchObject({
      error: { code: "RATE_LIMITED" },
    });
  });

  it("forgets earlier failures after a successful login", async () => {
    for (let i = 0; i < 4; i++) await attempt("nope");
    expect((await attempt("correct-password")).ok).toBe(true);
    for (let i = 0; i < 4; i++) await attempt("nope");
    expect((await attempt("correct-password")).ok).toBe(true);
  });
});

describe("GetCurrentUser", () => {
  const current = (token: string | undefined, users = new FakeUsers()) =>
    new GetCurrentUser(sessions, users).execute({ token });

  it("accepts a valid session", async () => {
    const { token } = await sessions.issue("u1");
    expect(await current(token)).toEqual({
      ok: true,
      value: { id: "u1", email: "owner@example.com" },
    });
  });

  it("rejects a missing token, garbage, and a user that no longer exists", async () => {
    const { token } = await sessions.issue("u1");
    for (const result of [
      await current(undefined),
      await current("garbage"),
      await current(token, new FakeUsers([])),
    ]) {
      expect(result).toMatchObject({ ok: false, error: { code: "UNAUTHORIZED" } });
    }
  });
});
