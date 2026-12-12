import type { CategoryId, ToolDefinition } from '@/types/tool';

export interface OfficialSourceLink {
  label: string;
  url: string;
}

export type MethodologyKind = 'tax' | 'ecommerce' | 'marketing' | 'seo';

export interface ToolVerificationMeta {
  lastVerified: string;
  kind: MethodologyKind;
  methodologyTitle: string;
  methodologyBody: string;
  showFinancialDisclaimerLink: boolean;
  relatedHeading: string;
  privacyNote: string;
  sources: OfficialSourceLink[];
}

const LAST_VERIFIED = 'December 2026';

const METHODOLOGY_COPY: Record<
  MethodologyKind,
  {
    title: string;
    body: string;
    showFinancialDisclaimerLink: boolean;
    relatedHeading: string;
    privacyNote: string;
  }
> = {
  tax: {
    title: 'US Tax & Rate Planning Methodology',
    body: 'Calculations run locally in your browser using federal IRS Schedule SE (Form 1040) rules, IRS Form 1040-ES Safe Harbor thresholds, and Social Security Administration (SSA) annual wage-base limits. Results are federal tax and compensation planning estimates—actual liability depends on deductions, filing specifics, and state or local taxes, and does not constitute personalized CPA, Enrolled Agent, or legal advice.',
    showFinancialDisclaimerLink: true,
    relatedHeading: 'Related US Tax & Freelance Calculators',
    privacyNote:
      'computes every tax and billing formula locally in your browser. Your 1099 income, business expenses, and rate targets are never uploaded or stored on a server.',
  },
  ecommerce: {
    title: 'US Marketplace & Merchant Fee Methodology',
    body: 'Fee and profit calculations execute locally in your browser based on published US seller and payment processor schedules (Amazon Seller Central, TikTok Shop, Shopify, Etsy, Stripe, and PayPal). Actual payouts vary by product subcategory, dimensional weight, custom merchant contracts, and state tax nexus—always confirm final settlement rates in your official seller dashboard.',
    showFinancialDisclaimerLink: true,
    relatedHeading: 'Related E-commerce & Profit Calculators',
    privacyNote:
      'computes every fee and margin formula locally in your browser. Your SKU prices, supplier COGS, and payout figures are never uploaded or stored on a server.',
  },
  marketing: {
    title: 'Paid Media & Unit-Economics Methodology',
    body: 'Campaign and cohort metrics execute locally in your browser using contribution-margin accounting and standard media-buying attribution formulas (ROAS, CPA, CPM, CPC, and gross-margin-adjusted LTV:CAC). Outputs are planning models—reconcile platform attribution windows, refunds, and agency retainers against your store accounting.',
    showFinancialDisclaimerLink: true,
    relatedHeading: 'Related Marketing & E-commerce Calculators',
    privacyNote:
      'computes every funnel and ROI formula locally in your browser. Your ad budgets, conversion rates, and subscriber figures are never uploaded or stored on a server.',
  },
  seo: {
    title: 'Technical SEO & Search Standards Notice',
    body: 'All previews, Arial SERP pixel-width measurements, URL encodings, and generated markup execute locally in your browser following Google Search Central guidelines, Schema.org / Open Graph specifications, and technical SEO best practices. Live Google snippet rendering, pixel truncation cutoffs, and rich-result display vary by device, query intent, and search engine updates.',
    showFinancialDisclaimerLink: false,
    relatedHeading: 'Related Technical SEO & URL Tools',
    privacyNote:
      'generates every preview and code snippet locally in your browser. Your URLs, meta tags, structured data, and crawl directives are never uploaded or stored on a server.',
  },
};

const TOOL_SOURCES: Record<
  string,
  {
    kind: MethodologyKind;
    sources: OfficialSourceLink[];
  }
