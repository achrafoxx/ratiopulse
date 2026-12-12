import { useMemo, useState } from 'react';
import { CalendarDays, Check, Copy, RotateCcw } from 'lucide-react';
import {
  calculateSelfEmploymentTax,
  formatSelfEmploymentTaxSummary,
  type FilingStatus,
  type TaxYear,
} from '@/lib/calculators/selfEmploymentTax';
import { siteConfig } from '@/lib/config';
import { copyToClipboard, formatPercent, formatUSD, safeNum } from '@/lib/format';
import BreakdownBar from '@/components/tools/BreakdownBar';
import CalculatorField from '@/components/tools/CalculatorField';
import type { ToolDefinition } from '@/types/tool';

interface SelfEmploymentTaxCalculatorProps {
  tool: ToolDefinition;
}

interface FormState {
  taxYear: TaxYear;
  filingStatus: FilingStatus;
  gross1099Income: string;
  businessExpenses: string;
  w2Wages: string;
  incomeTaxRatePercent: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    taxYear: defaults.taxYear === '2025' ? '2025' : '2026',
    filingStatus: (['single', 'mfj', 'mfs', 'hoh'].includes(String(defaults.filingStatus))
      ? String(defaults.filingStatus)
      : 'single') as FilingStatus,
    gross1099Income: String(defaults.gross1099Income ?? 95000),
    businessExpenses: String(defaults.businessExpenses ?? 12000),
    w2Wages: String(defaults.w2Wages ?? 0),
    incomeTaxRatePercent: String(defaults.incomeTaxRatePercent ?? 15),
  };
}

