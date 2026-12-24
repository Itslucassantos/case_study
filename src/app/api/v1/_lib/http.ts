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

/** Validates a request body. Failures answer 400 with the list of problems in `details`. */
export class BodyError extends Error {
  constructor(public readonly issues: { path: string; message: string }[]) {
    super("Invalid request body");
  }
}

export function parseBody<S extends z.ZodType>(schema: S, body: unknown): z.output<S> {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new BodyError(
      parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    );
  }
  return parsed.data;
}

/** The one place where errors become HTTP responses: `{ error: { code, message, details? } }`. */
export function errorResponse(error: unknown): Response {
  if (error instanceof BodyError) {
    return Response.json(
      { error: { code: "VALIDATION", message: error.message, details: error.issues } },
      { status: HTTP_STATUS.VALIDATION },
    );
  }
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
