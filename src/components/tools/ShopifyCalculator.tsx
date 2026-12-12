import { useMemo, useState } from 'react';
import { Check, Copy, Info, RotateCcw } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { calculateShopify, formatShopifySummary } from '@/lib/calculators/shopify';
import { copyToClipboard, formatPercent, formatUSD, safeNum } from '@/lib/format';
import BreakdownBar from '@/components/tools/BreakdownBar';
import CalculatorField from '@/components/tools/CalculatorField';
import type { FeePreset, ToolDefinition } from '@/types/tool';

interface ShopifyCalculatorProps {
  tool: ToolDefinition;
}

interface FormState {
  planId: string;
  useShopifyPayments: boolean;
  sellingPrice: string;
  shippingCharged: string;
  taxCollected: string;
  cogs: string;
  fulfillmentCost: string;
  adSpendPerOrder: string;
  processingRatePercent: string;
  processingFixedFee: string;
  thirdPartyFeePercent: string;
  monthlyPlanFee: string;
  monthlyOrders: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    planId: String(defaults.planId ?? 'basic'),
    useShopifyPayments: Boolean(defaults.useShopifyPayments ?? true),
    sellingPrice: String(defaults.sellingPrice ?? 65),
    shippingCharged: String(defaults.shippingCharged ?? 5.99),
    taxCollected: String(defaults.taxCollected ?? 4.97),
    cogs: String(defaults.cogs ?? 18),
    fulfillmentCost: String(defaults.fulfillmentCost ?? 6.5),
    adSpendPerOrder: String(defaults.adSpendPerOrder ?? 14),
    processingRatePercent: String(defaults.processingRatePercent ?? 2.9),
    processingFixedFee: String(defaults.processingFixedFee ?? 0.3),
    thirdPartyFeePercent: String(defaults.thirdPartyFeePercent ?? 2.0),
    monthlyPlanFee: String(defaults.monthlyPlanFee ?? 39),
    monthlyOrders: String(defaults.monthlyOrders ?? 220),
  };
}

