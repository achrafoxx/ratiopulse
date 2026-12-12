import { clampNonNegative, formatNumber, formatPercent, formatUSD } from '../format.ts';
import type { BreakdownSegment } from '../../types/tool.ts';

export interface CpmFunnelInput {
  adBudget: number;
  cpm: number;
  ctrPercent: number;
  optInRatePercent: number;
  closeRatePercent: number;
  averageOrderValue: number;
  cogsPerOrder: number;
}

export interface CpmFunnelResult {
  impressions: number;
  clicks: number;
  effectiveCpc: number;
  leads: number;
  costPerLead: number;
  sales: number;
  clickToSaleRatePercent: number;
  effectiveCpa: number;
  breakEvenCpa: number;
  grossRevenue: number;
  totalCogs: number;
  netProfit: number;
  netMarginPercent: number;
  roas: number;
  roiPercent: number;
  costBreakdown: BreakdownSegment[];
}

export function calculateCpmFunnel(raw: CpmFunnelInput): CpmFunnelResult {
  const adBudget = clampNonNegative(raw.adBudget);
  const cpm = clampNonNegative(raw.cpm);
  const ctrPercent = Math.min(100, clampNonNegative(raw.ctrPercent));
  const optInRatePercent = Math.min(100, clampNonNegative(raw.optInRatePercent));
  const closeRatePercent = Math.min(100, clampNonNegative(raw.closeRatePercent));
  const averageOrderValue = clampNonNegative(raw.averageOrderValue);
  const cogsPerOrder = clampNonNegative(raw.cogsPerOrder);

  const impressions = cpm > 0 ? (adBudget / cpm) * 1000 : 0;
  const clicks = impressions * (ctrPercent / 100);
  const effectiveCpc = clicks > 0 ? adBudget / clicks : 0;

  const leads = clicks * (optInRatePercent / 100);
  const costPerLead = leads > 0 ? adBudget / leads : 0;

  const sales = leads * (closeRatePercent / 100);
  const clickToSaleRatePercent = (optInRatePercent / 100) * (closeRatePercent / 100) * 100;
  const effectiveCpa = sales > 0 ? adBudget / sales : 0;

  const breakEvenCpa = Math.max(0, averageOrderValue - cogsPerOrder);
  const grossRevenue = sales * averageOrderValue;
  const totalCogs = sales * cogsPerOrder;
  const netProfit = grossRevenue - totalCogs - adBudget;

  const netMarginPercent = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;
  const roas = adBudget > 0 ? grossRevenue / adBudget : 0;
  const totalInvestment = adBudget + totalCogs;
  const roiPercent = totalInvestment > 0 ? (netProfit / totalInvestment) * 100 : 0;

  const barDenom = Math.max(grossRevenue, totalInvestment, 0.01);
  const costBreakdown: BreakdownSegment[] = [
    {
      label: 'Net Campaign Profit',
      amount: Math.max(0, netProfit),
      percent: Math.max(0, (netProfit / barDenom) * 100),
      colorClass: 'bg-emerald-500',
    },
    {
      label: 'Ad Budget',
      amount: adBudget,
      percent: (adBudget / barDenom) * 100,
      colorClass: 'bg-amber-500',
    },
    {
      label: 'Product / Fulfillment COGS',
      amount: totalCogs,
      percent: (totalCogs / barDenom) * 100,
      colorClass: 'bg-slate-700',
    },
  ];

  return {
    impressions,
    clicks,
    effectiveCpc,
    leads,
    costPerLead,
    sales,
    clickToSaleRatePercent,
    effectiveCpa,
    breakEvenCpa,
    grossRevenue,
    totalCogs,
    netProfit,
    netMarginPercent,
    roas,
    roiPercent,
    costBreakdown,
  };
}

export function formatCpmFunnelSummary(
  input: CpmFunnelInput,
  result: CpmFunnelResult,
  brandName: string
): string {
  return [
    `CPM, CPC & Conversion Funnel Summary (${brandName})`,
    `----------------------------------------`,
    `Ad Budget: ${formatUSD(input.adBudget)} | CPM: ${formatUSD(input.cpm)}`,
    `Impressions: ${formatNumber(Math.round(result.impressions))}`,
    `Clicks (${formatPercent(input.ctrPercent)} CTR): ${formatNumber(Math.round(result.clicks))} (${formatUSD(result.effectiveCpc)} CPC)`,
    `Leads / Carts (${formatPercent(input.optInRatePercent)}): ${formatNumber(Number(result.leads.toFixed(1)))} (${formatUSD(result.costPerLead)} CPL)`,
    `Purchases (${formatPercent(input.closeRatePercent)} close): ${formatNumber(Number(result.sales.toFixed(1)))} (${formatUSD(result.effectiveCpa)} CPA)`,
    `----------------------------------------`,
    `Gross Campaign Revenue: ${formatUSD(result.grossRevenue)}`,
    `ROAS: ${result.roas.toFixed(2)}x | Break-Even CPA: ${formatUSD(result.breakEvenCpa)}`,
    `Net Campaign Profit: ${formatUSD(result.netProfit)} (${formatPercent(result.netMarginPercent)} margin)`,
  ].join('\n');
}
