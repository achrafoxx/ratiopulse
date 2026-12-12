import { clampNonNegative, formatPercent, formatUSD } from '../format.ts';
import type { BreakdownSegment } from '../../types/tool.ts';

export interface ShopifyInput {
  sellingPrice: number;
  shippingCharged: number;
  taxCollected: number;
  cogs: number;
  fulfillmentCost: number;
  adSpendPerOrder: number;
  processingRatePercent: number;
  processingFixedFee: number;
  thirdPartyFeePercent: number;
  useShopifyPayments: boolean;
  monthlyPlanFee: number;
  monthlyOrders: number;
  planLabel: string;
}

export interface PlanRecommendation {
  bestPlanName: string;
  currentMonthlyPlatformAndProcessing: number;
  bestMonthlyPlatformAndProcessing: number;
  monthlySavings: number;
}

export interface ShopifyResult {
  grossOrderRevenue: number;
  totalCapturedAtCheckout: number;
  processingFee: number;
  thirdPartyFee: number;
  totalShopifyFees: number;
  effectiveFeeRate: number;
  totalDirectCosts: number;
  totalCosts: number;
  netProfit: number;
  netMargin: number;
  grossMargin: number;
  markup: number;
  breakEvenPrice: number;
  monthlyRevenue: number;
  monthlyFees: number;
  monthlyNetProfitBeforePlan: number;
  monthlyNetProfitAfterPlan: number;
  planRecommendation: PlanRecommendation;
  costBreakdown: BreakdownSegment[];
}

const STANDARD_SHOPIFY_PLANS = [
  { name: 'Basic', monthlyFee: 39, ratePercent: 2.9, fixedFee: 0.3 },
  { name: 'Grow', monthlyFee: 105, ratePercent: 2.7, fixedFee: 0.3 },
  { name: 'Advanced', monthlyFee: 399, ratePercent: 2.5, fixedFee: 0.3 },
];

