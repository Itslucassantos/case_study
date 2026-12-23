import { cn } from "@/components/ui/cn";

type MaskedTextProps = {
  children: string;
  as?: "h1" | "h2" | "p" | "span";
  className?: string;
  delayMs?: number;
};

/** Text that slides up from behind a mask when the page loads. Pure CSS. */
export function MaskedText({
  children,
  as: Tag = "span",
  className,
  delayMs = 0,
}: MaskedTextProps) {
  return (
    <Tag className={cn("block overflow-hidden", className)}>
      <span className="mask-rise block" style={{ animationDelay: `${delayMs}ms` }}>
        {children}
      </span>
    </Tag>
  );
}
