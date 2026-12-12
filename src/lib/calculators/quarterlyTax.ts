import { clampNonNegative, formatPercent, formatUSD } from '../format.ts';
import type { BreakdownSegment } from '../../types/tool.ts';

export type QuarterlyFilingStatus = 'single' | 'mfj' | 'hoh' | 'mfs';
export type QuarterlyTaxYear = '2026' | '2025';

export interface QuarterlyTaxInput {
  taxYear: QuarterlyTaxYear;
  filingStatus: QuarterlyFilingStatus;
  priorYearAgi: number;
  priorYearTotalTax: number;
  projectedCurrentYearTax: number;
  expectedW2Withholding: number;
  estimatedPaidYtd: number;
  remainingQuarters: number;
}

export interface QuarterlyTaxResult {
  highEarnerThreshold: number;
  isHighEarnerSafeHarbor: boolean;
  priorYearMultiplierPercent: number;
  priorYearSafeHarborAnnual: number;
  currentYearSafeHarborAnnual: number;
  minimumSafeHarborAnnual: number;
  winningSafeHarborRule: 'prior-year' | 'current-year-90';
  totalCreditsAndPaid: number;
  remainingSafeHarborDue: number;
  remainingFullTaxDue: number;
  quarterlySafeHarborPayment: number;
  quarterlyFullCatchUpPayment: number;
  underThousandExempt: boolean;
  projectedAprilBalanceIfSafeHarborOnly: number;
  deadlines: Array<{ quarter: string; period: string; dueDate: string }>;
  costBreakdown: BreakdownSegment[];
}

