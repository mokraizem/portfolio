---
order: 2
name: E-Commerce System
caption: Shoppers walk a street of small shops, fill one basket and pay once. Each shop packs its own parcel, and the market keeps a commission.
stack: [Next.js, Medusa, PostgreSQL, Redis]
live: https://mokraizem-marketplace.vercel.app
scene: market
sceneAlt: A street of market stalls with striped awnings, and one basket.
actions:
  - { label: Walk back, call: back }
  - { label: Walk on, call: on }
---

## One payment, several shops

A checkout becomes one order for the shopper and a separate order for each shop, with its own parcel, delivery cost and status. If a price or the stock changed since the shopper last looked, nothing is ordered until they have seen the new total.

## Three kinds of people

Shoppers buy, follow their parcels and send things back. Each vendor runs one shop, which stays closed to the public until an admin approves it. Admins look after the whole market, and every change they make is written to a log.

One email address belongs to one kind of account, and the server checks which kind on every request.

## When something goes wrong

A shopper picks what goes back and why. The shop unpacks the box and returns the money. If they disagree, or the shop does nothing for seven days, an admin decides.

## How it is built

The shop, the vendor pages and the admin office are one Next.js app. Behind it, Medusa with the Mercur marketplace package runs on PostgreSQL and Redis. The tests buy from two shops at once, refund part of an order, and send two people after the last item.

## Limits today

The shops and products are samples. Card payments were tested without real money, because the market has no card company yet. Cash on delivery is built, and an admin decides when it is switched on.
