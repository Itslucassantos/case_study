import { getPortfolio } from "@/container";
import { readJson, requireAdmin } from "../../_lib/auth";
import { errorResponse, parseBody, parseLocaleQuery } from "../../_lib/http";
import { updateProjectBody } from "../../_lib/project-schema";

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

// The segment is the slug, like the GET above: Next.js needs one name per URL level, and the slug
// is the public identifier of a project.
export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await requireAdmin(request);
    const { slug } = await params;
    const input = parseBody(updateProjectBody, await readJson(request));
    const result = await getPortfolio().updateProject.execute(slug, input);
    return result.ok ? Response.json({ data: result.value }) : errorResponse(result.error);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await requireAdmin(request);
    const { slug } = await params;
    const result = await getPortfolio().deleteProject.execute(slug);
    return result.ok ? new Response(null, { status: 204 }) : errorResponse(result.error);
  } catch (error) {
    return errorResponse(error);
  }
}
