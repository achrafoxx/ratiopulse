import { clampNonNegative, formatPercent, formatUSD } from '../format.ts';
import type { BreakdownSegment } from '../../types/tool.ts';

export type FilingStatus = 'single' | 'mfj' | 'mfs' | 'hoh';
export type TaxYear = '2026' | '2025';

export interface SelfEmploymentTaxInput {
  taxYear: TaxYear;
  filingStatus: FilingStatus;
  gross1099Income: number;
  businessExpenses: number;
  w2Wages: number;
  incomeTaxRatePercent: number;
}

export interface SelfEmploymentTaxResult {
  ssWageBase: number;
  addlMedicareThreshold: number;
  netBusinessProfit: number;
  taxableSeEarnings: number;
  remainingSsBase: number;
  socialSecurityTax: number;
  medicareTax: number;
  additionalMedicareTax: number;
  baseSeTax: number;
  totalSeTax: number;
  halfSeDeduction: number;
  estimatedIncomeTaxableBase: number;
  estimatedIncomeTax: number;
  totalEstimatedTax: number;
  quarterlySeOnly: number;
  quarterlyTotalEstimated: number;
  estimatedTakeHomeAnnual: number;
  estimatedTakeHomeMonthly: number;
  effectiveSeTaxRate: number;
  effectiveTotalTaxRate: number;
  costBreakdown: BreakdownSegment[];
}

export const SS_WAGE_BASE_BY_YEAR: Record<TaxYear, number> = {
  '2026': 184500,
  '2025': 176100,
};

export const ADDL_MEDICARE_THRESHOLD: Record<FilingStatus, number> = {
  single: 200000,
  hoh: 200000,
  mfj: 250000,
  mfs: 125000,
};

export function calculateSelfEmploymentTax(raw: SelfEmploymentTaxInput): SelfEmploymentTaxResult {
  const gross1099Income = clampNonNegative(raw.gross1099Income);
  const businessExpenses = clampNonNegative(raw.businessExpenses);
  const w2Wages = clampNonNegative(raw.w2Wages);
  const incomeTaxRatePercent = Math.min(60, clampNonNegative(raw.incomeTaxRatePercent));

  const ssWageBase = SS_WAGE_BASE_BY_YEAR[raw.taxYear] ?? 184500;
  const addlMedicareThreshold = ADDL_MEDICARE_THRESHOLD[raw.filingStatus] ?? 200000;

  const netBusinessProfit = Math.max(0, gross1099Income - businessExpenses);
  // IRS Schedule SE multiplies net Schedule C profit by 92.35% (1 - 7.65%)
  const taxableSeEarnings = netBusinessProfit * 0.9235;

  const remainingSsBase = Math.max(0, ssWageBase - w2Wages);
  const socialSecurityTax = Math.min(taxableSeEarnings, remainingSsBase) * 0.124;
  const medicareTax = taxableSeEarnings * 0.029;
  const baseSeTax = socialSecurityTax + medicareTax;

  // Additional 0.9% Medicare tax on combined SE earnings + W-2 wages above filing threshold
  const combinedEarned = w2Wages + taxableSeEarnings;
  const excessOverThreshold = Math.max(0, combinedEarned - addlMedicareThreshold);
  const seSubjectToAddlMedicare = Math.min(taxableSeEarnings, excessOverThreshold);
  const additionalMedicareTax = seSubjectToAddlMedicare * 0.009;

  const totalSeTax = baseSeTax + additionalMedicareTax;
  // IRS Form 1040 Schedule 1 allows deducting 50% of base SE tax (12.4% + 2.9%)
  const halfSeDeduction = baseSeTax * 0.5;

  const estimatedIncomeTaxableBase = Math.max(0, netBusinessProfit - halfSeDeduction);
  const estimatedIncomeTax = estimatedIncomeTaxableBase * (incomeTaxRatePercent / 100);
  const totalEstimatedTax = totalSeTax + estimatedIncomeTax;

  const quarterlySeOnly = totalSeTax / 4;
  const quarterlyTotalEstimated = totalEstimatedTax / 4;

  const estimatedTakeHomeAnnual = Math.max(0, netBusinessProfit - totalEstimatedTax);
  const estimatedTakeHomeMonthly = estimatedTakeHomeAnnual / 12;

  const effectiveSeTaxRate = netBusinessProfit > 0 ? (totalSeTax / netBusinessProfit) * 100 : 0;
  const effectiveTotalTaxRate =
    netBusinessProfit > 0 ? (totalEstimatedTax / netBusinessProfit) * 100 : 0;

  const barDenom = Math.max(gross1099Income, 0.01);
  const costBreakdown: BreakdownSegment[] = [
    {
      label: 'Net Take-Home',
      amount: estimatedTakeHomeAnnual,
      percent: (estimatedTakeHomeAnnual / barDenom) * 100,
      colorClass: 'bg-emerald-500',
    },
    {
      label: 'SE Tax (15.3%)',
      amount: totalSeTax,
      percent: (totalSeTax / barDenom) * 100,
      colorClass: 'bg-sky-500',
    },
    {
      label: 'Est. Income Tax',
      amount: estimatedIncomeTax,
      percent: (estimatedIncomeTax / barDenom) * 100,
      colorClass: 'bg-amber-500',
    },
    {
      label: 'Business Expenses',
      amount: Math.min(gross1099Income, businessExpenses),
      percent: (Math.min(gross1099Income, businessExpenses) / barDenom) * 100,
      colorClass: 'bg-slate-700',
    },
  ];

  return {
    ssWageBase,
    addlMedicareThreshold,
    netBusinessProfit,
    taxableSeEarnings,
    remainingSsBase,
    socialSecurityTax,
    medicareTax,
    additionalMedicareTax,
    baseSeTax,
    totalSeTax,
    halfSeDeduction,
    estimatedIncomeTaxableBase,
    estimatedIncomeTax,
    totalEstimatedTax,
    quarterlySeOnly,
    quarterlyTotalEstimated,
    estimatedTakeHomeAnnual,
    estimatedTakeHomeMonthly,
    effectiveSeTaxRate,
    effectiveTotalTaxRate,
    costBreakdown,
  };
}