> = {
  '1099-self-employment-tax-calculator': {
    kind: 'tax',
    sources: [
      {
        label: 'IRS Self-Employment Tax (Schedule SE)',
        url: 'https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes',
      },
      {
        label: 'SSA Contribution & Benefit Base',
        url: 'https://www.ssa.gov/oact/cola/cbb.html',
      },
    ],
  },
  'quarterly-estimated-tax-calculator': {
    kind: 'tax',
    sources: [
      {
        label: 'IRS Estimated Taxes (Form 1040-ES)',
        url: 'https://www.irs.gov/businesses/small-businesses-self-employed/estimated-taxes',
      },
      {
        label: 'IRS Publication 505 (Safe Harbor Rules)',
        url: 'https://www.irs.gov/publications/p505',
      },
    ],
  },
  'freelance-hourly-rate-calculator': {
    kind: 'tax',
    sources: [
      {
        label: 'IRS Self-Employed Individuals Tax Center',
        url: 'https://www.irs.gov/businesses/small-businesses-self-employed/self-employed-individuals-tax-center',
      },
      {
        label: 'BLS Employer Compensation Costs',
        url: 'https://www.bls.gov/ecec/',
      },
    ],
  },
  'stripe-paypal-fee-calculator': {
    kind: 'ecommerce',
    sources: [
      {
        label: 'Stripe US Pricing & Fee Schedule',
        url: 'https://stripe.com/pricing',
      },
      {
        label: 'PayPal US Merchant Fees',
        url: 'https://www.paypal.com/us/webapps/mpp/merchant-fees',
      },
    ],
  },
  'tiktok-shop-profit-calculator': {
    kind: 'ecommerce',
    sources: [
      {
        label: 'TikTok Shop Academy (US Seller Center)',
        url: 'https://seller-us.tiktok.com/university/',
      },
    ],
  },
  'shopify-fee-calculator': {
    kind: 'ecommerce',
    sources: [
      {
        label: 'Shopify US Plans & Payments Pricing',
        url: 'https://www.shopify.com/pricing',
      },
    ],
  },
  'amazon-fba-profit-calculator': {
    kind: 'ecommerce',
    sources: [
      {
        label: 'Amazon US Selling & FBA Fee Schedule',
        url: 'https://sell.amazon.com/pricing',
      },
    ],
  },
  'etsy-seller-fee-calculator': {
    kind: 'ecommerce',
    sources: [
      {
        label: 'Etsy US Seller Fees & Payments Policy',
        url: 'https://www.etsy.com/legal/fees/',
      },
    ],
  },
  'dropshipping-profit-calculator': {
    kind: 'ecommerce',
    sources: [
      {
        label: 'Shopify US Pricing',
        url: 'https://www.shopify.com/pricing',
      },
      {
        label: 'Stripe US Pricing',
        url: 'https://stripe.com/pricing',
      },
    ],
  },
  'roas-break-even-calculator': {
    kind: 'marketing',
    sources: [
      {
        label: 'Google Ads Help: Target ROAS Bidding',
        url: 'https://support.google.com/google-ads/answer/6268637',
      },
    ],
  },
  'ltv-cac-ratio-calculator': {
    kind: 'marketing',
    sources: [
      {
        label: 'US SBA: Calculate Business Costs',
        url: 'https://www.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs',
      },
    ],
  },
  'cpm-cpc-funnel-calculator': {
    kind: 'marketing',
    sources: [
      {
        label: 'Google Ads Help: Bidding & Cost Metrics',
        url: 'https://support.google.com/google-ads/answer/2472725',
      },
    ],
  },
  'email-marketing-roi-calculator': {
    kind: 'marketing',
    sources: [
      {
        label: 'FTC CAN-SPAM Act Business Guide',
        url: 'https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business',
      },
    ],
  },
  'utm-builder-generator': {
    kind: 'seo',
    sources: [
      {
        label: 'Google Analytics 4: Campaign URL Builders',
        url: 'https://support.google.com/analytics/answer/10917952',
      },
    ],
  },
  'google-serp-preview-tool': {
    kind: 'seo',
    sources: [
      {
        label: 'Google Search Central: Title Links & Snippets',
        url: 'https://developers.google.com/search/docs/appearance/title-link',
      },
    ],
  },
  'schema-markup-generator': {
    kind: 'seo',
    sources: [
      {
        label: 'Google Search Central: Structured Data Gallery',
        url: 'https://developers.google.com/search/docs/appearance/structured-data/search-gallery',
      },
      {
        label: 'Schema.org Documentation',
        url: 'https://schema.org/docs/schemas.html',
      },
    ],
  },
  'robots-txt-generator': {
    kind: 'seo',
    sources: [
      {
        label: 'Google Search Central: Robots.txt Specification',
        url: 'https://developers.google.com/search/docs/crawling-indexing/robots/intro',
      },
      {
        label: 'Google Meta Robots Tag Specification',
        url: 'https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag',
      },
    ],
  },
  'meta-tag-og-generator': {
    kind: 'seo',
    sources: [
      {
        label: 'Open Graph Protocol Specification',
        url: 'https://ogp.me/',
      },
      {
        label: 'Google Search Central: Special Meta Tags',
        url: 'https://developers.google.com/search/docs/crawling-indexing/special-tags',
      },
    ],
  },
};

function mapCategoryToKind(category: CategoryId): MethodologyKind {
  switch (category) {
    case 'freelance-tax':
      return 'tax';
    case 'ecommerce':
      return 'ecommerce';
    case 'marketing-ads':
      return 'marketing';
    case 'seo-tools':
      return 'seo';
  }
}

export function getToolVerificationMeta(tool: ToolDefinition): ToolVerificationMeta {
  const entry = TOOL_SOURCES[tool.slug];
  const kind = entry?.kind ?? mapCategoryToKind(tool.primaryCategory);
  const copy = METHODOLOGY_COPY[kind];

  const fallbackSources: OfficialSourceLink[] =
    kind === 'seo'
      ? [
          {
            label: 'Google Search Central Documentation',
            url: 'https://developers.google.com/search/docs',
          },
        ]
      : kind === 'tax'
        ? [
            {
              label: 'IRS Small Business & Self-Employed Tax Center',
              url: 'https://www.irs.gov/businesses/small-businesses-self-employed',
            },
          ]
        : [
            {
              label: 'US Small Business Administration (SBA)',
              url: 'https://www.sba.gov/business-guide',
            },
          ];

  return {
    lastVerified: LAST_VERIFIED,
    kind,
    methodologyTitle: copy.title,
    methodologyBody: copy.body,
    showFinancialDisclaimerLink: copy.showFinancialDisclaimerLink,
    relatedHeading:
      tool.slug === 'stripe-paypal-fee-calculator'
        ? 'Related Freelance Invoicing & E-commerce Calculators'
        : copy.relatedHeading,
    privacyNote: copy.privacyNote,
    sources: entry?.sources ?? fallbackSources,
  };
}
