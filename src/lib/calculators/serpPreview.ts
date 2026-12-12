export type SerpStatus = 'too-short' | 'optimal' | 'near-limit' | 'truncated';

export interface SerpPreviewInput {
  title: string;
  description: string;
  url: string;
  siteName: string;
  boldKeywords: string;
  showDate: boolean;
  dateText: string;
}

export interface SerpMetrics {
  charCount: number;
  pixelWidth: number;
  maxPixels: number;
  utilizationPercent: number;
  status: SerpStatus;
  truncatedText: string;
}

export interface SerpPreviewResult {
  domain: string;
  breadcrumbUrl: string;
  siteNameDisplay: string;
  desktopTitle: SerpMetrics;
  mobileTitle: SerpMetrics;
  desktopDescription: SerpMetrics;
  mobileDescription: SerpMetrics;
  keywordsList: string[];
}

export const DESKTOP_TITLE_MAX_PX = 580;
export const MOBILE_TITLE_MAX_PX = 680;
export const DESKTOP_DESC_MAX_PX = 920;
export const MOBILE_DESC_MAX_PX = 680;

// Normalized Arial glyph widths at 20px (Google desktop result title font)
const ARIAL_20PX_WIDTHS: Record<string, number> = {
  ' ': 5.6,
  '!': 5.6,
  '"': 7.1,
  '#': 11.1,
  '$': 11.1,
  '%': 17.8,
  '&': 13.3,
  "'": 3.8,
  '(': 6.7,
  ')': 6.7,
  '*': 7.8,
  '+': 11.7,
  ',': 5.6,
  '-': 6.7,
  '.': 5.6,
  '/': 5.6,
  '0': 11.1,
  '1': 11.1,
  '2': 11.1,
  '3': 11.1,
  '4': 11.1,
  '5': 11.1,
  '6': 11.1,
  '7': 11.1,
  '8': 11.1,
  '9': 11.1,
  ':': 5.6,
  ';': 5.6,
  '<': 11.7,
  '=': 11.7,
  '>': 11.7,
  '?': 11.1,
  '@': 20.3,
  A: 13.3,
  B: 13.3,
  C: 14.4,
  D: 14.4,
  E: 13.3,
  F: 12.2,
  G: 15.6,
  H: 14.4,
  I: 5.6,
  J: 10.0,
  K: 13.3,
  L: 11.1,
  M: 16.7,
  N: 14.4,
  O: 15.6,
  P: 13.3,
  Q: 15.6,
  R: 14.4,
  S: 13.3,
  T: 12.2,
  U: 14.4,
  V: 13.3,
  W: 18.9,
  X: 13.3,
  Y: 13.3,
  Z: 12.2,
  '[': 5.6,
  '\\': 5.6,
  ']': 5.6,
  '^': 9.4,
  _: 11.1,
  '`': 6.7,
  a: 11.1,
  b: 11.1,
  c: 10.0,
  d: 11.1,
  e: 11.1,
  f: 5.6,
  g: 11.1,
  h: 11.1,
  i: 4.4,
  j: 4.4,
  k: 10.0,
  l: 4.4,
  m: 16.7,
  n: 11.1,
  o: 11.1,
  p: 11.1,
  q: 11.1,
  r: 6.7,
  s: 10.0,
  t: 5.6,
  u: 11.1,
  v: 10.0,
  w: 14.4,
  x: 10.0,
  y: 10.0,
  z: 10.0,
  '{': 6.7,
  '|': 5.2,
  '}': 6.7,
  '~': 11.7,
  '—': 20.0,
  '–': 11.1,
  '›': 6.7,
};

export function measureArialPixels(text: string, fontSizePx: number): number {
  const scale = fontSizePx / 20;
  let total = 0;
  for (const ch of text) {
    const base = ARIAL_20PX_WIDTHS[ch] ?? (ch === ch.toUpperCase() && ch !== ch.toLowerCase() ? 13.5 : 11.0);
    total += base * scale;
  }
  return Math.round(total);
}

