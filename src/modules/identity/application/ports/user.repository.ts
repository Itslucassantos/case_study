import type { AdminUser } from "../../domain/admin-user";
import type { Email } from "../../domain/email";

export interface UserRepository {
  findByEmail(email: Email): Promise<AdminUser | null>;
  findById(id: string): Promise<AdminUser | null>;
}
