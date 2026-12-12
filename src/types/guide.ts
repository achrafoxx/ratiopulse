import type { CategoryId, FaqItem, GuideSection } from '@/types/tool';

export interface GuideOfficialSource {
  label: string;
  url: string;
}

export interface GuideInlineToolLink {
  slug: string;
  label: string;
  reason: string;
}

export interface EditorialGuide {
  slug: string;
  title: string;
  shortTitle: string;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  excerpt: string;
  category: CategoryId;
  categoryLabel: string;
  readingTimeMinutes: number;
  publishedDate: string;
  updatedDate: string;
  lastVerified: string;
  author: string;
  officialSources: GuideOfficialSource[];
  keyTakeaways: string[];
  featuredCalculators: GuideInlineToolLink[];
  sections: GuideSection[];
  faqs: FaqItem[];
  relatedToolSlugs: string[];
}
