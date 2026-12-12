import { useMemo, useState } from 'react';
import { CalendarDays, Check, Copy, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  calculateQuarterlyTax,
  formatQuarterlyTaxSummary,
  type QuarterlyFilingStatus,
  type QuarterlyTaxYear,
} from '@/lib/calculators/quarterlyTax';
import { siteConfig } from '@/lib/config';
import { copyToClipboard, formatUSD, safeNum } from '@/lib/format';
import BreakdownBar from '@/components/tools/BreakdownBar';
import CalculatorField from '@/components/tools/CalculatorField';
import type { ToolDefinition } from '@/types/tool';

interface QuarterlyTaxCalculatorProps {
  tool: ToolDefinition;
}

interface FormState {
  taxYear: QuarterlyTaxYear;
  filingStatus: QuarterlyFilingStatus;
  priorYearAgi: string;
  priorYearTotalTax: string;
  projectedCurrentYearTax: string;
  expectedW2Withholding: string;
  estimatedPaidYtd: string;
  remainingQuarters: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    taxYear: defaults.taxYear === '2025' ? '2025' : '2026',
    filingStatus: (['single', 'mfj', 'hoh', 'mfs'].includes(String(defaults.filingStatus))
      ? String(defaults.filingStatus)
      : 'single') as QuarterlyFilingStatus,
    priorYearAgi: String(defaults.priorYearAgi ?? 115000),
    priorYearTotalTax: String(defaults.priorYearTotalTax ?? 18500),
    projectedCurrentYearTax: String(defaults.projectedCurrentYearTax ?? 26000),
    expectedW2Withholding: String(defaults.expectedW2Withholding ?? 0),
    estimatedPaidYtd: String(defaults.estimatedPaidYtd ?? 0),
    remainingQuarters: String(defaults.remainingQuarters ?? 4),
  };
}

