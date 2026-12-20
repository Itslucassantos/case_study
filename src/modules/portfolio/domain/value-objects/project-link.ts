import { invalid } from "../errors";
import { parseHttpsUrl } from "./https-url";

export const LINK_KINDS = [
  "REPO_FRONTEND",
  "REPO_BACKEND",
  "REPO_SHARED",
  "REPO",
  "LIVE",
  "DOCS",
] as const;
export type LinkKind = (typeof LINK_KINDS)[number];

const GITHUB_REPO = /^https:\/\/github\.com\/[A-Za-z0-9](?:[A-Za-z0-9-]*)\/([A-Za-z0-9._-]+)$/;

export class ProjectLink {
  private constructor(
    public readonly kind: LinkKind,
    public readonly url: string,
  ) {}

  static create(input: { kind: LinkKind; url: string }): ProjectLink {
    if (!LINK_KINDS.includes(input.kind)) throw invalid(`Unknown link kind: "${input.kind}"`);
    const url = input.url.trim();
    const link = new ProjectLink(input.kind, url);
    if (link.isRepository) {
      const name = GITHUB_REPO.exec(url)?.[1];
      if (!name || name === "." || name === ".." || name.endsWith(".git")) {
        throw invalid(`Repository links must be https://github.com/<owner>/<repo>: "${url}"`);
      }
    } else {
      parseHttpsUrl(url, "Link");
    }
    return link;
  }

  get isRepository(): boolean {
    return this.kind.startsWith("REPO");
  }

  get repositoryName(): string | null {
    return this.isRepository ? (GITHUB_REPO.exec(this.url)?.[1] ?? null) : null;
  }
}
