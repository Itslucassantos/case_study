import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { POST as login } from "@/app/api/v1/auth/login/route";
import { POST as logout } from "@/app/api/v1/auth/logout/route";
import { GET as getProject } from "@/app/api/v1/projects/[slug]/route";
import { POST as createProject } from "@/app/api/v1/projects/route";
import { getPrisma } from "@/container";
import { proxy } from "@/proxy";
import { NextRequest } from "next/server";
import { seedDatabase } from "../../prisma/seed-database";
import { projectInput } from "../unit/portfolio/project-input";

const OWNER = { email: "owner@example.com", password: "a-test-password" };
let ipCounter = 0;
const newIp = () => `10.0.0.${++ipCounter}`;

const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`http://localhost/api/v1${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const doLogin = (body: unknown, ip = newIp()) =>
  login(post("/auth/login", body, { "x-forwarded-for": ip }));

/** "session=<token>" taken from a login response, ready to send back as a Cookie header. */
const cookieOf = (response: Response) => response.headers.get("set-cookie")!.split(";")[0]!;

// The API assigns the id itself, and rejects unknown fields.
const newProject: Partial<ReturnType<typeof projectInput>> = projectInput({
  slug: "created-by-api",
  published: true,
});
delete newProject.id;

async function loggedInCookie() {
  const response = await doLogin(OWNER);
  expect(response.status).toBe(200);
  return cookieOf(response);
}

describe("auth and protected writes (integration)", () => {
  beforeAll(async () => {
    const prisma = getPrisma();
    await prisma.project.deleteMany();
    await prisma.user.deleteMany();
    await seedDatabase(prisma, OWNER);
  });

  afterAll(async () => {
    await getPrisma().project.deleteMany();
    await getPrisma().user.deleteMany();
    await getPrisma().$disconnect();
  });

  it("logs in with a secure cookie", async () => {
    const response = await doLogin({ email: " OWNER@example.com", password: OWNER.password });
    const cookie = response.headers.get("set-cookie")!;

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: { email: OWNER.email } });
    expect(cookie).toMatch(/^session=[\w-]+\.[\w-]+\.[\w-]+;/);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
  });

  it("answers 401 with the same message for a wrong password and an unknown email", async () => {
    const wrong = await doLogin({ email: OWNER.email, password: "wrong" });
    const unknown = await doLogin({ email: "nobody@example.com", password: "wrong" });

    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(await wrong.json()).toEqual(await unknown.json());
    expect(wrong.headers.get("set-cookie")).toBeNull();
  });

  it("answers 400 for a bad body", async () => {
    for (const body of [
      "not json",
      {},
      { email: "a@b.co", password: "" },
      { ...OWNER, extra: 1 },
    ]) {
      expect((await doLogin(body)).status).toBe(400);
    }
  });

  it("limits login attempts with 429", async () => {
    const ip = newIp();
    const email = "locked@example.com";
    for (let i = 0; i < 5; i++) {
      expect((await doLogin({ email, password: "x" }, ip)).status).toBe(401);
    }
    expect((await doLogin({ email, password: "x" }, ip)).status).toBe(429);
    // Another client is not affected.
    expect((await doLogin(OWNER)).status).toBe(200);
  });

  it("creates a project only for a logged-in owner", async () => {
    const cookie = await loggedInCookie();
    const response = await createProject(post("/projects", newProject, { cookie }));

    expect(response.status).toBe(201);
    expect(response.headers.get("location")).toBe("/api/v1/projects/created-by-api");
    expect(await response.json()).toMatchObject({ data: { slug: "created-by-api" } });

    const stored = await getProject(
      new Request("http://localhost/api/v1/projects/created-by-api"),
      {
        params: Promise.resolve({ slug: "created-by-api" }),
      },
    );
    expect(stored.status).toBe(200);
  });

  it("answers 401 without a session, with a forged one, or after the user is gone", async () => {
    const body = { ...newProject, slug: "should-not-exist" };
    const cookie = await loggedInCookie();
    const [header, payload, signature] = cookie.replace("session=", "").split(".");
    const forged = `session=${header}.${btoa(JSON.stringify({ sub: "x" })).replaceAll("=", "")}.${signature}`;

    for (const headers of [
      {} as Record<string, string>,
      { cookie: forged },
      { cookie: "session=garbage" },
    ]) {
      const response = await createProject(post("/projects", body, headers));
      expect(response.status).toBe(401);
      expect(await response.json()).toMatchObject({ error: { code: "UNAUTHORIZED" } });
    }
    expect(payload).toBeTruthy();

    await getPrisma().user.deleteMany();
    expect((await createProject(post("/projects", body, { cookie }))).status).toBe(401);
    await seedDatabase(getPrisma(), OWNER);
  });

  it("answers 400 with details for an invalid body and 409 for a taken slug", async () => {
    const cookie = await loggedInCookie();

    const invalid = await createProject(
      post("/projects", { ...newProject, features: [] }, { cookie }),
    );
    expect(invalid.status).toBe(400);
    expect(await invalid.json()).toMatchObject({ error: { code: "VALIDATION" } });

    const shape = await createProject(post("/projects", { slug: 5 }, { cookie }));
    expect(shape.status).toBe(400);
    const { error } = await shape.json();
    expect(error.details.map((d: { path: string }) => d.path)).toContain("slug");

    const taken = await createProject(
      post("/projects", { ...newProject, slug: "created-by-api" }, { cookie }),
    );
    expect(taken.status).toBe(409);
  });

  it("logs out by clearing the cookie", async () => {
    const response = await logout();
    expect(response.status).toBe(204);
    expect(response.headers.get("set-cookie")).toMatch(/^session=;.*Max-Age=0/);
  });

  it("redirects admin pages to the login page unless there is a valid session", async () => {
    const visit = (path: string, cookie?: string) =>
      proxy(new NextRequest(`http://localhost${path}`, { headers: cookie ? { cookie } : {} }));

    const anonymous = await visit("/admin/projects");
    expect(anonymous.headers.get("location")).toBe("http://localhost/login");
    expect((await visit("/pt/admin/projects")).headers.get("location")).toBe(
      "http://localhost/pt/login",
    );
    expect((await visit("/admin", "session=garbage")).status).toBe(307);

    const allowed = await visit("/admin/projects", await loggedInCookie());
    expect(allowed.headers.get("location")).toBeNull();
    // English has no URL prefix, so the page is served through an internal rewrite.
    expect(allowed.headers.get("x-middleware-rewrite")).toBe("http://localhost/en/admin/projects");
  });
});
