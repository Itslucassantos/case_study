import { invalid } from "../errors";

/** Parses an absolute https URL without embedded credentials. */
export function parseHttpsUrl(value: string, field: string): URL {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw invalid(`${field} is not a valid URL: "${value}"`);
  }
  if (url.protocol !== "https:" || url.username || url.password) {
    throw invalid(`${field} must be a plain https URL: "${value}"`);
  }
  return url;
}