export default function QuarterlyTaxCalculator({ tool }: QuarterlyTaxCalculatorProps) {
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [copied, setCopied] = useState(false);

  const numericInput = useMemo(
    () => ({
      taxYear: form.taxYear,
      filingStatus: form.filingStatus,
      priorYearAgi: safeNum(form.priorYearAgi),
      priorYearTotalTax: safeNum(form.priorYearTotalTax),
      projectedCurrentYearTax: safeNum(form.projectedCurrentYearTax),
      expectedW2Withholding: safeNum(form.expectedW2Withholding),
      estimatedPaidYtd: safeNum(form.estimatedPaidYtd),
      remainingQuarters: Math.min(4, Math.max(1, Math.round(safeNum(form.remainingQuarters, 4)))),
    }),
    [form]
  );

  const result = useMemo(() => calculateQuarterlyTax(numericInput), [numericInput]);

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatQuarterlyTaxSummary(numericInput, result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      aria-label="US Quarterly Estimated Tax and Safe Harbor Calculator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            IRS Form 1040-ES &amp; Safe Harbor Inputs
          </h2>
          <p className="text-xs text-slate-500">
            Compares 90% current-year tax vs. 100%/110% prior-year Safe Harbor automatically.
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
              <label htmlFor="qt-year" className="block text-xs font-semibold text-slate-700">
                Tax Year
              </label>
              <select
                id="qt-year"
                value={form.taxYear}
                onChange={(e) =>
                  setForm((p) => ({ ...p, taxYear: e.target.value as QuarterlyTaxYear }))
                }
                className="ui-select mt-1.5 min-h-[42px] w-full truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
              >
                <option value="2026">2026 Tax Year</option>
                <option value="2025">2025 Tax Year</option>
              </select>
            </div>

            <div className="min-w-0">
              <label htmlFor="qt-status" className="block text-xs font-semibold text-slate-700">
                IRS Filing Status
              </label>
              <select
                id="qt-status"
                value={form.filingStatus}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    filingStatus: e.target.value as QuarterlyFilingStatus,
                  }))
                }
                className="ui-select mt-1.5 min-h-[42px] w-full truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
              >
                <option value="single">Single</option>
                <option value="mfj">Married Filing Jointly</option>
                <option value="hoh">Head of Household</option>
                <option value="mfs">Married Filing Separately</option>
              </select>
              <p className="mt-1 text-[11px] text-slate-500">
                110% rule above {form.filingStatus === 'mfs' ? '$75k' : '$150k'} prior AGI
              </p>
            </div>

            <CalculatorField
              id="qt-prior-agi"
              label="Prior-Year AGI (Form 1040 Line 11)"
              prefix="$"
              step="1000"
              value={form.priorYearAgi}
              onChange={(v) => setForm((p) => ({ ...p, priorYearAgi: v }))}
              hint={`Safe Harbor multiplier: ${result.priorYearMultiplierPercent}%`}
            />
            <CalculatorField
              id="qt-prior-tax"
              label="Prior-Year Total Tax (Line 24)"
              prefix="$"
              step="500"
              value={form.priorYearTotalTax}
              onChange={(v) => setForm((p) => ({ ...p, priorYearTotalTax: v }))}
            />
            <CalculatorField
              id="qt-curr-tax"
              label="Projected Current-Year Total Tax"
              prefix="$"
              step="500"
              value={form.projectedCurrentYearTax}
              onChange={(v) => setForm((p) => ({ ...p, projectedCurrentYearTax: v }))}
              hint="Federal income + 15.3% SE tax"
            />
            <CalculatorField
              id="qt-w2"
              label="Expected W-2 Federal Withholding"
              prefix="$"
              step="500"
              value={form.expectedW2Withholding}
              onChange={(v) => setForm((p) => ({ ...p, expectedW2Withholding: v }))}
            />
            <CalculatorField
              id="qt-ytd"
              label="Estimated Tax Already Paid YTD"
              prefix="$"
              step="250"
              value={form.estimatedPaidYtd}
              onChange={(v) => setForm((p) => ({ ...p, estimatedPaidYtd: v }))}
            />
            <div className="min-w-0">
              <label htmlFor="qt-rem" className="block text-xs font-semibold text-slate-700">
                Remaining Installments
              </label>
              <select
                id="qt-rem"
                value={form.remainingQuarters}
                onChange={(e) => setForm((p) => ({ ...p, remainingQuarters: e.target.value }))}
                className="ui-select mt-1.5 min-h-[42px] w-full truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
              >
                <option value="4">4 Quarters (Full Year)</option>
                <option value="3">3 Quarters Remaining</option>
                <option value="2">2 Quarters Remaining</option>
                <option value="1">1 Quarter (Q4 Final)</option>
              </select>
            </div>
          </div>

          {/* IRS Deadlines Table */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <CalendarDays className="h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
              {form.taxYear} IRS Form 1040-ES Payment Deadlines
            </div>
            <div className="mt-3 space-y-1.5 text-xs">
              {result.deadlines.map((d) => (
                <div
                  key={d.quarter}
                  className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 rounded-lg border border-slate-200 bg-white px-3 py-2"
                >
                  <span className="min-w-0 font-bold text-slate-900">
                    {d.quarter}{' '}
                    <span className="font-normal text-slate-500">({d.period})</span>
                  </span>
                  <span className="shrink-0 whitespace-nowrap font-semibold text-sky-800">
                    {d.dueDate}
                  </span>
                </div>
              ))}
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
                  Safe Harbor / Quarter
                </p>
                <p className="mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words text-emerald-800">
                  {formatUSD(result.quarterlySafeHarborPayment)}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                  Penalty-free IRS floor
                </p>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Full-Tax / Quarter
                </p>
                <p className="mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words text-slate-900">
                  {formatUSD(result.quarterlyFullCatchUpPayment)}
                </p>
                <p className="mt-1 text-[11px] font-medium text-slate-500">
                  Zero balance due Apr 15
                </p>
              </div>
            </div>

            {/* Safe Harbor Rule Callout */}
            <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-slate-700">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
              <div className="min-w-0">
                {result.underThousandExempt ? (
                  <span>
                    <strong>Under-$1,000 Exemption:</strong> Because your unpaid current-year tax
                    after W-2 withholding is below $1,000, IRS estimated tax payments are generally
                    not required to avoid penalties.
                  </span>
                ) : (
                  <span>
                    <strong>Active IRS Safe Harbor Rule: </strong>
                    {result.winningSafeHarborRule === 'prior-year'
                      ? `${result.priorYearMultiplierPercent}% of Prior-Year Tax (${formatUSD(result.priorYearSafeHarborAnnual)}) is lower than 90% of Current-Year Tax (${formatUSD(result.currentYearSafeHarborAnnual)}).`
                      : `90% of Current-Year Tax (${formatUSD(result.currentYearSafeHarborAnnual)}) is lower than ${result.priorYearMultiplierPercent}% of Prior-Year Tax (${formatUSD(result.priorYearSafeHarborAnnual)}).`}
                  </span>
                )}
              </div>
            </div>

            {/* Itemized Safe Harbor Summary */}
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Annual Safe Harbor Breakdown
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    Prior-Year Safe Harbor ({result.priorYearMultiplierPercent}%)
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">
                    {formatUSD(result.priorYearSafeHarborAnnual)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">90% Current-Year Tax Rule</dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">
                    {formatUSD(result.currentYearSafeHarborAnnual)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">W-2 Withholding + Paid YTD</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-emerald-700">
                    -{formatUSD(result.totalCreditsAndPaid)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Remaining Safe Harbor Due</dt>
                  <dd className="shrink-0 whitespace-nowrap font-bold tabular-nums text-slate-900">
                    {formatUSD(result.remainingSafeHarborDue)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-2">
                  <dt className="min-w-0 font-bold text-slate-900">
                    Est. Balance Due Next April 15 (if Safe Harbor only)
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-bold tabular-nums text-amber-700">
                    {formatUSD(result.projectedAprilBalanceIfSafeHarborOnly)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <BreakdownBar segments={result.costBreakdown} title="Projected Annual Tax Coverage" />
        </div>
      </div>
    </section>
  );
}
