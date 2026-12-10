<div align="center">

<img src="assets/icon-192.png" width="88" height="88" alt="TechForge logo" />

# TechForge

### Computer science, end to end — free, open source, and built to be understood.

*Guided roadmaps where every node opens a real lesson.*

[![Live site](https://img.shields.io/badge/▶_live-techforge--dev.vercel.app-4d9ef7?style=for-the-badge)](https://techforge-dev.vercel.app)

[![Version](https://img.shields.io/badge/version-3.2.0-22c55e?style=flat-square)](RELEASES.md)
[![License](https://img.shields.io/badge/license-MIT-8da0bb?style=flat-square)](LICENSE)
[![Runtime dependencies](https://img.shields.io/badge/runtime%20deps-0-22d3ee?style=flat-square)](#architecture)
[![WCAG 2.1 AA](https://img.shields.io/badge/WCAG%202.1%20AA-enforced%20in%20CI-a78bfa?style=flat-square)](#verification)
[![No backend](https://img.shields.io/badge/backend-none-f59e0b?style=flat-square)](#architecture)
[![PWA](https://img.shields.io/badge/PWA-offline%20ready-ec4899?style=flat-square)](#running-it-locally)

**[Explore the site](https://techforge-dev.vercel.app)** ·
**[Roadmaps](roadmaps/index.html)** ·
**[What's new](RELEASES.md)** ·
**[Contribute](#contributing)**

<br />

<img src=".github/readme/home-dark.png" alt="The TechForge home page: Understand it. Don't memorize it." width="100%" />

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

### 🎓 Made for your level
Tell it whether you are a fresher, a student, a graduate, a working
professional or just exploring, and what fits you comes first.

</td>
<td width="33%" valign="top">

### 📈 Progress that stays yours
Tick topics as you finish them. Progress and your level live in your
browser — no account, no login, nothing sent anywhere.

</td>
<td width="33%" valign="top">

### ♿ Accessible by default
Every page is audited with axe-core in both themes on every push.
Dark and light themes, keyboard navigation, reduced motion respected.

</td>
</tr>
</table>

<!-- stats:start -->
| | |
|---|---|
| Lessons | **335** pages, every one hand-written |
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

<img src=".github/readme/roadmap-tree-mobile.png" alt="The Backend Developer roadmap tree on a phone" width="62%" />

</td>
</tr>
</table>

| | |
|---|---|
| 🧭 **Always on screen** | The tree scales itself after every click, with zoom out · fit · zoom in controls |
| 🖱️ **Alive to the touch** | Ripple on press, glow on hover, a pop when a node opens, connectors that trace themselves in |
| 💬 **Context on hover** | Each step and phase shows its summary, and the line leading into it lights up |
| ↗️ **One click to learn** | The arrow beside any step opens its lesson; topics link straight to their section |
| 📱 **Made for phones** | Rows wrap into labelled blocks instead of connectors |
| 🕰️ **Timeline too** | Prefer a straight route? Switch to the step-by-step timeline — your choice is remembered |

All motion is dropped for anyone who has set `prefers-reduced-motion`.

---

## 🎓 Your level

On the first visit the home page asks one question — **where are you right
now?** — and the answer shapes what the site puts in front of you. Nothing is
hidden: the picks for your level appear in a **For you** row, the same cards
are badged where they already sit, and everything else stays exactly where it
was.

| Level | Who it is for | Starts you on |
|---|---|---|
| 🌱 **Fresher** | New to coding, or just starting a CS course | The Python roadmap |
| 🎒 **College student** | In a degree, building the fundamentals | The DSA roadmap |
| 🎓 **Graduate** | Finished studying, looking for the first job | Interview prep |
| 💼 **Working professional** | Levelling up or switching roles | The System Design roadmap |
| 🧭 **Just exploring** | Curious, no fixed goal yet | What each career involves |

The picks show on the home page (tracks), the roadmaps page and the roles
page. Change your level any time from the 🎓 button in the navbar, or turn the
picks off without forgetting it.

Right after the level, the same popup asks **what you want to do first**:

1. **Follow a roadmap** — one subject end to end (Python, DSA, System Design …), or
2. **Aim for a career** — everything one job needs, in order (Backend, Data Analyst, DevOps …).

Then it lists the roadmaps or careers, with the ones suggested for your level
first, and opens the one you pick. Every step can be skipped.

### 🎯 Your progress, top right

The home page shows a **progress ring** in its top-right corner: how much of
your chosen roadmap or career you have done (*12 of 46 lessons · 26%*), with
**Continue** to jump back in and **Change goal**. With no goal set it shows
your progress across every lesson on the site. It counts the same ticks as the
lessons, the roadmaps and the dashboard, so they always agree.

The level, the goal and your progress are stored in `localStorage` on your
device only — **there is no login and no account**, so it all works offline
and never leaves your browser.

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
| `assets/css/` | Design system and per-section styles — 10 files |
| `assets/js/` | Progress, search, roadmap renderer, topic manifest — 11 files |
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
`LEVELS` table at the top of that file. What each roadmap and career covers,
for the progress ring, is baked into `assets/js/goals.js` by
`npm run build:goals` from the roadmaps themselves.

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
| **v3.2.0** | Every roadmap becomes a clickable tree that always fits the screen |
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
