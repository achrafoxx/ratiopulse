import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { calculateEmailRoi, formatEmailRoiSummary } from '@/lib/calculators/emailRoi';
import { siteConfig } from '@/lib/config';
import { copyToClipboard, formatNumber, formatPercent, formatUSD, safeNum } from '@/lib/format';
import BreakdownBar from '@/components/tools/BreakdownBar';
import CalculatorField from '@/components/tools/CalculatorField';
import type { ToolDefinition } from '@/types/tool';

interface EmailRoiCalculatorProps {
  tool: ToolDefinition;
}

interface FormState {
  listSize: string;
  campaignsPerMonth: string;
  openRatePercent: string;
  ctrPercent: string;
  conversionRatePercent: string;
  averageOrderValue: string;
  grossMarginPercent: string;
  monthlyEspCost: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    listSize: String(defaults.listSize ?? 25000),
    campaignsPerMonth: String(defaults.campaignsPerMonth ?? 6),
    openRatePercent: String(defaults.openRatePercent ?? 34),
    ctrPercent: String(defaults.ctrPercent ?? 1.8),
    conversionRatePercent: String(defaults.conversionRatePercent ?? 4.5),
    averageOrderValue: String(defaults.averageOrderValue ?? 82),
    grossMarginPercent: String(defaults.grossMarginPercent ?? 60),
    monthlyEspCost: String(defaults.monthlyEspCost ?? 450),
  };
}

export default function EmailRoiCalculator({ tool }: EmailRoiCalculatorProps) {
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [copied, setCopied] = useState(false);

  const numericInput = useMemo(
    () => ({
      listSize: safeNum(form.listSize),
      campaignsPerMonth: safeNum(form.campaignsPerMonth),
      openRatePercent: safeNum(form.openRatePercent),
      ctrPercent: safeNum(form.ctrPercent),
      conversionRatePercent: safeNum(form.conversionRatePercent),
      averageOrderValue: safeNum(form.averageOrderValue),
      grossMarginPercent: safeNum(form.grossMarginPercent),
      monthlyEspCost: safeNum(form.monthlyEspCost),
    }),
    [form]
  );

  const result = useMemo(() => calculateEmailRoi(numericInput), [numericInput]);

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatEmailRoiSummary(numericInput, result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isProfitable = result.monthlyNetProfit >= 0;

  return (
    <section
      aria-label="Email Marketing ROI and Revenue Per Subscriber Calculator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            Email List, Funnel &amp; ESP Cost Inputs
          </h2>
          <p className="text-xs text-slate-500">
            Calculates margin-adjusted Email ROI %, Revenue per Subscriber, and Revenue per Email.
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
        <div className="min-w-0 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-6">
          <CalculatorField
            id="em-list"
            label="Active Subscriber List Size"
            step="500"
            value={form.listSize}
            onChange={(v) => setForm((p) => ({ ...p, listSize: v }))}
          />
          <CalculatorField
            id="em-sends"
            label="Campaigns Sent / Month"
            step="1"
            value={form.campaignsPerMonth}
            onChange={(v) => setForm((p) => ({ ...p, campaignsPerMonth: v }))}
          />
          <CalculatorField
            id="em-open"
            label="Average Open Rate"
            suffix="%"
            step="1"
            value={form.openRatePercent}
            onChange={(v) => setForm((p) => ({ ...p, openRatePercent: v }))}
            hint={`Implied CTOR: ${formatPercent(result.impliedCtorPercent, 1)}`}
          />
          <CalculatorField
            id="em-ctr"
            label="Click-Through Rate (CTR)"
            suffix="%"
            step="0.1"
            value={form.ctrPercent}
            onChange={(v) => setForm((p) => ({ ...p, ctrPercent: v }))}
            hint="% of delivered emails clicked"
          />
          <CalculatorField
            id="em-cvr"
            label="Click-to-Order Conversion"
            suffix="%"
            step="0.5"
            value={form.conversionRatePercent}
            onChange={(v) => setForm((p) => ({ ...p, conversionRatePercent: v }))}
          />
          <CalculatorField
            id="em-aov"
            label="Average Order Value (AOV)"
            prefix="$"
            value={form.averageOrderValue}
            onChange={(v) => setForm((p) => ({ ...p, averageOrderValue: v }))}
          />
          <CalculatorField
            id="em-margin"
            label="Product Gross Margin %"
            suffix="%"
            step="1"
            value={form.grossMarginPercent}
            onChange={(v) => setForm((p) => ({ ...p, grossMarginPercent: v }))}
            hint="After COGS & fulfillment"
          />
          <CalculatorField
            id="em-esp"
            label="Monthly ESP / Agency Cost"
            prefix="$"
            step="25"
            value={form.monthlyEspCost}
            onChange={(v) => setForm((p) => ({ ...p, monthlyEspCost: v }))}
          />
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
                  Net Monthly Profit
                </p>
                <p
                  className={`mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words ${
                    isProfitable ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {formatUSD(result.monthlyNetProfit)}
                </p>
                <p className="mt-1 text-[11px] font-semibold tabular-nums text-slate-600">
                  {formatPercent(result.roiPercent, 0)} Net ROI
                </p>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Rev / Subscriber / Mo
                </p>
                <p className="mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words text-slate-900">
                  {formatUSD(result.revenuePerSubscriber)}
                </p>
                <p className="mt-1 text-[11px] font-medium tabular-nums text-slate-500">
                  ${result.revenuePerEmailSent.toFixed(3)} / email sent
                </p>
              </div>
            </div>

            {/* Secondary KPIs */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-2">
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500">Rev per $1 ESP</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatUSD(result.revenuePerDollarSpent)}
                </p>
              </div>
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500">Rev per Click</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatUSD(result.revenuePerClick)}
                </p>
              </div>
              <div className="col-span-2 min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 sm:col-span-1 xl:col-span-2">
                <p className="text-[11px] font-medium text-slate-500">Est. Orders / Mo</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatNumber(Number(result.estimatedOrders.toFixed(1)))}
                </p>
              </div>
            </div>

            {/* Itemized Funnel Summary */}
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Monthly Email Funnel &amp; P&amp;L
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Total Emails Sent</dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">
                    {formatNumber(Math.round(result.totalEmailsSent))}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Estimated Opens / Clicks</dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">
                    {formatNumber(Math.round(result.estimatedOpens))} /{' '}
                    {formatNumber(Math.round(result.estimatedClicks))}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Monthly Gross Email Revenue</dt>
                  <dd className="shrink-0 whitespace-nowrap font-bold tabular-nums text-slate-900">
                    {formatUSD(result.monthlyGrossRevenue)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    Gross Profit ({safeNum(form.grossMarginPercent)}% margin)
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-slate-700">
                    {formatUSD(result.monthlyGrossProfit)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Monthly ESP / Agency Cost</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(numericInput.monthlyEspCost)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-2">
                  <dt className="min-w-0 font-bold text-slate-900">Net Monthly Email Profit</dt>
                  <dd
                    className={`shrink-0 whitespace-nowrap font-bold tabular-nums ${
                      isProfitable ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {formatUSD(result.monthlyNetProfit)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <BreakdownBar segments={result.costBreakdown} title="Monthly Email Revenue Split" />
        </div>
      </div>
    </section>
  );
}
