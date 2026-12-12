import Link from 'next/link';
import { Calculator } from 'lucide-react';
import { siteConfig } from '@/lib/config';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="min-w-0 sm:col-span-2 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                <Calculator className="h-4 w-4 text-sky-400" aria-hidden="true" />
              </span>
              <span className="text-base font-bold tracking-tight">{siteConfig.brandName}</span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              {siteConfig.description}
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Questions or fee updates? Email{' '}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="font-medium text-slate-700 underline decoration-slate-300 underline-offset-2 hover:text-slate-900"
              >
                {siteConfig.contactEmail}
              </a>
            </p>
          </div>

          <div className="min-w-0 lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              E-commerce &amp; Ads
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link
                  href="/tools/tiktok-shop-profit-calculator"
                  className="transition-colors hover:text-slate-900"
                >
                  TikTok Shop Profit Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/shopify-fee-calculator"
                  className="transition-colors hover:text-slate-900"
                >
                  Shopify Fee &amp; Margin Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/amazon-fba-profit-calculator"
                  className="transition-colors hover:text-slate-900"
                >
                  Amazon FBA &amp; FBM Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/etsy-seller-fee-calculator"
                  className="transition-colors hover:text-slate-900"
                >
                  Etsy Seller Fee Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/dropshipping-profit-calculator"
                  className="transition-colors hover:text-slate-900"
                >
                  Dropshipping Profit &amp; CPA
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/roas-break-even-calculator"
                  className="transition-colors hover:text-slate-900"
                >
                  ROAS &amp; Break-Even Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/ltv-cac-ratio-calculator"
                  className="transition-colors hover:text-slate-900"
                >
                  LTV to CAC Ratio Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/cpm-cpc-funnel-calculator"
                  className="transition-colors hover:text-slate-900"
                >
                  CPM, CPC &amp; Funnel Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/utm-builder-generator"
                  className="transition-colors hover:text-slate-900"
                >
                  UTM Campaign URL Builder
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/email-marketing-roi-calculator"
                  className="transition-colors hover:text-slate-900"
                >
                  Email Marketing ROI Calculator
                </Link>
              </li>
            </ul>
          </div>

          <div className="min-w-0 lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              US Tax &amp; SEO Tools
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link
                  href="/tools/stripe-paypal-fee-calculator"
                  className="transition-colors hover:text-slate-900"
                >
                  Stripe &amp; PayPal Fee Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/1099-self-employment-tax-calculator"
                  className="transition-colors hover:text-slate-900"
                >
                  1099 Self-Employment Tax
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/quarterly-estimated-tax-calculator"
                  className="transition-colors hover:text-slate-900"
                >
                  Quarterly Tax &amp; Safe Harbor
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/freelance-hourly-rate-calculator"
                  className="transition-colors hover:text-slate-900"
                >
                  Freelance Hourly Rate Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/google-serp-preview-tool"
                  className="transition-colors hover:text-slate-900"
                >
                  Google SERP Preview Tool
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/schema-markup-generator"
                  className="transition-colors hover:text-slate-900"
                >
                  JSON-LD Schema Generator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/robots-txt-generator"
                  className="transition-colors hover:text-slate-900"
                >
                  Robots.txt &amp; Meta Generator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/meta-tag-og-generator"
                  className="transition-colors hover:text-slate-900"
                >
                  Meta Tag &amp; OG Preview Tool
                </Link>
              </li>
            </ul>
          </div>

          <div className="min-w-0 sm:col-span-2 lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Guides &amp; Company
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link
                  href="/guides"
                  className="font-semibold text-slate-800 transition-colors hover:text-sky-700"
                >
                  US Operator Guides
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/how-much-to-set-aside-for-1099-taxes"
                  className="transition-colors hover:text-slate-900"
                >
                  2026 1099 Tax Set-Aside Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/tiktok-shop-us-seller-fees-explained"
                  className="transition-colors hover:text-slate-900"
                >
                  TikTok Shop US Fees Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/how-to-calculate-break-even-roas"
                  className="transition-colors hover:text-slate-900"
                >
                  Break-Even ROAS Guide
                </Link>
              </li>
              <li className="border-t border-slate-200/80 pt-2">
                <Link href="/about" className="transition-colors hover:text-slate-900">
                  About {siteConfig.brandName}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-slate-900">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="transition-colors hover:text-slate-900">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-slate-900">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="transition-colors hover:text-slate-900">
                  Financial Disclaimer
                </Link>
              </li>
              <li>
                <a href="/sitemap.xml" className="transition-colors hover:text-slate-900">
                  Sitemap
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {siteConfig.brandName} ({siteConfig.domain}). All rights reserved.
          </p>
          <p>
            Estimates are for informational purposes only and do not constitute tax, legal, or
            financial advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
