# Portfolio: plan

Last updated: 2026-12-22
Status: **planning**. The stack is chosen. No site code until the open questions and the design direction are settled.

## 1. Working rules

- Claude never runs git commands. After each step, Claude lists the git commands and Mohammed runs them.
- The front-end is planned and the tech stack is chosen before anything is built.
- This file is the single record. Every decision, change and finished step is written here.
- No AI slop: every page and section is checked against the "No AI slop" list in section 4 before it is called done.
- Work goes one step at a time. Each step ends with something to look at and one commit.

## 2. Open questions (Mohammed)

| # | Question | Answer |
|---|----------|--------|
| 1 | What do you do, and what role or work should the site win you? | |
| 2 | Who is it mainly for: employers, freelance clients, or both? | |
| 3 | Which 3 to 5 projects should it show? (name, link, one line each) | |
| 4 | Which sites do you like the look of? (1 to 3 links) | |
| 5 | Which languages: English only, or a second one? Is any of them right-to-left? | |
| 6 | Do you have a domain, a CV file and a photo you want used? | |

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
| Framework | Astro 7 | Latest is 7.5.3. Needs Node.js 22.23.4 or newer. |
| Styling | Tailwind CSS 4 | Colours, type and spacing defined once as tokens. |
| Language | TypeScript 6 | Not 7 yet: Astro's type checker (`@astrojs/check` 0.9.12) accepts only 5 or 6. |
| Project content | Markdown files in Astro content collections | Adding a project means adding one file. |
| Animation | Lenis, Three.js, GSAP, Anime.js and Motion | All five are Mohammed's choice. Each has one job, see the motion plan in section 4. |
| Contact | Email link and social links | A form is a later addition, since it needs a service behind it. |
| Hosting | Vercel, deployed from GitHub on each push | See the note on the free plan below. |

Versions were checked on the npm registry on 2026-12-22.

Vercel's free Hobby plan is for [personal or non-commercial use](https://vercel.com/legal/terms) only. If the site will sell freelance services, check this before launch or use another host. Astro's output is static files, so moving is easy.

## 4. Front-end plan (draft)

### Pages

| Page | Purpose |
|------|---------|
| `/` | Who you are, best work, short about, contact |
| `/projects/<name>` | One case study per project |
| `/404` | Page not found, with a way back |

A blog is left out until there are posts to put in it.

### Home page, top to bottom

1. **Header**: name, links to Work, About and Contact, CV button.
2. **Intro**: name, what you do, one specific sentence, one main button.
3. **Selected work**: 3 to 5 projects, strongest first.
4. **About**: short background and the tools you actually use.
5. **Experience**: roles or education, newest first.
6. **Contact**: email, GitHub, LinkedIn.

### Project page

Problem, your role, what you built, the hardest decision, the result, then links to the live site and code.

### Design direction

Cards, spacing and borders are settled in the design rules below. Waiting on questions 1 and 4 for the rest: accent colour, typefaces, light and dark mode, and one memorable visual idea.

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

**Mohammed's decision (2026-12-22): the site uses all five libraries.** Each one gets a single job, and no element is ever animated by two of them.

