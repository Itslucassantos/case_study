import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { GET as getProject } from "@/app/api/v1/projects/[slug]/route";
import { GET as listProjects } from "@/app/api/v1/projects/route";
import { getPrisma } from "@/container";
import { seedDatabase } from "../../prisma/seed-database";

const url = (path: string) => new Request(`http://localhost/api/v1${path}`);
const one = (slug: string, query = "") =>
  getProject(url(`/projects/${slug}${query}`), { params: Promise.resolve({ slug }) });

describe("projects API (integration)", () => {
  beforeAll(async () => {
    const prisma = getPrisma();
    await prisma.project.deleteMany();
    await prisma.user.deleteMany();
    await seedDatabase(prisma, { email: "owner@example.com", password: "a-test-password" });
    await prisma.project.updateMany({
      where: { slug: { in: ["product-hunt-clone", "app-tasks"] } },
      data: { published: true },
    });
  });

  afterAll(async () => {
    await getPrisma().project.deleteMany();
    await getPrisma().user.deleteMany();
    await getPrisma().$disconnect();
  });

  it("lists only published projects, in English by default", async () => {
    const response = await listProjects(url("/projects"));
    const { data } = await response.json();

    expect(response.status).toBe(200);
    expect(data.map((p: { slug: string }) => p.slug)).toEqual(["product-hunt-clone", "app-tasks"]);
    expect(data[0].title).toBe("Product Hunt Clone");
    expect(data[0].links).toHaveLength(2);
  });

  it("returns one project in Portuguese", async () => {
    const response = await one("product-hunt-clone", "?locale=pt");
    const { data } = await response.json();

    expect(response.status).toBe(200);
    expect(data.title).toBe("Clone do Product Hunt");
    expect(data.features).toHaveLength(3);
    expect(data.techStack[0].name).toBe("Next.js");
    expect(data.video.provider).toBe("google-drive");
  });

  it.each(["wiki-for-fans", "missing"])("answers 404 for %s", async (slug) => {
    const response = await one(slug);
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ error: { code: "NOT_FOUND" } });
  });

  it("answers 400 for an unsupported locale", async () => {
    for (const response of [
      await listProjects(url("/projects?locale=fr")),
      await one("app-tasks", "?locale=fr"),
    ]) {
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({ error: { code: "VALIDATION" } });
    }
  });

  it("hides the details of unexpected failures", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const query = vi
      .spyOn(getPrisma().project, "findMany")
      .mockRejectedValueOnce(new Error("secret connection string"));

    const response = await listProjects(url("/projects"));

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("secret");
    expect(log).toHaveBeenCalled();
    query.mockRestore();
    log.mockRestore();
  });
});
