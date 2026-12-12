import type { GetStaticPaths, GetStaticProps } from 'next';
import Link from 'next/link';
import { CalendarCheck2, CheckCircle2, ExternalLink, Info, ShieldCheck } from 'lucide-react';
import AdSlot from '@/components/ads/AdSlot';
import Layout from '@/components/layout/Layout';
import SeoHead from '@/components/layout/SeoHead';
import Breadcrumbs from '@/components/tools/Breadcrumbs';
import CalculatorWidget from '@/components/tools/CalculatorWidget';
import FaqAccordion from '@/components/tools/FaqAccordion';
import GuideSection from '@/components/tools/GuideSection';
import RelatedTools from '@/components/tools/RelatedTools';
import { siteConfig } from '@/lib/config';
import {
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  buildWebApplicationSchema,
  type BreadcrumbItem,
} from '@/lib/schema';
import { getToolVerificationMeta } from '@/lib/toolVerification';
import {
  getAllCategories,
  getAllToolSummaries,
  getRelatedTools,
  getToolBySlug,
} from '@/lib/tools';
import type { Category, ToolDefinition } from '@/types/tool';

interface ToolPageProps {
  tool: ToolDefinition;
  categories: Category[];
  allTools: ToolDefinition[];
  relatedTools: ToolDefinition[];
}

export const getStaticPaths: GetStaticPaths = async () => {
  const tools = getAllToolSummaries();
  return {
    paths: tools.map((tool) => ({
      params: { slug: tool.slug },
    })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<ToolPageProps> = async (context) => {
  const slug = String(context.params?.slug ?? '');
  const tool = getToolBySlug(slug);
  if (!tool) {
    return { notFound: true };
  }

  return {
    props: {
      tool,
      categories: getAllCategories(),
      allTools: getAllToolSummaries(),
      relatedTools: getRelatedTools(slug),
    },
  };
};

export default function ToolPage({
  tool,
  categories,
  allTools,
  relatedTools,
}: ToolPageProps) {
  const primaryCat = categories.find((c) => c.id === tool.primaryCategory);
  const verification = getToolVerificationMeta(tool);

  const breadcrumbs: BreadcrumbItem[] = [
    { name: 'Home', path: '/' },
    ...(primaryCat ? [{ name: primaryCat.name, path: '/#calculators' }] : []),
    { name: tool.shortName, path: `/tools/${tool.slug}` },
  ];

  const schemas = [
    buildWebApplicationSchema(tool, siteConfig),
    buildFaqPageSchema(tool.faqs),
    buildBreadcrumbListSchema(breadcrumbs),
  ];

  return (
    <Layout>
      <SeoHead
        title={tool.seoTitle}
        description={tool.metaDescription}
        canonicalPath={`/tools/${tool.slug}`}
        ogType="article"
        schemas={schemas}
      />

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {/* Top Leaderboard Ad Zone — renders nothing when adsEnabled is false */}
        <AdSlot variant="leaderboard" className="mb-8" />

        {/* Page Header */}
        <div className="mb-8">
          <Breadcrumbs items={breadcrumbs} />
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
              {tool.updatedLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/80 px-3 py-1 text-xs font-semibold text-sky-900">
              <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
              Last verified: {verification.lastVerified}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
              <ShieldCheck className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
              Free &bull; Browser-Only
            </span>
          </div>

          <h1 className="mt-3.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {tool.h1}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-[17px]">
            {tool.intro}
          </p>

          {/* Primary Official Source Verification Bar */}
          <div className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Official Reference:</span>
            {verification.sources.map((src, idx) => (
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
                  className="inline-flex items-center gap-1 font-medium text-sky-700 underline decoration-sky-300 underline-offset-2 transition-colors hover:text-sky-900"
                >
                  <span>{src.label}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </span>
            ))}
          </div>
        </div>

        {/* Main Content + Sticky Desktop Sidebar (exact 300px AdSense sidebar on xl+) */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start xl:grid-cols-[minmax(0,1fr)_300px]">
          {/* Primary Column */}
          <div className="min-w-0 space-y-12">
            <CalculatorWidget tool={tool} />

            {/* Below-Calculator Ad Zone — renders nothing when adsEnabled is false */}
            <AdSlot variant="below-calculator" className="my-1" />

            {/* 800-1,150 Word Editorial Guide */}
            <GuideSection sections={tool.guide} />

            {/* FAQ Accordion */}
            <FaqAccordion faqs={tool.faqs} />

            {/* Category-Specific Methodology & Primary Source Verification */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 text-xs leading-relaxed text-slate-600">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                <div className="min-w-0 space-y-2.5">
                  <p>
                    <strong className="font-semibold text-slate-800">
                      {verification.methodologyTitle}:
                    </strong>{' '}
                    {verification.methodologyBody} Review our{' '}
                    <Link
                      href="/about"
                      className="font-medium text-sky-700 underline decoration-sky-300 underline-offset-2 hover:text-sky-900"
                    >
                      publisher &amp; sourcing standards
                    </Link>
                    {verification.showFinancialDisclaimerLink ? (
                      <>
                        {' '}
                        and{' '}
                        <Link
                          href="/disclaimer"
                          className="font-medium text-sky-700 underline decoration-sky-300 underline-offset-2 hover:text-sky-900"
                        >
                          financial disclaimer
                        </Link>
                      </>
                    ) : null}
                    .
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-200/80 pt-2 text-[11.5px] text-slate-500">
                    <span className="font-semibold text-slate-700">
                      Last verified: {verification.lastVerified}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      |
                    </span>
                    <span className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span>Primary documentation:</span>
                      {verification.sources.map((src, idx) => (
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
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Related Internal Links */}
            <RelatedTools
              tools={relatedTools}
              categories={categories}
              heading={verification.relatedHeading}
            />
          </div>

          {/* Right Sidebar */}
          <aside className="min-w-0 space-y-7 lg:sticky lg:top-22">
            <AdSlot variant="sidebar" />

            {/* Quick Tool Switcher */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  All US Tools
                </h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                  {allTools.length}
                </span>
              </div>
              <ul className="mt-3 max-h-[360px] space-y-1.5 overflow-y-auto pr-1">
                {allTools.map((item) => {
                  const isCurrent = item.slug === tool.slug;
                  return (
                    <li key={item.slug}>
                      <Link
                        href={`/tools/${item.slug}`}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          isCurrent
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        {item.shortName}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Privacy Assurance Card */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 text-xs leading-relaxed text-slate-600">
              <p className="font-bold text-slate-900">100% Client-Side Privacy</p>
              <p className="mt-1.5">
                {siteConfig.brandName} {verification.privacyNote}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
