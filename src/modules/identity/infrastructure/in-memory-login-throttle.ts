import type { LoginThrottle } from "../application/ports/login-throttle";

const MAX_KEYS = 10_000;

/**
 * Counts failures per key in a time window. State lives in the memory of one server instance, so
 * on serverless hosting each instance counts separately. Swap it for a shared store (Redis, the
 * database) behind the same port if that becomes a problem.
 */
export class InMemoryLoginThrottle implements LoginThrottle {
  private readonly failures = new Map<string, number[]>();

  constructor(
    private readonly maxFailures = 5,
    private readonly windowMs = 15 * 60 * 1000,
    private readonly now: () => number = Date.now,
  ) {}

  check(keys: string[]) {
    let retryAfterMs = 0;
    for (const key of keys) {
      const recent = this.recent(key);
      if (recent.length >= this.maxFailures) {
        retryAfterMs = Math.max(retryAfterMs, (recent[0] ?? 0) + this.windowMs - this.now());
      }
    }
    return { blocked: retryAfterMs > 0, retryAfterSeconds: Math.ceil(retryAfterMs / 1000) };
  }

  recordFailure(keys: string[]) {
    for (const key of keys) {
      this.failures.set(key, [...this.recent(key), this.now()]);
    }
    if (this.failures.size > MAX_KEYS) this.prune();
  }

  reset(keys: string[]) {
    for (const key of keys) this.failures.delete(key);
  }

  private recent(key: string): number[] {
    const cutoff = this.now() - this.windowMs;
    const recent = (this.failures.get(key) ?? []).filter((t) => t > cutoff);
    if (recent.length === 0) this.failures.delete(key);
    return recent;
  }

  /** Bounds memory: drops expired keys, then the oldest ones. */
  private prune() {
    for (const key of [...this.failures.keys()]) this.recent(key);
    for (const key of this.failures.keys()) {
      if (this.failures.size <= MAX_KEYS) break;
      this.failures.delete(key);
    }
  }
}
