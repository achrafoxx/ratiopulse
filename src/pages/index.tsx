import type { GetStaticProps } from 'next';
import { useMemo, useState } from 'react';
import { Calculator, Lock, TrendingUp } from 'lucide-react';
import AdSlot from '@/components/ads/AdSlot';
import CategoryTabs, { type CategoryFilter } from '@/components/home/CategoryTabs';
import HeroSearch from '@/components/home/HeroSearch';
import ToolCard from '@/components/home/ToolCard';
import Layout from '@/components/layout/Layout';
import SeoHead from '@/components/layout/SeoHead';
import { siteConfig } from '@/lib/config';
import { buildWebSiteSchema } from '@/lib/schema';
import { getAllCategories, getAllToolSummaries } from '@/lib/tools';
import type { Category, ToolDefinition } from '@/types/tool';

interface HomePageProps {
  categories: Category[];
  tools: ToolDefinition[];
}

export const getStaticProps: GetStaticProps<HomePageProps> = async () => {
  return {
    props: {
      categories: getAllCategories(),
      tools: getAllToolSummaries(),
    },
  };
};

export default function HomePage({ categories, tools }: HomePageProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: tools.length,
      ecommerce: 0,
      'marketing-ads': 0,
      'freelance-tax': 0,
      'seo-tools': 0,
    };
    for (const tool of tools) {
      for (const catId of tool.categories) {
        counts[catId] = (counts[catId] ?? 0) + 1;
      }
    }
    return counts;
  }, [tools]);

  const filteredTools = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return tools.filter((tool) => {
      const matchesCat =
        activeCategory === 'all' || tool.categories.includes(activeCategory);
      if (!matchesCat) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      const haystack = [
        tool.name,
        tool.shortName,
        tool.cardSummary,
        ...tool.keywords,
        ...tool.highlights,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [tools, query, activeCategory]);

  const schemas = useMemo(() => [buildWebSiteSchema(siteConfig)], []);

  return (
    <Layout>
      <SeoHead
        title={`${siteConfig.brandName} | ${siteConfig.tagline}`}
        description={siteConfig.description}
        canonicalPath="/"
        schemas={schemas}
      />

      <HeroSearch
        query={query}
        onQueryChange={setQuery}
        totalTools={tools.length}
        matchCount={filteredTools.length}
      />

      {/* Non-intrusive Leaderboard Ad Zone (renders nothing when adsEnabled is false) */}
      <AdSlot
        variant="leaderboard"
        wrapperClassName="mx-auto max-w-7xl px-4 pt-8 pb-2 sm:px-6 lg:px-8"
      />

      {/* Category Filter + Tool Cards */}
      <section
        id="calculators"
        aria-label="Calculator Directory"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
      >
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <CategoryTabs
            categories={categories}
            activeCategory={activeCategory}
            onSelect={setActiveCategory}
            counts={categoryCounts}
          />
        </div>

        {filteredTools.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} categories={categories} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
            <p className="text-base font-semibold text-slate-900">
              {query.trim()
                ? `No calculators matched "${query.trim()}".`
                : 'New calculators for this category are launching soon.'}
            </p>
            <p className="mt-1.5 text-sm text-slate-600">
              Try clearing your search or switching back to All Tools to browse available US
              calculators.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('all');
              }}
              className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Show All Calculators
            </button>
          </div>
        )}
      </section>

      {/* Value Proposition Strip */}
      <section className="border-t border-slate-200 bg-slate-50/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                <TrendingUp className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-bold text-slate-900">
                Calibrated for US Fee Schedules
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Every preset reflects current US marketplace referral tiers, Shopify plan rates,
                and Stripe/PayPal merchant schedules—including ACH fee caps and sales tax rules.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Calculator className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-bold text-slate-900">
                Instant Breakdown &amp; Break-Even Math
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                See real-time net profit, margin percentages, break-even ROAS, and reverse gross-up
                invoice amounts without refreshing or waiting on slow spreadsheets.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-bold text-slate-900">
                100% Client-Side Privacy
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Your product costs, ad spend, and invoice figures never leave your browser. No
                database storage, no account wall, and one-click plain-text summary exports.
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
