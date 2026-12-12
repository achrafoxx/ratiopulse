import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  calculateRoas,
  formatRoasSummary,
  type MarginInputMode,
} from '@/lib/calculators/roas';
import { siteConfig } from '@/lib/config';
import { copyToClipboard, formatPercent, formatUSD, safeNum } from '@/lib/format';
import BreakdownBar from '@/components/tools/BreakdownBar';
import CalculatorField from '@/components/tools/CalculatorField';
import type { ToolDefinition } from '@/types/tool';

interface RoasCalculatorProps {
  tool: ToolDefinition;
}

interface FormState {
  marginMode: MarginInputMode;
  adSpend: string;
  adRevenue: string;
  cogsPercent: string;
  shippingPercent: string;
  paymentFeePercent: string;
  averageOrderValue: string;
  cogsDollar: string;
  fulfillmentDollar: string;
  paymentFeeDollar: string;
  targetNetMarginPercent: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    marginMode: defaults.marginMode === 'unit' ? 'unit' : 'percent',
    adSpend: String(defaults.adSpend ?? 2500),
    adRevenue: String(defaults.adRevenue ?? 8250),
    cogsPercent: String(defaults.cogsPercent ?? 28),
    shippingPercent: String(defaults.shippingPercent ?? 9),
    paymentFeePercent: String(defaults.paymentFeePercent ?? 3),
    averageOrderValue: String(defaults.averageOrderValue ?? 75),
    cogsDollar: String(defaults.cogsDollar ?? 21),
    fulfillmentDollar: String(defaults.fulfillmentDollar ?? 6.75),
    paymentFeeDollar: String(defaults.paymentFeeDollar ?? 2.25),
    targetNetMarginPercent: String(defaults.targetNetMarginPercent ?? 20),
  };
}

