import { DomainError } from "@/shared/kernel/domain-error";
import { err, ok, type Result } from "@/shared/kernel/result";
import { Email } from "../../domain/email";
import type { LoginThrottle } from "../ports/login-throttle";
import type { PasswordHasher } from "../ports/password-hasher";
import type { SessionService } from "../ports/session-service";
import type { UserRepository } from "../ports/user.repository";

export type LoginResult = {
  token: string;
  expiresAt: Date;
  user: { id: string; email: string };
};

export class Login {
  private dummyHash?: Promise<string>;

  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly sessions: SessionService,
    private readonly throttle: LoginThrottle,
  ) {}

  async execute(input: {
    email: string;
    password: string;
    ip: string;
  }): Promise<Result<LoginResult, DomainError>> {
    const ipKey = `ip:${input.ip}`;
    let email: Email | null = null;
    try {
      email = Email.create(input.email);
    } catch {
      // Handled below as a failed attempt, so the answer looks like any other failure.
    }
    const keys = email ? [ipKey, `email:${email.value}`] : [ipKey];

    const { blocked } = this.throttle.check(keys);
    if (blocked) return err(new DomainError("RATE_LIMITED", "Too many attempts. Try again later."));

    const user = email ? await this.users.findByEmail(email) : null;
    // Always compare against a hash, so an unknown email takes as long as a wrong password.
    const hash = user?.passwordHash ?? (await this.getDummyHash());
    const valid = await this.hasher.verify(input.password, hash);

    if (!user || !valid) {
      this.throttle.recordFailure(keys);
      return err(new DomainError("UNAUTHORIZED", "Invalid email or password"));
    }
    this.throttle.reset(keys);
    const session = await this.sessions.issue(user.id);
    return ok({ ...session, user: { id: user.id, email: user.email.value } });
  }

  private getDummyHash(): Promise<string> {
    this.dummyHash ??= this.hasher.hash(crypto.randomUUID());
    return this.dummyHash;
  }
}