export default function SelfEmploymentTaxCalculator({ tool }: SelfEmploymentTaxCalculatorProps) {
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [copied, setCopied] = useState(false);

  const numericInput = useMemo(
    () => ({
      taxYear: form.taxYear,
      filingStatus: form.filingStatus,
      gross1099Income: safeNum(form.gross1099Income),
      businessExpenses: safeNum(form.businessExpenses),
      w2Wages: safeNum(form.w2Wages),
      incomeTaxRatePercent: safeNum(form.incomeTaxRatePercent),
    }),
    [form]
  );

  const result = useMemo(() => calculateSelfEmploymentTax(numericInput), [numericInput]);

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatSelfEmploymentTaxSummary(numericInput, result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      aria-label="1099 Self-Employment Tax Estimator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            US 1099 Income &amp; IRS Schedule SE Inputs
          </h2>
          <p className="text-xs text-slate-500">
            Applies IRS 92.35% SE taxable factor, 15.3% FICA, 50% SE deduction, and quarterly
            split.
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
            <div className="min-w-0">
              <label htmlFor="se-tax-year" className="block text-xs font-semibold text-slate-700">
                US Tax Year
              </label>
              <select
                id="se-tax-year"
                value={form.taxYear}
                onChange={(e) => setForm((p) => ({ ...p, taxYear: e.target.value as TaxYear }))}
                className="ui-select mt-1.5 min-h-[42px] w-full truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
              >
                <option value="2026">2026 Tax Year</option>
                <option value="2025">2025 Tax Year</option>
              </select>
              <p className="mt-1 text-[11px] text-slate-500">
                SS wage cap: {form.taxYear === '2026' ? '$184,500' : '$176,100'}
              </p>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="se-filing-status"
                className="block text-xs font-semibold text-slate-700"
              >
                IRS Filing Status
              </label>
              <select
                id="se-filing-status"
                value={form.filingStatus}
                onChange={(e) =>
                  setForm((p) => ({ ...p, filingStatus: e.target.value as FilingStatus }))
                }
                className="ui-select mt-1.5 min-h-[42px] w-full truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
              >
                <option value="single">Single</option>
                <option value="mfj">Married Filing Jointly</option>
                <option value="hoh">Head of Household</option>
                <option value="mfs">Married Filing Separately</option>
              </select>
              <p className="mt-1 text-[11px] text-slate-500">
                0.9% Add&apos;l Medicare over{' '}
                {form.filingStatus === 'mfj'
                  ? '$250k'
                  : form.filingStatus === 'mfs'
                    ? '$125k'
                    : '$200k'}
              </p>
            </div>

            <CalculatorField
              id="se-gross"
              label="Annual Gross 1099 Income"
              prefix="$"
              step="100"
              value={form.gross1099Income}
              onChange={(v) => setForm((p) => ({ ...p, gross1099Income: v }))}
            />
            <CalculatorField
              id="se-expenses"
              label="Schedule C Business Expenses"
              prefix="$"
              step="100"
              value={form.businessExpenses}
              onChange={(v) => setForm((p) => ({ ...p, businessExpenses: v }))}
            />
            <CalculatorField
              id="se-w2"
              label="Other W-2 Wages (Optional)"
              prefix="$"
              step="500"
              value={form.w2Wages}
              onChange={(v) => setForm((p) => ({ ...p, w2Wages: v }))}
              hint="Offsets remaining Social Security cap"
            />
            <CalculatorField
              id="se-income-rate"
              label="Est. Effective Income Tax Rate"
              suffix="%"
              step="0.5"
              value={form.incomeTaxRatePercent}
              onChange={(v) => setForm((p) => ({ ...p, incomeTaxRatePercent: v }))}
              hint="Combined federal + state effective %"
            />
          </div>

          {/* IRS Quarterly Deadlines Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <CalendarDays className="h-4 w-4 text-sky-600" aria-hidden="true" />
              IRS Form 1040-ES Quarterly Due Dates
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-slate-600 sm:grid-cols-2">
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2">
                <span className="font-bold text-slate-900">Q1:</span> April 15
              </div>
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2">
                <span className="font-bold text-slate-900">Q2:</span> June 15
              </div>
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2">
                <span className="font-bold text-slate-900">Q3:</span> September 15
              </div>
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2">
                <span className="font-bold text-slate-900">Q4:</span> January 15 (Next Yr)
              </div>
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="min-w-0 flex flex-col justify-between space-y-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 xl:col-span-6">
          <div className="min-w-0 space-y-4">
            {/* Primary KPIs */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <div className="min-w-0 rounded-xl border border-sky-200 bg-sky-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Quarterly Payment (Total)
                </p>
                <p className="mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words text-sky-800">
                  {formatUSD(result.quarterlyTotalEstimated)}
                </p>
                <p className="mt-1 text-[11px] font-medium tabular-nums text-slate-600">
                  SE-only: {formatUSD(result.quarterlySeOnly)} / qtr
                </p>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Annual SE Tax
                </p>
                <p className="mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words text-slate-900">
                  {formatUSD(result.totalSeTax)}
                </p>
                <p className="mt-1 text-[11px] font-medium tabular-nums text-slate-500">
                  {formatPercent(result.effectiveSeTaxRate)} of net profit
                </p>
              </div>
            </div>

            {/* Secondary KPIs */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-2">
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500">50% SE Deduction</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-emerald-700">
                  {formatUSD(result.halfSeDeduction)}
                </p>
              </div>
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500">Est. Take-Home</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatUSD(result.estimatedTakeHomeAnnual)}
                </p>
              </div>
              <div className="col-span-2 min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 sm:col-span-1 xl:col-span-2">
                <p className="text-[11px] font-medium text-slate-500">Monthly Net</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatUSD(result.estimatedTakeHomeMonthly)}
                </p>
              </div>
            </div>

            {/* Itemized IRS Breakdown */}
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Schedule SE &amp; Income Tax Breakdown
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Net Schedule C Profit</dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">
                    {formatUSD(result.netBusinessProfit)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Taxable SE Base (92.35%)</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-slate-700">
                    {formatUSD(result.taxableSeEarnings)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Social Security (12.4%)</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.socialSecurityTax)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Medicare (2.9%)</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.medicareTax)}
                  </dd>
                </div>
                {result.additionalMedicareTax > 0 && (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="min-w-0 text-slate-600">Add&apos;l Medicare (0.9%)</dt>
                    <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                      -{formatUSD(result.additionalMedicareTax)}
                    </dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    Est. Income Tax ({safeNum(form.incomeTaxRatePercent)}%)
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.estimatedIncomeTax)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-2">
                  <dt className="min-w-0 font-bold text-slate-900">Total Estimated Annual Tax</dt>
                  <dd className="shrink-0 whitespace-nowrap text-right font-bold tabular-nums text-slate-900">
                    {formatUSD(result.totalEstimatedTax)} (
                    {formatPercent(result.effectiveTotalTaxRate, 1)})
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <BreakdownBar segments={result.costBreakdown} title="Annual 1099 Gross Income Split" />
        </div>
      </div>
    </section>
  );
}
