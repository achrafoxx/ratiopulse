import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  calculateLtvCac,
  formatLtvCacSummary,
  type LtvBusinessModel,
  type LtvHealthStatus,
} from '@/lib/calculators/ltvCac';
import { siteConfig } from '@/lib/config';
import { copyToClipboard, formatPercent, formatUSD, safeNum } from '@/lib/format';
import BreakdownBar from '@/components/tools/BreakdownBar';
import CalculatorField from '@/components/tools/CalculatorField';
import type { ToolDefinition } from '@/types/tool';

interface LtvCacCalculatorProps {
  tool: ToolDefinition;
}

interface FormState {
  model: LtvBusinessModel;
  averageOrderValue: string;
  purchasesPerYear: string;
  retentionYears: string;
  monthlyArpu: string;
  monthlyChurnPercent: string;
  grossMarginPercent: string;
  marketingAndSalesSpend: string;
  newCustomersAcquired: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    model: defaults.model === 'saas' ? 'saas' : 'ecommerce',
    averageOrderValue: String(defaults.averageOrderValue ?? 78),
    purchasesPerYear: String(defaults.purchasesPerYear ?? 2.4),
    retentionYears: String(defaults.retentionYears ?? 2.5),
    monthlyArpu: String(defaults.monthlyArpu ?? 89),
    monthlyChurnPercent: String(defaults.monthlyChurnPercent ?? 4.0),
    grossMarginPercent: String(defaults.grossMarginPercent ?? 62),
    marketingAndSalesSpend: String(defaults.marketingAndSalesSpend ?? 14000),
    newCustomersAcquired: String(defaults.newCustomersAcquired ?? 200),
  };
}

const HEALTH_STYLE: Record<LtvHealthStatus, { cardClass: string; textClass: string }> = {
  critical: {
    cardClass: 'border-rose-200 bg-rose-50/70',
    textClass: 'text-rose-700',
  },
  caution: {
    cardClass: 'border-amber-200 bg-amber-50/70',
    textClass: 'text-amber-700',
  },
  healthy: {
    cardClass: 'border-emerald-200 bg-emerald-50/70',
    textClass: 'text-emerald-700',
  },
  'under-investing': {
    cardClass: 'border-sky-200 bg-sky-50/70',
    textClass: 'text-sky-700',
  },
};

