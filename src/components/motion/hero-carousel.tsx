"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";
import { Icon } from "@/components/ui/icon";
import { arrowRightIcon } from "@/components/ui/icons";
import { PendingSweep } from "@/components/ui/pending-sweep";
import { Link } from "@/i18n/navigation";
import { useReducedMotion } from "./use-reduced-motion";

export type CarouselSlide = {
  key: string;
  title: string;
  description: string;
  imageUrl: string | null;
  tech: string[];
  href: string;
};

type Labels = { cta: string; slide: string; previous: string; next: string };

const INTERVAL_MS = 5000;

/**
 * Featured projects, one per slide. Each slide says what the project is and links to its case
 * study, so it is useful even before any image exists. It does not auto-advance with reduced
 * motion, and it pauses while the visitor hovers or focuses it.
 */
export function HeroCarousel({
  slides,
  labels,
  className,
}: {
  slides: CarouselSlide[];
  labels: Labels;
  className?: string;
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const count = slides.length;

  useEffect(() => {
    if (reduced || paused || count < 2) return;
    const timer = setInterval(() => setActive((i) => (i + 1) % count), INTERVAL_MS);
    return () => clearInterval(timer);
  }, [reduced, paused, count, active]);

  const go = (index: number) => setActive((index + count) % count);
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn("bg-band relative grid min-h-96 overflow-hidden", className)}
    >
      {slides.map((slide, index) => {
        const current = index === active;
        return (
          <div
            key={slide.key}
            role="group"
            aria-roledescription="slide"
            aria-label={`${labels.slide} ${index + 1} / ${count}`}
            aria-hidden={!current}
            inert={!current}
            className={cn(
              "relative col-start-1 row-start-1 transition-opacity duration-[1500ms]",
              current ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <div className={cn("absolute inset-0", current && !reduced && "ken-burns")}>
              {slide.imageUrl ? (
                <Image
                  src={slide.imageUrl}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 75vw, 100vw"
                  className="object-cover contrast-125 grayscale"
                />
              ) : (
                <div className="field size-full" />
              )}
            </div>
            <div
              className={cn(
                "from-bg pointer-events-none absolute inset-0 bg-gradient-to-t to-transparent",
                slide.imageUrl ? "via-bg/80" : "via-bg/30",
              )}
            />

            <div className="relative flex h-full min-h-96 flex-col justify-end gap-5 p-8 pb-20 md:p-12 md:pb-20">
              <span className="text-muted font-mono text-xs tracking-widest uppercase">
                {pad(index + 1)} / {pad(count)}
              </span>
              <h2 className="max-w-3xl text-4xl leading-none font-semibold tracking-tighter md:text-6xl">
                {slide.title}
              </h2>
              <p className="max-w-2xl text-base leading-relaxed md:text-lg">{slide.description}</p>
              <ul className="flex flex-wrap gap-2">
                {slide.tech.map((name) => (
                  <li
                    key={name}
                    className="border-fg/30 rounded-full border px-3 py-1 font-mono text-xs uppercase"
                  >
                    {name}
                  </li>
                ))}
              </ul>
              <Link
                href={slide.href}
                className="group border-fg hover:bg-invert hover:text-invert-fg relative inline-flex items-center gap-2 self-start overflow-hidden rounded-full border px-6 py-2.5 text-xs font-medium tracking-widest uppercase transition-colors"
              >
                {labels.cta}
                <Icon
                  icon={arrowRightIcon}
                  className="text-base transition-transform group-hover:translate-x-1"
                />
                <PendingSweep />
              </Link>
            </div>
          </div>
        );
      })}

      {count > 1 && (
        <div className="absolute right-6 bottom-6 left-8 z-10 flex items-center justify-between gap-4 md:right-12 md:left-12">
          <div className="flex items-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.key}
                type="button"
                onClick={() => go(index)}
                aria-label={`${labels.slide} ${index + 1}: ${slide.title}`}
                aria-current={index === active ? "true" : undefined}
                className={cn(
                  "h-1.5 cursor-pointer rounded-full transition-all duration-500",
                  index === active ? "bg-fg w-10" : "bg-fg/25 hover:bg-fg/50 w-4",
                )}
              />
            ))}
          </div>
          <div className="flex gap-2">
            {[
              [labels.previous, -1, "rotate-180"],
              [labels.next, 1, ""],
            ].map(([label, step, rotate]) => (
              <button
                key={String(label)}
                type="button"
                onClick={() => go(active + (step as number))}
                aria-label={String(label)}
                className="border-fg/30 hover:bg-invert hover:text-invert-fg flex size-10 cursor-pointer items-center justify-center rounded-full border transition-colors"
              >
                <Icon icon={arrowRightIcon} className={cn("text-lg", String(rotate))} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
