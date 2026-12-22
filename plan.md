# Portfolio: plan

Last updated: 2026-12-22
Status: **planning**. The stack is chosen. No site code until the open questions and the design direction are settled.

## 1. Working rules

- Claude never runs git commands. After each step, Claude lists the git commands and Mohammed runs them.
- The front-end is planned and the tech stack is chosen before anything is built.
- This file is the single record. Every decision, change and finished step is written here.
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
| Animation | CSS first | Add a library only if a specific effect needs it. |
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

Waiting on questions 1 and 4. To be decided here: colours, typefaces, spacing scale, light and dark mode, and one memorable visual idea.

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
- [ ] 2. Agree the design direction and page layout
- [ ] 3. Set up the project, with a `.gitignore` and README
- [ ] 4. Design tokens, base layout, header and footer
- [ ] 5. Home page sections
- [ ] 6. Project pages and real content
- [ ] 7. Responsive, accessibility and speed checks
- [ ] 8. Search and share details, 404 page
- [ ] 9. Deploy and connect the domain
- [ ] 10. Final check on a real phone and computer

## 6. Decision log

| Date | Decision |
|------|----------|
| 2026-12-22 | Claude runs no git commands; Mohammed commits and pushes. |
| 2026-12-22 | Plan and stack come before any building; `plan.md` tracks everything. |
| 2026-12-22 | Stack: Astro + Tailwind CSS + TypeScript. |
