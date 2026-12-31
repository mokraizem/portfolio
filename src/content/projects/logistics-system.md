---
order: 4
name: Logistics System
caption: Dispatchers give orders to drivers, and the warehouse packs each van in 3D. The last stop goes in first, so the first delivery waits by the door.
stack: [React, Fastify, PostgreSQL, Three.js]
live: https://mokraizem-logestics.vercel.app
scene: van
sceneAlt: A red delivery van with its side cut away, standing at a loading dock at night. Numbered crates are in it and beside it, and a metro track runs behind.
actions:
  - { label: Load it for me, call: pack }
  - { label: Drive the round, call: drive }
---

## From an order to a signature

A dispatcher drags an order onto a driver’s day. The system refuses it when the van would be too heavy, when the driver is off, or when two stops overlap. If the drive between two stops is too long for the gap, it warns.

The driver sees the day on a phone and hands each order over with proof of delivery. If nobody opens the door, they pick the reason and the order goes on hold for a colleague to solve.

## Packing the van

Every piece has a size, a weight and a stop. The planner puts the last stop by the cab and keeps heavy pieces off light ones. Anyone can drag a piece somewhere else, and the list says so when it blocks an earlier stop.

## Seven roles, many companies

Each company has its own admin, operations manager, dispatchers, warehouse managers, drivers and customers. A super admin looks after the companies and their subscriptions.

The database keeps companies apart too. If a query forgets to ask which company it is for, PostgreSQL still returns only that company’s rows, and a test checks this.

## Following a delivery

Anyone with the code of a delivery can follow it without an account. The page shows when it arrives and where the van is. It leaves out people’s names, the street and what is inside.

## How it is built

The pages are React and the server is Fastify, both in TypeScript, with PostgreSQL behind them. The same rules judge a plan in the browser and on the server. The city is Dubai, with real roads from Overture Maps, and every page is in English and Arabic.

## Limits today

The vans on the map are simulated, and the companies and prices are examples. Orders have an area instead of an exact address, so driving times are estimates between 18 parts of the city.
