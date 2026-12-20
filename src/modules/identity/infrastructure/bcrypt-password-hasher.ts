import { compare, hash } from "bcryptjs";
import type { PasswordHasher } from "../application/ports/password-hasher";

export class BcryptPasswordHasher implements PasswordHasher {
  constructor(private readonly cost = 12) {}

  hash(password: string) {
    return hash(password, this.cost);
  }

  verify(password: string, passwordHash: string) {
    return compare(password, passwordHash);
  }
}