export function truncateToPixelWidth(text: string, fontSizePx: number, maxPixels: number): string {
  const cleaned = text.trim();
  if (!cleaned) {
    return '';
  }
  if (measureArialPixels(cleaned, fontSizePx) <= maxPixels) {
    return cleaned;
  }
  const ellipsis = ' ...';
  const ellipsisPx = measureArialPixels(ellipsis, fontSizePx);
  const budget = Math.max(0, maxPixels - ellipsisPx);

  let acc = '';
  let lastWordBoundary = '';
  for (const ch of cleaned) {
    const next = acc + ch;
    if (measureArialPixels(next, fontSizePx) > budget) {
      break;
    }
    acc = next;
    if (ch === ' ') {
      lastWordBoundary = acc.trimEnd();
    }
  }
  const base = lastWordBoundary.length >= Math.floor(acc.length * 0.65) ? lastWordBoundary : acc.trimEnd();
  return `${base}${ellipsis}`;
}

export function formatUrlBreadcrumb(rawUrl: string): { domain: string; breadcrumbUrl: string } {
  const fallback = { domain: 'example.com', breadcrumbUrl: 'https://example.com' };
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return fallback;
  }
  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(normalized);
    const domain = parsed.hostname.replace(/^www\./i, '') || 'example.com';
    const segments = parsed.pathname
      .split('/')
      .filter(Boolean)
      .slice(0, 4)
      .map((s) => decodeURIComponent(s));
    const breadcrumbUrl =
      segments.length > 0 ? `https://${domain} › ${segments.join(' › ')}` : `https://${domain}`;
    return { domain, breadcrumbUrl };
  } catch {
    return { domain: trimmed, breadcrumbUrl: trimmed };
  }
}

function classifyStatus(pixelWidth: number, maxPixels: number, minChars: number, charCount: number): SerpStatus {
  if (charCount === 0 || charCount < minChars) {
    return 'too-short';
  }
  if (pixelWidth > maxPixels) {
    return 'truncated';
  }
  if (pixelWidth >= maxPixels * 0.9) {
    return 'near-limit';
  }
  return 'optimal';
}

function buildMetrics(
  text: string,
  fontSizePx: number,
  maxPixels: number,
  minChars: number,
  reservedPrefixPx = 0
): SerpMetrics {
  const cleaned = text.trim();
  const charCount = cleaned.length;
  const rawPx = measureArialPixels(cleaned, fontSizePx);
  const pixelWidth = cleaned ? rawPx + reservedPrefixPx : 0;
  const utilizationPercent = Math.min(100, Math.round((pixelWidth / maxPixels) * 100));
  const status = classifyStatus(pixelWidth, maxPixels, minChars, charCount);
  const truncatedText = truncateToPixelWidth(cleaned, fontSizePx, Math.max(40, maxPixels - reservedPrefixPx));

  return {
    charCount,
    pixelWidth,
    maxPixels,
    utilizationPercent,
    status,
    truncatedText,
  };
}

export function calculateSerpPreview(input: SerpPreviewInput): SerpPreviewResult {
  const { domain, breadcrumbUrl } = formatUrlBreadcrumb(input.url);
  const siteNameDisplay = input.siteName.trim() || domain;
  const datePrefixPx = input.showDate ? measureArialPixels(`${input.dateText.trim() || 'Nov 24, 2026'} — `, 14) : 0;

  const keywordsList = input.boldKeywords
    .split(',')
    .map((k) => k.trim())
    .filter((k) => k.length >= 2)
    .slice(0, 8);

  return {
    domain,
    breadcrumbUrl,
    siteNameDisplay,
    desktopTitle: buildMetrics(input.title, 20, DESKTOP_TITLE_MAX_PX, 25),
    mobileTitle: buildMetrics(input.title, 20, MOBILE_TITLE_MAX_PX, 25),
    desktopDescription: buildMetrics(input.description, 14, DESKTOP_DESC_MAX_PX, 70, datePrefixPx),
    mobileDescription: buildMetrics(input.description, 14, MOBILE_DESC_MAX_PX, 70, datePrefixPx),
    keywordsList,
  };
}

export function formatSerpSummary(input: SerpPreviewInput, result: SerpPreviewResult, brandName: string): string {
  return [
    `Google SERP Preview Report (${brandName})`,
    `----------------------------------------`,
    `URL: ${input.url}`,
    `Title (${result.desktopTitle.charCount} chars | ${result.desktopTitle.pixelWidth}/${result.desktopTitle.maxPixels}px desktop):`,
    `  ${input.title}`,
    `  Status: ${result.desktopTitle.status.toUpperCase()}`,
    ``,
    `Meta Description (${result.desktopDescription.charCount} chars | ${result.desktopDescription.pixelWidth}/${result.desktopDescription.maxPixels}px desktop):`,
    `  ${input.description}`,
    `  Status: ${result.desktopDescription.status.toUpperCase()}`,
  ].join('\n');
}
