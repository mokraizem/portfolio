---
order: 5
name: Christmas Eve
caption: One house, from 4:40 in the afternoon to seven on Christmas morning. Scrolling moves the clock, and every hour has something to do in it.
stack: [TypeScript, Three.js, GSAP, Anime.js, Motion]
live: https://mokraizem-christmas.vercel.app
code: https://github.com/mokraizem/Christmas-page
scene: window
sceneAlt: A red window with frost on the glass. A mitten has wiped a patch clear, and behind it are snowy houses with their lights on.
actions:
  - { label: Wipe the glass, call: wipe }
  - { label: Move the clock on, call: later }
---

## One evening, eight scenes

It starts at a frosted window and ends beside the last present under the tree. In between there are lights to switch on, biscuits to ice, cards to read and eight bells to play.

The page remembers what you did. The ornaments you hang at half past five are still on the tree the next morning.

## The music

There are no sound files. The browser plays the carols itself, note by note, and the bells, the paper and the ticking clock are made the same way. Nothing sounds before the first click or key press.

## With a mouse, a finger or a keyboard

Almost everything can be dragged, clicked or double-clicked. On a phone a tap opens a card. Everything can be done from the keyboard too, and a button in the corner stops the movement.

## How it is built

It is one page of TypeScript with no framework, built with Vite. Each animation library has one job: Lenis and GSAP follow the scrolling, Motion handles what a hand moves, Anime.js plays the drawings, and Three.js draws the trees in 3D.
