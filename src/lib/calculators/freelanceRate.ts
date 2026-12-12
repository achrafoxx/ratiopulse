import { clampNonNegative, formatPercent, formatUSD } from '../format.ts';
import type { BreakdownSegment } from '../../types/tool.ts';

export interface FreelanceRateInput {
  targetAnnualTakeHome: number;
  annualBusinessExpenses: number;
  effectiveTaxRatePercent: number;
  vacationWeeksPerYear: number;
  holidaysAndSickDays: number;
  workHoursPerWeek: number;
  billableUtilizationPercent: number;
  projectEstimatedHours: number;
  projectBufferPercent: number;
}

export interface FreelanceRateResult {
  preTaxNetProfitNeeded: number;
  estimatedAnnualTaxes: number;
  requiredGrossAnnualRevenue: number;
  workingWeeksPerYear: number;
  billableHoursPerWeek: number;
  annualBillableHours: number;
  minimumHourlyRate: number;
  recommendedDayRate: number;
  weeklyRetainerRate: number;
  projectBufferedHours: number;
  recommendedProjectQuote: number;
  w2EquivalentSalary: number;
  costBreakdown: BreakdownSegment[];
}

export function calculateFreelanceRate(raw: FreelanceRateInput): FreelanceRateResult {
  const targetAnnualTakeHome = clampNonNegative(raw.targetAnnualTakeHome);
  const annualBusinessExpenses = clampNonNegative(raw.annualBusinessExpenses);
  const effectiveTaxRatePercent = Math.min(75, clampNonNegative(raw.effectiveTaxRatePercent));
  const vacationWeeksPerYear = Math.min(48, clampNonNegative(raw.vacationWeeksPerYear));
  const holidaysAndSickDays = Math.min(100, clampNonNegative(raw.holidaysAndSickDays));
  const workHoursPerWeek = Math.min(100, Math.max(1, clampNonNegative(raw.workHoursPerWeek || 40)));
  const billableUtilizationPercent = Math.min(
    100,
    Math.max(5, clampNonNegative(raw.billableUtilizationPercent || 60))
  );
  const projectEstimatedHours = clampNonNegative(raw.projectEstimatedHours);
  const projectBufferPercent = Math.min(200, clampNonNegative(raw.projectBufferPercent));

  const taxRatio = effectiveTaxRatePercent / 100;
  const keepRatio = Math.max(0.1, 1 - taxRatio);

  const preTaxNetProfitNeeded = targetAnnualTakeHome / keepRatio;
  const estimatedAnnualTaxes = Math.max(0, preTaxNetProfitNeeded - targetAnnualTakeHome);
  const requiredGrossAnnualRevenue = preTaxNetProfitNeeded + annualBusinessExpenses;

  const workingWeeksPerYear = Math.max(
    1,
    52 - vacationWeeksPerYear - holidaysAndSickDays / 5
  );
  const billableHoursPerWeek = workHoursPerWeek * (billableUtilizationPercent / 100);
  const annualBillableHours = Math.max(1, workingWeeksPerYear * billableHoursPerWeek);

  const minimumHourlyRate = requiredGrossAnnualRevenue / annualBillableHours;
  const recommendedDayRate = minimumHourlyRate * 8;
  const weeklyRetainerRate = minimumHourlyRate * billableHoursPerWeek;

  const projectBufferedHours = projectEstimatedHours * (1 + projectBufferPercent / 100);
  const recommendedProjectQuote = projectBufferedHours * minimumHourlyRate;

  // Approximate W-2 salary equivalent (where employer covers 7.65% FICA, PTO, and overhead)
  const w2EquivalentSalary = preTaxNetProfitNeeded * 0.9235;

  const barDenom = Math.max(requiredGrossAnnualRevenue, 0.01);
  const costBreakdown: BreakdownSegment[] = [
    {
      label: 'Net Take-Home Pay',
      amount: targetAnnualTakeHome,
      percent: (targetAnnualTakeHome / barDenom) * 100,
      colorClass: 'bg-emerald-500',
    },
    {
      label: 'SE & Income Taxes',
      amount: estimatedAnnualTaxes,
      percent: (estimatedAnnualTaxes / barDenom) * 100,
      colorClass: 'bg-sky-500',
    },
    {
      label: 'Business Overhead',
      amount: annualBusinessExpenses,
      percent: (annualBusinessExpenses / barDenom) * 100,
      colorClass: 'bg-slate-700',
    },
  ];

  return {
    preTaxNetProfitNeeded,
    estimatedAnnualTaxes,
    requiredGrossAnnualRevenue,
    workingWeeksPerYear,
    billableHoursPerWeek,
    annualBillableHours,
    minimumHourlyRate,
    recommendedDayRate,
    weeklyRetainerRate,
    projectBufferedHours,
    recommendedProjectQuote,
    w2EquivalentSalary,
    costBreakdown,
  };
}

export function formatFreelanceRateSummary(
  input: FreelanceRateInput,
  result: FreelanceRateResult,
  brandName: string
): string {
  return [
    `US Freelance Rate & Quote Summary (${brandName})`,
    `----------------------------------------`,
    `Target Annual Take-Home: ${formatUSD(input.targetAnnualTakeHome)}`,
    `Annual Business Overhead: ${formatUSD(input.annualBusinessExpenses)}`,
    `Estimated Tax Reserve (${input.effectiveTaxRatePercent}%): ${formatUSD(result.estimatedAnnualTaxes)}`,
    `Required Gross Annual Revenue: ${formatUSD(result.requiredGrossAnnualRevenue)}`,
    ``,
    `Working Weeks / Year: ${result.workingWeeksPerYear.toFixed(1)} wks`,
    `Billable Hours / Week (${formatPercent(input.billableUtilizationPercent, 0)} util.): ${result.billableHoursPerWeek.toFixed(1)} hrs`,
    `Total Annual Billable Hours: ${Math.round(result.annualBillableHours)} hrs`,
    `----------------------------------------`,
    `Minimum Viable Hourly Rate: ${formatUSD(result.minimumHourlyRate)}/hr`,
    `Full-Day Rate (8 billable hrs): ${formatUSD(result.recommendedDayRate)}/day`,
    `Project Quote (${input.projectEstimatedHours}h + ${input.projectBufferPercent}% buffer): ${formatUSD(result.recommendedProjectQuote)}`,
  ].join('\n');
}