export function calculateQuarterlyTax(raw: QuarterlyTaxInput): QuarterlyTaxResult {
  const priorYearAgi = clampNonNegative(raw.priorYearAgi);
  const priorYearTotalTax = clampNonNegative(raw.priorYearTotalTax);
  const projectedCurrentYearTax = clampNonNegative(raw.projectedCurrentYearTax);
  const expectedW2Withholding = clampNonNegative(raw.expectedW2Withholding);
  const estimatedPaidYtd = clampNonNegative(raw.estimatedPaidYtd);
  const remainingQuarters = Math.min(4, Math.max(1, Math.round(clampNonNegative(raw.remainingQuarters || 4))));

  // IRS Safe Harbor high-income threshold: $150,000 ($75,000 if Married Filing Separately)
  const highEarnerThreshold = raw.filingStatus === 'mfs' ? 75000 : 150000;
  const isHighEarnerSafeHarbor = priorYearAgi > highEarnerThreshold;
  const priorYearMultiplierPercent = isHighEarnerSafeHarbor ? 110 : 100;

  const priorYearSafeHarborAnnual = priorYearTotalTax * (priorYearMultiplierPercent / 100);
  const currentYearSafeHarborAnnual = projectedCurrentYearTax * 0.9;

  // IRS Safe Harbor requires paying the LESSER of 90% of current-year tax OR 100%/110% of prior-year tax
  const usePriorYear = priorYearTotalTax > 0 && priorYearSafeHarborAnnual <= currentYearSafeHarborAnnual;
  const minimumSafeHarborAnnual = usePriorYear
    ? priorYearSafeHarborAnnual
    : currentYearSafeHarborAnnual;
  const winningSafeHarborRule: 'prior-year' | 'current-year-90' = usePriorYear
    ? 'prior-year'
    : 'current-year-90';

  const totalCreditsAndPaid = expectedW2Withholding + estimatedPaidYtd;
  const netUnpaidAfterWithholding = Math.max(0, projectedCurrentYearTax - expectedW2Withholding);
  const underThousandExempt = netUnpaidAfterWithholding < 1000;

  const remainingSafeHarborDue = underThousandExempt
    ? 0
    : Math.max(0, minimumSafeHarborAnnual - totalCreditsAndPaid);
  const remainingFullTaxDue = Math.max(0, projectedCurrentYearTax - totalCreditsAndPaid);

  const quarterlySafeHarborPayment = remainingSafeHarborDue / remainingQuarters;
  const quarterlyFullCatchUpPayment = remainingFullTaxDue / remainingQuarters;

  const totalPaidByYearEndSafeHarbor = totalCreditsAndPaid + remainingSafeHarborDue;
  const projectedAprilBalanceIfSafeHarborOnly = Math.max(
    0,
    projectedCurrentYearTax - totalPaidByYearEndSafeHarbor
  );

  const nextYear = raw.taxYear === '2026' ? '2027' : '2026';
  const deadlines = [
    { quarter: 'Q1', period: `Jan 1 – Mar 31, ${raw.taxYear}`, dueDate: `April 15, ${raw.taxYear}` },
    { quarter: 'Q2', period: `Apr 1 – May 31, ${raw.taxYear}`, dueDate: `June 15, ${raw.taxYear}` },
    { quarter: 'Q3', period: `Jun 1 – Aug 31, ${raw.taxYear}`, dueDate: `September 15, ${raw.taxYear}` },
    { quarter: 'Q4', period: `Sep 1 – Dec 31, ${raw.taxYear}`, dueDate: `January 15, ${nextYear}` },
  ];

  const barDenom = Math.max(projectedCurrentYearTax, totalCreditsAndPaid + remainingSafeHarborDue, 0.01);
  const costBreakdown: BreakdownSegment[] = [
    {
      label: 'Withholding & Paid YTD',
      amount: Math.min(projectedCurrentYearTax, totalCreditsAndPaid),
      percent: (Math.min(projectedCurrentYearTax, totalCreditsAndPaid) / barDenom) * 100,
      colorClass: 'bg-emerald-500',
    },
    {
      label: 'Remaining Safe Harbor',
      amount: remainingSafeHarborDue,
      percent: (remainingSafeHarborDue / barDenom) * 100,
      colorClass: 'bg-sky-500',
    },
    {
      label: 'Est. April 15 Balance',
      amount: projectedAprilBalanceIfSafeHarborOnly,
      percent: (projectedAprilBalanceIfSafeHarborOnly / barDenom) * 100,
      colorClass: 'bg-amber-500',
    },
  ];

  return {
    highEarnerThreshold,
    isHighEarnerSafeHarbor,
    priorYearMultiplierPercent,
    priorYearSafeHarborAnnual,
    currentYearSafeHarborAnnual,
    minimumSafeHarborAnnual,
    winningSafeHarborRule,
    totalCreditsAndPaid,
    remainingSafeHarborDue,
    remainingFullTaxDue,
    quarterlySafeHarborPayment,
    quarterlyFullCatchUpPayment,
    underThousandExempt,
    projectedAprilBalanceIfSafeHarborOnly,
    deadlines,
    costBreakdown,
  };
}

export function formatQuarterlyTaxSummary(
  input: QuarterlyTaxInput,
  result: QuarterlyTaxResult,
  brandName: string
): string {
  return [
    `US IRS Form 1040-ES Safe Harbor Summary (${brandName})`,
    `----------------------------------------`,
    `Tax Year: ${input.taxYear} | Prior-Year Safe Harbor Rate: ${formatPercent(result.priorYearMultiplierPercent, 0)}`,
    `Prior-Year Safe Harbor Target: ${formatUSD(result.priorYearSafeHarborAnnual)}`,
    `90% Current-Year Tax Target: ${formatUSD(result.currentYearSafeHarborAnnual)}`,
    `Minimum Annual Safe Harbor Required: ${formatUSD(result.minimumSafeHarborAnnual)}`,
    `W-2 Withholding + Paid YTD: -${formatUSD(result.totalCreditsAndPaid)}`,
    `----------------------------------------`,
    `Safe Harbor Payment (${input.remainingQuarters} remaining qtrs): ${formatUSD(result.quarterlySafeHarborPayment)} / quarter`,
    `Full-Tax Payment (Zero April Surprise): ${formatUSD(result.quarterlyFullCatchUpPayment)} / quarter`,
    `Est. Balance Due Next April 15 (if Safe Harbor only): ${formatUSD(result.projectedAprilBalanceIfSafeHarborOnly)}`,
  ].join('\n');
}
