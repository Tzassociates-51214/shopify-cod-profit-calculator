/**
 * COD Profit Calculator — core maths (pure, no DOM).
 * Works in the browser (window.CodCalc) and in Node (module.exports)
 * so the exact code the page runs is the code the tests verify.
 *
 * Model, per order placed:
 *   - A share of orders is returned (RTO). Returned orders earn nothing,
 *     still cost outbound shipping, and may cost a return fee.
 *   - Delivered orders earn the selling price (+ shipping charged to the
 *     customer, if any), and cost product + packaging + outbound shipping.
 *   - Ad spend is paid per order placed (cost per order), delivered or not.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CodCalc = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function num(value, fallback) {
    var n = Number(value);
    return Number.isFinite(n) ? n : fallback || 0;
  }
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /**
   * @param {object} input
   * @param {number} input.price            Selling price per unit (PKR)
   * @param {number} input.productCost      Landed product cost per unit (PKR)
   * @param {number} input.packagingCost    Packaging per order (PKR)
   * @param {number} input.shippingCost     Courier charge per shipped order (PKR)
   * @param {number} input.shippingCharged  Shipping charged to customer (PKR, 0 = free)
   * @param {number} input.returnFee        Courier fee per returned order (PKR)
   * @param {number} input.adCostPerOrder   Ad spend per order placed (PKR)
   * @param {number} input.rtoPercent       Return-to-origin rate, 0–100 (%)
   * @param {number} input.orders           Orders placed in the period
   */
  function calculate(input) {
    input = input || {};
    var price = Math.max(0, num(input.price));
    var productCost = Math.max(0, num(input.productCost));
    var packagingCost = Math.max(0, num(input.packagingCost));
    var shippingCost = Math.max(0, num(input.shippingCost));
    var shippingCharged = Math.max(0, num(input.shippingCharged));
    var returnFee = Math.max(0, num(input.returnFee));
    var adCostPerOrder = Math.max(0, num(input.adCostPerOrder));
    var rtoRate = clamp(num(input.rtoPercent), 0, 100) / 100;
    var orders = Math.max(0, Math.floor(num(input.orders)));

    var delivered = orders * (1 - rtoRate);
    var returned = orders * rtoRate;

    var revenue = delivered * (price + shippingCharged);
    var productCosts = delivered * productCost;
    var packagingCosts = orders * packagingCost;
    var shippingCosts = orders * shippingCost;
    var returnCosts = returned * returnFee;
    var adCosts = orders * adCostPerOrder;
    var totalCosts =
      productCosts + packagingCosts + shippingCosts + returnCosts + adCosts;

    var profit = revenue - totalCosts;
    var profitPerDelivered = delivered > 0 ? profit / delivered : 0;
    var profitPerPlaced = orders > 0 ? profit / orders : 0;
    var marginPercent = revenue > 0 ? (profit / revenue) * 100 : 0;

    // Break-even selling price: solve delivered*(P + shipCharged) = totalCosts
    var breakEvenPrice =
      delivered > 0 ? totalCosts / delivered - shippingCharged : 0;

    // Break-even RTO: profit as a function of rto rate r is linear.
    // profit(r) = orders*(1-r)*(price+shipCharged-productCost)
    //             - orders*(packaging+shipping+ad) - orders*r*returnFee
    // Solve profit(r) = 0 for r.
    var contribution = price + shippingCharged - productCost;
    var fixedPerOrder = packagingCost + shippingCost + adCostPerOrder;
    var breakEvenRtoPercent = null;
    if (contribution + returnFee > 0) {
      var r = (contribution - fixedPerOrder) / (contribution + returnFee);
      breakEvenRtoPercent = clamp(r * 100, 0, 100);
    }

    // Max ad cost per order that still breaks even at current RTO.
    var maxAdCostPerOrder =
      orders > 0
        ? (revenue -
            (productCosts + packagingCosts + shippingCosts + returnCosts)) /
          orders
        : 0;

    return {
      orders: orders,
      delivered: delivered,
      returned: returned,
      revenue: revenue,
      productCosts: productCosts,
      packagingCosts: packagingCosts,
      shippingCosts: shippingCosts,
      returnCosts: returnCosts,
      adCosts: adCosts,
      totalCosts: totalCosts,
      profit: profit,
      profitPerDelivered: profitPerDelivered,
      profitPerPlaced: profitPerPlaced,
      marginPercent: marginPercent,
      breakEvenPrice: breakEvenPrice,
      breakEvenRtoPercent: breakEvenRtoPercent,
      maxAdCostPerOrder: maxAdCostPerOrder,
      isProfitable: profit > 0,
    };
  }

  function formatPKR(value) {
    var n = num(value);
    var sign = n < 0 ? "-" : "";
    var rounded = Math.round(Math.abs(n));
    return sign + "Rs " + rounded.toLocaleString("en-PK");
  }

  return { calculate: calculate, formatPKR: formatPKR };
});
