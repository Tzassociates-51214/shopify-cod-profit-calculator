"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { calculate, formatPKR } = require("../calc.js");

const base = {
  price: 1499,
  productCost: 600,
  packagingCost: 50,
  shippingCost: 250,
  shippingCharged: 0,
  returnFee: 150,
  adCostPerOrder: 200,
  rtoPercent: 20,
  orders: 100,
};

test("delivered/returned split follows RTO rate", () => {
  const r = calculate(base);
  assert.equal(r.delivered, 80);
  assert.equal(r.returned, 20);
});

test("revenue only counts delivered orders", () => {
  const r = calculate(base);
  assert.equal(r.revenue, 80 * 1499);
});

test("profit = revenue - all costs (incl. returns and ads)", () => {
  const r = calculate(base);
  // 119920 - (48000 + 5000 + 25000 + 3000 + 20000) = 18920
  assert.equal(r.totalCosts, 101000);
  assert.equal(r.profit, 18920);
  assert.equal(r.isProfitable, true);
});

test("break-even price really breaks even", () => {
  const r = calculate(base);
  const check = calculate({ ...base, price: r.breakEvenPrice });
  assert.ok(Math.abs(check.profit) < 0.01, `profit ${check.profit}`);
});

test("break-even RTO really breaks even", () => {
  const r = calculate(base);
  assert.ok(r.breakEvenRtoPercent > 20 && r.breakEvenRtoPercent < 100);
  const check = calculate({ ...base, rtoPercent: r.breakEvenRtoPercent });
  assert.ok(Math.abs(check.profit) < 0.01, `profit ${check.profit}`);
});

test("max ad cost per order really breaks even", () => {
  const r = calculate(base);
  const check = calculate({ ...base, adCostPerOrder: r.maxAdCostPerOrder });
  assert.ok(Math.abs(check.profit) < 0.01, `profit ${check.profit}`);
});

test("100% RTO means zero revenue and a loss", () => {
  const r = calculate({ ...base, rtoPercent: 100 });
  assert.equal(r.revenue, 0);
  assert.ok(r.profit < 0);
  assert.equal(r.profitPerDelivered, 0);
});

test("shipping charged to customer adds to delivered revenue", () => {
  const r = calculate({ ...base, shippingCharged: 200 });
  assert.equal(r.revenue, 80 * (1499 + 200));
});

test("bad input is sanitised, never NaN", () => {
  const r = calculate({ price: "abc", orders: -5, rtoPercent: 250 });
  for (const v of Object.values(r)) {
    if (typeof v === "number") assert.ok(Number.isFinite(v));
  }
  assert.equal(r.orders, 0);
});

test("formatPKR groups thousands and marks negatives", () => {
  assert.equal(formatPKR(18920), "Rs 18,920");
  assert.equal(formatPKR(-500), "-Rs 500");
});
