import { DomainError } from "@/shared/kernel/domain-error";

export const invalid = (message: string) => new DomainError("VALIDATION", message);

/** Trims a required text field and rejects it when empty. */
export function requireText(value: string, field: string): string {
  const text = value.trim();
  if (!text) throw invalid(`${field} is required`);
  return text;
}
