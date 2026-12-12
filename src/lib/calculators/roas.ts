import { clampNonNegative, formatPercent, formatUSD } from '../format.ts';
import type { BreakdownSegment } from '../../types/tool.ts';

export type MarginInputMode = 'percent' | 'unit';

export interface RoasInput {
  marginMode: MarginInputMode;
  adSpend: number;
  adRevenue: number;
  // Percent mode fields
  cogsPercent: number;
  shippingPercent: number;
  paymentFeePercent: number;
  // Unit economics mode fields
  averageOrderValue: number;
  cogsDollar: number;
  fulfillmentDollar: number;
  paymentFeeDollar: number;
  // Target net margin
  targetNetMarginPercent: number;
}

export interface RoasResult {
  adSpend: number;
  adRevenue: number;
  actualRoas: number;
  roasPercent: number;
  merAdSpendPercent: number;
  variableCostPercent: number;
  variableCostsDollar: number;
  preAdContributionMarginPercent: number;
  preAdContributionDollar: number;
  breakEvenRoas: number;
  targetRoas: number | null;
  netAdProfit: number;
  netMarginOnAdSales: number;
  isProfitable: boolean;
  roasGapVsBreakEven: number;
  costBreakdown: BreakdownSegment[];
}

export function calculateRoas(raw: RoasInput): RoasResult {
  const adSpend = clampNonNegative(raw.adSpend);
  const adRevenue = clampNonNegative(raw.adRevenue);
  const targetNetMarginPercent = Math.min(95, clampNonNegative(raw.targetNetMarginPercent));

  let variableCostRatio = 0;

  if (raw.marginMode === 'percent') {
    const totalPct =
      clampNonNegative(raw.cogsPercent) +
      clampNonNegative(raw.shippingPercent) +
      clampNonNegative(raw.paymentFeePercent);
    variableCostRatio = Math.min(0.99, totalPct / 100);
  } else {
    const aov = clampNonNegative(raw.averageOrderValue);
    const unitCosts =
      clampNonNegative(raw.cogsDollar) +
      clampNonNegative(raw.fulfillmentDollar) +
      clampNonNegative(raw.paymentFeeDollar);
    variableCostRatio = aov > 0 ? Math.min(0.99, unitCosts / aov) : 0;
  }

  const variableCostPercent = variableCostRatio * 100;
  const preAdContributionRatio = Math.max(0, 1 - variableCostRatio);
  const preAdContributionMarginPercent = preAdContributionRatio * 100;

  const actualRoas = adSpend > 0 ? adRevenue / adSpend : 0;
  const roasPercent = actualRoas * 100;
  const merAdSpendPercent = adRevenue > 0 ? (adSpend / adRevenue) * 100 : 0;

  const variableCostsDollar = adRevenue * variableCostRatio;
  const preAdContributionDollar = adRevenue - variableCostsDollar;
  const netAdProfit = preAdContributionDollar - adSpend;
  const netMarginOnAdSales = adRevenue > 0 ? (netAdProfit / adRevenue) * 100 : 0;

  const breakEvenRoas = preAdContributionRatio > 0.0001 ? 1 / preAdContributionRatio : 0;
  const targetRatio = preAdContributionRatio - targetNetMarginPercent / 100;
  const targetRoas = targetRatio > 0.0001 ? 1 / targetRatio : null;

  const roasGapVsBreakEven = breakEvenRoas > 0 ? actualRoas - breakEvenRoas : 0;
  const isProfitable = netAdProfit >= 0 && adRevenue > 0;

  const barDenom = Math.max(adRevenue, variableCostsDollar + adSpend, 0.01);
  const costBreakdown: BreakdownSegment[] = [
    {
      label: 'Net Ad Profit',
      amount: Math.max(0, netAdProfit),
      percent: Math.max(0, (netAdProfit / barDenom) * 100),
      colorClass: 'bg-emerald-500',
    },
    {
      label: 'Variable Product/Ship/Fees',
      amount: variableCostsDollar,
      percent: (variableCostsDollar / barDenom) * 100,
      colorClass: 'bg-slate-700',
    },
    {
      label: 'Ad Spend',
      amount: adSpend,
      percent: (adSpend / barDenom) * 100,
      colorClass: 'bg-amber-500',
    },
  ];

  return {
    adSpend,
    adRevenue,
    actualRoas,
    roasPercent,
    merAdSpendPercent,
    variableCostPercent,
    variableCostsDollar,
    preAdContributionMarginPercent,
    preAdContributionDollar,
    breakEvenRoas,
    targetRoas,
    netAdProfit,
    netMarginOnAdSales,
    isProfitable,
    roasGapVsBreakEven,
    costBreakdown,
  };
}

export function formatRoasSummary(input: RoasInput, result: RoasResult, brandName: string): string {
  return [
    `ROAS & Break-Even Summary (${brandName})`,
    `----------------------------------------`,
    `Ad Spend: ${formatUSD(result.adSpend)}`,
    `Ad-Attributed Revenue: ${formatUSD(result.adRevenue)}`,
    `Pre-Ad Contribution Margin: ${formatPercent(result.preAdContributionMarginPercent)}`,
    `Variable Costs (COGS/Ship/Fees): -${formatUSD(result.variableCostsDollar)} (${formatPercent(result.variableCostPercent)})`,
    `----------------------------------------`,
    `Actual ROAS: ${result.actualRoas.toFixed(2)}x (${formatPercent(result.roasPercent, 0)})`,
    `Break-Even ROAS: ${result.breakEvenRoas > 0 ? `${result.breakEvenRoas.toFixed(2)}x` : 'N/A'}`,
    `Target ROAS (${input.targetNetMarginPercent}% net margin): ${result.targetRoas !== null ? `${result.targetRoas.toFixed(2)}x` : 'Margin exceeds pre-ad margin'}`,
    `Net Ad Profit: ${formatUSD(result.netAdProfit)} (${formatPercent(result.netMarginOnAdSales)})`,
  ].join('\n');
}
