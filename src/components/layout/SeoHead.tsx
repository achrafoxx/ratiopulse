import Head from 'next/head';
import { buildAbsoluteUrl, siteConfig } from '@/lib/config';

interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'article';
  ogImagePath?: string;
  schemas?: Array<Record<string, unknown>>;
  noIndex?: boolean;
}

export default function SeoHead({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  ogImagePath = '/og-image.png',
  schemas = [],
  noIndex = false,
}: SeoHeadProps) {
  const canonicalUrl = buildAbsoluteUrl(canonicalPath);
  const ogImageUrl = buildAbsoluteUrl(ogImagePath);
  const ogImageAlt = `${siteConfig.brandName} — ${siteConfig.tagline}`;

  return (
    <Head>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />
      {noIndex ? (
        <meta name="robots" content="noindex,follow" />
      ) : (
        <meta name="robots" content="index,follow" />
      )}

      {/* OpenGraph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content={siteConfig.brandName} />
      <meta property="og:locale" content={siteConfig.locale} />
      <meta property="og:image" content={ogImageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:image:alt" content={ogImageAlt} />

      {/* Twitter / X */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImageUrl} />
      <meta name="twitter:image:alt" content={ogImageAlt} />

      {/* Structured Data (JSON-LD) */}
      {schemas.map((schema, index) => (
        <script
          key={`ld-json-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
          }}
        />
      ))}
    </Head>
  );
}