| Library | Version | Its one job | Size added |
|---------|---------|-------------|-----------|
| [Motion](https://motion.dev/) | 15.0.3 | Hover and press feedback on buttons and links | 6.6 KB |
| [Lenis](https://lenis.dev/) | 1.3.32 | Smooth mouse-wheel scrolling | 6.2 KB |
| [GSAP](https://gsap.com/) with ScrollTrigger | 3.15.1 | Animation tied to scroll position | 40.9 KB |
| [Anime.js](https://animejs.com/) | 5.1.0 | Drawing SVG lines | 16.2 KB |
| [Three.js](https://threejs.org/) | r188 | One 3D scene in the intro | 112.4 KB |
| **All five** | | | **182.3 KB** |

Sizes are ours: a small test file per library, using only the parts listed, minified and Brotli-compressed on 2026-12-22. The real scenes and our own code will add some more.

#### Where each one goes

| Section | Library | What happens | Why it belongs there | Loads when |
|---------|---------|--------------|----------------------|-----------|
| Whole page | Lenis | The mouse wheel scrolls smoothly. Touch stays native. | Keeps the scroll-driven parts below from jumping with each wheel step | After the page has loaded, on devices with a mouse |
| Header, buttons, links | Motion | Short press and hover response | Confirms that something can be clicked or was clicked | With the page |
| Intro | Three.js | Mohammed's real project screens arranged in 3D, turning gently with the pointer. No abstract shapes. | Shows real work before any scrolling. A still image of it is there from the start. | After the page has loaded and is idle, on wide screens only |
| Selected work | GSAP | The screenshot stays in view and changes as each project's text scrolls past | Keeps each picture next to the words about it | With Lenis on devices with a mouse, just before the section on phones |
| About | Anime.js | One line drawing of how Mohammed's tools connect in a real project draws itself once | The drawing order explains the order of the work | Just before the section is reached |
| Experience | None | Stays still | People scan dates here, and movement gets in the way | Never |
| Contact | Motion | Button feedback only | Nothing competes with the email link | With the page |
| Project pages | GSAP | One real screenshot zooms to the detail the text is describing | Points at the hardest decision in the project | Just before that image is reached |
| 404 page | Anime.js | One small line drawing | Softens a dead end | With that page |

The 3D scene, drawing and screenshots need Mohammed's real projects (question 3). None of them is built with stand-in content.

#### How conflicts are avoided

- GSAP, Anime.js and Motion can all do each other's jobs. The table above decides which one is used.
- Where GSAP moves an element, Motion only touches the buttons and links inside it. Two libraries never write to the same element.
- Lenis runs on GSAP's clock with ScrollTrigger connected to it, which is the setup Lenis documents. On devices with a mouse the two load together.
- Sections that hold still while scrolling use CSS `position: sticky`, not GSAP pinning. Pinning adds spacer elements, which would move the page when GSAP loads late.
- GSAP's ScrollSmoother is not used, because Lenis does that job. CSS scroll snapping is not used either, because Lenis does not support it.
- Page changes are normal page loads, so each page starts clean and no old animations are left running.

#### How it stays fast

- The intro text and first image are plain HTML. They are never hidden while waiting for a script.
- Only Motion's 6.6 KB loads with the page. The rest loads later, by section.
- Phones never download Lenis or Three.js. Their full total is 63.7 KB.
- Only `transform` and `opacity` are animated, plus the line drawing in SVG.
- The 3D scene stops drawing when it is off screen or the tab is hidden. Resolution is capped at 1.5 times, and it uses one flat panel per screenshot, with no shadows or effects.
- The still image stays in place until the 3D scene is ready. It stays if WebGL is missing or the scene fails.

#### How it fits Apple's guidance

- Apple says to [add motion purposefully](https://developer.apple.com/design/human-interface-guidelines/motion) and not for its own sake. So each section has at most one main effect, each with its own reason, and Experience has none.
- Feedback is short: 150 to 250 ms (ours). Nothing blocks reading or clicking, and no section uses a fade-and-slide entrance.
- Card rules still hold: no shadow or border appears on hover.
- Visitors who prefer reduced motion get the finished page with no movement. Only Motion is downloaded, and it is switched off. GSAP, Anime.js and Motion's plain JavaScript version do not do this by themselves, so our code checks the setting.

#### Honest cost

- One library, GSAP or Motion, could do nearly everything here except the 3D. Using three of them costs roughly 20 to 60 KB extra and three sets of code to maintain.
- Three.js is over 60% of the total. It is the first thing to simplify if the site feels slow.
- Smooth scrolling is a matter of taste, and some visitors dislike it. Lenis is easy to switch off.
- The Lighthouse target of 95 is a goal, not a promise. It is measured after each library is added, and any library that breaks it is fixed before the next goes in.
- GSAP is free, including for commercial sites, under [its own licence](https://gsap.com/standard-license) rather than an open-source one. The other four are MIT.

### Quality targets

- Works from 360 px phones up to wide desktops.
- Fully usable by keyboard, visible focus, text contrast at WCAG AA, reduced-motion setting respected.
- Lighthouse 95 or higher in all four categories on mobile.
- Title, description and share image on every page, plus a sitemap.
- Images sized and compressed, with alt text.

## 5. Steps

- [x] 0. Create `plan.md`
- [x] 1a. Choose the stack
- [ ] 1b. Answer the open questions
- [x] 1c. Set the card, spacing and border rules from Apple's design system
- [x] 1d. Plan where each animation library is used
- [ ] 2. Agree the design direction and page layout
- [ ] 3. Set up the project, with a `.gitignore` and README
- [ ] 4. Design tokens, base layout, header and footer
- [ ] 5. Home page sections, without animation
- [ ] 5b. Add motion one library at a time: Motion, GSAP with Lenis, Anime.js, Three.js. Measure speed after each.
- [ ] 6. Project pages and real content
- [ ] 7. Responsive, accessibility, speed and "No AI slop" checks
- [ ] 8. Search and share details, 404 page
- [ ] 9. Deploy and connect the domain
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
