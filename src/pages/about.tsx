import Link from 'next/link';
import { BookOpenCheck, Calculator, Lock, Scale, UserCheck } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import SeoHead from '@/components/layout/SeoHead';
import { siteConfig } from '@/lib/config';

export default function AboutPage() {
  return (
    <Layout>
      <SeoHead
        title={`About ${siteConfig.brandName} | US Financial & E-commerce Calculators`}
        description={`Learn about ${siteConfig.brandName}, an independent web utility project created and maintained by Achraf Fedjikh for US small businesses, sellers, and freelancers.`}
        canonicalPath="/about"
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="border-b border-slate-200 pb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
            About {siteConfig.brandName}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Independent Financial &amp; Technical Utilities for US Operators
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            {siteConfig.brandName} ({siteConfig.domain}) is an independent web utility project
            created and maintained by <strong className="font-semibold text-slate-900">Achraf Fedjikh</strong>,
            an independent web developer focused on building fast, privacy-first browser calculators
            for US small businesses, e-commerce sellers, and 1099 freelancers.
          </p>
        </div>

        <div className="mt-10 space-y-10 text-[15.5px] leading-[1.75] text-slate-700 sm:text-base">
          {/* Authentic Publisher Identity Card */}
          <section className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 sm:p-7">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-sky-700 shadow-2xs">
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-slate-900">
                  Publisher &amp; Creator
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                  {siteConfig.brandName} is independently built, coded, and maintained by{' '}
                  <strong>Achraf Fedjikh</strong>. Rather than hiding unit-economics math behind
                  sign-up walls, slow spreadsheets, or bloated SaaS dashboards, this project exists
                  to give founders, sellers, and independent contractors direct, verifiable calculators
                  that run instantaneously in any browser. For feedback, bug reports, or fee schedule
                  corrections, you can reach Achraf directly at{' '}
                  <a
                    href={`mailto:${siteConfig.contactEmail}`}
                    className="font-semibold text-sky-700 underline decoration-sky-300 underline-offset-2 hover:text-sky-900"
                  >
                    {siteConfig.contactEmail}
                  </a>
                  .
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-3.5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Why {siteConfig.brandName} Exists
            </h2>
            <p>
              Pricing a $42 SKU on TikTok Shop or Etsy, comparing Shopify Basic against Shopify
              Grow at $35,000 in monthly checkout volume, or setting aside quarterly Form 1040-ES
              taxes on $120,000 of Schedule C net profit all come down to multi-layer arithmetic.
              Platform referral tiers, fixed per-order card cents, third-party gateway penalties,
              and IRS self-employment adjustments rarely show up together in one place.
            </p>
            <p>
              Many online business calculators gate their results behind email capture forms or
              apply generic flat percentages that overlook real US rules—such as Stripe&apos;s $5.00
              ACH Direct Debit cap, Amazon&apos;s $0.30 minimum referral fee, or the IRS 92.35%
              Schedule SE multiplier. Every tool on {siteConfig.brandName} opens ready to use,
              recalculates on each keystroke, and documents the exact equation and worked dollar
              examples directly below the widget.
            </p>
          </section>

          <section className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <Lock className="h-6 w-6 text-emerald-600" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-slate-900">
                100% Client-Side Computation
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                All calculator inputs execute locally inside your browser&apos;s JavaScript engine.
                {siteConfig.brandName} uses zero application databases and never transmits or stores
                your product COGS, ad budgets, client rates, or tax figures on a server.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <Calculator className="h-6 w-6 text-sky-600" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-slate-900">
                Published Formulas &amp; Worked Examples
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Every tool page pairs its interactive widget with the underlying algebraic formula,
                a line-by-line US dollar comparison table, and editable rate fields so you can
                audit every number yourself.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <BookOpenCheck className="h-6 w-6 text-indigo-600" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-slate-900">
                Primary US Source Verification
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Default presets are benchmarked against published US merchant schedules and IRS
                instructions, with manual override inputs for custom or enterprise-negotiated
                contracts.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <Scale className="h-6 w-6 text-amber-600" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-slate-900">
                Independent &amp; Free to Access
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {siteConfig.brandName} requires zero subscriptions or gated accounts, may be
                supported by clearly labeled, non-intrusive display advertising, and remains
                independent of every marketplace and payment processor covered on the site.
              </p>
            </div>
          </section>

          <section className="space-y-3.5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              How Fee Schedules &amp; Formulas Are Maintained
            </h2>
            <p>
              Each calculator&apos;s default presets and formulas are verified directly against
              official public documentation for the United States market, including:
            </p>
            <ul className="list-disc space-y-2 pl-5 text-slate-700">
              <li>
                <strong>E-commerce Marketplaces:</strong> Published US seller fee schedules from
                TikTok Shop Seller Center, Shopify US plan &amp; Shopify Payments pricing, Amazon
                Seller Central US referral and FBA size-tier tables, and the Etsy Seller Handbook.
              </li>
              <li>
                <strong>Payment Processors:</strong> Standard US domestic online card, invoicing,
                cross-border, and ACH Direct Debit schedules published by Stripe and PayPal.
              </li>
              <li>
                <strong>US Self-Employment &amp; Estimated Tax Rules:</strong> IRS Schedule SE
                (Form 1040), IRS Form 1040-ES instructions, Publication 505 Safe Harbor thresholds,
                and annual Social Security Administration wage-base notices.
              </li>
              <li>
                <strong>Search &amp; Analytics Specifications:</strong> Google Search Central
                structured data and crawling documentation, Open Graph protocol specs, and Google
                Analytics 4 Default Channel Group definitions.
              </li>
            </ul>
            <p className="text-sm text-slate-600">
              Platform fees and tax brackets can change mid-year or vary by merchant category,
              account tenure, and state nexus. Read our{' '}
              <Link
                href="/disclaimer"
                className="font-semibold text-sky-700 underline decoration-sky-300 underline-offset-2 hover:text-sky-900"
              >
                Financial &amp; Tax Disclaimer
              </Link>{' '}
              for full details before making pricing or tax-filing decisions.
            </p>
          </section>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-7">
            <h2 className="text-lg font-bold text-slate-900">
              Report a US Fee Change or Share Feedback
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              If a marketplace updates a category rate, you spot an edge case in a formula, or you
              want to suggest a new US small business calculator, email{' '}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-2"
              >
                {siteConfig.contactEmail}
              </a>
              . Accuracy reports and feedback are reviewed within 1–2 US business days.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Contact Support
              </Link>
              <Link
                href="/"
                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Explore All 18 Tools
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
