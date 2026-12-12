import { useMemo, useState } from 'react';
import { ArrowRightLeft, Check, Copy, RotateCcw, Trophy } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import {
  calculateStripePayPal,
  formatStripePayPalSummary,
  type FeeMode,
} from '@/lib/calculators/stripePayPal';
import { copyToClipboard, formatPercent, formatUSD, safeNum } from '@/lib/format';
import CalculatorField from '@/components/tools/CalculatorField';
import type { FeePreset, ToolDefinition } from '@/types/tool';

interface StripePayPalCalculatorProps {
  tool: ToolDefinition;
}

interface FormState {
  mode: FeeMode;
  amount: string;
  transactionCount: string;
  stripePresetId: string;
  stripeRatePercent: string;
  stripeFixedFee: string;
  stripeFeeCap: string;
  paypalPresetId: string;
  paypalRatePercent: string;
  paypalFixedFee: string;
  paypalFeeCap: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    mode: (defaults.mode === 'reverse' ? 'reverse' : 'standard') as FeeMode,
    amount: String(defaults.amount ?? 500),
    transactionCount: String(defaults.transactionCount ?? 1),
    stripePresetId: String(defaults.stripePresetId ?? 'stripe-domestic-card'),
    stripeRatePercent: String(defaults.stripeRatePercent ?? 2.9),
    stripeFixedFee: String(defaults.stripeFixedFee ?? 0.3),
    stripeFeeCap: String(defaults.stripeFeeCap ?? 0),
    paypalPresetId: String(defaults.paypalPresetId ?? 'paypal-checkout-invoicing'),
    paypalRatePercent: String(defaults.paypalRatePercent ?? 3.49),
    paypalFixedFee: String(defaults.paypalFixedFee ?? 0.49),
    paypalFeeCap: String(defaults.paypalFeeCap ?? 0),
  };
}

