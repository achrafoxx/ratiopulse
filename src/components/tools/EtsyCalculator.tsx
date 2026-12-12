import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { calculateEtsy, formatEtsySummary } from '@/lib/calculators/etsy';
import { siteConfig } from '@/lib/config';
import { copyToClipboard, formatPercent, formatUSD, safeNum } from '@/lib/format';
import BreakdownBar from '@/components/tools/BreakdownBar';
import CalculatorField from '@/components/tools/CalculatorField';
import type { FeePreset, ToolDefinition } from '@/types/tool';

interface EtsyCalculatorProps {
  tool: ToolDefinition;
}

interface FormState {
  offsiteTierId: string;
  itemPrice: string;
  shippingCharged: string;
  sellerDiscount: string;
  salesTaxCollected: string;
  quantity: string;
  listingFeePerUnit: string;
  transactionFeePercent: string;
  paymentProcessingPercent: string;
  paymentProcessingFixed: string;
  offsiteAdsPercent: string;
  cogs: string;
  sellerShippingCost: string;
  etsyAdsSpendPerOrder: string;
  packagingAndOtherCost: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    offsiteTierId: String(defaults.offsiteTierId ?? 'none'),
    itemPrice: String(defaults.itemPrice ?? 42),
    shippingCharged: String(defaults.shippingCharged ?? 4.99),
    sellerDiscount: String(defaults.sellerDiscount ?? 0),
    salesTaxCollected: String(defaults.salesTaxCollected ?? 3.29),
    quantity: String(defaults.quantity ?? 1),
    listingFeePerUnit: String(defaults.listingFeePerUnit ?? 0.2),
    transactionFeePercent: String(defaults.transactionFeePercent ?? 6.5),
    paymentProcessingPercent: String(defaults.paymentProcessingPercent ?? 3.0),
    paymentProcessingFixed: String(defaults.paymentProcessingFixed ?? 0.25),
    offsiteAdsPercent: String(defaults.offsiteAdsPercent ?? 0),
    cogs: String(defaults.cogs ?? 12.5),
    sellerShippingCost: String(defaults.sellerShippingCost ?? 4.65),
    etsyAdsSpendPerOrder: String(defaults.etsyAdsSpendPerOrder ?? 1.5),
    packagingAndOtherCost: String(defaults.packagingAndOtherCost ?? 0.85),
  };
}

