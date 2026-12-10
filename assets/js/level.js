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
 */
(function (global) {
  'use strict';

  var KEY = 'tf_level';          // the chosen level id
  var ASKED = 'tf_level_asked';  // set once the first-visit question has been answered or skipped
  var FOCUS = 'tf_level_focus';  // 'off' turns the highlighting off without forgetting the level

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

      '@media (max-width: 560px){.lvl-strip{padding:12px}.lvl-picks{grid-template-columns:1fr 1fr;gap:6px}.lvl-pick{padding:9px 10px;gap:8px}.lvl-pick-m{display:none}.lvl-pick-n{white-space:normal;font-size:12.5px;line-height:1.3}.lvl-strip-acts{margin-left:0}}',
      '@media (prefers-reduced-motion: reduce){.lvl-dialog[open]{animation:none}.lvl-opt,.lvl-pick{transition:none}.lvl-opt:hover,.lvl-pick:hover{transform:none}}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = 'tfLevelStyles';
    st.textContent = css;
    document.head.appendChild(st);
  }

  /* ── the picker ───────────────────────────────────────────────────── */
  var dialog = null;

  function buildDialog() {
    dialog = document.createElement('dialog');
    dialog.className = 'lvl-dialog';
    dialog.setAttribute('aria-labelledby', 'lvlTitle');
    dialog.setAttribute('aria-describedby', 'lvlSub');
    dialog.innerHTML =
      '<div class="lvl-in">' +
        '<p class="lvl-eyebrow">Make TechForge yours</p>' +
        '<h2 class="lvl-title" id="lvlTitle">Where are you right now?</h2>' +
        '<p class="lvl-sub" id="lvlSub">We will put what fits you first. Nothing is hidden — the whole site stays one click away, and you can change this any time.</p>' +
        '<ul class="lvl-opts">' + LEVELS.map(function (l) {
          return '<li><button type="button" class="lvl-opt" data-level="' + l.id + '" style="--c:' + l.colour + '" aria-pressed="false">' +
            '<span class="lvl-ico" aria-hidden="true"><i class="ti ' + l.icon + '"></i></span>' +
            '<span class="lvl-txt"><span class="lvl-name">' + esc(l.name) + '</span><span class="lvl-desc">' + esc(l.blurb) + '</span></span>' +
            '<i class="ti ti-circle-check-filled lvl-tick" aria-hidden="true"></i>' +
          '</button></li>';
        }).join('') + '</ul>' +
        '<div class="lvl-foot">' +
          '<span class="lvl-note"><i class="ti ti-lock" aria-hidden="true"></i>Saved on this device only — no account needed.</span>' +
          '<span><button type="button" class="lvl-link" data-act="clear">Clear my level</button>' +
          '<button type="button" class="lvl-link" data-act="skip">Not now</button></span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dialog);

    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) { dialog.close('skip'); return; }   // click on the backdrop
      var opt = e.target.closest && e.target.closest('.lvl-opt');
      if (opt) { choose(opt.dataset.level); dialog.close('chosen'); return; }
      var act = e.target.closest && e.target.closest('[data-act]');
      if (act && act.dataset.act === 'clear') { choose(null); dialog.close('cleared'); return; }
      if (act) dialog.close('skip');
    });
    dialog.addEventListener('close', function () {
      write(ASKED, '1');
      var btn = document.getElementById('lvlBtn');
      if (btn && dialog.dataset.returnFocus === 'btn') btn.focus();
    });
  }

  function open(fromButton) {
    if (!dialog) buildDialog();
    if (typeof dialog.showModal !== 'function') return;   // very old browsers: the site works without it
    var cur = read(KEY);
    Array.prototype.forEach.call(dialog.querySelectorAll('.lvl-opt'), function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.level === cur));
    });
    dialog.querySelector('[data-act="clear"]').hidden = !cur;
    dialog.dataset.returnFocus = fromButton ? 'btn' : '';
    dialog.showModal();
    var first = dialog.querySelector('.lvl-opt[aria-pressed="true"]') || dialog.querySelector('.lvl-opt');
    if (first) first.focus();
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
    write(FOCUS, act === 'off' ? 'off' : null);
    apply();
    var back = document.querySelector('[data-lvl] .lvl-link, #lvlBtn');
    if (back) back.focus();
  });

  /* another tab changed the level: follow it */
  global.addEventListener('storage', function (e) {
    if (e.key === KEY || e.key === FOCUS) apply();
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

  global.TFLevel = { levels: LEVELS, current: current, open: open, set: choose };
})(window);
