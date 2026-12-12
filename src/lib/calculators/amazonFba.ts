import { clampNonNegative, formatPercent, formatUSD } from '../format.ts';
import type { BreakdownSegment } from '../../types/tool.ts';

export type AmazonFulfillmentMode = 'fba' | 'fbm';

export interface AmazonFbaInput {
  fulfillmentMode: AmazonFulfillmentMode;
  sellingPrice: number;
  buyerShippingCharged: number;
  referralFeePercent: number;
  fbaFulfillmentFee: number;
  monthlyStorageFee: number;
  inboundPrepCost: number;
  merchantShippingCost: number;
  cogs: number;
  ppcAdSpendPerUnit: number;
  otherCostsPerUnit: number;
}

export interface AmazonFbaResult {
  grossRevenue: number;
  referralFee: number;
  appliedMinimumReferralFee: boolean;
  fulfillmentAndStorageFees: number;
  totalAmazonFees: number;
  totalDirectAndShippingCosts: number;
  totalCosts: number;
  netProfit: number;
  netMargin: number;
  roi: number;
  breakEvenPrice: number;
  breakEvenAcos: number;
  costBreakdown: BreakdownSegment[];
}

export const AMAZON_MIN_REFERRAL_FEE = 0.3;

export function calculateAmazonFba(raw: AmazonFbaInput): AmazonFbaResult {
  const sellingPrice = clampNonNegative(raw.sellingPrice);
  const buyerShippingCharged = clampNonNegative(raw.buyerShippingCharged);
  const referralFeePercent = Math.min(99, clampNonNegative(raw.referralFeePercent));
  const cogs = clampNonNegative(raw.cogs);
  const ppcAdSpendPerUnit = clampNonNegative(raw.ppcAdSpendPerUnit);
  const otherCostsPerUnit = clampNonNegative(raw.otherCostsPerUnit);

  const grossRevenue = sellingPrice + buyerShippingCharged;
  const r = referralFeePercent / 100;

  const pctReferral = grossRevenue * r;
  const appliedMinimumReferralFee = grossRevenue > 0 && pctReferral < AMAZON_MIN_REFERRAL_FEE;
  const referralFee = grossRevenue > 0 ? Math.max(AMAZON_MIN_REFERRAL_FEE, pctReferral) : 0;

  const isFba = raw.fulfillmentMode === 'fba';
  const fbaFulfillmentFee = isFba ? clampNonNegative(raw.fbaFulfillmentFee) : 0;
  const monthlyStorageFee = isFba ? clampNonNegative(raw.monthlyStorageFee) : 0;
  const inboundPrepCost = isFba ? clampNonNegative(raw.inboundPrepCost) : 0;
  const merchantShippingCost = isFba ? 0 : clampNonNegative(raw.merchantShippingCost);

  const fulfillmentAndStorageFees = fbaFulfillmentFee + monthlyStorageFee;
  const totalAmazonFees = referralFee + fulfillmentAndStorageFees;
  const totalDirectAndShippingCosts =
    cogs + inboundPrepCost + merchantShippingCost + otherCostsPerUnit;
  const totalCosts = totalAmazonFees + totalDirectAndShippingCosts + ppcAdSpendPerUnit;

  const netProfit = grossRevenue - totalCosts;
  const netMargin = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;
  const roi =
    totalDirectAndShippingCosts > 0 ? (netProfit / totalDirectAndShippingCosts) * 100 : 0;

  const nonReferralCosts = fulfillmentAndStorageFees + totalDirectAndShippingCosts + ppcAdSpendPerUnit;
  const denom = 1 - r;
  let breakEvenPrice = 0;
  if (denom > 0.001 && nonReferralCosts > 0) {
    const candidate = Math.max(0, (nonReferralCosts - buyerShippingCharged * denom) / denom);
    const candidateGross = candidate + buyerShippingCharged;
    if (candidateGross * r < AMAZON_MIN_REFERRAL_FEE) {
      breakEvenPrice = Math.max(
        0,
        nonReferralCosts + AMAZON_MIN_REFERRAL_FEE - buyerShippingCharged
      );
    } else {
      breakEvenPrice = candidate;
    }
  }

  // Break-Even ACOS = max PPC spend as % of gross revenue before profit turns negative
  const profitBeforePpc = grossRevenue - totalAmazonFees - totalDirectAndShippingCosts;
  const breakEvenAcos =
    grossRevenue > 0 && profitBeforePpc > 0 ? (profitBeforePpc / grossRevenue) * 100 : 0;

  const barDenom = Math.max(grossRevenue, totalCosts, 0.01);
  const costBreakdown: BreakdownSegment[] = [
    {
      label: 'Net Profit',
      amount: Math.max(0, netProfit),
      percent: Math.max(0, (netProfit / barDenom) * 100),
      colorClass: 'bg-emerald-500',
    },
    {
      label: 'Amazon Fees',
      amount: totalAmazonFees,
      percent: (totalAmazonFees / barDenom) * 100,
      colorClass: 'bg-sky-500',
    },
    {
      label: 'COGS & Shipping',
      amount: totalDirectAndShippingCosts,
      percent: (totalDirectAndShippingCosts / barDenom) * 100,
      colorClass: 'bg-slate-700',
    },
    {
      label: 'Amazon PPC Ads',
      amount: ppcAdSpendPerUnit,
      percent: (ppcAdSpendPerUnit / barDenom) * 100,
      colorClass: 'bg-amber-500',
    },
  ];

  return {
    grossRevenue,
    referralFee,
    appliedMinimumReferralFee,
    fulfillmentAndStorageFees,
    totalAmazonFees,
    totalDirectAndShippingCosts,
    totalCosts,
    netProfit,
    netMargin,
    roi,
    breakEvenPrice,
    breakEvenAcos,
    costBreakdown,
  };
}

export function formatAmazonSummary(
  input: AmazonFbaInput,
  result: AmazonFbaResult,
  brandName: string
): string {
  return [
    `Amazon ${input.fulfillmentMode.toUpperCase()} Profit Summary (${brandName})`,
    `----------------------------------------`,
    `Fulfillment Channel: ${input.fulfillmentMode === 'fba' ? 'Amazon FBA' : 'Merchant Fulfilled (FBM)'}`,
    `Gross Revenue: ${formatUSD(result.grossRevenue)}`,
    `Amazon Referral Fee (${input.referralFeePercent}%): -${formatUSD(result.referralFee)}`,
    ...(input.fulfillmentMode === 'fba'
      ? [
          `FBA Fulfillment + Storage: -${formatUSD(result.fulfillmentAndStorageFees)}`,
          `Inbound / Prep Cost: -${formatUSD(input.inboundPrepCost)}`,
        ]
      : [`FBM Shipping & Label: -${formatUSD(input.merchantShippingCost)}`]),
    `Product COGS + Other: -${formatUSD(input.cogs + input.otherCostsPerUnit)}`,
    `Amazon PPC Spend / Unit: -${formatUSD(input.ppcAdSpendPerUnit)}`,
    `----------------------------------------`,
    `Net Profit / Unit: ${formatUSD(result.netProfit)}`,
    `Net Profit Margin: ${formatPercent(result.netMargin)}`,
    `ROI on COGS & Shipping: ${formatPercent(result.roi, 1)}`,
    `Break-Even Price: ${formatUSD(result.breakEvenPrice)}`,
    `Break-Even ACOS: ${formatPercent(result.breakEvenAcos)}`,
  ].join('\n');
}
