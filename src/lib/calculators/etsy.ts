import { clampNonNegative, formatPercent, formatUSD } from '../format.ts';
import type { BreakdownSegment } from '../../types/tool.ts';

export interface EtsyInput {
  itemPrice: number;
  shippingCharged: number;
  sellerDiscount: number;
  salesTaxCollected: number;
  quantity: number;
  listingFeePerUnit: number;
  transactionFeePercent: number;
  paymentProcessingPercent: number;
  paymentProcessingFixed: number;
  offsiteAdsPercent: number;
  cogs: number;
  sellerShippingCost: number;
  etsyAdsSpendPerOrder: number;
  packagingAndOtherCost: number;
}

export interface EtsyResult {
  discountedItemRevenue: number;
  grossOrderRevenue: number;
  totalCapturedWithTax: number;
  listingFee: number;
  transactionFee: number;
  paymentProcessingFee: number;
  offsiteAdsFee: number;
  offsiteAdsCapped: boolean;
  totalEtsyFees: number;
  effectiveEtsyFeeRate: number;
  totalDirectCosts: number;
  totalCosts: number;
  netProfit: number;
  netMargin: number;
  roi: number;
  breakEvenPrice: number;
  costBreakdown: BreakdownSegment[];
}

export const ETSY_OFFSITE_AD_CAP = 100;

export function calculateEtsy(raw: EtsyInput): EtsyResult {
  const itemPrice = clampNonNegative(raw.itemPrice);
  const shippingCharged = clampNonNegative(raw.shippingCharged);
  const sellerDiscount = Math.min(itemPrice, clampNonNegative(raw.sellerDiscount));
  const salesTaxCollected = clampNonNegative(raw.salesTaxCollected);
  const quantity = Math.max(1, Math.round(clampNonNegative(raw.quantity || 1)));

  const listingFeePerUnit = clampNonNegative(raw.listingFeePerUnit);
  const transactionFeePercent = Math.min(99, clampNonNegative(raw.transactionFeePercent));
  const paymentProcessingPercent = Math.min(99, clampNonNegative(raw.paymentProcessingPercent));
  const paymentProcessingFixed = clampNonNegative(raw.paymentProcessingFixed);
  const offsiteAdsPercent = Math.min(99, clampNonNegative(raw.offsiteAdsPercent));

  const cogs = clampNonNegative(raw.cogs);
  const sellerShippingCost = clampNonNegative(raw.sellerShippingCost);
  const etsyAdsSpendPerOrder = clampNonNegative(raw.etsyAdsSpendPerOrder);
  const packagingAndOtherCost = clampNonNegative(raw.packagingAndOtherCost);

  const discountedItemRevenue = Math.max(0, itemPrice - sellerDiscount);
  const grossOrderRevenue = discountedItemRevenue + shippingCharged;
  const totalCapturedWithTax = grossOrderRevenue + salesTaxCollected;

  const listingFee = grossOrderRevenue > 0 ? listingFeePerUnit * quantity : 0;
  const txRate = transactionFeePercent / 100;
  const payRate = paymentProcessingPercent / 100;
  const offsiteRate = offsiteAdsPercent / 100;

  const transactionFee = grossOrderRevenue * txRate;
  const paymentProcessingFee =
    totalCapturedWithTax > 0 ? totalCapturedWithTax * payRate + paymentProcessingFixed : 0;

  const rawOffsiteFee = grossOrderRevenue * offsiteRate;
  const offsiteAdsCapped = rawOffsiteFee > ETSY_OFFSITE_AD_CAP;
  const offsiteAdsFee = offsiteAdsCapped ? ETSY_OFFSITE_AD_CAP : rawOffsiteFee;

  const totalEtsyFees = listingFee + transactionFee + paymentProcessingFee + offsiteAdsFee;
  const effectiveEtsyFeeRate =
    grossOrderRevenue > 0 ? (totalEtsyFees / grossOrderRevenue) * 100 : 0;

  const totalDirectCosts = cogs + sellerShippingCost + packagingAndOtherCost;
  const totalCosts = totalEtsyFees + totalDirectCosts + etsyAdsSpendPerOrder;
  const netProfit = grossOrderRevenue - totalCosts;

  const netMargin = grossOrderRevenue > 0 ? (netProfit / grossOrderRevenue) * 100 : 0;
  const roi = totalDirectCosts > 0 ? (netProfit / totalDirectCosts) * 100 : 0;

  const combinedVarRate = txRate + payRate + offsiteRate;
  const denom = 1 - combinedVarRate;
  let breakEvenPrice = 0;
  if (denom > 0.001) {
    const fixedBucket =
      totalDirectCosts +
      etsyAdsSpendPerOrder +
      listingFeePerUnit * quantity +
      paymentProcessingFixed +
      salesTaxCollected * payRate;
    const minDiscountedPrice = Math.max(0, (fixedBucket - shippingCharged * denom) / denom);
    breakEvenPrice = minDiscountedPrice + sellerDiscount;
  }

  const barDenom = Math.max(grossOrderRevenue, totalCosts, 0.01);
  const costBreakdown: BreakdownSegment[] = [
    {
      label: 'Net Profit',
      amount: Math.max(0, netProfit),
      percent: Math.max(0, (netProfit / barDenom) * 100),
      colorClass: 'bg-emerald-500',
    },
    {
      label: 'Etsy Platform Fees',
      amount: totalEtsyFees,
      percent: (totalEtsyFees / barDenom) * 100,
      colorClass: 'bg-sky-500',
    },
    {
      label: 'COGS & Shipping',
      amount: totalDirectCosts,
      percent: (totalDirectCosts / barDenom) * 100,
      colorClass: 'bg-slate-700',
    },
    {
      label: 'Etsy Onsite Ads',
      amount: etsyAdsSpendPerOrder,
      percent: (etsyAdsSpendPerOrder / barDenom) * 100,
      colorClass: 'bg-amber-500',
    },
  ];

  return {
    discountedItemRevenue,
    grossOrderRevenue,
    totalCapturedWithTax,
    listingFee,
    transactionFee,
    paymentProcessingFee,
    offsiteAdsFee,
    offsiteAdsCapped,
    totalEtsyFees,
    effectiveEtsyFeeRate,
    totalDirectCosts,
    totalCosts,
    netProfit,
    netMargin,
    roi,
    breakEvenPrice,
    costBreakdown,
  };
}

