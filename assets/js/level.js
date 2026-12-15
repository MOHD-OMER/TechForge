/**
 * TechForge — your journey: level, goal, timeline and focus.
 *
 * Personalisation is optional. The first visit to the home page offers two
 * ways in:
 *
 *   Personalize your roadmap — say where you are (fresher, college student,
 *     graduate, working professional, just exploring), pick a career or a
 *     subject roadmap, choose how many days to give it (or take the
 *     recommended time), and choose whether to focus on it alone. The site then
 *     plans it day by day on the dashboard, tracks the days taken, shows a
 *     progress ring on the home page, and — in focus mode — hides the careers,
 *     roadmaps and tracks that are not part of the goal.
 *
 *   Explore as it is — the site exactly as it always was.
 *
 * Either can be switched to at any time: the graduation-cap button in the
 * navbar reopens the choice, and when personalised an "Explore" button next to
 * it opens every other career and roadmap, to look at or add to the journey.
 *
 * No account, no server, no database. Everything lives in localStorage on this
 * device, like progress and the theme, so it all works offline and never
 * leaves the browser. What each goal covers (its lessons, in order, and its
 * recommended days) is baked into assets/js/goals.js by tools/build-goals.mjs
 * and loaded only when needed.
 *
 * Loaded on every page by utils.js. assets/js/plan.js draws the plan on the
 * dashboard from the API this file exports as window.TFLevel.
 */
