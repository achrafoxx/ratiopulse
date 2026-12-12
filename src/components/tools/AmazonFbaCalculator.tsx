import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  calculateAmazonFba,
  formatAmazonSummary,
  type AmazonFulfillmentMode,
} from '@/lib/calculators/amazonFba';
import { siteConfig } from '@/lib/config';
import { copyToClipboard, formatPercent, formatUSD, safeNum } from '@/lib/format';
import BreakdownBar from '@/components/tools/BreakdownBar';
import CalculatorField from '@/components/tools/CalculatorField';
import type { FeePreset, ToolDefinition } from '@/types/tool';

interface AmazonFbaCalculatorProps {
  tool: ToolDefinition;
}

interface FormState {
  fulfillmentMode: AmazonFulfillmentMode;
  referralCategoryId: string;
  fbaTierId: string;
  sellingPrice: string;
  buyerShippingCharged: string;
  referralFeePercent: string;
  fbaFulfillmentFee: string;
  monthlyStorageFee: string;
  inboundPrepCost: string;
  merchantShippingCost: string;
  cogs: string;
  ppcAdSpendPerUnit: string;
  otherCostsPerUnit: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    fulfillmentMode: defaults.fulfillmentMode === 'fbm' ? 'fbm' : 'fba',
    referralCategoryId: String(defaults.referralCategoryId ?? 'standard-15'),
    fbaTierId: String(defaults.fbaTierId ?? 'large-std-1lb'),
    sellingPrice: String(defaults.sellingPrice ?? 29.99),
    buyerShippingCharged: String(defaults.buyerShippingCharged ?? 0),
    referralFeePercent: String(defaults.referralFeePercent ?? 15),
    fbaFulfillmentFee: String(defaults.fbaFulfillmentFee ?? 4.15),
    monthlyStorageFee: String(defaults.monthlyStorageFee ?? 0.22),
    inboundPrepCost: String(defaults.inboundPrepCost ?? 0.65),
    merchantShippingCost: String(defaults.merchantShippingCost ?? 5.4),
    cogs: String(defaults.cogs ?? 7.25),
    ppcAdSpendPerUnit: String(defaults.ppcAdSpendPerUnit ?? 3.0),
    otherCostsPerUnit: String(defaults.otherCostsPerUnit ?? 0.5),
  };
}

