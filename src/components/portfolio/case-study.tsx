import ReactMarkdown from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import type { CaseStudyContent } from "@/modules/portfolio/domain/entities/case-study";
import { Reveal } from "@/components/motion/reveal";
import { CaseStudyNav } from "./case-study-nav";

type Labels = {
  navLabel: string;
  context: string;
  process: string;
  challenges: string;
  outcome: string;
};

/** The case study: one numbered section per part, rendered from markdown. */
export function CaseStudy({ content, labels }: { content: CaseStudyContent; labels: Labels }) {
  const sections = [
    { id: "context", title: labels.context, body: content.context },
    { id: "process", title: labels.process, body: content.process },
    { id: "challenges", title: labels.challenges, body: content.challenges },
    ...(content.outcome ? [{ id: "outcome", title: labels.outcome, body: content.outcome }] : []),
  ];

  return (
    <div className="relative">
      <CaseStudyNav
        label={labels.navLabel}
        items={sections.map(({ id, title }) => ({ id, title }))}
      />
      {sections.map(({ id, title, body }, index) => (
        <Reveal key={id} variant="blur">
          <section
            id={id}
            aria-labelledby={`${id}-title`}
            className="border-line grid scroll-mt-20 gap-8 border-b p-8 md:grid-cols-12 md:p-12"
          >
            <div className="md:col-span-4">
              <span className="text-muted mb-2 block font-mono text-xs tracking-widest uppercase">
                {String(index + 1).padStart(2, "0")} / {title}
              </span>
              <h3 id={`${id}-title`} className="text-3xl font-medium tracking-tight">
                {title}
              </h3>
            </div>
            <div className="markdown md:col-span-8">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug]}>
                {body}
              </ReactMarkdown>
            </div>
          </section>
        </Reveal>
      ))}
    </div>
  );
}
