import Layout from '@/components/layout/Layout';
import SeoHead from '@/components/layout/SeoHead';
import { siteConfig } from '@/lib/config';

export default function PrivacyPolicyPage() {
  return (
    <Layout>
      <SeoHead
        title={`Privacy Policy | ${siteConfig.brandName}`}
        description={`Privacy Policy for ${siteConfig.brandName} (${siteConfig.domain}), covering client-side calculator privacy, Google Analytics 4, Google AdSense cookies, and GDPR/CCPA rights.`}
        canonicalPath="/privacy-policy"
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Legal</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Effective Date: {siteConfig.legal.effectiveDate} &bull; Website:{' '}
            <span className="font-medium text-slate-700">{siteConfig.domain}</span>
          </p>
        </div>

        <div className="mt-8 space-y-8 text-[15.5px] leading-[1.75] text-slate-700 sm:text-base">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              1. Client-Side Calculator Privacy (Zero Server Storage)
            </h2>
            <p>
              {siteConfig.brandName} (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;)
              operates {siteConfig.url} as a static, browser-based financial calculator and
              technical SEO utility publication. Every number or string you type into a calculator
              or generator—including product prices, cost of goods sold (COGS), shipping rates, ad
              budgets, client invoice amounts, or estimated 1099 income—is processed exclusively in
              your browser&apos;s local memory via client-side JavaScript. We do not operate a user
              account database and never transmit, log, or store your calculator inputs on our
              servers.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              2. Google Analytics 4 (GA4) &amp; Google Search Console
            </h2>
            <p>
              We use <strong>Google Analytics 4 (GA4)</strong> and{' '}
              <strong>Google Search Console</strong> to measure anonymized website traffic, page
              load performance, device breakdown, and organic search visibility so we know which US
              calculators and guides are most useful to visitors.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Strict Separation from Calculator Inputs:</strong> Numbers, URLs, and text
                you enter into any calculator or generator on {siteConfig.domain} stay strictly
                client-side inside your browser. Calculator form values are never transmitted to
                Google Analytics, never attached to analytics events, and never stored on our
                servers.
              </li>
              <li>
                <strong>Anonymized Telemetry &amp; Opt-Out:</strong> GA4 uses first-party cookies
                to record aggregated visit metrics (such as pages visited, approximate region, and
                session duration) without exposing personally identifiable financial data. Google
                Search Console provides aggregated search-query impression and click statistics from
                Google Search. You can opt out of Google Analytics tracking across all websites
                using the official{' '}
                <a
                  href="https://tools.google.com/dlpage/gaoptout"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-700 underline"
                >
                  Google Analytics Opt-out Browser Add-on
                </a>
                .
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              3. Google AdSense, DoubleClick DART Cookies &amp; Third-Party Vendors
            </h2>
            <p>
              To provide our calculators free of charge without subscriptions or registration walls,
              we display or may display advertisements served by <strong>Google AdSense</strong> and
              certified third-party advertising partners.
            </p>
            <ul className="list-disc space-y-2.5 pl-5">
              <li>
                Third-party vendors, including Google, use cookies (including the{' '}
                <strong>DoubleClick DART cookie</strong> and similar advertising identifiers) to
                serve ads based on a visitor&apos;s prior visits to {siteConfig.domain} or other
                websites on the internet.
              </li>
              <li>
                Google&apos;s use of advertising cookies enables Google and its partners to serve
                personalized or non-personalized ads, cap ad frequency, combat click fraud, and
                measure aggregate ad performance.
              </li>
              <li>
                You can review how Google uses information from sites or apps that use its services
                at{' '}
                <a
                  href="https://policies.google.com/technologies/partner-sites"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-words font-medium text-sky-700 underline"
                >
                  policies.google.com/technologies/partner-sites
                </a>
                .
              </li>
              <li>
                <strong>How to Opt Out of Personalized Ads:</strong> Visitors may opt out of
                personalized Google advertising at any time by visiting{' '}
                <a
                  href="https://adssettings.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-700 underline"
                >
                  Google Ad Settings
                </a>
                . You may also opt out of participating third-party ad vendors&apos; cookies via the
                Digital Advertising Alliance at{' '}
                <a
                  href="https://optout.aboutads.info/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-700 underline"
                >
                  optout.aboutads.info
                </a>{' '}
                or the Network Advertising Initiative at{' '}
                <a
                  href="https://optout.networkadvertising.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-700 underline"
                >
                  optout.networkadvertising.org
                </a>
                .
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              4. US State Privacy Rights (CCPA / CPRA &amp; State Privacy Laws)
            </h2>
            <p>
              Residents of California (under the CCPA/CPRA) and other US states with comprehensive
              consumer privacy statutes (including Virginia, Colorado, Connecticut, Texas, and
              Oregon) have specific rights regarding personal information:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Right to Know &amp; Delete:</strong> You may request disclosure or deletion
                of any personal information we hold. Because {siteConfig.brandName} has no user
                accounts or form databases, we only hold email correspondence you voluntarily send
                to {siteConfig.contactEmail}.
              </li>
              <li>
                <strong>Right to Opt Out of Sale or Cross-Context Behavioral Advertising:</strong>{' '}
                We never sell customer lists. Where third-party advertising cookies constitute
                &ldquo;sharing&rdquo; for cross-context behavioral advertising under the CPRA, you
                can opt out via the advertising opt-out controls in Section 3 or by enabling the{' '}
                <strong>Global Privacy Control (GPC)</strong> signal in your browser.
              </li>
              <li>
                <strong>Non-Discrimination:</strong> Exercising your privacy rights never restricts
                your access to any calculator or guide on {siteConfig.domain}.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              5. EEA, UK &amp; Swiss Visitors (GDPR Notice)
            </h2>
            <p>
              Although {siteConfig.brandName} focuses primarily on United States business and tax
              rules, visitors accessing the site from the European Economic Area (EEA), the United
              Kingdom, or Switzerland have rights under the GDPR, including the right to access,
              rectify, erase, restrict processing, and withdraw consent for non-essential
              analytics or advertising cookies. When ad units are active, visitors from those
              regions are presented with a Google-certified Consent Management Platform (CMP) banner
              to grant, customize, or decline ad-personalization consent before personalized cookies
              are set.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              6. Server Logs &amp; Voluntary Email Support
            </h2>
            <p>
              Our static content delivery network (CDN) automatically records standard HTTP request
              metadata—such as browser user-agent, requested URL path, timestamp, referring URL, and
              IP address—strictly for DDoS mitigation, security, and aggregate uptime diagnostics.
              If you email us directly at{' '}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="font-medium text-sky-700 underline"
              >
                {siteConfig.contactEmail}
              </a>
              , we use your email address and message contents solely to reply to your inquiry and
              never add you to marketing mailing lists.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              7. Children&apos;s Privacy (COPPA Compliance)
            </h2>
            <p>
              {siteConfig.brandName} publishes commercial financial and SEO tools intended for adult
              business operators and is not directed to children under 13 years of age. We do not
              knowingly collect personal information from children under 13.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">
              8. Policy Updates &amp; Contact Details
            </h2>
            <p>
              We update this Privacy Policy whenever our tools, ad partners, or applicable US and
              international regulations change, and post the revised Effective Date at the top of
              this page. Direct any privacy questions or data requests to{' '}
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
