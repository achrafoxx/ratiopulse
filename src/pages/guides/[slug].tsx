import type { GetStaticPaths, GetStaticProps } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  UserCheck,
} from 'lucide-react';
import Layout from '@/components/layout/Layout';
import SeoHead from '@/components/layout/SeoHead';
import Breadcrumbs from '@/components/tools/Breadcrumbs';
import FaqAccordion from '@/components/tools/FaqAccordion';
import GuideSection from '@/components/tools/GuideSection';
import RelatedTools from '@/components/tools/RelatedTools';
import { siteConfig } from '@/lib/config';
import { getAllGuideSummaries, getGuideBySlug } from '@/lib/guides';
import {
  buildArticleSchema,
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  type BreadcrumbItem,
} from '@/lib/schema';
import { getAllCategories, getAllToolSummaries } from '@/lib/tools';
import type { EditorialGuide } from '@/types/guide';
import type { Category, ToolDefinition } from '@/types/tool';

interface GuideDetailPageProps {
  guide: EditorialGuide;
  otherGuides: EditorialGuide[];
  relatedTools: ToolDefinition[];
  categories: Category[];
}

export const getStaticPaths: GetStaticPaths = async () => {
  const guides = getAllGuideSummaries();
  return {
    paths: guides.map((g) => ({
      params: { slug: g.slug },
    })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<GuideDetailPageProps> = async (context) => {
  const slug = String(context.params?.slug ?? '');
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return { notFound: true };
  }

  const allTools = getAllToolSummaries();
  const relatedTools = guide.relatedToolSlugs
    .map((toolSlug) => allTools.find((t) => t.slug === toolSlug))
    .filter((t): t is ToolDefinition => Boolean(t));

  const otherGuides = getAllGuideSummaries().filter((g) => g.slug !== slug);

  return {
    props: {
      guide,
      otherGuides,
      relatedTools,
      categories: getAllCategories(),
    },
  };
};

export default function GuideDetailPage({
  guide,
  otherGuides,
  relatedTools,
  categories,
}: GuideDetailPageProps) {
  const breadcrumbs: BreadcrumbItem[] = [
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/guides' },
    { name: guide.shortTitle, path: `/guides/${guide.slug}` },
  ];

  const schemas = [
    buildArticleSchema(guide, siteConfig),
    buildFaqPageSchema(guide.faqs),
    buildBreadcrumbListSchema(breadcrumbs),
  ];

  return (
    <Layout>
      <SeoHead
        title={guide.seoTitle}
        description={guide.metaDescription}
        canonicalPath={`/guides/${guide.slug}`}
        ogType="article"
        schemas={schemas}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-11 lg:px-8">
        {/* Article Header */}
        <header className="mb-9 border-b border-slate-200 pb-8">
          <Breadcrumbs items={breadcrumbs} />

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800">
              {guide.categoryLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/80 px-3 py-1 text-xs font-semibold text-sky-900">
              <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
              Last verified: {guide.lastVerified}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
              <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              {guide.readingTimeMinutes} min read
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
              <UserCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              By {guide.author}
            </span>
          </div>

          <h1 className="mt-4 max-w-4xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {guide.h1}
          </h1>

          <p className="mt-3.5 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-[17px]">
            {guide.excerpt}
          </p>

          {guide.officialSources.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Official Reference:</span>
              {guide.officialSources.map((src, idx) => (
                <span key={src.url} className="inline-flex items-center gap-2">
                  {idx > 0 && (
                    <span className="text-slate-300" aria-hidden="true">
                      &bull;
                    </span>
                  )}
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-sky-700 underline decoration-sky-300 underline-offset-2 hover:text-sky-900"
                  >
                    <span>{src.label}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Two-Column Article + Sticky Tool Sidebar */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-11">
            {/* Key Takeaways Summary Box */}
            <section
              aria-label="Key Takeaways"
              className="rounded-2xl border border-sky-200/90 bg-sky-50/50 p-5 sm:p-6"
            >
              <h2 className="text-sm font-bold uppercase tracking-wider text-sky-900">
                Key Takeaways
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-800 sm:text-[15px]">
                {guide.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Quick-Launch Interactive Calculators Strip */}
            {guide.featuredCalculators.length > 0 && (
              <section
                aria-label="Interactive calculators for this guide"
                className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 sm:p-6"
              >
                <div className="flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-sky-600" aria-hidden="true" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Run Your Numbers in Our Free Browser Calculators
                  </h2>
                </div>
                <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                  {guide.featuredCalculators.map((calc) => (
                    <Link
                      key={calc.slug}
                      href={`/tools/${calc.slug}`}
                      className="group flex min-w-0 flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 transition-all hover:border-sky-300 hover:shadow-xs"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900 group-hover:text-sky-700">
                          {calc.label}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{calc.reason}</p>
                      </div>
                      <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-sky-700">
                        <span>Open Calculator</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Main In-Depth Article Sections */}
            <GuideSection sections={guide.sections} />

            {/* FAQ Accordion */}
            <FaqAccordion faqs={guide.faqs} />

            {/* Author & Verification Disclosure */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 text-xs leading-relaxed text-slate-600">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                <p>
                  <strong className="font-semibold text-slate-800">
                    Publisher &amp; Planning Notice:
                  </strong>{' '}
                  Written and maintained by <strong>{guide.author}</strong> for{' '}
                  {siteConfig.brandName}. Benchmarks and worked examples reflect published US
                  marketplace fee schedules and federal IRS rules verified in{' '}
                  <strong>{guide.lastVerified}</strong>, and are provided for educational planning—not
                  personalized CPA, tax, or legal advice. Read our{' '}
                  <Link
                    href="/about"
                    className="font-medium text-sky-700 underline decoration-sky-300 underline-offset-2 hover:text-sky-900"
                  >
                    about page
                  </Link>{' '}
                  and{' '}
                  <Link
                    href="/disclaimer"
                    className="font-medium text-sky-700 underline decoration-sky-300 underline-offset-2 hover:text-sky-900"
                  >
                    financial disclaimer
                  </Link>
                  .
                </p>
              </div>
            </div>

            {/* Related Calculators Grid */}
            <RelatedTools
              tools={relatedTools}
              categories={categories}
              heading="Calculators Referenced in This Guide"
            />
          </div>

          {/* Sticky Right Sidebar */}
          <aside className="min-w-0 space-y-6 lg:sticky lg:top-22">
            {/* Table of Contents */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                In This Guide
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {guide.sections.map((sec) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="block leading-snug font-medium text-slate-600 transition-colors hover:text-sky-700"
                    >
                      {sec.heading}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#faq"
                    className="block leading-snug font-medium text-slate-600 transition-colors hover:text-sky-700"
                  >
                    Frequently Asked Questions
                  </a>
                </li>
              </ul>
            </div>

            {/* Other Guides */}
            {otherGuides.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-sky-600" aria-hidden="true" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    More US Guides
                  </h2>
                </div>
                <ul className="mt-3 space-y-3">
                  {otherGuides.map((g) => (
                    <li key={g.slug}>
                      <Link
                        href={`/guides/${g.slug}`}
                        className="group block rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-sky-300"
                      >
                        <span className="text-[11px] font-semibold text-sky-700">
                          {g.categoryLabel}
                        </span>
                        <p className="mt-0.5 text-xs font-bold leading-snug text-slate-900 group-hover:text-sky-700">
                          {g.title}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </Layout>
  );
}
