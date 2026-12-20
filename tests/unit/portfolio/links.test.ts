import { describe, expect, it } from "vitest";
import { ProjectLink } from "@/modules/portfolio/domain/value-objects/project-link";
import { VideoLink } from "@/modules/portfolio/domain/value-objects/video-link";
import { DomainError } from "@/shared/kernel/domain-error";

describe("ProjectLink", () => {
  it("reads the repository name", () => {
    const link = ProjectLink.create({ kind: "REPO", url: "https://github.com/me/my_repo.js" });
    expect(link.repositoryName).toBe("my_repo.js");
  });

  it.each([
    "http://github.com/me/repo",
    "https://gitlab.com/me/repo",
    "https://github.com/me",
    "https://github.com/me/repo/tree/main",
    "https://github.com/me/repo.git",
    "https://github.com/me/..",
    "git@github.com:me/repo.git",
  ])("rejects %s as a repository", (url) => {
    expect(() => ProjectLink.create({ kind: "REPO", url })).toThrow(DomainError);
  });

  it("accepts any https URL for live and docs links", () => {
    const link = ProjectLink.create({ kind: "DOCS", url: "https://docs.example.com/a" });
    expect(link.repositoryName).toBeNull();
    expect(() => ProjectLink.create({ kind: "LIVE", url: "javascript:alert(1)" })).toThrow(
      DomainError,
    );
  });
});

describe("VideoLink", () => {
  it.each([
    [
      "https://drive.google.com/file/d/abc_1-2/view?usp=drive_link",
      "google-drive",
      "https://drive.google.com/file/d/abc_1-2/preview",
    ],
    [
      "https://www.youtube.com/watch?v=xyz",
      "youtube",
      "https://www.youtube-nocookie.com/embed/xyz",
    ],
    ["https://youtu.be/xyz", "youtube", "https://www.youtube-nocookie.com/embed/xyz"],
    ["https://youtube.com/shorts/xyz", "youtube", "https://www.youtube-nocookie.com/embed/xyz"],
    ["https://vimeo.com/12345", "vimeo", "https://player.vimeo.com/video/12345"],
    ["https://www.loom.com/share/abc123", "loom", "https://www.loom.com/embed/abc123"],
  ])("embeds %s", (url, provider, embedUrl) => {
    expect(VideoLink.create(url)).toMatchObject({ provider, embedUrl, originalUrl: url });
  });

  it.each([
    "https://example.com/demo.mp4",
    "https://youtube.com.evil.test/watch?v=xyz",
    "https://vimeo.com/about",
    "https://drive.google.com/drive/folders/abc",
  ])("keeps %s as an external link", (url) => {
    expect(VideoLink.create(url)).toMatchObject({ provider: "external", embedUrl: null });
  });

  it.each(["not a url", "http://youtu.be/xyz", "https://user:pw@youtu.be/xyz"])(
    "rejects %j",
    (url) => {
      expect(() => VideoLink.create(url)).toThrow(DomainError);
    },
  );
});
