import { clampNonNegative, formatPercent, formatUSD } from '../format.ts';
import type { BreakdownSegment } from '../../types/tool.ts';

export interface DropshippingInput {
  sellingPrice: number;
  shippingCharged: number;
  supplierCogs: number;
  supplierShippingCost: number;
  gatewayRatePercent: number;
  gatewayFixedFee: number;
  adSpendCpa: number;
  refundAllowancePercent: number;
  monthlyOrders: number;
  monthlyStoreOverhead: number;
}

export interface DropshippingResult {
  grossOrderRevenue: number;
  paymentGatewayFee: number;
  refundReserve: number;
  totalSupplierCosts: number;
  totalPreAdVariableCosts: number;
  maxAllowableCpa: number;
  breakEvenRoas: number;
  totalCostsPerOrder: number;
  netProfitPerOrder: number;
  netMarginPercent: number;
  roiPercent: number;
  monthlyRevenue: number;
  monthlyProfitBeforeOverhead: number;
  monthlyNetProfitAfterOverhead: number;
  costBreakdown: BreakdownSegment[];
}

export function calculateDropshipping(raw: DropshippingInput): DropshippingResult {
  const sellingPrice = clampNonNegative(raw.sellingPrice);
  const shippingCharged = clampNonNegative(raw.shippingCharged);
  const supplierCogs = clampNonNegative(raw.supplierCogs);
  const supplierShippingCost = clampNonNegative(raw.supplierShippingCost);
  const gatewayRatePercent = Math.min(99, clampNonNegative(raw.gatewayRatePercent));
  const gatewayFixedFee = clampNonNegative(raw.gatewayFixedFee);
  const adSpendCpa = clampNonNegative(raw.adSpendCpa);
  const refundAllowancePercent = Math.min(99, clampNonNegative(raw.refundAllowancePercent));
  const monthlyOrders = Math.max(0, Math.round(clampNonNegative(raw.monthlyOrders)));
  const monthlyStoreOverhead = clampNonNegative(raw.monthlyStoreOverhead);

  const grossOrderRevenue = sellingPrice + shippingCharged;
  const gatewayRate = gatewayRatePercent / 100;
  const refundRate = refundAllowancePercent / 100;

  const paymentGatewayFee =
    grossOrderRevenue > 0 ? grossOrderRevenue * gatewayRate + gatewayFixedFee : 0;
  const refundReserve = grossOrderRevenue * refundRate;
  const totalSupplierCosts = supplierCogs + supplierShippingCost;
  const totalPreAdVariableCosts = totalSupplierCosts + paymentGatewayFee + refundReserve;

  const maxAllowableCpa = Math.max(0, grossOrderRevenue - totalPreAdVariableCosts);
  const breakEvenRoas = maxAllowableCpa > 0 ? grossOrderRevenue / maxAllowableCpa : 0;

  const totalCostsPerOrder = totalPreAdVariableCosts + adSpendCpa;
  const netProfitPerOrder = grossOrderRevenue - totalCostsPerOrder;
  const netMarginPercent =
    grossOrderRevenue > 0 ? (netProfitPerOrder / grossOrderRevenue) * 100 : 0;
  const investedPerOrder = totalSupplierCosts + adSpendCpa;
  const roiPercent = investedPerOrder > 0 ? (netProfitPerOrder / investedPerOrder) * 100 : 0;

  const monthlyRevenue = grossOrderRevenue * monthlyOrders;
  const monthlyProfitBeforeOverhead = netProfitPerOrder * monthlyOrders;
  const monthlyNetProfitAfterOverhead = monthlyProfitBeforeOverhead - monthlyStoreOverhead;

  const barDenom = Math.max(grossOrderRevenue, totalCostsPerOrder, 0.01);
  const costBreakdown: BreakdownSegment[] = [
    {
      label: 'Net Profit',
      amount: Math.max(0, netProfitPerOrder),
      percent: Math.max(0, (netProfitPerOrder / barDenom) * 100),
      colorClass: 'bg-emerald-500',
    },
    {
      label: 'Supplier COGS & Ship',
      amount: totalSupplierCosts,
      percent: (totalSupplierCosts / barDenom) * 100,
      colorClass: 'bg-slate-700',
    },
    {
      label: 'Ad Spend (CPA)',
      amount: adSpendCpa,
      percent: (adSpendCpa / barDenom) * 100,
      colorClass: 'bg-amber-500',
    },
    {
      label: 'Gateway & Refunds',
      amount: paymentGatewayFee + refundReserve,
      percent: ((paymentGatewayFee + refundReserve) / barDenom) * 100,
      colorClass: 'bg-sky-500',
    },
  ];

  return {
    grossOrderRevenue,
    paymentGatewayFee,
    refundReserve,
    totalSupplierCosts,
    totalPreAdVariableCosts,
    maxAllowableCpa,
    breakEvenRoas,
    totalCostsPerOrder,
    netProfitPerOrder,
    netMarginPercent,
    roiPercent,
    monthlyRevenue,
    monthlyProfitBeforeOverhead,
    monthlyNetProfitAfterOverhead,
    costBreakdown,
  };
}

export function formatDropshippingSummary(
  input: DropshippingInput,
  result: DropshippingResult,
  brandName: string
): string {
  return [
    `Dropshipping Profit & Break-Even CPA Summary (${brandName})`,
    `----------------------------------------`,
    `Gross Order Revenue: ${formatUSD(result.grossOrderRevenue)}`,
    `Supplier COGS + Shipping: -${formatUSD(result.totalSupplierCosts)}`,
    `Payment Gateway (${input.gatewayRatePercent}% + $${input.gatewayFixedFee.toFixed(2)}): -${formatUSD(result.paymentGatewayFee)}`,
    `Refund / Chargeback Reserve (${input.refundAllowancePercent}%): -${formatUSD(result.refundReserve)}`,
    `Ad Spend per Order (CPA): -${formatUSD(input.adSpendCpa)}`,
    `----------------------------------------`,
    `Net Profit / Unit: ${formatUSD(result.netProfitPerOrder)} (${formatPercent(result.netMarginPercent)})`,
    `Max Allowable (Break-Even) CPA: ${formatUSD(result.maxAllowableCpa)}`,
    `Break-Even ROAS: ${result.breakEvenRoas > 0 ? `${result.breakEvenRoas.toFixed(2)}x` : 'N/A'}`,
    `Monthly Net (${input.monthlyOrders} orders, after overhead): ${formatUSD(result.monthlyNetProfitAfterOverhead)}`,
  ].join('\n');
}
