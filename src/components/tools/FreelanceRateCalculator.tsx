import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  calculateFreelanceRate,
  formatFreelanceRateSummary,
} from '@/lib/calculators/freelanceRate';
import { siteConfig } from '@/lib/config';
import { copyToClipboard, formatUSD, safeNum } from '@/lib/format';
import BreakdownBar from '@/components/tools/BreakdownBar';
import CalculatorField from '@/components/tools/CalculatorField';
import type { ToolDefinition } from '@/types/tool';

interface FreelanceRateCalculatorProps {
  tool: ToolDefinition;
}

interface FormState {
  targetAnnualTakeHome: string;
  annualBusinessExpenses: string;
  effectiveTaxRatePercent: string;
  vacationWeeksPerYear: string;
  holidaysAndSickDays: string;
  workHoursPerWeek: string;
  billableUtilizationPercent: string;
  projectEstimatedHours: string;
  projectBufferPercent: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    targetAnnualTakeHome: String(defaults.targetAnnualTakeHome ?? 95000),
    annualBusinessExpenses: String(defaults.annualBusinessExpenses ?? 8400),
    effectiveTaxRatePercent: String(defaults.effectiveTaxRatePercent ?? 28),
    vacationWeeksPerYear: String(defaults.vacationWeeksPerYear ?? 4),
    holidaysAndSickDays: String(defaults.holidaysAndSickDays ?? 10),
    workHoursPerWeek: String(defaults.workHoursPerWeek ?? 40),
    billableUtilizationPercent: String(defaults.billableUtilizationPercent ?? 65),
    projectEstimatedHours: String(defaults.projectEstimatedHours ?? 35),
    projectBufferPercent: String(defaults.projectBufferPercent ?? 15),
  };
}

