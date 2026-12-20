import type { Email } from "./email";

/** The single owner of the portfolio. There is no public sign-up. */
export type AdminUser = {
  readonly id: string;
  readonly email: Email;
  readonly passwordHash: string;
};
