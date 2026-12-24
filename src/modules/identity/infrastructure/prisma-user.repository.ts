import type { PrismaClient } from "@/generated/prisma/client";
import type { UserRepository } from "../application/ports/user.repository";
import type { AdminUser } from "../domain/admin-user";
import { Email } from "../domain/email";

type Row = { id: string; email: string; passwordHash: string };

const toDomain = (row: Row | null): AdminUser | null =>
  row && { id: row.id, email: Email.create(row.email), passwordHash: row.passwordHash };

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByEmail(email: Email) {
    // The seed stores the email as typed, so match without regard to case.
    const row = await this.prisma.user.findFirst({
      where: { email: { equals: email.value, mode: "insensitive" } },
    });
    return toDomain(row);
  }

  async findById(id: string) {
    return toDomain(await this.prisma.user.findUnique({ where: { id } }));
  }
}
