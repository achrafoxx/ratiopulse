import { clampNonNegative, formatPercent, formatUSD } from '../format.ts';
import type { BreakdownSegment } from '../../types/tool.ts';

export type LtvBusinessModel = 'ecommerce' | 'saas';
export type LtvHealthStatus = 'critical' | 'caution' | 'healthy' | 'under-investing';

export interface LtvCacInput {
  model: LtvBusinessModel;
  // E-commerce fields
  averageOrderValue: number;
  purchasesPerYear: number;
  retentionYears: number;
  // SaaS fields
  monthlyArpu: number;
  monthlyChurnPercent: number;
  // Shared margin & CAC fields
  grossMarginPercent: number;
  marketingAndSalesSpend: number;
  newCustomersAcquired: number;
}

export interface LtvCacResult {
  customerLifespanMonths: number;
  grossRevenueLtv: number;
  netMarginLtv: number;
  cac: number;
  ltvToCacRatio: number;
  monthlyContributionPerCustomer: number;
  cacPaybackMonths: number;
  netProfitPerCustomer: number;
  cohortNetProfit: number;
  healthStatus: LtvHealthStatus;
  healthHeadline: string;
  costBreakdown: BreakdownSegment[];
}

export function calculateLtvCac(raw: LtvCacInput): LtvCacResult {
  const grossMarginPercent = Math.min(100, clampNonNegative(raw.grossMarginPercent));
  const marginRatio = grossMarginPercent / 100;
  const marketingAndSalesSpend = clampNonNegative(raw.marketingAndSalesSpend);
  const newCustomersAcquired = Math.max(1, Math.round(clampNonNegative(raw.newCustomersAcquired || 1)));

  const cac = marketingAndSalesSpend / newCustomersAcquired;

  let grossRevenueLtv = 0;
  let customerLifespanMonths = 0;
  let monthlyContributionPerCustomer = 0;

  if (raw.model === 'ecommerce') {
    const aov = clampNonNegative(raw.averageOrderValue);
    const freq = clampNonNegative(raw.purchasesPerYear);
    const years = clampNonNegative(raw.retentionYears);

    const annualRevenuePerCust = aov * freq;
    grossRevenueLtv = annualRevenuePerCust * years;
    customerLifespanMonths = years * 12;
    monthlyContributionPerCustomer = (annualRevenuePerCust / 12) * marginRatio;
  } else {
    const arpu = clampNonNegative(raw.monthlyArpu);
    const churnPct = Math.max(0.1, Math.min(100, clampNonNegative(raw.monthlyChurnPercent || 5)));
    const churnRatio = churnPct / 100;

    customerLifespanMonths = 1 / churnRatio;
    grossRevenueLtv = arpu * customerLifespanMonths;
    monthlyContributionPerCustomer = arpu * marginRatio;
  }

  const netMarginLtv = grossRevenueLtv * marginRatio;
  const ltvToCacRatio = cac > 0 ? netMarginLtv / cac : 0;
  const cacPaybackMonths =
    monthlyContributionPerCustomer > 0 ? cac / monthlyContributionPerCustomer : 0;

  const netProfitPerCustomer = netMarginLtv - cac;
  const cohortNetProfit = netProfitPerCustomer * newCustomersAcquired;

  let healthStatus: LtvHealthStatus = 'healthy';
  let healthHeadline = 'Healthy Growth (3.0x–4.9x Target Zone)';
  if (ltvToCacRatio < 1.5) {
    healthStatus = 'critical';
    healthHeadline = 'Critical (<1.5x) — Acquisition Cost Too High';
  } else if (ltvToCacRatio < 3.0) {
    healthStatus = 'caution';
    healthHeadline = 'Moderate (1.5x–2.9x) — Tighten CAC or Improve Retention';
  } else if (ltvToCacRatio >= 5.0) {
    healthStatus = 'under-investing';
    healthHeadline = 'Exceptional (5.0x+) — Room to Scale Ad Spend Faster';
  }

  const cogsAndDeliveryLtv = Math.max(0, grossRevenueLtv - netMarginLtv);
  const barDenom = Math.max(grossRevenueLtv, cogsAndDeliveryLtv + cac, 0.01);
  const costBreakdown: BreakdownSegment[] = [
    {
      label: 'Lifetime Net Profit',
      amount: Math.max(0, netProfitPerCustomer),
      percent: Math.max(0, (netProfitPerCustomer / barDenom) * 100),
      colorClass: 'bg-emerald-500',
    },
    {
      label: 'Customer Acquisition (CAC)',
      amount: cac,
      percent: (cac / barDenom) * 100,
      colorClass: 'bg-amber-500',
    },
    {
      label: 'Lifetime COGS / Delivery',
      amount: cogsAndDeliveryLtv,
      percent: (cogsAndDeliveryLtv / barDenom) * 100,
      colorClass: 'bg-slate-700',
    },
  ];

  return {
    customerLifespanMonths,
    grossRevenueLtv,
    netMarginLtv,
    cac,
    ltvToCacRatio,
    monthlyContributionPerCustomer,
    cacPaybackMonths,
    netProfitPerCustomer,
    cohortNetProfit,
    healthStatus,
    healthHeadline,
    costBreakdown,
  };
}

export function formatLtvCacSummary(
  input: LtvCacInput,
  result: LtvCacResult,
  brandName: string
): string {
  return [
    `LTV to CAC Ratio Summary (${brandName})`,
    `----------------------------------------`,
    `Business Model: ${input.model === 'saas' ? 'SaaS / Subscription' : 'E-commerce / Repeat Purchase'}`,
    `Gross Revenue LTV: ${formatUSD(result.grossRevenueLtv)}`,
    `Gross Margin (${formatPercent(input.grossMarginPercent, 0)}): ${formatUSD(result.netMarginLtv)} Net LTV`,
    `Customer Acquisition Cost (CAC): ${formatUSD(result.cac)}`,
    `----------------------------------------`,
    `LTV : CAC Ratio: ${result.ltvToCacRatio.toFixed(2)} : 1 (${result.healthHeadline})`,
    `CAC Payback Period: ${result.cacPaybackMonths.toFixed(1)} months`,
    `Net Lifetime Profit / Customer: ${formatUSD(result.netProfitPerCustomer)}`,
    `Cohort Net Profit (${input.newCustomersAcquired} customers): ${formatUSD(result.cohortNetProfit)}`,
  ].join('\n');
}
