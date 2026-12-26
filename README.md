# COD Profit Calculator 🇵🇰

A free, no-signup calculator for **Shopify and Cash-on-Delivery (COD) sellers in Pakistan** —
built by **Zilly Shah (TZ Associates)**.

Most sellers check profit as *selling price − product cost* and then wonder where the money
went. In COD, three things quietly eat the margin:

1. **Returned orders (RTO)** — they earn nothing, but you still paid the courier both ways.
2. **Courier charges** on every shipped order, delivered or not.
3. **Ad spend** — paid per order *placed*, not per order delivered.

This tool puts all three into one honest number.

## What it shows

- Real profit for a batch of orders (revenue counts **delivered orders only**)
- Profit per delivered order and margin on revenue
- **Break-even selling price** — the minimum price that doesn't lose money
- **Maximum RTO you can survive** at your current price and ad cost
- **Maximum ad cost per order** you can afford

## How to use

Open `index.html` in any browser — no install, no server, works offline.
Type your numbers; the result updates as you type.

Example (the defaults): price Rs 1,499, product cost Rs 600, courier Rs 250,
ad cost Rs 200/order, 20% RTO, 100 orders → **Rs 18,920 profit**,
break-even price ≈ Rs 1,263, and you can survive up to ≈ 38.0% RTO.

## Run the tests

The maths lives in `calc.js` (pure functions, shared by the page and the tests):

```bash
node --test
```

10 tests cover the delivered/returned split, cost accounting, and verify that
each break-even line really breaks even when fed back into the calculator.

## Files

| File | Purpose |
|---|---|
| `index.html` | The page |
| `styles.css` | Styling (responsive, mobile-first) |
| `app.js` | Wires inputs to the calculator |
| `calc.js` | Profit maths (browser + Node) |
| `test/calc.test.js` | Tests (`node --test`) |

## Want this for your store?

TZ Associates builds Shopify stores that convert — and scales them with Meta ads.
Order confirmation, COD pricing and RTO reduction are part of the build, not an afterthought.

📧 **pinspiremedia1234@gmail.com** — Zilly Shah, Founder, TZ Associates, Faisalabad, Pakistan.

## License

MIT — use it, share it, put it on your own site. Attribution appreciated.