(function (global) {
  'use strict';

  var KEY = 'tf_level';          // the chosen level id
  var ASKED = 'tf_level_asked';  // set once the first-visit question has been answered or skipped
  var FOCUS = 'tf_level_focus';  // 'off' turns the For-you picks off without forgetting the level
  var MODE = 'tf_mode';          // 'personal' | 'explore' — unset until chosen
  var GOAL = 'tf_goal';          // 'roadmap:<id>' or 'role:<id>' — the main goal
  var PLAN = 'tf_plan';          // {goal, days, start:'YYYY-MM-DD', rec, done?} — the timeline for it
  var EXTRA = 'tf_extra';        // ['roadmap:<id>', …] — more goals added from Explore
  var PLANS = 'tf_plans';        // {'roadmap:<id>': plan} — the timelines of the added goals
  var TAB = 'tf_journey_tab';    // which journey the home page shows (a goal key)
  var ACTIVE = 'tf_active';      // ['YYYY-MM-DD', …] — days the site was used while a plan runs
  var DONE = 'tf_completed_topics';
  /* goals.js is loaded from here, not from a page, so check:cache cannot see
     its ?v=. Bump GOALS_V whenever npm run build:goals changes it. */
  var GOALS_V = 3;

  /* What each level is shown first. Tracks are home-page cards (by folder),
     roadmaps are files under roadmaps/, roles are career ids on the roles hub.
     Every entry exists on the site today; the order is the order they are
     suggested in. */
  var LEVELS = [
    {
      id: 'fresher', name: 'Fresher', icon: 'ti-seedling', colour: 'var(--green)',
      blurb: 'New to coding, or just starting a CS course.',
      start: { href: 'roadmaps/python.html', label: 'Start with the Python roadmap' },
      tracks: ['programming', 'dsa', 'frontend', 'databases'],
      roadmaps: ['python.html', 'javascript.html', 'paths/cs.html', 'dsa.html', 'paths/frontend.html'],
      roles: ['frontend', 'cs', 'dsa']
    },
    {
      id: 'student', name: 'College student', icon: 'ti-backpack', colour: 'var(--cyan)',
      blurb: 'In a degree, building the fundamentals properly.',
      start: { href: 'roadmaps/dsa.html', label: 'Start with the DSA roadmap' },
      tracks: ['dsa', 'programming', 'systems', 'databases', 'backend', 'frontend'],
      roadmaps: ['dsa.html', 'paths/cs.html', 'os.html', 'networking.html', 'databases.html', 'java.html', 'cpp.html'],
      roles: ['dsa', 'cs', 'backend', 'fullstack']
    },
    {
      id: 'graduate', name: 'Graduate', icon: 'ti-school', colour: 'var(--blue)',
      blurb: 'Finished studying, looking for the first job.',
      start: { href: 'interview/index.html', label: 'Start with interview prep' },
      tracks: ['interview', 'dsa', 'roles', 'system-design', 'backend', 'databases'],
      roadmaps: ['paths/dsa.html', 'system-design.html', 'paths/backend.html', 'paths/fullstack.html', 'paths/frontend.html', 'paths/data-analyst.html'],
      roles: ['dsa', 'backend', 'fullstack', 'frontend', 'data-analyst']
    },
    {
      id: 'professional', name: 'Working professional', icon: 'ti-briefcase', colour: 'var(--amber)',
      blurb: 'Already working — levelling up or switching roles.',
      start: { href: 'roadmaps/system-design.html', label: 'Start with the System Design roadmap' },
      tracks: ['system-design', 'devops', 'backend', 'data', 'aiml', 'roles'],
      roadmaps: ['system-design.html', 'paths/software-architect.html', 'paths/devops.html', 'paths/cloud-engineer.html', 'paths/sre.html', 'paths/data-engineer.html', 'paths/aiml.html', 'security.html'],
      roles: ['software-architect', 'devops', 'cloud-engineer', 'sre', 'data-engineer', 'aiml', 'security-engineer']
    },
    {
      id: 'exploring', name: 'Just exploring', icon: 'ti-compass', colour: 'var(--purple)',
      blurb: 'Curious what is out there — no fixed goal yet.',
      start: { href: 'roles/index.html', label: 'See what each career involves' },
      tracks: ['roles', 'programming', 'aiml', 'games', 'blockchain', 'mobile'],
      roadmaps: ['paths/cs.html', 'python.html', 'aiml.html', 'paths/game-developer.html', 'paths/blockchain-developer.html', 'theory.html'],
      roles: ['cs', 'game-developer', 'aiml', 'mobile-developer', 'blockchain-developer']
    }
  ];

  /* ── storage ──────────────────────────────────────────────────────── */
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) {
    try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {}
  }
  function readJSON(k, dflt) {
    try { var v = JSON.parse(read(k)); return v == null ? dflt : v; } catch (e) { return dflt; }
  }
  function byId(id) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
    return null;
  }

  /* Someone who picked a level before there was a choice of mode was
     personalising, so that is what they get. */
  function mode() { return read(MODE) || (read(KEY) ? 'personal' : null); }
  function personal() { return mode() === 'personal'; }

  /* In "explore as it is" nothing about the level applies. */
  function current() { return personal() ? byId(read(KEY)) : null; }
  function picksOn() { return read(FOCUS) !== 'off'; }
  function focusOnly() { return personal() && !!read(GOAL); }   // a chosen goal is always the whole site
  function extras() {
    var x = readJSON(EXTRA, []);
    return Array.isArray(x) ? x.filter(function (k) { return typeof k === 'string' && k !== read(GOAL); }) : [];
  }
  function completed() { var d = readJSON(DONE, []); return Array.isArray(d) ? d : []; }

  /* The site root, relative to this page — taken from where this script was
     loaded from, so it is right at any depth. */
  var ROOT = (function () {
    var s = document.currentScript || document.querySelector('script[src*="assets/js/level.js"]');
    var src = s ? s.getAttribute('src') : '';
    var i = src.indexOf('assets/js/level.js');
    return i > 0 ? src.slice(0, i) : '';
  })();
  var ROOT_URL = new URL(ROOT || './', global.location.href).href;

  /* a link's path from the site root: '../dsa/index.html' → 'dsa/index.html' */
  function rel(href) {
    try {
      var u = new URL(href, global.location.href);
      if (u.href.indexOf(ROOT_URL) !== 0) return null;
      return decodeURIComponent(u.pathname.slice(new URL(ROOT_URL).pathname.length));
    } catch (e) { return null; }
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ── goals ────────────────────────────────────────────────────────── */
  var goalsWaiting = null;
  function withGoals(fn) {
    if (global.TF_GOALS) { fn(global.TF_GOALS); return; }
    if (goalsWaiting) { goalsWaiting.push(fn); return; }
    goalsWaiting = [fn];
    var sc = document.createElement('script');
    sc.src = ROOT + 'assets/js/goals.js?v=' + GOALS_V;
    sc.onload = function () {
      var q = goalsWaiting; goalsWaiting = null;
      if (global.TF_GOALS) q.forEach(function (f) { f(global.TF_GOALS); });
    };
    sc.onerror = function () { goalsWaiting = null; };
    document.head.appendChild(sc);
  }

  /* 'role:backend' → {kind, id, name, icon, colour, href, d, t}, or null */
  function goalOf(g, key) {
    if (key === undefined) key = read(GOAL);
    if (!key || !g) return null;
    var parts = String(key).split(':');
    var list = parts[0] === 'role' ? g.roles : parts[0] === 'roadmap' ? g.roadmaps : null;
    if (!list) return null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === parts[1]) {
        var o = {}; for (var k in list[i]) o[k] = list[i][k];
        o.kind = parts[0]; o.key = key;
        return o;
      }
    }
    return null;
  }

  function weeks(days) {
    if (days < 14) return days + (days === 1 ? ' day' : ' days');
    if (days < 60) return 'about ' + Math.round(days / 7) + ' weeks';
    var m = Math.round(days / 30.4 * 2) / 2;
    return 'about ' + m + (m === 1 ? ' month' : ' months');
  }
  function pace(lessons, days) {
    var perWeek = lessons / (days / 7);
    if (perWeek >= 7) return 'about ' + Math.round(perWeek / 7 * 10) / 10 + ' lessons a day';
    return 'about ' + (Math.round(perWeek * 10) / 10) + ' lessons a week';
  }

  /* ── dates (local, by calendar day) ───────────────────────────────── */
  function today() { var d = new Date(); return ymd(d); }
  function ymd(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function parse(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function daysBetween(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return ymd(d); }

  /* ── the plan ─────────────────────────────────────────────────────── */
  /* The timeline belongs to one goal; picking another goal needs a new one. */
  function plan() {
    var p = readJSON(PLAN, null);
    if (!p || typeof p !== 'object' || p.goal !== read(GOAL) || !(p.days > 0) || !/^\d{4}-\d\d-\d\d$/.test(p.start || '')) return null;
    return p;
  }
  /* Each added goal has its own timeline too, kept in tf_plans by goal key. */
  function okPlan(p, key) {
    return p && typeof p === 'object' && p.goal === key && p.days > 0 && /^\d{4}-\d\d-\d\d$/.test(p.start || '') ? p : null;
  }
  function plans() { var m = readJSON(PLANS, {}); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; }
  function planFor(key) {
    if (!key || key === read(GOAL)) return plan();
    return extras().indexOf(key) >= 0 ? okPlan(plans()[key], key) : null;
  }
  function storePlan(p) {
    if (p.goal === read(GOAL)) { write(PLAN, JSON.stringify(p)); return; }
    var m = plans(); m[p.goal] = p; write(PLANS, JSON.stringify(m));
  }
  function dropPlan(key) { var m = plans(); if (m[key]) { delete m[key]; write(PLANS, JSON.stringify(m)); } }
  function savePlan(days, rec, key) {
    key = key || read(GOAL);
    var old = planFor(key);
    storePlan({
      goal: key, days: Math.round(days), rec: !!rec,
      start: old ? old.start : today()      // a new timeline for the same goal keeps the clock running
    });
  }
  function restartPlan(key) {
    var p = planFor(key);
    if (!p) return;
    p.start = today(); delete p.done;
    storePlan(p);
    if (!key || key === read(GOAL)) write(ACTIVE, JSON.stringify([today()]));
  }
  /* add a goal from Explore: it is tracked from today on its recommended timeline */
  function addGoal(key) {
    var list = extras();
    if (list.indexOf(key) >= 0 || key === read(GOAL)) return;
    list.push(key);
    write(EXTRA, JSON.stringify(list));
    var o = goalOf(global.TF_GOALS, key);
    if (o && !okPlan(plans()[key], key)) storePlan({ goal: key, days: o.d, rec: true, start: today() });
  }
  function removeGoal(key) {
    write(EXTRA, JSON.stringify(extras().filter(function (x) { return x !== key; })));
    dropPlan(key);
    if (read(TAB) === key) write(TAB, null);
  }
  /* make an added goal the main one: the two swap places, each keeping its timeline */
  function makeMain(key) {
    var old = read(GOAL), oldPlan = plan(), newPlan = okPlan(plans()[key], key);
    write(EXTRA, JSON.stringify(extras().filter(function (z) { return z !== key; }).concat(old && old !== key ? [old] : [])));
    dropPlan(key);
    write(GOAL, key);
    write(PLAN, newPlan ? JSON.stringify(newPlan) : null);
    if (oldPlan) storePlan(oldPlan);
    write(TAB, null);
    return !!newPlan;
  }

  /* ── weeks unlock one at a time ───────────────────────────────────── */
  /* A goal's lessons are checkpoints: by week (by day for two weeks or less)
     with a timeline, by module without. The next checkpoint's lessons open
     only once this one's lessons are done and its Q&A taken (plan.js keeps
     Q&A scores in tf_journey_scores, by goal and checkpoint id). */
  var SCORES = 'tf_journey_scores';
  var UNLOCK = 'tf_unlocked';    // {goal key: ['w2', …] or '*'} — weeks opened early by the student
  function groupsOf(goal, p) {
    var n = goal.t.length, out = [], cur = null, i;
    if (p) {
      var byDay = p.days <= 14;
      for (i = 0; i < n; i++) {
        var due = Math.ceil((i + 1) * p.days / n), gn = byDay ? due : Math.ceil(due / 7);
        if (!cur || cur.n !== gn) { cur = { id: (byDay ? 'd' : 'w') + gn, n: gn, label: (byDay ? 'Day ' : 'Week ') + gn, from: i, size: 0 }; out.push(cur); }
        cur.size++;
      }
    } else {
      var at = 0;
      (goal.m && goal.m.length ? goal.m : [['Lessons', n]]).forEach(function (m, mi) {
        out.push({ id: 'm' + (mi + 1), n: mi + 1, label: 'Module ' + (mi + 1), from: at, size: m[1] }); at += m[1];
      });
    }
    return out;
  }
  function unlocked(key) {
    var m = readJSON(UNLOCK, {}), v = m && typeof m === 'object' ? m[key] : null;
    return v === '*' ? '*' : Array.isArray(v) ? v : [];
  }
  /* open a week early (id), every week ('*'), or turn the locks back on (null) */
  function unlock(key, id) {
    var m = readJSON(UNLOCK, {});
    if (!m || typeof m !== 'object' || Array.isArray(m)) m = {};
    if (id === null) delete m[key];
    else if (id === '*') m[key] = '*';
    else {
      var l = unlocked(key); if (l === '*') return;
      [].concat(id).forEach(function (x) { if (l.indexOf(x) < 0) l.push(x); });
      m[key] = l;
    }
    write(UNLOCK, JSON.stringify(m));
  }
  /* how many of the goal's lessons are open, and the checkpoint to finish next */
  function gate(g, goal) {
    var p = planFor(goal.key), groups = groupsOf(goal, p), done = completed();
    var sc = (readJSON(SCORES, {}) || {})[goal.key] || {}, open = 0, un = unlocked(goal.key);
    var at = [];   // the week (checkpoint) of each lesson position
    groups.forEach(function (gr) { for (var i = gr.from; i < gr.from + gr.size; i++) at[i] = gr; });
    function result(r) {
      r.groups = groups; r.at = at;
      r.ok = at.map(function (gr, pos) { return r.all || pos < r.open || un.indexOf(gr.id) >= 0; });   // unlocked weeks open on their own
      return r;
    }
    if (un === '*') return result({ open: goal.t.length, wait: null, all: true });
    for (var k = 0; k < groups.length; k++) {
      var gr = groups[k], left = 0;
      open += gr.size;
      for (var i = gr.from; i < gr.from + gr.size; i++) if (done.indexOf(g.lessons[goal.t[i]][0]) < 0) left++;
      if (k < groups.length - 1 && (left || !sc[gr.id]) && un.indexOf(groups[k + 1].id) < 0)
        return result({ open: open, wait: gr, left: left, qa: !!sc[gr.id], next: groups[k + 1] });
    }
    return result({ open: goal.t.length, wait: null });
  }

  /* Everything the ring and the dashboard say about a goal's progress. Lesson i
     (of n) is due on day ceil((i + 1) · days / n), so the plan spreads them
     evenly over the timeline. */
  function stats(g, goal, p) {
    var done = completed(), lessons = goal.t.map(function (i) { return g.lessons[i]; });
    var n = lessons.length, have = 0, next = null, i;
    for (i = 0; i < n; i++) {
      if (done.indexOf(lessons[i][0]) >= 0) have++;
      else if (!next) next = lessons[i];
    }
    var s = { n: n, have: have, pct: n ? Math.round(have / n * 100) : 0, next: next, lessons: lessons, plan: p };
    if (!p) return s;
    s.days = p.days;
    s.day = Math.max(1, daysBetween(p.start, today()) + 1);
    s.end = addDays(p.start, p.days - 1);
    s.left = p.days - s.day;
    s.due = function (idx) { return Math.ceil((idx + 1) * p.days / n); };
    var expected = 0;
    for (i = 0; i < n; i++) if (s.due(i) < s.day) expected++;   // lessons whose day has passed
    s.diff = have - expected;
    var active = readJSON(ACTIVE, []);
    s.active = Array.isArray(active) ? active.filter(function (d) { return d >= p.start; }).length : 0;
    if (have === n && n) {
      if (!p.done) { p.done = today(); storePlan(p); }
      s.finished = daysBetween(p.start, p.done) + 1;
    }
    s.status = s.finished ? 'done' : s.left < 0 ? 'late' : s.diff < 0 ? 'behind' : s.diff > 0 ? 'ahead' : 'on';
    s.statusText = {
      done: 'Finished in ' + s.finished + (s.finished === 1 ? ' day' : ' days'),
      late: 'Past your deadline — keep going',
      behind: 'Behind by ' + (-s.diff) + (s.diff === -1 ? ' lesson' : ' lessons'),
      ahead: 'Ahead by ' + s.diff + (s.diff === 1 ? ' lesson' : ' lessons'),
      on: 'On track'
    }[s.status];
    return s;
  }

  /* a day counts as active if any page was opened on it while a plan runs */
  function markActive() {
    if (!personal() || !plan()) return;
    var a = readJSON(ACTIVE, []), t = today();
    if (!Array.isArray(a)) a = [];
    if (a.indexOf(t) < 0) { a.push(t); write(ACTIVE, JSON.stringify(a.slice(-800))); }
  }

  /* ── styles ───────────────────────────────────────────────────────── */
  function injectStyles() {
    if (document.getElementById('tfLevelStyles')) return;
    var css = [
      '.lvl-btn{position:relative}',
      '.lvl-btn[data-set="true"]::after{content:"";position:absolute;top:5px;right:5px;width:7px;height:7px;border-radius:50%;background:var(--lvl-c,var(--green));box-shadow:0 0 0 2px var(--bg,#030508)}',

      '.lvl-dialog{margin:auto;width:min(560px,calc(100vw - 32px));max-height:calc(100vh - 48px);padding:0;border:1px solid var(--border2,var(--border));border-radius:18px;background:var(--surface,#0b0f17);color:var(--text);box-shadow:0 30px 80px rgba(0,0,0,.55)}',
      '.lvl-dialog::backdrop{background:rgba(3,5,8,.62);backdrop-filter:blur(3px)}',
      '.lvl-dialog[open]{animation:lvlIn .22s cubic-bezier(.2,.8,.2,1)}',
      '@keyframes lvlIn{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}',
      '.lvl-in{padding:24px 24px 18px}',
      '.lvl-eyebrow{font:700 10px/1.4 var(--font-mono,monospace);letter-spacing:1.6px;text-transform:uppercase;color:var(--text3,var(--text2))}',
      '.lvl-title{margin:6px 0 4px;font-size:22px;line-height:1.25;color:var(--text)}',
      '.lvl-sub{margin:0 0 16px;font-size:13.5px;color:var(--text2)}',
      '.lvl-opts{display:grid;gap:8px;list-style:none;margin:0;padding:0}',
      '.lvl-opt{width:100%;display:flex;align-items:center;gap:12px;text-align:left;padding:11px 14px;border-radius:12px;cursor:pointer;border:1px solid var(--border);background:var(--card,transparent);color:var(--text);font:inherit;transition:border-color .18s,background-color .18s,transform .18s}',
      '.lvl-opt:hover{border-color:var(--c);background:color-mix(in srgb,var(--c) 8%,var(--card,transparent));transform:translateX(2px)}',
      '.lvl-opt:focus-visible{outline:2px solid var(--c);outline-offset:2px}',
      '.lvl-opt[aria-pressed="true"]{border-color:var(--c);background:color-mix(in srgb,var(--c) 12%,var(--card,transparent))}',
      '.lvl-ico{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:10px;font-size:18px;color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent)}',
      '.lvl-txt{display:flex;flex-direction:column;gap:2px;min-width:0}',
      '.lvl-name{font-weight:700;font-size:14.5px}',
      '.lvl-desc{font-size:12.5px;color:var(--text2)}',
      '.lvl-tick{margin-left:auto;font-size:18px;color:var(--c);opacity:0}',
      '.lvl-opt[aria-pressed="true"] .lvl-tick{opacity:1}',
      '.lvl-foot{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;margin-top:16px;padding-top:14px;border-top:1px solid var(--border)}',
      '.lvl-note{font-size:11.5px;color:var(--text3,var(--text2));display:flex;align-items:center;gap:6px}',
      '.lvl-link{background:none;border:0;padding:6px 8px;border-radius:8px;cursor:pointer;color:var(--text2);font:600 12.5px var(--font-body,inherit)}',
      '.lvl-link:hover{color:var(--text);background:var(--card,transparent)}',
      '.lvl-link:focus-visible{outline:2px solid var(--blue);outline-offset:2px}',

      '.lvl-strip{--c:var(--blue);margin:0 0 16px;padding:14px 16px;border-radius:14px;border:1px solid color-mix(in srgb,var(--c) 35%,var(--border));background:color-mix(in srgb,var(--c) 6%,var(--surface,transparent))}',
      '.lvl-strip-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-bottom:12px}',
      '.lvl-strip-title{display:flex;align-items:center;gap:8px;margin:0;font-size:14px;font-weight:700;color:var(--text)}',
      '.lvl-strip-title i{color:var(--c);font-size:17px}',
      '.lvl-strip-acts{display:flex;flex-wrap:wrap;gap:4px;margin-left:auto}',
      '.lvl-start{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:var(--c);color:var(--bg,#030508);font-weight:700;font-size:12.5px;text-decoration:none}',
      '.lvl-start:hover{filter:brightness(1.08)}',
      '.lvl-start:focus-visible{outline:2px solid var(--text);outline-offset:2px}',
      '.lvl-picks{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}',
      '.lvl-pick{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:11px;text-decoration:none;border:1px solid var(--border);background:var(--card,transparent);color:var(--text);transition:border-color .18s,transform .18s}',
      '.lvl-pick:hover{border-color:var(--c);transform:translateY(-2px)}',
      '.lvl-pick:focus-visible{outline:2px solid var(--c);outline-offset:2px}',
      '.lvl-pick i{flex:none;font-size:17px;color:var(--c)}',
      '.lvl-pick-t{display:flex;flex-direction:column;min-width:0}',
      '.lvl-pick-n{font-weight:600;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.lvl-pick-m{font-size:11px;color:var(--text3,var(--text2));font-family:var(--font-mono,monospace)}',
      '.lvl-off{margin:0 0 14px;font-size:12.5px;color:var(--text2);display:flex;flex-wrap:wrap;align-items:center;gap:6px}',

      '.lvl-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;font:700 9.5px/1.6 var(--font-mono,monospace);letter-spacing:1px;text-transform:uppercase;color:var(--lvl-c,var(--blue));border:1px solid color-mix(in srgb,var(--lvl-c,var(--blue)) 45%,transparent);background:color-mix(in srgb,var(--lvl-c,var(--blue)) 10%,transparent)}',
      '.lvl-badged{position:relative}',
      '.lvl-badged > .lvl-badge{position:absolute;top:12px;right:12px;z-index:2}',
      '.rd-body > .lvl-badge,.rl-titles > .lvl-badge{align-self:flex-start;margin-top:5px}',

      '.lvl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
      '.lvl-foot-acts{display:flex;flex-wrap:wrap;gap:2px}',
      '.lvl-goals{max-height:min(46vh,400px);overflow-y:auto;margin:0 -6px;padding:2px 6px}',
      '.lvl-group{margin:4px 0 8px;font:700 10px/1.4 var(--font-mono,monospace);letter-spacing:1.4px;text-transform:uppercase;color:var(--text3,var(--text2))}',
      '.lvl-group:empty{display:none}',
      '.lvl-opts-sm{grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px;margin-bottom:14px}',
      '.lvl-opt.lvl-sm{padding:8px 10px;gap:10px}',
      '.lvl-sm .lvl-ico{width:30px;height:30px;font-size:16px;border-radius:8px}',
      '.lvl-sm .lvl-name{font-size:13px}',
      '.lvl-sm .lvl-desc{font-size:11px;font-family:var(--font-mono,monospace)}',
      '.lvl-loading{color:var(--text2);font-size:13px}',

      '.lvl-ring-card{--c:var(--blue);display:flex;align-items:center;gap:16px;padding:14px 18px 14px 14px;border-radius:16px;border:1px solid color-mix(in srgb,var(--c) 35%,var(--border));background:color-mix(in srgb,var(--c) 7%,var(--surface,transparent));animation:lvlIn .3s ease both}',
      '.lvl-ring{position:relative;flex:none;width:92px;height:92px}',
      '.lvl-ring svg{width:100%;height:100%;transform:rotate(-90deg)}',
      '.lvl-ring circle{fill:none;stroke-width:11}',
      '.lvl-ring-track{stroke:color-mix(in srgb,var(--text3,#888) 28%,transparent)}',
      '.lvl-ring-arc{stroke:var(--c);stroke-linecap:round;transition:stroke-dashoffset .9s cubic-bezier(.2,.8,.2,1)}',
      '.lvl-ring-pct{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:800 22px/1 var(--font-mono,monospace);color:var(--text);letter-spacing:-.5px}',
      '.lvl-ring-pct small{font-size:12px;font-weight:700;margin:-7px 0 0 1px}',
      '.lvl-ring-txt{min-width:0;display:flex;flex-direction:column;gap:2px}',
      '.lvl-ring-name{margin:0;font-size:16.5px;line-height:1.25;color:var(--text)}',
      '.lvl-ring-meta{margin:0;font-size:12.5px;color:var(--text2)}',
      '.lvl-ring-meta strong{color:var(--text)}',
      '.lvl-ring-acts{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;margin-top:8px}',

      '@media (max-width: 560px){.lvl-ring-card{gap:12px;padding:12px}.lvl-ring{width:76px;height:76px}.lvl-ring-pct{font-size:18px}.lvl-opts-sm{grid-template-columns:1fr}.lvl-strip{padding:12px}.lvl-picks{grid-template-columns:1fr 1fr;gap:6px}.lvl-pick{padding:9px 10px;gap:8px}.lvl-pick-m{display:none}.lvl-pick-n{white-space:normal;font-size:12.5px;line-height:1.3}.lvl-strip-acts{margin-left:0}}',
      '@media (prefers-reduced-motion: reduce){.lvl-dialog[open],.lvl-ring-card{animation:none}.lvl-ring-arc{transition:none}.lvl-opt,.lvl-pick{transition:none}.lvl-opt:hover,.lvl-pick:hover{transform:none}}',

      '.lvl-opt-big{padding:14px 16px}',
      '.lvl-opt-big .lvl-ico{width:42px;height:42px;font-size:21px;border-radius:12px}',
      '.lvl-opt-big .lvl-name{font-size:15.5px}',
      '.lvl-days{--c:var(--blue);display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px 10px;margin-top:12px;padding:12px 14px;border-radius:12px;border:1px solid var(--border);background:var(--card,transparent)}',
      '.lvl-days[hidden]{display:none}',
      '.lvl-days label{font-weight:700;font-size:13px}',
      '.lvl-days input{width:100%;min-width:0;padding:8px 10px;border-radius:9px;border:1px solid var(--border2,var(--border));background:var(--bg,#030508);color:var(--text);font:600 15px var(--font-mono,monospace)}',
      '.lvl-days input:focus-visible{outline:2px solid var(--blue);outline-offset:1px}',
      '.lvl-days .lvl-start{border:0;cursor:pointer;font-family:inherit}',
      '.lvl-pace{grid-column:1/-1;margin:0;font-size:12.5px;color:var(--text2)}',
      '.lvl-pace.lvl-err{color:var(--red,#f87171)}',
      'html.light .lvl-pace.lvl-err{color:#b91c1c}',

      '.lvl-xbtn{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border-radius:999px;cursor:pointer;border:1px solid color-mix(in srgb,var(--blue) 45%,var(--border));background:color-mix(in srgb,var(--blue) 10%,transparent);color:var(--text);font:600 12.5px var(--font-body,inherit);white-space:nowrap}',
      '.lvl-xbtn i{font-size:16px;color:var(--blue)}',
      '.lvl-xbtn:hover{background:color-mix(in srgb,var(--blue) 18%,transparent)}',
      '.lvl-xbtn:focus-visible{outline:2px solid var(--blue);outline-offset:2px}',
      '.lvl-xrows{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:6px}',
      '.lvl-xrow{--c:var(--blue);display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:11px;border:1px solid var(--border);background:var(--card,transparent)}',
      '.lvl-xrow[data-in="true"]{border-color:color-mix(in srgb,var(--c) 55%,var(--border))}',
      '.lvl-xrow .lvl-ico{width:30px;height:30px;font-size:16px;border-radius:8px}',
      '.lvl-xrow .lvl-txt{flex:1}',
      '.lvl-xrow .lvl-name{font-size:13px}',
      '.lvl-xrow .lvl-desc{font-size:11px;font-family:var(--font-mono,monospace)}',
      '.lvl-xacts{display:flex;align-items:center;gap:4px;flex:none}',
      '.lvl-chip{display:inline-flex;align-items:center;gap:4px;padding:5px 10px;border-radius:999px;border:1px solid var(--border2,var(--border));background:transparent;color:var(--text);font:600 12px var(--font-body,inherit);cursor:pointer;text-decoration:none}',
      '.lvl-chip:hover{border-color:var(--c,var(--blue))}',
      '.lvl-chip-x:hover{border-color:var(--red,#f87171)}',
      '.lvl-crow{flex-wrap:wrap}',
      '.lvl-crow .lvl-txt{min-width:220px}',
      '.lvl-crow .lvl-xacts{flex-wrap:wrap}',
      '.lvl-cbar{display:block;height:5px;max-width:240px;margin-top:6px;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--text3,#888) 22%,transparent)}',
      '.lvl-cbar span{display:block;height:100%;background:var(--c)}',
      '.lvl-coursesbtn{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 8px 0 14px;margin-left:4px;border-radius:12px;cursor:pointer;white-space:nowrap;border:1px solid color-mix(in srgb,var(--green,#34d399) 55%,var(--border));background:linear-gradient(135deg,color-mix(in srgb,var(--green,#34d399) 22%,transparent),color-mix(in srgb,var(--blue) 16%,transparent));color:var(--text);font:700 14px var(--font-body,inherit);box-shadow:0 4px 18px color-mix(in srgb,var(--green,#34d399) 18%,transparent)}',
      '.lvl-coursesbtn i{font-size:21px;color:var(--green,#34d399)}',
      'html.light .lvl-coursesbtn i{color:#047857}',
      '.lvl-coursesbtn:hover{border-color:var(--green,#34d399);background:linear-gradient(135deg,color-mix(in srgb,var(--green,#34d399) 30%,transparent),color-mix(in srgb,var(--blue) 22%,transparent))}',
      '.lvl-coursesbtn:focus-visible{outline:2px solid var(--green,#34d399);outline-offset:2px}',
      '.lvl-count{display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border-radius:99px;font:800 11.5px var(--font-mono,monospace);background:var(--green,#34d399);color:#04110c}',
      '@media (max-width: 1240px){.lvl-mc-t{display:none}.lvl-coursesbtn{padding:0 8px 0 10px;gap:6px}}',
      '@media (max-width: 640px){body.lvl-strict .topbar-actions > a[href$="dashboard.html"]{display:none !important}}',
      '.lvl-bnav{display:none}',
      '.lvl-share{position:fixed;inset:0;margin:auto;height:fit-content;max-height:calc(100vh - 24px);overflow:auto;max-width:min(720px,calc(100vw - 24px));width:100%;padding:0;border:1px solid var(--border);border-radius:18px;background:var(--surface);color:var(--text)}',
      '.lvl-share::backdrop{background:rgba(2,6,23,.7)}',
      '.lvl-sh-in{padding:18px}',
      '.lvl-sh-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.lvl-sh-head h2{margin:0;font-size:18px}',
      '.lvl-sh-x{width:40px;height:40px;border-radius:10px;border:1px solid var(--border);background:none;color:var(--text);font-size:18px;cursor:pointer}',
      '.lvl-share img{display:block;width:100%;height:auto;border-radius:12px;border:1px solid var(--border)}',
      '.lvl-sh-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
      '.lvl-sh-b{flex:1 1 130px;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 14px;border-radius:11px;border:1px solid var(--border);background:var(--surface2,var(--surface));color:var(--text);font:700 14px var(--font-body,inherit);text-decoration:none;cursor:pointer}',
      '.lvl-sh-b.main{border-color:var(--blue);background:color-mix(in srgb,var(--blue) 16%,transparent)}',
      '.lvl-sh-b.wa i{color:#25d366}.lvl-sh-b.li i{color:#0a66c2}html.light .lvl-sh-b i{color:var(--text)!important}',
      '.lvl-sh-b:focus-visible,.lvl-sh-x:focus-visible{outline:2px solid var(--blue);outline-offset:2px}',
      '.lvl-sh-tip{margin:10px 0 0;font-size:13px;color:var(--text2)}',
      '.lvl-streak{display:inline-flex;align-items:center;gap:4px;height:34px;padding:0 10px;border-radius:999px;text-decoration:none;font:800 13px var(--font-mono,monospace);color:var(--text2);border:1px solid var(--border);background:var(--surface)}',
      '.lvl-streak i{font-size:18px}',
      '.lvl-streak[data-on="true"]{color:#fb923c;border-color:color-mix(in srgb,#fb923c 55%,var(--border));background:color-mix(in srgb,#fb923c 12%,var(--surface))}',
      'html.light .lvl-streak[data-on="true"]{color:#9a3412}',
      '.lvl-streak:focus-visible{outline:2px solid var(--blue);outline-offset:2px}',
      'body.lvl-explore .topbar-actions > a[href$="dashboard.html"]{display:none !important}',   /* exploring: no progress tracker */
      '.lvl-exbtn{text-decoration:none}',
      '.lvl-exbtn[aria-current="page"]{background:color-mix(in srgb,var(--blue) 24%,transparent)}',
      '@media (max-width: 1100px){.lvl-exbtn span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.lvl-exbtn{width:34px;padding:0;justify-content:center}}',
      '@media (max-width: 720px){.lvl-exbtn{display:none !important}}',   /* phones: the bottom bar has them */
      '@media (max-width: 720px){' +
        '.lvl-bnav{position:fixed;left:0;right:0;bottom:0;z-index:950;display:grid;grid-template-columns:repeat(5,1fr);gap:2px;padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px));background:color-mix(in srgb,var(--surface,#0b0f17) 90%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-top:1px solid var(--border);box-shadow:0 -8px 24px rgba(0,0,0,.18)}' +
        '.lvl-bn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:54px;padding:4px 0;border:0;border-radius:14px;background:none;color:var(--text2);text-decoration:none;font:600 11px/1.2 var(--font-body,inherit);cursor:pointer;-webkit-tap-highlight-color:transparent}' +
        '.lvl-bn-i{position:relative;display:grid;place-items:center;width:52px;height:30px;border-radius:999px;transition:background .18s}' +
        '.lvl-bn-i i{font-size:22px}' +
        '.lvl-bn-i b{position:absolute;top:-3px;right:6px;min-width:17px;height:17px;padding:0 4px;border-radius:99px;display:grid;place-items:center;font:800 10px/1 var(--font-mono,monospace);background:var(--green,#34d399);color:#04110c}' +
        '.lvl-bn[aria-current="page"]{color:var(--text)}' +
        '.lvl-bn[aria-current="page"] .lvl-bn-i{background:color-mix(in srgb,var(--blue) 22%,transparent);color:var(--blue)}' +
        '.lvl-bn:active .lvl-bn-i{background:color-mix(in srgb,var(--text3,#888) 18%,transparent)}' +
        '.lvl-bn:focus-visible{outline:2px solid var(--blue);outline-offset:-2px}' +
        'body.lvl-has-bnav{padding-bottom:calc(70px + env(safe-area-inset-bottom,0px))}' +
        'body.lvl-has-bnav .back-top{bottom:calc(82px + env(safe-area-inset-bottom,0px))}' +
        'body.lvl-has-bnav .lvl-banner{bottom:calc(78px + env(safe-area-inset-bottom,0px))}' +
        'body.lvl-has-bnav #lvlCoursesBtn,body.lvl-has-bnav .topbar-actions > a[href$="dashboard.html"]{display:none !important}' +   /* the bar has them */
      '}',
      '@media print{.lvl-bnav{display:none !important}}',
      '@media (prefers-reduced-motion: reduce){.lvl-bn-i{transition:none}}',   /* the journey shows progress; room for My courses */
      '@media (max-width: 640px){.lvl-coursesbtn{height:34px;padding:0 6px 0 8px;margin-left:0}.lvl-coursesbtn i{font-size:18px}.lvl-count{min-width:18px;height:18px;font-size:10px;padding:0 4px}}',
      '.lvl-chip:focus-visible{outline:2px solid var(--c,var(--blue));outline-offset:2px}',
      '.lvl-chip[aria-pressed="true"]{background:color-mix(in srgb,var(--c) 16%,transparent);border-color:var(--c)}',
      '.lvl-main-tag{font:700 10px/1.4 var(--font-mono,monospace);letter-spacing:1px;text-transform:uppercase;color:var(--text2);padding:0 6px}',
      '[data-lvl-plain]{color:inherit !important;text-decoration:none !important;pointer-events:none;cursor:text;background:none !important;border:0 !important}',
      'body.lvl-blocked > *:not(header):not(.lvl-block):not(script):not(style):not(dialog):not(.lvl-keep){display:none !important}',
      '.lvl-block{--c:var(--blue);max-width:560px;margin:calc(var(--topbar-h,58px) + 12vh) auto 80px;padding:32px 28px;text-align:center;border-radius:20px;border:1px solid color-mix(in srgb,var(--c) 35%,var(--border));background:color-mix(in srgb,var(--c) 6%,var(--surface,#0b0f17))}',
      '.lvl-block-ico{display:inline-grid;place-items:center;width:56px;height:56px;border-radius:16px;font-size:28px;color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent)}',
      '.lvl-block h1{margin:16px 0 8px;font-size:22px;line-height:1.3;color:var(--text)}',
      '.lvl-block p{margin:0 0 20px;color:var(--text2);font-size:14px;line-height:1.6}',
      '.lvl-block-acts{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}',
      '.lvl-block-bar{height:8px;max-width:320px;margin:0 auto;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--text3,#888) 24%,transparent)}',
      '.lvl-block-bar span{display:block;height:100%;background:var(--c)}',
      '.lvl-block p.lvl-block-n{margin:8px 0 20px;font-size:12.5px}',
      '.lvl-block .lvl-start{padding:9px 16px;font-size:13.5px}',
      '.lvl-x-short{display:none}',
      '.ch{max-width:1040px;margin:0 auto}',
      '.ch-eb{margin:0;font:700 11px/1.4 var(--font-mono,monospace);letter-spacing:1.6px;text-transform:uppercase;color:var(--text2)}',
      '.ch-title{margin:8px 0 10px;font-size:clamp(28px,4.5vw,44px);line-height:1.1;letter-spacing:-.6px;color:var(--text);outline:none}',
      '.ch-sub{margin:0 0 28px;max-width:640px;color:var(--text2);font-size:15px;line-height:1.6}',
      '.ch-h{margin:26px 0 12px;font-size:16px;color:var(--text)}',
      '.ch-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}',
      '.ch-card{--c:var(--blue);width:100%;display:flex;align-items:center;gap:12px;padding:14px;border-radius:14px;cursor:pointer;text-align:left;border:1px solid var(--border);background:var(--card,rgba(255,255,255,.02));color:var(--text);font:inherit;transition:border-color .15s,transform .15s}',
      '.ch-card:hover{border-color:var(--c);transform:translateY(-1px)}',
      '.ch-card:focus-visible{outline:2px solid var(--c);outline-offset:2px}',
      '.ch-ico{flex:none;width:40px;height:40px;display:grid;place-items:center;border-radius:11px;font-size:21px;color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent)}',
      '.ch-txt{flex:1;min-width:0}',
      '.ch-name{display:block;font-weight:700;font-size:14.5px}',
      '.ch-meta{display:block;margin-top:3px;font:12px var(--font-mono,monospace);color:var(--text2)}',
      '.ch-fit{font:700 9.5px var(--font-mono,monospace);letter-spacing:.6px;text-transform:uppercase;padding:2px 6px;border-radius:99px;border:1px solid var(--border2,var(--border));color:var(--text2);vertical-align:middle}',
      '.ch-go{color:var(--text2)}',
      '.ch-alt{margin:28px 0 0;color:var(--text2);font-size:14px}',
      '@media (prefers-reduced-motion: reduce){.ch-card{transition:none}.ch-card:hover{transform:none}}',
      '.tb-link.lvl-navgoal{display:inline-flex;align-items:center;gap:6px}',
      '.tb-link.lvl-navgoal i{color:var(--c);font-size:16px}',
      '.tb-link.lvl-navgoal{max-width:190px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '@media (max-width: 1240px) and (min-width: 769px){.tb-link.lvl-navextra{font-size:0;gap:0;padding-left:8px;padding-right:8px}.tb-link.lvl-navextra i{font-size:17px}}',
      '@media (max-width: 1240px){.lvl-x-long{display:none}.lvl-x-short{display:inline}}',

      '.lvl-bar{--c:var(--blue);display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:0 0 16px;padding:10px 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--c) 35%,var(--border));background:color-mix(in srgb,var(--c) 6%,var(--surface,transparent));font-size:13px;color:var(--text2)}',
      '.lvl-bar > i{color:var(--c);font-size:17px}',
      '.lvl-bar strong{color:var(--text)}',
      '.lvl-bar-acts{display:flex;flex-wrap:wrap;gap:4px;margin-left:auto}',
      '.lvl-banner{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:900;width:min(680px,calc(100vw - 24px));margin:0;background:var(--surface,#0b0f17);box-shadow:0 14px 40px rgba(0,0,0,.4)}',

      '.lvl-ring-status{display:inline-flex;align-items:center;gap:5px;margin-top:4px;font:700 10.5px/1.5 var(--font-mono,monospace);letter-spacing:.4px;color:var(--text2)}',
      '.lvl-ring-status::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--st,var(--blue))}',
      '.lvl-ring-status[data-st="on"],.lvl-ring-status[data-st="ahead"],.lvl-ring-status[data-st="done"]{--st:var(--green)}',
      '.lvl-ring-status[data-st="behind"],.lvl-ring-status[data-st="late"]{--st:var(--amber)}',
      '@media (max-width: 640px){.lvl-banner{bottom:10px;padding:8px 10px;gap:2px 8px;font-size:12.5px}.lvl-banner > i{display:none}.lvl-banner .lvl-bar-acts{margin-left:-8px}.lvl-xbtn span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.lvl-xbtn{width:34px;padding:0;justify-content:center}.lvl-days{grid-template-columns:1fr auto}.lvl-days label{grid-column:1/-1}.lvl-xrow{flex-wrap:wrap}.lvl-xacts{margin-left:40px}}',
      '[data-lvl-hidden]{display:none !important}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = 'tfLevelStyles';
    st.textContent = css;
    document.head.appendChild(st);
  }

  /* ── the picker ───────────────────────────────────────────────────── */
  /* One dialog. "start" offers personalise or explore-as-is; personalising
     then goes level → roadmap or career → which one → timeline → focus, and
     ends on the plan. Each step saves as it goes, so closing halfway keeps
     what was chosen. */
  var dialog = null;
  var step = 'start';
  var kind = null;     // 'roadmap' | 'role', while choosing which one
  var STEPS = ['level', 'kind', 'goal', 'time'];

  var KINDS = [
    { id: 'roadmap', name: 'Follow a roadmap', icon: 'ti-route', colour: 'var(--blue)',
      blurb: 'Learn one subject end to end — Python, DSA, System Design …' },
    { id: 'role', name: 'Aim for a career', icon: 'ti-briefcase', colour: 'var(--green)',
      blurb: 'Everything one job needs, in order — Backend, Data Analyst, DevOps …' }
  ];

  function option(o, attr, pressed, cls) {
    return '<li><button type="button" class="lvl-opt' + (cls ? ' ' + cls : '') + '" ' + attr + ' style="--c:' + o.colour + '" aria-pressed="' + !!pressed + '">' +
      '<span class="lvl-ico" aria-hidden="true"><i class="ti ' + o.icon + '"></i></span>' +
      '<span class="lvl-txt"><span class="lvl-name">' + esc(o.name) + '</span>' +
        (o.blurb ? '<span class="lvl-desc">' + esc(o.blurb) + '</span>' : '') + '</span>' +
      '<i class="ti ti-circle-check-filled lvl-tick" aria-hidden="true"></i>' +
    '</button></li>';
  }
  function linkBtn(act, label, icon) {
    return '<button type="button" class="lvl-link" data-act="' + act + '">' +
      (icon ? '<i class="ti ' + icon + '" aria-hidden="true"></i> ' : '') + label + '</button>';
  }

  function buildDialog() {
    dialog = document.createElement('dialog');
    dialog.className = 'lvl-dialog';
    dialog.setAttribute('aria-labelledby', 'lvlTitle');
    dialog.setAttribute('aria-describedby', 'lvlSub');
    dialog.innerHTML =
      '<div class="lvl-in">' +
        '<p class="lvl-eyebrow" id="lvlStep"></p>' +
        '<h2 class="lvl-title" id="lvlTitle"></h2>' +
        '<p class="lvl-sub" id="lvlSub"></p>' +
        '<div class="lvl-body"></div>' +
        '<p class="lvl-sr" aria-live="polite"></p>' +
        '<div class="lvl-foot">' +
          '<span class="lvl-note"><i class="ti ti-lock" aria-hidden="true"></i>Saved on this device only — no account, works offline.</span>' +
          '<span class="lvl-foot-acts"></span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dialog);

    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) { dialog.close('skip'); return; }   // click on the backdrop
      var opt = e.target.closest && e.target.closest('.lvl-opt');
      if (opt) {
        var d = opt.dataset;
        if (d.mode === 'explore') { write(MODE, 'explore'); apply(); dialog.close('explore'); }
        else if (d.mode === 'personal') { write(MODE, 'personal'); apply(); show('level'); }
        else if (d.level) { choose(d.level); show('kind'); }
        else if (d.kind) { kind = d.kind; show('goal'); }
        else if (d.goal) { write(GOAL, d.goal); apply(); show('time'); }
        else if (d.time === 'rec') { withGoals(function (g) { var o = goalOf(g, timeKey()); if (o) { savePlan(o.d, true, o.key); finish(); } }); }
        else if (d.time === 'own') { ownDays(); }
        return;
      }
      var act = e.target.closest && e.target.closest('[data-act]');
      if (!act) return;
      var a = act.dataset.act;
      if (a === 'back') show(step === 'level' ? 'start' : STEPS[STEPS.indexOf(step) - 1]);
      else if (a === 'clear-goal') { write(GOAL, null); write(PLAN, null); apply(); show('kind'); }
      else dialog.close('skip');
    });
    dialog.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = dialog.querySelector('#lvlDays'), n = parseInt(input && input.value, 10);
      if (!(n >= 1 && n <= 730)) { paceLine(true); input.focus(); return; }
      savePlan(n, false, timeKey()); finish();
    });
    dialog.addEventListener('input', function (e) { if (e.target.id === 'lvlDays') paceLine(false); });
    dialog.addEventListener('close', function () {
      write(ASKED, '1');
      target = null;
      var btn = document.getElementById(dialog.dataset.returnFocus || '');
      if (btn) btn.focus();
    });
  }

  /* draw one step and put focus on its first (or current) choice */
  function show(s) {
    step = s;
    if (s === 'goal' || s === 'time') { withGoals(function (g) { draw(s, g); }); return; }
    draw(s, global.TF_GOALS || null);
  }

  function draw(s, g) {
    if (!dialog || step !== s) return;
    var l = current(), goalKey = read(GOAL) || '', goal = goalOf(g, s === 'time' ? timeKey() : goalKey), p = s === 'time' ? planFor(timeKey()) : plan();
    var n = STEPS.indexOf(s) + 1;
    var back = linkBtn('back', 'Back', 'ti-arrow-left'), skip = linkBtn('skip', 'Skip for now');
    var title, sub, body, acts, eyebrow = n ? 'Step ' + n + ' of ' + STEPS.length : 'Welcome to TechForge';

    if (s === 'start') {
      title = 'How do you want to learn?';
      sub = 'Make a plan that fits you, or use the site exactly as it is. You can switch any time from the 🎓 button.';
      body = '<ul class="lvl-opts">' +
        option({ name: 'Personalize your roadmap', icon: 'ti-sparkles', colour: 'var(--blue)',
          blurb: 'Pick your level, a career or roadmap and a timeline — we plan it day by day and track it.' },
          'data-mode="personal"', mode() === 'personal', 'lvl-opt-big') +
        option({ name: 'Explore as it is', icon: 'ti-world', colour: 'var(--purple)',
          blurb: 'Every course, career and roadmap, free to browse. Nothing changes.' },
          'data-mode="explore"', mode() === 'explore', 'lvl-opt-big') + '</ul>';
      acts = linkBtn('skip', 'Not now');
    } else if (s === 'level') {
      title = 'Where are you right now?';
      sub = 'We will put what fits you first.';
      body = '<ul class="lvl-opts">' + LEVELS.map(function (x) {
        return option(x, 'data-level="' + x.id + '"', l && l.id === x.id);
      }).join('') + '</ul>';
      acts = back + skip;
    } else if (s === 'kind') {
      title = 'What do you want to do first?';
      sub = (l ? l.name + ' — got it. ' : '') + 'Learn one subject, or work towards a job?';
      body = '<ul class="lvl-opts">' + KINDS.map(function (k) {
        return option(k, 'data-kind="' + k.id + '"', goalKey.indexOf(k.id + ':') === 0);
      }).join('') + '</ul>';
      acts = back + skip;
    } else if (s === 'goal') {
      var isRole = kind === 'role';
      title = isRole ? 'Which career?' : 'Which roadmap?';
      sub = 'Each shows its lessons and the recommended time to finish.';
      body = '<div class="lvl-goals">' + goalList(g, isRole ? 'role' : 'roadmap', l, goalKey) + '</div>';
      acts = back + (goalKey ? linkBtn('clear-goal', 'Clear my goal') : '') + skip;
    } else {
      if (!goal) { show('kind'); return; }
      var word = goal.kind === 'role' ? 'career goal' : 'roadmap';
      title = 'Your chosen ' + word + ' is within reach!';
      sub = 'How many days would you like to dedicate to ' + goal.name + '? We’ll create a personalized roadmap to help you reach your goal within your desired timeline.';
      body = '<ul class="lvl-opts">' +
        option({ name: 'Recommended timeline', icon: 'ti-calendar-star', colour: 'var(--green)',
          blurb: goal.d + ' days (' + weeks(goal.d) + ') for ' + goal.t.length + ' lessons — ' + pace(goal.t.length, goal.d) + '.' },
          'data-time="rec"', p && p.rec, 'lvl-opt-big') +
        option({ name: 'Set my own timeline', icon: 'ti-calendar-cog', colour: 'var(--amber)',
          blurb: 'Choose the number of days yourself.' },
          'data-time="own"', p && !p.rec, 'lvl-opt-big') + '</ul>' +
        '<form class="lvl-days" hidden novalidate>' +
          '<label for="lvlDays">Days</label>' +
          '<input id="lvlDays" type="number" inputmode="numeric" min="1" max="730" step="1" value="' + (p && !p.rec ? p.days : goal.d) + '" aria-describedby="lvlPace"/>' +
          '<button type="submit" class="lvl-start">Use this <i class="ti ti-arrow-right" aria-hidden="true"></i></button>' +
          '<p class="lvl-pace" id="lvlPace" aria-live="polite"></p>' +
        '</form>';
      acts = (target ? '' : back) + skip;
    }

    dialog.querySelector('#lvlStep').textContent = eyebrow;
    dialog.querySelector('#lvlTitle').textContent = title;
    dialog.querySelector('#lvlSub').textContent = sub;
    dialog.querySelector('.lvl-body').innerHTML = body;
    dialog.querySelector('.lvl-foot-acts').innerHTML = acts;
    dialog.querySelector('.lvl-sr').textContent = eyebrow + '. ' + title;
    if (s === 'time' && p && !p.rec) ownDays(true);
    else focusFirst();
  }

  /* the career or roadmap list: this level's suggestions first, then the rest */
  function goalList(g, k, l, goalKey) {
    var list = k === 'role' ? g.roles : g.roadmaps;
    var want = !l ? [] : k === 'role' ? l.roles
      : l.roadmaps.filter(function (r) { return r.indexOf('paths/') !== 0; }).map(function (r) { return r.replace('.html', ''); });
    var first = [], rest = [];
    list.forEach(function (x) { (want.indexOf(x.id) >= 0 ? first : rest).push(x); });
    first.sort(function (a, b) { return want.indexOf(a.id) - want.indexOf(b.id); });
    function group(label, items) {
      if (!items.length) return '';
      return '<p class="lvl-group">' + esc(label) + '</p><ul class="lvl-opts lvl-opts-sm">' + items.map(function (x) {
        var key = k + ':' + x.id;
        return option({ name: x.name, icon: x.icon, colour: x.colour, blurb: x.t.length + ' lessons · ' + x.d + ' days (' + weeks(x.d).replace('about ', '~') + ')' },
          'data-goal="' + key + '"', goalKey === key, 'lvl-sm');
      }).join('') + '</ul>';
    }
    var isRole = k === 'role';
    return group(l ? 'Suggested for ' + l.name : '', first) +
      group(first.length ? (isRole ? 'All other careers' : 'All other roadmaps') : (isRole ? 'All careers' : 'All roadmaps'), rest);
  }

  /* "Set my own timeline": show the days field */
  function ownDays(keepFocus) {
    var f = dialog.querySelector('.lvl-days');
    if (!f) return;
    f.hidden = false;
    var own = dialog.querySelector('[data-time="own"]'), rec = dialog.querySelector('[data-time="rec"]');
    if (own) own.setAttribute('aria-pressed', 'true');
    if (rec) rec.setAttribute('aria-pressed', 'false');
    paceLine(false);
    var input = f.querySelector('input');
    if (input) { input.focus(); if (!keepFocus) input.select(); }
  }
  function paceLine(showError) {
    var input = dialog.querySelector('#lvlDays'), out = dialog.querySelector('#lvlPace');
    if (!input || !out) return;
    var n = parseInt(input.value, 10), goal = goalOf(global.TF_GOALS);
    var ok = n >= 1 && n <= 730;
    out.classList.toggle('lvl-err', !ok && showError);
    input.setAttribute('aria-invalid', String(!ok && showError));
    if (!ok) { out.textContent = showError ? 'Enter a number of days from 1 to 730.' : 'Between 1 and 730 days.'; return; }
    var t = n + (n === 1 ? ' day' : ' days') + ' — ' + weeks(n) + ', ' + (goal ? pace(goal.t.length, n) : '') + '.';
    if (goal && n < goal.d / 2) t += ' That is a fast pace — the recommended time is ' + goal.d + ' days.';
    out.textContent = t;
  }

  function focusFirst() {
    var f = dialog.querySelector('.lvl-opt[aria-pressed="true"]') || dialog.querySelector('.lvl-opt');
    if (f) f.focus();
  }

  /* last step: the journey starts — on the home page, which is now about it */
  function finish() {
    var added = target;
    apply();
    dialog.close('done');
    if (added) return;      // an added goal's timeline: its journey is already on screen
    var here = pagePath(global.location.href);
    if (here === 'index.html') { var j = document.getElementById('journey'); if (j) j.scrollIntoView(); return; }
    global.location.href = ROOT + 'index.html#journey';
  }

  /* the goal the timeline step is for: the main goal, or an added one */
  var target = null;
  function timeKey() { return target || read(GOAL); }

  function open(returnTo, at, key) {
    if (!dialog) buildDialog();
    if (typeof dialog.showModal !== 'function') return;   // very old browsers: the site works without it
    target = at === 'time' && key && key !== read(GOAL) && extras().indexOf(key) >= 0 ? key : null;
    dialog.dataset.returnFocus = returnTo || '';
    if (at === 'goal') kind = ((read(GOAL) || '').split(':')[0]) || 'role';
    if (!dialog.open) dialog.showModal();
    show(at || 'start');
  }

  function choose(id) {
    write(KEY, id);
    write(FOCUS, null);       // picking a level turns the picks back on
    apply();
  }

  /* ── My courses: every career and roadmap on the journey ──────────── */
  /* Each with its progress and timeline, and Open, Edit timeline, Make main
     and Remove. Removing the main goal makes the next one main; removing the
     last one ends the journey (the site is whole again until a new goal). */
  var cdialog = null;

  function openCourses(returnTo) {
    if (!cdialog) {
      cdialog = document.createElement('dialog');
      cdialog.className = 'lvl-dialog';
      cdialog.setAttribute('aria-labelledby', 'lvlCTitle');
      cdialog.innerHTML = '<div class="lvl-in"></div>';
      document.body.appendChild(cdialog);
      cdialog.addEventListener('click', function (e) {
        if (e.target === cdialog) { cdialog.close(); return; }
        var b = e.target.closest && e.target.closest('[data-c]');
        if (!b) return;
        var c = b.dataset.c, k = b.dataset.key, isMain = k === read(GOAL);
        if (c === 'close') cdialog.close();
        else if (c === 'open') { write(TAB, k); cdialog.close(); if (pagePath(global.location.href) !== 'index.html') { global.location.href = ROOT + 'index.html#journey'; return; } apply(); }
        else if (c === 'edit') { cdialog.close(); open(null, 'time', isMain ? null : k); }
        else if (c === 'main') { var had = makeMain(k); cdialog.close(); if (had) apply(); else open(null, 'time'); }
        else if (c === 'add') { cdialog.close(); openExplore(null); }
        else if (c === 'remove') {
          var o = goalOf(global.TF_GOALS, k);
          if (!global.confirm('Remove ' + (o ? o.name : 'this') + ' from your courses? Its timeline is dropped; lessons you ticked stay ticked.')) return;
          removeCourse(k);
          apply();
          if (!read(GOAL)) {      // none left: the picker
            cdialog.close();
            if (pagePath(global.location.href) !== 'index.html') { global.location.href = ROOT + 'index.html#chooser'; return; }
            var ch = document.getElementById('chTitle'); if (ch) { ch.scrollIntoView(); ch.focus(); }
            return;
          }
          drawCourses();
        }
      });
      cdialog.addEventListener('close', function () {
        var btn = document.getElementById(cdialog.dataset.returnFocus || '');
        if (btn) btn.focus();
      });
    }
    if (typeof cdialog.showModal !== 'function') return;
    cdialog.dataset.returnFocus = returnTo || '';
    withGoals(function () {
      if (!cdialog.open) cdialog.showModal();
      drawCourses();
    });
  }

  function removeCourse(k) {
    if (k !== read(GOAL)) { removeGoal(k); return; }
    var next = extras()[0];
    if (next) { makeMain(next); removeGoal(k); return; }
    write(GOAL, null); write(PLAN, null); write(TAB, null);   // the last one: no goal now
  }

  function drawCourses() {
    var g = global.TF_GOALS, keys = [read(GOAL)].concat(extras());
    var list = keys.map(function (k) { return goalOf(g, k); }).filter(Boolean);
    var rows = list.map(function (o, i) {
      var p = planFor(o.key), st = stats(g, o, p);
      var when = p ? 'Day ' + Math.min(st.day, st.days) + ' of ' + st.days + ' · ' + st.statusText : 'No timeline yet';
      return '<li class="lvl-xrow lvl-crow" style="--c:' + o.colour + '" data-in="true">' +
        '<span class="lvl-ico" aria-hidden="true"><i class="ti ' + o.icon + '"></i></span>' +
        '<span class="lvl-txt"><span class="lvl-name">' + esc(o.name) + (i ? '' : ' <span class="lvl-main-tag">Main</span>') + '</span>' +
          '<span class="lvl-desc">' + (o.kind === 'role' ? 'Career' : 'Roadmap') + ' · ' + st.have + ' / ' + st.n + ' lessons (' + st.pct + '%) · ' + esc(when) + '</span>' +
          '<span class="lvl-cbar" aria-hidden="true"><span style="width:' + st.pct + '%"></span></span></span>' +
        '<span class="lvl-xacts">' +
          '<button type="button" class="lvl-chip" data-c="open" data-key="' + o.key + '" aria-label="Open the ' + esc(o.name) + ' journey"><i class="ti ti-arrow-right" aria-hidden="true"></i>Open</button>' +
          '<button type="button" class="lvl-chip" data-c="edit" data-key="' + o.key + '" aria-label="Edit the ' + esc(o.name) + ' timeline"><i class="ti ti-pencil" aria-hidden="true"></i>Edit</button>' +
          (i ? '<button type="button" class="lvl-chip" data-c="main" data-key="' + o.key + '" aria-label="Make ' + esc(o.name) + ' my main goal"><i class="ti ti-star" aria-hidden="true"></i>Make main</button>' : '') +
          '<button type="button" class="lvl-chip lvl-chip-x" data-c="remove" data-key="' + o.key + '" aria-label="Remove ' + esc(o.name) + '"><i class="ti ti-trash" aria-hidden="true"></i>Remove</button>' +
        '</span></li>';
    }).join('');
    cdialog.querySelector('.lvl-in').innerHTML =
      '<p class="lvl-eyebrow">Your courses</p>' +
      '<h2 class="lvl-title" id="lvlCTitle">My courses &amp; roadmaps</h2>' +
      '<p class="lvl-sub">Everything you are learning. <strong>Edit</strong> changes a timeline, <strong>Make main</strong> puts it first, <strong>Remove</strong> takes it off your journey.</p>' +
      '<ul class="lvl-xrows">' + rows + '</ul>' +
      '<div class="lvl-foot"><span class="lvl-note"><i class="ti ti-lock" aria-hidden="true"></i>Saved on this device only.</span>' +
        '<span class="lvl-foot-acts"><button type="button" class="lvl-link" data-c="add"><i class="ti ti-plus" aria-hidden="true"></i> Add a course or roadmap</button>' +
        '<button type="button" class="lvl-link" data-c="close">Close</button></span></div>';
    var f = cdialog.querySelector('.lvl-crow .lvl-chip');
    if (f) f.focus();
  }

  /* ── Explore: every other career and roadmap ───────────────────────── */
  var xdialog = null;

  function openExplore(returnTo) {
    if (!xdialog) {
      xdialog = document.createElement('dialog');
      xdialog.className = 'lvl-dialog';
      xdialog.setAttribute('aria-labelledby', 'lvlXTitle');
      xdialog.innerHTML = '<div class="lvl-in"></div>';
      document.body.appendChild(xdialog);
      xdialog.addEventListener('click', function (e) {
        if (e.target === xdialog) { xdialog.close(); return; }
        var b = e.target.closest && e.target.closest('[data-x]');
        if (!b) return;
        var x = b.dataset.x;
        if (x === 'close') { xdialog.close(); return; }
        if (x === 'peek') {
          var pk = []; try { pk = JSON.parse(sessionStorage.getItem(PEEK) || '[]'); } catch (e2) {}
          if (!Array.isArray(pk)) pk = [];
          pk.push(b.dataset.page); try { sessionStorage.setItem(PEEK, JSON.stringify(pk.slice(-50))); } catch (e3) {}
          return;   // the link itself goes there
        }
        if (x === 'switch') {
          var had = makeMain(b.dataset.key);
          xdialog.close();
          if (had) apply(); else open(null, 'time');     // a new main goal needs its own timeline
          return;
        }
        if (x === 'add') {
          var k = b.dataset.key;
          if (extras().indexOf(k) >= 0) removeGoal(k); else { addGoal(k); write(TAB, k); }
          apply();
          drawExplore('[data-x="add"][data-key="' + k + '"]');
        }
      });
      xdialog.addEventListener('close', function () {
        var btn = document.getElementById(xdialog.dataset.returnFocus || '');
        if (btn) btn.focus();
      });
    }
    if (typeof xdialog.showModal !== 'function') return;
    xdialog.dataset.returnFocus = returnTo || '';
    withGoals(function () {
      if (!xdialog.open) xdialog.showModal();
      drawExplore();
    });
  }

  function drawExplore(refocus) {
    var g = global.TF_GOALS, main = goalOf(g), ex = extras();
    function rows(list, k) {
      return '<ul class="lvl-xrows">' + list.map(function (x) {
        var key = k + ':' + x.id, isMain = main && main.key === key, added = ex.indexOf(key) >= 0;
        return '<li class="lvl-xrow" style="--c:' + x.colour + '" data-in="' + (isMain || added) + '">' +
          '<span class="lvl-ico" aria-hidden="true"><i class="ti ' + x.icon + '"></i></span>' +
          '<span class="lvl-txt"><span class="lvl-name">' + esc(x.name) + '</span>' +
            '<span class="lvl-desc">' + x.t.length + ' lessons · recommended ' + x.d + ' days</span></span>' +
          '<span class="lvl-xacts">' +
            '<a class="lvl-chip" href="' + esc(ROOT + x.href) + '" data-x="peek" data-page="' + esc(x.href) + '" aria-label="Open ' + esc(x.name) + '">Open</a>' +
            (isMain ? '<span class="lvl-main-tag">Your goal</span>'
              : '<button type="button" class="lvl-chip" data-x="switch" data-key="' + key + '" aria-label="Switch my main goal to ' + esc(x.name) + '">Switch</button>' +
                '<button type="button" class="lvl-chip" data-x="add" data-key="' + key + '" aria-pressed="' + added + '" aria-label="' +
                  (added ? 'Remove ' : 'Add ') + esc(x.name) + (added ? ' from' : ' to') + ' my journey">' +
                  '<i class="ti ' + (added ? 'ti-check' : 'ti-plus') + '" aria-hidden="true"></i>' + (added ? 'Added' : 'Add') + '</button>') +
          '</span></li>';
      }).join('') + '</ul>';
    }
    xdialog.querySelector('.lvl-in').innerHTML =
      '<p class="lvl-eyebrow">Explore</p>' +
      '<h2 class="lvl-title" id="lvlXTitle">Explore Other Careers / Roadmaps</h2>' +
      '<p class="lvl-sub">' + (main ? esc(main.name) + ' stays your main journey. ' : '') +
        '<strong>Open</strong> one to look around, <strong>Add</strong> it to follow it alongside, or <strong>Switch</strong> to make it your main goal.</p>' +
      '<div class="lvl-goals">' +
        '<p class="lvl-group">Careers</p>' + rows(g.roles, 'role') +
        '<p class="lvl-group">Roadmaps</p>' + rows(g.roadmaps, 'roadmap') +
      '</div>' +
      '<div class="lvl-foot"><span class="lvl-note"><i class="ti ti-lock" aria-hidden="true"></i>Saved on this device only.</span>' +
        '<span class="lvl-foot-acts"><a class="lvl-link" href="' + esc(ROOT + 'index.html#journey') + '">My journey</a>' +
        '<button type="button" class="lvl-link" data-x="close">Close</button></span></div>';
    var f = (refocus && xdialog.querySelector(refocus)) || xdialog.querySelector('.lvl-xrow .lvl-chip');
    if (f) f.focus();
  }

  /* ── the navbar buttons ───────────────────────────────────────────── */
  /* ── bottom navigation (phones) ─────────────────────────────────────
     Five big icons at the bottom of the screen, the same on every page.
     On a journey: Journey · Roadmap · Play · Courses · Progress; otherwise
     Home · Roadmaps · Play · Search · Progress. Desktop keeps the top bar. */
  function bottomNav(g) {
    var old = document.getElementById('lvlBnav');
    if (old) old.remove();
    if (!document.querySelector('.topbar')) { document.body.classList.remove('lvl-has-bnav'); return; }
    var here = pagePath(global.location.href) || 'index.html';
    var goal = g && personal() ? goalOf(g) : null;
    var n = goal ? [read(GOAL)].concat(extras()).filter(function (k) { return goalOf(g, k); }).length : 0;
    function link(href, icon, label, on) {
      return '<a class="lvl-bn" data-lvl href="' + esc(ROOT + href) + '"' + (on ? ' aria-current="page"' : '') + '>' +
        '<span class="lvl-bn-i" aria-hidden="true"><i class="ti ' + icon + '"></i></span><span>' + esc(label) + '</span></a>';
    }
    function btn(id, icon, label, extra, badge) {
      return '<button type="button" class="lvl-bn" data-lvl id="' + id + '"' + extra + '>' +
        '<span class="lvl-bn-i" aria-hidden="true"><i class="ti ' + icon + '"></i>' + (badge ? '<b>' + badge + '</b>' : '') + '</span><span>' + esc(label) + '</span></button>';
    }
    var items = goal
      ? link('index.html', 'ti-home', 'Journey', here === 'index.html') +
        link(goal.href, 'ti-route', 'Roadmap', here === goal.href) +
        link('world.html', 'ti-rocket', 'Play', here === 'code-combat.html' || here === 'world.html') +
        btn('lvlBnCourses', 'ti-books', 'Courses', ' aria-haspopup="dialog" aria-label="My courses (' + n + ')"', n) +
        link('dashboard.html', 'ti-chart-donut', 'Progress', here === 'dashboard.html')
      : link('index.html', 'ti-home', 'Home', here === 'index.html') +
        link('roadmaps/index.html', 'ti-route', 'Roadmaps', /^roadmaps\//.test(here)) +
        link('world.html', 'ti-rocket', 'Play', here === 'code-combat.html' || here === 'world.html') +
        (mode() === 'explore'
          ? link('interested.html', 'ti-heart', 'Interested', here === 'interested.html') + btn('lvlBnSearch', 'ti-search', 'Search', ' aria-haspopup="dialog"')
          : btn('lvlBnSearch', 'ti-search', 'Search', ' aria-haspopup="dialog"') + link('dashboard.html', 'ti-chart-donut', 'Progress', here === 'dashboard.html'));
    var nav = document.createElement('nav');
    nav.id = 'lvlBnav';
    nav.className = 'lvl-bnav';
    nav.setAttribute('aria-label', 'Quick navigation');
    nav.dataset.lvl = '';
    nav.innerHTML = items;
    document.body.appendChild(nav);
    document.body.classList.add('lvl-has-bnav');
    var c = document.getElementById('lvlBnCourses');
    if (c) c.addEventListener('click', function () { openCourses('lvlBnCourses'); });
    var sr = document.getElementById('lvlBnSearch');
    if (sr) sr.addEventListener('click', function () { var t = document.querySelector('.tfs-trigger'); if (t) t.click(); });
  }

  function navButtons() {
    var bar = document.querySelector('.topbar-actions');
    if (!bar) return;
    if (!document.getElementById('lvlBtn')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'lvlBtn';
      b.className = 'theme-toggle lvl-btn';
      b.innerHTML = '<i class="ti ti-school" aria-hidden="true"></i>';
      b.addEventListener('click', function () { open('lvlBtn'); });
      bar.insertBefore(b, bar.firstChild);
    }
    var x = document.getElementById('lvlXBtn');
    if (personal() && !x) {
      x = document.createElement('button');
      x.type = 'button';
      x.id = 'lvlXBtn';
      x.className = 'lvl-xbtn';
      x.setAttribute('aria-label', 'Explore Other Careers / Roadmaps');
      x.innerHTML = '<i class="ti ti-compass" aria-hidden="true"></i><span class="lvl-x-long">Explore Other Careers / Roadmaps</span><span class="lvl-x-short">Explore</span>';
      x.addEventListener('click', function () { openExplore('lvlXBtn'); });
      bar.insertBefore(x, bar.firstChild);
    } else if (!personal() && x) {
      x.parentNode.removeChild(x);
    }
    /* exploring: Interested (the courses you picked) and Play (Code Combat) */
    var ex = mode() === 'explore';
    [['lvlPlayBtn', 'world.html', 'ti-rocket', 'Play'], ['lvlIntBtn', 'interested.html', 'ti-heart', 'Interested']].forEach(function (d) {
      var el = document.getElementById(d[0]);
      if (ex && !el) {
        el = document.createElement('a');
        el.id = d[0];
        el.className = 'lvl-xbtn lvl-exbtn';
        el.href = ROOT + d[1];
        el.dataset.lvl = '';
        el.innerHTML = '<i class="ti ' + d[2] + '" aria-hidden="true"></i><span>' + d[3] + '</span>';
        if (pagePath(global.location.href) === d[1]) el.setAttribute('aria-current', 'page');
        bar.insertBefore(el, bar.firstChild);
      } else if (!ex && el) el.remove();
    });
    paintStreak();
    paintButton();
  }
  function paintButton() {
    var b = document.getElementById('lvlBtn');
    if (!b) return;
    var l = current(), lab = !personal() ? 'Personalize TechForge'
      : 'Your journey' + (l ? ': ' + l.name : '') + '. Change it';
    b.setAttribute('aria-label', lab);
    b.title = lab;
    b.dataset.set = String(!!l);
    b.style.setProperty('--lvl-c', l ? l.colour : '');
  }

  /* ── highlighting ─────────────────────────────────────────────────── */
  /* A "For you" row above a list of cards, made from the cards themselves,
     and a badge on each matching card where it already sits. */
  function strip(opts) {
    var l = opts.level;
    var el = document.createElement('section');
    el.className = 'lvl-strip';
    el.dataset.lvl = '';
    el.style.setProperty('--c', l.colour);
    el.setAttribute('aria-labelledby', opts.id);
    var picks = opts.picks.map(function (p) {
      return '<a class="lvl-pick" href="' + esc(p.href) + '">' +
        '<i class="ti ' + esc(p.icon || 'ti-point') + '" aria-hidden="true"></i>' +
        '<span class="lvl-pick-t"><span class="lvl-pick-n">' + esc(p.name) + '</span>' +
        (p.meta ? '<span class="lvl-pick-m">' + esc(p.meta) + '</span>' : '') + '</span></a>';
    }).join('');
    el.innerHTML =
      '<div class="lvl-strip-head">' +
        '<h2 class="lvl-strip-title" id="' + opts.id + '"><i class="ti ' + l.icon + '" aria-hidden="true"></i>' +
          esc(opts.title) + '</h2>' +
        '<div class="lvl-strip-acts">' +
          (opts.start ? '<a class="lvl-start" href="' + esc(ROOT + l.start.href) + '">' + esc(l.start.label) +
            ' <i class="ti ti-arrow-right" aria-hidden="true"></i></a>' : '') +
          '<button type="button" class="lvl-link" data-lvl-act="change">Change level</button>' +
          '<button type="button" class="lvl-link" data-lvl-act="off">Turn off</button>' +
        '</div>' +
      '</div>' +
      '<div class="lvl-picks">' + picks + '</div>';
    return el;
  }

  /* When the highlighting is off but a level is set, a one-line way back. */
  function offLine(l) {
    var el = document.createElement('p');
    el.className = 'lvl-off';
    el.dataset.lvl = '';
    el.innerHTML = '<i class="ti ' + l.icon + '" aria-hidden="true"></i>Picks for ' + esc(l.name) + ' are off.' +
      '<button type="button" class="lvl-link" data-lvl-act="on">Show them again</button>';
    return el;
  }

  /* `into` names where the badge goes inside the card; without it the badge
     sits in the card's top-right corner. */
  function badge(card, l, into) {
    if (card.querySelector('.lvl-badge')) return;
    var b = document.createElement('span');
    b.className = 'lvl-badge';
    b.dataset.lvl = '';
    b.innerHTML = '<i class="ti ti-star-filled" aria-hidden="true"></i>For you';
    card.style.setProperty('--lvl-c', l.colour);
    var host = into && card.querySelector(into);
    if (host) { host.appendChild(b); return; }
    card.classList.add('lvl-badged');
    card.appendChild(b);
  }

  function clear() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-lvl]'), function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.lvl-badged'), function (c) {
      c.classList.remove('lvl-badged');
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-lvl-hidden]'), function (n) {
      n.hidden = false;
      n.removeAttribute('data-lvl-hidden');
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-lvl-plain]'), function (n) {
      n.removeAttribute('data-lvl-plain'); n.removeAttribute('tabindex'); n.removeAttribute('aria-disabled');
    });
  }

  /* Each page that lists content says where its cards are and how to read
     them; pages with nothing to pick from get only the navbar button. */
  var PAGES = [
    { // home: the track cards
      grid: '.topics-section .bento-grid', card: 'a.topic-card', key: 'tracks', start: true,
      title: function (l) { return 'Picked for you · ' + l.name; },
      id: function (a) { return (a.getAttribute('href') || '').split('/')[0]; },
      read: function (a) {
        var ic = a.querySelector('.tc-icon-box i');
        return { href: a.getAttribute('href'), name: text(a, '.tc-title'), meta: text(a, '.tc-count'),
                 icon: ic ? (ic.className.match(/ti-[a-z0-9-]+/) || [])[0] : '' };
      }
    },
    { // roadmaps hub: every roadmap card
      grid: '.rd-grid', card: 'a.rd-card', key: 'roadmaps', start: true, before: 'h2.rd-band', badgeIn: '.rd-body',
      title: function (l) { return 'Roadmaps for you · ' + l.name; },
      id: function (a) { return a.getAttribute('href'); },
      read: function (a) {
        var ic = a.querySelector('.rd-icon i');
        return { href: a.getAttribute('href'), name: text(a, '.rd-name'), meta: text(a, '.rd-meta'),
                 icon: ic ? (ic.className.match(/ti-[a-z0-9-]+/) || [])[0] : '' };
      }
    },
    { // roles hub: career cards
      grid: '.rl-grid', card: 'article.rl-card', key: 'roles', start: false, before: '.rl-grid', badgeIn: '.rl-titles',
      title: function (l) { return 'Careers for you · ' + l.name; },
      id: function (a) { return a.dataset.role; },
      read: function (a) {
        var ic = a.querySelector('.rl-icon i'), go = a.querySelector('a.rl-start');
        return { href: go ? go.getAttribute('href') : '#', name: text(a, '.rl-name'), meta: text(a, '.rl-meta'),
                 icon: ic ? (ic.className.match(/ti-[a-z0-9-]+/) || [])[0] : '' };
      }
    }
  ];

  function text(root, sel) {
    var n = root.querySelector(sel);
    return n ? n.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  /* ── strict focus ─────────────────────────────────────────────────── */
  /* Once a goal is chosen, the site is about that goal. Everything outside
     the journey — the main goal and anything added from Explore — is hidden on
     every page: cards and listings on the hubs, navbar and sidebar links,
     search results. A page outside it shows a short note instead of its
     content. Other careers and roadmaps appear only in the Explore panel, and
     a page opened from there ("peek") can be read for the rest of the visit. */
  var PEEK = 'tf_peek';   // sessionStorage: pages opened from Explore this visit

  function journey(g) {
    var keys = [read(GOAL)].concat(extras()), goals = [];
    keys.forEach(function (k) { var o = goalOf(g, k); if (o) goals.push(o); });
    var pages = {}, roadmaps = {}, roles = {}, locked = {}, have = completed();
    goals.forEach(function (o) {
      /* Interview pages open only once every other topic of the goal is done:
         until then they are locked, and the navbar's Interview tab is hidden. */
      var left = o.t.filter(function (i) { return !iv(g.lessons[i][2]) && have.indexOf(g.lessons[i][0]) < 0; });
      var ivPages = o.t.map(function (i) { return g.lessons[i][2]; }).filter(iv)
        .concat((o.iv || []).map(function (b) { return 'interview/' + b + '.html'; }));   // not the interview hub: it lists every bank
      var gt0 = gate(g, o), shut = {};
      o.t.forEach(function (i, pos) { if (!gt0.ok[pos]) shut[g.lessons[i][2]] = 1; });
      ivPages.forEach(function (p) {
        if (!left.length && !shut[p]) { pages[p] = 1; delete locked[p]; }
        else if (!pages[p] && (!locked[p] || locked[p].left.length > left.length)) locked[p] = { goal: o, left: left };
      });
      var gt = gate(g, o);
      o.t.forEach(function (i, pos) {
        var p = g.lessons[i][2];
        if (!gt.ok[pos]) { if (!pages[p] && !locked[p]) locked[p] = { goal: o, week: gt, group: gt.at[pos] }; return; }
        if (!iv(p)) pages[p] = 1;   // only the lessons: section hubs list other courses
      });
      pages[o.href] = 1;
      if (o.kind === 'role') roles[o.id] = 1;
      roadmaps[o.href.replace(/^roadmaps\//, '')] = 1;
    });
    var peek = []; try { peek = JSON.parse(sessionStorage.getItem(PEEK) || '[]'); } catch (e) {}
    (Array.isArray(peek) ? peek : []).forEach(function (p) { pages[p] = 1; });
    Object.keys(locked).forEach(function (p) { if (pages[p]) delete locked[p]; });
    return { goals: goals, pages: pages, roadmaps: roadmaps, roles: roles, locked: locked };
  }
  function iv(p) { return p.indexOf('interview/') === 0; }

  function hide(el) { el.hidden = true; el.setAttribute('data-lvl-hidden', ''); }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  /* a page path from the root, with folders read as their index */
  function pagePath(href) {
    var p = rel(href);
    if (p === null) return null;
    p = p.split('#')[0].split('?')[0];
    if (p === '' || /\/$/.test(p)) p += 'index.html';
    return p;
  }
  /* inside the journey: root pages (home, dashboard, about …), journey pages */
  function outside(p, J) {
    return !!p && p.indexOf('/') > 0 && /\.html$/.test(p) && !J.pages[p];
  }

  var fullIndex = null;
  var chooserFocused = false;
  function strict(g) {
    var J = journey(g), main = J.goals[0];
    /* personalised with no course (all removed, or one that is gone): the
       site is a course picker until one is chosen */

    /* this page is not part of it: say so instead of showing it */
    var here = pagePath(global.location.href), blocked = outside(here, J);
    if (blocked) block(main, J.locked[here], g);   // (a lesson whose week is not open yet counts as outside)

    /* the home page becomes the journey — or the picker */
    var landing = !blocked && document.querySelector('.topics-section .bento-grid') && document.getElementById('main-content');
    if (landing) {
      Array.prototype.forEach.call(landing.children, function (c) { if (!c.hasAttribute('data-lvl')) hide(c); });
      var host = document.createElement('div');
      host.id = main ? 'journey' : 'chooser';
      host.className = 'jr-host';
      host.dataset.lvl = '';
      if (!main) host.innerHTML = chooser(g);
      landing.insertBefore(host, landing.firstChild);
      if (!main && global.location.hash === '#chooser' && !chooserFocused) {   // arriving from "Choose a course": start at the heading
        chooserFocused = true;
        setTimeout(function () { var t = document.getElementById('chTitle'); if (t) t.focus(); }, 250);
      }
    }

    /* hub cards */
    each('.rd-grid a.rd-card', function (a) { if (!J.roadmaps[a.getAttribute('href')]) hide(a); });
    each('.rl-grid article.rl-card', function (a) { if (!J.roles[a.dataset.role]) hide(a); });

    /* every link to a page outside: hidden, or — inside running text — left as
       plain words */
    each('a[href]', function (a) {
      if (a.closest('[data-lvl], dialog, .lvl-block, #rgMount')) return;   // the goal's own roadmap tree stays whole
      var p = pagePath(a.getAttribute('href'));
      if (!outside(p, J)) return;
      if (a.closest('p, td, th, blockquote, figcaption, .qna-a')) {
        a.setAttribute('data-lvl-plain', '');
        a.setAttribute('tabindex', '-1');
        a.setAttribute('aria-disabled', 'true');
        return;
      }
      var li = a.parentElement;
      if (li && li.tagName === 'LI' && li.textContent.trim() === a.textContent.trim()) hide(li); else hide(a);
    });

    /* then whatever was only those links: empty lists, grids and their labels */
    for (var pass = 0; pass < 3; pass++) {
      each('ul, ol, nav, div, section', function (box) {
        if (box.hasAttribute('data-lvl-hidden') || box.closest('[data-lvl], dialog, header.topbar, #rgMount') || !box.children.length) return;
        var kids = box.children, any = false, hid = false;
        for (var i = 0; i < kids.length; i++) {
          if (kids[i].hasAttribute('data-lvl-hidden')) hid = true;
          else if (!/^(SCRIPT|STYLE|TEMPLATE)$/.test(kids[i].tagName)) { any = true; break; }
        }
        if (any || !hid) return;
        hide(box);
        var lab = box.previousElementSibling;
        if (lab && !lab.hasAttribute('data-lvl-hidden') &&
            (/^H[2-6]$/.test(lab.tagName) || /(label|title|head|band)/.test(lab.className || ''))) hide(lab);
      });
    }
    each('.tb-more', function (m) {
      var menu = m.querySelector('.tb-more-menu');
      if (menu && !Array.prototype.some.call(menu.querySelectorAll('a'), function (a) { return !a.closest('[data-lvl-hidden]'); })) hide(m);
    });
    /* a navbar tab for every goal on the journey: the main one, then the added */
    var nav = document.getElementById('topNav'), after = nav && nav.querySelector('.tb-link');
    J.goals.forEach(function (o, gi) {
      if (!after) return;
      var on = here === o.href, t = document.createElement('a');
      t.className = 'tb-link lvl-navgoal' + (on ? ' current' : '') + (gi ? ' lvl-navextra' : '');
      t.href = ROOT + o.href;
      t.dataset.lvl = '';
      t.style.setProperty('--c', o.colour);
      if (on) t.setAttribute('aria-current', 'page');
      t.title = (gi ? 'Also following: ' : 'Your goal: ') + o.name;
      t.innerHTML = '<i class="ti ' + o.icon + '" aria-hidden="true"></i>' + esc(o.name);
      after.insertAdjacentElement('afterend', t);
      after = t;
    });
    document.body.classList.add('lvl-strict');
    /* My courses: the rightmost button in the top bar */
    var acts = document.querySelector('.topbar-actions');
    if (acts && J.goals.length) {
      var mc = document.createElement('button');
      mc.type = 'button';
      mc.id = 'lvlCoursesBtn';
      mc.className = 'lvl-coursesbtn';
      mc.dataset.lvl = '';
      mc.setAttribute('aria-haspopup', 'dialog');
      mc.setAttribute('aria-label', 'My courses (' + J.goals.length + ')');
      mc.innerHTML = '<i class="ti ti-books" aria-hidden="true"></i><span class="lvl-mc-t">My courses</span><span class="lvl-count" aria-hidden="true">' + J.goals.length + '</span>';
      mc.addEventListener('click', function () { openCourses('lvlCoursesBtn'); });
      var burger = acts.querySelector('.nav-toggle');
      if (burger) acts.insertBefore(mc, burger); else acts.appendChild(mc);
    }
    each('.tb-more-menu .tb-more-label', function (lab) {
      var n = lab.nextElementSibling, any = false;
      while (n && !n.classList.contains('tb-more-label')) { if (!n.hasAttribute('data-lvl-hidden')) any = true; n = n.nextElementSibling; }
      if (!any) hide(lab);
    });

    /* search finds only the journey */
    if (global.TF_SITE_INDEX) {
      if (!fullIndex) fullIndex = global.TF_SITE_INDEX.slice();
      var keep = fullIndex.filter(function (e) { return !outside((e.path || '').replace(/\\/g, '/'), J); });
      global.TF_SITE_INDEX.length = 0;
      Array.prototype.push.apply(global.TF_SITE_INDEX, keep);
    }
    return true;   // (a blocked page got its note first, so the links it hides are the navbar's)
  }

  /* the course picker: every career and roadmap, the level's suggestions first */
  function chooser(g) {
    var l = current(), picks = l ? (l.roles || []).map(function (r) { return 'role:' + r; }).concat((l.roadmaps || []).map(function (r) { return 'roadmap:' + r.replace(/\.html$/, ''); })) : [];
    function cards(list, k) {
      var sorted = list.slice().sort(function (a, b) {
        var ia = picks.indexOf(k + ':' + a.id), ib = picks.indexOf(k + ':' + b.id);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      });
      return '<ul class="ch-grid">' + sorted.map(function (x) {
        var key = k + ':' + x.id, fit = picks.indexOf(key) >= 0;
        return '<li><button type="button" class="ch-card" style="--c:' + x.colour + '" data-lvl-act="pick" data-key="' + key + '">' +
          '<span class="ch-ico" aria-hidden="true"><i class="ti ' + x.icon + '"></i></span>' +
          '<span class="ch-txt"><span class="ch-name">' + esc(x.name) + (fit ? ' <span class="ch-fit">For you</span>' : '') + '</span>' +
          '<span class="ch-meta">' + x.t.length + ' lessons · ' + x.d + ' days</span></span>' +
          '<i class="ti ti-arrow-right ch-go" aria-hidden="true"></i></button></li>';
      }).join('') + '</ul>';
    }
    return '<section class="ch" aria-labelledby="chTitle">' +
      '<p class="ch-eb">Get started</p>' +
      '<h1 class="ch-title" id="chTitle" tabindex="-1">Choose your course / roadmap</h1>' +
      '<p class="ch-sub">Pick a career or a roadmap. TechForge builds your journey around it — modules, a timeline, weekly Q&amp;A and interview prep.</p>' +
      '<h2 class="ch-h">Careers</h2>' + cards(g.roles, 'role') +
      '<h2 class="ch-h">Roadmaps</h2>' + cards(g.roadmaps, 'roadmap') +
      '<p class="ch-alt">Not sure yet? <button type="button" class="lvl-link" data-lvl-act="exploreall">Explore everything as it is</button></p>' +
      '</section>';
  }

  /* undo strict(): the hidden things come back in clear(); the search index here */
  function unstrict() {
    if (fullIndex && global.TF_SITE_INDEX) {
      global.TF_SITE_INDEX.length = 0;
      Array.prototype.push.apply(global.TF_SITE_INDEX, fullIndex);
    }
    document.body.classList.remove('lvl-blocked');
    document.body.classList.remove('lvl-strict');
  }

  function block(main, lock, g) {
    document.body.classList.add('lvl-blocked');
    var el = document.createElement('section');
    el.className = 'lvl-block';
    el.dataset.lvl = '';
    el.setAttribute('aria-labelledby', 'lvlBlockT');
    if (!main) {
      el.innerHTML =
        '<span class="lvl-block-ico" aria-hidden="true"><i class="ti ti-books"></i></span>' +
        '<h1 id="lvlBlockT">Choose a course first</h1>' +
        '<p>You have no course or roadmap right now. Pick one and TechForge builds your journey around it.</p>' +
        '<div class="lvl-block-acts">' +
          '<a class="lvl-start" href="' + esc(ROOT + 'index.html#chooser') + '"><i class="ti ti-list-search" aria-hidden="true"></i> Choose a course</a>' +
          '<button type="button" class="lvl-link" data-lvl-act="exploreall">Explore everything as it is</button>' +
        '</div>';
      var tb0 = document.querySelector('header.topbar');
      if (tb0 && tb0.parentNode === document.body) tb0.insertAdjacentElement('afterend', el);
      else document.body.insertBefore(el, document.body.firstChild);
      return;
    }
    el.style.setProperty('--c', (lock ? lock.goal : main).colour);
    if (lock && lock.week) {
      var w = lock.week, wo = lock.goal, mine = lock.group || w.next, todo = [];
      if (w.left) todo.push('finish its ' + w.left + (w.left === 1 ? ' remaining lesson' : ' remaining lessons'));
      if (!w.qa) todo.push('take its Q&A');
      el.innerHTML =
        '<span class="lvl-block-ico" aria-hidden="true"><i class="ti ti-lock"></i></span>' +
        '<h1 id="lvlBlockT">' + esc(mine.label) + ' of ' + esc(wo.name) + ' is locked</h1>' +
        '<p>One step at a time: ' + (mine === w.next ? 'it opens' : 'the weeks open in order, the next one') + ' once you complete ' + esc(w.wait.label) + ' — ' + esc(todo.join(' and ')) + '. Or unlock it now.</p>' +
        '<div class="lvl-block-acts">' +
          '<a class="lvl-start" href="' + esc(ROOT + 'index.html#journey=' + wo.key) + '"><i class="ti ti-arrow-left" aria-hidden="true"></i> Back to ' + esc(w.wait.label) + '</a>' +
          '<button type="button" class="lvl-link" data-lvl-act="unlock" data-key="' + wo.key + '" data-id="' + mine.id + '"><i class="ti ti-lock-open" aria-hidden="true"></i> Unlock ' + esc(mine.label) + ' now</button>' +
        '</div>';
    } else if (lock) {
      var o = lock.goal, n = lock.left.length, next = g.lessons[lock.left[0]];
      var total = o.t.filter(function (i) { return !iv(g.lessons[i][2]); }).length, pct = Math.round((total - n) / total * 100);
      el.innerHTML =
        '<span class="lvl-block-ico" aria-hidden="true"><i class="ti ti-lock"></i></span>' +
        '<h1 id="lvlBlockT">Interview prep is locked</h1>' +
        '<p>It opens when you finish every topic of ' + esc(o.name) + ' — ' + n + (n === 1 ? ' topic' : ' topics') + ' to go. Learn first, then practise for the interview.</p>' +
        '<div class="lvl-block-bar" role="progressbar" aria-label="Topics done" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + (total - n) + '" aria-valuetext="' + (total - n) + ' of ' + total + ' topics"><span style="width:' + pct + '%"></span></div>' +
        '<p class="lvl-block-n">' + (total - n) + ' of ' + total + ' topics done</p>' +
        '<div class="lvl-block-acts">' +
          '<a class="lvl-start" href="' + esc(ROOT + next[2]) + '"><i class="ti ti-player-play" aria-hidden="true"></i> Continue: ' + esc(next[1]) + '</a>' +
          '<a class="lvl-link" href="' + esc(ROOT + 'index.html') + '">My journey</a>' +
        '</div>';
    } else el.innerHTML =
      '<span class="lvl-block-ico" aria-hidden="true"><i class="ti ' + main.icon + '"></i></span>' +
      '<h1 id="lvlBlockT">This page is not part of your ' + esc(main.name) + ' journey</h1>' +
      '<p>TechForge is focused on ' + esc(main.name) + ' for you. To look at other careers and roadmaps — or add one to your journey — use Explore.</p>' +
      '<div class="lvl-block-acts">' +
        '<a class="lvl-start" href="' + esc(ROOT + 'index.html') + '"><i class="ti ti-arrow-left" aria-hidden="true"></i> Back to my journey</a>' +
        '<button type="button" class="lvl-link" data-lvl-act="explore">Explore Other Careers / Roadmaps</button>' +
      '</div>';
    var topbar = document.querySelector('header.topbar');
    if (topbar && topbar.parentNode === document.body) topbar.insertAdjacentElement('afterend', el);
    else document.body.insertBefore(el, document.body.firstChild);
  }

  /* ── the progress ring (home page, top right) ─────────────────────── */
  /* For the goal when personalised (with its timeline, if one is set),
     otherwise for every lesson on the site. Reads the same
     tf_completed_topics the lessons, roadmaps and dashboard use. */
  var R = 42, CIRC = 2 * Math.PI * R;

  function ringHost() { return document.querySelector('.topics-section .bento-grid') && document.querySelector('.hero-right'); }

  function drawRing(host, g) {
    var old = document.getElementById('lvlRing');
    if (old) old.parentNode.removeChild(old);

    var goal = personal() && g ? goalOf(g) : null, s = null, total, have = 0, i;
    if (goal) {
      s = stats(g, goal, plan());
      total = s.n; have = s.have;
    } else {
      var all = {}, idx = global.TF_SITE_INDEX || [], done = completed();
      for (i = 0; i < idx.length; i++) if (idx[i].topic) all[idx[i].topic] = 1;
      total = Object.keys(all).length;
      for (i = 0; i < done.length; i++) if (all[done[i]]) { have++; all[done[i]] = 0; }
    }
    if (!total) return;
    var pct = Math.round(have / total * 100);
    var l = current();
    var colour = goal ? goal.colour : (l ? l.colour : 'var(--blue)');
    var name = goal ? goal.name : 'All of TechForge';
    var what = goal ? (goal.kind === 'role' ? 'Career goal' : 'Roadmap goal') : 'Your progress';
    var meta = '<strong>' + have + '</strong> of ' + total + ' lessons done' +
      (s && s.plan ? ' · day ' + Math.min(s.day, s.days) + ' of ' + s.days : '');

    var acts;
    if (!goal) {
      acts = '<a class="lvl-start" href="' + esc(ROOT + 'dashboard.html') + '">My progress <i class="ti ti-arrow-right" aria-hidden="true"></i></a>' +
        '<button type="button" class="lvl-link" data-lvl-act="' + (personal() ? 'goal' : 'personalize') + '">' +
          (personal() ? 'Set a goal' : 'Personalize') + '</button>';
    } else {
      var go = s.next ? ROOT + s.next[2] : ROOT + goal.href;
      acts = '<a class="lvl-start" href="' + esc(go) + '"' + (s.next ? ' title="Next: ' + esc(s.next[1]) + '"' : '') + '>' +
          (have ? 'Continue' : 'Start') + ' <i class="ti ti-arrow-right" aria-hidden="true"></i></a>' +
        (s.plan ? '<a class="lvl-link" href="' + esc(ROOT + 'dashboard.html#plan') + '">My plan</a>'
                : '<button type="button" class="lvl-link" data-lvl-act="time">Set a timeline</button>');
    }

    var el = document.createElement('section');
    el.className = 'lvl-ring-card';
    el.id = 'lvlRing';
    el.dataset.lvl = '';
    el.style.setProperty('--c', colour);
    el.setAttribute('aria-labelledby', 'lvlRingName');
    el.innerHTML =
      '<div class="lvl-ring" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"' +
        ' aria-labelledby="lvlRingName" aria-valuetext="' + have + ' of ' + total + ' lessons done, ' + pct + '%">' +
        '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
          '<circle class="lvl-ring-track" cx="50" cy="50" r="' + R + '"/>' +
          '<circle class="lvl-ring-arc" cx="50" cy="50" r="' + R + '" stroke-dasharray="' + CIRC.toFixed(2) + '"' +
            ' stroke-dashoffset="' + CIRC.toFixed(2) + '"' + (have ? '' : ' visibility="hidden"') + '/>' +
        '</svg>' +
        '<span class="lvl-ring-pct" aria-hidden="true">' + pct + '<small>%</small></span>' +
      '</div>' +
      '<div class="lvl-ring-txt">' +
        '<p class="lvl-eyebrow">' + esc(what) + '</p>' +
        '<h2 class="lvl-ring-name" id="lvlRingName">' + esc(name) + '</h2>' +
        '<p class="lvl-ring-meta">' + meta + '</p>' +
        (s && s.plan ? '<p class="lvl-ring-status" data-st="' + s.status + '">' + esc(s.statusText) + '</p>' : '') +
        '<div class="lvl-ring-acts">' + acts + '</div>' +
      '</div>';
    host.insertBefore(el, host.firstChild);

    /* fill the arc on the next frame so it sweeps in */
    var arc = el.querySelector('.lvl-ring-arc');
    var to = (CIRC * (1 - have / total)).toFixed(2);
    var raf = global.requestAnimationFrame || function (f) { setTimeout(f, 16); };
    raf(function () { raf(function () { arc.setAttribute('stroke-dashoffset', to); }); });
  }

  /* ── putting it together ──────────────────────────────────────────── */
  function apply() {
    clear();
    unstrict();
    navButtons();
    var host = ringHost();
    var needGoals = personal() && (!!read(GOAL) || read(ASKED) === '1');
    var exploring = mode() === 'explore';
    document.body.classList.toggle('lvl-explore', exploring);
    if (!needGoals) {
      if (exploring) { var ring = document.getElementById('lvlRing'); if (ring) ring.remove(); }   // exploring: no goals, no tracker
      else { if (host) drawRing(host, null); highlight(null); }
      bottomNav(null); announce();
    }
    else withGoals(function (g) {
      clear();
      unstrict();
      navButtons();   // clear() took the top bar's own buttons (World, the streak) too
      if (!strict(g)) { if (host) drawRing(host, g); highlight(g); }   // a goal that no longer exists
      bottomNav(g);
      announce();
    });
  }
  function announce() { try { global.dispatchEvent(new CustomEvent('tf-journey')); } catch (e) {} }

  /* the For-you rows and badges (personalised, focus off) */
  function highlight(g) {
    var l = current();
    if (!l) return;
    var goal = g ? goalOf(g) : null;

    PAGES.forEach(function (pg) {
      var grids = document.querySelectorAll(pg.grid);
      if (!grids.length) return;
      var cards = {};
      Array.prototype.forEach.call(grids, function (gr) {
        Array.prototype.forEach.call(gr.querySelectorAll(pg.card), function (c) {
          var k = pg.id(c);
          if (k && !cards[k]) cards[k] = c;
        });
      });
      var wanted = l[pg.key].filter(function (k) { return cards[k]; });
      if (!wanted.length) return;

      var anchor = (pg.before && document.querySelector(pg.before)) || grids[0];
      if (!picksOn()) { anchor.parentNode.insertBefore(offLine(l), anchor); return; }

      wanted.forEach(function (k) { badge(cards[k], l, pg.badgeIn); });
      var st = strip({
        level: l, id: 'lvlStrip' + pg.key, title: pg.title(l), start: pg.start,
        picks: wanted.map(function (k) { return pg.read(cards[k]); })
      });
      /* the start button follows the goal when there is one */
      var a = goal && st.querySelector('.lvl-start');
      if (a) {
        var s = stats(global.TF_GOALS, goal, plan());
        a.setAttribute('href', ROOT + (s.next ? s.next[2] : goal.href));
        a.innerHTML = esc((s.have ? 'Continue: ' : 'Start: ') + goal.name) + ' <i class="ti ti-arrow-right" aria-hidden="true"></i>';
      }
      anchor.parentNode.insertBefore(st, anchor);
    });
  }

  /* buttons in strips, bars and the ring, wherever they are on the page */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lvl-act]');
    if (!b) return;
    var act = b.dataset.lvlAct;
    if (act === 'change' || act === 'personalize') { open(null, act === 'change' ? 'level' : 'start'); return; }
    if (act === 'goal') { open(null, read(GOAL) ? 'goal' : current() ? 'kind' : 'level'); return; }
    if (act === 'time') { open(null, 'time'); return; }
    if (act === 'explore') { openExplore(null); return; }
    if (act === 'pick') {      // a course from the picker: then its timeline
      write(GOAL, b.dataset.key); write(TAB, null);
      open(null, 'time');
      return;
    }
    if (act === 'exploreall') { write(MODE, 'explore'); apply(); return; }
    if (act === 'unlock') {   // open the week now: the page it is on becomes readable
      unlock(b.dataset.key, b.dataset.id);
      apply();
      return;
    }
    if (act === 'dismiss') { var bar = b.closest('.lvl-banner'); if (bar) bar.parentNode.removeChild(bar); return; }
    write(FOCUS, act === 'off' ? 'off' : null);
    apply();
    var back = document.querySelector('[data-lvl] .lvl-link, #lvlBtn');
    if (back) back.focus();
  });

  /* another tab changed something: follow it */
  global.addEventListener('storage', function (e) {
    if (!e.key || [KEY, FOCUS, MODE, GOAL, PLAN, EXTRA, PLANS, TAB, DONE, SCORES, UNLOCK].indexOf(e.key) >= 0) apply();
  });

  function init() {
    injectStyles();
    markActive();
    apply();
    var home = !!document.querySelector('.topics-section .bento-grid');
    if (home && !mode() && !read(ASKED)) open(null, 'start');
  }

  /* ── habit: the daily streak and the Revise deck ─────────────────────
     Practice anywhere (a lesson quiz, Code Combat, the daily challenge, a
     revision card) marks today as active. Every wrong answer becomes a
     revision card that comes back after 1, 3 and 7 days; three right in a
     row and it is mastered. All in localStorage, offline. */
  var STREAK = 'tf_streak', REVISE = 'tf_revise', GAPS = [1, 3, 7];
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v || d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function activity() { return jget(STREAK, { days: {}, best: 0 }); }
  function streak() {
    var a = activity(), d = today(), n = 0;
    if (!a.days[d]) d = addDays(d, -1);          // today not done yet: the streak still stands
    while (a.days[d]) { n++; d = addDays(d, -1); }
    return n;
  }
  function markActive() {
    var a = activity(), t = today(), was = !!a.days[t];
    a.days[t] = (a.days[t] || 0) + 1;
    var n = 0, d = t; while (a.days[d]) { n++; d = addDays(d, -1); }
    a.best = Math.max(a.best || 0, n);
    jset(STREAK, a);
    paintStreak();
    if (!was) try { global.dispatchEvent(new CustomEvent('tf-streak', { detail: { streak: n, best: a.best } })); } catch (e) {}
    return n;
  }
  function cardId(q) { var h = 0; for (var i = 0; i < q.length; i++) h = (h * 31 + q.charCodeAt(i)) | 0; return 'c' + (h >>> 0).toString(36); }
  function deck() { return jget(REVISE, { cards: {}, mastered: 0 }); }
  /* a missed question: { q, o: [options], a: right index, t: lesson title, h: lesson path, src } */
  function addCard(c) {
    if (!c || !c.q || !c.o || c.a == null) return;
    var d = deck(), id = cardId(c.q), old = d.cards[id];
    d.cards[id] = { q: c.q, o: c.o, a: c.a, t: c.t || '', h: c.h || '', src: c.src || 'quiz',
      box: 0, due: addDays(today(), GAPS[0]), add: old ? old.add : today(), miss: (old ? old.miss : 0) + 1 };
    jset(REVISE, d);
  }
  /* a revision answer: right moves the card on (3, then 7 days), wrong starts it over */
  function reviewCard(id, ok) {
    var d = deck(), c = d.cards[id];
    if (!c) return null;
    var out;
    if (!ok) { c.box = 0; c.miss++; c.due = addDays(today(), GAPS[0]); out = 'again'; }
    else if (c.box + 1 >= GAPS.length) { delete d.cards[id]; d.mastered = (d.mastered || 0) + 1; out = 'mastered'; }
    else { c.box++; c.due = addDays(today(), GAPS[c.box]); out = 'later'; }
    jset(REVISE, d);
    markActive();
    return { result: out, due: c.due, box: c.box };
  }
  function practice(card, ok) { markActive(); if (!ok) addCard(card); }
  /* every lesson quiz on the site: a click on an option, before the page's own
     handler marks it (some lessons carry their own quizAnswer) */
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('.quiz-opt');
    var wrap = el && el.closest('.quiz-wrap');
    if (!wrap || wrap.querySelector('.quiz-opt.correct, .quiz-opt.wrong')) return;   // answered already
    var opts = Array.prototype.slice.call(wrap.querySelectorAll('.quiz-opt'));
    var isRight = function (o) { return /quizAnswer\(\s*this\s*,\s*true\s*\)/.test(o.getAttribute('onclick') || ''); };
    var right = opts.findIndex(isRight), q = wrap.querySelector('.quiz-q');
    if (right < 0 || !q) return;
    var h1 = document.querySelector('h1');
    practice({ q: q.textContent.replace(/^\s*Q\d+\s*[—–-]\s*/, '').trim(), o: opts.map(function (o) { return o.textContent.trim(); }), a: right,
      t: h1 ? h1.textContent.trim().slice(0, 80) : document.title, h: pagePath(global.location.href), src: 'quiz' }, isRight(el));
  }, true);
  function paintStreak() {
    var bar = document.querySelector('.topbar-actions');
    if (!bar) return;
    var el = document.getElementById('lvlStreak'), n = streak(), done = !!activity().days[today()];
    if (!el) {
      el = document.createElement('a');
      el.id = 'lvlStreak'; el.className = 'lvl-streak'; el.href = ROOT + 'daily.html'; el.dataset.lvl = '';
      bar.insertBefore(el, bar.firstChild);
    }
    el.dataset.on = String(done);
    el.innerHTML = '<i class="ti ti-flame" aria-hidden="true"></i><b>' + n + '</b>';
    var lab = n + '-day streak' + (done ? '' : ' — practise today to keep it') + '. Daily challenge and Revise';
    el.setAttribute('aria-label', lab); el.title = lab;
    if (pagePath(global.location.href) === 'daily.html') el.setAttribute('aria-current', 'page');
  }

  /* ── share cards ───────────────────────────────────────────────────────
     An achievement drawn on a canvas (1200×630, the size WhatsApp and
     LinkedIn preview), shown in a dialog to share, download or post. Made in
     the browser, so it works offline. o: { kicker, big, title, sub, accent, file } */
  var SITE = 'techforge-dev.vercel.app';
  function drawCard(o) {
    var c = document.createElement('canvas'), W = 1200, H = 630, x = c.getContext('2d'), acc = o.accent || '#fb923c';
    c.width = W; c.height = H;
    var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0b1020'); g.addColorStop(1, '#151a33');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    var r = x.createRadialGradient(W * 0.82, H * 0.3, 10, W * 0.82, H * 0.3, 420);
    r.addColorStop(0, acc + '55'); r.addColorStop(1, 'transparent'); x.fillStyle = r; x.fillRect(0, 0, W, H);
    for (var i = 0; i < 90; i++) {                      // a few stars
      x.fillStyle = 'rgba(255,255,255,' + (0.15 + (i * 37 % 60) / 100) + ')';
      x.fillRect((i * 263) % W, (i * 151) % H, i % 3 ? 2 : 3, i % 3 ? 2 : 3);
    }
    x.fillStyle = acc; x.fillRect(0, 0, W, 8);
    var F = '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif', M = '"IBM Plex Mono", Consolas, monospace';
    x.textBaseline = 'alphabetic';
    x.fillStyle = '#4d9ef7'; x.font = '800 30px ' + M; x.fillText('TECH FORGE', 70, 92);
    x.fillStyle = acc; x.font = '700 24px ' + M; x.fillText(String(o.kicker || '').toUpperCase(), 70, 190);
    x.fillStyle = '#ffffff'; x.font = '900 150px ' + F; x.fillText(o.big || '', 64, 345);
    x.font = '800 52px ' + F;
    var words = String(o.title || '').split(' '), line = '', y = 430;
    words.forEach(function (w) {
      if (x.measureText(line + w).width > W - 140) { x.fillText(line.trim(), 70, y); line = ''; y += 60; }
      line += w + ' ';
    });
    x.fillText(line.trim(), 70, y);
    x.fillStyle = '#a5b4cb'; x.font = '500 28px ' + F; x.fillText(o.sub || '', 70, Math.min(y + 56, 560));
    x.fillStyle = '#64748b'; x.font = '600 24px ' + M; x.fillText(SITE, 70, 600);
    x.textAlign = 'right'; x.fillText('Learn it. Don\'t memorise it.', W - 70, 600);
    return c;
  }
  function shareCard(o, from) {
    var c = drawCard(o), text = (o.text || o.title) + ' — on TechForge, free CS learning: https://' + SITE;
    var d = document.getElementById('lvlShare');
    if (!d) {
      d = document.createElement('dialog');
      d.id = 'lvlShare'; d.className = 'lvl-share'; d.dataset.lvl = '';
      d.setAttribute('aria-labelledby', 'lvlShareT');
      document.body.appendChild(d);
      d.addEventListener('close', function () { var b = d._from && document.getElementById(d._from); if (b) b.focus(); });
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    }
    d._from = from || null;
    var url = c.toDataURL('image/png'), file = (o.file || 'techforge-achievement') + '.png';
    d.innerHTML = '<div class="lvl-sh-in"><div class="lvl-sh-head"><h2 id="lvlShareT">Share your achievement</h2>' +
      '<button type="button" class="lvl-sh-x" aria-label="Close"><i class="ti ti-x" aria-hidden="true"></i></button></div>' +
      '<img src="' + url + '" alt="' + esc(o.alt || o.title) + '" width="1200" height="630"/>' +
      '<div class="lvl-sh-acts">' +
        '<button type="button" class="lvl-sh-b main" data-sh="share"><i class="ti ti-share" aria-hidden="true"></i> Share</button>' +
        '<a class="lvl-sh-b" href="' + url + '" download="' + file + '"><i class="ti ti-download" aria-hidden="true"></i> Download</a>' +
        '<a class="lvl-sh-b wa" href="https://wa.me/?text=' + encodeURIComponent(text) + '" target="_blank" rel="noopener"><i class="ti ti-brand-whatsapp" aria-hidden="true"></i> WhatsApp</a>' +
        '<a class="lvl-sh-b li" href="https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent('https://' + SITE) + '" target="_blank" rel="noopener"><i class="ti ti-brand-linkedin" aria-hidden="true"></i> LinkedIn</a>' +
      '</div><p class="lvl-sh-tip">On a phone, <b>Share</b> sends the picture straight to WhatsApp, Instagram or LinkedIn. On a computer, download it and attach it to your post.</p></div>';
    d.querySelector('.lvl-sh-x').addEventListener('click', function () { d.close(); });
    d.querySelector('[data-sh="share"]').addEventListener('click', function () {
      c.toBlob(function (blob) {
        var f = blob && global.File ? new File([blob], file, { type: 'image/png' }) : null;
        if (f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: text }).catch(function () {});
        else if (navigator.share) navigator.share({ text: text, url: 'https://' + SITE }).catch(function () {});
        else d.querySelector('a[download]').click();
      }, 'image/png');
    });
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    d.querySelector('[data-sh="share"]').focus();
  }

  /* for assets/js/plan.js (the dashboard) and for tests */
  global.TFLevel = {
    shareCard: shareCard, drawCard: drawCard,
    streak: streak, best: function () { return activity().best || 0; }, activity: function () { return activity().days; },
    markActive: markActive, practice: practice, addCard: addCard, reviewCard: reviewCard, deck: deck, gaps: GAPS,
    levels: LEVELS, current: current, open: open, openExplore: openExplore, openCourses: openCourses, set: choose,
    mode: mode, personal: personal, goal: function () { return read(GOAL); },
    withGoals: withGoals, goalOf: goalOf, plan: plan, planFor: planFor, stats: stats, gate: gate,
    unlock: function (key, id) { unlock(key, id); apply(); }, unlocked: unlocked,
    restart: function (key) { restartPlan(key); apply(); },
    makeMain: function (key) { var had = makeMain(key); if (had) apply(); else open(null, 'time'); },
    tab: function (key) { if (key === undefined) return read(TAB); write(TAB, key); apply(); },
    extras: extras, removeExtra: function (k) { removeGoal(k); apply(); },
    focusOnly: focusOnly, weeks: weeks, pace: pace, today: today, addDays: addDays, root: ROOT, refresh: apply
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  try { global.dispatchEvent(new CustomEvent('tf-level-ready')); } catch (e) {}
})(window);
