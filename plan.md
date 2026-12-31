# Portfolio: plan

Last updated: 2026-12-27
Status: **planning**. The stack is chosen and the page layout is waiting for Mohammed's approval. No site code before that.

## 1. Working rules

- Claude never runs git commands. After each step, Claude lists the git commands and Mohammed runs them.
- The front-end is planned and the tech stack is chosen before anything is built.
- This file is the single record. Every decision, change and finished step is written here.
- No AI slop: every page and section is checked against the "No AI slop" list in section 4 before it is called done.
- Docker only: installing packages, the dev server, builds and checks all run in containers. Nothing is installed directly on the PC. Details are in section 3.
- Every section is unique, impressive to look at, and has its own 3D object, animation and movement. No two sections move the same way.
- Every section responds to the mouse, as listed under "Mouse interactions" in section 4.
- Work goes one step at a time. Each step ends with something to look at and one commit.

## 2. Open questions (Mohammed)

| # | Question | Answer |
|---|----------|--------|
| 1 | What do you do, and what role or work should the site win you? | Web developer, backend first (CV). **Assumption:** a junior backend or full-stack role. |
| 2 | Who is it mainly for: employers, freelance clients, or both? | **Assumption:** employers. The CV is written for a job. |
| 3 | Which 3 to 5 projects should it show? (name, link, one line each) | EduSphere, E-Commerce System, HealthCareApp, Taybat (approved 2026-12-23), Christmas Eve (added 2026-12-26) Logistics System (added 2026-12-27) and Live Auction (added 2026-12-29). |
| 4 | Which sites do you like the look of? (1 to 3 links) | |
| 5 | Which languages: English only, or a second one? Is any of them right-to-left? | **Assumption:** English first. Arabic (right-to-left) can follow, so the typeface already has a matching Arabic version. |
| 6 | Do you have a domain, a CV file and a photo you want used? | CV received; the improved version is on the site as a download (`public/Mohammed_Kraizem_CV.pdf`). Domain, photo and LinkedIn still open. |
| 7 | Does "Docker only" also cover the live site? | No. Mohammed asked for Vercel (2026-12-23). Vercel builds the live site; Docker is for everything on the PC. |

## 3. Tech stack

**Chosen on 2026-12-22: option A, Astro + Tailwind CSS + TypeScript.** The other options are kept for the record.

| Option | Good for | Cost |
|--------|----------|------|
| **A. Astro + Tailwind CSS + TypeScript** (chosen) | A content site that loads fast. Pages are plain HTML, and React can be added to single components that need it. | A new file format (`.astro`) if you have only used React. |
| B. Next.js + Tailwind CSS + TypeScript | Showing Next.js skill to employers, or adding logins, a dashboard or a database later. | Sends more JavaScript and has more to maintain than a portfolio needs. |
| C. Plain HTML, CSS and JavaScript | A single small page with no tooling. | Repeated markup, and project pages are maintained by hand. |

### Stack details

| Part | Choice | Note |
|------|--------|------|
| Framework | Astro 7 | Latest is 7.5.3. Needs Node.js 22.23.4 or newer, which the container provides. |
| Styling | Tailwind CSS 4 | Colours, type and spacing defined once as tokens. |
| Language | TypeScript 6 | Not 7 yet: Astro's type checker (`@astrojs/check` 0.9.12) accepts only 5 or 6. |
| Project content | Markdown files in Astro content collections | Adding a project means adding one file. |
| Animation | Lenis, Three.js, GSAP, Anime.js and Motion | All five are Mohammed's choice. Each has one job, see the motion plan in section 4. |
| Contact | Email link and social links | A form is a later addition, since it needs a service behind it. |
| Environment | Docker, with Node.js 26 (`node:26-slim`) | Node.js 26 is the current long-term support version. |
| Hosting | Vercel, deployed from GitHub on each push | Chosen. See the note on the free plan below. |

Versions were checked on the npm registry on 2026-12-22.

Vercel's free Hobby plan is for [personal or non-commercial use](https://vercel.com/legal/terms) only. If the site will sell freelance services, check this before launch or use another host. Astro's output is static files, so moving is easy.

### Docker setup

