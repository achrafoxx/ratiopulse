import { Head, Html, Main, NextScript } from 'next/document';
import { siteConfig } from '@/lib/config';

export default function Document() {
  const adsenseClient =
    siteConfig.adsEnabled && siteConfig.adsense.enabled ? siteConfig.adsense.clientId : '';

  return (
    <Html lang="en-US">
      <Head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <meta name="theme-color" content="#0f172a" />
        {adsenseClient && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
          />
        )}
      </Head>
      <body className="bg-white text-slate-900 antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
