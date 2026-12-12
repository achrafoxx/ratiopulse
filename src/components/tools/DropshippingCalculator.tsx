import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  calculateDropshipping,
  formatDropshippingSummary,
} from '@/lib/calculators/dropshipping';
import { siteConfig } from '@/lib/config';
import { copyToClipboard, formatPercent, formatUSD, safeNum } from '@/lib/format';
import BreakdownBar from '@/components/tools/BreakdownBar';
import CalculatorField from '@/components/tools/CalculatorField';
import type { ToolDefinition } from '@/types/tool';

interface DropshippingCalculatorProps {
  tool: ToolDefinition;
}

interface FormState {
  sellingPrice: string;
  shippingCharged: string;
  supplierCogs: string;
  supplierShippingCost: string;
  gatewayRatePercent: string;
  gatewayFixedFee: string;
  adSpendCpa: string;
  refundAllowancePercent: string;
  monthlyOrders: string;
  monthlyStoreOverhead: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    sellingPrice: String(defaults.sellingPrice ?? 49.99),
    shippingCharged: String(defaults.shippingCharged ?? 0),
    supplierCogs: String(defaults.supplierCogs ?? 11.5),
    supplierShippingCost: String(defaults.supplierShippingCost ?? 5.25),
    gatewayRatePercent: String(defaults.gatewayRatePercent ?? 2.9),
    gatewayFixedFee: String(defaults.gatewayFixedFee ?? 0.3),
    adSpendCpa: String(defaults.adSpendCpa ?? 18.0),
    refundAllowancePercent: String(defaults.refundAllowancePercent ?? 4.0),
    monthlyOrders: String(defaults.monthlyOrders ?? 250),
    monthlyStoreOverhead: String(defaults.monthlyStoreOverhead ?? 149),
  };
}

