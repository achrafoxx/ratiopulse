import type { GetStaticProps } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calculator, CalendarCheck2, Clock } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import SeoHead from '@/components/layout/SeoHead';
import Breadcrumbs from '@/components/tools/Breadcrumbs';
import { siteConfig } from '@/lib/config';
import { getAllGuideSummaries } from '@/lib/guides';
import {
  buildBreadcrumbListSchema,
  buildGuidesCollectionSchema,
  type BreadcrumbItem,
} from '@/lib/schema';
import type { EditorialGuide } from '@/types/guide';

interface GuidesIndexPageProps {
  guides: EditorialGuide[];
}

export const getStaticProps: GetStaticProps<GuidesIndexPageProps> = async () => {
  return {
    props: {
      guides: getAllGuideSummaries(),
    },
  };
};

export default function GuidesIndexPage({ guides }: GuidesIndexPageProps) {
  const breadcrumbs: BreadcrumbItem[] = [
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/guides' },
  ];

  const schemas = [
    buildGuidesCollectionSchema(guides, siteConfig),
    buildBreadcrumbListSchema(breadcrumbs),
  ];

  return (
    <Layout>
      <SeoHead
        title={`US Business, Tax & E-commerce Margin Guides | ${siteConfig.brandName}`}
        description="Practical US guides with worked dollar tables and formulas covering 2026 1099 self-employment taxes, TikTok Shop seller fees, and e-commerce break-even ROAS."
        canonicalPath="/guides"
        schemas={schemas}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="border-b border-slate-200 pb-9">
          <Breadcrumbs items={breadcrumbs} />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            US Operator Guides &amp; Worked Benchmarks
          </div>
          <h1 className="mt-3.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            US Small Business, Fee &amp; Tax Guides
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-[17px]">
            Step-by-step reference guides written with real US dollar tables, published formulas,
            and direct links to our free browser calculators—so you can audit your 1099 tax
            reserves, marketplace fees, and paid-media break-even targets before making pricing
            decisions.
          </p>
        </div>

        {/* Guides List */}
        <div className="mt-10 grid gap-7 lg:grid-cols-3">
          {guides.map((guide) => (
            <article
              key={guide.slug}
              className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-all duration-150 hover:border-slate-300 hover:shadow-md"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {guide.categoryLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {guide.readingTimeMinutes} min read
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-bold leading-snug tracking-tight text-slate-900">
                  <Link
                    href={`/guides/${guide.slug}`}
                    className="transition-colors hover:text-sky-700"
                  >
                    {guide.title}
                  </Link>
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{guide.excerpt}</p>

                {guide.featuredCalculators.length > 0 && (
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Paired Calculators
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {guide.featuredCalculators.map((calc) => (
                        <Link
                          key={calc.slug}
                          href={`/tools/${calc.slug}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11.5px] font-medium text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800"
                        >
                          <Calculator className="h-3 w-3 text-sky-600" aria-hidden="true" />
                          <span>{calc.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <CalendarCheck2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  Verified {guide.lastVerified}
                </span>
                <Link
                  href={`/guides/${guide.slug}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900 transition-colors hover:text-sky-700"
                >
                  <span>Read Guide</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom Calculator Directory Callout */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Need Instant Numbers for Your Own Store or 1099 Income?
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Run live, client-side calculations across all 18 free US fee, ROAS, tax, and SEO
              tools.
            </p>
          </div>
          <Link
            href="/#calculators"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
          >
            <span>Browse All 18 Calculators</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Layout>
  );
}