export function calculateShopify(raw: ShopifyInput): ShopifyResult {
  const sellingPrice = clampNonNegative(raw.sellingPrice);
  const shippingCharged = clampNonNegative(raw.shippingCharged);
  const taxCollected = clampNonNegative(raw.taxCollected);
  const cogs = clampNonNegative(raw.cogs);
  const fulfillmentCost = clampNonNegative(raw.fulfillmentCost);
  const adSpendPerOrder = clampNonNegative(raw.adSpendPerOrder);
  const processingRatePercent = Math.min(99, clampNonNegative(raw.processingRatePercent));
  const processingFixedFee = clampNonNegative(raw.processingFixedFee);
  const thirdPartyFeePercent = Math.min(99, clampNonNegative(raw.thirdPartyFeePercent));
  const monthlyPlanFee = clampNonNegative(raw.monthlyPlanFee);
  const monthlyOrders = Math.max(0, Math.round(clampNonNegative(raw.monthlyOrders)));

  const grossOrderRevenue = sellingPrice + shippingCharged;
  const totalCapturedAtCheckout = grossOrderRevenue + taxCollected;

  const r = processingRatePercent / 100;
  const t = raw.useShopifyPayments ? 0 : thirdPartyFeePercent / 100;

  const processingFee = totalCapturedAtCheckout > 0 ? totalCapturedAtCheckout * r + processingFixedFee : 0;
  const thirdPartyFee = totalCapturedAtCheckout > 0 ? totalCapturedAtCheckout * t : 0;
  const totalShopifyFees = processingFee + thirdPartyFee;

  const effectiveFeeRate = grossOrderRevenue > 0 ? (totalShopifyFees / grossOrderRevenue) * 100 : 0;

  const totalDirectCosts = cogs + fulfillmentCost;
  const totalCosts = totalDirectCosts + totalShopifyFees + adSpendPerOrder;
  const netProfit = grossOrderRevenue - totalCosts;

  const netMargin = grossOrderRevenue > 0 ? (netProfit / grossOrderRevenue) * 100 : 0;
  const grossMargin = grossOrderRevenue > 0 ? ((grossOrderRevenue - totalDirectCosts) / grossOrderRevenue) * 100 : 0;
  const markup = cogs > 0 ? ((sellingPrice - cogs) / cogs) * 100 : 0;

  const combinedRate = r + t;
  const denom = 1 - combinedRate;
  let breakEvenPrice = 0;
  if (denom > 0.001) {
    breakEvenPrice = Math.max(
      0,
      (totalDirectCosts + adSpendPerOrder + processingFixedFee + taxCollected * combinedRate - shippingCharged * denom) / denom
    );
  }

  const monthlyRevenue = grossOrderRevenue * monthlyOrders;
  const monthlyFees = totalShopifyFees * monthlyOrders;
  const monthlyNetProfitBeforePlan = netProfit * monthlyOrders;
  const monthlyNetProfitAfterPlan = monthlyNetProfitBeforePlan - monthlyPlanFee;

  const monthlyCapturedVolume = totalCapturedAtCheckout * monthlyOrders;
  const currentMonthlyPlatformAndProcessing = monthlyPlanFee + monthlyFees;

  let bestPlan = STANDARD_SHOPIFY_PLANS[0];
  let bestCost = Number.POSITIVE_INFINITY;
  for (const plan of STANDARD_SHOPIFY_PLANS) {
    const planCost =
      plan.monthlyFee +
      monthlyOrders * (totalCapturedAtCheckout > 0 ? totalCapturedAtCheckout * (plan.ratePercent / 100) + plan.fixedFee : 0);
    if (planCost < bestCost) {
      bestCost = planCost;
      bestPlan = plan;
    }
  }

  const monthlySavings = Math.max(0, currentMonthlyPlatformAndProcessing - bestCost);

  const denomForBar = Math.max(grossOrderRevenue, totalCosts, 0.01);
  const costBreakdown: BreakdownSegment[] = [
    {
      label: 'Net Profit',
      amount: Math.max(0, netProfit),
      percent: Math.max(0, (netProfit / denomForBar) * 100),
      colorClass: 'bg-emerald-500',
    },
    {
      label: 'COGS & Fulfillment',
      amount: totalDirectCosts,
      percent: (totalDirectCosts / denomForBar) * 100,
      colorClass: 'bg-slate-700',
    },
    {
      label: 'Shopify Fees',
      amount: totalShopifyFees,
      percent: (totalShopifyFees / denomForBar) * 100,
      colorClass: 'bg-sky-500',
    },
    {
      label: 'Ad Spend (CAC)',
      amount: adSpendPerOrder,
      percent: (adSpendPerOrder / denomForBar) * 100,
      colorClass: 'bg-amber-500',
    },
  ];

  // Keep variable referenced cleanly for clarity
  void monthlyCapturedVolume;

  return {
    grossOrderRevenue,
    totalCapturedAtCheckout,
    processingFee,
    thirdPartyFee,
    totalShopifyFees,
    effectiveFeeRate,
    totalDirectCosts,
    totalCosts,
    netProfit,
    netMargin,
    grossMargin,
    markup,
    breakEvenPrice,
    monthlyRevenue,
    monthlyFees,
    monthlyNetProfitBeforePlan,
    monthlyNetProfitAfterPlan,
    planRecommendation: {
      bestPlanName: bestPlan.name,
      currentMonthlyPlatformAndProcessing,
      bestMonthlyPlatformAndProcessing: bestCost,
      monthlySavings,
    },
    costBreakdown,
  };
}

export function formatShopifySummary(input: ShopifyInput, result: ShopifyResult, brandName: string): string {
  return [
    `Shopify Profit & Fee Summary (${brandName})`,
    `----------------------------------------`,
    `Plan: ${input.planLabel} (${formatUSD(input.monthlyPlanFee)}/mo)`,
    `Gateway: ${input.useShopifyPayments ? 'Shopify Payments' : `3rd-Party (+${input.thirdPartyFeePercent}%)`}`,
    `Order Revenue (ex-tax): ${formatUSD(result.grossOrderRevenue)}`,
    `Total Captured (incl. tax): ${formatUSD(result.totalCapturedAtCheckout)}`,
    ``,
    `Card Processing Fee: -${formatUSD(result.processingFee)}`,
    ...(result.thirdPartyFee > 0 ? [`3rd-Party Transaction Fee: -${formatUSD(result.thirdPartyFee)}`] : []),
    `Product COGS + Fulfillment: -${formatUSD(result.totalDirectCosts)}`,
    `Ad Spend per Order: -${formatUSD(input.adSpendPerOrder)}`,
    `----------------------------------------`,
    `Net Profit per Order: ${formatUSD(result.netProfit)}`,
    `Net Profit Margin: ${formatPercent(result.netMargin)}`,
    `Effective Shopify Fee Rate: ${formatPercent(result.effectiveFeeRate)}`,
    `Break-Even Product Price: ${formatUSD(result.breakEvenPrice)}`,
    `Monthly Net Profit (${input.monthlyOrders} orders, after plan): ${formatUSD(result.monthlyNetProfitAfterPlan)}`,
  ].join('\n');
}
