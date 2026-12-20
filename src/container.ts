import { GetCurrentUser } from "@/modules/identity/application/use-cases/get-current-user";
import { Login } from "@/modules/identity/application/use-cases/login";
import { BcryptPasswordHasher } from "@/modules/identity/infrastructure/bcrypt-password-hasher";
import { InMemoryLoginThrottle } from "@/modules/identity/infrastructure/in-memory-login-throttle";
import { JoseSessionService } from "@/modules/identity/infrastructure/jose-session.service";
import { PrismaUserRepository } from "@/modules/identity/infrastructure/prisma-user.repository";
import { CreateProject } from "@/modules/portfolio/application/use-cases/create-project";
import { GetProjectBySlug } from "@/modules/portfolio/application/use-cases/get-project-by-slug";
import { ListProjects } from "@/modules/portfolio/application/use-cases/list-projects";
import { PrismaProjectRepository } from "@/modules/portfolio/infrastructure/prisma-project.repository";
import { getEnv } from "@/shared/config/env";
import { createPrismaClient } from "@/shared/db/prisma";

/**
 * Composition root: the only place that builds infrastructure and wires it to the ports.
 */
// Kept on globalThis so that hot reloads in development don't reset them (a new connection pool,
// or an empty login-attempt counter, on every reload).
const cache = globalThis as {
  prisma?: ReturnType<typeof createPrismaClient>;
  loginThrottle?: InMemoryLoginThrottle;
};

export function getPrisma() {
  cache.prisma ??= createPrismaClient(getEnv().DATABASE_URL);
  return cache.prisma;
}

export function getPortfolio() {
  const projects = new PrismaProjectRepository(getPrisma());
  return {
    listProjects: new ListProjects(projects),
    getProjectBySlug: new GetProjectBySlug(projects),
    createProject: new CreateProject(projects, () => crypto.randomUUID()),
  };
}

/** Only the session service, for code that must not open a database connection (the proxy). */
export function getSessionService() {
  return new JoseSessionService(getEnv().SESSION_SECRET);
}

export function getIdentity() {
  const users = new PrismaUserRepository(getPrisma());
  const sessions = getSessionService();
  cache.loginThrottle ??= new InMemoryLoginThrottle();
  return {
    login: new Login(users, new BcryptPasswordHasher(), sessions, cache.loginThrottle),
    getCurrentUser: new GetCurrentUser(sessions, users),
  };
}