export default function EtsyCalculator({ tool }: EtsyCalculatorProps) {
  const offsitePresets: FeePreset[] = tool.presets.offsiteTiers ?? [];
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [copied, setCopied] = useState(false);

  const activePreset = offsitePresets.find((p) => p.id === form.offsiteTierId);

  const numericInput = useMemo(
    () => ({
      itemPrice: safeNum(form.itemPrice),
      shippingCharged: safeNum(form.shippingCharged),
      sellerDiscount: safeNum(form.sellerDiscount),
      salesTaxCollected: safeNum(form.salesTaxCollected),
      quantity: Math.max(1, Math.round(safeNum(form.quantity, 1))),
      listingFeePerUnit: safeNum(form.listingFeePerUnit),
      transactionFeePercent: safeNum(form.transactionFeePercent),
      paymentProcessingPercent: safeNum(form.paymentProcessingPercent),
      paymentProcessingFixed: safeNum(form.paymentProcessingFixed),
      offsiteAdsPercent: safeNum(form.offsiteAdsPercent),
      cogs: safeNum(form.cogs),
      sellerShippingCost: safeNum(form.sellerShippingCost),
      etsyAdsSpendPerOrder: safeNum(form.etsyAdsSpendPerOrder),
      packagingAndOtherCost: safeNum(form.packagingAndOtherCost),
    }),
    [form]
  );

  const result = useMemo(() => calculateEtsy(numericInput), [numericInput]);

  const handleOffsiteChange = (tierId: string) => {
    const matched = offsitePresets.find((p) => p.id === tierId);
    setForm((prev) => ({
      ...prev,
      offsiteTierId: tierId,
      offsiteAdsPercent: matched ? String(matched.ratePercent) : prev.offsiteAdsPercent,
    }));
  };

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatEtsySummary(numericInput, result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isProfitable = result.netProfit >= 0;

  return (
    <section
      aria-label="Etsy Seller Fee and Profit Calculator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            Etsy US Listing, Payment &amp; Cost Inputs
          </h2>
          <p className="text-xs text-slate-500">
            Includes $0.20 listing fee, 6.5% transaction fee, 3% + $0.25 Etsy Payments, and Offsite
            Ads.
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
            <label htmlFor="etsy-offsite" className="block text-xs font-semibold text-slate-700">
              Etsy Offsite Ads Attribution Scenario
            </label>
            <select
              id="etsy-offsite"
              value={form.offsiteTierId}
              onChange={(e) => handleOffsiteChange(e.target.value)}
              className="ui-select mt-1.5 min-h-[42px] w-full truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
            >
              {offsitePresets.map((preset) => (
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
              id="et-price"
              label="Item Price"
              prefix="$"
              value={form.itemPrice}
              onChange={(v) => setForm((p) => ({ ...p, itemPrice: v }))}
            />
            <CalculatorField
              id="et-discount"
              label="Seller Coupon / Discount"
              prefix="$"
              value={form.sellerDiscount}
              onChange={(v) => setForm((p) => ({ ...p, sellerDiscount: v }))}
            />
            <CalculatorField
              id="et-ship-charged"
              label="Buyer-Paid Shipping"
              prefix="$"
              value={form.shippingCharged}
              onChange={(v) => setForm((p) => ({ ...p, shippingCharged: v }))}
              hint="6.5% transaction fee applies"
            />
            <CalculatorField
              id="et-sales-tax"
              label="Sales Tax Collected"
              prefix="$"
              value={form.salesTaxCollected}
              onChange={(v) => setForm((p) => ({ ...p, salesTaxCollected: v }))}
              hint="3.0% payment fee applies"
            />
            <CalculatorField
              id="et-cogs"
              label="Materials / POD COGS"
              prefix="$"
              value={form.cogs}
              onChange={(v) => setForm((p) => ({ ...p, cogs: v }))}
            />
            <CalculatorField
              id="et-ship-cost"
              label="Your Shipping Label Cost"
              prefix="$"
              value={form.sellerShippingCost}
              onChange={(v) => setForm((p) => ({ ...p, sellerShippingCost: v }))}
            />
            <CalculatorField
              id="et-packaging"
              label="Packaging &amp; Supplies"
              prefix="$"
              value={form.packagingAndOtherCost}
              onChange={(v) => setForm((p) => ({ ...p, packagingAndOtherCost: v }))}
            />
            <CalculatorField
              id="et-ads"
              label="Etsy Onsite Ads / Order"
              prefix="$"
              value={form.etsyAdsSpendPerOrder}
              onChange={(v) => setForm((p) => ({ ...p, etsyAdsSpendPerOrder: v }))}
            />
            <CalculatorField
              id="et-tx-pct"
              label="Transaction Fee %"
              suffix="%"
              step="0.1"
              value={form.transactionFeePercent}
              onChange={(v) => setForm((p) => ({ ...p, transactionFeePercent: v }))}
            />
            <CalculatorField
              id="et-offsite-pct"
              label="Offsite Ads Fee %"
              suffix="%"
              step="1"
              value={form.offsiteAdsPercent}
              onChange={(v) => setForm((p) => ({ ...p, offsiteAdsPercent: v }))}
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
                <p className="text-[11px] font-medium text-slate-500">Etsy Fee Rate</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatPercent(result.effectiveEtsyFeeRate)}
                </p>
              </div>
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500">Product ROI</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatPercent(result.roi, 1)}
                </p>
              </div>
              <div className="col-span-2 min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 sm:col-span-1 xl:col-span-2">
                <p className="text-[11px] font-medium text-slate-500">Break-Even Price</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums break-words text-slate-900">
                  {formatUSD(result.breakEvenPrice)}
                </p>
              </div>
            </div>

            {/* Itemized Table */}
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Itemized Etsy Fee &amp; Cost Breakdown
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Gross Order Revenue (ex-tax)</dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">
                    {formatUSD(result.grossOrderRevenue)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Listing Fee ($0.20)</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.listingFee)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    Transaction Fee ({safeNum(form.transactionFeePercent)}%)
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.transactionFee)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    Etsy Payments ({safeNum(form.paymentProcessingPercent)}% + $
                    {safeNum(form.paymentProcessingFixed).toFixed(2)})
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.paymentProcessingFee)}
                  </dd>
                </div>
                {result.offsiteAdsFee > 0 && (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="min-w-0 text-slate-600">
                      Offsite Ads ({safeNum(form.offsiteAdsPercent)}%
                      {result.offsiteAdsCapped ? ', $100 cap' : ''})
                    </dt>
                    <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                      -{formatUSD(result.offsiteAdsFee)}
                    </dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">COGS + Shipping Label + Packaging</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.totalDirectCosts)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Etsy Onsite Ads</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(numericInput.etsyAdsSpendPerOrder)}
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
