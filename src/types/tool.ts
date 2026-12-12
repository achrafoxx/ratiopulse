export type CategoryId = 'ecommerce' | 'marketing-ads' | 'freelance-tax' | 'seo-tools';

export interface SiteConfig {
  brandName: string;
  tagline: string;
  description: string;
  domain: string;
  url: string;
  contactEmail: string;
  locale: string;
  currency: string;
  lastUpdated: string;
  adsEnabled: boolean;
  adsense: {
    enabled: boolean;
    clientId: string;
    showPlaceholders: boolean;
    slots: {
      header: string;
      sidebar: string;
      belowCalculator: string;
    };
  };
  legal: {
    jurisdiction: string;
    effectiveDate: string;
  };
}

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
}

export interface FeePreset {
  id: string;
  label: string;
  ratePercent: number;
  fixedFee?: number;
  thirdPartyFeePercent?: number;
  monthlyFee?: number;
  feeCap?: number;
  note?: string;
}

export type GuideBlock =
  | {
      type: 'paragraph';
      text: string;
    }
  | {
      type: 'subheading';
      text: string;
    }
  | {
      type: 'list';
      ordered?: boolean;
      items: string[];
    }
  | {
      type: 'table';
      headers: string[];
      rows: string[][];
      caption?: string;
    }
  | {
      type: 'callout';
      title: string;
      text: string;
    }
  | {
      type: 'formula';
      label: string;
      expression: string;
    };

export interface GuideSection {
  id: string;
  heading: string;
  blocks: GuideBlock[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: string;
  name: string;
  shortName: string;
  icon:
    | 'tiktok'
    | 'shopify'
    | 'stripe-paypal'
    | 'serp'
    | 'schema'
    | 'roas'
    | 'tax'
    | 'amazon'
    | 'etsy'
    | 'freelance-rate'
    | 'ltv-cac'
    | 'robots'
    | 'cpm-funnel'
    | 'dropshipping'
    | 'meta-og'
    | 'utm'
    | 'quarterly-tax'
    | 'email-roi'
    | 'calculator';
  primaryCategory: CategoryId;
  categories: CategoryId[];
  seoTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  cardSummary: string;
  highlights: string[];
  keywords: string[];
  updatedLabel: string;
  presets: Record<string, FeePreset[]>;
  defaults: Record<string, number | string | boolean>;
  guide: GuideSection[];
  faqs: FaqItem[];
  relatedSlugs: string[];
}

export interface BreakdownSegment {
  label: string;
  amount: number;
  percent: number;
  colorClass: string;
}
