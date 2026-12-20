import { getPortfolio } from "@/container";
import { errorResponse, parseLocaleQuery } from "../_lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const locale = parseLocaleQuery(request);
    const data = await getPortfolio().listProjects.execute({ locale });
    return Response.json({ data });
  } catch (error) {
    return errorResponse(error);
  }
}