export default function ShopifyCalculator({ tool }: ShopifyCalculatorProps) {
  const planPresets: FeePreset[] = tool.presets.plans ?? [];
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [copied, setCopied] = useState(false);

  const activePlan = planPresets.find((p) => p.id === form.planId) ?? planPresets[0];

  const numericInput = useMemo(
    () => ({
      sellingPrice: safeNum(form.sellingPrice),
      shippingCharged: safeNum(form.shippingCharged),
      taxCollected: safeNum(form.taxCollected),
      cogs: safeNum(form.cogs),
      fulfillmentCost: safeNum(form.fulfillmentCost),
      adSpendPerOrder: safeNum(form.adSpendPerOrder),
      processingRatePercent: safeNum(form.processingRatePercent),
      processingFixedFee: safeNum(form.processingFixedFee),
      thirdPartyFeePercent: safeNum(form.thirdPartyFeePercent),
      useShopifyPayments: form.useShopifyPayments,
      monthlyPlanFee: safeNum(form.monthlyPlanFee),
      monthlyOrders: safeNum(form.monthlyOrders),
      planLabel: activePlan?.label ?? 'Custom Plan',
    }),
    [form, activePlan]
  );

  const result = useMemo(() => calculateShopify(numericInput), [numericInput]);

  const handlePlanChange = (planId: string) => {
    const matched = planPresets.find((p) => p.id === planId);
    setForm((prev) => ({
      ...prev,
      planId,
      processingRatePercent:
        matched && planId !== 'custom' ? String(matched.ratePercent) : prev.processingRatePercent,
      processingFixedFee:
        matched && planId !== 'custom'
          ? String(matched.fixedFee ?? 0.3)
          : prev.processingFixedFee,
      thirdPartyFeePercent:
        matched && planId !== 'custom'
          ? String(matched.thirdPartyFeePercent ?? 2.0)
          : prev.thirdPartyFeePercent,
      monthlyPlanFee:
        matched && planId !== 'custom' ? String(matched.monthlyFee ?? 39) : prev.monthlyPlanFee,
    }));
  };

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatShopifySummary(numericInput, result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isProfitable = result.netProfit >= 0;

  return (
    <section
      aria-label="Shopify Fee and Profit Calculator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">Shopify Plan &amp; Order Economics</h2>
          <p className="text-xs text-slate-500">
            Includes Shopify Payments, 3rd-party gateway surcharges, and monthly plan ROI.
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
            <label htmlFor="shopify-plan" className="block text-xs font-semibold text-slate-700">
              US Shopify Plan
            </label>
            <select
              id="shopify-plan"
              value={form.planId}
              onChange={(e) => handlePlanChange(e.target.value)}
              className="ui-select mt-1.5 min-h-[42px] w-full truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
            >
              {planPresets.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.label}
                </option>
              ))}
            </select>
            {activePlan?.note && (
              <p className="mt-1 text-[11px] text-slate-500">{activePlan.note}</p>
            )}
          </div>

          {/* Gateway Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800">Using Shopify Payments?</p>
              <p className="text-[11px] text-slate-500">
                Turn OFF to model 3rd-party gateway surcharge ({form.thirdPartyFeePercent}%)
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.useShopifyPayments}
              onClick={() =>
                setForm((p) => ({ ...p, useShopifyPayments: !p.useShopifyPayments }))
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                form.useShopifyPayments ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                  form.useShopifyPayments ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CalculatorField
              id="sh-selling-price"
              label="Product Price"
              prefix="$"
              value={form.sellingPrice}
              onChange={(v) => setForm((p) => ({ ...p, sellingPrice: v }))}
            />
            <CalculatorField
              id="sh-shipping-charged"
              label="Shipping Charged"
              prefix="$"
              value={form.shippingCharged}
              onChange={(v) => setForm((p) => ({ ...p, shippingCharged: v }))}
            />
            <CalculatorField
              id="sh-tax-collected"
              label="Sales Tax Collected"
              prefix="$"
              value={form.taxCollected}
              onChange={(v) => setForm((p) => ({ ...p, taxCollected: v }))}
              hint="Card % fee applies to tax"
            />
            <CalculatorField
              id="sh-cogs"
              label="Product Cost (COGS)"
              prefix="$"
              value={form.cogs}
              onChange={(v) => setForm((p) => ({ ...p, cogs: v }))}
            />
            <CalculatorField
              id="sh-fulfillment"
              label="Shipping & Fulfillment Cost"
              prefix="$"
              value={form.fulfillmentCost}
              onChange={(v) => setForm((p) => ({ ...p, fulfillmentCost: v }))}
            />
            <CalculatorField
              id="sh-ad-spend"
              label="Ad Spend / Order (CAC)"
              prefix="$"
              value={form.adSpendPerOrder}
              onChange={(v) => setForm((p) => ({ ...p, adSpendPerOrder: v }))}
            />
            <CalculatorField
              id="sh-proc-rate"
              label="Card Processing Rate"
              suffix="%"
              step="0.05"
              value={form.processingRatePercent}
              onChange={(v) =>
                setForm((p) => ({ ...p, planId: 'custom', processingRatePercent: v }))
              }
            />
            <CalculatorField
              id="sh-proc-fixed"
              label="Fixed Fee / Order"
              prefix="$"
              value={form.processingFixedFee}
              onChange={(v) =>
                setForm((p) => ({ ...p, planId: 'custom', processingFixedFee: v }))
              }
            />
            <CalculatorField
              id="sh-monthly-orders"
              label="Est. Monthly Orders"
              step="1"
              value={form.monthlyOrders}
              onChange={(v) => setForm((p) => ({ ...p, monthlyOrders: v }))}
            />
            <CalculatorField
              id="sh-monthly-plan"
              label="Monthly Plan Fee"
              prefix="$"
              step="1"
              value={form.monthlyPlanFee}
              onChange={(v) =>
                setForm((p) => ({ ...p, planId: 'custom', monthlyPlanFee: v }))
              }
            />
          </div>

          {!form.useShopifyPayments && (
            <CalculatorField
              id="sh-third-party"
              label="Shopify 3rd-Party Transaction Surcharge"
              suffix="%"
              step="0.1"
              value={form.thirdPartyFeePercent}
              onChange={(v) =>
                setForm((p) => ({ ...p, planId: 'custom', thirdPartyFeePercent: v }))
              }
              hint="Charged in addition to your external processor's fee"
            />
          )}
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
                  Net Profit / Order
                </p>
                <p
                  className={`mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words ${
                    isProfitable ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {formatUSD(result.netProfit)}
                </p>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Net Profit Margin
                </p>
                <p
                  className={`mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words ${
                    isProfitable ? 'text-slate-900' : 'text-rose-600'
                  }`}
                >
                  {formatPercent(result.netMargin)}
                </p>
              </div>
            </div>

            {/* Secondary KPIs */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-2">
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500">Effective Fee</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatPercent(result.effectiveFeeRate)}
                </p>
              </div>
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500">Gross Margin</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatPercent(result.grossMargin, 1)}
                </p>
              </div>
              <div className="col-span-2 min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 sm:col-span-1 xl:col-span-2">
                <p className="text-[11px] font-medium text-slate-500">Break-Even Price</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatUSD(result.breakEvenPrice)}
                </p>
              </div>
            </div>

            {/* Itemized Order & Monthly */}
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Per-Order &amp; Monthly Projection
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Order Revenue (ex-tax)</dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">
                    {formatUSD(result.grossOrderRevenue)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    Card Fee (on {formatUSD(result.totalCapturedAtCheckout)})
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.processingFee)}
                  </dd>
                </div>
                {result.thirdPartyFee > 0 && (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="min-w-0 text-slate-600">3rd-Party Gateway Penalty</dt>
                    <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                      -{formatUSD(result.thirdPartyFee)}
                    </dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">COGS + Fulfillment + Ads</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.totalDirectCosts + numericInput.adSpendPerOrder)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-2">
                  <dt className="min-w-0 text-slate-700">
                    Monthly Net ({numericInput.monthlyOrders} orders, after plan)
                  </dt>
                  <dd
                    className={`shrink-0 whitespace-nowrap font-bold tabular-nums ${
                      result.monthlyNetProfitAfterPlan >= 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {formatUSD(result.monthlyNetProfitAfterPlan)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Plan Upgrade Insight */}
            {form.useShopifyPayments && numericInput.monthlyOrders > 0 && (
              <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-slate-700">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="font-bold text-slate-900">Plan Upgrade Insight: </span>
                  At {numericInput.monthlyOrders} orders/mo (
                  {formatUSD(result.monthlyRevenue)} revenue),{' '}
                  <strong>{result.planRecommendation.bestPlanName}</strong> yields the lowest
                  combined plan + card cost (
                  {formatUSD(result.planRecommendation.bestMonthlyPlatformAndProcessing)}/mo
                  {result.planRecommendation.monthlySavings > 1
                    ? `, saving ${formatUSD(result.planRecommendation.monthlySavings)}/mo vs. current settings`
                    : ''}
                  ).
                </div>
              </div>
            )}
          </div>

          <BreakdownBar segments={result.costBreakdown} title="Per-Order Revenue Split" />
        </div>
      </div>
    </section>
  );
}
