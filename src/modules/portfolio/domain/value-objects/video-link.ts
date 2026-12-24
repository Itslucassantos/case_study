import { parseHttpsUrl } from "./https-url";

export type VideoProvider = "google-drive" | "youtube" | "vimeo" | "loom" | "external";

type Embed = { provider: VideoProvider; embedUrl: string };

const ID = /^[A-Za-z0-9_-]+$/;

function detect(url: URL): Embed | null {
  const host = url.hostname.replace(/^(www|m)\./, "");
  const [first, second, third] = url.pathname.split("/").filter(Boolean);
  const embed = (
    provider: VideoProvider,
    id: string | null | undefined,
    to: (id: string) => string,
  ) => (id && ID.test(id) ? { provider, embedUrl: to(id) } : null);
  const youtube = (id: string | null | undefined) =>
    embed("youtube", id, (v) => `https://www.youtube-nocookie.com/embed/${v}`);

  switch (host) {
    case "drive.google.com":
      return first === "file" && second === "d"
        ? embed("google-drive", third, (id) => `https://drive.google.com/file/d/${id}/preview`)
        : null;
    case "youtube.com":
      if (first === "watch") return youtube(url.searchParams.get("v"));
      return first === "shorts" ? youtube(second) : null;
    case "youtu.be":
      return youtube(first);
    case "vimeo.com":
      return /^\d+$/.test(first ?? "")
        ? embed("vimeo", first, (id) => `https://player.vimeo.com/video/${id}`)
        : null;
    case "loom.com":
      return first === "share"
        ? embed("loom", second, (id) => `https://www.loom.com/embed/${id}`)
        : null;
    default:
      return null;
  }
}

/** A demo video. Unknown https URLs are kept as plain external links (no embed). */
export class VideoLink {
  private constructor(
    public readonly provider: VideoProvider,
    public readonly embedUrl: string | null,
    public readonly originalUrl: string,
  ) {}

  static create(value: string): VideoLink {
    const url = parseHttpsUrl(value, "Video URL");
    const embed = detect(url);
    return new VideoLink(embed?.provider ?? "external", embed?.embedUrl ?? null, value.trim());
  }
}
