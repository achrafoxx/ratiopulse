import Link from 'next/link';
import Layout from '@/components/layout/Layout';
import SeoHead from '@/components/layout/SeoHead';
import { siteConfig } from '@/lib/config';

export default function DisclaimerPage() {
  return (
    <Layout>
      <SeoHead
        title={`Financial & Tax Disclaimer | ${siteConfig.brandName}`}
        description={`Financial, tax, and marketplace fee disclaimer for ${siteConfig.brandName} (${siteConfig.domain}) calculators and small business guides.`}
        canonicalPath="/disclaimer"
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
            Legal &amp; Editorial Disclosure
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Financial, Tax &amp; Platform Fee Disclaimer
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Effective Date: {siteConfig.legal.effectiveDate} &bull; Publication:{' '}
            <span className="font-medium text-slate-700">{siteConfig.brandName}</span>
          </p>
        </div>

        <div className="mt-8 space-y-8 text-[15.5px] leading-[1.75] text-slate-700 sm:text-base">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              1. Educational &amp; Planning Estimates Only
            </h2>
            <p>
              The calculators, formulas, preset tables, and guides published on{' '}
              {siteConfig.brandName} ({siteConfig.url}) are designed as mathematical planning tools
              for United States small businesses, e-commerce sellers, marketers, and self-employed
              contractors. None of the content or outputs on this site constitute certified
              public accounting (CPA) advice, IRS tax preparation advice, legal counsel, or
              regulated financial advisory services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              2. US Self-Employment &amp; Quarterly Estimated Tax Tools
            </h2>
            <p>
              Our 1099 Self-Employment Tax Estimator and Quarterly Estimated Tax &amp; Safe Harbor
              Calculator model federal Schedule SE mechanics (the 92.35% net earnings factor, 12.4%
              Social Security wage cap, 2.9% Medicare rate, 0.9% Additional Medicare threshold, and
              IRS Publication 505 90% / 100% / 110% Safe Harbor rules). Actual tax owed depends on
              qualified business income (Section 199A) deductions, retirement plan contributions,
              health-insurance adjustments, spousal income, tax credits, and state or local income
              taxes. Always review your quarterly Form 1040-ES payments and annual returns with a
              licensed CPA or Enrolled Agent.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              3. Marketplace &amp; Payment Processor Rate Variability
            </h2>
            <p>
              Platforms such as TikTok Shop, Shopify, Amazon FBA/FBM, Etsy, Stripe, and PayPal
              periodically revise their US commission tiers, dimensional-weight shipping brackets,
              seasonal Q4 storage fees, cross-border surcharges, and dispute fees. Individual
              merchant accounts may also carry custom rates, promotional onboarding discounts, or
              reserve holds. Always confirm live rates inside your official seller or merchant
              dashboard before locking retail prices or wholesale purchase orders.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              4. Independent Publication &amp; Advertising Disclosure
            </h2>
            <p>
              {siteConfig.brandName} is an independent tool publisher. We are not owned by,
              endorsed by, or affiliated with TikTok, Shopify Inc., Amazon.com Inc., Etsy Inc.,
              Stripe Inc., PayPal Holdings Inc., Alphabet Inc. (Google), or Meta Platforms Inc. To
              keep all 18 tools free with zero account registration, pages may include clearly
              labeled advertisement slots served via Google AdSense or partner ad networks as
              detailed in our{' '}
              <Link href="/privacy-policy" className="font-medium text-sky-700 underline">
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">5. Report a Correction</h2>
            <p>
              Accuracy matters to us. If you notice an outdated preset or formula discrepancy, email{' '}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="font-medium text-sky-700 underline"
              >
                {siteConfig.contactEmail}
              </a>{' '}
              or use our{' '}
              <Link href="/contact" className="font-medium text-sky-700 underline">
                Contact page
              </Link>{' '}
              so the tool can be verified and updated promptly.
            </p>
          </section>
        </div>
      </div>
    </Layout>
  );
}