export function formatEtsySummary(input: EtsyInput, result: EtsyResult, brandName: string): string {
  return [
    `Etsy US Seller Fee & Profit Summary (${brandName})`,
    `----------------------------------------`,
    `Order Revenue (ex-tax): ${formatUSD(result.grossOrderRevenue)}`,
    `Listing Fee (${input.quantity}× $${input.listingFeePerUnit.toFixed(2)}): -${formatUSD(result.listingFee)}`,
    `Transaction Fee (${input.transactionFeePercent}%): -${formatUSD(result.transactionFee)}`,
    `Etsy Payments (${input.paymentProcessingPercent}% + $${input.paymentProcessingFixed.toFixed(2)}): -${formatUSD(result.paymentProcessingFee)}`,
    ...(result.offsiteAdsFee > 0
      ? [`Offsite Ads Fee (${input.offsiteAdsPercent}%): -${formatUSD(result.offsiteAdsFee)}`]
      : []),
    `Total Etsy Fees: -${formatUSD(result.totalEtsyFees)} (${formatPercent(result.effectiveEtsyFeeRate)})`,
    `Materials, Shipping & Packaging: -${formatUSD(result.totalDirectCosts)}`,
    `Etsy Onsite Ads: -${formatUSD(input.etsyAdsSpendPerOrder)}`,
    `----------------------------------------`,
    `Net Profit Kept: ${formatUSD(result.netProfit)}`,
    `Net Profit Margin: ${formatPercent(result.netMargin)}`,
    `ROI on Materials & Shipping: ${formatPercent(result.roi, 1)}`,
    `Break-Even Price: ${formatUSD(result.breakEvenPrice)}`,
  ].join('\n');
}
