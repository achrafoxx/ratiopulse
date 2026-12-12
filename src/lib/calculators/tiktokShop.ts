import { clampNonNegative, formatPercent, formatUSD } from '../format.ts';
import type { BreakdownSegment } from '../../types/tool.ts';

export interface TikTokShopInput {
  sellingPrice: number;
  customerShippingCharged: number;
  sellerDiscount: number;
  cogs: number;
  sellerShippingCost: number;
  referralFeePercent: number;
  affiliatePercent: number;
  adSpendPerOrder: number;
  otherCostsPerOrder: number;
}

export interface TikTokShopResult {
  effectiveItemPrice: number;
  grossOrderCollected: number;
  referralFee: number;
  affiliateFee: number;
  totalPlatformAndMarketing: number;
  totalDirectCosts: number;
  totalCosts: number;
  netProfit: number;
  profitMargin: number;
  roi: number;
  breakEvenPrice: number;
  breakEvenRoas: number;
  costBreakdown: BreakdownSegment[];
}

export function calculateTikTokShop(raw: TikTokShopInput): TikTokShopResult {
  const sellingPrice = clampNonNegative(raw.sellingPrice);
  const customerShippingCharged = clampNonNegative(raw.customerShippingCharged);
  const sellerDiscount = Math.min(sellingPrice, clampNonNegative(raw.sellerDiscount));
  const cogs = clampNonNegative(raw.cogs);
  const sellerShippingCost = clampNonNegative(raw.sellerShippingCost);
  const referralFeePercent = Math.min(99, clampNonNegative(raw.referralFeePercent));
  const affiliatePercent = Math.min(99, clampNonNegative(raw.affiliatePercent));
  const adSpendPerOrder = clampNonNegative(raw.adSpendPerOrder);
  const otherCostsPerOrder = clampNonNegative(raw.otherCostsPerOrder);

  const effectiveItemPrice = Math.max(0, sellingPrice - sellerDiscount);
  const grossOrderCollected = effectiveItemPrice + customerShippingCharged;

  const r = referralFeePercent / 100;
  const a = affiliatePercent / 100;

  // TikTok Shop US applies referral fee to (item price - seller discount + buyer-paid shipping)
  const referralFee = grossOrderCollected * r;
  // Creator affiliate commission applies to item price after seller discount
  const affiliateFee = effectiveItemPrice * a;

  const totalDirectCosts = cogs + sellerShippingCost + otherCostsPerOrder;
  const totalPlatformAndMarketing = referralFee + affiliateFee + adSpendPerOrder;
  const totalCosts = totalDirectCosts + totalPlatformAndMarketing;
  const netProfit = grossOrderCollected - totalCosts;

  const profitMargin = grossOrderCollected > 0 ? (netProfit / grossOrderCollected) * 100 : 0;
  const roi = totalDirectCosts > 0 ? (netProfit / totalDirectCosts) * 100 : 0;

  // Solve P_eff*(1 - r - a) + ship*(1 - r) - (totalDirectCosts + adSpendPerOrder) = 0
  const denominator = 1 - r - a;
  let breakEvenPrice = 0;
  if (denominator > 0.001) {
    const minEffPrice = Math.max(0, (totalDirectCosts + adSpendPerOrder - customerShippingCharged * (1 - r)) / denominator);
    breakEvenPrice = minEffPrice + sellerDiscount;
  }

  const profitBeforeAds = grossOrderCollected - totalDirectCosts - referralFee - affiliateFee;
  const breakEvenRoas = profitBeforeAds > 0 ? grossOrderCollected / profitBeforeAds : 0;

  const denomForBar = Math.max(grossOrderCollected, totalCosts, 0.01);
  const segments: BreakdownSegment[] = [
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
      label: 'TikTok Referral Fee',
      amount: referralFee,
      percent: (referralFee / denomForBar) * 100,
      colorClass: 'bg-sky-500',
    },
    {
      label: 'Affiliate & Ads',
      amount: affiliateFee + adSpendPerOrder,
      percent: ((affiliateFee + adSpendPerOrder) / denomForBar) * 100,
      colorClass: 'bg-amber-500',
    },
  ];

  return {
    effectiveItemPrice,
    grossOrderCollected,
    referralFee,
    affiliateFee,
    totalPlatformAndMarketing,
    totalDirectCosts,
    totalCosts,
    netProfit,
    profitMargin,
    roi,
    breakEvenPrice,
    breakEvenRoas,
    costBreakdown: segments,
  };
}

export function formatTikTokSummary(input: TikTokShopInput, result: TikTokShopResult, brandName: string): string {
  return [
    `TikTok Shop Profit Summary (${brandName})`,
    `----------------------------------------`,
    `Selling Price: ${formatUSD(input.sellingPrice)}`,
    `Seller Discount: -${formatUSD(input.sellerDiscount)}`,
    `Buyer-Paid Shipping: +${formatUSD(input.customerShippingCharged)}`,
    `Gross Collected: ${formatUSD(result.grossOrderCollected)}`,
    ``,
    `TikTok Referral Fee (${input.referralFeePercent}%): -${formatUSD(result.referralFee)}`,
    `Affiliate Commission (${input.affiliatePercent}%): -${formatUSD(result.affiliateFee)}`,
    `Product COGS: -${formatUSD(input.cogs)}`,
    `Seller Shipping Cost: -${formatUSD(input.sellerShippingCost)}`,
    `Ad Spend & Other Costs: -${formatUSD(input.adSpendPerOrder + input.otherCostsPerOrder)}`,
    `----------------------------------------`,
    `Net Profit per Order: ${formatUSD(result.netProfit)}`,
    `Profit Margin: ${formatPercent(result.profitMargin)}`,
    `ROI on Product & Shipping: ${formatPercent(result.roi)}`,
    `Break-Even Price: ${formatUSD(result.breakEvenPrice)}`,
    `Break-Even ROAS: ${result.breakEvenRoas > 0 ? `${result.breakEvenRoas.toFixed(2)}x` : 'N/A'}`,
  ].join('\n');
}
