(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.JisshitsuCalc = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const n = (v) => {
    const x = Number(v);
    return Number.isFinite(x) ? x : 0;
  };
  const clampRate = (v) => Math.min(0.999999, Math.max(0, n(v) / 100));

  function fleaMarket(input) {
    const sale = Math.max(0, n(input.sale));
    const cost = Math.max(0, n(input.cost));
    const feeRate = clampRate(input.feeRate);
    const shipping = Math.max(0, n(input.shipping));
    const packaging = Math.max(0, n(input.packaging));
    const other = Math.max(0, n(input.other));
    const transferFee = Math.max(0, n(input.transferFee));
    const transferItems = Math.max(1, n(input.transferItems) || 1);
    const transferAlloc = transferFee / transferItems;
    const fee = Math.floor(sale * feeRate);
    const expenses = cost + shipping + packaging + other + transferAlloc;
    const profit = sale - fee - expenses;
    const denom = 1 - feeRate;
    const breakEven = denom > 0 ? Math.ceil(expenses / denom) : null;
    const targetProfit = Math.max(0, n(input.targetProfit));
    const targetProfitPrice = denom > 0 ? Math.ceil((expenses + targetProfit) / denom) : null;
    const targetMargin = clampRate(input.targetMargin);
    const marginDenom = 1 - feeRate - targetMargin;
    const targetMarginPrice = marginDenom > 0 ? Math.ceil(expenses / marginDenom) : null;
    return {
      fee, expenses, profit, transferAlloc, breakEven, targetProfitPrice, targetMarginPrice,
      margin: sale > 0 ? profit / sale * 100 : 0,
      roi: expenses > 0 ? profit / expenses * 100 : 0,
      received: sale - fee - shipping - transferAlloc
    };
  }

  function effectiveHourly(input) {
    const revenue = Math.max(0, n(input.revenue));
    const feeRate = clampRate(input.feeRate);
    const fixedFee = Math.max(0, n(input.fixedFee));
    const expenses = Math.max(0, n(input.expenses));
    const reserveRate = clampRate(input.reserveRate);
    const hours = ['production', 'revision', 'communication', 'admin']
      .reduce((sum, key) => sum + Math.max(0, n(input[key])), 0);
    const platformFee = revenue * feeRate;
    const beforeReserve = revenue - platformFee - fixedFee - expenses;
    const reserve = Math.max(0, beforeReserve) * reserveRate;
    const afterReserve = beforeReserve - reserve;
    const targetHourly = Math.max(0, n(input.targetHourly));
    // Solve approximately for revenue when reserve is charged on positive pre-reserve profit.
    const requiredBeforeReserve = targetHourly * hours / Math.max(0.000001, 1 - reserveRate);
    const requiredRevenue = feeRate < 1
      ? Math.ceil((requiredBeforeReserve + fixedFee + expenses) / (1 - feeRate))
      : null;
    return {
      hours, platformFee, beforeReserve, reserve, afterReserve, requiredRevenue,
      hourlyBefore: hours > 0 ? beforeReserve / hours : 0,
      hourlyAfter: hours > 0 ? afterReserve / hours : 0,
      gap: requiredRevenue === null ? null : requiredRevenue - revenue
    };
  }

  function fixedCosts(rows) {
    const clean = (rows || []).map((r) => ({
      current: Math.max(0, n(r.current)),
      revised: Math.max(0, n(r.revised)),
      initial: Math.max(0, n(r.initial))
    }));
    const current = clean.reduce((s, r) => s + r.current, 0);
    const revised = clean.reduce((s, r) => s + r.revised, 0);
    const initial = clean.reduce((s, r) => s + r.initial, 0);
    const monthlySaving = current - revised;
    return {
      current, revised, initial, monthlySaving,
      annualSaving: monthlySaving * 12,
      paybackMonths: monthlySaving > 0 ? initial / monthlySaving : null,
      net1Year: monthlySaving * 12 - initial,
      net3Years: monthlySaving * 36 - initial,
      net5Years: monthlySaving * 60 - initial,
      reductionRate: current > 0 ? monthlySaving / current * 100 : 0
    };
  }

  function electricity(input) {
    const oldW = Math.max(0, n(input.oldW));
    const newW = Math.max(0, n(input.newW));
    const hours = Math.max(0, n(input.hours));
    const days = Math.max(0, n(input.days));
    const tariff = Math.max(0, n(input.tariff));
    const purchase = Math.max(0, n(input.purchase));
    const subsidy = Math.max(0, n(input.subsidy));
    const disposal = Math.max(0, n(input.disposal));
    const oldKwh = oldW / 1000 * hours * days;
    const newKwh = newW / 1000 * hours * days;
    const oldCost = oldKwh * tariff;
    const newCost = newKwh * tariff;
    const monthlySaving = oldCost - newCost;
    const upfront = Math.max(0, purchase + disposal - subsidy);
    return {
      oldKwh, newKwh, oldCost, newCost, monthlySaving, upfront,
      annualSaving: monthlySaving * 12,
      paybackMonths: monthlySaving > 0 ? upfront / monthlySaving : null,
      net5Years: monthlySaving * 60 - upfront,
      net10Years: monthlySaving * 120 - upfront,
      co2SavingKgYear: (oldKwh - newKwh) * 12 * 0.45
    };
  }

  function effectivePriceOne(input) {
    const price = Math.max(0, n(input.price));
    const discountRate = clampRate(input.discountRate);
    const coupon = Math.max(0, n(input.coupon));
    const shipping = Math.max(0, n(input.shipping));
    const pointRate = clampRate(input.pointRate);
    const annualFee = Math.max(0, n(input.annualFee));
    const uses = Math.max(1, n(input.uses) || 1);
    const quantity = Math.max(0.000001, n(input.quantity) || 1);
    const discounted = Math.max(0, price * (1 - discountRate) - coupon);
    const points = discounted * pointRate;
    const feeAlloc = annualFee / uses;
    const effective = discounted + shipping + feeAlloc - points;
    return { discounted, points, feeAlloc, effective, perUnit: effective / quantity };
  }

  function effectivePrice(a, b) {
    const left = effectivePriceOne(a);
    const right = effectivePriceOne(b);
    const diff = Math.abs(left.effective - right.effective);
    return { a: left, b: right, diff, winner: left.effective === right.effective ? 'tie' : (left.effective < right.effective ? 'a' : 'b') };
  }

  return { fleaMarket, effectiveHourly, fixedCosts, electricity, effectivePrice };
});
