/* TechForge — World: every course and career as an island.
 *
 * world.html shows the map: the Topic Sea (14 roadmaps) and the Career
 * Archipelago (18 careers), each an island drawn in SVG from its name, with
 * its own colour, landmarks and progress. world.html#g=<key> lands on one
 * island: its modules are regions along a winding route, its lessons are
 * stops — done (a flag), current (a beacon and your ship), ahead, or under
 * fog until their week opens. Built from TF_GOALS and your progress; no
 * images, offline.
 */
(function (global) {
  'use strict';

  var me = document.currentScript;
  var LEARN_V = (me && me.getAttribute('data-learn')) || '0';
  var LEARN_ROOT = (me && me.getAttribute('src') || '').replace(/world\.js(\?.*)?$/, 'learn/');
  function withLearn(pages, fn) {
    var need = {}, T = global.TF_LEARN || { l: {} };
    pages.forEach(function (p) { if (!(T.l && T.l[p])) need[p.split('/')[0]] = 1; });
    var files = Object.keys(need), left = files.length;
    if (!left) return fn();
    files.forEach(function (f) {
      var s = document.createElement('script');
      s.src = LEARN_ROOT + f + '.js?v=' + LEARN_V;
      s.onload = s.onerror = function () { if (!--left) fn(); };
      document.head.appendChild(s);
    });
  }
  var L, G, host, reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rnd(seed) { var x = seed || 1; return function () { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; }; }
  function combat() { try { return JSON.parse(localStorage.getItem('tf_combat') || '{}'); } catch (e) { return {}; } }
  function done() { try { var d = JSON.parse(localStorage.getItem('tf_completed_topics') || '[]'); return Array.isArray(d) ? d : []; } catch (e) { return []; } }

  /* each island's scenery, by subject */
  var SCENE = {
    towers: ['python', 'java', 'cpp', 'javascript', 'typescript', 'backend', 'system-design', 'software-architect', 'cs'],
    crystals: ['aiml', 'data-scientist', 'theory'],
    blocks: ['frontend', 'fullstack', 'mobile-developer', 'game-developer', 'blockchain-developer'],
    domes: ['databases', 'data-analyst', 'data-engineer', 'devops', 'cloud-engineer', 'sre'],
    peaks: ['dsa', 'os', 'networking', 'security', 'security-engineer', 'qa-engineer']
  };
  function sceneOf(id) { for (var k in SCENE) if (SCENE[k].indexOf(id) >= 0) return k; return 'peaks'; }

  /* a smooth island outline from a name: the same name, the same coast */
  function blob(seed, cx, cy, rx, ry, n) {
    var r = rnd(seed), pts = [], i;
    for (i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, k = 0.78 + r() * 0.32;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    var d = '';
    for (i = 0; i < n; i++) {
      var p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      d += (i ? ' Q' : 'M' + ((pts[n - 1][0] + p[0]) / 2).toFixed(1) + ' ' + ((pts[n - 1][1] + p[1]) / 2).toFixed(1) + ' Q') +
        p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ' + m[0].toFixed(1) + ' ' + m[1].toFixed(1);
    }
    return d + 'Z';
  }
  function scenery(kind, seed) {
    var r = rnd(seed + 7), s = '', i, x;
    for (i = 0; i < 3; i++) {
      x = 62 + i * 34 + r() * 10;
      var h = 18 + r() * 16;
      if (kind === 'towers') s += '<rect x="' + x + '" y="' + (80 - h) + '" width="12" height="' + h + '" rx="2" class="wd-s1"/><rect x="' + (x + 3) + '" y="' + (84 - h) + '" width="6" height="3" class="wd-glow"/>';
      else if (kind === 'crystals') s += '<path d="M' + x + ' 82 L' + (x + 7) + ' ' + (80 - h) + ' L' + (x + 14) + ' 82Z" class="wd-s1"/><path d="M' + (x + 7) + ' ' + (80 - h) + ' L' + (x + 10) + ' 82 L' + (x + 14) + ' 82Z" class="wd-glow"/>';
      else if (kind === 'blocks') s += '<rect x="' + x + '" y="' + (80 - h * 0.7) + '" width="12" height="12" class="wd-s1"/><rect x="' + (x + 6) + '" y="' + (74 - h * 0.7) + '" width="9" height="9" class="wd-glow"/>';
      else if (kind === 'domes') s += '<ellipse cx="' + (x + 7) + '" cy="80" rx="10" ry="' + (h * 0.5) + '" class="wd-s1"/><rect x="' + (x + 5) + '" y="' + (78 - h * 0.5) + '" width="4" height="4" class="wd-glow"/>';
      else s += '<path d="M' + (x - 4) + ' 84 L' + (x + 8) + ' ' + (78 - h) + ' L' + (x + 20) + ' 84Z" class="wd-s1"/><path d="M' + (x + 4) + ' ' + (85 - h) + ' L' + (x + 8) + ' ' + (78 - h) + ' L' + (x + 12) + ' ' + (85 - h) + 'Z" class="wd-snow"/>';
    }
    /* two palms on the beach */
    s += '<path d="M44 96 q2 -12 6 -16" class="wd-trunk"/><path d="M50 80 q-8 -2 -12 3 M50 80 q8 -3 11 2 M50 80 q-2 -7 -7 -9" class="wd-leaf"/>';
    s += '<path d="M156 98 q-2 -10 -6 -14" class="wd-trunk"/><path d="M150 84 q-8 -2 -12 3 M150 84 q8 -3 11 2" class="wd-leaf"/>';
    return s;
  }
  function island(o, seed, big) {
    return '<svg class="wd-svg" viewBox="0 0 200 140" aria-hidden="true" style="--c:' + o.colour + '">' +
      '<ellipse cx="100" cy="86" rx="92" ry="44" class="wd-foam"/>' +
      '<path d="' + blob(seed, 100, 84, 84, 40, 11) + '" class="wd-sand"/>' +
      '<path d="' + blob(seed + 3, 100, 80, 70, 30, 9) + '" class="wd-land"/>' +
      scenery(sceneOf(o.id), seed) +
      (big ? '' : '') +
    '</svg>';
  }

  function goals() {
    return {
      sea: G.roadmaps.map(function (o) { return { key: 'roadmap:' + o.id, o: o }; }),
      arch: G.roles.map(function (o) { return { key: 'role:' + o.id, o: o }; })
    };
  }
  function mine() { var m = L.personal() && L.goal(); return m ? [m].concat(L.extras ? L.extras() : []) : []; }
  function wins(key) { var g = (combat().g || {})[key] || {}, n = 0, st = 0; Object.keys(g).forEach(function (k) { if (g[k]) { n++; st += g[k]; } }); return { n: n, stars: st }; }
  function pct(o, key) { var w = wins(key); return o.t.length ? Math.min(100, Math.round(w.stars / (o.t.length * 3) * 100)) : 0; }

  /* ── the map ───────────────────────────────────────────────────────── */
  function card(it, journey) {
    var o = it.o, p = pct(o, it.key), w = wins(it.key), main = journey[0] === it.key, on = journey.indexOf(it.key) >= 0;
    var lock = journey.length && !on;
    var r = rnd(hash(it.key)), tilt = ((r() - 0.5) * 6).toFixed(1), lift = Math.round((r() - 0.5) * 26);
    var tag = main ? '<span class="wd-tag you"><i class="ti ti-sailboat" aria-hidden="true"></i> Your journey</span>'
      : on ? '<span class="wd-tag">On your journey</span>'
      : p >= 100 ? '<span class="wd-tag ok"><i class="ti ti-flag" aria-hidden="true"></i> Conquered</span>'
      : w.n ? '<span class="wd-tag">★ ' + w.stars + ' stars</span>' : '';
    return '<li class="wd-cell" style="--lift:' + lift + 'px;--tilt:' + tilt + 'deg">' +
      '<a class="wd-isle' + (main ? ' main' : '') + (lock ? ' far' : '') + '" href="#g=' + encodeURIComponent(it.key) + '" style="--c:' + o.colour + '">' +
        island(o, hash(it.key)) +
        '<span class="wd-mark" aria-hidden="true"><i class="ti ' + esc(o.icon) + '"></i></span>' +
        (main ? '<span class="wd-ship" aria-hidden="true">⛵</span>' : '') +
        (p >= 100 ? '<span class="wd-flag" aria-hidden="true">🚩</span>' : '') +
        '<span class="wd-name">' + esc(o.name) + '</span>' +
        '<span class="wd-meta">' + (w.n ? w.n + ' levels cleared' : 'Not played yet') + '</span>' +
        tag +
        '<span class="wd-bar" aria-hidden="true"><span style="width:' + p + '%"></span></span>' +
      '</a></li>';
  }
  function renderMap() {
    var g = goals(), j = mine();
    document.title = 'Game Islands — TechForge';
    host.innerHTML =
      '<div class="wd-ocean"><span class="wd-cloud c1" aria-hidden="true"></span><span class="wd-cloud c2" aria-hidden="true"></span>' +
      '<section class="wd-sea" aria-labelledby="wdSeaT"><h2 id="wdSeaT"><i class="ti ti-compass" aria-hidden="true"></i> The Topic Sea <small>' + g.sea.length + ' islands</small></h2>' +
        '<ul class="wd-grid">' + g.sea.map(function (it) { return card(it, j); }).join('') + '</ul></section>' +
      '<section class="wd-sea" aria-labelledby="wdArchT"><h2 id="wdArchT"><i class="ti ti-briefcase" aria-hidden="true"></i> The Career Archipelago <small>' + g.arch.length + ' islands</small></h2>' +
        '<ul class="wd-grid">' + g.arch.map(function (it) { return card(it, j); }).join('') + '</ul></section>' +
      '</div>';
  }

  /* ── one island: its game zone ────────────────────────────────────────
     Only games: the course's Code Combat missions (one per lesson quiz) as
     a route of levels, every fifth a boss. A level opens when the one before
     it is won (and, on a journey, when its week is open). Lessons and
     roadmaps stay in their own sections. */
  var MODES = [
    ['battle', 'ti-swords', 'Code Combat', 'Answer to fire — clear each level', true],
    ['boss', 'ti-skull', 'Boss Rush', 'Timed bosses, harder each round', false],
    ['endless', 'ti-infinity', 'Endless Survival', 'Waves until your shields fall', false],
    ['predict', 'ti-terminal-2', 'Output Prediction', 'What does this code print?', false]
  ];
  function renderIsland(key) {
    var o = L.goalOf(G, key);
    if (!o) { location.hash = ''; return renderMap(); }
    var j = mine(), onJ = j.indexOf(key) >= 0, gt = onJ ? L.gate(G, o) : null;
    var cb = (combat().g || {})[key] || {}, T = (global.TF_LEARN && global.TF_LEARN.l) || {}, levels = [];
    o.t.forEach(function (li, pos) {
      var les = G.lessons[li], d = T[les[2]];
      if (d && d.q && d.q.length) levels.push({ key: les[0], title: les[1], stars: cb[les[0]] || 0, week: j.length && !onJ ? 'this course on your journey' : gt && !gt.ok[pos] ? (gt.at[pos] ? gt.at[pos].label : 'a later week') : '' });
    });
    var won = 0, total = 0, open = true, cur = -1;
    levels.forEach(function (lv, i) {
      total += 3; won += lv.stars;
      lv.st = lv.stars ? 'done' : (!open || lv.week) ? 'fog' : 'now';
      if (lv.st === 'now') { if (cur < 0) cur = i; else lv.st = 'fog'; }
      if (!lv.stars) open = false;              // the next level waits for this one
    });
    var cleared = levels.filter(function (lv) { return lv.stars; }).length;
    var stops = levels.map(function (lv, i) {
      var boss = (i + 1) % 5 === 0 || i === levels.length - 1;
      var ic = lv.st === 'done' ? 'ti-flag-filled' : lv.st === 'fog' ? 'ti-lock' : boss ? 'ti-skull' : 'ti-swords';
      var sub = lv.st === 'done' ? '<span class="wd-stars" aria-hidden="true">' + '★'.repeat(lv.stars) + '<s>' + '★'.repeat(3 - lv.stars) + '</s></span>'
        : lv.st === 'fog' ? (lv.week ? 'Opens with ' + esc(lv.week) : 'Win level ' + i + ' to open') : 'Ready — tap to battle';
      var label = '<span class="wd-dot"><i class="ti ' + ic + '" aria-hidden="true"></i>' + (lv.st === 'now' ? '<span class="wd-ship sm" aria-hidden="true">⛵</span>' : '') + '</span>' +
        '<span class="wd-lab"><b>' + (boss ? 'Boss · ' : '') + 'Level ' + (i + 1) + '</b><small>' + esc(lv.title) + '</small><small>' + sub + '</small></span>';
      var href = L.root + 'code-combat.html#g=' + encodeURIComponent(key) + '&l=' + encodeURIComponent(lv.key);
      var aria = 'Level ' + (i + 1) + (boss ? ', boss' : '') + ': ' + lv.title + (lv.stars ? ', ' + lv.stars + ' of 3 stars' : lv.st === 'now' ? ', ready' : '');
      return '<li class="wd-stop ' + lv.st + (boss ? ' boss' : '') + ' ' + ['l0', 'l1', 'l2', 'l1'][i % 4] + '">' + (lv.st === 'fog'
        ? '<span class="wd-node" aria-disabled="true">' + label + '</span>'
        : '<a class="wd-node" href="' + esc(href) + '" aria-label="' + esc(aria) + '"' + (lv.st === 'now' ? ' aria-current="step"' : '') + '>' + label + '</a>') + '</li>';
    }).join('');
    var modes = MODES.map(function (m) {
      return m[4]
        ? '<a class="wd-mode on" href="' + esc(L.root + 'code-combat.html#g=' + encodeURIComponent(key)) + '"><i class="ti ' + m[1] + '" aria-hidden="true"></i><b>' + m[2] + '</b><small>' + m[3] + '</small></a>'
        : '<span class="wd-mode" aria-disabled="true"><i class="ti ' + m[1] + '" aria-hidden="true"></i><b>' + m[2] + '</b><small>' + m[3] + '</small><em>Coming soon</em></span>';
    }).join('');
    document.title = o.name + ' Island — TechForge Games';
    host.innerHTML =
      '<div class="wd-ocean wd-one" style="--c:' + o.colour + '">' +
        '<a class="wd-back" href="#"><i class="ti ti-arrow-left" aria-hidden="true"></i> All islands</a>' +
        '<header class="wd-ihead"><div class="wd-hero">' + island(o, hash(key)) + '<span class="wd-mark big" aria-hidden="true"><i class="ti ' + esc(o.icon) + '"></i></span></div>' +
          '<div><p class="wd-kick">Game island</p><h2 id="wdIsleT">' + esc(o.name) + '</h2>' +
          '<p class="wd-sub">' + levels.length + ' levels · ' + cleared + ' cleared · ' + won + ' of ' + total + ' stars' + (L.streak ? ' · 🔥 ' + L.streak() + '-day streak' : '') + '</p>' +
          '<span class="wd-bar big" aria-hidden="true"><span style="width:' + (total ? Math.round(won / total * 100) : 0) + '%"></span></span>' +
          (cur >= 0 ? '<div class="wd-acts"><a class="wd-btn" href="' + esc(L.root + 'code-combat.html#g=' + encodeURIComponent(key) + '&l=' + encodeURIComponent(levels[cur].key)) + '"><i class="ti ti-rocket" aria-hidden="true"></i> Play level ' + (cur + 1) + '</a></div>' : '') +
        '</div></header>' +
        (j.length && !onJ ? '<p class="wd-note"><i class="ti ti-lock" aria-hidden="true"></i> You are following a journey. Add ' + esc(o.name) + ' to your courses (Explore Other Careers / Roadmaps) to play this island.</p>' : '<section class="wd-modes" aria-label="Game modes">' + modes + '</section>') +
        (levels.length ? '<div class="wd-trail"><svg class="wd-path" aria-hidden="true"></svg><section class="wd-region" aria-label="Levels"><ol class="wd-route">' + stops + '</ol></section></div>'
          : '<p class="wd-sub">No levels on this island yet.</p>') +
      '</div>';
    trail();
    var h = document.getElementById('wdIsleT'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    global.scrollTo(0, 0);
  }
  /* the dotted route from stop to stop */
  function trail() {
    var box = host.querySelector('.wd-trail'), svg = box && box.querySelector('.wd-path');
    if (!svg) return;
    var b = box.getBoundingClientRect(), pts = Array.prototype.map.call(box.querySelectorAll('.wd-dot'), function (el) {
      var r = el.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2];
    });
    svg.setAttribute('width', box.offsetWidth); svg.setAttribute('height', box.offsetHeight);
    if (pts.length < 2) { svg.innerHTML = ''; return; }
    var d = 'M' + pts[0][0] + ' ' + pts[0][1], dn = box.querySelectorAll('.wd-stop.done').length, ddone = d;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], c = pts[i], my = (a[1] + c[1]) / 2, seg = ' C' + a[0] + ' ' + my + ' ' + c[0] + ' ' + my + ' ' + c[0] + ' ' + c[1];
      d += seg; if (i <= dn) ddone += seg;
    }
    svg.innerHTML = '<path d="' + d + '" class="wd-way"/>' + (dn > 1 ? '<path d="' + ddone + '" class="wd-way done"/>' : '');
  }

  function route() {
    var m = /^#g=(.+)$/.exec(global.location.hash);
    if (!m) return renderMap();
    var key = decodeURIComponent(m[1]), o = L.goalOf(G, key);
    if (!o) return renderIsland(key);
    withLearn(o.t.map(function (i) { return G.lessons[i][2]; }), function () { renderIsland(key); });
  }
  var rq = 0;
  global.addEventListener('resize', function () { cancelAnimationFrame(rq); rq = requestAnimationFrame(trail); });

  function boot() {
    host = document.getElementById('world');
    L = global.TFLevel;
    if (!host || !L) return;
    L.withGoals(function (g) { G = g; route(); });
    global.addEventListener('hashchange', route);
    global.addEventListener('tf-level-ready', function () { if (G) route(); });
  }
  if (global.TFLevel) boot(); else global.addEventListener('tf-level-ready', boot, { once: true });
})(window);
