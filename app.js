"use strict";
(function () {
  var FIELDS = [
    "price", "productCost", "packagingCost", "shippingCost",
    "shippingCharged", "returnFee", "adCostPerOrder", "rtoPercent", "orders",
  ];
  function el(id) { return document.getElementById(id); }

  function render() {
    var input = {};
    FIELDS.forEach(function (f) { input[f] = el(f).value; });
    var r = window.CodCalc.calculate(input);
    var fmt = window.CodCalc.formatPKR;

    el("split").textContent =
      Math.round(r.delivered) + " / " + Math.round(r.returned);
    el("revenue").textContent = fmt(r.revenue);
    el("totalCosts").textContent = fmt(r.totalCosts);
    el("profit").textContent = fmt(r.profit);
    el("profit").className = r.profit >= 0 ? "pos" : "neg";
    el("perDelivered").textContent = fmt(r.profitPerDelivered);
    el("margin").textContent = r.marginPercent.toFixed(1) + "%";
    el("breakEvenPrice").textContent = fmt(Math.ceil(r.breakEvenPrice));
    el("breakEvenRto").textContent =
      r.breakEvenRtoPercent === null
        ? "—"
        : r.breakEvenRtoPercent.toFixed(1) + "%";
    el("maxAd").textContent = fmt(Math.floor(r.maxAdCostPerOrder));

    var verdict = el("verdict");
    if (r.orders === 0) {
      verdict.textContent = "Enter your numbers to see the result.";
      verdict.className = "verdict";
    } else if (r.isProfitable) {
      verdict.textContent =
        "Profitable: " + fmt(r.profit) + " on " + r.orders + " orders placed.";
      verdict.className = "verdict pos";
    } else {
      verdict.textContent =
        "Losing money: " + fmt(r.profit) + " on " + r.orders +
        " orders. Raise the price, cut RTO, or lower ad cost — see break-even lines.";
      verdict.className = "verdict neg";
    }
  }

  FIELDS.forEach(function (f) { el(f).addEventListener("input", render); });
  render();
})();
