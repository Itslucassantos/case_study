import { DomainError } from "@/shared/kernel/domain-error";
import { err, ok, type Result } from "@/shared/kernel/result";
import type { SessionService } from "../ports/session-service";
import type { UserRepository } from "../ports/user.repository";

export class GetCurrentUser {
  constructor(
    private readonly sessions: SessionService,
    private readonly users: UserRepository,
  ) {}

  async execute(input: {
    token: string | undefined;
  }): Promise<Result<{ id: string; email: string }, DomainError>> {
    const unauthorized = () => err(new DomainError("UNAUTHORIZED", "Authentication required"));
    if (!input.token) return unauthorized();
    const session = await this.sessions.verify(input.token);
    // A valid token for a user that no longer exists is not accepted.
    const user = session && (await this.users.findById(session.userId));
    return user ? ok({ id: user.id, email: user.email.value }) : unauthorized();
  }
}
