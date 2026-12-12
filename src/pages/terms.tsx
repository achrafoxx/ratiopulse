import Link from 'next/link';
import Layout from '@/components/layout/Layout';
import SeoHead from '@/components/layout/SeoHead';
import { siteConfig } from '@/lib/config';

export default function TermsPage() {
  return (
    <Layout>
      <SeoHead
        title={`Terms of Service | ${siteConfig.brandName}`}
        description={`Terms of Service, acceptable use rules, and liability terms for ${siteConfig.brandName} (${siteConfig.domain}) business calculators and SEO tools.`}
        canonicalPath="/terms"
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Legal</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Effective Date: {siteConfig.legal.effectiveDate} &bull; Website:{' '}
            <span className="font-medium text-slate-700">{siteConfig.domain}</span>
          </p>
        </div>

        <div className="mt-8 space-y-8 text-[15.5px] leading-[1.75] text-slate-700 sm:text-base">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">1. Acceptance of Terms</h2>
            <p>
              By accessing or using {siteConfig.brandName} ({siteConfig.url}), you agree to these
              Terms of Service, our{' '}
              <Link href="/privacy-policy" className="font-medium text-sky-700 underline">
                Privacy Policy
              </Link>
              , and our{' '}
              <Link href="/disclaimer" className="font-medium text-sky-700 underline">
                Financial &amp; Tax Disclaimer
              </Link>
              . If you do not agree with these terms, discontinue use of the site.
            </p>
          </section>

          <section className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 sm:p-6">
            <h2 className="text-xl font-bold text-slate-900">
              2. No Financial, CPA, Tax, or Legal Advice
            </h2>
            <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
              All calculators, fee presets, break-even ratios, tax estimates, code snippets, and
              written guides on {siteConfig.brandName} are provided strictly for{' '}
              <strong>informational and educational planning purposes</strong>. Marketplace referral
              rates, FBA fulfillment tiers, card processing schedules, and federal or state tax laws
              change periodically and depend on your specific merchant contract, product category,
              filing status, and state nexus. Always verify final payout statements in your official
              merchant dashboard and consult a licensed CPA, Enrolled Agent, or attorney before
              filing taxes or signing commercial agreements.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">3. Permitted Use</h2>
            <p>
              You may use {siteConfig.brandName} calculators and generated snippets (such as
              JSON-LD, `robots.txt`, meta tags, and UTM links) free of charge for personal or
              commercial projects. You agree not to frame, republish our editorial guides verbatim,
              scrape at abusive request rates, or interfere with the security or availability of{' '}
              {siteConfig.domain}.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              4. Intellectual Property &amp; Third-Party Trademarks
            </h2>
            <p>
              Original software code, UI layouts, and editorial articles on {siteConfig.brandName}{' '}
              are owned by {siteConfig.brandName}. Third-party company and product names referenced
              for comparative calculation purposes—including TikTok Shop, Shopify, Amazon, Amazon
              FBA, Etsy, Stripe, PayPal, Venmo, Google, Meta, WordPress, and Klaviyo—are trademarks
              of their respective owners. {siteConfig.brandName} is an independent publication and
              is not affiliated with or endorsed by any of those companies.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              5. Copyright &amp; DMCA Notice
            </h2>
            <p>
              {siteConfig.brandName} respects the intellectual property rights of others and
              complies with the Digital Millennium Copyright Act (DMCA, 17 U.S.C. &sect; 512). If
              you are a copyright owner or authorized agent and believe that any content on{' '}
              {siteConfig.domain} infringes upon your copyrighted work, please send a written
              takedown notice to{' '}
              <a
                href={`mailto:${siteConfig.contactEmail}?subject=DMCA%20Notice`}
                className="font-medium text-sky-700 underline"
              >
                {siteConfig.contactEmail}
              </a>{' '}
              with the subject line &ldquo;DMCA Takedown Request&rdquo; and include: (a)
              identification of the copyrighted work claimed to be infringed; (b) the exact URL on{' '}
              {siteConfig.domain} containing the material in question; (c) your name, mailing
              address, telephone number, and reply email address; (d) a statement that you have a
              good-faith belief the disputed use is not authorized by the copyright owner, its agent,
              or the law; and (e) a statement, made under penalty of perjury, that the information
              in your notice is accurate and that you are the copyright owner or authorized to act
              on the owner&apos;s behalf.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              6. Disclaimer of Warranties &amp; Limitation of Liability
            </h2>
            <p>
              {siteConfig.brandName} is provided on an &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; basis without warranties of any kind, express or implied, including
              warranties of accuracy, merchantability, or fitness for a particular purpose. To the
              fullest extent permitted under applicable law in the {siteConfig.legal.jurisdiction},{' '}
              {siteConfig.brandName} and its contributors shall not be liable for any direct,
              indirect, incidental, consequential, tax-penalty, or lost-profit damages resulting
              from your use of any calculator or guide on this website.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">7. Governing Law &amp; Contact</h2>
            <p>
              These Terms are governed by applicable federal laws and the laws of the{' '}
              {siteConfig.legal.jurisdiction}. Questions about these Terms can be sent to{' '}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="font-medium text-sky-700 underline"
              >
                {siteConfig.contactEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </Layout>
  );
}
