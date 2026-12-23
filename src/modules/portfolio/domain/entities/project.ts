import { invalid, requireText } from "../errors";
import { parseHttpsUrl } from "../value-objects/https-url";
import { ImageRef, type ImageInput } from "../value-objects/image-ref";
import { DEFAULT_LOCALE, type Locale } from "../value-objects/locale";
import { ProjectLink, type LinkKind } from "../value-objects/project-link";
import { Slug } from "../value-objects/slug";
import { Translations } from "../value-objects/translations";
import { VideoLink } from "../value-objects/video-link";
import { CaseStudy, type CaseStudyInput } from "./case-study";
import { Feature, type FeatureInput } from "./feature";
import { TechStackItem, type TechStackItemInput } from "./tech-stack-item";

export const FEATURE_COUNT = 3;

export type ProjectText = { title: string; description: string };

/** Plain data accepted by the aggregate. Array positions define the display order. */
export type ProjectInput = {
  id: string;
  slug: string;
  translations: Partial<Record<Locale, ProjectText>>;
  features: FeatureInput[];
  techStack?: TechStackItemInput[];
  links?: { kind: LinkKind; url: string }[];
  images?: ImageInput[];
  caseStudy?: CaseStudyInput | null;
  thumbUrl?: string | null;
  coverUrl?: string | null;
  videoUrl?: string | null;
  featured?: boolean;
  published?: boolean;
  order?: number;
};

type Props = {
  id: string;
  slug: Slug;
  translations: Translations<ProjectText>;
  features: readonly Feature[];
  techStack: readonly TechStackItem[];
  links: readonly ProjectLink[];
  images: readonly ImageRef[];
  caseStudy: CaseStudy | null;
  thumbUrl: string | null;
  coverUrl: string | null;
  video: VideoLink | null;
  featured: boolean;
  published: boolean;
  order: number;
};

const optionalUrl = (value: string | null | undefined, field: string) => {
  if (!value?.trim()) return null;
  parseHttpsUrl(value, field);
  return value.trim();
};

/** Aggregate root. Instances are immutable and always satisfy the invariants. */
export class Project {
  private constructor(private readonly props: Readonly<Props>) {}

  static create(input: ProjectInput): Project {
    if (input.features.length !== FEATURE_COUNT) {
      throw invalid(`A project needs exactly ${FEATURE_COUNT} features`);
    }
    const order = input.order ?? 0;
    if (!Number.isInteger(order) || order < 0)
      throw invalid("Order must be a positive integer or 0");

    const project = new Project({
      id: requireText(input.id, "Id"),
      slug: Slug.create(input.slug),
      translations: Translations.create(input.translations, "Project", (text, path) => ({
        title: requireText(text.title, `${path} title`),
        description: requireText(text.description, `${path} description`),
      })),
      features: Object.freeze(input.features.map((f) => Feature.create(f))),
      techStack: Object.freeze((input.techStack ?? []).map((i) => TechStackItem.create(i))),
      links: Object.freeze((input.links ?? []).map((l) => ProjectLink.create(l))),
      images: Object.freeze((input.images ?? []).map((i) => ImageRef.create(i))),
      caseStudy: input.caseStudy ? CaseStudy.create(input.caseStudy) : null,
      thumbUrl: optionalUrl(input.thumbUrl, "Thumbnail URL"),
      coverUrl: optionalUrl(input.coverUrl, "Cover URL"),
      video: input.videoUrl?.trim() ? VideoLink.create(input.videoUrl) : null,
      featured: input.featured ?? false,
      published: input.published ?? false,
      order,
    });
    if (project.published) project.assertPublishable();
    return project;
  }

  /** The plain data this aggregate was built from, with every locale. Used to edit a project. */
  toInput(): ProjectInput {
    const { caseStudy, video } = this.props;
    return {
      id: this.id,
      slug: this.slug.value,
      translations: this.translations.toRecord(),
      features: this.features.map((f) => ({ text: f.text.toRecord() })),
      techStack: this.techStack.map((i) => ({
        name: i.name,
        howItWasUsed: i.howItWasUsed.toRecord(),
      })),
      links: this.links.map(({ kind, url }) => ({ kind, url })),
      images: this.images.map((i) => ({ url: i.url, publicId: i.publicId, alt: i.alt.toRecord() })),
      caseStudy: caseStudy ? caseStudy.content.toRecord() : null,
      thumbUrl: this.thumbUrl,
      coverUrl: this.coverUrl,
      videoUrl: video?.originalUrl ?? null,
      featured: this.featured,
      published: this.published,
      order: this.order,
    };
  }

  publish(): Project {
    this.assertPublishable();
    return new Project({ ...this.props, published: true });
  }

  unpublish(): Project {
    return new Project({ ...this.props, published: false });
  }

  /** English is the fallback locale, so everything visible must exist in it. */
  private assertPublishable(): void {
    const { translations, features, techStack, images, caseStudy, links } = this.props;
    const texts: Translations<unknown>[] = [
      translations,
      ...features.map((f) => f.text),
      ...techStack.map((i) => i.howItWasUsed),
      ...images.map((i) => i.alt),
      ...(caseStudy ? [caseStudy.content] : []),
    ];
    if (!texts.every((t) => t.has(DEFAULT_LOCALE))) {
      throw invalid("A published project needs an English translation of all its content");
    }
    if (!links.some((l) => l.isRepository)) {
      throw invalid("A published project needs at least one GitHub repository link");
    }
  }

  get id() {
    return this.props.id;
  }
  get slug() {
    return this.props.slug;
  }
  get translations() {
    return this.props.translations;
  }
  get features() {
    return this.props.features;
  }
  get techStack() {
    return this.props.techStack;
  }
  get links() {
    return this.props.links;
  }
  get images() {
    return this.props.images;
  }
  get caseStudy() {
    return this.props.caseStudy;
  }
  get thumbUrl() {
    return this.props.thumbUrl;
  }
  get coverUrl() {
    return this.props.coverUrl;
  }
  get video() {
    return this.props.video;
  }
  get featured() {
    return this.props.featured;
  }
  get published() {
    return this.props.published;
  }
  get order() {
    return this.props.order;
  }
}
