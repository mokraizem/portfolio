---
order: 2
name: Stallway
caption: Shoppers fill one basket from several stores and pay once. Each store ships its own part, and the marketplace takes its commission.
stack: [Next.js, NestJS, PostgreSQL, Redis]
live: https://multi-vendor-e-commerce-marketplace-vert.vercel.app
scene: market
sceneAlt: A street of market stalls with striped awnings, and one basket.
actions:
  - { label: Walk back, call: back }
  - { label: Walk on, call: on }
---

## One payment, several stores

A checkout becomes one order for the shopper and a separate order for each store, with its own shipping fee, commission and tracking. Prices and the commission rate are copied onto the order, so a later price change never rewrites an old one.

## The last item in stock

Stock goes down in the same database transaction that places the order, so two people cannot buy the last item. A test sends many buyers at once to check it.

## Paying the stores

Each store’s balance is the sum of a list of entries that is only ever added to. A refund adds an entry that takes the money back, so the full history stays readable.

## Limits today

Card payments were tested with a stand-in for Stripe, not a live account. There is one currency, tax is not calculated, and the live site has no products yet.