export default function FreelanceRateCalculator({ tool }: FreelanceRateCalculatorProps) {
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [copied, setCopied] = useState(false);

  const numericInput = useMemo(
    () => ({
      targetAnnualTakeHome: safeNum(form.targetAnnualTakeHome),
      annualBusinessExpenses: safeNum(form.annualBusinessExpenses),
      effectiveTaxRatePercent: safeNum(form.effectiveTaxRatePercent),
      vacationWeeksPerYear: safeNum(form.vacationWeeksPerYear),
      holidaysAndSickDays: safeNum(form.holidaysAndSickDays),
      workHoursPerWeek: safeNum(form.workHoursPerWeek, 40),
      billableUtilizationPercent: safeNum(form.billableUtilizationPercent, 65),
      projectEstimatedHours: safeNum(form.projectEstimatedHours),
      projectBufferPercent: safeNum(form.projectBufferPercent),
    }),
    [form]
  );

  const result = useMemo(() => calculateFreelanceRate(numericInput), [numericInput]);

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatFreelanceRateSummary(numericInput, result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      aria-label="Freelance Hourly and Project Rate Calculator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            Income Goal, Billable Hours &amp; Project Scope
          </h2>
          <p className="text-xs text-slate-500">
            Factors in 1099 taxes, software/health overhead, PTO, and non-billable admin time.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Summary
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid gap-6 p-4 sm:p-6 xl:grid-cols-12">
        {/* Left: Inputs */}
        <div className="min-w-0 space-y-5 xl:col-span-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CalculatorField
              id="fr-take-home"
              label="Target Annual Net Take-Home"
              prefix="$"
              step="1000"
              value={form.targetAnnualTakeHome}
              onChange={(v) => setForm((p) => ({ ...p, targetAnnualTakeHome: v }))}
              hint="After-tax personal cash goal"
            />
            <CalculatorField
              id="fr-expenses"
              label="Annual Business Expenses"
              prefix="$"
              step="100"
              value={form.annualBusinessExpenses}
              onChange={(v) => setForm((p) => ({ ...p, annualBusinessExpenses: v }))}
              hint="Software, health, gear, fees"
            />
            <CalculatorField
              id="fr-tax-pct"
              label="Est. Combined 1099 Tax Rate"
              suffix="%"
              step="1"
              value={form.effectiveTaxRatePercent}
              onChange={(v) => setForm((p) => ({ ...p, effectiveTaxRatePercent: v }))}
              hint="SE 15.3% + federal/state income"
            />
            <CalculatorField
              id="fr-vacation"
              label="Vacation Weeks / Year"
              step="0.5"
              value={form.vacationWeeksPerYear}
              onChange={(v) => setForm((p) => ({ ...p, vacationWeeksPerYear: v }))}
            />
            <CalculatorField
              id="fr-holidays"
              label="Holidays &amp; Sick Days / Year"
              step="1"
              value={form.holidaysAndSickDays}
              onChange={(v) => setForm((p) => ({ ...p, holidaysAndSickDays: v }))}
              hint="5 days = 1 workweek"
            />
            <CalculatorField
              id="fr-work-hours"
              label="Total Work Hours / Week"
              step="1"
              value={form.workHoursPerWeek}
              onChange={(v) => setForm((p) => ({ ...p, workHoursPerWeek: v }))}
            />
            <div className="sm:col-span-2">
              <CalculatorField
                id="fr-utilization"
                label="Billable Utilization % (Client-Billed Time vs. Admin/Sales)"
                suffix="%"
                step="1"
                value={form.billableUtilizationPercent}
                onChange={(v) => setForm((p) => ({ ...p, billableUtilizationPercent: v }))}
                hint={`Equals ${result.billableHoursPerWeek.toFixed(1)} billable hrs/wk across ${result.workingWeeksPerYear.toFixed(1)} working weeks (${Math.round(result.annualBillableHours)} hrs/yr)`}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Fixed-Fee Project Quote Builder
            </p>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CalculatorField
                id="fr-proj-hours"
                label="Estimated Project Hours"
                step="1"
                value={form.projectEstimatedHours}
                onChange={(v) => setForm((p) => ({ ...p, projectEstimatedHours: v }))}
              />
              <CalculatorField
                id="fr-proj-buffer"
                label="Revision / Scope Buffer %"
                suffix="%"
                step="5"
                value={form.projectBufferPercent}
                onChange={(v) => setForm((p) => ({ ...p, projectBufferPercent: v }))}
              />
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="min-w-0 flex flex-col justify-between space-y-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 xl:col-span-6">
          <div className="min-w-0 space-y-4">
            {/* Primary KPIs */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <div className="min-w-0 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Min. Viable Hourly Rate
                </p>
                <p className="mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words text-emerald-800">
                  {formatUSD(result.minimumHourlyRate)}
                  <span className="text-sm font-semibold text-emerald-700">/hr</span>
                </p>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Fixed Project Quote
                </p>
                <p className="mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words text-slate-900">
                  {formatUSD(result.recommendedProjectQuote)}
                </p>
                <p className="mt-1 text-[11px] font-medium tabular-nums text-slate-500">
                  {result.projectBufferedHours.toFixed(1)} buffered hrs
                </p>
              </div>
            </div>

            {/* Secondary KPIs */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-2">
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500">Full-Day Rate (8h)</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatUSD(result.recommendedDayRate)}
                </p>
              </div>
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500">Weekly Retainer</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatUSD(result.weeklyRetainerRate)}
                </p>
              </div>
              <div className="col-span-2 min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 sm:col-span-1 xl:col-span-2">
                <p className="text-[11px] font-medium text-slate-500">Billable Hrs / Yr</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {Math.round(result.annualBillableHours)} hrs
                </p>
              </div>
            </div>

            {/* Annual Revenue Targets */}
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Annual Revenue &amp; Tax Breakdown
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Required Gross Annual Revenue</dt>
                  <dd className="shrink-0 whitespace-nowrap font-bold tabular-nums text-slate-900">
                    {formatUSD(result.requiredGrossAnnualRevenue)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Annual Business Expenses</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(numericInput.annualBusinessExpenses)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    Est. 1099 Tax Reserve ({safeNum(form.effectiveTaxRatePercent)}%)
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.estimatedAnnualTaxes)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-2">
                  <dt className="min-w-0 font-bold text-slate-900">Target Net Take-Home Pay</dt>
                  <dd className="shrink-0 whitespace-nowrap font-bold tabular-nums text-emerald-700">
                    {formatUSD(numericInput.targetAnnualTakeHome)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <BreakdownBar segments={result.costBreakdown} title="Annual Gross Revenue Split" />
        </div>
      </div>
    </section>
  );
}
