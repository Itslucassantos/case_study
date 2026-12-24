export interface SessionService {
  issue(userId: string): Promise<{ token: string; expiresAt: Date }>;
  /** Returns null for any token that is malformed, tampered with or expired. */
  verify(token: string): Promise<{ userId: string } | null>;
}