export default function LtvCacCalculator({ tool }: LtvCacCalculatorProps) {
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [copied, setCopied] = useState(false);

  const numericInput = useMemo(
    () => ({
      model: form.model,
      averageOrderValue: safeNum(form.averageOrderValue),
      purchasesPerYear: safeNum(form.purchasesPerYear),
      retentionYears: safeNum(form.retentionYears),
      monthlyArpu: safeNum(form.monthlyArpu),
      monthlyChurnPercent: safeNum(form.monthlyChurnPercent, 4),
      grossMarginPercent: safeNum(form.grossMarginPercent),
      marketingAndSalesSpend: safeNum(form.marketingAndSalesSpend),
      newCustomersAcquired: Math.max(1, Math.round(safeNum(form.newCustomersAcquired, 1))),
    }),
    [form]
  );

  const result = useMemo(() => calculateLtvCac(numericInput), [numericInput]);
  const healthColors = HEALTH_STYLE[result.healthStatus];

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatLtvCacSummary(numericInput, result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      aria-label="LTV to CAC Ratio Calculator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            Customer Lifetime Value &amp; CAC Inputs
          </h2>
          <p className="text-xs text-slate-500">
            Calculates gross-margin-adjusted LTV, CAC, ratio health score, and payback months.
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
          <div className="min-w-0">
            <span className="block text-xs font-semibold text-slate-700">Business Model</span>
            <div className="mt-1.5 grid grid-cols-1 gap-1 rounded-lg border border-slate-300 bg-slate-50 p-1 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, model: 'ecommerce' }))}
                className={`min-h-[36px] rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  form.model === 'ecommerce'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                E-commerce / DTC
              </button>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, model: 'saas' }))}
                className={`min-h-[36px] rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  form.model === 'saas'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                SaaS / Subscription
              </button>
            </div>
          </div>

          {form.model === 'ecommerce' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CalculatorField
                id="ltv-aov"
                label="Average Order Value (AOV)"
                prefix="$"
                value={form.averageOrderValue}
                onChange={(v) => setForm((p) => ({ ...p, averageOrderValue: v }))}
              />
              <CalculatorField
                id="ltv-freq"
                label="Orders per Year / Customer"
                step="0.1"
                value={form.purchasesPerYear}
                onChange={(v) => setForm((p) => ({ ...p, purchasesPerYear: v }))}
              />
              <CalculatorField
                id="ltv-years"
                label="Avg. Customer Lifespan (Years)"
                step="0.5"
                value={form.retentionYears}
                onChange={(v) => setForm((p) => ({ ...p, retentionYears: v }))}
              />
              <CalculatorField
                id="ltv-margin-ec"
                label="Gross Margin %"
                suffix="%"
                step="1"
                value={form.grossMarginPercent}
                onChange={(v) => setForm((p) => ({ ...p, grossMarginPercent: v }))}
                hint="After COGS & fulfillment"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CalculatorField
                id="ltv-arpu"
                label="Monthly ARPU / MRR per User"
                prefix="$"
                value={form.monthlyArpu}
                onChange={(v) => setForm((p) => ({ ...p, monthlyArpu: v }))}
              />
              <CalculatorField
                id="ltv-churn"
                label="Monthly Customer Churn %"
                suffix="%"
                step="0.25"
                value={form.monthlyChurnPercent}
                onChange={(v) => setForm((p) => ({ ...p, monthlyChurnPercent: v }))}
                hint={`Avg lifespan: ${result.customerLifespanMonths.toFixed(1)} months`}
              />
              <div className="sm:col-span-2">
                <CalculatorField
                  id="ltv-margin-saas"
                  label="Gross Margin % (After Hosting &amp; Support)"
                  suffix="%"
                  step="1"
                  value={form.grossMarginPercent}
                  onChange={(v) => setForm((p) => ({ ...p, grossMarginPercent: v }))}
                />
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Customer Acquisition Cost (CAC) Inputs
            </p>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CalculatorField
                id="ltv-spend"
                label="Marketing &amp; Sales Spend"
                prefix="$"
                step="500"
                value={form.marketingAndSalesSpend}
                onChange={(v) => setForm((p) => ({ ...p, marketingAndSalesSpend: v }))}
              />
              <CalculatorField
                id="ltv-customers"
                label="New Customers Acquired"
                step="1"
                min="1"
                value={form.newCustomersAcquired}
                onChange={(v) => setForm((p) => ({ ...p, newCustomersAcquired: v }))}
              />
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="min-w-0 flex flex-col justify-between space-y-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 xl:col-span-6">
          <div className="min-w-0 space-y-4">
            {/* Primary KPIs */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <div className={`min-w-0 rounded-xl border p-4 ${healthColors.cardClass}`}>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  LTV : CAC Ratio
                </p>
                <p
                  className={`mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words ${healthColors.textClass}`}
                >
                  {result.ltvToCacRatio.toFixed(2)} : 1
                </p>
                <p className="mt-1 text-[11px] font-semibold text-slate-700">3.0:1+ target</p>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  CAC Payback Period
                </p>
                <p className="mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words text-slate-900">
                  {result.cacPaybackMonths.toFixed(1)}
                  <span className="ml-1 text-base font-semibold text-slate-600">mos</span>
                </p>
                <p className="mt-1 text-[11px] font-medium tabular-nums text-slate-500">
                  Time to recover {formatUSD(result.cac)}
                </p>
              </div>
            </div>

            {/* Health Banner */}
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-800">
              Benchmark Diagnosis: <span className={healthColors.textClass}>{result.healthHeadline}</span>
            </div>

            {/* Itemized Unit Economics */}
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Unit Economics Breakdown
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    Gross Lifetime Revenue ({result.customerLifespanMonths.toFixed(0)} mos)
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">
                    {formatUSD(result.grossRevenueLtv)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    Net Margin LTV ({formatPercent(numericInput.grossMarginPercent, 0)} margin)
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-bold tabular-nums text-slate-900">
                    {formatUSD(result.netMarginLtv)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Customer Acquisition Cost (CAC)</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.cac)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-2">
                  <dt className="min-w-0 font-bold text-slate-900">Net Lifetime Profit / Customer</dt>
                  <dd
                    className={`shrink-0 whitespace-nowrap font-bold tabular-nums ${
                      result.netProfitPerCustomer >= 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {formatUSD(result.netProfitPerCustomer)}
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-dashed border-slate-200 pt-2 text-xs text-slate-500">
                  <dt className="min-w-0">Total Cohort Net Value ({numericInput.newCustomersAcquired} customers)</dt>
                  <dd className="shrink-0 whitespace-nowrap font-bold tabular-nums text-slate-800">
                    {formatUSD(result.cohortNetProfit)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <BreakdownBar segments={result.costBreakdown} title="Per-Customer Lifetime Revenue Split" />
        </div>
      </div>
    </section>
  );
}
