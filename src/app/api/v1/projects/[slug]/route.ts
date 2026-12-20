import { getPortfolio } from "@/container";
import { errorResponse, parseLocaleQuery } from "../../_lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const locale = parseLocaleQuery(request);
    const { slug } = await params;
    const result = await getPortfolio().getProjectBySlug.execute({ slug, locale });
    return result.ok ? Response.json({ data: result.value }) : errorResponse(result.error);
  } catch (error) {
    return errorResponse(error);
  }
}
