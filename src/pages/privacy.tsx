import { useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import SeoHead from '@/components/layout/SeoHead';
import { siteConfig } from '@/lib/config';

export default function PrivacyRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    void router.replace('/privacy-policy');
  }, [router]);

  return (
    <Layout>
      <SeoHead
        title={`Privacy Policy | ${siteConfig.brandName}`}
        description={`Redirecting to the official Privacy Policy for ${siteConfig.brandName} (${siteConfig.domain}).`}
        canonicalPath="/privacy-policy"
        noIndex
      />
      <Head>
        <meta httpEquiv="refresh" content="0; url=/privacy-policy" />
      </Head>

      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Legal</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Redirecting to Privacy Policy&hellip;
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          If your browser does not redirect automatically,{' '}
          <Link href="/privacy-policy" className="font-semibold text-sky-700 underline">
            continue to /privacy-policy
          </Link>
          .
        </p>
      </div>
    </Layout>
  );
}
