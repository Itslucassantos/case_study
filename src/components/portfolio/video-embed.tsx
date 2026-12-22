"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { playIcon } from "@/components/ui/icons";

type VideoEmbedProps = {
  embedUrl: string;
  title: string;
  playLabel: string;
};

/**
 * A 16:9 poster that loads the provider's iframe only after a click, so the page stays fast and
 * no third-party cookie is set before the visitor asks for the video.
 */
export function VideoEmbed({ embedUrl, title, playLabel }: VideoEmbedProps) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="border-line bg-band relative aspect-video w-full border">
      {playing ? (
        <iframe
          src={embedUrl}
          title={title}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          referrerPolicy="no-referrer"
          allow="fullscreen; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={playLabel}
          className="field group absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-3"
        >
          <Icon
            icon={playIcon}
            className="text-6xl transition-transform duration-500 group-hover:scale-110"
          />
          <span className="font-mono text-xs tracking-widest uppercase">{title}</span>
        </button>
      )}
    </div>
  );
}
