import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { POST as login } from "@/app/api/v1/auth/login/route";
import { DELETE, GET, PUT } from "@/app/api/v1/projects/[slug]/route";
import { POST as sign } from "@/app/api/v1/uploads/sign/route";
import { getPrisma } from "@/container";
import { seedDatabase } from "../../prisma/seed-database";

const OWNER = { email: "owner@example.com", password: "a-test-password" };
const SLUG = "product-hunt-clone";
const params = Promise.resolve({ slug: SLUG });

const request = (method: string, body?: unknown, cookie?: string) =>
  new Request(`http://localhost/api/v1/projects/${SLUG}`, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

let cookie: string;

describe("update and delete (integration)", () => {
  beforeAll(async () => {
    const prisma = getPrisma();
    await prisma.project.deleteMany();
    await prisma.user.deleteMany();
    await seedDatabase(prisma, OWNER);
    const response = await login(
      new Request("http://localhost/api/v1/auth/login", {
        method: "POST",
        headers: { "x-forwarded-for": "10.9.9.9" },
        body: JSON.stringify(OWNER),
      }),
    );
    cookie = response.headers.get("set-cookie")!.split(";")[0]!;
  });

  afterAll(async () => {
    await getPrisma().project.deleteMany();
    await getPrisma().user.deleteMany();
    await getPrisma().$disconnect();
  });

  const update = {
    translations: { en: { title: "Edited", description: "Edited description" } },
    features: [{ text: { en: "A" } }, { text: { en: "B" } }, { text: { en: "C" } }],
    links: [{ kind: "REPO", url: "https://github.com/Itslucassantos/product-hunt-clone-backend" }],
    published: true,
  };

  it("rejects strangers", async () => {
    expect((await PUT(request("PUT", update), { params })).status).toBe(401);
    expect((await DELETE(request("DELETE"), { params })).status).toBe(401);
    expect((await sign(request("POST"))).status).toBe(401);
  });

  it("replaces the project content and publishes it", async () => {
    const response = await PUT(request("PUT", update, cookie), { params });
    expect(response.status).toBe(200);

    const { data } = await (await GET(request("GET"), { params })).json();
    expect(data.title).toBe("Edited");
    expect(data.features).toEqual(["A", "B", "C"]);
    expect(data.techStack).toEqual([]);
    expect(data.caseStudy).toBeNull();
    expect(data.links).toHaveLength(1);
  });

  it("answers 400 when the update breaks a rule", async () => {
    const response = await PUT(request("PUT", { ...update, links: [] }, cookie), { params });
    expect(response.status).toBe(400);
  });

  it("deletes the project, then answers 404", async () => {
    expect((await DELETE(request("DELETE", undefined, cookie), { params })).status).toBe(204);
    expect((await DELETE(request("DELETE", undefined, cookie), { params })).status).toBe(404);
    expect((await GET(request("GET"), { params })).status).toBe(404);
  });

  it("explains when image upload is not configured", async () => {
    const response = await sign(request("POST", undefined, cookie));
    expect(response.status).toBe(400);
  });
});