export default function AmazonFbaCalculator({ tool }: AmazonFbaCalculatorProps) {
  const referralPresets: FeePreset[] = tool.presets.referralCategories ?? [];
  const fbaTierPresets: FeePreset[] = tool.presets.fbaTiers ?? [];
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [copied, setCopied] = useState(false);

  const activeCategory = referralPresets.find((c) => c.id === form.referralCategoryId);
  const activeTier = fbaTierPresets.find((t) => t.id === form.fbaTierId);

  const numericInput = useMemo(
    () => ({
      fulfillmentMode: form.fulfillmentMode,
      sellingPrice: safeNum(form.sellingPrice),
      buyerShippingCharged: safeNum(form.buyerShippingCharged),
      referralFeePercent: safeNum(form.referralFeePercent),
      fbaFulfillmentFee: safeNum(form.fbaFulfillmentFee),
      monthlyStorageFee: safeNum(form.monthlyStorageFee),
      inboundPrepCost: safeNum(form.inboundPrepCost),
      merchantShippingCost: safeNum(form.merchantShippingCost),
      cogs: safeNum(form.cogs),
      ppcAdSpendPerUnit: safeNum(form.ppcAdSpendPerUnit),
      otherCostsPerUnit: safeNum(form.otherCostsPerUnit),
    }),
    [form]
  );

  const result = useMemo(() => calculateAmazonFba(numericInput), [numericInput]);

  const handleCategoryChange = (categoryId: string) => {
    const matched = referralPresets.find((c) => c.id === categoryId);
    setForm((prev) => ({
      ...prev,
      referralCategoryId: categoryId,
      referralFeePercent:
        matched && categoryId !== 'custom' ? String(matched.ratePercent) : prev.referralFeePercent,
    }));
  };

  const handleTierChange = (tierId: string) => {
    const matched = fbaTierPresets.find((t) => t.id === tierId);
    setForm((prev) => ({
      ...prev,
      fbaTierId: tierId,
      fbaFulfillmentFee:
        matched && tierId !== 'custom-fba'
          ? String(matched.fixedFee ?? prev.fbaFulfillmentFee)
          : prev.fbaFulfillmentFee,
    }));
  };

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatAmazonSummary(numericInput, result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isProfitable = result.netProfit >= 0;

  return (
    <section
      aria-label="Amazon FBA and FBM Profit Calculator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            Amazon US Product &amp; Fulfillment Inputs
          </h2>
          <p className="text-xs text-slate-500">
            Compare FBA vs. FBM fees, net margin, ROI, and Break-Even ACOS.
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
          {/* Fulfillment Mode Toggle */}
          <div className="min-w-0">
            <span className="block text-xs font-semibold text-slate-700">Fulfillment Channel</span>
            <div className="mt-1.5 grid grid-cols-1 gap-1 rounded-lg border border-slate-300 bg-slate-50 p-1 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, fulfillmentMode: 'fba' }))}
                className={`min-h-[36px] rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  form.fulfillmentMode === 'fba'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Amazon FBA
              </button>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, fulfillmentMode: 'fbm' }))}
                className={`min-h-[36px] rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  form.fulfillmentMode === 'fbm'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Merchant Fulfilled (FBM)
              </button>
            </div>
          </div>

          <div className="min-w-0">
            <label htmlFor="amz-category" className="block text-xs font-semibold text-slate-700">
              US Category Referral Fee Tier
            </label>
            <select
              id="amz-category"
              value={form.referralCategoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="ui-select mt-1.5 min-h-[42px] w-full truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
            >
              {referralPresets.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            {activeCategory?.note && (
              <p className="mt-1 text-[11px] text-slate-500">{activeCategory.note}</p>
            )}
          </div>

          {form.fulfillmentMode === 'fba' && (
            <div className="min-w-0">
              <label htmlFor="amz-tier" className="block text-xs font-semibold text-slate-700">
                FBA Size &amp; Weight Tier Preset
              </label>
              <select
                id="amz-tier"
                value={form.fbaTierId}
                onChange={(e) => handleTierChange(e.target.value)}
                className="ui-select mt-1.5 min-h-[42px] w-full truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
              >
                {fbaTierPresets.map((tier) => (
                  <option key={tier.id} value={tier.id}>
                    {tier.label}
                  </option>
                ))}
              </select>
              {activeTier?.note && (
                <p className="mt-1 text-[11px] text-slate-500">{activeTier.note}</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CalculatorField
              id="amz-price"
              label="Selling Price"
              prefix="$"
              value={form.sellingPrice}
              onChange={(v) => setForm((p) => ({ ...p, sellingPrice: v }))}
            />
            <CalculatorField
              id="amz-buyer-ship"
              label="Buyer-Paid Shipping"
              prefix="$"
              value={form.buyerShippingCharged}
              onChange={(v) => setForm((p) => ({ ...p, buyerShippingCharged: v }))}
              hint="$0.00 for Prime / Free ship"
            />
            <CalculatorField
              id="amz-ref-pct"
              label="Referral Fee %"
              suffix="%"
              step="0.5"
              value={form.referralFeePercent}
              onChange={(v) =>
                setForm((p) => ({ ...p, referralCategoryId: 'custom', referralFeePercent: v }))
              }
              hint="$0.30 minimum per item"
            />
            <CalculatorField
              id="amz-cogs"
              label="Landed Product Cost (COGS)"
              prefix="$"
              value={form.cogs}
              onChange={(v) => setForm((p) => ({ ...p, cogs: v }))}
            />

            {form.fulfillmentMode === 'fba' ? (
              <>
                <CalculatorField
                  id="amz-fba-fee"
                  label="FBA Fulfillment Fee"
                  prefix="$"
                  value={form.fbaFulfillmentFee}
                  onChange={(v) =>
                    setForm((p) => ({ ...p, fbaTierId: 'custom-fba', fbaFulfillmentFee: v }))
                  }
                />
                <CalculatorField
                  id="amz-storage"
                  label="Monthly FBA Storage / Unit"
                  prefix="$"
                  value={form.monthlyStorageFee}
                  onChange={(v) => setForm((p) => ({ ...p, monthlyStorageFee: v }))}
                />
                <CalculatorField
                  id="amz-inbound"
                  label="Inbound Freight &amp; Prep"
                  prefix="$"
                  value={form.inboundPrepCost}
                  onChange={(v) => setForm((p) => ({ ...p, inboundPrepCost: v }))}
                />
              </>
            ) : (
              <CalculatorField
                id="amz-fbm-ship"
                label="FBM Shipping &amp; Label Cost"
                prefix="$"
                value={form.merchantShippingCost}
                onChange={(v) => setForm((p) => ({ ...p, merchantShippingCost: v }))}
              />
            )}

            <CalculatorField
              id="amz-ppc"
              label="Amazon PPC Spend / Unit"
              prefix="$"
              value={form.ppcAdSpendPerUnit}
              onChange={(v) => setForm((p) => ({ ...p, ppcAdSpendPerUnit: v }))}
            />
            <CalculatorField
              id="amz-other"
              label="Returns / Misc Buffer"
              prefix="$"
              value={form.otherCostsPerUnit}
              onChange={(v) => setForm((p) => ({ ...p, otherCostsPerUnit: v }))}
            />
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
                  Net Profit / Unit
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
                <p className="text-[11px] font-medium text-slate-500">Unit ROI</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatPercent(result.roi, 1)}
                </p>
              </div>
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500">Break-Even Price</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatUSD(result.breakEvenPrice)}
                </p>
              </div>
              <div className="col-span-2 min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 sm:col-span-1 xl:col-span-2">
                <p className="text-[11px] font-medium text-slate-500">Break-Even ACOS</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-sky-700">
                  {formatPercent(result.breakEvenAcos, 1)}
                </p>
              </div>
            </div>

            {/* Itemized Breakdown */}
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Amazon {form.fulfillmentMode.toUpperCase()} Unit Breakdown
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Gross Sale Revenue</dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">
                    {formatUSD(result.grossRevenue)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    Referral Fee ({safeNum(form.referralFeePercent)}%
                    {result.appliedMinimumReferralFee ? ', $0.30 min' : ''})
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.referralFee)}
                  </dd>
                </div>
                {form.fulfillmentMode === 'fba' && (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="min-w-0 text-slate-600">FBA Fulfillment + Storage</dt>
                    <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                      -{formatUSD(result.fulfillmentAndStorageFees)}
                    </dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    {form.fulfillmentMode === 'fba'
                      ? 'COGS + Inbound + Buffer'
                      : 'COGS + FBM Shipping + Buffer'}
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.totalDirectAndShippingCosts)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Amazon PPC Ads / Unit</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(numericInput.ppcAdSpendPerUnit)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-2">
                  <dt className="min-w-0 font-bold text-slate-900">Net Profit Kept</dt>
                  <dd
                    className={`shrink-0 whitespace-nowrap font-bold tabular-nums ${
                      isProfitable ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {formatUSD(result.netProfit)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <BreakdownBar segments={result.costBreakdown} title="Per-Unit Revenue Split" />
        </div>
      </div>
    </section>
  );
}
