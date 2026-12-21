import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { GitHubButton } from "./github-button";
import { PlaceholderTile } from "./placeholder-tile";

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
  repositories: ProjectRowRepository[];
};

export function ProjectRow({
  index,
  title,
  description,
  href,
  category,
  imageUrl,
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
        <h3 className="ease-out-expo mb-4 text-4xl font-medium tracking-tight transition-transform duration-500 group-hover:translate-x-2 md:text-5xl">
          <Link href={href} className="after:absolute after:inset-0">
            {title}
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

      <div className="bg-band relative hidden md:col-span-7 md:block">
        <div className="absolute inset-8 overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt=""
              fill
              sizes="58vw"
              className="object-cover opacity-80 grayscale transition-all duration-700 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0"
            />
          ) : (
            <PlaceholderTile
              number={number}
              title={title}
              className="transition-transform duration-700 group-hover:scale-105"
            />
          )}
        </div>
      </div>
    </article>
  );
}