export default function DropshippingCalculator({ tool }: DropshippingCalculatorProps) {
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [copied, setCopied] = useState(false);

  const numericInput = useMemo(
    () => ({
      sellingPrice: safeNum(form.sellingPrice),
      shippingCharged: safeNum(form.shippingCharged),
      supplierCogs: safeNum(form.supplierCogs),
      supplierShippingCost: safeNum(form.supplierShippingCost),
      gatewayRatePercent: safeNum(form.gatewayRatePercent),
      gatewayFixedFee: safeNum(form.gatewayFixedFee),
      adSpendCpa: safeNum(form.adSpendCpa),
      refundAllowancePercent: safeNum(form.refundAllowancePercent),
      monthlyOrders: safeNum(form.monthlyOrders),
      monthlyStoreOverhead: safeNum(form.monthlyStoreOverhead),
    }),
    [form]
  );

  const result = useMemo(() => calculateDropshipping(numericInput), [numericInput]);

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatDropshippingSummary(numericInput, result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isProfitable = result.netProfitPerOrder >= 0;

  return (
    <section
      aria-label="Dropshipping Profit and Break-Even CPA Calculator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            Dropshipping Unit Economics &amp; CPA Inputs
          </h2>
          <p className="text-xs text-slate-500">
            Includes supplier shipping, gateway fees, refund/chargeback allowance, and Break-Even
            CPA.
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
            id="ds-price"
            label="Retail Selling Price"
            prefix="$"
            value={form.sellingPrice}
            onChange={(v) => setForm((p) => ({ ...p, sellingPrice: v }))}
          />
          <CalculatorField
            id="ds-ship-charged"
            label="Buyer-Paid Shipping"
            prefix="$"
            value={form.shippingCharged}
            onChange={(v) => setForm((p) => ({ ...p, shippingCharged: v }))}
            hint="$0.00 for Free US Shipping"
          />
          <CalculatorField
            id="ds-cogs"
            label="Supplier Product Cost (COGS)"
            prefix="$"
            value={form.supplierCogs}
            onChange={(v) => setForm((p) => ({ ...p, supplierCogs: v }))}
          />
          <CalculatorField
            id="ds-sup-ship"
            label="Supplier Shipping Cost"
            prefix="$"
            value={form.supplierShippingCost}
            onChange={(v) => setForm((p) => ({ ...p, supplierShippingCost: v }))}
          />
          <CalculatorField
            id="ds-gw-rate"
            label="Payment Gateway Rate %"
            suffix="%"
            step="0.1"
            value={form.gatewayRatePercent}
            onChange={(v) => setForm((p) => ({ ...p, gatewayRatePercent: v }))}
          />
          <CalculatorField
            id="ds-gw-fixed"
            label="Gateway Fixed Fee"
            prefix="$"
            value={form.gatewayFixedFee}
            onChange={(v) => setForm((p) => ({ ...p, gatewayFixedFee: v }))}
          />
          <CalculatorField
            id="ds-cpa"
            label="Ad Spend per Order (CPA)"
            prefix="$"
            value={form.adSpendCpa}
            onChange={(v) => setForm((p) => ({ ...p, adSpendCpa: v }))}
          />
          <CalculatorField
            id="ds-refund"
            label="Refund / Chargeback Allowance"
            suffix="%"
            step="0.5"
            value={form.refundAllowancePercent}
            onChange={(v) => setForm((p) => ({ ...p, refundAllowancePercent: v }))}
            hint="Typical US range: 3%–5%"
          />
          <CalculatorField
            id="ds-orders"
            label="Est. Monthly Orders"
            step="10"
            value={form.monthlyOrders}
            onChange={(v) => setForm((p) => ({ ...p, monthlyOrders: v }))}
          />
          <CalculatorField
            id="ds-overhead"
            label="Monthly Store &amp; App Cost"
            prefix="$"
            step="10"
            value={form.monthlyStoreOverhead}
            onChange={(v) => setForm((p) => ({ ...p, monthlyStoreOverhead: v }))}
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
                  Net Profit / Unit
                </p>
                <p
                  className={`mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words ${
                    isProfitable ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {formatUSD(result.netProfitPerOrder)}
                </p>
                <p className="mt-1 text-[11px] font-semibold tabular-nums text-slate-600">
                  {formatPercent(result.netMarginPercent)} net margin
                </p>
              </div>

              <div className="min-w-0 rounded-xl border border-sky-200 bg-sky-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Max Allowable CPA
                </p>
                <p className="mt-1 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-extrabold tracking-tight tabular-nums break-words text-sky-800">
                  {formatUSD(result.maxAllowableCpa)}
                </p>
                <p className="mt-1 text-[11px] font-semibold tabular-nums text-slate-600">
                  Break-Even ROAS:{' '}
                  {result.breakEvenRoas > 0 ? `${result.breakEvenRoas.toFixed(2)}x` : 'N/A'}
                </p>
              </div>
            </div>

            {/* Itemized Order Breakdown */}
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Per-Order &amp; Monthly P&amp;L
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Gross Order Revenue</dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">
                    {formatUSD(result.grossOrderRevenue)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Supplier COGS + Shipping</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.totalSupplierCosts)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Payment Gateway Fee</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.paymentGatewayFee)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">
                    Refund / Chargeback Reserve ({safeNum(form.refundAllowancePercent)}%)
                  </dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(result.refundReserve)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="min-w-0 text-slate-600">Ad Spend per Order (CPA)</dt>
                  <dd className="shrink-0 whitespace-nowrap font-medium tabular-nums text-rose-600">
                    -{formatUSD(numericInput.adSpendCpa)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-2">
                  <dt className="min-w-0 font-bold text-slate-900">
                    Monthly Net ({numericInput.monthlyOrders} orders, after overhead)
                  </dt>
                  <dd
                    className={`shrink-0 whitespace-nowrap font-bold tabular-nums ${
                      result.monthlyNetProfitAfterOverhead >= 0
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {formatUSD(result.monthlyNetProfitAfterOverhead)}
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
