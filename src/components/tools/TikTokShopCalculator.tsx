import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { calculateTikTokShop, formatTikTokSummary } from '@/lib/calculators/tiktokShop';
import { copyToClipboard, formatPercent, formatUSD, safeNum } from '@/lib/format';
import BreakdownBar from '@/components/tools/BreakdownBar';
import CalculatorField from '@/components/tools/CalculatorField';
import type { FeePreset, ToolDefinition } from '@/types/tool';

interface TikTokShopCalculatorProps {
  tool: ToolDefinition;
}

interface FormState {
  presetId: string;
  sellingPrice: string;
  customerShippingCharged: string;
  sellerDiscount: string;
  cogs: string;
  sellerShippingCost: string;
  referralFeePercent: string;
  affiliatePercent: string;
  adSpendPerOrder: string;
  otherCostsPerOrder: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    presetId: String(defaults.presetId ?? 'standard-6'),
    sellingPrice: String(defaults.sellingPrice ?? 39.99),
    customerShippingCharged: String(defaults.customerShippingCharged ?? 0),
    sellerDiscount: String(defaults.sellerDiscount ?? 0),
    cogs: String(defaults.cogs ?? 9.5),
    sellerShippingCost: String(defaults.sellerShippingCost ?? 4.85),
    referralFeePercent: String(defaults.referralFeePercent ?? 6),
    affiliatePercent: String(defaults.affiliatePercent ?? 15),
    adSpendPerOrder: String(defaults.adSpendPerOrder ?? 3.5),
    otherCostsPerOrder: String(defaults.otherCostsPerOrder ?? 0.75),
  };
}

export default function TikTokShopCalculator({ tool }: TikTokShopCalculatorProps) {
  const referralPresets: FeePreset[] = tool.presets.referralRates ?? [];
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [copied, setCopied] = useState(false);

  const numericInput = useMemo(
    () => ({
      sellingPrice: safeNum(form.sellingPrice),
      customerShippingCharged: safeNum(form.customerShippingCharged),
      sellerDiscount: safeNum(form.sellerDiscount),
      cogs: safeNum(form.cogs),
      sellerShippingCost: safeNum(form.sellerShippingCost),
      referralFeePercent: safeNum(form.referralFeePercent),
      affiliatePercent: safeNum(form.affiliatePercent),
      adSpendPerOrder: safeNum(form.adSpendPerOrder),
      otherCostsPerOrder: safeNum(form.otherCostsPerOrder),
    }),
    [form]
  );

  const result = useMemo(() => calculateTikTokShop(numericInput), [numericInput]);

  const handlePresetChange = (presetId: string) => {
    const matched = referralPresets.find((p) => p.id === presetId);
    setForm((prev) => ({
      ...prev,
      presetId,
      referralFeePercent:
        matched && presetId !== 'custom' ? String(matched.ratePercent) : prev.referralFeePercent,
    }));
  };

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatTikTokSummary(numericInput, result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const activePreset = referralPresets.find((p) => p.id === form.presetId);
  const isProfitable = result.netProfit >= 0;

  return (
    <section
      aria-label="TikTok Shop Profit Calculator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">Order Inputs &amp; US Fee Rates</h2>
          <p className="text-xs text-slate-500">All values recalculate instantly in USD ($).</p>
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
            <label htmlFor="tiktok-preset" className="block text-xs font-semibold text-slate-700">
              US Category Referral Fee Tier
            </label>
            <select
              id="tiktok-preset"
              value={form.presetId}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="ui-select mt-1.5 min-h-[42px] w-full truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
            >
              {referralPresets.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
            {activePreset?.note && (
              <p className="mt-1 text-[11px] text-slate-500">{activePreset.note}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CalculatorField
              id="tt-selling-price"
              label="Selling Price"
              prefix="$"
              value={form.sellingPrice}
              onChange={(v) => setForm((p) => ({ ...p, sellingPrice: v }))}
            />
            <CalculatorField
              id="tt-seller-discount"
              label="Seller-Funded Discount"
              prefix="$"
              value={form.sellerDiscount}
              onChange={(v) => setForm((p) => ({ ...p, sellerDiscount: v }))}
              hint="Exclude TikTok-funded vouchers"
            />
            <CalculatorField
              id="tt-buyer-shipping"
              label="Buyer-Paid Shipping"
              prefix="$"
              value={form.customerShippingCharged}
              onChange={(v) => setForm((p) => ({ ...p, customerShippingCharged: v }))}
              hint="$0.00 if free shipping"
            />
            <CalculatorField
              id="tt-cogs"
              label="Product Cost (COGS)"
              prefix="$"
              value={form.cogs}
              onChange={(v) => setForm((p) => ({ ...p, cogs: v }))}
            />
            <CalculatorField
              id="tt-seller-shipping"
              label="Seller Shipping / FBT Fee"
              prefix="$"
              value={form.sellerShippingCost}
              onChange={(v) => setForm((p) => ({ ...p, sellerShippingCost: v }))}
            />
            <CalculatorField
              id="tt-referral-pct"
              label="TikTok Referral Fee"
              suffix="%"
              step="0.1"
              value={form.referralFeePercent}
              onChange={(v) => setForm((p) => ({ ...p, presetId: 'custom', referralFeePercent: v }))}
              hint="Standard US tiers: 6%–8% by category"
            />
            <CalculatorField
              id="tt-affiliate-pct"
              label="Affiliate Commission"
              suffix="%"
              step="0.5"
              value={form.affiliatePercent}
              onChange={(v) => setForm((p) => ({ ...p, affiliatePercent: v }))}
              hint="Applied to discounted item price"
            />
            <CalculatorField
              id="tt-ad-spend"
              label="Paid Ad Spend / Order"
              prefix="$"
              value={form.adSpendPerOrder}
              onChange={(v) => setForm((p) => ({ ...p, adSpendPerOrder: v }))}
            />
          </div>

          <CalculatorField
            id="tt-other-costs"
            label="Packaging, Samples & Return Buffer"
            prefix="$"
            value={form.otherCostsPerOrder}
            onChange={(v) => setForm((p) => ({ ...p, otherCostsPerOrder: v }))}
          />
        </div>

        {/* Right: Results */}
        <div className="min-w-0 flex flex-col justify-between space-y-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 xl:col-span-6">
          <div className="min-w-0 space-y-4">
            {/* Primary KPI Cards */}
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
                  Profit Margin
                </p>
                <p
                  className={`mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words ${
                    isProfitable ? 'text-slate-900' : 'text-rose-600'
                  }`}
                >
                  {formatPercent(result.profitMargin)}
                </p>
              </div>
            </div>

            {/* Secondary KPIs */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-2">
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500">Product ROI</p>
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
                <p className="text-[11px] font-medium text-slate-500">Break-Even ROAS</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {result.breakEvenRoas > 0 ? `${result.breakEvenRoas.toFixed(2)}x` : 'N/A'}
                </p>
              </div>
            </div>

            {/* Itemized Table */}
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Itemized Order Breakdown
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Gross Order Collected</dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">
                    {formatUSD(result.grossOrderCollected)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    TikTok Referral Fee ({safeNum(form.referralFeePercent)}%)
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.referralFee)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    Creator Affiliate ({safeNum(form.affiliatePercent)}%)
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.affiliateFee)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">COGS + Shipping + Other</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.totalDirectCosts)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Paid Ad Spend</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(numericInput.adSpendPerOrder)}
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

          <BreakdownBar segments={result.costBreakdown} title="Per-Order Revenue Split" />
        </div>
      </div>
    </section>
  );
}
