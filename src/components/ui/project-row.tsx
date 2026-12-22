import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { GitHubButton } from "./github-button";
import { Icon } from "./icon";
import { PendingSweep } from "./pending-sweep";
import { arrowRightUpIcon } from "./icons";

export type ProjectRowRepository = {
  url: string;
  label: string;
  accessibleLabel: string;
};

type ProjectRowProps = {
  index: number;
  title: string;
  description: string;
  href: string;
  category?: string;
  imageUrl?: string | null;
  /** Shown on the right while the project has no image. */
  features?: string[];
  tags?: string[];
  ctaLabel?: string;
  repositories: ProjectRowRepository[];
};

export function ProjectRow({
  index,
  title,
  description,
  href,
  category,
  imageUrl,
  features = [],
  tags = [],
  ctaLabel,
  repositories,
}: ProjectRowProps) {
  const number = String(index).padStart(2, "0");

  return (
    <article className="group border-line hover:bg-raised relative grid min-h-[250px] grid-cols-1 overflow-hidden border-b transition-colors duration-500 md:grid-cols-12">
      <div className="border-line flex flex-col justify-center p-8 md:col-span-5 md:border-r md:p-12">
        <div className="mb-4 flex items-center gap-3">
          <span className="text-muted font-mono text-xs">{number}</span>
          <span className="bg-line h-px w-8" />
          {category && (
            <span className="text-xs font-bold tracking-wider uppercase">{category}</span>
          )}
        </div>
        <h3 className="mb-4 text-4xl font-medium tracking-tight md:text-5xl">
          <Link href={href} className="after:absolute after:inset-0">
            {/* The shift is on this span: a transformed ancestor would shrink the link's click area. */}
            <span className="ease-out-expo inline-block transition-transform duration-500 group-hover:translate-x-2">
              {title}
            </span>
            <PendingSweep />
          </Link>
        </h3>
        <p className="text-muted max-w-sm text-sm leading-relaxed">{description}</p>
        <div className="relative z-10 mt-6 flex flex-wrap gap-2 self-start">
          {repositories.map((repository) => (
            <GitHubButton
              key={repository.url}
              href={repository.url}
              label={repository.label}
              accessibleLabel={repository.accessibleLabel}
            />
          ))}
        </div>
      </div>

      {imageUrl ? (
        <div className="bg-band relative hidden md:col-span-7 md:block">
          <div className="absolute inset-8 overflow-hidden">
            <Image
              src={imageUrl}
              alt=""
              fill
              sizes="58vw"
              className="object-cover opacity-80 grayscale transition-all duration-700 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0"
            />
          </div>
        </div>
      ) : (
        <div className="relative flex flex-col justify-between gap-8 p-8 md:col-span-7 md:p-12">
          <ol className="border-line border-t">
            {features.map((feature, i) => (
              <li
                key={feature}
                className="border-line flex items-baseline gap-4 border-b py-3 text-sm leading-relaxed"
              >
                <span className="text-muted font-mono text-xs">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {feature}
              </li>
            ))}
          </ol>
          <div className="flex items-end justify-between gap-6">
            <ul className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li
                  key={tag}
                  className="border-line rounded-full border px-3 py-1 font-mono text-xs uppercase"
                >
                  {tag}
                </li>
              ))}
            </ul>
            <span
              aria-hidden="true"
              title={ctaLabel}
              className="border-fg group-hover:bg-invert group-hover:text-invert-fg ease-out-expo flex size-12 shrink-0 items-center justify-center rounded-full border transition-all duration-500 group-hover:rotate-45"
            >
              <Icon icon={arrowRightUpIcon} className="text-xl" />
            </span>
          </div>
        </div>
      )}
    </article>
  );
}
