import type { AdminUser } from "@/modules/identity/domain/admin-user";
import { Email } from "@/modules/identity/domain/email";
import type { PasswordHasher } from "@/modules/identity/application/ports/password-hasher";
import type { UserRepository } from "@/modules/identity/application/ports/user.repository";

/** Cheap stand-in for bcrypt: "hash:<password>". Counts calls to verify. */
export class FakeHasher implements PasswordHasher {
  verifyCalls = 0;
  async hash(password: string) {
    return `hash:${password}`;
  }
  async verify(password: string, hash: string) {
    this.verifyCalls++;
    return hash === `hash:${password}`;
  }
}

export const owner: AdminUser = {
  id: "u1",
  email: Email.create("owner@example.com"),
  passwordHash: "hash:correct-password",
};

export class FakeUsers implements UserRepository {
  constructor(private readonly users: AdminUser[] = [owner]) {}
  async findByEmail(email: Email) {
    return this.users.find((u) => u.email.value === email.value) ?? null;
  }
  async findById(id: string) {
    return this.users.find((u) => u.id === id) ?? null;
  }
}
