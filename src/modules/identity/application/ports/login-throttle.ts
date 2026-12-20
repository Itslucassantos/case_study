/** Limits failed logins. Each attempt is counted under several keys (for example IP and email). */
export interface LoginThrottle {
  check(keys: string[]): { blocked: boolean; retryAfterSeconds: number };
  recordFailure(keys: string[]): void;
  reset(keys: string[]): void;
}
