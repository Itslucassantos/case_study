import { useTranslations } from "next-intl";

export default function Loading() {
  const t = useTranslations("States");

  return (
    <div role="status" className="min-h-screen">
      <span className="sr-only">{t("loading")}</span>
      <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
        <div className="border-line bg-band h-[73px] border-b" />
        <div className="border-line flex h-36 gap-px border-b">
          {[1, 2, 3, 4].map((cell) => (
            <div key={cell} className="bg-line/50 h-full w-48" />
          ))}
        </div>
        <div className="space-y-4 p-8 md:p-12">
          <div className="bg-line/50 h-12 w-2/3" />
          <div className="bg-line/50 h-4 w-1/2" />
          <div className="bg-line/50 h-4 w-1/3" />
        </div>
      </div>
    </div>
  );
}
