import { getPortfolio } from "@/container";
import { readJson, requireAdmin } from "../_lib/auth";
import { errorResponse, parseBody, parseLocaleQuery } from "../_lib/http";
import { createProjectBody } from "../_lib/project-schema";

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

export async function POST(request: Request) {
  try {
    await requireAdmin(request); // before reading the body: strangers get 401, nothing more
    const input = parseBody(createProjectBody, await readJson(request));
    const result = await getPortfolio().createProject.execute(input);
    if (!result.ok) return errorResponse(result.error);
    return Response.json(
      { data: result.value },
      { status: 201, headers: { Location: `/api/v1/projects/${result.value.slug}` } },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
