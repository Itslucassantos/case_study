import { describe, expect, it } from "vitest";
import { VideoLink } from "@/modules/portfolio/domain/value-objects/video-link";

describe("VideoLink", () => {
  it.each([
    [
      "https://drive.google.com/file/d/abc_123/view?usp=drive_link",
      "google-drive",
      "https://drive.google.com/file/d/abc_123/preview",
    ],
    [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "youtube",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    ],
    [
      "https://youtu.be/dQw4w9WgXcQ",
      "youtube",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    ],
    [
      "https://www.youtube.com/shorts/dQw4w9WgXcQ",
      "youtube",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    ],
    ["https://vimeo.com/123456", "vimeo", "https://player.vimeo.com/video/123456"],
    ["https://www.loom.com/share/abc123", "loom", "https://www.loom.com/embed/abc123"],
  ])("embeds %s", (url, provider, embedUrl) => {
    const video = VideoLink.create(url);
    expect(video.provider).toBe(provider);
    expect(video.embedUrl).toBe(embedUrl);
    expect(video.originalUrl).toBe(url);
  });

  it("keeps an unknown https URL as a plain external link", () => {
    const video = VideoLink.create("https://example.com/demo");
    expect(video.provider).toBe("external");
    expect(video.embedUrl).toBeNull();
  });

  it("does not embed a known host with a path it cannot parse", () => {
    expect(VideoLink.create("https://drive.google.com/drive/folders/xyz").embedUrl).toBeNull();
    expect(VideoLink.create("https://vimeo.com/channels/staffpicks").embedUrl).toBeNull();
  });

  it("rejects malformed and non-https URLs", () => {
    expect(() => VideoLink.create("not a url")).toThrow();
    expect(() => VideoLink.create("http://youtu.be/abc")).toThrow();
    expect(() => VideoLink.create("javascript:alert(1)")).toThrow();
  });
});
