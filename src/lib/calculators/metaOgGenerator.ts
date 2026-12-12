export type OgType = 'website' | 'article' | 'product';
export type TwitterCardType = 'summary_large_image' | 'summary';

export interface MetaOgInput {
  title: string;
  description: string;
  canonicalUrl: string;
  siteName: string;
  ogType: OgType;
  ogImageUrl: string;
  ogImageAlt: string;
  twitterCard: TwitterCardType;
  twitterHandle: string;
  locale: string;
}

export interface MetaOgResult {
  htmlSnippet: string;
  titleLength: number;
  descriptionLength: number;
  displayDomain: string;
  warnings: string[];
  isValid: boolean;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function extractDomain(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return 'example.com';
  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    return new URL(normalized).hostname.replace(/^www\./i, '') || 'example.com';
  } catch {
    return 'example.com';
  }
}

export function buildMetaOgOutput(input: MetaOgInput): MetaOgResult {
  const title = input.title.trim();
  const description = input.description.trim();
  const canonicalUrl = input.canonicalUrl.trim();
  const siteName = input.siteName.trim();
  const ogImageUrl = input.ogImageUrl.trim();
  const ogImageAlt = input.ogImageAlt.trim();
  const locale = input.locale.trim() || 'en_US';
  const rawHandle = input.twitterHandle.trim();
  const twitterHandle = rawHandle
    ? rawHandle.startsWith('@')
      ? rawHandle
      : `@${rawHandle}`
    : '';

  const warnings: string[] = [];
  if (!title) warnings.push('Page Title is empty—add a concise 50–60 character SEO title.');
  if (title.length > 60) {
    warnings.push(`Title is ${title.length} chars; Google and social cards often truncate past 60 chars.`);
  }
  if (!description) {
    warnings.push('Meta Description is empty—write 120–155 characters for stronger social & SERP CTR.');
  }
  if (description.length > 160) {
    warnings.push(`Description is ${description.length} chars; keep under 160 chars to avoid clipping.`);
  }
  if (ogImageUrl && !/^https:\/\//i.test(ogImageUrl)) {
    warnings.push('Use an absolute https:// URL for og:image so Facebook, LinkedIn, and X can fetch it.');
  }
  if (!ogImageUrl) {
    warnings.push('Add a 1200×630px og:image URL for rich Facebook, LinkedIn, and X cards.');
  }

  const lines: string[] = ['<!-- Primary SEO Meta Tags -->'];
  if (title) lines.push(`<title>${escapeHtmlText(title)}</title>`);
  if (description) {
    lines.push(`<meta name="description" content="${escapeHtmlAttr(description)}" />`);
  }
  if (canonicalUrl) {
    lines.push(`<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`);
  }

  lines.push('', '<!-- Open Graph / Facebook / LinkedIn -->');
  lines.push(`<meta property="og:type" content="${escapeHtmlAttr(input.ogType)}" />`);
  if (canonicalUrl) {
    lines.push(`<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`);
  }
  if (title) lines.push(`<meta property="og:title" content="${escapeHtmlAttr(title)}" />`);
  if (description) {
    lines.push(`<meta property="og:description" content="${escapeHtmlAttr(description)}" />`);
  }
  if (siteName) {
    lines.push(`<meta property="og:site_name" content="${escapeHtmlAttr(siteName)}" />`);
  }
  lines.push(`<meta property="og:locale" content="${escapeHtmlAttr(locale)}" />`);
  if (ogImageUrl) {
    lines.push(`<meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`);
    if (ogImageAlt) {
      lines.push(`<meta property="og:image:alt" content="${escapeHtmlAttr(ogImageAlt)}" />`);
    }
  }

  lines.push('', '<!-- X / Twitter Card -->');
  lines.push(`<meta name="twitter:card" content="${escapeHtmlAttr(input.twitterCard)}" />`);
  if (twitterHandle) {
    lines.push(`<meta name="twitter:site" content="${escapeHtmlAttr(twitterHandle)}" />`);
  }
  if (title) lines.push(`<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`);
  if (description) {
    lines.push(`<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`);
  }
  if (ogImageUrl) {
    lines.push(`<meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`);
  }

  return {
    htmlSnippet: lines.join('\n'),
    titleLength: title.length,
    descriptionLength: description.length,
    displayDomain: extractDomain(canonicalUrl),
    warnings,
    isValid: Boolean(title && description),
  };
}
