import { DomainError } from "@/shared/kernel/domain-error";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** A normalized (trimmed, lower-case) email address. */
export class Email {
  private constructor(public readonly value: string) {}

  static create(value: string): Email {
    const v = value.trim().toLowerCase();
    if (v.length > 254 || !EMAIL.test(v)) {
      throw new DomainError("VALIDATION", `Invalid email: "${value}"`);
    }
    return new Email(v);
  }
}
