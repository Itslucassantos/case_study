"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { playIcon } from "@/components/ui/icons";

type VideoEmbedProps = {
  embedUrl: string;
  title: string;
  playLabel: string;
  /** Still shown before the video is played, usually the project cover. */
  posterUrl?: string | null;
};

/**
 * A 16:9 poster that loads the provider's iframe only after a click, so the page stays fast and
 * no third-party cookie is set before the visitor asks for the video.
 */
export function VideoEmbed({ embedUrl, title, playLabel, posterUrl }: VideoEmbedProps) {
  const [playing, setPlaying] = useState(false);

  return (
    <figure className="border-line w-full max-w-3xl border p-2">
      <div className="bg-band relative aspect-video">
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
            className="group absolute inset-0 cursor-pointer overflow-hidden"
          >
            {posterUrl && (
              <Image
                src={posterUrl}
                alt=""
                fill
                sizes="(min-width: 768px) 768px, 100vw"
                className="object-cover opacity-40 grayscale transition-opacity duration-500 group-hover:opacity-60"
              />
            )}
            <span className="border-fg bg-bg/60 group-hover:bg-invert group-hover:text-invert-fg absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-colors duration-300">
              <Icon icon={playIcon} className="text-2xl" />
            </span>
          </button>
        )}
      </div>
      <figcaption className="text-muted px-2 pt-3 pb-1 font-mono text-xs tracking-widest uppercase">
        {title}
      </figcaption>
    </figure>
  );
}
