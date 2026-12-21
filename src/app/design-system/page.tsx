import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { CheckListItem } from "@/components/ui/check-list-item";
import { GitHubButton } from "@/components/ui/github-button";
import { arrowRightIcon, downloadIcon } from "@/components/ui/icons";
import { ProjectRow } from "@/components/ui/project-row";
import { SectionHeader } from "@/components/ui/section-header";
import { TextLink } from "@/components/ui/text-link";

export const metadata: Metadata = { title: "Design system", robots: { index: false } };

const tokens = [
  ["bg", "bg-bg"],
  ["raised", "bg-raised"],
  ["band", "bg-band"],
  ["fg", "bg-fg"],
  ["muted", "bg-muted"],
  ["subtle", "bg-subtle"],
  ["line", "bg-line"],
  ["invert", "bg-invert"],
] as const;

const repository = "https://github.com/Itslucassantos/product-hunt-clone-front-end";

/** Living style guide, available in development only. */
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="border-line mx-auto max-w-[1400px] border-x">
      <header className="border-line bg-bg sticky top-0 z-50 flex items-center justify-between border-b px-6 py-4">
        <span className="text-lg font-bold tracking-tighter">DESIGN SYSTEM</span>
        <ThemeToggle />
      </header>

      <SectionHeader eyebrow="01 / Foundations" title="Typography" />
      <div className="border-line space-y-8 border-b p-8 md:p-12">
        <h1 className="text-6xl leading-none font-semibold tracking-tighter md:text-8xl">
          Full-Stack <span className="text-subtle">Developer</span>
        </h1>
        <h2 className="text-5xl font-medium tracking-tighter">Heading H2</h2>
        <h3 className="text-4xl font-medium tracking-tight">Heading H3</h3>
        <p className="max-w-2xl text-lg leading-relaxed">Body large text for introductions.</p>
        <p className="text-muted text-sm">Small body text for descriptions.</p>
        <p className="text-muted font-mono text-xs tracking-widest uppercase">Mono label</p>
      </div>

      <SectionHeader eyebrow="02 / Foundations" title="Colors" />
      <ul className="border-line grid grid-cols-2 border-b md:grid-cols-4">
        {tokens.map(([name, swatch]) => (
          <li key={name} className="border-line border-r border-b p-6">
            <div className={`border-line mb-3 h-20 border ${swatch}`} />
            <span className="text-muted font-mono text-xs">--{name}</span>
          </li>
        ))}
      </ul>

      <SectionHeader eyebrow="03 / UI Elements" title="Components" />
      <div className="border-line grid border-b md:grid-cols-2">
        <div className="border-line flex flex-col items-start gap-8 border-b p-8 md:border-r md:border-b-0 md:p-12">
          <Button icon={downloadIcon}>Primary action</Button>
          <Button variant="outline" href="#" icon={arrowRightIcon}>
            Secondary action
          </Button>
          <TextLink href="#">Text link</TextLink>
          <GitHubButton href={repository} label="View on GitHub" />
        </div>
        <ul className="space-y-4 p-8 md:p-12">
          <CheckListItem>Microservices and event-driven architecture</CheckListItem>
          <CheckListItem>Clean Architecture, DDD, and hexagonal architecture</CheckListItem>
          <CheckListItem>API design (REST and GraphQL)</CheckListItem>
        </ul>
      </div>

      <SectionHeader eyebrow="04 / Selected Work" title="Project row" />
      <ProjectRow
        index={1}
        category="Full-stack"
        title="Product Hunt Clone"
        description="A sample row without photos, showing the placeholder tile."
        href="#"
        repositories={[
          {
            url: repository,
            label: "Front-end",
            accessibleLabel: "View Product Hunt Clone Front-end on GitHub",
          },
        ]}
      />
    </main>
  );
}
