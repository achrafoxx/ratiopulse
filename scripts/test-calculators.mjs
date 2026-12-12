import assert from 'node:assert/strict';
import { calculateTikTokShop } from '../src/lib/calculators/tiktokShop.ts';
import { calculateShopify } from '../src/lib/calculators/shopify.ts';
import { calculateStripePayPal } from '../src/lib/calculators/stripePayPal.ts';
import { calculateSerpPreview, measureArialPixels } from '../src/lib/calculators/serpPreview.ts';
import { buildSchemaOutput } from '../src/lib/calculators/schemaGenerator.ts';
import { calculateRoas } from '../src/lib/calculators/roas.ts';
import { calculateSelfEmploymentTax } from '../src/lib/calculators/selfEmploymentTax.ts';
import { calculateAmazonFba } from '../src/lib/calculators/amazonFba.ts';
import { calculateEtsy } from '../src/lib/calculators/etsy.ts';
import { calculateFreelanceRate } from '../src/lib/calculators/freelanceRate.ts';
import { calculateLtvCac } from '../src/lib/calculators/ltvCac.ts';
import { buildRobotsOutput } from '../src/lib/calculators/robotsGenerator.ts';
import { calculateCpmFunnel } from '../src/lib/calculators/cpmFunnel.ts';
import { calculateDropshipping } from '../src/lib/calculators/dropshipping.ts';
import { buildMetaOgOutput } from '../src/lib/calculators/metaOgGenerator.ts';
import { buildUtmUrl } from '../src/lib/calculators/utmBuilder.ts';
import { calculateQuarterlyTax } from '../src/lib/calculators/quarterlyTax.ts';
import { calculateEmailRoi } from '../src/lib/calculators/emailRoi.ts';

