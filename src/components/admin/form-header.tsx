import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { arrowRightUpIcon } from "@/components/ui/icons";
import { TextLink } from "@/components/ui/text-link";

/** Title block of the create and edit pages, aligned with the form below it. */
export function FormHeader({
  backLabel,
  title,
  subtitle,
  view,
}: {
  backLabel: string;
  title: string;
  subtitle?: string;
  view?: { href: string; label: string };
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-6 md:px-8 md:pt-14">
      <TextLink href="/admin/projects">← {backLabel}</TextLink>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-4xl font-semibold tracking-tighter md:text-5xl">{title}</h1>
          {subtitle && <p className="text-muted mt-2 font-mono text-xs break-all">{subtitle}</p>}
        </div>
        {view && (
          <Button variant="outline" href={view.href} className="border-subtle! px-5! py-2! text-xs">
            {view.label}
            <Icon icon={arrowRightUpIcon} className="text-sm" />
          </Button>
        )}
      </div>
    </div>
  );
}