**Project rule (Mohammed, 2026-12-23): Docker is the only environment for this project.** Docker Desktop is already installed on the PC. Git is the one tool that still runs directly on Windows, because Mohammed runs it.

| Task | How it runs |
|------|-------------|
| Dev server | `dev up`, or `dev start` to run it in the background. Then open `http://localhost:4321` |
| Adding a package | `dev add <name>`, which writes `package.json` and the lock file back to the folder |
| Build and preview | `dev test` checks the types and builds. `dev preview` serves the finished files, like the real site |
| Type, speed and accessibility checks | Containers too, including the browser they need |

- `dev.bat` holds every command (Mohammed's request, 2026-12-23). `down` keeps volumes; `clean` is the only command that deletes them.
- The container reads `src` and `public` straight from the folder and checks them for edits about three times a second. Docker says Linux containers [do not receive file change events](https://docs.docker.com/desktop/features/wsl/best-practices/) from Windows folders. This replaces Compose Watch, which needs a terminal of its own, so `dev start` could not have run in the background.
- `node_modules` stays inside the container. This is faster, and Windows and Linux versions of a package never get mixed.
- Because of that, a code editor on Windows may mark imports as missing. Opening the project in the container from the editor fixes it.
- Commands are in `README.md`. The images need about 1 GB of free disk space for the dev site, and up to 2 GB with the finished-site preview.
- `npm audit` reports known issues in `svgo`, `css-what` and `domutils`, which Astro uses while building. They concern hostile SVG or HTML input, and this site only builds its own files. Update Astro when it moves to fixed versions; the suggested fix today is a downgrade.

**The live site:** Vercel builds it from GitHub, without our Docker image, and serves plain files. The site takes its own address for share links from Vercel, so a new domain needs no code change.

## 4. Front-end plan (draft)

### Pages

| Page | Purpose |
|------|---------|
| `/` | Who you are, best work, short about, contact |
| `/projects/<name>` | One case study per project |
| `/404` | Page not found, with a way back |

A blog is left out until there are posts to put in it.

### Projects (approved 2026-12-23)

Chosen from Mohammed's public GitHub repositories, plus the E-Commerce System and the Logistics System, which have public sites but private code.

| Order | Project | What it is | Built with | Needed first |
|-------|---------|------------|------------|--------------|
| 1 | EduSphere ([live](https://learning-system-blond.vercel.app), [code](https://github.com/mokraizem/Learning-System)) | Learning platform shared by several schools, with their data kept apart | NestJS, PostgreSQL, Redis, React | Screenshots from inside the app |
| 2 | E-Commerce System ([live](https://mokraizem-marketplace.vercel.app); private code, so no code link) | Marketplace of small shops with one basket and one payment | Next.js, Medusa (Mercur), PostgreSQL, Redis | A real card company; real shops and products |
| 3 | Live Auction ([live](https://mokraizem-auction.vercel.app), [code](https://github.com/mokraizem/live-auction)) | Auction room where everyone shares one price and one clock, on play money. The site calls itself Going Twice | Next.js, Socket.IO, PostgreSQL, Three.js | Nothing |
| 4 | Logistics System ([live](https://mokraizem-logestics.vercel.app); private code, so no code link) | Orders, dispatch board, 3D load planner, warehouse and live map for delivery companies in Dubai | React, Fastify, PostgreSQL, Three.js | Real companies and prices; real vehicle positions |
| 5 | HealthCareApp (private since 2026-12-23, so no code link) | Clinic appointments, prescriptions, lab tests and pharmacy orders | Laravel, MySQL, Tailwind CSS | A cleanup of the repository, a real README, screenshots |
| 6 | Taybat | Restaurant page in English and Arabic | HTML, CSS, JavaScript | A live link, screenshots |
| 7 | Christmas Eve ([live](https://mokraizem-christmas.vercel.app), [code](https://github.com/mokraizem/Christmas-page)) | One evening in eight scenes, moved on by scrolling | TypeScript, Three.js, GSAP, Anime.js, Motion | Nothing |

- **Captions** were written on 2026-12-23 from each project's code, and are in `src/content/projects`. SmartEletech has no repository, so its text comes from the CV.
- **To confirm by Mohammed:** what Mohammed did in EduSphere (mostly committed by Claude) and the E-Commerce System. Their pages describe the project, not who did what. The layout says "built with Claude as my coding assistant" for EduSphere, as the CV does.
- **Not claimed:** the E-Commerce System's card payments were tested without real money, and its shops and products are samples.
- Left out: elecom (mostly unfinished), Chirper and the calculator (practice), the old portfolio.
- Test counts and features come from each project's README and code. The tests were not run for this plan.

### Home page, top to bottom

1. **Header**: name, links to Work, About, Skills, Experience and Contact.
2. **Intro**: name, what you do, one specific sentence, one main button and a CV link.
3. **Selected work**: 3 to 5 projects, strongest first.
4. **About**: short background and the tools you actually use.
5. **Skills**: skills, levels, languages and the full list from Mohammed's old site, and three courses.
6. **Experience**: roles or education, newest first.
7. **Contact**: email, GitHub, and LinkedIn if there is one. No phone number until Mohammed confirms which one is right.

### Project page

Each page keeps the project's colour and 3D object from the home page, then has a small demo of its own, the text, and a link to the next project.

| Page | Demo |
|------|------|
| EduSphere | Pick your school and the one you ask about. Your own gives 200 and its room comes forward. Another gives 404 and the front shuts. |
| E-Commerce System | Walk on, and each stall the basket passes becomes an order under one payment. |
| Live Auction | Drag two equal bids along one second. The first to arrive is accepted, and the verdicts say why the other is refused. |
| Logistics System | Put crates in the van in any order. Each stop says how many crates of later stops have to come out first. |
| HealthCareApp | Follow one appointment through its five steps. Each step sends a beat through the cross. |
| Taybat | Switch the page's own texts between English and Arabic, and the layout turns around. |
| Christmas Eve | A slider moves the clock through the eight scenes, and the street outside the window changes with it. |

"My part" is a `mine:` line in each file in `src/content/projects`. While it is empty, `dev up` and `dev start` show a note in its place, and the finished site shows nothing.

### Design direction

**Approved by Mohammed on 2026-12-23:** [page layout](https://claude.ai/artifact/JsgjgFrebUuXdqE9k5YWLN).

- **Idea:** the visitor presses a button and sees the work a backend does to answer it. Each section below has its own object.
- **Tatreez patterns:** rows of triangles (al-hejab, the amulet) and nested diamonds. [Gaza Gifts](https://www.gazagifts.com/tatreez/regional-motifs-guide) lists the triangles among Gaza's motifs, in magenta, violet, green and yellow on indigo. It also says the amulet name is widely repeated but not documented, so the site should not state it as fact. The drawings are ours.
- **Where the patterns go:** the market basket, the fruit bowl and the letter. The other objects are smooth, so the patterns stand out.
- **Never use:** stars, trees, knitted texture, fringe, round red ornaments, or red with green. Together they looked like Christmas. The Christmas Eve project follows this too: its window uses only the site's colours, and shows snow, houses and a clock.
- **Colour:** one palette, Pomegranate: red `#C21F3A`, peach `#FF9E7A`, plum `#571845`, pink `#FFD0DC`, paper `#FFF3F1`, deep `#2E0A1F`. No switcher. Each section is a full field of colour.
- **Typeface:** Alexandria, a bold family with Latin and Arabic letters.
- **Light and dark:** none. The site has one look.
- Card radius, spacing and buttons still follow the design rules below. The colours no longer do: sections are separated by strong colour instead of `#F5F5F7`.

| Section | 3D object | How it moves | What the visitor does |
|---------|-----------|--------------|-----------------------|
| Intro | A big button above the ground and the machine under it: a gate (checks), cogs (logic), drawers (records) and a screen | A ball runs through the machine and the screen shows an answer | Press the button; the view follows the pointer |
| EduSphere | A flat-roofed building with water tanks, whose front is the real sign-in page, with one room per school | The front slides aside, people move only inside their own room | Click the front, point at a room to pull it out |
| E-Commerce System | A street of market stalls and one basket | The view walks along the street and the basket fills | Drag to walk |
| Live Auction | A saleroom from the back row: bidders with numbered paddles, a price counter with turning wheels, a plate camera on a turntable, an auctioneer with a gavel | Paddles go up, the counter rolls, fifteen lights go out one by one and come back with every bid, the gavel falls and the card turns to "Sold" | Lift your paddle, click anyone to make them bid, click the desk to end it, drag to turn the lot |
| Logistics System | A van without its near side, at a dock in Dubai at night, with numbered crates | It drives to three doors and unloads, the city slides past, the metro crosses behind | Drag crates in and out, click one to move it |
| HealthCareApp | A medical cross made of blocks | A heartbeat travels through it | Point to press it in, click for a beat |
| Taybat | An embroidered bowl of oranges, lemons, pears and bananas | Fruit falls and rolls | Click to toss it |
| Christmas Eve | A frosted red window over a snowy street, with a mitten and a clock on the sill | Snow falls, windows light up and go dark, the moon rises, frost creeps back | Drag to wipe the glass, click the clock |
| About | Browser, gate, cogs, database and queue on one thread | A bead runs along the thread and each part reacts | Drag any part, or use the arrow keys |
| Skills | A hanging mobile. A heavier piece is a skill known better | Taking one piece off tips the rest | Drag a piece off, or press its name |
| Experience | Spools of thread, as long as the years they cover | A spool spins and unwinds | Click a spool or its name |
| Contact | An envelope | Opens and the letter rises | Click it, copy the address |

The layout's source is in the project files under `layout/`. It is a prototype of the look, not the site's code.

### No AI slop

**Project rule (Mohammed, 2026-12-22): the site must not look or read like AI slop.** The term means low-quality content produced in quantity with AI. On a website it shows up as default choices that nobody made for this person.

**Test for every section:** would it look or read the same on a stranger's portfolio? If yes, redo it.

| Area | Avoid | Do instead |
|------|-------|-----------|
| Colour | Purple, indigo or blue gradients, gradient headlines, neon on near-black, cream with terracotta | A small palette chosen for Mohammed |
| Type | Inter or a similar font by default, or a serif used only for effect | A typeface picked for a stated reason |
| Layout | Small badge, centred headline, subtitle and two buttons; three identical cards in a row; a bento grid without content for it | A layout that follows the real content |
| Cards | Cards around everything, cards inside cards | Cards only where content needs a container |
| Decoration | Small labels above headings, 01/02/03 markers, fake status dots, sparkle icons, emoji as icons, an arrow on every link | Leave it out |
| Motion | The same fade-and-slide on every section, bounce, glow that follows the cursor, numbers that count up | One effect with a reason, or stillness |
| Images | Stock photos, abstract 3D shapes | Real screenshots and a real photo |
| Facts | Invented numbers, testimonials or client logos | Only what is true and can be shown |
| Words | "Passionate developer", elevate, seamless, cutting-edge, leverage, robust; "it's not X, it's Y"; padded lists of three; many long dashes | Specific sentences in Mohammed's own voice, and buttons that say what they do |

Sources: Merriam-Webster's definition, reported by PBS (pbs.org), [60 signs of AI slop in UI design](https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design), [Fixing AI slop in design](https://capitalandcompute.net/blog/fix-ai-slop-design).

### Design rules: cards, spacing and borders

**Project rule (Mohammed, 2026-12-22): cards, spacing and borders follow Apple's latest design system.** That is the Liquid Glass design language in the Human Interface Guidelines (HIG), whose Layout page was last updated on 2026-09-09.

Apple publishes principles for these but few exact numbers, and its numbers are for apps, not websites. Each rule therefore says where it comes from:

- **HIG**: written in Apple's guidelines. 1 pt is treated as 1 px.
- **apple.com**: measured on Apple's iPhone page on 2026-12-22 at 375, 1024 and 1440 px wide. It shows what Apple does, not a published rule.
- **Ours**: our choice, because Apple gives no value.

#### Cards

| Rule | Value | Source |
|------|-------|--------|
| Corner radius | 28 px at every screen size | apple.com |
| Padding, normal card | 24 px phone, 28 px tablet, 32 px desktop | apple.com |
| Padding, large feature card | 32 px phone, 44 px tablet, 48 px desktop | apple.com |
| Gap between cards | 20 px at every screen size | apple.com |
| Shadow | None | apple.com |
| Separation from the page | Background colour: `#F5F5F7` card on a white page, or white card on a `#F5F5F7` section | apple.com |
| Dark mode | `#1C1C1E` card on a black page | Card: HIG grey 6. Page: ours |
| Shape inside a card, such as an image | Inner radius = card radius minus the inset. An 8 px inset gives 20 px. | HIG principle, our inset |
| Inner shape inset 28 px or more | 12 px radius, since the formula reaches zero | Ours |
| Cards inside cards | Avoid. Group with padding and alignment. | HIG |
| Glass effect on cards | Never. Glass is only for controls and navigation. | HIG |

#### Spacing

| Rule | Value | Source |
|------|-------|--------|
| Space above and below a section | 112 px phone, 120 px tablet, 144 px desktop | apple.com |
| Section heading to its content | 32 px phone, 40 px tablet, 48 px desktop | apple.com |
| Page side margin | 24 px phone, 64 px tablet, 88 px desktop | apple.com, rounded by 1 px |
| Widest content | 1248 px | apple.com, rounded by 1 px |
| Clickable area | At least 44 x 44 px | HIG |
| Around a control with a visible shape | About 12 px | HIG |
| Around a control without one, such as a text link | About 24 px | HIG |
| Inside a card, between text and elements | Steps of 4 px: 4, 8, 12, 16, 24 | Ours |
| Related items | Closer to each other than to anything else | HIG |

"Tablet" starts at 768 px and "desktop" at 1280 px (ours, matching Tailwind's `md` and `xl`).

#### Borders and dividers

| Rule | Value | Source |
|------|-------|--------|
| Card border | None | apple.com |
| Showing importance | Use layout and grouping, not added borders or backgrounds | HIG |
| Divider between rows in a list | 1 px, `#D1D1D6` light, `#3A3A3C` dark | HIG grey 4, our use of it |
| Header over scrolling content | Soft blur, no hard line | HIG |
| Visitor asks for more contrast | Add a 1 px card border: `#6C6C70` light, `#AEAEB2` dark | HIG increased-contrast grey, our use of it |
| Keyboard focus | 2 px outline, 2 px away from the element | Ours |

#### Buttons and header

| Rule | Value | Source |
|------|-------|--------|
| Button shape | Capsule: radius is half the height | HIG |
| Main button | 44 px high, 11 px by 21 px padding | apple.com |
| Prominent buttons | One or two per view | HIG |
| Header | The one place that uses the glass look: translucent background with blur | HIG principle |
| Visitor asks for less transparency | Header turns solid | HIG principle |

Sources: [Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [Materials](https://developer.apple.com/design/human-interface-guidelines/materials), [Boxes](https://developer.apple.com/design/human-interface-guidelines/boxes), [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), [Color](https://developer.apple.com/design/human-interface-guidelines/color), [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [Get to know the new design system](https://developer.apple.com/videos/play/wwdc2025/356/), [apple.com/iphone](https://www.apple.com/iphone/).

### Motion plan

**Mohammed's decision (2026-12-22): the site uses all five libraries.** Each has one job. No two of them write to the same element or value.

| Library | Version | Its one job | Size added |
|---------|---------|-------------|-----------|
| [Three.js](https://threejs.org/) | 0.188 | Draws the 3D object in every section | 135 KB with all eight scenes |
| [GSAP](https://gsap.com/) with ScrollTrigger | 3.15.1 | Movement tied to scrolling | 40.9 KB |
| [Anime.js](https://animejs.com/) | 5.1.0 | Sequences that play once after a click, inside the 3D scenes, and the 404 plug | 23.3 KB |
| [Motion](https://motion.dev/) | 15.0.3 | Press and hover feedback on buttons and links | 6.6 KB |
| [Lenis](https://lenis.dev/) | 1.3.32 | Smooth mouse-wheel scrolling | 6.2 KB |
| **All five** | | | **about 212 KB** |

Sizes are Brotli-compressed. The Three.js figure was measured on 2026-12-23 from the approved layout's code, without its two screenshots. The others come from small test files.

#### Where each one goes

| Section | On scroll (GSAP) | After a click (Anime.js) | On its own or by dragging (our Three.js code) |
|---------|------------------|--------------------------|-----------------------------------------------|
| Intro | None, so the button is never moving when someone reaches for it | The press, and the ball's trip from gate to screen | Cogs turn |
| EduSphere | None | The front page slides aside | A room comes forward when pointed at |
| E-Commerce System | The view walks along the stalls | Walk back and Walk on | Drag to walk, basket swings |
| Live Auction | None | The gavel's knocks, and the card that turns to "Sold" | The others answer a bid, the counter and the paddles move, the lot turns |
| Logistics System | None | None | Crates follow the drag and fall into place, the van drives its round, the metro passes |
| HealthCareApp | None | One extra beat | Steady heartbeat, blocks press in under the pointer |
| Taybat | None | The toss | Fruit rolls and settles |
| Christmas Eve | The clock runs from 4:40 pm to 7:00 am | The mitten wipes the whole glass, the clock rings | The mitten follows the pointer and wipes, snow falls |
| About | The bead moves along the thread as the visitor scrolls | None | Parts follow the drag, with the thread |
| Skills | None | None | Arms balance by their real weight, pieces swing and fall |
| Experience | The spools wind up to their length | The chosen spool spins | None |
| Contact | None | The envelope opens and the letter rises | Envelope tilts toward the pointer |
| 404 page | None | The plug slides into its socket or out of it | Plug and cable follow the drag, and the records move while connected |

Lenis covers the whole page on devices with a mouse. Motion covers every button and link.

#### Mouse interactions

**Project rule (Mohammed, 2026-12-23): every section on the site can be interacted with using the mouse.**

| Section | Mouse | Without a mouse |
|---------|-------|-----------------|
| Header | Click a link to go there | Tap, or Tab and Enter |
| Intro | Press the big button | "Press the button" |
| EduSphere | Click the front, point at a room | "Slide the front page" |
| E-Commerce System | Drag along the street | "Walk back" and "Walk on" |
| Live Auction | Lift your paddle, click a bidder or the desk, drag to turn the lot | "Raise your paddle" and "Call for the hammer" |
| Logistics System | Drag or click a crate | "Load it for me", "Drive the round", and a button for every crate on its own page |
| HealthCareApp | Point to press blocks in, click for a beat | "Send an extra beat" |
| Taybat | Click the bowl | "Toss the bowl" |
| Christmas Eve | Drag over the glass, click the clock | "Wipe the glass" and "Move the clock on" |
| About | Drag any part | Arrow keys on each part's name |
| Skills | Drag a piece off, click it to spin it or hang it back | Its name in the list, and "Hang everything back" |
| Experience | Click a spool | Its name in the list |
| Contact | Click the envelope | "Copy address" and "Open mail app" |
| Project pages | The project's own object, as on the home page | The same buttons |
| 404 page | Drag the plug into the socket | "Plug it in" button, "Go to the home page" link |

- Dragging always has a button or key that does the same ([WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)), and never blocks scrolling on a touch screen.
- Hover never holds information that is found nowhere else.

#### How conflicts are avoided

- GSAP and Anime.js only change numbers that a scene reads. The scene alone moves its objects. If a click starts while GSAP is moving the same number, the click wins until the next scroll.
- Lenis runs on GSAP's clock with ScrollTrigger connected, the setup Lenis documents. GSAP's ScrollSmoother and CSS scroll snapping are not used.
- Page changes are normal page loads, so nothing is left running.

#### Speed: what was measured and what follows

Measured on the layout on 2026-12-23, per scene:

| Scene | Objects | Triangles | Our code per frame |
|-------|---------|-----------|--------------------|
| Intro | 60 | 21,000 | 0.01 ms |
| EduSphere | 69 | 14,200 | 0.04 ms |
| E-Commerce System | 204 | 18,900 | 0.01 ms |
| HealthCareApp | 2 | 3,000 | 0.14 ms |
| Taybat | 63 | 54,400 | 0.04 ms |
| About | 25 | 14,700 | 0.01 ms |
| Experience | 193 | 91,500 | 1.04 ms |
| Contact | 8 | 90 | under 0.01 ms |

- Our own code is not the slow part. Drawing is, and that depends on the graphics chip. **No real phone or graphics chip has been tested yet**, so there is no frame rate to report. That is measured in step 10.
- **E-Commerce System and Experience:** too many separate objects. Repeated posts, stripes, goods and thread turns are drawn in groups instead.
- **Experience and Taybat:** the most detailed shapes. The thread and fruit get about half the detail, then are compared with the approved look.
- Only the scene on screen is drawn, one drawing surface is shared by all, resolution is capped at 1.5 times, and nothing is drawn in a hidden tab.
- Text and a still picture of each object are in the page from the start. Three.js loads after that, and each scene is built just before it is reached.
- Phones get the 3D too, since the approved phone layout has it. If a device is too slow, movement stops (see below).
- Visitors who prefer reduced motion get still pictures, and the buttons show the end result without movement.

**Built site, 2026-12-23, with all eight scenes.** Measured with Lighthouse's phone setting on a computer without a graphics chip:

- Text appears after 0.8 s and the main picture after 1.2 s. Nothing jumps while loading. Accessibility, best practices and search all score 100.
- The first view loads 399 KB. All scripts and styles together are 210 KB: Three.js 122, GSAP 40, Anime.js 13, Lenis 6, Motion 5, and 24 for our own code and styles. Each scene loads shortly before it is reached.
- The performance score is 100 without the 3D (measured with the intro only) and 70 with it, because this computer has to draw 3D with its processor. That number says nothing about a real device, so the 3D still has to be tried on Mohammed's PC and phone.
- If a device draws fewer than about 20 frames a second over the first 60, movement stops for that visit. The scenes then stand still and the buttons show the end result.
- Parts that never move apart are joined into one object, and repeated ones are drawn as a group (E-Commerce System, Experience, HealthCareApp).

#### Honest cost

- Three.js with our scenes is about two thirds of the total, and 3D in every section is heavy for a portfolio. The still pictures are what keep the first view fast.
- The Lighthouse target of 95 is a goal, not a promise. It is measured after each library is added.
- GSAP is free, including for commercial sites, under [its own licence](https://gsap.com/standard-license). The other four are MIT.

### Quality targets

- Works from 360 px phones up to wide desktops.
- Fully usable by keyboard, visible focus, text contrast at WCAG AA, reduced-motion setting respected.
- Lighthouse 95 or higher in all four categories on mobile.
- Title, description and share image on every page. No sitemap: the home page links to every project page.
- Images sized and compressed, with alt text.

## 5. Steps

- [x] 0. Create `plan.md`
- [x] 1a. Choose the stack
- [ ] 1b. Answer the open questions
- [x] 1c. Set the card, spacing and border rules from Apple's design system
- [x] 1d. Plan where each animation library is used
- [x] 1e. Choose a mouse interaction for every section
- [x] 1f. Plan the Docker setup
- [x] 2a. Draft the design direction and page layout
- [x] 2b. Redesign with colour schemes and one 3D object per section
- [x] 2b-2. Remove the Christmas look: new tatreez patterns and colours
- [x] 2b-3. New intro: the machine under the button, with Pomegranate as the default colours
- [x] 2c. Look approved, one palette, captions written, motion plan and mouse table updated, scenes measured
- [x] 3. Set up the project in Docker: container files, Astro, `.gitignore` and README (built and run in Docker by Claude; still to be run on Mohammed's PC)
- [x] 4. Design tokens, base layout, header and footer
- [x] 5. Home page sections, without animation. Each has a still picture of its 3D object
- [x] 5a. Click, tap and keyboard version of every interaction
- [x] 5b-1. Intro in 3D (Three.js), its sequence (Anime.js), and button feedback (Motion)
- [x] 5b. The other seven 3D objects with their buttons, dragging and arrow keys. GSAP moves E-Commerce System, About and Experience with the scroll, and Lenis smooths the mouse wheel
- [x] 6. Project pages, with text written from each project's code
- [ ] 6b. "My part" on each project page, from Mohammed's answers, and screenshots
- [x] 7. A way to pause movement that runs by itself (WCAG 2.2.2), then responsive, accessibility, speed and "No AI slop" checks, and every interaction tried with mouse and keyboard. Touch is part of step 10
- [x] 8. Search and share details, 404 page
- [x] 9. Deploy to Vercel: https://mokraizem.vercel.app. Each push to `main` publishes by itself. A domain can be connected later
- [x] 9b. Skills section with courses, and its navbar link. The spelling "Vision+ Academy" is still to be confirmed
- [ ] 10. Final check on a real phone and computer

## 6. Decision log

| Date | Decision |
|------|----------|
| 2026-12-22 | Claude runs no git commands; Mohammed commits and pushes. |
| 2026-12-22 | Plan and stack come before any building; `plan.md` tracks everything. |
| 2026-12-22 | Stack: Astro + Tailwind CSS + TypeScript. |
| 2026-12-22 | Cards, spacing and borders follow Apple's latest design system. Values are in section 4. |
| 2026-12-22 | Use Anime.js, Motion, GSAP, Lenis and Three.js, one job each. Replaces the CSS-first approach. |
| 2026-12-22 | No AI slop, checked for every section before it is done. |
| 2026-12-23 | Every section responds to the mouse. Experience is no longer fully still. |
| 2026-12-23 | Docker is the only environment for the project. |
| 2026-12-23 | Proposed, not yet approved: four projects, a black-and-white look with IBM Plex Sans, and the first page layout. |
| 2026-12-23 | First layout rejected as plain. Rules added: every section unique, impressive, with its own 3D object and movement, and no AI slop. |
| 2026-12-23 | Proposed, not yet approved: embroidery idea, four colour schemes, Alexandria typeface. Replaces the black-and-white look. |
| 2026-12-23 | Keep the 3D objects, animations and embroidery idea. Change the tatreez patterns and colours, because they looked like Christmas. |
| 2026-12-23 | HealthCareApp's repository is private. The site shows the project without a link to its code. |
| 2026-12-23 | The cloth intro is rejected. Three new intro ideas were made to choose from. |
| 2026-12-23 | Mohammed chose the intro "machine under the button" and the second palette, Pomegranate, as the default. |
| 2026-12-23 | Design and the four projects approved. Only the second palette stays, with no switcher. |
| 2026-12-23 | Captions come from the repositories, at Mohammed's request. |
| 2026-12-23 | `dev.bat` runs every Docker command. |
| 2026-12-23 | Mohammed asked to deploy to Vercel once everything is pushed. This answers question 7. |
| 2026-12-23 | A button at the bottom right pauses all movement and remembers the choice. |
| 2026-12-23 | The site is live on Vercel at https://mokraizem.vercel.app. |
| 2026-12-23 | Skills section approved: a hanging mobile, with everything from the old site. Percentages are labelled as Mohammed's own estimate. |
| 2026-12-26 | Mohammed replaced Stallway with the E-Commerce System (repository `E-Commerce-System`). The market scene, colours and controls stay; the name, text, live link, screenshot and share picture are new. |
| 2026-12-26 | Mohammed added a fifth project, the Christmas page (repository `Christmas-page`), with its live link. It is called Christmas Eve, the page's own title. Its background is paper, which no other project uses. |
| 2026-12-27 | Mohammed added a sixth project, the Logistics System (repository `Logistics-Delivery-Management-System`, private). It stands third, on the deep colour, so no two neighbours share a background. |
| 2026-12-29 | Mohammed added a seventh project, Live Auction (repository `live-auction`, public). It stands third, on red, between pink and the deep colour. |
| 2026-12-31 | Skill levels raised for what the apps in Work use, at Mohammed's request: RESTful APIs 88%, SQL 84%, JavaScript 80%, Node.js 78%, React / Next.js 78%. TypeScript added at 75%. Java, Laravel, PHP, Git, Python, C# and Vue stay as they were. |
| 2026-12-31 | Visitors can download the CV, at Mohammed's request: a "Download CV" link beside the intro button and one in Contact. To update it, replace `public/Mohammed_Kraizem_CV.pdf` and keep the name. The PDF shows the confirmed phone number. |
