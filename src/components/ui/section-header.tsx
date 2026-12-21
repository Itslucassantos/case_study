type SectionHeaderProps = {
  eyebrow: string;
  title: string;
  id?: string;
};

export function SectionHeader({ eyebrow, title, id }: SectionHeaderProps) {
  return (
    <div id={id} className="border-line bg-band border-b p-8 md:p-12">
      <span className="text-muted mb-2 block font-mono text-xs tracking-widest uppercase">
        {eyebrow}
      </span>
      <h2 className="text-4xl font-medium tracking-tight">{title}</h2>
    </div>
  );
}
