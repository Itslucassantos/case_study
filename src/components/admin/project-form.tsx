"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { useRouter } from "@/i18n/navigation";
import type { ProjectInput } from "@/modules/portfolio/domain/entities/project";
import { LOCALES, type Locale } from "@/modules/portfolio/domain/value-objects/locale";
import { LINK_KINDS, type LinkKind } from "@/modules/portfolio/domain/value-objects/project-link";
import { VideoLink } from "@/modules/portfolio/domain/value-objects/video-link";
import {
  Field,
  inputClass,
  MarkdownField,
  SmallButton,
  Switch,
  TextArea,
  TextField,
} from "./fields";

type PerLocale = Record<Locale, string>;
const empty = (): PerLocale => ({ en: "", pt: "" });
const fromRecord = (record?: Partial<Record<Locale, string | null>>): PerLocale => ({
  en: record?.en ?? "",
  pt: record?.pt ?? "",
});

type CaseStudyText = Record<"context" | "process" | "challenges" | "outcome", string>;
const CASE_PARTS = ["context", "process", "challenges", "outcome"] as const;

type State = {
  slug: string;
  published: boolean;
  featured: boolean;
  thumbUrl: string;
  coverUrl: string;
  videoUrl: string;
  title: PerLocale;
  description: PerLocale;
  features: PerLocale[];
  techStack: { name: string; howUsed: PerLocale }[];
  links: { kind: LinkKind; url: string }[];
  images: { url: string; publicId: string; alt: PerLocale }[];
  caseStudy: Record<Locale, CaseStudyText>;
};

const emptyCase = (): CaseStudyText => ({ context: "", process: "", challenges: "", outcome: "" });

function toState(input?: ProjectInput): State {
  const features = input?.features.map((f) => fromRecord(f.text)) ?? [];
  while (features.length < 3) features.push(empty());
  const study = (locale: Locale): CaseStudyText => ({
    ...emptyCase(),
    ...Object.fromEntries(
      Object.entries(input?.caseStudy?.[locale] ?? {}).map(([k, v]) => [k, v ?? ""]),
    ),
  });
  return {
    slug: input?.slug ?? "",
    published: input?.published ?? false,
    featured: input?.featured ?? false,
    thumbUrl: input?.thumbUrl ?? "",
    coverUrl: input?.coverUrl ?? "",
    videoUrl: input?.videoUrl ?? "",
    title: fromRecord(Object.fromEntries(LOCALES.map((l) => [l, input?.translations[l]?.title]))),
    description: fromRecord(
      Object.fromEntries(LOCALES.map((l) => [l, input?.translations[l]?.description])),
    ),
    features,
    techStack: (input?.techStack ?? []).map((i) => ({
      name: i.name,
      howUsed: fromRecord(i.howItWasUsed),
    })),
    links: (input?.links ?? []).map(({ kind, url }) => ({ kind, url })),
    images: (input?.images ?? []).map((i) => ({
      url: i.url,
      publicId: i.publicId ?? "",
      alt: fromRecord(i.alt),
    })),
    caseStudy: { en: study("en"), pt: study("pt") },
  };
}

/** A locale is sent only when it has text, so Portuguese stays optional. */
function perLocale(value: PerLocale): Partial<Record<Locale, string>> {
  return Object.fromEntries(LOCALES.filter((l) => value[l].trim()).map((l) => [l, value[l]]));
}

function toBody(state: State, isNew: boolean) {
  const translations = Object.fromEntries(
    LOCALES.filter((l) => state.title[l].trim() || state.description[l].trim()).map((l) => [
      l,
      { title: state.title[l], description: state.description[l] },
    ]),
  );
  const caseStudy = Object.fromEntries(
    LOCALES.filter((l) => state.caseStudy[l].context.trim()).map((l) => [
      l,
      { ...state.caseStudy[l], outcome: state.caseStudy[l].outcome || null },
    ]),
  );
  return {
    ...(isNew && state.slug.trim() ? { slug: state.slug.trim() } : {}),
    translations,
    features: state.features.map((f) => ({ text: perLocale(f) })),
    techStack: state.techStack.map((i) => ({ name: i.name, howItWasUsed: perLocale(i.howUsed) })),
    links: state.links.filter((l) => l.url.trim()),
    images: state.images.map((i) => ({
      url: i.url,
      publicId: i.publicId || null,
      alt: perLocale(i.alt),
    })),
    caseStudy: Object.keys(caseStudy).length > 0 ? caseStudy : null,
    thumbUrl: state.thumbUrl.trim() || null,
    coverUrl: state.coverUrl.trim() || null,
    videoUrl: state.videoUrl.trim() || null,
    featured: state.featured,
    published: state.published,
  };
}