export default function StripePayPalCalculator({ tool }: StripePayPalCalculatorProps) {
  const stripePresets: FeePreset[] = tool.presets.stripe ?? [];
  const paypalPresets: FeePreset[] = tool.presets.paypal ?? [];
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [copied, setCopied] = useState(false);

  const activeStripePreset =
    stripePresets.find((p) => p.id === form.stripePresetId) ?? stripePresets[0];
  const activePayPalPreset =
    paypalPresets.find((p) => p.id === form.paypalPresetId) ?? paypalPresets[0];

  const numericInput = useMemo(
    () => ({
      mode: form.mode,
      amount: safeNum(form.amount),
      transactionCount: Math.max(1, Math.round(safeNum(form.transactionCount, 1))),
      stripeRatePercent: safeNum(form.stripeRatePercent),
      stripeFixedFee: safeNum(form.stripeFixedFee),
      stripeFeeCap: safeNum(form.stripeFeeCap),
      stripeLabel: activeStripePreset?.label ?? 'Custom Stripe Rate',
      paypalRatePercent: safeNum(form.paypalRatePercent),
      paypalFixedFee: safeNum(form.paypalFixedFee),
      paypalFeeCap: safeNum(form.paypalFeeCap),
      paypalLabel: activePayPalPreset?.label ?? 'Custom PayPal Rate',
    }),
    [form, activeStripePreset, activePayPalPreset]
  );

  const result = useMemo(() => calculateStripePayPal(numericInput), [numericInput]);

  const handleStripePreset = (presetId: string) => {
    const matched = stripePresets.find((p) => p.id === presetId);
    setForm((prev) => ({
      ...prev,
      stripePresetId: presetId,
      stripeRatePercent:
        matched && presetId !== 'stripe-custom' ? String(matched.ratePercent) : prev.stripeRatePercent,
      stripeFixedFee:
        matched && presetId !== 'stripe-custom'
          ? String(matched.fixedFee ?? 0)
          : prev.stripeFixedFee,
      stripeFeeCap:
        matched && presetId !== 'stripe-custom' ? String(matched.feeCap ?? 0) : prev.stripeFeeCap,
    }));
  };

  const handlePayPalPreset = (presetId: string) => {
    const matched = paypalPresets.find((p) => p.id === presetId);
    setForm((prev) => ({
      ...prev,
      paypalPresetId: presetId,
      paypalRatePercent:
        matched && presetId !== 'paypal-custom' ? String(matched.ratePercent) : prev.paypalRatePercent,
      paypalFixedFee:
        matched && presetId !== 'paypal-custom'
          ? String(matched.fixedFee ?? 0)
          : prev.paypalFixedFee,
      paypalFeeCap:
        matched && presetId !== 'paypal-custom' ? String(matched.feeCap ?? 0) : prev.paypalFeeCap,
    }));
  };

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatStripePayPalSummary(numericInput, result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      aria-label="Stripe and PayPal Fee Calculator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            Side-by-Side US Fee Comparison
          </h2>
          <p className="text-xs text-slate-500">
            Switch between Standard Fee Deduction and Reverse Gross-Up Invoice pricing.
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

      <div className="space-y-6 p-4 sm:p-6">
        {/* Mode Switch + Primary Amount */}
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 xl:grid-cols-12 xl:items-end">
          <div className="min-w-0 xl:col-span-5">
            <span className="block text-xs font-semibold text-slate-700">Calculation Mode</span>
            <div className="mt-1.5 grid grid-cols-1 gap-1 rounded-lg border border-slate-300 bg-white p-1 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, mode: 'standard' }))}
                className={`min-h-[36px] rounded-md px-2.5 py-2 text-xs font-semibold transition-colors ${
                  form.mode === 'standard'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Charge $X (Standard)
              </button>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, mode: 'reverse' }))}
                className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-md px-2.5 py-2 text-xs font-semibold transition-colors ${
                  form.mode === 'reverse'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowRightLeft className="h-3 w-3 shrink-0" aria-hidden="true" />
                Net $X (Reverse)
              </button>
            </div>
          </div>

          <div className="min-w-0 xl:col-span-4">
            <CalculatorField
              id="sp-amount"
              label={
                form.mode === 'standard'
                  ? 'Invoice / Charge Amount'
                  : 'Target Net Payout You Want'
              }
              prefix="$"
              value={form.amount}
              onChange={(v) => setForm((p) => ({ ...p, amount: v }))}
            />
          </div>

          <div className="min-w-0 xl:col-span-3">
            <CalculatorField
              id="sp-tx-count"
              label="Transactions"
              step="1"
              min="1"
              value={form.transactionCount}
              onChange={(v) => setForm((p) => ({ ...p, transactionCount: v }))}
            />
          </div>
        </div>

        {/* Side-by-side Providers */}
        <div className="grid gap-5 xl:grid-cols-2">
          {/* Stripe Column */}
          <div
            className={`min-w-0 rounded-xl border p-4 sm:p-5 transition-colors ${
              result.cheaperProvider === 'stripe'
                ? 'border-emerald-300 bg-emerald-50/30'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 items-center rounded-md bg-indigo-600 px-2.5 text-xs font-bold text-white">
                  Stripe
                </span>
                <span className="text-xs font-medium text-slate-500">US Rates</span>
              </div>
              {result.cheaperProvider === 'stripe' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-emerald-800">
                  <Trophy className="h-3 w-3 shrink-0" aria-hidden="true" />
                  Saves {formatUSD(result.savingsPerTx)}/tx
                </span>
              )}
            </div>

            <div className="mt-4 min-w-0">
              <label htmlFor="stripe-preset" className="block text-xs font-semibold text-slate-700">
                Stripe Payment Method
              </label>
              <select
                id="stripe-preset"
                value={form.stripePresetId}
                onChange={(e) => handleStripePreset(e.target.value)}
                className="ui-select mt-1.5 min-h-[42px] w-full truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
              >
                {stripePresets.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <CalculatorField
                id="stripe-rate"
                label="Rate"
                suffix="%"
                step="0.05"
                value={form.stripeRatePercent}
                onChange={(v) =>
                  setForm((p) => ({ ...p, stripePresetId: 'stripe-custom', stripeRatePercent: v }))
                }
              />
              <CalculatorField
                id="stripe-fixed"
                label="Fixed"
                prefix="$"
                value={form.stripeFixedFee}
                onChange={(v) =>
                  setForm((p) => ({ ...p, stripePresetId: 'stripe-custom', stripeFixedFee: v }))
                }
              />
              <CalculatorField
                id="stripe-cap"
                label="Fee Cap"
                prefix="$"
                value={form.stripeFeeCap}
                onChange={(v) =>
                  setForm((p) => ({ ...p, stripePresetId: 'stripe-custom', stripeFeeCap: v }))
                }
              />
            </div>

            <dl className="mt-5 space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="min-w-0 text-slate-600">
                  {form.mode === 'reverse' ? 'Exact Amount to Invoice' : 'Gross Charged'}
                </dt>
                <dd className="shrink-0 whitespace-nowrap text-base font-bold tabular-nums text-slate-900">
                  {formatUSD(result.stripe.grossPerTx)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="min-w-0 text-slate-600">
                  Stripe Processing Fee{' '}
                  {result.stripe.capApplied && (
                    <span className="ml-1 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-800">
                      CAP HIT
                    </span>
                  )}
                </dt>
                <dd className="shrink-0 whitespace-nowrap text-right font-semibold tabular-nums text-rose-600">
                  -{formatUSD(result.stripe.feePerTx)} (
                  {formatPercent(result.stripe.effectiveRatePercent)})
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-2">
                <dt className="min-w-0 font-bold text-slate-900">Net Payout Kept</dt>
                <dd className="shrink-0 whitespace-nowrap text-lg font-extrabold tabular-nums text-emerald-700">
                  {formatUSD(result.stripe.netPerTx)}
                </dd>
              </div>
              {result.transactionCount > 1 && (
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-dashed border-slate-200 pt-2 text-xs text-slate-500">
                  <dt className="min-w-0">Total ({result.transactionCount}× txs) Fees / Net</dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-700">
                    -{formatUSD(result.stripe.totalFee)} / {formatUSD(result.stripe.totalNet)}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* PayPal Column */}
          <div
            className={`min-w-0 rounded-xl border p-4 sm:p-5 transition-colors ${
              result.cheaperProvider === 'paypal'
                ? 'border-emerald-300 bg-emerald-50/30'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 items-center rounded-md bg-sky-700 px-2.5 text-xs font-bold text-white">
                  PayPal
                </span>
                <span className="text-xs font-medium text-slate-500">US Rates</span>
              </div>
              {result.cheaperProvider === 'paypal' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-emerald-800">
                  <Trophy className="h-3 w-3 shrink-0" aria-hidden="true" />
                  Saves {formatUSD(result.savingsPerTx)}/tx
                </span>
              )}
            </div>

            <div className="mt-4 min-w-0">
              <label htmlFor="paypal-preset" className="block text-xs font-semibold text-slate-700">
                PayPal Payment Method
              </label>
              <select
                id="paypal-preset"
                value={form.paypalPresetId}
                onChange={(e) => handlePayPalPreset(e.target.value)}
                className="ui-select mt-1.5 min-h-[42px] w-full truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
              >
                {paypalPresets.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <CalculatorField
                id="paypal-rate"
                label="Rate"
                suffix="%"
                step="0.05"
                value={form.paypalRatePercent}
                onChange={(v) =>
                  setForm((p) => ({ ...p, paypalPresetId: 'paypal-custom', paypalRatePercent: v }))
                }
              />
              <CalculatorField
                id="paypal-fixed"
                label="Fixed"
                prefix="$"
                value={form.paypalFixedFee}
                onChange={(v) =>
                  setForm((p) => ({ ...p, paypalPresetId: 'paypal-custom', paypalFixedFee: v }))
                }
              />
              <CalculatorField
                id="paypal-cap"
                label="Fee Cap"
                prefix="$"
                value={form.paypalFeeCap}
                onChange={(v) =>
                  setForm((p) => ({ ...p, paypalPresetId: 'paypal-custom', paypalFeeCap: v }))
                }
              />
            </div>

            <dl className="mt-5 space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="min-w-0 text-slate-600">
                  {form.mode === 'reverse' ? 'Exact Amount to Invoice' : 'Gross Charged'}
                </dt>
                <dd className="shrink-0 whitespace-nowrap text-base font-bold tabular-nums text-slate-900">
                  {formatUSD(result.paypal.grossPerTx)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="min-w-0 text-slate-600">PayPal Processing Fee</dt>
                <dd className="shrink-0 whitespace-nowrap text-right font-semibold tabular-nums text-rose-600">
                  -{formatUSD(result.paypal.feePerTx)} (
                  {formatPercent(result.paypal.effectiveRatePercent)})
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-2">
                <dt className="min-w-0 font-bold text-slate-900">Net Payout Kept</dt>
                <dd className="shrink-0 whitespace-nowrap text-lg font-extrabold tabular-nums text-emerald-700">
                  {formatUSD(result.paypal.netPerTx)}
                </dd>
              </div>
              {result.transactionCount > 1 && (
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-dashed border-slate-200 pt-2 text-xs text-slate-500">
                  <dt className="min-w-0">Total ({result.transactionCount}× txs) Fees / Net</dt>
                  <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-700">
                    -{formatUSD(result.paypal.totalFee)} / {formatUSD(result.paypal.totalNet)}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Comparison Summary Banner */}
        <div className="rounded-xl border border-slate-200 bg-slate-900 px-5 py-3.5 text-sm text-white">
          {result.cheaperProvider === 'tie' ? (
            <p className="font-medium">
              Both Stripe and PayPal result in identical processing fees for these exact settings.
            </p>
          ) : (
            <p className="font-medium">
              <strong className="text-emerald-400">
                {result.cheaperProvider === 'stripe' ? 'Stripe' : 'PayPal'}
              </strong>{' '}
              is cheaper by{' '}
              <strong className="tabular-nums">{formatUSD(result.savingsPerTx)}</strong> per
              transaction
              {result.transactionCount > 1
                ? ` (${formatUSD(result.totalSavings)} total across ${result.transactionCount} transactions)`
                : ''}
              .
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
