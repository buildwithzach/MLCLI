# margin-leak (MLCLI)

`margin-leak` is a TypeScript Node.js CLI for ecommerce refund analytics.

## Install

```bash
npm install
npm run build
```

## Usage

```bash
margin-leak analyze orders.csv refunds.csv
margin-leak analyze orders.csv refunds.csv --out report.md
margin-leak analyze orders.csv refunds.csv --json
margin-leak analyze orders.csv refunds.csv --min-orders 10 --group-by vendor --since 2026-01-01
```

## Local development

```bash
npm run dev -- analyze examples/orders.csv examples/refunds.csv
npm run dev -- analyze examples/orders.csv examples/refunds.csv --out report.md
```

## Features

- Reads `orders.csv` and `refunds.csv`.
- Joins refunds to orders with `order_id` and `sku` when available.
- Calculates totals, refund rates, top refunded products/SKUs, and breakdowns by vendor/discount/country.
- Applies a minimum order threshold for ranked rates (`--min-orders`, default `5`).
- Supports `--group-by` for focused ranking: `product`, `sku`, `vendor`, `discount_code`, `country`.
- Supports `--since YYYY-MM-DD` filtering.
- Outputs terminal report, optional markdown (`--out`), and optional JSON (`--json`).

## Sample output (terminal)

```text
=== Margin Leak Report ===
Total orders: 6
Total refunds: 4
Total refunded amount: $148.00
Overall refund rate: 66.67%
...
```

## CSV format

### orders.csv
Required columns:
- order_id
- order_date
- country
- discount_code
- product_title
- variant_title
- vendor
- sku
- quantity
- net_sales

### refunds.csv
Required columns:
- order_id
- refund_date
- sku
- quantity_refunded
- refund_amount
- refund_reason

Blank rows are ignored. Empty `discount_code` is normalized to `NO_DISCOUNT`; empty `country`, `vendor`, and `product_title` are normalized to `UNKNOWN`.