const rowClass = "border-line bg-band grid gap-4 rounded-xl border p-4 md:grid-cols-12";
const addButton = "border-subtle w-full border-dashed py-3";

/** A titled card: the title sits beside the fields on wide screens. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-line grid gap-5 border-t py-10 md:grid-cols-12 md:gap-8">
      <h2 className="text-xl font-medium tracking-tight md:col-span-3">{title}</h2>
      <div className="border-line bg-band space-y-6 rounded-2xl border p-5 md:col-span-9 md:p-8">
        {children}
      </div>
    </section>
  );
}

export function ProjectForm({ initial }: { initial?: ProjectInput }) {
  const t = useTranslations("Admin");
  const siteLocale = useLocale() as Locale;
  const router = useRouter();
  const isNew = !initial;
  const [state, setState] = useState(() => toState(initial));
  const [locale, setLocale] = useState<Locale>(siteLocale);
  const [busy, setBusy] = useState(false);
  // Covers the page update that follows the request, so the spinner does not stop too early.
  const [updating, startUpdate] = useTransition();

  const set = <K extends keyof State>(key: K, value: State[K]) =>
    setState((s) => ({ ...s, [key]: value }));
  const setText = (key: "title" | "description", value: string) =>
    set(key, { ...state[key], [locale]: value });

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch(
        isNew ? "/api/v1/projects" : `/api/v1/projects/${initial.slug}`,
        {
          method: isNew ? "POST" : "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(toBody(state, isNew)),
        },
      );
      const json = await response.json().catch(() => null);
      if (!response.ok) {
        const details = (json?.error?.details as { path: string; message: string }[] | undefined)
          ?.map((d) => `${d.path}: ${d.message}`)
          .join("; ");
        toast.error(t("error"), {
          description: details || json?.error?.message || response.statusText,
        });
        return;
      }
      const done = isNew ? "created" : "saved";
      toast.success(t(done), { description: t(`${done}Description`) });
      startUpdate(() => {
        if (isNew) router.replace(`/admin/projects/${json.data.slug}`);
        router.refresh();
      });
    } catch (error) {
      toast.error(t("error"), { description: String(error) });
    } finally {
      setBusy(false);
    }
  }

  let video: string | null = null;
  if (state.videoUrl.trim()) {
    try {
      const parsed = VideoLink.create(state.videoUrl);
      video =
        parsed.provider === "external"
          ? t("videoExternal")
          : t("videoProvider", { provider: parsed.provider });
    } catch {
      video = t("videoInvalid");
    }
  }

  const caseStudy = state.caseStudy[locale];
  const setCase = (part: keyof CaseStudyText, value: string) =>
    set("caseStudy", { ...state.caseStudy, [locale]: { ...caseStudy, [part]: value } });

  return (
    <form onSubmit={save} className="mx-auto w-full max-w-6xl px-4 pb-16 md:px-8">
      <div className="border-line bg-bg sticky top-[107px] z-40 mb-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-2 md:top-[75px]">
        <div
          role="tablist"
          aria-label={t("language")}
          className="border-line flex rounded-full border p-0.5"
        >
          {LOCALES.map((l) => (
            <button
              key={l}
              type="button"
              role="tab"
              aria-selected={l === locale}
              onClick={() => setLocale(l)}
              className={cn(
                "cursor-pointer rounded-full px-4 py-1.5 font-mono text-xs uppercase",
                l === locale ? "bg-invert text-invert-fg" : "text-muted",
              )}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-4">
          <Button type="submit" loading={busy || updating} className="rounded-full! py-2.5!">
            {t("save")}
          </Button>
        </div>
      </div>

      <Section title={t("details")}>
        {isNew && (
          <TextField
            label={t("slug")}
            hint={t("slugHint")}
            value={state.slug}
            onChange={(v) => set("slug", v)}
          />
        )}
        <TextField
          label={`${t("titleField")} (${locale})`}
          value={state.title[locale]}
          onChange={(v) => setText("title", v)}
        />
        <TextArea
          label={`${t("description")} (${locale})`}
          value={state.description[locale]}
          onChange={(v) => setText("description", v)}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Switch
            label={t("publishedSwitch")}
            checked={state.published}
            onChange={(v) => set("published", v)}
          />
          <Switch
            label={t("featured")}
            checked={state.featured}
            onChange={(v) => set("featured", v)}
          />
        </div>
        <p className="text-muted text-xs">{t("publishedHint")}</p>
      </Section>

      <Section title={t("features")}>
        {state.features.map((feature, index) => (
          <TextField
            key={index}
            label={`${t("feature", { n: index + 1 })} (${locale})`}
            value={feature[locale]}
            onChange={(v) =>
              set(
                "features",
                state.features.map((f, i) => (i === index ? { ...f, [locale]: v } : f)),
              )
            }
          />
        ))}
      </Section>

      <Section title={t("techStack")}>
        {state.techStack.map((item, index) => (
          <div key={index} className={rowClass}>
            <div className="md:col-span-4">
              <TextField
                label={t("techName")}
                value={item.name}
                onChange={(v) =>
                  set(
                    "techStack",
                    state.techStack.map((x, i) => (i === index ? { ...x, name: v } : x)),
                  )
                }
              />
            </div>
            <div className="md:col-span-8">
              <TextField
                label={`${t("howUsed")} (${locale})`}
                value={item.howUsed[locale]}
                onChange={(v) =>
                  set(
                    "techStack",
                    state.techStack.map((x, i) =>
                      i === index ? { ...x, howUsed: { ...x.howUsed, [locale]: v } } : x,
                    ),
                  )
                }
              />
            </div>
            <div className="flex justify-end md:col-span-12">
              <SmallButton
                onClick={() =>
                  set(
                    "techStack",
                    state.techStack.filter((_, i) => i !== index),
                  )
                }
              >
                {t("remove")}
              </SmallButton>
            </div>
          </div>
        ))}
        <SmallButton
          className={addButton}
          onClick={() => set("techStack", [...state.techStack, { name: "", howUsed: empty() }])}
        >
          {t("addTech")}
        </SmallButton>
      </Section>

      <Section title={t("links")}>
        {state.links.map((link, index) => (
          <div key={index} className={rowClass}>
            <div className="md:col-span-4">
              <Field label={t("linkKind")}>
                {(id) => (
                  <select
                    id={id}
                    value={link.kind}
                    onChange={(e) =>
                      set(
                        "links",
                        state.links.map((l, i) =>
                          i === index ? { ...l, kind: e.target.value as LinkKind } : l,
                        ),
                      )
                    }
                    className={inputClass}
                  >
                    {LINK_KINDS.map((kind) => (
                      <option key={kind} value={kind}>
                        {kind}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            </div>
            <div className="md:col-span-8">
              <TextField
                label={t("linkUrl")}
                value={link.url}
                onChange={(v) =>
                  set(
                    "links",
                    state.links.map((l, i) => (i === index ? { ...l, url: v } : l)),
                  )
                }
              />
            </div>
            <div className="flex justify-end md:col-span-12">
              <SmallButton
                onClick={() =>
                  set(
                    "links",
                    state.links.filter((_, i) => i !== index),
                  )
                }
              >
                {t("remove")}
              </SmallButton>
            </div>
          </div>
        ))}
        <SmallButton
          className={addButton}
          onClick={() =>
            set("links", [...state.links, { kind: "REPO", url: "https://github.com/" }])
          }
        >
          {t("addLink")}
        </SmallButton>
        <TextField
          label={t("video")}
          value={state.videoUrl}
          onChange={(v) => set("videoUrl", v)}
          hint={video ?? undefined}
        />
      </Section>

      <Section title={`${t("caseStudy")} (${locale})`}>
        {CASE_PARTS.map((part) => (
          <MarkdownField
            key={`${locale}-${part}`}
            label={t(part)}
            value={caseStudy[part]}
            onChange={(v) => setCase(part, v)}
            writeLabel={t("write")}
            previewLabel={t("preview")}
          />
        ))}
      </Section>
    </form>
  );
}
