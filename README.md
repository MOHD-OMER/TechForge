<div align="center">

<img src="assets/icon-192.png" width="88" height="88" alt="TechForge logo" />

# TechForge

### Computer science, end to end — free, open source, and built to be understood.

*Guided roadmaps where every node opens a real lesson — a course that plans itself around you, and a space game played with your own quiz questions.*

[![Live site](https://img.shields.io/badge/▶_live-techforge--dev.vercel.app-4d9ef7?style=for-the-badge)](https://techforge-dev.vercel.app)

[![Play Code Combat](https://img.shields.io/badge/🎮_play-Code_Combat-a78bfa?style=for-the-badge)](https://techforge-dev.vercel.app/code-combat.html)

[![Version](https://img.shields.io/badge/version-3.4.0-22c55e?style=flat-square)](RELEASES.md)
[![License](https://img.shields.io/badge/license-MIT-8da0bb?style=flat-square)](LICENSE)
[![Runtime dependencies](https://img.shields.io/badge/runtime%20deps-0-22d3ee?style=flat-square)](#️-architecture)
[![WCAG 2.1 AA](https://img.shields.io/badge/WCAG%202.1%20AA-enforced%20in%20CI-a78bfa?style=flat-square)](#-verification)
[![No backend](https://img.shields.io/badge/backend-none-f59e0b?style=flat-square)](#️-architecture)
[![PWA](https://img.shields.io/badge/PWA-offline%20ready-ec4899?style=flat-square)](#-running-it-locally)
[![No login](https://img.shields.io/badge/login-none%20needed-10b981?style=flat-square)](#-fully-offline-no-login)
[![Mobile](https://img.shields.io/badge/phones-bottom%20nav%20%2B%20flowcharts-f472b6?style=flat-square)](#-on-a-phone)

**[Explore the site](https://techforge-dev.vercel.app)** ·
**[Roadmaps](roadmaps/index.html)** ·
**[What's new](RELEASES.md)** ·
**[Contribute](#-contributing)**

<br />

<img src=".github/readme/home-dark.png" alt="The TechForge home page: Understand it. Don't memorize it." width="100%" />

</div>

> [!TIP]
> **New:** 🔥 a daily streak, one question a day and a Revise deck that brings
> back every question you missed.
>
> **v3.4** — 🔊 sound and music in Code Combat · 💖 an **Interested**
> list for explorers · 📱 phone roadmaps drawn as real, connected flowcharts.
> [See everything that changed →](RELEASES.md)

<div align="center">

**[Why](#-why-techforge)** · **[Roadmaps](#️-roadmaps-as-a-tree)** · **[Your journey](#-your-journey)** · **[Code Combat](#-code-combat)** · **[Phones](#-on-a-phone)** · **[Tracks](#-tracks)** · **[Run it](#-running-it-locally)** · **[Architecture](#️-architecture)**

</div>

<br />

## ✨ Why TechForge

> **Understand it, don't memorise it.** Every explanation leads with *why*
> something exists and what it costs — not with a definition to recite.

<table>
<tr>
<td width="33%" valign="top">

### 🗺️ Clickable roadmaps
32 roadmaps — 14 topics and 18 career paths — drawn as a tree you open
one level at a time. Every node is a written lesson.

</td>
<td width="33%" valign="top">

### 🎬 Live visualizers
Sorting, trees, graphs and more, animated on Canvas step by step, so you
watch the algorithm think.

</td>
<td width="33%" valign="top">

### 🎯 Interview ready
Question banks across 13 subjects, flashcards and a timed quiz, plus a
short quiz at the end of every lesson.

</td>
</tr>
<tr>
<td width="33%" valign="top">

### 🎓 A plan made for you — or not
Pick your level, a career or roadmap and how many days to give it. The site
becomes that journey — modules, weekly Q&A, then interview prep. Or explore it
exactly as it is.

</td>
<td width="33%" valign="top">

### 📈 Progress that stays yours
Tick topics as you finish them. Progress, your plan and your level live in
your browser — no account, no login, nothing sent anywhere, fully offline.

</td>
<td width="33%" valign="top">

### ♿ Accessible by default
Every page is audited with axe-core in both themes on every push.
Dark and light themes, keyboard navigation, reduced motion respected.

</td>
</tr>
<tr>
<td width="33%" valign="top">

### 🎮 Learn by playing
A space battle made from your lessons' own quiz questions. The right answer
fires the rocket — with explosions, combos, stars, achievements and sound.

</td>
<td width="33%" valign="top">

### 💖 Explore freely
No goals, no tracking — just every course and career in one place. Heart the
ones you like and they wait for you on your **Interested** list.

</td>
<td width="33%" valign="top">

### 📱 Built for phones
A thumb-friendly bottom bar, roadmaps that stay real flowcharts on a narrow
screen, and a game arena that stays pinned while you answer.

</td>
</tr>
</table>

### How it works

```mermaid
flowchart LR
    A([👋 First visit]) --> B{How do you<br/>want to learn?}
    B -->|✨ Personalize| C[Pick level, goal<br/>and days]
    C --> D[🗺️ Your journey<br/>week by week]
    D --> E[📝 Weekly Q&A]
    E --> F[🎯 Interview prep]
    B -->|🌍 Explore as it is| G[📚 Every course<br/>and career]
    G --> H[💖 Interested list]
    D -.-> P[🎮 Code Combat]
    G -.-> P
```

<!-- stats:start -->
| | |
|---|---|
| Lessons | **339** pages, every one hand-written |
| Roadmaps | **32** — 14 topic, 18 career paths |
| Interview questions | **433** across 13 banks |
| Tracks | **16** |
| Runtime dependencies | **0** |
<!-- stats:end -->

---

## 🗺️ Roadmaps, as a tree

Every roadmap opens as a map you click through: **the roadmap → its phases →
a phase's steps → a step's topics**, one row per level, joined by connectors in
the phase colour. Only one branch is open at a time, so the whole tree always
fits your screen.

<div align="center">
<img src=".github/readme/roadmap-tree-dark.png" alt="The Python roadmap as a tree in the dark theme, with Core Language and Collections open" width="100%" />
</div>

<table>
<tr>
<td width="62%" valign="top">

<img src=".github/readme/roadmap-tree-light.png" alt="The Backend Developer roadmap as a tree in the light theme, with Operating Systems open" width="100%" />

</td>
<td width="38%" valign="top" align="center">

<img src=".github/readme/roadmap-tree-mobile.png" alt="The Python roadmap on a phone as a top-down flowchart, with Foundations and Variables and Data Types open" width="62%" />

</td>
</tr>
</table>

| | |
|---|---|
| 🧭 **Always on screen** | The tree scales itself after every click, with zoom out · fit · zoom in controls |
| 🖱️ **Alive to the touch** | Ripple on press, glow on hover, a pop when a node opens, connectors that trace themselves in |
| 💬 **Context on hover** | Each step and phase shows its summary, and the line leading into it lights up |
| ↗️ **One click to learn** | The arrow beside any step opens its lesson; topics link straight to their section |
| 📱 **Made for phones** | The tree runs top to bottom as a connected flowchart, each branch opening under its node |
| 🕰️ **Timeline too** | Prefer a straight route? Switch to the step-by-step timeline — your choice is remembered |

All motion is dropped for anyone who has set `prefers-reduced-motion`.

---

## 🎓 Your journey

Personalisation is optional. The first visit to the home page offers two ways in:

| | What you get |
|---|---|
| ✨ **Personalize your roadmap** | The whole site becomes one career or roadmap: its modules, a plan over the days you choose, weekly Q&A and interview prep |
| 🌍 **Explore as it is** | Every course, career and roadmap, with no goals or tracking — plus an Interested list and Play |

Switch any time from the 🎓 button in the navbar.

### Personalizing, step by step

1. **Your level** — Fresher, College student, Graduate, Working professional or Just exploring.
2. **Roadmap or career** — learn one subject end to end, or aim for a job.
3. **Which one** — your level's suggestions come first; each shows its lessons and the recommended time.
4. **Your timeline** — *"Your chosen career goal is within reach! How many days would you like to dedicate to achieving it?"* Take the **recommended timeline** or **set your own** number of days.
Every step can be skipped or stepped back from. It ends on your journey, which
from then on is the home page.

| Level | Who it is for | Suggested first |
|---|---|---|
| 🌱 **Fresher** | New to coding, or just starting a CS course | The Python roadmap |
| 🎒 **College student** | In a degree, building the fundamentals | The DSA roadmap |
| 🎓 **Graduate** | Finished studying, looking for the first job | Interview prep |
| 💼 **Working professional** | Levelling up or switching roles | The System Design roadmap |
| 🧭 **Just exploring** | Curious, no fixed goal yet | What each career involves |

### 🗺️ Your journey page

Once you have a goal, the home page *is* your journey (the dashboard shows it
too):

- **The overview** — a big progress ring, the day you are on out of your
  timeline, days left, **days spent learning** (days you opened TechForge),
  your start and end dates, and whether you are **on track, ahead or behind**.
  **Continue** goes straight to the next lesson.
- **Completed / in progress / upcoming** counts, and how many modules are done.
- **Your roadmap, as modules** — the roadmap's own sections (for Data Analyst:
  *The basics → Going beyond SQL → Making it mean something → Communicating it
  → Prove it*), each with its progress bar and status, opening to its lessons
  as a checklist grouped by week — each week has a title row (*Week 2 · days
  8–14 · its dates*, with its status) — and each lesson shows the days it gets
  (*days 1–3*, *days 4–5* …), so every day of the timeline is accounted for. Lessons whose day has passed are
  marked *overdue*.
- **Week by week · Q&A** — the lessons spread evenly over your days, by week
  (by day for two weeks or less; by module with no timeline). **Weeks unlock
  one at a time**: next week's lessons stay locked — in the checklist and on
  their pages — until this week's lessons are done *and* its Q&A is taken.
  Prefer to go faster? **Unlock Week N now** opens a week straight away (no
  test, no questions asked) — on the week's card, at the bottom of each locked
  week in the roadmap, and on the lock page; it opens just that week.
  **Unlock all weeks**, at the top of the roadmap and of the weeks, opens
  everything, and **Lock weeks again** brings the guided pace back.
  Finishing a week's lessons unlocks **that week's Q&A**: a recap of what you covered (each lesson's summary and
  sections), then up to 10 questions drawn from those lessons' own quizzes,
  answered by click or keys 1–4. You get a score, your best score, and **where
  to improve** — the lessons you missed, with a *Revise* link to each.
- **Interview preparation** — locked until every lesson is done. Then: a
  **technical check** of 12 questions from across the whole journey, and 8
  **real interview questions** for your career from the interview banks —
  answer out loud, reveal the model answer, rate yourself. It ends in a
  **readiness score** with a verdict (ready to apply / nearly there / keep
  practising) and the lessons and banks to work on.

The **recommended timeline** is two days per lesson (a lesson is a whole page:
read it, run its code, try its questions), at least two weeks, rounded up to
whole weeks — for example Data Analyst 19 lessons → 42 days, Backend Developer
90 lessons → 182 days. *Restart the clock* starts again from today.

### 🎯 Only your journey

With a goal chosen, TechForge shows **only** that career or roadmap, on every
page. The navbar becomes **Home · your goal(s) · About**, with **My courses** at the
top right: the Roadmaps, Roles,
Programming, DSA, System Design, Interview and More tabs go, and so do the
section and hub pages, other track cards, sidebar and footer links to other
courses, and search results outside your journey. A page outside your journey shows a short note instead — *Back to
my journey* or *Explore* — rather than its content. Your goal's lessons, their
section pages and its roadmap stay open.

**Interview pages are locked until you finish.** The navbar's *Interview* tab
is hidden and every interview page shows *Interview prep is locked*, with how
many topics are left and a button to the next one, until every other topic of
your goal is done. Then your goal's interview pages — the last module of most
roadmaps — open.

### 🧭 Explore Other Careers / Roadmaps

The one place everything else appears: the **Explore Other Careers /
Roadmaps** button at the top right of every page (just *Explore* on smaller
screens). It lists every career and roadmap with its lessons and recommended
days:

- **Open** — look around; that page stays readable for the rest of the visit.
- **Add** — follow it alongside your goal. It gets **its own navbar tab** and
  **its own journey**: a recommended timeline from the day you add it, its
  modules, weekly Q&A with the same week-by-week unlocking, and interview prep.
  Tabs at the top of your journey page switch between them (arrow keys work
  too); each can change its timeline, restart, be made your main goal or be
  dropped.
- **Switch** — make it your main goal. The two swap places and each keeps its
  timeline, so nothing you did is lost.

Your main goal stays your main goal unless you switch.

### 📚 My courses

The **My courses** button — the rightmost one in the top bar, with a count of
your courses — lists every
career and roadmap you selected, each with its progress, the day you are on and
whether you are on track. Each has:

- **Open** — show its journey.
- **Edit** — change its timeline (recommended or your own days).
- **Make main** — put it first (added courses only).
- **Remove** — take it off your journey. Removing the main one makes the next
  one main. Lessons you ticked stay ticked.

Remove the last one and the home page becomes **Choose your course /
roadmap**: every career and roadmap as a card (your level's suggestions marked
*For you*), each leading straight to its timeline. Other pages say *Choose a
course first*, and *Explore everything as it is* switches to the full site.

*Add a course or roadmap* at the bottom opens Explore.

### 🌍 Exploring as it is

Choosing **Explore as it is** keeps the site free of personal tracking: no
goal, no timeline, no progress ring and no progress button. Instead the top
bar (and the phone's bottom bar) has:

- **Interested** ([`interested.html`](interested.html)): every course and
  career roadmap in one list, filterable by type and name. Tap the ♡ on the
  ones you want and they wait at the top under *Your picks*, linking straight
  to each roadmap. Kept in `localStorage` (`tf_interested`).
- **Play**: Code Combat, with any course you pick.

<div align="center">
<img src=".github/readme/interested-dark.png" alt="The Interested page: Python, Data Analyst and DSA under Your picks, then every course and career with a heart to pick it" width="100%" />
</div>

Before you choose (no goal yet), the home page shows a **progress ring** for
every lesson on the site, with a button to personalise.

### 🏝️ Game Islands

**Play** (the top bar, the phone's bottom bar and the home page) opens
[`world.html`](world.html): a game world where **every course and career is
an island of games**, on an animated ocean. The islands hold games only — the
lessons and roadmaps stay in their own sections, unchanged.

- **The map:** the *Topic Sea* (14 roadmaps) and the *Career Archipelago* (18
  careers). Each island is drawn in SVG from its name, with its own coastline,
  colour and scenery (code towers, crystals, domes, peaks), its landmark icon
  and the stars you have won there. Your journey's island has your ⛵.
- **An island** (`world.html#g=<course>`): its game modes — **Code Combat**
  now; *Boss Rush*, *Endless Survival* and *Output Prediction* marked
  *coming soon* — and a route of **levels**, one per lesson quiz, every fifth
  a boss. A level opens when the one before it is won (and on a journey when
  its week is open); won levels show their stars, and the route turns gold as
  you go. A level opens straight into its Code Combat mission.
- On a journey you play your own courses' islands; the others ask you to add
  the course first.

### 🔥 Daily streak and Revise

[`daily.html`](daily.html), reached from the **🔥 flame** in the top bar:

- **A daily streak.** Any practice counts — a lesson quiz, a Code Combat
  mission, the daily question or a revision card. The flame lights up once
  you have practised today and shows how many days in a row; a four-week
  calendar marks practised and missed days, and your best streak is kept.
- **Today's challenge:** one question a day, the same all day, from your
  course's opened weeks (or from the whole site when exploring).
- **Revise:** every question you miss — in any lesson quiz, in Code Combat or
  in the daily challenge — becomes a card that comes back after **1, 3 and 7
  days**. Right moves it on, wrong starts it over, and three right in a row
  masters it.
- **Share cards.** *Share my streak* on the Daily page and *Share* after a
  cleared Code Combat mission draw a 1200×630 card in the browser (“🔥 12-Day
  Learning Streak”, “I cleared Python Mission 5 ⭐⭐⭐”) with your score,
  streak and the TechForge name, ready for WhatsApp, LinkedIn or anywhere: Share
  on a phone, Download on a computer.
- Stored in `localStorage` (`tf_streak`, `tf_revise`, `tf_daily`), offline.

### 🎮 Code Combat

<div align="center">
<img src=".github/readme/code-combat-dark.png" alt="Code Combat: a cyan ship facing a yellow enemy in a starfield, with score, combo and missions above and the mute, volume and music controls on the right" width="100%" />
</div>

[`code-combat.html`](code-combat.html) turns a course's lesson quizzes into a
space battle. **Nothing new is written for it** — every mission is one of the
course's lessons, in the journey's order, and every enemy is one of that
lesson's own quiz questions (from `assets/js/learn/`). The answers are your
weapons: click one or press **1–4**. The right one fires a rocket and the
enemy explodes; a wrong one lets it hit your shield, shows the right answer
and the enemy escapes. Five enemies a mission, the last one a boss, three
shields.

- **Your course only.** On a journey it plays your course (or an added one),
  and only the lessons of weeks you have opened — the rest say *Opens with
  Week N of your journey*. Exploring, you can pick any course.
- **Score, combo and stars.** +100 a hit plus a combo bonus, and 1–3 stars a
  mission by how many hits you took; your best stars are kept.
- **Achievements:** First strike, Combo ×5, Flawless, Close call, Sector sweep
  and Ace pilot.
- Reached from the **Code Combat** card on your journey page, and from the
  home page when exploring. Stored in `localStorage` (`tf_combat`), offline,
  keyboard and screen-reader friendly, and calm with reduced motion.
- **Sound:** a rocket whoosh, explosions (bigger for the boss), a laser and a
  thud when you are hit, a chime for achievements, a fanfare for a cleared
  mission and a falling phrase for a lost one, over a soft space-synth loop
  that plays only during a mission. Every sound is synthesised with the Web
  Audio API — no audio files, so it works offline. **Mute**, **volume** and
  **music** controls sit above the arena and are remembered
  (`tf_combat_audio`).

### 📱 On a phone

- **A bottom navigation bar** with five big icons, the same on every page:
  *Journey · Roadmap · Play · Courses · Progress* on a journey, *Home ·
  Roadmaps · Play · Interested · Search* when exploring. The top bar's My
  courses and progress buttons move into it; the desktop keeps its top bar.
- **The roadmap stays a flowchart, turned to run down the screen:** the root
  at the top, a trunk line down from every open node and a branch line into
  each child, so phases, steps and topics stay visibly connected. Opening a
  node grows its children right under it, indented, the lesson arrows are
  always visible, nothing scrolls sideways, and a wide screen goes back to
  the side-by-side rows.
- **Code Combat** keeps the battle pinned under the top bar while you pick an
  answer, sizes the arena so the question and all four answers fit below it,
  and buzzes on a hit or a miss where the phone can.

### 🔒 Fully offline, no login

There is **no account, no server and no database**. Your level, goal,
timeline, added goals, active days, progress, Q&A and interview scores and Code
Combat scores are
all stored in `localStorage` on your device, so everything works offline and
never leaves your browser. The dashboard's **Export JSON** backs all of it up.
The summaries and questions come from the lessons themselves: `npm run
build:goals` bakes them into `assets/js/learn/`, loaded only when you open a
Q&A, and cached for offline use after that.

### 🔜 Coming later

A **course completion certificate**, unlocked once every module is complete.
The journey already records what it needs — when the plan was finished and
the Q&A and interview scores — so it can be added without changing anything
else.

---

## 📚 Tracks

<!-- tracks:start -->
| Track | Pages | Covers |
|---|---|---|
| [Roadmaps](roadmaps/index.html) | 32 | Every topic and career path, as a followable route |
| [Roles](roles/index.html) | 18 | Career paths with progress, filtering and comparison |
| [DSA](dsa/index.html) | 31 | Algorithms and data structures, with Canvas visualizers |
| [Programming](programming/index.html) | 45 | Python, JavaScript, TypeScript, Java and C++ |
| [Frontend](frontend/index.html) | 9 | The browser platform, React, tooling and accessibility |
| [Backend](backend/index.html) | 6 | Node, API design, data access and transactions |
| [System Design](system-design/index.html) | 32 | Distributed systems, plus architecture practice |
| [Databases](databases/index.html) | 14 | A full SQL guide and fourteen engine deep-dives |
| [DevOps](devops/index.html) | 33 | Containers, CI/CD, cloud, reliability and cost |
| [OS & Networks](systems/index.html) | 38 | Operating systems, networking, security, theory |
| [Data](data/index.html) | 14 | Statistics, experimentation, pipelines and modelling |
| [AI / ML](aiml/index.html) | 12 | ML through generative systems and their evaluation |
| [QA & Testing](qa/index.html) | 6 | The pyramid, automation, API and load testing |
| [Mobile](mobile/index.html) | 7 | Native and cross-platform, lifecycle to release |
| [Game Development](games/index.html) | 7 | Maths, engines, graphics, physics and netcode |
| [Blockchain](blockchain/index.html) | 5 | Consensus, smart contracts, tooling and security |
| [Interview Prep](interview/index.html) | 13 | Question banks, flashcards and a timed quiz |
<!-- tracks:end -->

Each track has a hub, a sidebar listing every lesson, and a roadmap. Lessons
carry worked examples, interview questions and a short quiz; DSA topics add a
Canvas visualizer.

---

<a id="running-it-locally"></a>

## 🚀 Running it locally

No installation is needed to read the site — any static server works.

```bash
git clone https://github.com/MOHD-OMER/TechForge.git
```

```bash
cd TechForge && python -m http.server 8080
```

Then open **<http://localhost:8080>**. `npx serve .` or the VS Code Live Server
extension work equally well.

> [!TIP]
> The service worker only registers over `http://` or `https://`. Opening
> `index.html` directly as a `file://` URL works, but without offline support.

To run the verification suite or the generators you will need **Node 20+** and
`npm ci`.

---

<a id="architecture"></a>

## 🏗️ Architecture

Three constraints shape everything:

1. **No build step.** What is in the repository is what ships. A page can be
   opened with `file://` and it works — no bundler, no transpiler, no server
   rendering.
2. **No runtime dependencies.** Nothing in `node_modules` reaches the browser;
   it holds Playwright and axe-core for the CI audit and nothing else.
3. **Generated, not hand-maintained.** Anything duplicated across pages — the
   navbar, sidebars, the search index, the sitemap, the social card, the tables
   in this README — is written by a generator and checked by a gate, because
   every one of those drifted while it was hand-maintained.

<!-- structure:start -->
| Path | Contents |
|---|---|
| `assets/css/` | Design system and per-section styles — 14 files |
| `assets/js/` | Progress, search, roadmap renderer, topic manifest — 17 files |
| `tools/` | Generators — pages, roadmaps, navbar, search index, social card — 13 files |
| `scripts/` | Verification suite; each one is a CI gate — 13 files |
| `roadmaps/` | Topic and career roadmaps, rendered from embedded graphs — 32 pages |
| `sw.js` · `manifest.json` | Service worker and PWA metadata |
| `vercel.json` | Headers, CSP, caching and redirects |
<!-- structure:end -->

`assets/js/topics-manifest.js` is the single source of truth for what exists:
the search index, section hubs, progress tracking and the generators all read
from it. Roadmaps are JSON graphs embedded in each page and drawn by
`assets/js/roadmap-timeline.js`. The level feature is `assets/js/level.js`,
loaded on every page by `utils.js`; what each level is shown first is the
`LEVELS` table at the top of that file. What each roadmap and career covers
(its lessons in order and its recommended days) is baked into
`assets/js/goals.js` by `npm run build:goals` from the roadmaps themselves, and
`assets/js/plan.js` draws the plan on the dashboard.

---

<a id="verification"></a>

## ✅ Verification

Every gate below was written after a real defect, and proven to fail before it
was wired into CI. They run on every push.

<!-- gates:start -->
| Gate | Checks |
|---|---|
| `npm run check:ci` | Every `npm run` in CI resolves to a script that exists |
| `npm run validate:graphs` | Roadmap graphs — cycles, dangling prerequisites, dead links |
| `npm run check:anchors` | Every roadmap anchor points at a heading that exists |
| `npm run check:sections` | Every section is reachable from the home page |
| `npm run check:links` | Every local link resolves from disk, not only when served |
| `npm run check:sidebars` | Every lesson is listed by its siblings and ends with prev/next |
| `npm run check:navbar` | No page has drifted from the generated navbar |
| `npm run check:entities` | No bare ampersands in HTML text |
| `npm run check:cache` | No versioned asset is stale against its last edit |
| `npm run check:readme` | This README matches the repository |
| `npm run check:og` | The social card matches the site |
| `npm run check:goals` | The home progress ring's goal lists match the roadmaps |
| `npm run a11y` | axe-core over every page in both themes |
<!-- gates:end -->

```bash
npm ci
npm run check:ci && npm run validate:graphs && npm run check:links && npm run a11y
```

The accessibility audit renders all 335 pages in both themes with axe-core —
670 audits, and any serious violation fails the build.

---

## ☁️ Deployment

The site is static, so any host that serves files will do. It is deployed to
Vercel, with `vercel.json` supplying the security headers, the content security
policy, immutable asset caching and redirects.

```bash
npx vercel --prod
```

Assets are cached for a year and busted with an explicit `?v=N` query string;
`npm run check:cache` fails the build if a file changed without its version
being bumped.

---

<a id="contributing"></a>

## 🤝 Contributing

Contributions are welcome — a typo fix, a clearer explanation, a new interview
question or a whole guide. No permission needed to open an issue or a pull
request.

```bash
git checkout -b fix/heap-sort-bound
```

Before opening a pull request:

- [ ] Run the gates: `npm run check:links && npm run check:sidebars && npm run a11y`
- [ ] Use the CSS variables in `forge_base.css` — never inline a colour
- [ ] Match the markup of sibling pages; sidebars and navbars are generated, so
      run `node tools/sync-navbar.mjs` rather than editing them by hand
- [ ] One topic or fix per pull request
- [ ] Never commit keys, secrets or personal data

Adding a lesson to an existing section is `node tools/build-lesson.mjs <spec>`
followed by `node tools/link-section.mjs <section>`; the gates will tell you
what is still missing.

---

## 📦 Releases

Full notes in **[RELEASES.md](RELEASES.md)**.

| Version | Highlight |
|---|---|
| **v3.4.0** | Explore without tracking, an Interested list, a phone flowchart and sound in Code Combat |
| v3.3.0 | The site becomes your course, week by week — plus Code Combat and a phone-first layout |
| v3.2.0 | Every roadmap becomes a clickable tree that always fits the screen |
| v3.1.1 | The README and the social card, generated from the repository |
| v3.1.0 | Every roadmap node opens a written lesson — 221 placeholders, now zero |

---

<div align="center">

**MIT licensed** — see [LICENSE](LICENSE). Use it, modify it, teach from it.
Attribution is appreciated and not required.

Built by **Mohd Abdul Omer** — CS (AI/ML) engineer · [@MOHD-OMER](https://github.com/MOHD-OMER)

<sub>Typefaces by [IBM Plex](https://www.ibm.com/plex/) · icons by [Tabler](https://tabler.io/icons) · hosting by [Vercel](https://vercel.com)</sub>

<br />

**If TechForge helped you, a ⭐ on the repository helps others find it.**

</div>
