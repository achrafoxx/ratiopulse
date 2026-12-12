import { clampNonNegative, formatPercent, formatUSD } from '../format.ts';

export type FeeMode = 'standard' | 'reverse';

export interface StripePayPalInput {
  mode: FeeMode;
  amount: number;
  transactionCount: number;
  stripeRatePercent: number;
  stripeFixedFee: number;
  stripeFeeCap: number;
  stripeLabel: string;
  paypalRatePercent: number;
  paypalFixedFee: number;
  paypalFeeCap: number;
  paypalLabel: string;
}

export interface ProviderFeeBreakdown {
  grossPerTx: number;
  feePerTx: number;
  netPerTx: number;
  effectiveRatePercent: number;
  capApplied: boolean;
  totalGross: number;
  totalFee: number;
  totalNet: number;
}

export interface StripePayPalResult {
  mode: FeeMode;
  transactionCount: number;
  stripe: ProviderFeeBreakdown;
  paypal: ProviderFeeBreakdown;
  cheaperProvider: 'stripe' | 'paypal' | 'tie';
  savingsPerTx: number;
  totalSavings: number;
}

function computeProvider(
  amount: number,
  mode: FeeMode,
  ratePercent: number,
  fixedFee: number,
  feeCap: number,
  transactionCount: number
): ProviderFeeBreakdown {
  const safeAmount = clampNonNegative(amount);
  const r = Math.min(0.99, clampNonNegative(ratePercent) / 100);
  const f = clampNonNegative(fixedFee);
  const cap = clampNonNegative(feeCap);
  const count = Math.max(1, Math.round(clampNonNegative(transactionCount)));

  let grossPerTx = 0;
  let feePerTx = 0;
  let netPerTx = 0;
  let capApplied = false;

  if (safeAmount > 0) {
    if (mode === 'standard') {
      grossPerTx = safeAmount;
      const uncappedFee = grossPerTx * r + f;
      if (cap > 0 && uncappedFee > cap) {
        feePerTx = cap;
        capApplied = true;
      } else {
        feePerTx = uncappedFee;
      }
      netPerTx = Math.max(0, grossPerTx - feePerTx);
    } else {
      // Reverse mode: user wants to receive safeAmount net after fees
      const denom = Math.max(0.01, 1 - r);
      const uncappedGross = (safeAmount + f) / denom;
      const uncappedFee = uncappedGross - safeAmount;
      if (cap > 0 && uncappedFee > cap) {
        feePerTx = cap;
        grossPerTx = safeAmount + cap;
        capApplied = true;
      } else {
        feePerTx = uncappedFee;
        grossPerTx = uncappedGross;
      }
      netPerTx = safeAmount;
    }
  }

  const effectiveRatePercent = grossPerTx > 0 ? (feePerTx / grossPerTx) * 100 : 0;

  return {
    grossPerTx,
    feePerTx,
    netPerTx,
    effectiveRatePercent,
    capApplied,
    totalGross: grossPerTx * count,
    totalFee: feePerTx * count,
    totalNet: netPerTx * count,
  };
}

export function calculateStripePayPal(raw: StripePayPalInput): StripePayPalResult {
  const transactionCount = Math.max(1, Math.round(clampNonNegative(raw.transactionCount || 1)));

  const stripe = computeProvider(
    raw.amount,
    raw.mode,
    raw.stripeRatePercent,
    raw.stripeFixedFee,
    raw.stripeFeeCap,
    transactionCount
  );

  const paypal = computeProvider(
    raw.amount,
    raw.mode,
    raw.paypalRatePercent,
    raw.paypalFixedFee,
    raw.paypalFeeCap,
    transactionCount
  );

  const diff = Math.abs(stripe.feePerTx - paypal.feePerTx);
  let cheaperProvider: 'stripe' | 'paypal' | 'tie' = 'tie';
  if (diff >= 0.005) {
    cheaperProvider = stripe.feePerTx < paypal.feePerTx ? 'stripe' : 'paypal';
  }

  return {
    mode: raw.mode,
    transactionCount,
    stripe,
    paypal,
    cheaperProvider,
    savingsPerTx: diff,
    totalSavings: diff * transactionCount,
  };
}

export function formatStripePayPalSummary(
  input: StripePayPalInput,
  result: StripePayPalResult,
  brandName: string
): string {
  const modeLabel =
    result.mode === 'standard'
      ? `Standard (Charge ${formatUSD(input.amount)})`
      : `Reverse Fee (Receive ${formatUSD(input.amount)} net)`;

  const winnerLine =
    result.cheaperProvider === 'tie'
      ? 'Result: Stripe and PayPal cost the same.'
      : `Lower Fee: ${result.cheaperProvider === 'stripe' ? 'Stripe' : 'PayPal'} saves ${formatUSD(result.savingsPerTx)} per tx (${formatUSD(result.totalSavings)} total)`;

  return [
    `Stripe vs. PayPal US Fee Summary (${brandName})`,
    `----------------------------------------`,
    `Mode: ${modeLabel}`,
    `Transactions: ${result.transactionCount}`,
    ``,
    `STRIPE (${input.stripeLabel})`,
    `  Charge / Invoice: ${formatUSD(result.stripe.grossPerTx)}`,
    `  Processing Fee:   -${formatUSD(result.stripe.feePerTx)} (${formatPercent(result.stripe.effectiveRatePercent)})`,
    `  You Keep (Net):   ${formatUSD(result.stripe.netPerTx)}`,
    ``,
    `PAYPAL (${input.paypalLabel})`,
    `  Charge / Invoice: ${formatUSD(result.paypal.grossPerTx)}`,
    `  Processing Fee:   -${formatUSD(result.paypal.feePerTx)} (${formatPercent(result.paypal.effectiveRatePercent)})`,
    `  You Keep (Net):   ${formatUSD(result.paypal.netPerTx)}`,
    `----------------------------------------`,
    winnerLine,
  ].join('\n');
}
