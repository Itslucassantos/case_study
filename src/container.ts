import { GetCurrentUser } from "@/modules/identity/application/use-cases/get-current-user";
import { Login } from "@/modules/identity/application/use-cases/login";
import { BcryptPasswordHasher } from "@/modules/identity/infrastructure/bcrypt-password-hasher";
import { InMemoryLoginThrottle } from "@/modules/identity/infrastructure/in-memory-login-throttle";
import { JoseSessionService } from "@/modules/identity/infrastructure/jose-session.service";
import { PrismaUserRepository } from "@/modules/identity/infrastructure/prisma-user.repository";
import { DeleteProject } from "@/modules/portfolio/application/use-cases/delete-project";
import { GetProjectForEdit } from "@/modules/portfolio/application/use-cases/get-project-for-edit";
import { ListAllProjects } from "@/modules/portfolio/application/use-cases/list-all-projects";
import { UpdateProject } from "@/modules/portfolio/application/use-cases/update-project";
import { CreateProject } from "@/modules/portfolio/application/use-cases/create-project";
import { GetProjectBySlug } from "@/modules/portfolio/application/use-cases/get-project-by-slug";
import { ListProjects } from "@/modules/portfolio/application/use-cases/list-projects";
import { CloudinaryImageStorage } from "@/modules/portfolio/infrastructure/cloudinary-image.storage";
import { PrismaProjectRepository } from "@/modules/portfolio/infrastructure/prisma-project.repository";
import { DomainError } from "@/shared/kernel/domain-error";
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
    updateProject: new UpdateProject(projects),
    deleteProject: new DeleteProject(projects),
    listAllProjects: new ListAllProjects(projects),
    getProjectForEdit: new GetProjectForEdit(projects),
  };
}

export function getImageStorage() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = getEnv();
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new DomainError("VALIDATION", "Image upload is not configured (Cloudinary variables)");
  }
  return new CloudinaryImageStorage({
    cloudName: CLOUDINARY_CLOUD_NAME,
    apiKey: CLOUDINARY_API_KEY,
    apiSecret: CLOUDINARY_API_SECRET,
  });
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
