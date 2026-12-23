---
order: 2
name: Stallway
caption: Shoppers fill one basket from several stores and pay once. Each store ships its own part, and the marketplace takes its commission.
stack: [Next.js, NestJS, PostgreSQL, Redis]
live: https://multi-vendor-e-commerce-marketplace-vert.vercel.app
---

## One payment, several stores

A checkout becomes one order for the shopper and a separate order for each store, with its own shipping fee, commission and tracking.

## The last item in stock

Stock goes down in the same database transaction that places the order, so two people cannot buy the last item. A test sends many buyers at once to check it.

## Limits today

Card payments were tested with a stand-in for Stripe, not a live account. The live site has no products yet.
