import { buildAbsoluteUrl } from '@/lib/config';
import type { EditorialGuide } from '@/types/guide';
import type { FaqItem, SiteConfig, ToolDefinition } from '@/types/tool';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildArticleSchema(guide: EditorialGuide, site: SiteConfig) {
  const guideUrl = buildAbsoluteUrl(`/guides/${guide.slug}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.h1,
    description: guide.metaDescription,
    url: guideUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': guideUrl,
    },
    image: buildAbsoluteUrl('/og-image.png'),
    datePublished: guide.publishedDate,
    dateModified: guide.updatedDate,
    inLanguage: 'en-US',
    author: {
      '@type': 'Person',
      name: guide.author,
      url: buildAbsoluteUrl('/about'),
    },
    publisher: {
      '@type': 'Organization',
      name: site.brandName,
      url: site.url,
      logo: {
        '@type': 'ImageObject',
        url: buildAbsoluteUrl('/favicon.svg'),
      },
    },
  };
}

export function buildGuidesCollectionSchema(guides: EditorialGuide[], site: SiteConfig) {
  const hubUrl = buildAbsoluteUrl('/guides');
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `US Small Business, Tax & E-commerce Margin Guides | ${site.brandName}`,
    description:
      'In-depth, worked-example guides on US 1099 self-employment taxes, marketplace fee schedules, and e-commerce break-even ROAS.',
    url: hubUrl,
    inLanguage: 'en-US',
    hasPart: guides.map((g) => ({
      '@type': 'Article',
      headline: g.h1,
      url: buildAbsoluteUrl(`/guides/${g.slug}`),
      datePublished: g.publishedDate,
      dateModified: g.updatedDate,
    })),
  };
}

export function buildWebSiteSchema(site: SiteConfig) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.brandName,
    url: site.url,
    description: site.description,
    inLanguage: 'en-US',
    publisher: {
      '@type': 'Organization',
      name: site.brandName,
      url: site.url,
      email: site.contactEmail,
    },
  };
}

export function buildWebApplicationSchema(tool: ToolDefinition, site: SiteConfig) {
  const toolUrl = buildAbsoluteUrl(`/tools/${tool.slug}`);
  const appCategory =
    tool.primaryCategory === 'seo-tools' ? 'DeveloperApplication' : 'FinanceApplication';
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.h1,
    description: tool.metaDescription,
    url: toolUrl,
    image: buildAbsoluteUrl('/og-image.png'),
    applicationCategory: appCategory,
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript. Works in all modern desktop and mobile browsers.',
    inLanguage: 'en-US',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: site.currency,
      availability: 'https://schema.org/InStock',
      url: toolUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: site.brandName,
      url: site.url,
    },
  };
}

export const buildSoftwareApplicationSchema = buildWebApplicationSchema;

export function buildFaqPageSchema(faqs: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildBreadcrumbListSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildAbsoluteUrl(item.path),
    })),
  };
}
