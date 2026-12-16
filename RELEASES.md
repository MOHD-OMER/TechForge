# Release Notes

All notable changes to TechForge. Full tagged releases live on
[GitHub Releases](https://github.com/MOHD-OMER/TechForge/releases).

---

## v3.5.0 — Game Islands, daily streaks and share cards

**2026-12-16** · a game world, daily practice and shareable achievements

- **🏝️ Game Islands** (`world.html`, from *Play*). Every course and career is
  an SVG island of games on an animated ocean — games only, the courses and
  roadmaps stay as they are. Inside: the game modes (Code Combat now, Boss
  Rush, Endless Survival and Output Prediction coming) and a route of levels
  made from the course's lesson quizzes, every fifth a boss, each opening when
  the one before is won.
- **🔥 Daily streak and Revise** (`daily.html`, the flame in the top bar). A
  streak that any practice keeps alive, a four-week calendar, one question a
  day from your course, and a Revise deck: every missed question — from any
  lesson quiz, Code Combat or the daily question — comes back after 1, 3 and
  7 days until you get it right three times.
- **📤 Share cards.** A 1200×630 achievement card drawn in the browser — your
  streak from the Daily page, or a cleared Code Combat mission with its stars,
  score and streak — to share on a phone, download, or post to WhatsApp and
  LinkedIn.
- **Fix:** on a journey, the top bar lost the 🔥 streak after the page
  finished loading; it now stays.

---

## v3.4.0 — Explore freely, a phone flowchart and game sound

**2026-12-14** · explore mode, phone roadmaps and Code Combat audio

- **Explore as it is, without tracking.** Exploring no longer shows the
  progress ring, the progress button or any goal. It adds **Interested**
  (`interested.html`): every course and career roadmap, filterable, with a ♡
  to keep the ones you like at the top (`tf_interested`). **Play** (Code
  Combat) is in the top bar and the phone's bottom bar
  (*Home · Roadmaps · Play · Interested · Search*).
- **The phone roadmap is a flowchart again.** Instead of a list, the tree runs
  top to bottom: a trunk from every open node and a branch into each child,
  each branch opening right under its node.
- **Code Combat sound.** Rocket, explosion, laser, hit, achievement, win and
  lose effects and a soft background loop during missions, all synthesised
  with Web Audio (no files, offline), with mute, volume and music controls
  that are remembered (`tf_combat_audio`). The phone arena is a little
  shorter so the answers fit under it.

---

## v3.3.0 — Your journey, Code Combat and phones

**2026-12-14** · personalised journey, a practice game, and a phone-first layout

- **Built for phones.** A bottom navigation bar on phones (Journey · Roadmap ·
  Play · Courses · Progress, or Home · Roadmaps · Play · Search · Progress when
  exploring); the roadmap tree as a full-width list with big tap targets that
  scrolls to the branch you open; Code Combat's arena pinned in view with the
  answers fitting under it, and a buzz on hits and misses.

- **Code Combat** (`code-combat.html`). A space battle played with the
  lessons' own quiz questions — no new content: each mission is a lesson of
  your course, in journey order and only from opened weeks; each enemy one of
  its questions; the right answer (click or 1–4) fires a rocket, a wrong one
  costs a shield, shows the right answer and the enemy escapes. Score, combo,
  1–3 stars per mission, six achievements, a mission map, and a Code Combat
  card on the journey page (plus a home-page link when exploring). Offline,
  stored in `tf_combat`.

- **Two ways in.** The first visit to the home page asks how you want to
  learn: **Personalize your roadmap** or **Explore as it is**. Exploring leaves
  the site exactly as it always worked. The 🎓 button in the navbar switches
  between them any time.
- **Personalizing in four steps:** your level (Fresher, College student,
  Graduate, Working professional, Just exploring) → roadmap or career → which
  one, with your level's suggestions first and each showing its lessons and
  recommended days → your timeline ("Your chosen career goal is within
  reach!") with the **recommended timeline** or **your own number of days**.
  Every step can be skipped or stepped back from, and it ends on your journey.
- **The site becomes your journey.** With a goal, the home page is the journey:
  a progress ring with the day you are on, days left, days spent learning and
  on track / behind; completed / in progress / upcoming counts; the roadmap as
  its **modules**, each with a progress bar, status and its lessons as a
  checklist with due days.
- **Weekly Q&A.** Finishing a week's lessons unlocks a recap of the week (each
  lesson's summary and sections) and up to 10 questions from those lessons'
  own quizzes, with a score, best score and *where to improve* links.
- **Weeks unlock one at a time.** The next week's lessons stay locked — in the
  checklist and on their pages, with *Week 2 of Data Analyst is locked* — until
  this week's lessons are done and its Q&A is taken. Any week can be opened
  early with one click (*Unlock Week N*, just that week, on the week, at the
  bottom of each locked week in the roadmap and on the lock page); the roadmap
  groups lessons under week title rows with day spans,
  or all at once with *Unlock all weeks*; *Lock weeks again* undoes it.
- **Interview preparation**, unlocked by finishing every lesson: a 12-question
  technical check across the journey and 8 real interview questions from the
  career's interview banks (reveal the model answer, rate yourself), ending in
  a readiness score and verdict.
- **Only your journey.** Everything outside it is hidden on every page — the
  navbar is just Home, your goals and About; section and hub pages, track cards,
  sidebar and footer links and search results outside it all go — and a
  page outside it shows a note with *Back to my journey* and *Explore*.
- **Interview pages locked until the topics are done.** On a journey the
  navbar's Interview tab is hidden and every interview page says *Interview
  prep is locked*, with the topics left and a button to the next one. Once every
  other topic of the goal is done, the goal's own interview pages open.
- **Your plan, on the dashboard.** The goal's lessons spread evenly over your
  days, grouped by week (or day), as a checklist that ticks the same progress
  as the lessons and roadmaps. It shows the day you are on, days left, active
  days, lessons done, and on track / ahead / behind, marks overdue lessons,
  says how many days it took when finished, and can restart the clock.
- **Recommended timelines** for every career and roadmap: two days per lesson,
  at least two weeks, in whole weeks (Data Analyst 42 days, Backend 182 days).
- **Explore Other Careers / Roadmaps** — the button at the top right of every
  page, and the only place other options appear. **Open** one to look around,
  **Add** it to follow alongside, or **Switch** to make it the main goal (the
  two swap, each keeping its timeline). The main goal never changes otherwise.
- **My courses** — the rightmost button in the top bar, listing every selected career and roadmap with
  its progress and timeline, and **Open**, **Edit** (timeline), **Make main**
  and **Remove** for each. Removing the main one promotes the next.
- **Choose your course / roadmap.** With no course left (or none chosen), the
  home page is a picker of every career and roadmap — the level's suggestions
  marked *For you* — leading straight to the timeline; other pages say *Choose
  a course first*, with *Explore everything as it is* as the way out.
- **Every added goal is its own journey,** with a navbar tab, its own
  recommended timeline from the day it is added, modules, weekly Q&A, week
  locks and interview prep; tabs on the journey page switch between them.
- **Progress ring, top right of the home page** — the whole site's progress
  when exploring or without a goal.
- **For you picks** for your level on the home, roadmaps and roles pages when
  no goal is chosen.
- **No login, no server, no database — fully offline.** Level, goal, timeline,
  focus, added goals, active days and progress are all in `localStorage`; the
  dashboard's Export JSON now backs them up too. `level.js` is loaded by
  `utils.js`; it loads `goals.js` (25 KB, built by `npm run build:goals` from
  the roadmaps) only when a goal is needed. `npm run check:goals` fails CI when
  a roadmap changes and `goals.js` is not rebuilt. The same tool bakes each
  lesson's summary and quiz (1,076 questions) and 13 interview banks into
  `assets/js/learn/`, versioned by a content hash on the two pages that use
  them, loaded only when a Q&A opens.
- **Coming later:** a course completion certificate once every module is
  done. Not built yet; the journey records the finish date and scores it will
  need.
- **Fixed:** the home page said "7 learning tracks" above the 16 track cards.
- **Fixed:** the home page scrolled sideways by 6px on phones in the light
  theme — the glow behind the hero monitor reached past the screen.
- **Fixed:** the "B+ Trees" label on the DSA page was too faint in the light
  theme (2.98:1); it now uses the theme's pink.

Verified: 144 automated checks in both themes — explore-as-is leaves the site
unchanged; the whole personalise flow by keyboard; recommended and own
timelines (including rejecting 0 days); the plan's weeks, ticking, on track /
behind / overdue / finished and restart; focus mode on the home, roadmaps and
roles pages, the navbar and pages outside it; Explore add and remove; the For
you picks for all five levels on the three pages; older saved levels; broken
saved data never breaking a page; phones with no sideways scrolling — plus
axe-core with no serious or critical violations.

---

## v3.2.0 — Roadmaps as a clickable tree

**2026-12-10** · roadmap renderer, one lesson page and tooling

- **Tree view on every roadmap.** All 32 roadmaps open as a tree: the roadmap,
  then its phases, then a phase's steps, then a step's topics, each level a row
  joined to the one above by connectors in the phase colour. One branch is open
  at a time, so the whole tree is always on screen — it fits itself to the width
  after every open and close (85% or more on a 1366px screen), with zoom out /
  fit / zoom in controls. The page widens to 1320px in tree view.
- **Interactive nodes.** A ripple from the press point, a lift and glow on
  hover, a pop when a node opens, tooltips with each step's summary, a hovered
  node's connector lit, and a slide-in arrow on topic links. All of it is
  dropped under `prefers-reduced-motion`.
- **Timeline kept.** A Tree / Timeline switch above each roadmap; the choice is
  remembered. Completed topics show in both views.
- **Phones** get the same rows, wrapped and labelled, without connectors.
- **Fixed:** `dsa/patterns.html` threw on load from a bit-visualiser script
  copied in from another page; the dead block is removed.
- **Removed:** `tools/sync-all-pages.mjs`, which imported a module that was
  never committed and could not run, and its orphaned `tools/topic-content.json`.
- **README redesigned** — a hero with the home page, a highlights grid, and dark,
  light and phone screenshots of the roadmap tree.
- **Real numbers everywhere** — the home page, the About page and the Git lesson
  had claimed 7 tracks, 165+ pages and 290+ questions; they now show 16, 335 and
  433, with every track card's count corrected and all five languages listed.
- **Fixed:** the tree's hover tooltip had no text until shown, which failed the
  accessibility audit on every roadmap; it now takes its tooltip role only
  while it shows text.

Verified: every roadmap in both themes (every phase, step and topic opens with
its connector, nothing overflows, no script errors), axe-core over both views
with no serious or critical violations, and every repository gate.

---

## v3.1.1 — The README and the social card, generated

**2026-08-10** · docs and tooling only — no lesson content changed

Both had drifted badly enough to misrepresent the project, so neither is
hand-maintained any more.

- **README rewritten** — 501 lines down to a document that states what the
  project is, what is in it, and how it is verified. The stats, the track table,
  the directory table and the gate list are generated from the repository by
  `tools/sync-readme.mjs`; `npm run check:readme` fails the build on drift.
  It had been claiming 29 DSA topics, 26 system-design guides, 23 DevOps guides
  and 275 pages long after those were 31, 32, 33 and 335 — and listing two
  verification scripts that no longer existed while omitting eight that did.
- **Social card regenerated** — `assets/og-image.png` advertised 7 tracks,
  70+ topics and 200+ questions against an actual 16, 335 and 433. It is now
  rendered by `tools/build-og-image.mjs` from the topics manifest and the
  filesystem, with `npm run check:og` comparing it against the live figures.
- **`check:ci`** — every `npm run` in a workflow must resolve to a script that
  exists. `check:links` had been referenced by CI without ever being added to
  `package.json`, so it passed locally and failed only on the runner.

---

## v3.1.0 — Every roadmap node opens a real lesson

**2026-08-09** · 23 commits since v3.0.0 · 369 files changed · 100 new pages

v3.0.0 shipped the roadmaps. Many of their nodes were honest placeholders marked
*coming soon*. This release writes them: **221 placeholders, now zero.** Every
node on all 32 roadmaps opens a written lesson.

### Five new sections

- **Backend** — 6 guides: Node and the event loop, REST and OpenAPI, GraphQL and
  gRPC, ORMs and migrations, transactions and isolation levels, backend testing.
- **Mobile Development** — 7 guides: platforms and the app lifecycle, Compose and
  SwiftUI, MVVM and MVI, offline-first sync, local and secure storage, release,
  React Native versus Flutter.
- **Game Development** — 7 guides: game maths, engines and the loop, real-time
  graphics, physics and animation, gameplay feel, netcode, profiling and shipping.
- **QA & Testing** — 6 guides: fundamentals and the pyramid, exploratory and
  regression testing, unit and integration automation, UI automation, API and
  contract testing, performance and security.
- **Blockchain** — 5 guides: fundamentals and consensus, smart contracts and the
  EVM, tooling, dApps, and smart contract security.

### Existing sections extended

- **Data** — 7 → 14 guides: causal inference, BI tools, analyst case studies, data
  quality testing, pipelines, orchestration and dbt, dimensional modelling.
- **DevOps** — 26 → 33 guides: SLOs and error budgets, observability, secrets and
  IAM, Terraform state and drift, GitOps, registries and image scanning,
  blue-green and canary releases, service mesh, cost management, chaos engineering.
- **System Design** — 26 → 32 guides: design patterns, domain-driven design,
  architecture decision records, C4 diagramming, trade-off analysis, technical debt.
- **Security** — 8 → 14 guides: scanning and enumeration, penetration testing,
  SIEM and log analysis, threat intelligence, digital forensics, compliance.
- **Frontend** — 2 → 9 guides · **AI/ML** — 8 → 12 modules · **DSA** — 29 → 30
  topics, ending with an interview pattern checklist.

### Navigation

- **Roles hub** — 18 career paths grouped by focus, with progress, filtering and
  role comparison.
- **One navbar, one source** — seven primary destinations plus a keyboard-complete
  **More** menu holding every other section, rendered into all 335 pages by
  `tools/sync-navbar.mjs`. `npm run check:navbar` fails the build on drift.
- **One mobile navigation surface** — the same icon grid everywhere. Thirty-five
  pages previously fell back to a stacked list of nav links.
- **Roadmap rows redesigned** — every node carries the same badge: the sequence
  number until you mark it done, a tick after. A lesson referenced from several
  places completes everywhere at once and still counts once.

### Correctness gates

Each was written after a real defect and proven to fail before being wired into CI.

- `check:sidebars` — every lesson is listed by every sibling, and ends with
  prev/next. Found 261 missing links across 85 pages.
- `check:links` — 23,438 links resolve from disk, not only when served.
- `check:anchors` — all 664 roadmap anchors point at a heading that exists.
- `check:sections` — every section in the manifest is reachable from the home page.
- `check:navbar` — no page's navbar has drifted from its source of truth.
- `check:entities` — no bare ampersands in HTML text. Found 437 across 163 files,
  reported by the validator as a nested tag one line away.

### Accessibility

- 335 pages × 2 themes = **670 axe audits, zero violations**.
- Inline links in body copy are now styled by exclusion — `main a:not([class])` —
  after the same 2.11:1 contrast failure appeared in three different containers.

---

## v3.0.0 — Roadmaps, four new language tracks, and the Systems pillar

**2026-07-28** · 102 commits since v2.0.0 · 272 files changed · 109 new pages

The release that made TechForge navigable. Every subject now has a roadmap you can
follow, four more languages joined Python, and the OS & Networks section went from
an idea to 32 finished guides.

### Roadmaps

- **21 roadmaps on one renderer** — 14 topic roadmaps (DSA, Python, JavaScript,
  TypeScript, Java, C++, OS, Networking, Security, Theory, System Design,
  Databases, DevOps, AI/ML) and 7 career paths (Frontend, Backend, Full Stack,
  DSA & Interview Prep, CS Fundamentals, DevOps & Cloud, AI/ML Engineer).
- **A spine-and-branches flow chart** — the trunk is the order to learn in,
  branches are the optional detours, and every node opens a real lesson. Sub-items
  share one bus trunk instead of a diagonal per child, so a 50-node roadmap still
  reads at a glance.
- **Prerequisites are real edges** — hovering a node lights the whole chain of
  steps that come before it.
- **Generated, not hand-written** — `tools/build-roadmaps.mjs` builds every
  roadmap from the site's own pages and section headings, so a roadmap cannot
  drift from the lessons it points at.
- **Statically validated** — `npm run validate:graphs` checks every graph for
  cycles, dangling prerequisites, duplicate ids, illegal rank overrides and dead
  links before it can ship.
- **A roadmap directory** at `/roadmaps/`, split into role-based and skill-based
  paths.
- **Every section hub links to its roadmap** — the hand-written "Recommended
  Learning Path" strips that duplicated it are gone.

### New content

- **Four language tracks** — JavaScript, TypeScript, Java and C++, each 8 modules
  plus a practice-programs page, matching the existing Python track.
- **The Systems pillar completed** — Operating Systems, Networking, Security and
  Theory of Computation, 8 guides each, with SVG diagrams, interview Q&A and
  quizzes on every page.
- **Six new interview banks** — JavaScript, Java, C++, OS, Networking and
  Security. The library is now **13 banks and 334 questions**, up from 7 banks.
- **C++ implementations across DSA** — a fourth language tab on all 28 topic
  pages, with your choice remembered.

### Study tools

- **Cross-track progress dashboard** (`/dashboard.html`) — one view of every
  track, bank and quiz.
- **Spaced repetition** — Leitner-box flashcards on all interview banks, with
  due-card resurfacing.
- **Timed MCQ quiz mode** — four options with distractors generated from the
  bank itself, 30s timer, streaks, and a stats summary with missed-answer review.
- **"Focus next"** — the dashboard ranks weak areas from flashcard boxes, quiz
  scores and track progress, and says why in plain language.

### Platform

- **Data & Cloud umbrella** — databases and DevOps under one section, with a
  restructured top nav across every page.
- **Motion pass** — press feedback on buttons, card lift on hover, and a nav
  underline wipe, all behind the reduced-motion guard.
- **CS universe map and count-up stats** on the homepage.
- **Search across the whole site** — `Ctrl K` / `⌘K` now indexes every page, not
  just topics.

### Accessibility

- **axe-core in CI** — every page audited in both themes on every push. The suite
  currently runs 234 pages × 2 themes = **468 audits, all clean**.
- Contrast state is expressed through surface colour, never by dimming text with
  `opacity` — a rule that came out of three real regressions this cycle.
- Reduced-motion guards on every animation added this release.

### Tooling

- `npm run validate:graphs` · `npm run a11y` · `npm run a11y:states` ·
  `npm run check:graph` · `npm run test:layout` · `npm run test:validator`
- **Fixed: the sitemap pointed at the wrong host.** `generate-sitemap.mjs` and
  `sync-all-pages.mjs` both used `tech-forge-dev.vercel.app` while every page
  canonical and `robots.txt` say `techforge-dev.vercel.app`.
- **Fixed: agent worktrees were being indexed.** The sitemap and site-index
  walkers descended into `.claude/`, adding 169 duplicate URLs and 169 phantom
  search results.

### Product

- **Design principle 4 changed.** "Zero dependencies" became *dependencies earn
  their place* — a library or build step is allowed where it materially improves
  learning. What does not bend: pages stay fast on mid-range hardware, work
  offline, and open straight from disk. The site is still static HTML, CSS and
  vanilla JS, because nothing has needed more yet.

---

## v2.0.0 — Production-grade platform

**2026-07-07** · [Full notes](https://github.com/MOHD-OMER/TechForge/releases/tag/v2.0.0)

Security headers and a strict CSP, PWA install and offline support, 100% HTML
validation across all 126 pages, a GitHub Actions pipeline running HTML
validation and a 5,300-link check, IBM Plex typography, and 3,400+ emoji replaced
with Tabler Icons.

---

## v1.2.0

**2026-07-02** · [Full notes](https://github.com/MOHD-OMER/TechForge/releases/tag/v1.2.0)

---

## v1.1.0

**2026-07-01** · [Full notes](https://github.com/MOHD-OMER/TechForge/releases/tag/v1.1.0)

---

## v1.0.0 — First public release

**2026-06-17** · [Full notes](https://github.com/MOHD-OMER/TechForge/releases/tag/v1.0.0)