export default function RoasCalculator({ tool }: RoasCalculatorProps) {
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [copied, setCopied] = useState(false);

  const numericInput = useMemo(
    () => ({
      marginMode: form.marginMode,
      adSpend: safeNum(form.adSpend),
      adRevenue: safeNum(form.adRevenue),
      cogsPercent: safeNum(form.cogsPercent),
      shippingPercent: safeNum(form.shippingPercent),
      paymentFeePercent: safeNum(form.paymentFeePercent),
      averageOrderValue: safeNum(form.averageOrderValue),
      cogsDollar: safeNum(form.cogsDollar),
      fulfillmentDollar: safeNum(form.fulfillmentDollar),
      paymentFeeDollar: safeNum(form.paymentFeeDollar),
      targetNetMarginPercent: safeNum(form.targetNetMarginPercent),
    }),
    [form]
  );

  const result = useMemo(() => calculateRoas(numericInput), [numericInput]);

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatRoasSummary(numericInput, result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      aria-label="ROAS and Break-Even ROAS Calculator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">Ad Spend &amp; Margin Inputs</h2>
          <p className="text-xs text-slate-500">
            Instant ROAS, Break-Even ROAS, and Target ROAS in USD ($).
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
              id="roas-spend"
              label="Total Ad Spend"
              prefix="$"
              value={form.adSpend}
              onChange={(v) => setForm((p) => ({ ...p, adSpend: v }))}
            />
            <CalculatorField
              id="roas-revenue"
              label="Ad-Attributed Revenue"
              prefix="$"
              value={form.adRevenue}
              onChange={(v) => setForm((p) => ({ ...p, adRevenue: v }))}
            />
          </div>

          {/* Margin Input Mode Toggle */}
          <div className="min-w-0">
            <span className="block text-xs font-semibold text-slate-700">
              How Do You Want to Enter Product Margins?
            </span>
            <div className="mt-1.5 grid grid-cols-1 gap-1 rounded-lg border border-slate-300 bg-slate-50 p-1 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, marginMode: 'percent' }))}
                className={`min-h-[36px] rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  form.marginMode === 'percent'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                By % of Revenue
              </button>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, marginMode: 'unit' }))}
                className={`min-h-[36px] rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  form.marginMode === 'unit'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                By Unit Order ($)
              </button>
            </div>
          </div>

          {form.marginMode === 'percent' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CalculatorField
                id="roas-cogs-pct"
                label="Product COGS %"
                suffix="%"
                step="0.5"
                value={form.cogsPercent}
                onChange={(v) => setForm((p) => ({ ...p, cogsPercent: v }))}
              />
              <CalculatorField
                id="roas-ship-pct"
                label="Shipping & Pick/Pack %"
                suffix="%"
                step="0.5"
                value={form.shippingPercent}
                onChange={(v) => setForm((p) => ({ ...p, shippingPercent: v }))}
              />
              <CalculatorField
                id="roas-fee-pct"
                label="Payment / Platform Fee %"
                suffix="%"
                step="0.1"
                value={form.paymentFeePercent}
                onChange={(v) => setForm((p) => ({ ...p, paymentFeePercent: v }))}
              />
              <CalculatorField
                id="roas-target-margin"
                label="Target Net Margin"
                suffix="%"
                step="1"
                value={form.targetNetMarginPercent}
                onChange={(v) => setForm((p) => ({ ...p, targetNetMarginPercent: v }))}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CalculatorField
                id="roas-aov"
                label="Average Order Value (AOV)"
                prefix="$"
                value={form.averageOrderValue}
                onChange={(v) => setForm((p) => ({ ...p, averageOrderValue: v }))}
              />
              <CalculatorField
                id="roas-cogs-dlr"
                label="COGS per Order"
                prefix="$"
                value={form.cogsDollar}
                onChange={(v) => setForm((p) => ({ ...p, cogsDollar: v }))}
              />
              <CalculatorField
                id="roas-ship-dlr"
                label="Shipping / Fulfillment"
                prefix="$"
                value={form.fulfillmentDollar}
                onChange={(v) => setForm((p) => ({ ...p, fulfillmentDollar: v }))}
              />
              <CalculatorField
                id="roas-fee-dlr"
                label="Payment Fee / Order"
                prefix="$"
                value={form.paymentFeeDollar}
                onChange={(v) => setForm((p) => ({ ...p, paymentFeeDollar: v }))}
              />
              <div className="sm:col-span-2">
                <CalculatorField
                  id="roas-target-margin-unit"
                  label="Target Net Profit Margin %"
                  suffix="%"
                  step="1"
                  value={form.targetNetMarginPercent}
                  onChange={(v) => setForm((p) => ({ ...p, targetNetMarginPercent: v }))}
                />
              </div>
            </div>
          )}
        </div>

        {/* Right: Results */}
        <div className="min-w-0 flex flex-col justify-between space-y-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 xl:col-span-6">
          <div className="min-w-0 space-y-4">
            {/* Primary KPIs */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <div
                className={`min-w-0 rounded-xl border p-4 ${
                  result.isProfitable
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-rose-200 bg-rose-50/70'
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Actual ROAS
                </p>
                <p
                  className={`mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words ${
                    result.isProfitable ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {result.actualRoas.toFixed(2)}x
                </p>
                <p className="mt-1 text-[11px] font-semibold tabular-nums text-slate-600">
                  {formatPercent(result.roasPercent, 0)} return
                </p>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Break-Even ROAS
                </p>
                <p className="mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words text-slate-900">
                  {result.breakEvenRoas > 0 ? `${result.breakEvenRoas.toFixed(2)}x` : 'N/A'}
                </p>
                <p className="mt-1 text-[11px] font-medium text-slate-500">
                  Min. to not lose money
                </p>
              </div>
            </div>

            {/* Secondary KPIs */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-2">
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500">Target ROAS</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {result.targetRoas !== null ? `${result.targetRoas.toFixed(2)}x` : 'N/A'}
                </p>
              </div>
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500">Pre-Ad Margin</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatPercent(result.preAdContributionMarginPercent, 1)}
                </p>
              </div>
              <div className="col-span-2 min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 sm:col-span-1 xl:col-span-2">
                <p className="text-[11px] font-medium text-slate-500">MER (Ad %)</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatPercent(result.merAdSpendPercent, 1)}
                </p>
              </div>
            </div>

            {/* Itemized Campaign Economics */}
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Campaign P&amp;L Summary
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Ad-Attributed Revenue</dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">
                    {formatUSD(result.adRevenue)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    Variable Costs ({formatPercent(result.variableCostPercent, 1)})
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.variableCostsDollar)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Ad Spend</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.adSpend)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-2">
                  <dt className="min-w-0 font-bold text-slate-900">Net Ad Profit</dt>
                  <dd
                    className={`shrink-0 whitespace-nowrap text-right font-bold tabular-nums ${
                      result.isProfitable ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {formatUSD(result.netAdProfit)} ({formatPercent(result.netMarginOnAdSales, 1)})
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <BreakdownBar segments={result.costBreakdown} title="Ad Revenue Split" />
        </div>
      </div>
    </section>
  );
}
