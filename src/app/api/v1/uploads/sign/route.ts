import { getImageStorage } from "@/container";
import { requireAdmin } from "../../_lib/auth";
import { errorResponse } from "../../_lib/http";

export const dynamic = "force-dynamic";

const FOLDER = "case-study-portfolio";

/** Signed parameters for an upload straight from the browser to Cloudinary. */
export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    const data = await getImageStorage().createUploadSignature(FOLDER);
    return Response.json({ data });
  } catch (error) {
    return errorResponse(error);
  }
}
