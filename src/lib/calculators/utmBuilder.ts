export type UtmPresetId = 'meta' | 'google' | 'tiktok' | 'newsletter' | 'influencer' | 'custom';

export interface UtmInput {
  presetId: UtmPresetId;
  baseUrl: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
  utmId: string;
  enforceCleanFormat: boolean;
}

export interface UtmResult {
  finalUrl: string;
  ga4ChannelGroup: string;
  appliedParams: Array<{ key: string; value: string }>;
  errors: string[];
  warnings: string[];
  isValid: boolean;
}

export const UTM_PRESETS: Record<
  UtmPresetId,
  { label: string; source: string; medium: string; campaign: string; content: string; note: string }
> = {
  meta: {
    label: 'Meta Ads (Facebook / Instagram)',
    source: 'facebook',
    medium: 'paid_social',
    campaign: 'q4_retargeting_offer',
    content: 'ugc_video_hook_1',
    note: 'Maps cleanly to GA4 "Paid Social" channel grouping.',
  },
  google: {
    label: 'Google Ads (Paid Search)',
    source: 'google',
    medium: 'cpc',
    campaign: 'us_brand_search',
    content: 'responsive_ad_a',
    note: 'Maps cleanly to GA4 "Paid Search" channel grouping.',
  },
  tiktok: {
    label: 'TikTok Ads / Spark Ads',
    source: 'tiktok',
    medium: 'paid_social',
    campaign: 'spark_ads_launch',
    content: 'creator_hook_b',
    note: 'Clean lowercase convention for TikTok Shop & DTC landing pages.',
  },
  newsletter: {
    label: 'Email Newsletter / Klaviyo Flow',
    source: 'klaviyo',
    medium: 'email',
    campaign: 'weekly_promo_blast',
    content: 'header_cta_button',
    note: 'Maps cleanly to GA4 "Email" default channel grouping.',
  },
  influencer: {
    label: 'Influencer / Creator Bio Link',
    source: 'instagram',
    medium: 'influencer',
    campaign: 'creator_partner_nov',
    content: 'alex_story_link',
    note: 'Isolates creator-driven revenue inside GA4 acquisition reports.',
  },
  custom: {
    label: 'Custom Campaign Parameters',
    source: '',
    medium: '',
    campaign: '',
    content: '',
    note: 'Define your own source, medium, and campaign naming taxonomy.',
  },
};

function sanitizeParam(value: string, enforceClean: boolean): string {
  const trimmed = value.trim();
  if (!enforceClean) return trimmed;
  return trimmed
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_\-.+]/g, '');
}

function inferGa4Channel(source: string, medium: string): string {
  const s = source.toLowerCase();
  const m = medium.toLowerCase();
  if (!m && !s) return 'Unassigned';
  if (m === 'email' || m === 'e-mail' || s === 'email') return 'Email';
  if (m.includes('paid_social') || m === 'paidsocial' || ((m === 'cpc' || m === 'paid') && ['facebook', 'instagram', 'tiktok', 'linkedin', 'pinterest', 'snapchat'].some((n) => s.includes(n)))) {
    return 'Paid Social';
  }
  if (m === 'cpc' || m === 'ppc' || m === 'paidsearch' || m === 'paid_search') return 'Paid Search';
  if (m === 'display' || m === 'banner' || m === 'cpm') return 'Display';
  if (m === 'affiliate') return 'Affiliates';
  if (m === 'social' || m === 'organic_social' || m === 'influencer') return 'Organic Social / Creator';
  if (m === 'referral') return 'Referral';
  return 'Other / Custom Campaign';
}

export function buildUtmUrl(input: UtmInput): UtmResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const rawBase = input.baseUrl.trim();
  if (!rawBase) {
    errors.push('Destination URL is required.');
  }

  let parsedUrl: URL | null = null;
  if (rawBase) {
    const withProtocol = /^https?:\/\//i.test(rawBase) ? rawBase : `https://${rawBase}`;
    try {
      parsedUrl = new URL(withProtocol);
      if (!parsedUrl.hostname.includes('.')) {
        errors.push('Enter a valid domain name (for example, https://example.com/offer).');
      }
    } catch {
      errors.push('Destination URL is not valid. Check for illegal spaces or characters.');
    }
  }

  const clean = input.enforceCleanFormat;
  const source = sanitizeParam(input.utmSource, clean);
  const medium = sanitizeParam(input.utmMedium, clean);
  const campaign = sanitizeParam(input.utmCampaign, clean);
  const term = sanitizeParam(input.utmTerm, clean);
  const content = sanitizeParam(input.utmContent, clean);
  const id = sanitizeParam(input.utmId, clean);

  if (!source) errors.push('utm_source is required (e.g., facebook, google, klaviyo).');
  if (!medium) errors.push('utm_medium is required (e.g., paid_social, cpc, email).');
  if (!campaign) errors.push('utm_campaign is required (e.g., spring_sale_2026).');

  if (!clean && (/[A-Z]/.test(source + medium + campaign) || /\s/.test(source + medium + campaign))) {
    warnings.push(
      'GA4 is case-sensitive: "Facebook" and "facebook" split into separate rows. Enable Clean Format to normalize automatically.'
    );
  }

  const appliedParams: Array<{ key: string; value: string }> = [];
  if (source) appliedParams.push({ key: 'utm_source', value: source });
  if (medium) appliedParams.push({ key: 'utm_medium', value: medium });
  if (campaign) appliedParams.push({ key: 'utm_campaign', value: campaign });
  if (id) appliedParams.push({ key: 'utm_id', value: id });
  if (term) appliedParams.push({ key: 'utm_term', value: term });
  if (content) appliedParams.push({ key: 'utm_content', value: content });

  let finalUrl = '';
  if (parsedUrl) {
    const out = new URL(parsedUrl.toString());
    for (const p of appliedParams) {
      out.searchParams.set(p.key, p.value);
    }
    finalUrl = out.toString();
  }

  return {
    finalUrl,
    ga4ChannelGroup: inferGa4Channel(source, medium),
    appliedParams,
    errors,
    warnings,
    isValid: errors.length === 0 && Boolean(finalUrl),
  };
}

export function formatUtmSummary(result: UtmResult, brandName: string): string {
  return [
    `UTM Campaign Tracking URL (${brandName})`,
    `----------------------------------------`,
    `Final URL: ${result.finalUrl}`,
    `Expected GA4 Channel: ${result.ga4ChannelGroup}`,
    ...result.appliedParams.map((p) => `  ${p.key}=${p.value}`),
  ].join('\n');
}
