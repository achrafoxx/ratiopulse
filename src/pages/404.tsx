import Link from 'next/link';
import Layout from '@/components/layout/Layout';
import SeoHead from '@/components/layout/SeoHead';
import { siteConfig } from '@/lib/config';

export default function NotFoundPage() {
  return (
    <Layout>
      <SeoHead
        title={`Page Not Found | ${siteConfig.brandName}`}
        description={`The requested calculator or page could not be found on ${siteConfig.brandName}.`}
        canonicalPath="/404"
        noIndex
      />
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <p className="text-xs font-bold uppercase tracking-widest text-sky-700">404 Error</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Page Not Found
        </h1>
        <p className="mt-3 text-base text-slate-600">
          The page you are looking for may have moved. Explore our free US small business and
          e-commerce calculators below.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
          >
            Back to Homepage
          </Link>
          <Link
            href="/tools/tiktok-shop-profit-calculator"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            TikTok Shop Calculator
          </Link>
        </div>
      </div>
    </Layout>
  );
}
