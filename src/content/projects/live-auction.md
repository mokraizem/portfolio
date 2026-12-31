---
order: 3
name: Live Auction
caption: Everyone in the room sees the same price and the same clock. When two people bid at the same instant, the server decides who was first.
stack: [Next.js, Socket.IO, PostgreSQL, Three.js]
live: https://mokraizem-auction.vercel.app
code: https://github.com/mokraizem/live-auction
scene: saleroom
sceneAlt: A saleroom seen from the back row. Bidders hold numbered paddles, a counter shows the price, an old plate camera stands on a turntable, and an auctioneer waits with a gavel.
actions:
  - { label: Raise your paddle, call: bid }
  - { label: Call for the hammer, call: hammer }
---

## One bid at a time

A bid locks its lot in the database, so the next one has to wait. It is checked against the price and the database’s own clock, and saved before anyone hears about it. A test sends 50 bids in the same instant and expects exactly one winner.

## The last fifteen seconds

A bid with less than 15 seconds to go moves the close to 15 seconds after it. Nobody wins by being the last to click. The closing time is stored in the database, so an auction still ends on time after the server restarts.

## Bidding without an account

A visitor picks a name, gets a paddle number and can bid. A guest who wins has five minutes to sign in. After that the lot goes to the next highest bidder, at the price that person offered.

Each lot has its own chat room, and the objects can be turned around in 3D before anyone bids on them.

## When the connection drops

A button on the site cuts your own connection, so you can watch the page catch up again. Every connection needs a session from the site, and every message is checked and limited. The tests try to break each of these rules.

## How it is built

The pages are Next.js. A separate Socket.IO server carries the bids, the clocks and the chat. When several of these servers run, they pass the news to each other through PostgreSQL.

Admins add, stop and delete lots and can block people. They cannot bid.

## Limits today

It runs on play money. Bidders marked “(demo)” are run by the server, so the room is never empty. The objects are free 3D models, credited on the site.
