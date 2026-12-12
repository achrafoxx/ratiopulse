import rawSiteConfig from '@config/site.json';
import type { SiteConfig } from '@/types/tool';

export const siteConfig: SiteConfig = rawSiteConfig as SiteConfig;

export function buildAbsoluteUrl(path: string): string {
  const base = siteConfig.url.replace(/\/+$/, '');
  if (!path || path === '/') {
    return base;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

export function interpolateBrand(input: string): string {
  return input
    .replace(/\{\{brandName\}\}/g, siteConfig.brandName)
    .replace(/\{\{domain\}\}/g, siteConfig.domain)
    .replace(/\{\{url\}\}/g, siteConfig.url)
    .replace(/\{\{contactEmail\}\}/g, siteConfig.contactEmail)
    .replace(/\{\{effectiveDate\}\}/g, siteConfig.legal.effectiveDate)
    .replace(/\{\{jurisdiction\}\}/g, siteConfig.legal.jurisdiction);
}
