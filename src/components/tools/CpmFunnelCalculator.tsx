import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { calculateCpmFunnel, formatCpmFunnelSummary } from '@/lib/calculators/cpmFunnel';
import { siteConfig } from '@/lib/config';
import { copyToClipboard, formatNumber, formatPercent, formatUSD, safeNum } from '@/lib/format';
import BreakdownBar from '@/components/tools/BreakdownBar';
import CalculatorField from '@/components/tools/CalculatorField';
import type { ToolDefinition } from '@/types/tool';

interface CpmFunnelCalculatorProps {
  tool: ToolDefinition;
}

interface FormState {
  adBudget: string;
  cpm: string;
  ctrPercent: string;
  optInRatePercent: string;
  closeRatePercent: string;
  averageOrderValue: string;
  cogsPerOrder: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    adBudget: String(defaults.adBudget ?? 3000),
    cpm: String(defaults.cpm ?? 15),
    ctrPercent: String(defaults.ctrPercent ?? 1.6),
    optInRatePercent: String(defaults.optInRatePercent ?? 18),
    closeRatePercent: String(defaults.closeRatePercent ?? 16),
    averageOrderValue: String(defaults.averageOrderValue ?? 85),
    cogsPerOrder: String(defaults.cogsPerOrder ?? 28),
  };
}

export default function CpmFunnelCalculator({ tool }: CpmFunnelCalculatorProps) {
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [copied, setCopied] = useState(false);

  const numericInput = useMemo(
    () => ({
      adBudget: safeNum(form.adBudget),
      cpm: safeNum(form.cpm),
      ctrPercent: safeNum(form.ctrPercent),
      optInRatePercent: safeNum(form.optInRatePercent),
      closeRatePercent: safeNum(form.closeRatePercent),
      averageOrderValue: safeNum(form.averageOrderValue),
      cogsPerOrder: safeNum(form.cogsPerOrder),
    }),
    [form]
  );

  const result = useMemo(() => calculateCpmFunnel(numericInput), [numericInput]);

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatCpmFunnelSummary(numericInput, result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isProfitable = result.netProfit >= 0;

  return (
    <section
      aria-label="CPM, CPC and Conversion Funnel Calculator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            Paid Media Budget, CPM &amp; Conversion Funnel Inputs
          </h2>
          <p className="text-xs text-slate-500">
            Models Impressions &rarr; Clicks (CPC) &rarr; Leads/Carts (CPL) &rarr; Sales (CPA) &amp;
            Net Profit.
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
              id="fn-budget"
              label="Total Ad Budget"
              prefix="$"
              step="100"
              value={form.adBudget}
              onChange={(v) => setForm((p) => ({ ...p, adBudget: v }))}
            />
            <CalculatorField
              id="fn-cpm"
              label="CPM (Cost / 1,000 Impr.)"
              prefix="$"
              step="0.5"
              value={form.cpm}
              onChange={(v) => setForm((p) => ({ ...p, cpm: v }))}
            />
            <CalculatorField
              id="fn-ctr"
              label="Ad Click-Through Rate (CTR)"
              suffix="%"
              step="0.1"
              value={form.ctrPercent}
              onChange={(v) => setForm((p) => ({ ...p, ctrPercent: v }))}
            />
            <CalculatorField
              id="fn-optin"
              label="Step 1: Click -> Lead / Cart %"
              suffix="%"
              step="0.5"
              value={form.optInRatePercent}
              onChange={(v) => setForm((p) => ({ ...p, optInRatePercent: v }))}
              hint="Set 100% for 1-step store CVR"
            />
            <CalculatorField
              id="fn-close"
              label="Step 2: Lead/Cart -> Sale %"
              suffix="%"
              step="0.5"
              value={form.closeRatePercent}
              onChange={(v) => setForm((p) => ({ ...p, closeRatePercent: v }))}
              hint={`Combined Click->Sale: ${formatPercent(result.clickToSaleRatePercent)}`}
            />
            <CalculatorField
              id="fn-aov"
              label="Revenue / Sale (AOV)"
              prefix="$"
              value={form.averageOrderValue}
              onChange={(v) => setForm((p) => ({ ...p, averageOrderValue: v }))}
            />
            <div className="sm:col-span-2">
              <CalculatorField
                id="fn-cogs"
                label="COGS, Shipping &amp; Fees per Order"
                prefix="$"
                value={form.cogsPerOrder}
                onChange={(v) => setForm((p) => ({ ...p, cogsPerOrder: v }))}
                hint={`Pre-ad profit (Break-Even CPA): ${formatUSD(result.breakEvenCpa)} per order`}
              />
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="min-w-0 flex flex-col justify-between space-y-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 xl:col-span-6">
          <div className="min-w-0 space-y-4">
            {/* Primary KPIs */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <div
                className={`min-w-0 rounded-xl border p-4 ${
                  isProfitable
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-rose-200 bg-rose-50/70'
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Net Campaign Profit
                </p>
                <p
                  className={`mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words ${
                    isProfitable ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {formatUSD(result.netProfit)}
                </p>
                <p className="mt-1 text-[11px] font-semibold tabular-nums text-slate-600">
                  ROAS: {result.roas.toFixed(2)}x ({formatPercent(result.netMarginPercent, 1)} net)
                </p>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Effective CPA
                </p>
                <p className="mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words text-slate-900">
                  {formatUSD(result.effectiveCpa)}
                </p>
                <p className="mt-1 text-[11px] font-medium tabular-nums text-slate-500">
                  Break-Even CPA: {formatUSD(result.breakEvenCpa)}
                </p>
              </div>
            </div>

            {/* Visual Funnel Ladder */}
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Step-by-Step Conversion Funnel
              </h3>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <dt className="min-w-0 text-slate-600">1. Ad Impressions</dt>
                  <dd className="shrink-0 whitespace-nowrap text-right font-semibold tabular-nums text-slate-900">
                    {formatNumber(Math.round(result.impressions))} impr.
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <dt className="min-w-0 text-slate-600">
                    2. Outbound Clicks ({formatPercent(numericInput.ctrPercent, 1)} CTR)
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap text-right font-semibold tabular-nums text-slate-900">
                    {formatNumber(Math.round(result.clicks))} clicks ({formatUSD(result.effectiveCpc)}{' '}
                    CPC)
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <dt className="min-w-0 text-slate-600">
                    3. Leads / Carts ({formatPercent(numericInput.optInRatePercent, 1)})
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap text-right font-semibold tabular-nums text-slate-900">
                    {formatNumber(Number(result.leads.toFixed(1)))} leads (
                    {formatUSD(result.costPerLead)} CPL)
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <dt className="min-w-0 text-slate-600">
                    4. Completed Sales ({formatPercent(numericInput.closeRatePercent, 1)} close)
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap text-right font-bold tabular-nums text-sky-700">
                    {formatNumber(Number(result.sales.toFixed(1)))} orders (
                    {formatUSD(result.effectiveCpa)} CPA)
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-2">
                  <dt className="min-w-0 font-bold text-slate-900">Gross Campaign Revenue</dt>
                  <dd className="shrink-0 whitespace-nowrap font-bold tabular-nums text-slate-900">
                    {formatUSD(result.grossRevenue)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <BreakdownBar segments={result.costBreakdown} title="Campaign Revenue Split" />
        </div>
      </div>
    </section>
  );
}