function approx(actual, expected, tolerance = 0.02, label = '') {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected ~${expected}, got ${actual}`
  );
}

// 1. TikTok Shop tests
{
  const res = calculateTikTokShop({
    sellingPrice: 39.99,
    customerShippingCharged: 0,
    sellerDiscount: 0,
    cogs: 9.5,
    sellerShippingCost: 4.85,
    referralFeePercent: 6,
    affiliatePercent: 15,
    adSpendPerOrder: 3.5,
    otherCostsPerOrder: 0.75,
  });
  approx(res.grossOrderCollected, 39.99, 0.01, 'TT grossOrderCollected');
  approx(res.referralFee, 2.3994, 0.01, 'TT referralFee');
  approx(res.affiliateFee, 5.9985, 0.01, 'TT affiliateFee');
  approx(res.netProfit, 12.9921, 0.02, 'TT netProfit');
}

// 2. Shopify tests
{
  const res = calculateShopify({
    sellingPrice: 65,
    shippingCharged: 5.99,
    taxCollected: 4.97,
    cogs: 18,
    fulfillmentCost: 6.5,
    adSpendPerOrder: 14,
    processingRatePercent: 2.9,
    processingFixedFee: 0.3,
    thirdPartyFeePercent: 2.0,
    useShopifyPayments: true,
    monthlyPlanFee: 39,
    monthlyOrders: 220,
    planLabel: 'Basic',
  });
  approx(res.grossOrderRevenue, 70.99, 0.01, 'Shopify grossOrderRevenue');
  approx(res.processingFee, 2.50284, 0.01, 'Shopify processingFee');
  approx(res.netProfit, 29.98716, 0.02, 'Shopify netProfit');
}

// 3. Stripe & PayPal tests
{
  const rev = calculateStripePayPal({
    mode: 'reverse',
    amount: 1000,
    transactionCount: 2,
    stripeRatePercent: 2.9,
    stripeFixedFee: 0.3,
    stripeFeeCap: 0,
    stripeLabel: 'Domestic',
    paypalRatePercent: 3.49,
    paypalFixedFee: 0.49,
    paypalFeeCap: 0,
    paypalLabel: 'Checkout',
  });
  approx(rev.stripe.grossPerTx, 1030.18, 0.02, 'Stripe reverse $1000 gross');
  approx(rev.stripe.grossPerTx - rev.stripe.feePerTx, 1000, 0.01, 'Stripe reverse net accuracy');

  const achRev = calculateStripePayPal({
    mode: 'reverse',
    amount: 2500,
    transactionCount: 1,
    stripeRatePercent: 0.8,
    stripeFixedFee: 0,
    stripeFeeCap: 5,
    stripeLabel: 'ACH',
    paypalRatePercent: 3.49,
    paypalFixedFee: 0.49,
    paypalFeeCap: 0,
    paypalLabel: 'Checkout',
  });
  assert.equal(achRev.stripe.capApplied, true);
  approx(achRev.stripe.grossPerTx, 2505, 0.001, 'Stripe ACH rev gross');
}

// 4. Google SERP Preview tests
{
  assert.ok(
    measureArialPixels('WWWWWWWWWW', 20) > measureArialPixels('iiiiiiiiii', 20) * 3,
    'Wide glyphs must measure significantly wider than narrow glyphs'
  );

  const serp = calculateSerpPreview({
    title: 'Short Optimal SEO Title | Brand',
    description:
      'Calculate US small business fees and profit margins accurately in seconds with zero signups or tracking.',
    url: 'https://example.com/tools/roas-calculator',
    siteName: 'ToolPulse',
    boldKeywords: 'profit margins, small business',
    showDate: false,
    dateText: 'Nov 24, 2026',
  });
  assert.equal(serp.desktopTitle.status, 'optimal');
  assert.equal(serp.breadcrumbUrl, 'https://example.com › tools › roas-calculator');
  assert.equal(serp.keywordsList.length, 2);

  const longTitle = 'W'.repeat(60);
  const longDesc = 'Long meta description '.repeat(12);
  const truncated = calculateSerpPreview({
    title: longTitle,
    description: longDesc,
    url: 'https://example.com',
    siteName: 'ToolPulse',
    boldKeywords: '',
    showDate: true,
    dateText: 'Nov 24, 2026',
  });
  assert.equal(truncated.desktopTitle.status, 'truncated');
  assert.ok(truncated.desktopTitle.truncatedText.endsWith(' ...'));
  assert.equal(truncated.desktopDescription.status, 'truncated');
}

// 5. JSON-LD Schema Generator tests
{
  const basePayload = {
    faqs: [{ question: 'Q1?', answer: 'A1.' }],
    product: {
      name: 'Widget',
      description: 'Desc',
      brand: 'Brand',
      sku: 'SKU-1',
      imageUrl: 'https://example.com/a.jpg',
      productUrl: 'https://example.com/p',
      price: '29.99',
      currency: 'USD',
      availability: 'InStock',
      ratingValue: '4.9',
      reviewCount: '50',
    },
    article: {
      headline: 'How to Save on Fees',
      description: 'Summary',
      url: 'https://example.com/post',
      imageUrl: 'https://example.com/img.jpg',
      authorName: 'Alex',
      authorType: 'Person',
      publisherName: 'ToolPulse',
      publisherLogoUrl: '',
      datePublished: '2026-11-24',
      dateModified: '2026-11-24',
    },
    localBusiness: {
      name: 'Acme Tax',
      businessType: 'AccountingService',
      url: 'https://example.com',
      telephone: '+1-512-555-0100',
      priceRange: '$$',
      streetAddress: '100 Main St',
      addressLocality: 'Austin',
      addressRegion: 'TX',
      postalCode: '78701',
      addressCountry: 'US',
      openingHours: 'Mo-Fr 09:00-17:00',
    },
  };

  for (const type of ['FAQPage', 'Product', 'Article', 'LocalBusiness']) {
    const out = buildSchemaOutput({ ...basePayload, type });
    assert.equal(out.isValid, true, `${type} should be valid`);
    const parsed = JSON.parse(out.jsonLd);
    assert.equal(parsed['@type'], type === 'LocalBusiness' ? 'AccountingService' : type);
    assert.ok(out.scriptTag.startsWith('<script type="application/ld+json">'));
  }

  const invalidProduct = buildSchemaOutput({
    ...basePayload,
    type: 'Product',
    product: { ...basePayload.product, name: '', price: '-1' },
  });
  assert.equal(invalidProduct.isValid, false);
  assert.equal(invalidProduct.errors.length, 2);
}

// 6. ROAS & Break-Even ROAS tests
{
  const pctMode = calculateRoas({
    marginMode: 'percent',
    adSpend: 2500,
    adRevenue: 8250,
    cogsPercent: 28,
    shippingPercent: 9,
    paymentFeePercent: 3,
    averageOrderValue: 75,
    cogsDollar: 21,
    fulfillmentDollar: 6.75,
    paymentFeeDollar: 2.25,
    targetNetMarginPercent: 20,
  });
  approx(pctMode.actualRoas, 3.3, 0.01, 'ROAS actualRoas');
  approx(pctMode.breakEvenRoas, 1.6667, 0.01, 'ROAS breakEvenRoas');
  approx(pctMode.targetRoas, 2.5, 0.01, 'ROAS targetRoas');
  approx(pctMode.netAdProfit, 2450, 0.05, 'ROAS netAdProfit');

  // Unit mode with identical 40% variable cost should match percent mode
  const unitMode = calculateRoas({
    marginMode: 'unit',
    adSpend: 2500,
    adRevenue: 8250,
    cogsPercent: 0,
    shippingPercent: 0,
    paymentFeePercent: 0,
    averageOrderValue: 75,
    cogsDollar: 21,
    fulfillmentDollar: 6.75,
    paymentFeeDollar: 2.25,
    targetNetMarginPercent: 20,
  });
  approx(unitMode.breakEvenRoas, pctMode.breakEvenRoas, 0.01, 'ROAS unit parity');
  approx(unitMode.netAdProfit, pctMode.netAdProfit, 0.05, 'ROAS unit net profit parity');
}

// 7. 1099 Self-Employment Tax Estimator tests
{
  const se = calculateSelfEmploymentTax({
    taxYear: '2026',
    filingStatus: 'single',
    gross1099Income: 95000,
    businessExpenses: 12000,
    w2Wages: 0,
    incomeTaxRatePercent: 15,
  });
  approx(se.netBusinessProfit, 83000, 0.01, 'SE netBusinessProfit');
  approx(se.taxableSeEarnings, 76650.5, 0.01, 'SE taxableSeEarnings (92.35%)');
  approx(se.socialSecurityTax, 9504.662, 0.02, 'SE socialSecurityTax');
  approx(se.medicareTax, 2222.8645, 0.02, 'SE medicareTax');
  approx(se.totalSeTax, 11727.5265, 0.02, 'SE totalSeTax');
  approx(se.halfSeDeduction, 5863.763, 0.02, 'SE halfSeDeduction');
  approx(se.quarterlyTotalEstimated, se.totalEstimatedTax / 4, 0.01, 'SE quarterly split');

  // High W-2 wages exceeding 2026 SS wage base ($184,500) -> $0 SS tax + triggers 0.9% Add'l Medicare
  const w2Offset = calculateSelfEmploymentTax({
    taxYear: '2026',
    filingStatus: 'single',
    gross1099Income: 50000,
    businessExpenses: 0,
    w2Wages: 190000,
    incomeTaxRatePercent: 22,
  });
  assert.equal(w2Offset.socialSecurityTax, 0, 'W-2 above cap leaves $0 SS tax');
  assert.ok(w2Offset.additionalMedicareTax > 0, 'Should trigger 0.9% Additional Medicare above $200k');
}

// 8. Amazon FBA & FBM Profit tests
{
  const fba = calculateAmazonFba({
    fulfillmentMode: 'fba',
    sellingPrice: 29.99,
    buyerShippingCharged: 0,
    referralFeePercent: 15,
    fbaFulfillmentFee: 4.15,
    monthlyStorageFee: 0.22,
    inboundPrepCost: 0.65,
    merchantShippingCost: 5.4,
    cogs: 7.25,
    ppcAdSpendPerUnit: 3.0,
    otherCostsPerUnit: 0.5,
  });
  approx(fba.referralFee, 4.4985, 0.01, 'Amazon FBA referralFee');
  approx(fba.netProfit, 9.7215, 0.02, 'Amazon FBA netProfit');
  approx(fba.breakEvenAcos, 42.41, 0.1, 'Amazon FBA breakEvenAcos');

  // Minimum $0.30 referral fee on $1.50 item (15% = $0.225 -> clamped to $0.30)
  const minRef = calculateAmazonFba({
    fulfillmentMode: 'fbm',
    sellingPrice: 1.5,
    buyerShippingCharged: 0,
    referralFeePercent: 15,
    fbaFulfillmentFee: 0,
    monthlyStorageFee: 0,
    inboundPrepCost: 0,
    merchantShippingCost: 0.5,
    cogs: 0.3,
    ppcAdSpendPerUnit: 0,
    otherCostsPerUnit: 0,
  });
  assert.equal(minRef.appliedMinimumReferralFee, true);
  approx(minRef.referralFee, 0.3, 0.001, 'Amazon $0.30 minimum referral fee');
}

// 9. Etsy Seller Fee & Profit tests
{
  const et = calculateEtsy({
    itemPrice: 42,
    shippingCharged: 4.99,
    sellerDiscount: 0,
    salesTaxCollected: 3.29,
    quantity: 1,
    listingFeePerUnit: 0.2,
    transactionFeePercent: 6.5,
    paymentProcessingPercent: 3.0,
    paymentProcessingFixed: 0.25,
    offsiteAdsPercent: 0,
    cogs: 12.5,
    sellerShippingCost: 4.65,
    etsyAdsSpendPerOrder: 1.5,
    packagingAndOtherCost: 0.85,
  });
  approx(et.grossOrderRevenue, 46.99, 0.01, 'Etsy grossOrderRevenue');
  approx(et.listingFee, 0.2, 0.001, 'Etsy listingFee');
  approx(et.transactionFee, 3.05435, 0.01, 'Etsy transactionFee');
  approx(et.paymentProcessingFee, 1.7584, 0.01, 'Etsy paymentProcessingFee');
  approx(et.totalEtsyFees, 5.01275, 0.02, 'Etsy totalEtsyFees');
  approx(et.netProfit, 22.477, 0.02, 'Etsy netProfit');

  // Offsite Ads $100 cap check on high-ticket $1000 item at 15%
  const etCap = calculateEtsy({
    itemPrice: 1000,
    shippingCharged: 0,
    sellerDiscount: 0,
    salesTaxCollected: 0,
    quantity: 1,
    listingFeePerUnit: 0.2,
    transactionFeePercent: 6.5,
    paymentProcessingPercent: 3.0,
    paymentProcessingFixed: 0.25,
    offsiteAdsPercent: 15,
    cogs: 300,
    sellerShippingCost: 20,
    etsyAdsSpendPerOrder: 0,
    packagingAndOtherCost: 0,
  });
  assert.equal(etCap.offsiteAdsCapped, true);
  approx(etCap.offsiteAdsFee, 100, 0.001, 'Etsy Offsite Ads $100 cap');
}

// 10. Freelance Hourly & Project Rate tests
{
  const fr = calculateFreelanceRate({
    targetAnnualTakeHome: 95000,
    annualBusinessExpenses: 8400,
    effectiveTaxRatePercent: 28,
    vacationWeeksPerYear: 4,
    holidaysAndSickDays: 10,
    workHoursPerWeek: 40,
    billableUtilizationPercent: 65,
    projectEstimatedHours: 35,
    projectBufferPercent: 15,
  });
  approx(fr.workingWeeksPerYear, 46, 0.01, 'Freelance workingWeeks');
  approx(fr.billableHoursPerWeek, 26, 0.01, 'Freelance billableHoursPerWeek');
  approx(fr.annualBillableHours, 1196, 0.1, 'Freelance annualBillableHours');
  approx(fr.minimumHourlyRate, 117.345, 0.05, 'Freelance minimumHourlyRate');
  approx(fr.recommendedProjectQuote, 4723.13, 0.5, 'Freelance recommendedProjectQuote');
}

// 11. LTV to CAC Ratio tests
{
  const ecom = calculateLtvCac({
    model: 'ecommerce',
    averageOrderValue: 78,
    purchasesPerYear: 2.4,
    retentionYears: 2.5,
    monthlyArpu: 89,
    monthlyChurnPercent: 4,
    grossMarginPercent: 62,
    marketingAndSalesSpend: 14000,
    newCustomersAcquired: 200,
  });
  approx(ecom.grossRevenueLtv, 468, 0.01, 'LTV ecom grossRevenueLtv');
  approx(ecom.netMarginLtv, 290.16, 0.02, 'LTV ecom netMarginLtv');
  approx(ecom.cac, 70, 0.01, 'LTV ecom CAC');
  approx(ecom.ltvToCacRatio, 4.145, 0.02, 'LTV ecom ratio');
  assert.equal(ecom.healthStatus, 'healthy');

  const saas = calculateLtvCac({
    model: 'saas',
    averageOrderValue: 0,
    purchasesPerYear: 0,
    retentionYears: 0,
    monthlyArpu: 100,
    monthlyChurnPercent: 4,
    grossMarginPercent: 80,
    marketingAndSalesSpend: 50000,
    newCustomersAcquired: 100,
  });
  approx(saas.customerLifespanMonths, 25, 0.01, 'SaaS lifespan 1/0.04 = 25 mos');
  approx(saas.netMarginLtv, 2000, 0.05, 'SaaS netMarginLtv');
  approx(saas.cac, 500, 0.01, 'SaaS CAC');
  approx(saas.ltvToCacRatio, 4.0, 0.01, 'SaaS 4:1 ratio');
  approx(saas.cacPaybackMonths, 6.25, 0.02, 'SaaS payback 500 / 80 = 6.25 mos');
}

// 12. Robots.txt & Meta Robots Generator tests
{
  const rb = buildRobotsOutput({
    presetId: 'nextjs',
    sitemapUrl: 'https://example.com/sitemap.xml',
    crawlDelay: '5',
    disallowPathsText: '/api/\n/admin/',
    allowPathsText: '/',
    blockAiBots: true,
    metaIndex: 'index',
    metaFollow: 'follow',
    metaNoArchive: false,
    metaNoSnippet: false,
    maxImagePreview: 'large',
  });
  assert.ok(rb.robotsTxt.includes('Disallow: /api/'));
  assert.ok(rb.robotsTxt.includes('Crawl-delay: 5'));
  assert.ok(rb.robotsTxt.includes('User-agent: GPTBot'));
  assert.ok(rb.robotsTxt.includes('Sitemap: https://example.com/sitemap.xml'));
  assert.equal(
    rb.metaRobotsTag,
    '<meta name="robots" content="index, follow, max-image-preview:large" />'
  );
}

// 13. CPM, CPC & Conversion Funnel tests
{
  const fn = calculateCpmFunnel({
    adBudget: 3000,
    cpm: 15,
    ctrPercent: 1.6,
    optInRatePercent: 18,
    closeRatePercent: 16,
    averageOrderValue: 85,
    cogsPerOrder: 28,
  });
  approx(fn.impressions, 200000, 0.1, 'Funnel impressions');
  approx(fn.clicks, 3200, 0.1, 'Funnel clicks');
  approx(fn.effectiveCpc, 0.9375, 0.01, 'Funnel effectiveCpc');
  approx(fn.leads, 576, 0.1, 'Funnel leads');
  approx(fn.sales, 92.16, 0.05, 'Funnel sales');
  approx(fn.effectiveCpa, 32.552, 0.02, 'Funnel effectiveCpa');
  approx(fn.breakEvenCpa, 57, 0.01, 'Funnel breakEvenCpa');
  approx(fn.grossRevenue, 7833.6, 0.1, 'Funnel grossRevenue');
  approx(fn.netProfit, 2253.12, 0.2, 'Funnel netProfit');
}

// 14. Dropshipping Profit & Break-Even CPA tests
{
  const ds = calculateDropshipping({
    sellingPrice: 49.99,
    shippingCharged: 0,
    supplierCogs: 11.5,
    supplierShippingCost: 5.25,
    gatewayRatePercent: 2.9,
    gatewayFixedFee: 0.3,
    adSpendCpa: 18,
    refundAllowancePercent: 4,
    monthlyOrders: 250,
    monthlyStoreOverhead: 149,
  });
  approx(ds.grossOrderRevenue, 49.99, 0.01, 'Dropshipping grossOrderRevenue');
  approx(ds.paymentGatewayFee, 1.74971, 0.01, 'Dropshipping paymentGatewayFee');
  approx(ds.refundReserve, 1.9996, 0.01, 'Dropshipping refundReserve');
  approx(ds.maxAllowableCpa, 29.49, 0.02, 'Dropshipping maxAllowableCpa');
  approx(ds.netProfitPerOrder, 11.49, 0.02, 'Dropshipping netProfitPerOrder');
  approx(ds.breakEvenRoas, 1.695, 0.02, 'Dropshipping breakEvenRoas');
  approx(ds.monthlyNetProfitAfterOverhead, 11.49069 * 250 - 149, 0.5, 'Dropshipping monthly net');
}

// 15. Meta Tag & Open Graph Generator tests
{
  const og = buildMetaOgOutput({
    title: 'ToolPulse "Fast" & Free Calculators',
    description: 'Calculate US e-commerce fees & freelance taxes instantly.',
    canonicalUrl: 'https://example.com/tools/shopify-fee-calculator',
    siteName: 'ToolPulse',
    ogType: 'website',
    ogImageUrl: 'https://example.com/og.png',
    ogImageAlt: 'Preview image',
    twitterCard: 'summary_large_image',
    twitterHandle: 'toolpulse',
    locale: 'en_US',
  });
  assert.equal(og.isValid, true);
  assert.equal(og.displayDomain, 'example.com');
  assert.ok(og.htmlSnippet.includes('<meta property="og:title" content="ToolPulse &quot;Fast&quot; &amp; Free Calculators" />'));
  assert.ok(og.htmlSnippet.includes('<meta name="twitter:site" content="@toolpulse" />'));
  assert.ok(og.htmlSnippet.includes('<meta name="twitter:card" content="summary_large_image" />'));
}

// 16. UTM Campaign URL Builder tests
{
  const utm = buildUtmUrl({
    presetId: 'meta',
    baseUrl: 'https://example.com/offer?ref=home#pricing',
    utmSource: 'Facebook',
    utmMedium: 'Paid Social',
    utmCampaign: 'Black Friday 2026',
    utmTerm: '',
    utmContent: 'Hook A',
    utmId: 'cmp_42',
    enforceCleanFormat: true,
  });
  assert.equal(utm.isValid, true);
  assert.equal(utm.ga4ChannelGroup, 'Paid Social');
  assert.ok(utm.finalUrl.includes('ref=home'));
  assert.ok(utm.finalUrl.includes('utm_source=facebook'));
  assert.ok(utm.finalUrl.includes('utm_medium=paid_social'));
  assert.ok(utm.finalUrl.includes('utm_campaign=black_friday_2026'));
  assert.ok(utm.finalUrl.endsWith('#pricing'));
}

// 17. Quarterly Estimated Tax & Safe Harbor tests
{
  // Standard 100% Safe Harbor (prior AGI <= $150k)
  const qt100 = calculateQuarterlyTax({
    taxYear: '2026',
    filingStatus: 'single',
    priorYearAgi: 115000,
    priorYearTotalTax: 18500,
    projectedCurrentYearTax: 26000,
    expectedW2Withholding: 0,
    estimatedPaidYtd: 0,
    remainingQuarters: 4,
  });
  assert.equal(qt100.priorYearMultiplierPercent, 100);
  assert.equal(qt100.winningSafeHarborRule, 'prior-year');
  approx(qt100.minimumSafeHarborAnnual, 18500, 0.01, 'QT 100% Safe Harbor annual');
  approx(qt100.quarterlySafeHarborPayment, 4625, 0.01, 'QT 100% quarterly');
  approx(qt100.projectedAprilBalanceIfSafeHarborOnly, 7500, 0.01, 'QT April balance');

  // High-earner 110% Safe Harbor (prior AGI > $150k)
  const qt110 = calculateQuarterlyTax({
    taxYear: '2026',
    filingStatus: 'single',
    priorYearAgi: 180000,
    priorYearTotalTax: 18500,
    projectedCurrentYearTax: 26000,
    expectedW2Withholding: 0,
    estimatedPaidYtd: 0,
    remainingQuarters: 4,
  });
  assert.equal(qt110.priorYearMultiplierPercent, 110);
  approx(qt110.priorYearSafeHarborAnnual, 20350, 0.01, 'QT 110% Safe Harbor annual');
  approx(qt110.quarterlySafeHarborPayment, 5087.5, 0.01, 'QT 110% quarterly');

  // Under-$1,000 IRS de minimis exemption
  const qtExempt = calculateQuarterlyTax({
    taxYear: '2026',
    filingStatus: 'single',
    priorYearAgi: 60000,
    priorYearTotalTax: 8000,
    projectedCurrentYearTax: 8500,
    expectedW2Withholding: 7800,
    estimatedPaidYtd: 0,
    remainingQuarters: 4,
  });
  assert.equal(qtExempt.underThousandExempt, true);
  assert.equal(qtExempt.quarterlySafeHarborPayment, 0);
}

// 18. Email Marketing ROI & Revenue Per Subscriber tests
{
  const em = calculateEmailRoi({
    listSize: 25000,
    campaignsPerMonth: 6,
    openRatePercent: 34,
    ctrPercent: 1.8,
    conversionRatePercent: 4.5,
    averageOrderValue: 82,
    grossMarginPercent: 60,
    monthlyEspCost: 450,
  });
  approx(em.totalEmailsSent, 150000, 0.1, 'Email totalEmailsSent');
  approx(em.estimatedClicks, 2700, 0.1, 'Email estimatedClicks');
  approx(em.estimatedOrders, 121.5, 0.1, 'Email estimatedOrders');
  approx(em.monthlyGrossRevenue, 9963, 0.1, 'Email monthlyGrossRevenue');
  approx(em.monthlyGrossProfit, 5977.8, 0.1, 'Email monthlyGrossProfit');
  approx(em.monthlyNetProfit, 5527.8, 0.1, 'Email monthlyNetProfit');
  approx(em.revenuePerSubscriber, 0.39852, 0.01, 'Email rev/subscriber');
  approx(em.roiPercent, 1228.4, 0.5, 'Email ROI %');
}

console.log('All 18 tool engine unit tests passed!');