export function formatSelfEmploymentTaxSummary(
  input: SelfEmploymentTaxInput,
  result: SelfEmploymentTaxResult,
  brandName: string
): string {
  return [
    `US 1099 Self-Employment Tax Estimate (${brandName})`,
    `----------------------------------------`,
    `Tax Year: ${input.taxYear} | SS Wage Base: ${formatUSD(result.ssWageBase)}`,
    `Gross 1099 Income: ${formatUSD(input.gross1099Income)}`,
    `Business Expenses: -${formatUSD(input.businessExpenses)}`,
    `Net Schedule C Profit: ${formatUSD(result.netBusinessProfit)}`,
    `Taxable SE Earnings (92.35%): ${formatUSD(result.taxableSeEarnings)}`,
    ``,
    `Social Security Tax (12.4%): ${formatUSD(result.socialSecurityTax)}`,
    `Medicare Tax (2.9%): ${formatUSD(result.medicareTax)}`,
    ...(result.additionalMedicareTax > 0
      ? [`Additional Medicare Tax (0.9%): ${formatUSD(result.additionalMedicareTax)}`]
      : []),
    `Total Self-Employment Tax: ${formatUSD(result.totalSeTax)} (${formatPercent(result.effectiveSeTaxRate)} eff.)`,
    `Half-SE Tax Deduction (50%): ${formatUSD(result.halfSeDeduction)}`,
    `Est. Income Tax (${input.incomeTaxRatePercent}%): ${formatUSD(result.estimatedIncomeTax)}`,
    `----------------------------------------`,
    `Total Estimated Annual Tax: ${formatUSD(result.totalEstimatedTax)}`,
    `Quarterly Estimated Payment (÷ 4): ${formatUSD(result.quarterlyTotalEstimated)} / quarter`,
    `Estimated Annual Take-Home: ${formatUSD(result.estimatedTakeHomeAnnual)}`,
  ].join('\n');
}
