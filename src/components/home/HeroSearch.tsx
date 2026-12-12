import { Search, ShieldCheck, Sparkles, X, Zap } from 'lucide-react';

interface HeroSearchProps {
  query: string;
  onQueryChange: (value: string) => void;
  totalTools: number;
  matchCount: number;
}

export default function HeroSearch({
  query,
  onQueryChange,
  totalTools,
  matchCount,
}: HeroSearchProps) {
  return (
    <section className="border-b border-slate-200/80 bg-gradient-to-b from-slate-50/90 via-slate-50/40 to-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-600 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
            Built for US Small Businesses, E-commerce Sellers &amp; 1099 Freelancers
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
            Clear Profit, Fee &amp; Tax Calculators in Plain US Dollars
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Check your net margin, break-even ROAS, marketplace fees, and quarterly tax targets in
            seconds. No account required, zero server storage, 100% browser-based math.
          </p>

          {/* Live Search Bar */}
          <div className="mx-auto mt-8 max-w-xl">
            <label htmlFor="tool-live-search" className="sr-only">
              Search calculators and tools
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="tool-live-search"
                type="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Search calculators & tools (e.g., Shopify, 1099, ROAS, SERP)..."
                autoComplete="off"
                className="min-h-[50px] w-full rounded-xl border border-slate-300 bg-white py-3.5 pr-11 pl-12 text-base text-slate-900 shadow-xs transition-all placeholder:text-slate-400 focus:border-sky-600 focus:ring-4 focus:ring-sky-600/12 focus:outline-none"
              />
              {query.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => onQueryChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Instant client-side math
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                Inputs stay in your browser
              </span>
              <span>
                Showing <strong className="font-semibold text-slate-700">{matchCount}</strong> of{' '}
                {totalTools} tools
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
