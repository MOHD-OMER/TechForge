/**
 * TechForge — "Your level".
 *
 * A student says where they are (fresher, college student, graduate, working
 * professional, or just exploring) and the site puts what fits that level
 * first. Nothing is hidden: matching tracks, roadmaps and careers are picked
 * out in a "For you" row and badged where they already are, and the rest of
 * the site stays exactly as it was.
 *
 * No account and no server. The choice lives in localStorage on this device,
 * like progress and the theme, so it works offline and never leaves the
 * browser.
 *
 * Loaded on every page by utils.js. Asks once, on the first visit to the home
 * page (skippable); the graduation-cap button in the navbar changes it later.
 *
 * Right after the level, the picker asks what the student is aiming at — one
 * subject roadmap, or a career — and takes them to it. The home page then
 * shows a progress ring for that goal in its top-right corner (or for the
 * whole site when no goal is set). What each goal covers is baked into
 * assets/js/goals.js by tools/build-goals.mjs and loaded only when needed.
 */
(function (global) {
  'use strict';

  var KEY = 'tf_level';          // the chosen level id
  var ASKED = 'tf_level_asked';  // set once the first-visit question has been answered or skipped
  var FOCUS = 'tf_level_focus';  // 'off' turns the highlighting off without forgetting the level
  var GOAL = 'tf_goal';          // 'roadmap:<id>' or 'role:<id>' — what the student is aiming at
  var DONE = 'tf_completed_topics';
  /* goals.js is loaded from here, not from a page, so check:cache cannot see
     its ?v=. Bump GOALS_V whenever npm run build:goals changes it. */
  var GOALS_V = 1;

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
  function byId(id) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
    return null;
  }
  function current() { return byId(read(KEY)); }
  function focusOn() { return read(FOCUS) !== 'off'; }

  /* The site root, relative to this page — taken from where this script was
     loaded from, so it is right at any depth. */
  var ROOT = (function () {
    var s = document.currentScript || document.querySelector('script[src*="assets/js/level.js"]');
    var src = s ? s.getAttribute('src') : '';
    var i = src.indexOf('assets/js/level.js');
    return i > 0 ? src.slice(0, i) : '';
  })();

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

  /* the chosen goal, resolved against goals.js: {kind, id, name, icon, colour, href, t} */
  function goalOf(g) {
    var v = read(GOAL);
    if (!v || !g) return null;
    var parts = v.split(':'), list = parts[0] === 'role' ? g.roles : parts[0] === 'roadmap' ? g.roadmaps : null;
    if (!list) return null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === parts[1]) {
        var o = {}; for (var k in list[i]) o[k] = list[i][k];
        o.kind = parts[0];
        return o;
      }
    }
    return null;
  }

  function completed() {
    try { return JSON.parse(read(DONE) || '[]'); } catch (e) { return []; }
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
      '@media (prefers-reduced-motion: reduce){.lvl-dialog[open],.lvl-ring-card{animation:none}.lvl-ring-arc{transition:none}.lvl-opt,.lvl-pick{transition:none}.lvl-opt:hover,.lvl-pick:hover{transform:none}}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = 'tfLevelStyles';
    st.textContent = css;
    document.head.appendChild(st);
  }

  /* ── the picker ───────────────────────────────────────────────────── */
  /* One dialog, three steps: level → roadmap or career → which one. Each
     step can be skipped; the level is saved the moment it is picked, so
     closing halfway still keeps it. */
  var dialog = null;
  var step = 'level';
  var kind = null;     // 'roadmap' | 'role', while on the last step

  var KINDS = [
    { id: 'roadmap', name: 'Follow a roadmap', icon: 'ti-route', colour: 'var(--blue)',
      blurb: 'Learn one subject end to end — Python, DSA, System Design …' },
    { id: 'role', name: 'Aim for a career', icon: 'ti-briefcase', colour: 'var(--green)',
      blurb: 'Everything one job needs, in order — Backend, Data Analyst, DevOps …' }
  ];

  function option(o, attr, pressed, small) {
    return '<li><button type="button" class="lvl-opt' + (small ? ' lvl-sm' : '') + '" ' + attr + ' style="--c:' + o.colour + '" aria-pressed="' + !!pressed + '">' +
      '<span class="lvl-ico" aria-hidden="true"><i class="ti ' + o.icon + '"></i></span>' +
      '<span class="lvl-txt"><span class="lvl-name">' + esc(o.name) + '</span>' +
        (o.blurb ? '<span class="lvl-desc">' + esc(o.blurb) + '</span>' : '') + '</span>' +
      '<i class="ti ti-circle-check-filled lvl-tick" aria-hidden="true"></i>' +
    '</button></li>';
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
          '<span class="lvl-note"><i class="ti ti-lock" aria-hidden="true"></i>Saved on this device only — no account needed.</span>' +
          '<span class="lvl-foot-acts"></span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dialog);

    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) { dialog.close('skip'); return; }   // click on the backdrop
      var opt = e.target.closest && e.target.closest('.lvl-opt');
      if (opt && opt.dataset.level) { choose(opt.dataset.level); show('kind'); return; }
      if (opt && opt.dataset.kind) { kind = opt.dataset.kind; show('goal'); return; }
      if (opt && opt.dataset.goal) { pickGoal(opt.dataset.goal, true); return; }
      var act = e.target.closest && e.target.closest('[data-act]');
      if (!act) return;
      var a = act.dataset.act;
      if (a === 'clear') { choose(null); dialog.close('cleared'); }
      else if (a === 'clear-goal') { pickGoal(null, false); }
      else if (a === 'back') show(step === 'goal' ? 'kind' : 'level');
      else dialog.close('skip');
    });
    dialog.addEventListener('close', function () {
      write(ASKED, '1');
      var btn = document.getElementById('lvlBtn');
      if (btn && dialog.dataset.returnFocus === 'btn') btn.focus();
    });
  }

  /* draw one step and put focus on its first (or current) choice */
  function show(s) {
    step = s;
    var l = current(), goal = read(GOAL) || '';
    var n = { level: 1, kind: 2, goal: 3 }[s];
    var title, sub, body, acts = '';

    if (s === 'level') {
      title = 'Where are you right now?';
      sub = 'We will put what fits you first. Nothing is hidden — the whole site stays one click away, and you can change this any time.';
      body = '<ul class="lvl-opts">' + LEVELS.map(function (x) {
        return option(x, 'data-level="' + x.id + '"', l && l.id === x.id);
      }).join('') + '</ul>';
      if (l) acts += '<button type="button" class="lvl-link" data-act="clear">Clear my level</button>';
      acts += '<button type="button" class="lvl-link" data-act="skip">Not now</button>';
    } else if (s === 'kind') {
      title = 'What do you want to do first?';
      sub = (l ? l.name + ' — got it. ' : '') + 'Learn one subject, or work towards a job? You can switch any time.';
      body = '<ul class="lvl-opts">' + KINDS.map(function (k) {
        return option(k, 'data-kind="' + k.id + '"', goal.indexOf(k.id + ':') === 0);
      }).join('') + '</ul>';
      acts = '<button type="button" class="lvl-link" data-act="back"><i class="ti ti-arrow-left" aria-hidden="true"></i> Back</button>' +
        '<button type="button" class="lvl-link" data-act="skip">Skip for now</button>';
    } else {
      var isRole = kind === 'role';
      title = isRole ? 'Which career?' : 'Which roadmap?';
      sub = isRole ? 'We will open its roadmap and track your progress towards it on the home page.'
                   : 'We will open it and track your progress through it on the home page.';
      body = '<div class="lvl-goals"><p class="lvl-loading">Loading…</p></div>';
      acts = '<button type="button" class="lvl-link" data-act="back"><i class="ti ti-arrow-left" aria-hidden="true"></i> Back</button>' +
        (goal ? '<button type="button" class="lvl-link" data-act="clear-goal">Clear my goal</button>' : '') +
        '<button type="button" class="lvl-link" data-act="skip">Skip for now</button>';
    }

    dialog.querySelector('#lvlStep').textContent = 'Step ' + n + ' of 3';
    dialog.querySelector('#lvlTitle').textContent = title;
    dialog.querySelector('#lvlSub').textContent = sub;
    dialog.querySelector('.lvl-body').innerHTML = body;
    dialog.querySelector('.lvl-foot-acts').innerHTML = acts;
    dialog.querySelector('.lvl-sr').textContent = 'Step ' + n + ' of 3. ' + title;
    if (s === 'goal') withGoals(fillGoals); else focusFirst();
  }

  /* the last step: this level's suggestions first, then everything else */
  function fillGoals(g) {
    if (!dialog || step !== 'goal') return;
    var l = current(), goal = read(GOAL) || '';
    var isRole = kind === 'role';
    var list = isRole ? g.roles : g.roadmaps;
    var want = !l ? [] : isRole ? l.roles
      : l.roadmaps.filter(function (r) { return r.indexOf('paths/') !== 0; }).map(function (r) { return r.replace('.html', ''); });
    var first = [], rest = [];
    list.forEach(function (x) { (want.indexOf(x.id) >= 0 ? first : rest).push(x); });
    first.sort(function (a, b) { return want.indexOf(a.id) - want.indexOf(b.id); });

    function group(label, items) {
      if (!items.length) return '';
      return '<p class="lvl-group">' + esc(label) + '</p><ul class="lvl-opts lvl-opts-sm">' + items.map(function (x) {
        var key = kind + ':' + x.id;
        return option({ name: x.name, icon: x.icon, colour: x.colour, blurb: x.t.length + ' lessons' },
          'data-goal="' + key + '"', goal === key, true);
      }).join('') + '</ul>';
    }
    dialog.querySelector('.lvl-goals').innerHTML =
      group(l ? 'Suggested for ' + l.name : '', first) +
      group(first.length ? (isRole ? 'All other careers' : 'All other roadmaps') : (isRole ? 'All careers' : 'All roadmaps'), rest);
    focusFirst();
  }

  function focusFirst() {
    var f = dialog.querySelector('.lvl-opt[aria-pressed="true"]') || dialog.querySelector('.lvl-opt');
    if (f) f.focus();
  }

  /* Save the goal. From the picker it then goes straight to it — the
     student asked to start, so start. */
  function pickGoal(key, go) {
    write(GOAL, key);
    apply();
    if (!key) { show('kind'); return; }
    withGoals(function (g) {
      var o = goalOf(g);
      if (dialog && dialog.open) dialog.close('chosen');
      if (go && o) global.location.href = ROOT + o.href;
    });
  }

  function open(fromButton, at) {
    if (!dialog) buildDialog();
    if (typeof dialog.showModal !== 'function') return;   // very old browsers: the site works without it
    dialog.dataset.returnFocus = fromButton ? 'btn' : '';
    kind = at === 'goal' ? ((read(GOAL) || '').split(':')[0] || 'roadmap') : null;
    if (!dialog.open) dialog.showModal();
    show(at || 'level');
  }

  function choose(id) {
    write(KEY, id);
    write(FOCUS, null);       // picking a level turns the highlighting back on
    apply();
  }

  /* ── the navbar button ────────────────────────────────────────────── */
  function navButton() {
    var bar = document.querySelector('.topbar-actions');
    if (!bar || document.getElementById('lvlBtn')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'lvlBtn';
    b.className = 'theme-toggle lvl-btn';
    b.innerHTML = '<i class="ti ti-school" aria-hidden="true"></i>';
    b.addEventListener('click', function () { open(true); });
    bar.insertBefore(b, bar.firstChild);
    paintButton();
  }
  function paintButton() {
    var b = document.getElementById('lvlBtn');
    if (!b) return;
    var l = current();
    b.setAttribute('aria-label', l ? 'Your level: ' + l.name + '. Change level' : 'Choose your level');
    b.title = l ? 'Your level: ' + l.name : 'Choose your level';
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
  }

  /* ── the progress ring (home page, top right) ─────────────────────── */
  /* For the chosen goal when there is one, otherwise for every lesson on the
     site. Reads the same tf_completed_topics the lessons and roadmaps write. */
  var R = 42, CIRC = 2 * Math.PI * R;

  function ringHost() { return document.querySelector('.topics-section .bento-grid') && document.querySelector('.hero-right'); }

  function ring() {
    var host = ringHost();
    if (!host) return;
    if (read(GOAL)) withGoals(function (g) { drawRing(host, goalOf(g)); });
    else drawRing(host, null);
  }

  function drawRing(host, goal) {
    var old = document.getElementById('lvlRing');
    if (old) old.parentNode.removeChild(old);

    var done = completed(), total, have = 0, i;
    if (goal) {
      var keys = global.TF_GOALS.keys;
      total = goal.t.length;
      for (i = 0; i < goal.t.length; i++) if (done.indexOf(keys[goal.t[i]]) >= 0) have++;
    } else {
      var all = {}, idx = global.TF_SITE_INDEX || [];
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
        '<p class="lvl-ring-meta"><strong>' + have + '</strong> of ' + total + ' lessons done</p>' +
        '<div class="lvl-ring-acts">' +
          (goal ? '<a class="lvl-start" href="' + esc(ROOT + goal.href) + '">' + (have ? 'Continue' : 'Start') +
                    ' <i class="ti ti-arrow-right" aria-hidden="true"></i></a>'
                : '<a class="lvl-start" href="' + esc(ROOT + 'dashboard.html') + '">My progress' +
                    ' <i class="ti ti-arrow-right" aria-hidden="true"></i></a>') +
          '<button type="button" class="lvl-link" data-lvl-act="goal">' + (goal ? 'Change goal' : 'Set a goal') + '</button>' +
        '</div>' +
      '</div>';
    host.insertBefore(el, host.firstChild);

    /* fill the arc on the next frame so it sweeps in */
    var arc = el.querySelector('.lvl-ring-arc');
    var to = (CIRC * (1 - have / total)).toFixed(2);
    (global.requestAnimationFrame || setTimeout)(function () {
      (global.requestAnimationFrame || setTimeout)(function () { arc.setAttribute('stroke-dashoffset', to); });
    });

    /* the home strip's start button follows the goal too */
    var start = goal && document.querySelector('#lvlStriptracks') &&
      document.querySelector('#lvlStriptracks').parentNode.querySelector('.lvl-start');
    if (start) {
      start.setAttribute('href', ROOT + goal.href);
      start.innerHTML = esc((have ? 'Continue: ' : 'Start: ') + goal.name) + ' <i class="ti ti-arrow-right" aria-hidden="true"></i>';
    }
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

  function apply() {
    clear();
    paintButton();
    ring();
    var l = current();
    if (!l) return;

    PAGES.forEach(function (pg) {
      var grids = document.querySelectorAll(pg.grid);
      if (!grids.length) return;
      var cards = {};
      Array.prototype.forEach.call(grids, function (g) {
        Array.prototype.forEach.call(g.querySelectorAll(pg.card), function (c) {
          var k = pg.id(c);
          if (k && !cards[k]) cards[k] = c;
        });
      });
      var wanted = l[pg.key].filter(function (k) { return cards[k]; });
      if (!wanted.length) return;

      var anchor = (pg.before && document.querySelector(pg.before)) || grids[0];
      if (!focusOn()) { anchor.parentNode.insertBefore(offLine(l), anchor); return; }

      wanted.forEach(function (k) { badge(cards[k], l, pg.badgeIn); });
      anchor.parentNode.insertBefore(strip({
        level: l, id: 'lvlStrip' + pg.key, title: pg.title(l), start: pg.start,
        picks: wanted.map(function (k) { return pg.read(cards[k]); })
      }), anchor);
    });
  }

  /* strip and off-line buttons, wherever they are on the page */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lvl-act]');
    if (!b) return;
    var act = b.dataset.lvlAct;
    if (act === 'change') { open(false); return; }
    if (act === 'goal') { open(false, read(GOAL) ? 'goal' : current() ? 'kind' : 'level'); return; }
    write(FOCUS, act === 'off' ? 'off' : null);
    apply();
    var back = document.querySelector('[data-lvl] .lvl-link, #lvlBtn');
    if (back) back.focus();
  });

  /* another tab changed the level: follow it */
  global.addEventListener('storage', function (e) {
    if (!e.key || e.key === KEY || e.key === FOCUS || e.key === GOAL || e.key === DONE) apply();
  });

  function init() {
    injectStyles();
    navButton();
    apply();
    var home = !!document.querySelector('.topics-section .bento-grid');
    if (home && !read(KEY) && !read(ASKED)) open(false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  global.TFLevel = { levels: LEVELS, current: current, open: open, set: choose, goal: function () { return read(GOAL); } };
})(window);
