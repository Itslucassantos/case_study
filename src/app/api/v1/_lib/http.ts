import { z } from "zod";
import { DEFAULT_LOCALE, LOCALES } from "@/modules/portfolio/domain/value-objects/locale";
import { DomainError, HTTP_STATUS } from "@/shared/kernel/domain-error";

const query = z.object({ locale: z.enum(LOCALES).default(DEFAULT_LOCALE) });

/** Reads `?locale=en|pt`. */
export function parseLocaleQuery(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = query.safeParse(params);
  if (!parsed.success) {
    throw new DomainError("VALIDATION", `locale must be one of: ${LOCALES.join(", ")}`);
  }
  return parsed.data.locale;
}

/** The one place where errors become HTTP responses: `{ error: { code, message } }`. */
export function errorResponse(error: unknown): Response {
  if (error instanceof DomainError) {
    const { code, message } = error;
    return Response.json({ error: { code, message } }, { status: HTTP_STATUS[code] });
  }
  console.error(error);
  // Unexpected failures never leak details to the client.
  return Response.json(
    { error: { code: "INTERNAL", message: "Something went wrong" } },
    { status: 500 },
  );
}
