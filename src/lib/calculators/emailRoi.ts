import { clampNonNegative, formatNumber, formatPercent, formatUSD } from '../format.ts';
import type { BreakdownSegment } from '../../types/tool.ts';

export interface EmailRoiInput {
  listSize: number;
  campaignsPerMonth: number;
  openRatePercent: number;
  ctrPercent: number;
  conversionRatePercent: number;
  averageOrderValue: number;
  grossMarginPercent: number;
  monthlyEspCost: number;
}

export interface EmailRoiResult {
  totalEmailsSent: number;
  estimatedOpens: number;
  estimatedClicks: number;
  impliedCtorPercent: number;
  estimatedOrders: number;
  monthlyGrossRevenue: number;
  monthlyGrossProfit: number;
  monthlyNetProfit: number;
  roiPercent: number;
  revenuePerDollarSpent: number;
  revenuePerEmailSent: number;
  revenuePerSubscriber: number;
  revenuePerClick: number;
  costBreakdown: BreakdownSegment[];
}

export function calculateEmailRoi(raw: EmailRoiInput): EmailRoiResult {
  const listSize = clampNonNegative(raw.listSize);
  const campaignsPerMonth = clampNonNegative(raw.campaignsPerMonth);
  const openRatePercent = Math.min(100, clampNonNegative(raw.openRatePercent));
  const ctrPercent = Math.min(100, clampNonNegative(raw.ctrPercent));
  const conversionRatePercent = Math.min(100, clampNonNegative(raw.conversionRatePercent));
  const averageOrderValue = clampNonNegative(raw.averageOrderValue);
  const grossMarginPercent = Math.min(100, clampNonNegative(raw.grossMarginPercent));
  const monthlyEspCost = clampNonNegative(raw.monthlyEspCost);

  const totalEmailsSent = listSize * campaignsPerMonth;
  const estimatedOpens = totalEmailsSent * (openRatePercent / 100);
  const estimatedClicks = totalEmailsSent * (ctrPercent / 100);
  const impliedCtorPercent = estimatedOpens > 0 ? (estimatedClicks / estimatedOpens) * 100 : 0;

  const estimatedOrders = estimatedClicks * (conversionRatePercent / 100);
  const monthlyGrossRevenue = estimatedOrders * averageOrderValue;
  const monthlyGrossProfit = monthlyGrossRevenue * (grossMarginPercent / 100);
  const monthlyNetProfit = monthlyGrossProfit - monthlyEspCost;

  const roiPercent = monthlyEspCost > 0 ? (monthlyNetProfit / monthlyEspCost) * 100 : 0;
  const revenuePerDollarSpent = monthlyEspCost > 0 ? monthlyGrossRevenue / monthlyEspCost : 0;
  const revenuePerEmailSent = totalEmailsSent > 0 ? monthlyGrossRevenue / totalEmailsSent : 0;
  const revenuePerSubscriber = listSize > 0 ? monthlyGrossRevenue / listSize : 0;
  const revenuePerClick = estimatedClicks > 0 ? monthlyGrossRevenue / estimatedClicks : 0;

  const cogsDollar = Math.max(0, monthlyGrossRevenue - monthlyGrossProfit);
  const barDenom = Math.max(monthlyGrossRevenue, cogsDollar + monthlyEspCost, 0.01);
  const costBreakdown: BreakdownSegment[] = [
    {
      label: 'Net Email Profit',
      amount: Math.max(0, monthlyNetProfit),
      percent: Math.max(0, (monthlyNetProfit / barDenom) * 100),
      colorClass: 'bg-emerald-500',
    },
    {
      label: 'Product COGS & Fulfill',
      amount: cogsDollar,
      percent: (cogsDollar / barDenom) * 100,
      colorClass: 'bg-slate-700',
    },
    {
      label: 'ESP & Agency Cost',
      amount: monthlyEspCost,
      percent: (monthlyEspCost / barDenom) * 100,
      colorClass: 'bg-sky-500',
    },
  ];

  return {
    totalEmailsSent,
    estimatedOpens,
    estimatedClicks,
    impliedCtorPercent,
    estimatedOrders,
    monthlyGrossRevenue,
    monthlyGrossProfit,
    monthlyNetProfit,
    roiPercent,
    revenuePerDollarSpent,
    revenuePerEmailSent,
    revenuePerSubscriber,
    revenuePerClick,
    costBreakdown,
  };
}

export function formatEmailRoiSummary(
  input: EmailRoiInput,
  result: EmailRoiResult,
  brandName: string
): string {
  return [
    `Email Marketing ROI Summary (${brandName})`,
    `----------------------------------------`,
    `List Size: ${formatNumber(Math.round(input.listSize))} subscribers × ${input.campaignsPerMonth} sends/mo`,
    `Total Emails Sent: ${formatNumber(Math.round(result.totalEmailsSent))}`,
    `Estimated Opens (${formatPercent(input.openRatePercent, 1)}): ${formatNumber(Math.round(result.estimatedOpens))}`,
    `Estimated Clicks (${formatPercent(input.ctrPercent, 2)} CTR): ${formatNumber(Math.round(result.estimatedClicks))}`,
    `Estimated Orders (${formatPercent(input.conversionRatePercent, 1)} CVR): ${formatNumber(Number(result.estimatedOrders.toFixed(1)))}`,
    `----------------------------------------`,
    `Monthly Email Revenue: ${formatUSD(result.monthlyGrossRevenue)}`,
    `Net Email Profit (after ${input.grossMarginPercent}% margin & ESP): ${formatUSD(result.monthlyNetProfit)}`,
    `Email Marketing ROI: ${formatPercent(result.roiPercent, 0)} ($${result.revenuePerDollarSpent.toFixed(2)} rev per $1 spent)`,
    `Revenue per Subscriber / Mo: ${formatUSD(result.revenuePerSubscriber)}`,
    `Revenue per Email Sent: ${formatUSD(result.revenuePerEmailSent)}`,
  ].join('\n');
}
