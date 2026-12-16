/* TechForge — Code Combat.
 *
 * A space battle played with the questions already in the lessons: every
 * mission is a lesson of the course (in the journey's order, only from weeks
 * that are open), every enemy one of that lesson's own quiz questions, and the
 * answers are the weapons — the right one fires a rocket, a wrong one lets the
 * enemy hit your shield and shows the right answer.
 *
 * Nothing new is written for it: the questions come from assets/js/learn/
 * (generated from the lessons by tools/build-goals.mjs), the course and its
 * open weeks from window.TFLevel. Scores and stars live in localStorage
 * (tf_combat), so it works offline like the rest of the site.
 */
(function (global) {
  'use strict';

  var me = document.currentScript;
  var LEARN_V = (me && me.getAttribute('data-learn')) || '0';
  var LEARN_ROOT = (me && me.getAttribute('src') || '').replace(/combat\.js(\?.*)?$/, 'learn/');
  var STORE = 'tf_combat';
  var PER_MISSION = 5, HULL = 3;
  var reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var ACH = [
    ['first', 'ti-rocket', 'First strike', 'Destroy your first enemy'],
    ['combo5', 'ti-flame', 'Combo ×5', 'Five right answers in a row'],
    ['flawless', 'ti-shield-check', 'Flawless', 'Clear a mission without a hit'],
    ['comeback', 'ti-heart-bolt', 'Close call', 'Clear a mission on your last shield'],
    ['five', 'ti-planet', 'Sector sweep', 'Clear five missions'],
    ['ace', 'ti-trophy', 'Ace pilot', '3 stars on every open mission']
  ];

  /* ── storage ─────────────────────────────────────────────────────────── */
  function load() {
    try { var d = JSON.parse(localStorage.getItem(STORE) || '{}'); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; }
  }
  function save(d) { try { localStorage.setItem(STORE, JSON.stringify(d)); } catch (e) {} }
  function db() {
    var d = load();
    d.score = +d.score || 0; d.best = +d.best || 0;
    d.ach = d.ach && typeof d.ach === 'object' ? d.ach : {};
    d.g = d.g && typeof d.g === 'object' ? d.g : {};
    return d;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ── the course and its missions ─────────────────────────────────────── */
  var L, G, host, S = null;

  function journeyKeys() {
    return [L.goal()].concat(L.extras()).filter(function (k) { return k && L.goalOf(G, k); });
  }
  function allGoals() {
    return G.roadmaps.map(function (o) { return 'roadmap:' + o.id; }).concat(G.roles.map(function (o) { return 'role:' + o.id; }));
  }
  function pickKey() {
    var on = journeyKeys(), h = (global.location.hash.match(/g=([^&]+)/) || [])[1];
    h = h && decodeURIComponent(h);
    var pool = on.length ? on : allGoals();
    if (h && pool.indexOf(h) >= 0) return h;
    var t = L.tab();
    if (t && on.indexOf(t) >= 0) return t;
    return on[0] || null;
  }

  function withLearn(pages, fn) {
    var need = {}, T = global.TF_LEARN || { l: {} };
    pages.forEach(function (p) { if (!(T.l && T.l[p])) need[p.split('/')[0]] = 1; });
    var files = Object.keys(need), left = files.length;
    if (!left) { fn(); return; }
    files.forEach(function (f) {
      var s = document.createElement('script');
      s.src = LEARN_ROOT + f + '.js?v=' + LEARN_V;
      s.onload = s.onerror = function () { if (!--left) fn(); };
      document.head.appendChild(s);
    });
  }

  function missions(key, fn) {
    var goal = L.goalOf(G, key), onJourney = journeyKeys().indexOf(key) >= 0;
    var gt = onJourney ? L.gate(G, goal) : null;
    var pages = goal.t.map(function (i) { return G.lessons[i][2]; });
    withLearn(pages, function () {
      var T = global.TF_LEARN || { l: {} }, list = [];
      goal.t.forEach(function (i, pos) {
        var les = G.lessons[i], d = T.l && T.l[les[2]];
        if (!d || !d.q || !d.q.length) return;   // lessons without a quiz have no enemies
        list.push({
          key: les[0], title: les[1], href: les[2], q: d.q,
          locked: !!gt && !gt.ok[pos], week: gt && gt.at[pos] ? gt.at[pos].label : ''
        });
      });
      fn(goal, list, onJourney);
    });
  }

  /* ── page ────────────────────────────────────────────────────────────── */
  function stars(n, of) {
    var s = '';
    for (var i = 0; i < (of || 3); i++) s += '<i class="ti ti-star' + (i < n ? '-filled on' : '') + '" aria-hidden="true"></i>';
    return s;
  }

  function render() {
    var key = pickKey(), on = journeyKeys();
    if (!key) {   // no course yet: pick any (explore) or choose one first
      host.innerHTML = picker(allGoals(), null, true);
      return;
    }
    host.innerHTML = '<p class="cc-loading" role="status">Loading your missions…</p>';
    missions(key, function (goal, list, onJourney) {
      var d = db(), mine = d.g[key] || {};
      var open = list.filter(function (m) { return !m.locked; });
      var cleared = open.filter(function (m) { return mine[m.key]; }).length;
      S = { key: key, goal: goal, list: list, onJourney: onJourney };
      host.style.setProperty('--gc', goal.colour || 'var(--blue)');
      host.innerHTML =
        '<section class="cc-top" aria-label="Course and stats">' +
          picker(on.length ? on : allGoals(), key, !on.length) +
          '<dl class="cc-stats">' +
            '<div><dt>Score</dt><dd id="ccScore">' + d.score + '</dd></div>' +
            '<div><dt>Best combo</dt><dd>' + d.best + '</dd></div>' +
            '<div><dt>Missions</dt><dd>' + cleared + '<small> / ' + open.length + '</small></dd></div>' +
          '</dl>' +
          sfx.controls() +
        '</section>' +
        '<section class="cc-game" id="ccGame" aria-label="Battle">' +
          '<div class="cc-arena"><canvas id="ccCanvas" aria-hidden="true"></canvas>' +
            '<div class="cc-hud" aria-hidden="true"><span id="ccHull"></span><span id="ccCombo"></span></div>' +
            '<div class="cc-over" id="ccOver"></div>' +
          '</div>' +
          '<div class="cc-console" id="ccConsole">' + intro(open, list) + '</div>' +
          '<p class="cc-sr" aria-live="polite" id="ccLive"></p>' +
        '</section>' +
        '<section class="cc-map" aria-labelledby="ccMapT">' +
          '<h2 id="ccMapT"><i class="ti ti-map-2" aria-hidden="true"></i> Missions — ' + esc(goal.name) + '</h2>' +
          (list.length ? '<ol class="cc-ms">' + list.map(function (m, i) {
            var st = mine[m.key] || 0;
            return '<li class="cc-m' + (m.locked ? ' lk' : st ? ' done' : '') + '">' +
              (m.locked
                ? '<span class="cc-m-n" aria-hidden="true"><i class="ti ti-lock"></i></span><span class="cc-m-t">' + esc(m.title) +
                  '<small>Opens with ' + esc(m.week) + ' of your journey</small></span>'
                : '<button type="button" class="cc-m-b" data-cc="play" data-i="' + i + '"><span class="cc-m-n">' + (i + 1) + '</span>' +
                  '<span class="cc-m-t">' + esc(m.title) + '<small>' + Math.min(PER_MISSION, m.q.length) + ' enemies</small></span>' +
                  '<span class="cc-m-s" role="img" aria-label="' + st + ' of 3 stars">' + stars(st) + '</span></button>') +
              '</li>';
          }).join('') + '</ol>' : '<p class="cc-empty">This course has no lesson quizzes yet.</p>') +
        '</section>' +
        '<section class="cc-ach" aria-labelledby="ccAchT"><h2 id="ccAchT"><i class="ti ti-award" aria-hidden="true"></i> Achievements</h2><ul>' +
          ACH.map(function (a) {
            var got = !!d.ach[a[0]];
            return '<li class="' + (got ? 'got' : '') + '"><i class="ti ' + a[1] + '" aria-hidden="true"></i><b>' + esc(a[2]) + '</b><span>' + esc(a[3]) + '</span>' +
              '<em>' + (got ? 'Unlocked' : 'Locked') + '</em></li>';
          }).join('') + '</ul></section>';
      arena.start(document.getElementById('ccCanvas'), goal.colour);
      hud();
    });
  }

  function picker(keys, cur, explore) {
    var opts = keys.map(function (k) {
      var o = L.goalOf(G, k);
      return '<option value="' + esc(k) + '"' + (k === cur ? ' selected' : '') + '>' + esc(o.name) + '</option>';
    }).join('');
    return '<div class="cc-pick"><label for="ccGoal">' + (explore ? 'Course' : 'Your course') + '</label>' +
      '<select id="ccGoal">' + (cur ? '' : '<option value="">Choose a course…</option>') + opts + '</select></div>';
  }

  function intro(open, list) {
    if (!list.length) return '<p>No missions here yet.</p>';
    if (!open.length) return '<p class="cc-msg"><i class="ti ti-lock" aria-hidden="true"></i> Your missions open with your journey\'s weeks. Unlock a week to start.</p>';
    var d = db(), mine = d.g[S.key] || {}, next = 0;
    for (var i = 0; i < S.list.length; i++) if (!S.list[i].locked && !mine[S.list[i].key]) { next = i; break; }
    /* sent from an island stop (world.html): #g=<course>&l=<lesson> launches that lesson's mission */
    var want = (global.location.hash.match(/[&#]l=([^&]+)/) || [])[1];
    if (want) for (var w = 0; w < S.list.length; w++) if (S.list[w].key === decodeURIComponent(want) && !S.list[w].locked) { next = w; break; }
    return '<div class="cc-intro"><p class="cc-kicker">Ready, pilot</p>' +
      '<p>Each enemy is a question from your lessons. Pick the right answer — click it or press <kbd>1</kbd>–<kbd>4</kbd> — to fire. A wrong one costs a shield.</p>' +
      '<button type="button" class="cc-btn" data-cc="play" data-i="' + next + '"><i class="ti ti-rocket" aria-hidden="true"></i> Launch: ' + esc(S.list[next].title) + '</button></div>';
  }

  /* ── a mission ───────────────────────────────────────────────────────── */
  var M = null;

  function play(i) {
    var m = S.list[i];
    if (!m || m.locked) return;
    M = {
      i: i, m: m, hull: HULL, combo: 0, hits: 0, misses: 0, busy: false,
      qs: shuffle(m.q).slice(0, PER_MISSION).map(function (q) {
        var o = q[1].map(function (t, k) { return { t: t, ok: k === q[2] }; });
        return { text: q[0], opts: o };   // the lesson's order: some answers say "both first and third"
      }),
      at: 0
    };
    document.getElementById('ccOver').innerHTML = '';
    sfx.play('launch'); sfx.mission(true);
    arena.reset();
    hud();
    ask(true);
    document.getElementById('ccGame').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function ask(first) {
    var q = M.qs[M.at], last = M.at === M.qs.length - 1;
    arena.spawn(last);
    var c = document.getElementById('ccConsole');
    c.innerHTML =
      '<div class="cc-q">' +
        '<p class="cc-kicker">Mission ' + (M.i + 1) + ' · ' + esc(M.m.title) + ' · enemy ' + (M.at + 1) + ' of ' + M.qs.length + (last ? ' — <b>boss</b>' : '') + '</p>' +
        '<pre class="cc-code" id="ccQ"><span aria-hidden="true">&gt; </span>' + esc(q.text) + '</pre>' +
        '<div class="cc-opts" role="group" aria-labelledby="ccQ">' + q.opts.map(function (o, k) {
          return '<button type="button" class="cc-opt" data-cc="ans" data-k="' + k + '"><kbd aria-hidden="true">' + (k + 1) + '</kbd><code>' + esc(o.t) + '</code></button>';
        }).join('') + '</div>' +
      '</div>';
    M.busy = false;
    if (!first) say('Enemy ' + (M.at + 1) + ' of ' + M.qs.length + '. ' + q.text);
    var b = c.querySelector('.cc-opt'); if (b) b.focus({ preventScroll: true });
  }

  function answer(k) {
    if (!M || M.busy) return;
    var q = M.qs[M.at], o = q.opts[k];
    if (!o) return;
    M.busy = true;
    var btns = document.querySelectorAll('.cc-opt');
    btns.forEach(function (b, j) {
      b.disabled = true;
      if (q.opts[j].ok) b.classList.add('ok');
      else if (j === k) b.classList.add('bad');
    });
    var d = db();
    if (o.ok) {
      M.combo++; M.hits++;
      var pts = 100 + (M.combo - 1) * 25;
      d.score += pts; d.best = Math.max(d.best, M.combo);
      award(d, 'first');
      if (M.combo >= 5) award(d, 'combo5');
      save(d);
      say('Hit! Enemy destroyed. Plus ' + pts + ' points.');
      buzz(30);
      sfx.play('shoot', M.combo);
      arena.fire(pts, function () { M.at++; hud(); next(); });
      document.getElementById('ccScore').textContent = d.score;
      var bc = document.querySelectorAll('.cc-stats dd')[1]; if (bc) bc.textContent = d.best;
    } else {
      M.combo = 0; M.misses++; M.hull--; M.at++;   // that enemy escapes; the next one comes in
      var right = q.opts.filter(function (x) { return x.ok; })[0];
      if (L.practice) L.practice({ q: q.text, o: q.opts.map(function (x) { return x.t; }), a: q.opts.indexOf(right), t: M.m.title, h: M.m.href, src: 'combat' }, false);
      say('Missed. The right answer was: ' + right.t + '. Shield ' + M.hull + ' of ' + HULL + ' left.');
      buzz([60, 50, 60]);
      sfx.play('laser');
      arena.hit(function () {
        arena.escape();
        hud();
        var c = document.getElementById('ccConsole');
        var box = document.createElement('div');
        box.className = 'cc-fix';
        box.innerHTML = '<p><i class="ti ti-bulb" aria-hidden="true"></i> Right answer: <code>' + esc(right.t) + '</code></p>' +
          '<button type="button" class="cc-btn" data-cc="next">' + (M.hull ? 'Continue' : 'See result') + ' <i class="ti ti-arrow-right" aria-hidden="true"></i></button>';
        c.appendChild(box);
        box.querySelector('button').focus({ preventScroll: true });
      });
    }
    hud();
  }

  function next() {
    if (!M.hull) return end(false);
    if (M.at >= M.qs.length) return end(true);
    ask(false);
  }

  function end(won) {
    var d = db(), st = 0;
    if (won) {
      st = M.misses === 0 ? 3 : M.misses === 1 ? 2 : 1;
      var g = d.g[S.key] = d.g[S.key] || {};
      g[M.m.key] = Math.max(g[M.m.key] || 0, st);
      if (st === 3) award(d, 'flawless');
      if (M.hull === 1) award(d, 'comeback');
      var all = 0, three = 0, open = 0;
      Object.keys(d.g).forEach(function (gk) { Object.keys(d.g[gk]).forEach(function () { all++; }); });
      S.list.forEach(function (m) { if (!m.locked) { open++; if ((g[m.key] || 0) === 3) three++; } });
      if (all >= 5) award(d, 'five');
      if (open && three === open) award(d, 'ace');
      d.score += st * 50;
      save(d);
    }
    var nxt = -1;
    for (var i = M.i + 1; i < S.list.length; i++) if (!S.list[i].locked) { nxt = i; break; }
    var over = document.getElementById('ccOver');
    over.innerHTML = '<div class="cc-card ' + (won ? 'win' : 'lose') + '">' +
      '<p class="cc-big">' + (won ? 'Mission cleared!' : 'Shields down') + '</p>' +
      (won ? '<p class="cc-stars" role="img" aria-label="' + st + ' of 3 stars">' + stars(st) + '</p><p>+' + (st * 50) + ' bonus</p>'
           : '<p>' + M.hits + ' of ' + M.qs.length + ' enemies destroyed.</p>') +
      '</div>';
    document.getElementById('ccConsole').innerHTML =
      '<div class="cc-end"><p class="cc-kicker">' + esc(M.m.title) + '</p>' +
      '<p>' + (won ? 'You destroyed ' + M.hits + ' of ' + M.qs.length + ' enemies' + (M.misses ? ' and took ' + M.misses + (M.misses === 1 ? ' hit.' : ' hits.') : ' without a scratch.')
                   : 'Review the lesson and try again — the questions come back in a new order.') + '</p>' +
      '<div class="cc-acts">' +
        (won && nxt >= 0 ? '<button type="button" class="cc-btn" data-cc="play" data-i="' + nxt + '"><i class="ti ti-rocket" aria-hidden="true"></i> Next: ' + esc(S.list[nxt].title) + '</button>' : '') +
        '<button type="button" class="cc-btn ' + (won && nxt >= 0 ? 'ghost' : '') + '" data-cc="play" data-i="' + M.i + '"><i class="ti ti-refresh" aria-hidden="true"></i> ' + (won ? 'Replay' : 'Try again') + '</button>' +
        '<a class="cc-btn ghost" href="' + esc(L.root + M.m.href) + '"><i class="ti ti-book" aria-hidden="true"></i> Review the lesson</a>' +
        (won && L.shareCard ? '<button type="button" class="cc-btn ghost" id="ccShare" data-cc="share" data-st="' + st + '" data-n="' + (M.i + 1) + '" data-t="' + esc(M.m.title) + '"><i class="ti ti-share" aria-hidden="true"></i> Share</button>' : '') +
      '</div></div>';
    say(won ? 'Mission cleared with ' + st + ' of 3 stars.' : 'Shields down. Mission failed.');
    sfx.mission(false);
    if (L.markActive) L.markActive();
    setTimeout(function () { sfx.play(won ? 'win' : 'lose'); }, 150);
    refreshMap(d);
    var f = document.querySelector('#ccConsole .cc-btn'); if (f) f.focus({ preventScroll: true });
    M = null;
  }

  function refreshMap(d) {
    var mine = d.g[S.key] || {}, open = 0, cleared = 0;
    S.list.forEach(function (m, i) {
      if (m.locked) return;
      open++; if (mine[m.key]) cleared++;
      var b = document.querySelector('.cc-m-b[data-i="' + i + '"]');
      if (!b) return;
      var st = mine[m.key] || 0, s = b.querySelector('.cc-m-s');
      s.innerHTML = stars(st); s.setAttribute('aria-label', st + ' of 3 stars');
      b.parentNode.classList.toggle('done', !!st);
    });
    var dd = document.querySelectorAll('.cc-stats dd');
    if (dd[1]) dd[1].textContent = d.best;
    if (dd[2]) dd[2].innerHTML = cleared + '<small> / ' + open + '</small>';
    document.getElementById('ccScore').textContent = d.score;
    var achs = document.querySelectorAll('.cc-ach li');
    ACH.forEach(function (a, i) {
      if (d.ach[a[0]] && achs[i] && !achs[i].classList.contains('got')) { achs[i].classList.add('got'); achs[i].querySelector('em').textContent = 'Unlocked'; }
    });
  }

  function award(d, id) {
    if (d.ach[id]) return;
    d.ach[id] = L.today ? L.today() : 1;
    var a = ACH.filter(function (x) { return x[0] === id; })[0];
    toast(a);
    setTimeout(function () { sfx.play('badge'); }, 900);
  }

  function toast(a) {
    var t = document.createElement('div');
    t.className = 'cc-toast';
    t.setAttribute('role', 'status');
    t.innerHTML = '<i class="ti ' + a[1] + '" aria-hidden="true"></i><span><b>Achievement unlocked</b>' + esc(a[2]) + '</span>';
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('out'); }, 2600);
    setTimeout(function () { t.remove(); }, 3100);
  }

  function hud() {
    var h = document.getElementById('ccHull'), c = document.getElementById('ccCombo');
    if (!h) return;
    var hull = M ? M.hull : HULL, s = '';
    for (var i = 0; i < HULL; i++) s += '<i class="ti ti-shield' + (i < hull ? '-filled' : '') + '"></i>';
    h.innerHTML = s;
    c.textContent = M && M.combo > 1 ? 'COMBO ×' + M.combo : '';
  }

  /* a short buzz on phones that can: a hit, or two for a miss */
  /* ── sound ─────────────────────────────────────────────────────────────
     Every sound is made here with the Web Audio API — no audio files, so it
     works offline. Quiet by design: short effects and a soft synth loop
     under them. Volume, mute and music are kept in tf_combat_audio. */
  var sfx = (function () {
    var KEY = 'tf_combat_audio', ac = null, master = null, musicBus = null, timer = null, step = 0, nextT = 0;
    var set = (function () { try { return Object.assign({ vol: 0.6, mute: false, music: true }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { vol: 0.6, mute: false, music: true }; } })();
    function keep() { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) {} }
    function ctx() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
      var A = global.AudioContext || global.webkitAudioContext;
      if (!A) return null;
      ac = new A();
      master = ac.createGain(); master.connect(ac.destination);
      musicBus = ac.createGain(); musicBus.gain.value = 0.22; musicBus.connect(master);
      level();
      return ac;
    }
    function level() { if (master) master.gain.setTargetAtTime(set.mute ? 0 : set.vol * 0.5, ac.currentTime, 0.03); }
    function on() { return !set.mute && set.vol > 0 && ctx(); }
    /* one shaped tone: type, start and end pitch, length, loudness */
    function tone(type, f0, f1, dur, vol, at, bus) {
      var t = (at || ac.currentTime), o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t);
      if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(bus || master); o.start(t); o.stop(t + dur + 0.05);
    }
    /* filtered noise: whooshes and explosions */
    function noise(dur, vol, from, to, at) {
      var t = at || ac.currentTime, n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      var src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = b; f.type = 'lowpass';
      f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(master); src.start(t);
    }
    var fx = {
      launch: function () { var t = ac.currentTime; tone('triangle', 330, 660, 0.12, 0.25, t); tone('triangle', 495, 990, 0.16, 0.2, t + 0.09); },
      shoot: function (combo) { var up = Math.min(combo || 0, 6) * 40; noise(0.5, 0.35, 900, 3500); tone('sawtooth', 180 + up, 900 + up * 2, 0.4, 0.09); },
      boom: function (big) { noise(big ? 1.1 : 0.7, big ? 0.9 : 0.7, big ? 1800 : 2400, 60); tone('sine', big ? 110 : 140, 35, big ? 0.8 : 0.5, 0.5); },
      laser: function () { tone('square', 1400, 220, 0.35, 0.08); },
      damage: function () { noise(0.35, 0.45, 600, 80); tone('square', 120, 55, 0.3, 0.16); },
      right: function () { var t = ac.currentTime; tone('sine', 880, 880, 0.12, 0.12, t); tone('sine', 1320, 1320, 0.18, 0.1, t + 0.07); },
      win: function () { var t = ac.currentTime; [523, 659, 784, 1047].forEach(function (f, i) { tone('triangle', f, f, i === 3 ? 0.6 : 0.18, 0.22, t + i * 0.12); }); tone('sine', 1568, 1568, 0.6, 0.06, t + 0.36); },
      lose: function () { var t = ac.currentTime; [392, 330, 262, 196].forEach(function (f, i) { tone('triangle', f, f * 0.97, 0.3, 0.18, t + i * 0.16); }); },
      badge: function () { var t = ac.currentTime; tone('sine', 1047, 1047, 0.2, 0.14, t); tone('sine', 1568, 1568, 0.35, 0.12, t + 0.1); }
    };
    function play(name, arg) { if (on() && fx[name]) try { fx[name](arg); } catch (e) {} }

    /* the music: a slow minor loop, bass and a soft arpeggio, scheduled ahead */
    var CH = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]];   // Am F C G
    var BEAT = 0.3;
    function tick() {
      while (nextT < ac.currentTime + 0.25) {
        var ch = CH[Math.floor(step / 8) % 4], i = step % 8;
        if (i === 0 || i === 4) tone('triangle', ch[0] / 2, ch[0] / 2, BEAT * 3.6, 0.5, nextT, musicBus);
        tone('sine', ch[[0, 1, 2, 1, 2, 1, 0, 2][i]] * 2, null, BEAT * 0.9, 0.16, nextT, musicBus);
        nextT += BEAT; step++;
      }
    }
    function music(want) {
      if (want && set.music && on() && !timer && !document.hidden) {
        nextT = ac.currentTime + 0.05;
        timer = setInterval(tick, 100);
      } else if ((!want || !set.music || set.mute) && timer) { clearInterval(timer); timer = null; }
    }
    var playing = false;   // a mission is on, so the music may run
    document.addEventListener('visibilitychange', function () { if (document.hidden) music(false); else if (playing) music(true); });

    function controls() {
      return '<div class="cc-audio" role="group" aria-label="Game sound">' +
        '<button type="button" class="cc-snd" data-snd="mute" aria-pressed="' + set.mute + '" aria-label="Mute game sound"><i class="ti ti-volume' + (set.mute ? '-off' : '') + '" aria-hidden="true"></i></button>' +
        '<label class="cc-vol"><span class="cc-sr">Volume</span><input type="range" min="0" max="100" step="5" value="' + Math.round(set.vol * 100) + '" data-snd="vol"/></label>' +
        '<button type="button" class="cc-snd" data-snd="music" aria-pressed="' + set.music + '" aria-label="Background music"><i class="ti ti-music' + (set.music ? '' : '-off') + '" aria-hidden="true"></i></button>' +
      '</div>';
    }
    function paint() {
      var m = document.querySelector('[data-snd="mute"]'), u = document.querySelector('[data-snd="music"]'), v = document.querySelector('[data-snd="vol"]');
      if (m) { m.setAttribute('aria-pressed', set.mute); m.innerHTML = '<i class="ti ti-volume' + (set.mute ? '-off' : '') + '" aria-hidden="true"></i>'; }
      if (u) { u.setAttribute('aria-pressed', set.music); u.innerHTML = '<i class="ti ti-music' + (set.music ? '' : '-off') + '" aria-hidden="true"></i>'; }
      if (v) v.value = Math.round(set.vol * 100);
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-snd]');
      if (!b) return;
      if (b.dataset.snd === 'mute') set.mute = !set.mute;
      else set.music = !set.music;
      keep(); paint(); ctx(); level();
      music(playing);
      if (!set.mute) play('right');
    });
    document.addEventListener('input', function (e) {
      if (!e.target.matches || !e.target.matches('[data-snd="vol"]')) return;
      set.vol = e.target.value / 100;
      if (set.vol > 0 && set.mute) { set.mute = false; paint(); }
      keep(); ctx(); level(); music(playing);
    });
    document.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-snd="vol"]')) play('right'); });
    return {
      play: play, controls: controls,
      mission: function (on) { playing = on; music(on); },
      state: function () { return { vol: set.vol, mute: set.mute, music: set.music, running: !!timer }; }
    };
  })();
  global.TFCombatSound = sfx;   // for tests

  function buzz(p) { if (!reduce && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }
  function say(t) { var l = document.getElementById('ccLive'); if (l) { l.textContent = ''; setTimeout(function () { l.textContent = t; }, 30); } }

  /* ── the arena (canvas) ──────────────────────────────────────────────── */
  var arena = (function () {
    var cv, cx, W = 0, H = 0, dpr = 1, raf = 0, t0 = 0;
    var starsL = [], parts = [], pops = [], shots = [], rings = [];
    var you = { x: 0, y: 0, flash: 0 }, foe = null, shake = 0, tint = '#4d9ef7', beam = null;

    function size() {
      if (!cv) return;
      var r = cv.parentNode.getBoundingClientRect();
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      W = Math.max(280, r.width);
      H = W < 640 ? Math.round(Math.min(190, Math.max(150, W * 0.44))) : Math.max(200, Math.min(320, Math.round(W * 0.42)));   // a phone keeps it short so the answers fit under it
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      you.x = Math.max(60, W * 0.14); you.y = H * 0.55;
      if (foe) { foe.tx = W * 0.8; foe.y = H * 0.45; }
      starsL = [];
      for (var i = 0; i < 90; i++) starsL.push({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * 0.9 + 0.1 });
    }
    function colour(c) {   // resolve a CSS colour such as var(--green) to a value the canvas can use
      var p = document.createElement('span'); p.style.color = c; p.style.display = 'none';
      document.body.appendChild(p);
      var v = getComputedStyle(p).color; p.remove();
      return v || '#4d9ef7';
    }
    function start(el, col) {
      cv = el; cx = cv.getContext('2d');
      tint = col ? colour(col) : '#4d9ef7';
      if (/^rgb\((\d+), (\d+), (\d+)\)$/.test(tint)) {   // the light theme's colours are dark: brighten for the night sky
        var m = tint.match(/\d+/g).map(Number);
        if (m[0] + m[1] + m[2] < 200) tint = '#4d9ef7';
      }
      size(); reset();
      cancelAnimationFrame(raf);
      t0 = performance.now();
      raf = requestAnimationFrame(loop);
    }
    function escape() { if (foe) { foe.tx = W + 120; } }
    function reset() { foe = null; parts = []; pops = []; shots = []; rings = []; beam = null; shake = 0; }
    function spawn(boss) {
      foe = { x: W + 80, tx: W * 0.8, y: H * 0.45, boss: boss, r: boss ? 34 : 24, alive: true, dying: 0, hue: Math.random() * 360, ph: Math.random() * 6 };
    }
    function fire(pts, done) {
      if (!foe) { done(); return; }
      var n = 1;
      shots.push({ kind: 'rocket', x: you.x + 26, y: you.y, t: 0, dur: reduce ? 0.25 : 0.55, from: { x: you.x + 26, y: you.y }, done: function () {
        if (!--n) {
          boom(foe.x, foe.y, foe.boss);
          sfx.play('boom', foe.boss);
          pops.push({ x: foe.x, y: foe.y - 30, t: 0, s: '+' + pts });
          foe.alive = false; foe.dying = 1;
          setTimeout(done, reduce ? 250 : 750);
        }
      } });
    }
    function hit(done) {
      if (!foe) { done(); return; }
      beam = { t: 0, dur: reduce ? 0.2 : 0.4 };
      setTimeout(function () {
        you.flash = 1; shake = reduce ? 0 : 7;
        sfx.play('damage');
        for (var i = 0; i < (reduce ? 6 : 18); i++) parts.push(p(you.x + 10, you.y, '#f87171', 3));
        setTimeout(done, reduce ? 150 : 350);
      }, reduce ? 200 : 400);
    }
    function p(x, y, c, sp) {
      var a = Math.random() * Math.PI * 2, v = (Math.random() * 0.8 + 0.2) * sp * 60;
      return { x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: c, r: Math.random() * 2.5 + 1 };
    }
    function boom(x, y, big) {
      var n = reduce ? 14 : big ? 90 : 55, cols = ['#fbbf24', '#fb923c', '#f87171', '#fde68a', tint];
      for (var i = 0; i < n; i++) parts.push(p(x, y, cols[i % cols.length], big ? 5 : 4));
      rings.push({ x: x, y: y, t: 0 });
      if (!reduce) shake = big ? 14 : 9;
    }

    function ship(x, y, col, flame, t) {
      cx.save(); cx.translate(x, y);
      if (flame) {   // engine
        var f = 14 + Math.sin(t * 40) * 4;
        var g = cx.createLinearGradient(-18 - f, 0, -14, 0);
        g.addColorStop(0, 'rgba(34,211,238,0)'); g.addColorStop(1, 'rgba(165,243,252,.95)');
        cx.fillStyle = g; cx.beginPath(); cx.moveTo(-14, -6); cx.lineTo(-18 - f, 0); cx.lineTo(-14, 6); cx.fill();
      }
      cx.shadowColor = col; cx.shadowBlur = 16;
      cx.fillStyle = '#0f1b2e'; cx.strokeStyle = col; cx.lineWidth = 2;
      cx.beginPath(); cx.moveTo(26, 0); cx.lineTo(-6, -10); cx.lineTo(-16, -22); cx.lineTo(-12, -6); cx.lineTo(-16, 0);
      cx.lineTo(-12, 6); cx.lineTo(-16, 22); cx.lineTo(-6, 10); cx.closePath(); cx.fill(); cx.stroke();
      cx.shadowBlur = 0; cx.fillStyle = col;
      cx.beginPath(); cx.ellipse(6, 0, 7, 3.5, 0, 0, Math.PI * 2); cx.fill();
      cx.restore();
    }
    function enemy(e, t) {
      var c = 'hsl(' + e.hue + ',85%,62%)', r = e.r, y = e.y + Math.sin(t * 2 + e.ph) * 8;
      e.dy = y;
      cx.save(); cx.translate(e.x, y);
      cx.shadowColor = c; cx.shadowBlur = e.boss ? 26 : 16;
      cx.fillStyle = '#1a0f22'; cx.strokeStyle = c; cx.lineWidth = 2;
      cx.beginPath();
      cx.moveTo(-r, 0); cx.lineTo(-r * 0.3, -r * 0.55); cx.lineTo(r * 0.5, -r * 0.9); cx.lineTo(r * 0.35, -r * 0.25);
      cx.lineTo(r * 0.75, 0); cx.lineTo(r * 0.35, r * 0.25); cx.lineTo(r * 0.5, r * 0.9); cx.lineTo(-r * 0.3, r * 0.55); cx.closePath();
      cx.fill(); cx.stroke();
      cx.shadowBlur = 0;
      cx.fillStyle = c; cx.globalAlpha = 0.6 + Math.sin(t * 6) * 0.4;
      cx.beginPath(); cx.arc(-r * 0.15, 0, r * 0.18, 0, Math.PI * 2); cx.fill();
      cx.globalAlpha = 1;
      if (e.boss) { cx.font = '700 10px ' + 'JetBrains Mono, monospace'; cx.fillStyle = c; cx.textAlign = 'center'; cx.fillText('BOSS', 0, -r - 10); }
      cx.restore();
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!cv || !cv.isConnected) { cancelAnimationFrame(raf); return; }
      var dt = Math.min(0.05, (now - t0) / 1000), t = now / 1000; t0 = now;
      var sx = 0, sy = 0;
      if (shake > 0) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; shake = Math.max(0, shake - dt * 40); }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var bg = cx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#050816'); bg.addColorStop(1, '#0b1226');
      cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
      // nebula
      var nb = cx.createRadialGradient(W * 0.7, H * 0.3, 0, W * 0.7, H * 0.3, W * 0.5);
      nb.addColorStop(0, 'rgba(167,139,250,.10)'); nb.addColorStop(1, 'rgba(167,139,250,0)');
      cx.fillStyle = nb; cx.fillRect(0, 0, W, H);
      cx.translate(sx, sy);
      // stars
      starsL.forEach(function (s) {
        if (!reduce) { s.x -= s.z * 40 * dt; if (s.x < 0) { s.x = W; s.y = Math.random() * H; } }
        cx.fillStyle = 'rgba(226,232,244,' + (0.25 + s.z * 0.6) + ')';
        cx.fillRect(s.x, s.y, s.z * 2, s.z * 2);
      });
      // you
      var yy = you.y + Math.sin(t * 2.2) * 5;
      ship(you.x, yy, '#22d3ee', true, t);
      if (you.flash > 0) {
        cx.strokeStyle = 'rgba(248,113,113,' + you.flash + ')'; cx.lineWidth = 3;
        cx.beginPath(); cx.arc(you.x + 4, yy, 34, 0, Math.PI * 2); cx.stroke();
        you.flash = Math.max(0, you.flash - dt * 2.5);
      }
      // enemy
      if (foe) {
        if (foe.alive) {
          foe.x += (foe.tx - foe.x) * Math.min(1, dt * (reduce ? 20 : 3));
          enemy(foe, t);
        }
      }
      // enemy beam
      if (beam && foe) {
        beam.t += dt;
        var k = Math.min(1, beam.t / beam.dur), fy = foe.dy || foe.y;
        cx.strokeStyle = 'rgba(248,113,113,' + (1 - k * 0.5) + ')'; cx.lineWidth = 3 + Math.sin(t * 50) * 1.5;
        cx.shadowColor = '#f87171'; cx.shadowBlur = 14;
        cx.beginPath(); cx.moveTo(foe.x - foe.r, fy); cx.lineTo(foe.x - foe.r + (you.x + 30 - foe.x + foe.r) * k, fy + (yy - fy) * k); cx.stroke();
        cx.shadowBlur = 0;
        if (beam.t > beam.dur + 0.25) beam = null;
      }
      // rockets
      shots = shots.filter(function (s) {
        s.t += dt;
        var k = Math.min(1, s.t / s.dur), e = k * k * (3 - 2 * k), tx = foe ? foe.x : W, ty = foe ? (foe.dy || foe.y) : H / 2;
        var x = s.from.x + (tx - s.from.x) * e, y = s.from.y + (ty - s.from.y) * e - Math.sin(k * Math.PI) * 40;
        if (!reduce) for (var i = 0; i < 2; i++) parts.push({ x: x - 6, y: y, vx: -30 - Math.random() * 40, vy: (Math.random() - 0.5) * 30, life: 0.7, c: 'rgba(203,213,225,.6)', r: 2.5 });
        cx.save(); cx.translate(x, y);
        cx.rotate(Math.atan2(ty - s.from.y - Math.cos(k * Math.PI) * 40 * Math.PI, tx - s.from.x) * 0.2);
        cx.shadowColor = '#fbbf24'; cx.shadowBlur = 14;
        cx.fillStyle = '#fde68a'; cx.beginPath(); cx.moveTo(10, 0); cx.lineTo(-6, -4); cx.lineTo(-6, 4); cx.closePath(); cx.fill();
        cx.fillStyle = '#fb923c'; cx.beginPath(); cx.moveTo(-6, -3); cx.lineTo(-14 - Math.random() * 6, 0); cx.lineTo(-6, 3); cx.fill();
        cx.restore();
        if (k >= 1) { s.done(); return false; }
        return true;
      });
      // shockwaves
      rings = rings.filter(function (r) {
        r.t += dt;
        cx.strokeStyle = 'rgba(253,230,138,' + Math.max(0, 1 - r.t * 1.6) + ')'; cx.lineWidth = 3;
        cx.beginPath(); cx.arc(r.x, r.y, 10 + r.t * 160, 0, Math.PI * 2); cx.stroke();
        if (r.t < 0.15) { cx.fillStyle = 'rgba(255,255,255,' + (0.5 - r.t * 3) + ')'; cx.fillRect(-sx, -sy, W, H); }
        return r.t < 0.7;
      });
      // particles
      parts = parts.filter(function (q) {
        q.life -= dt * 1.4; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.97; q.vy *= 0.97;
        if (q.life <= 0) return false;
        cx.globalAlpha = Math.max(0, q.life); cx.fillStyle = q.c;
        cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, Math.PI * 2); cx.fill();
        cx.globalAlpha = 1;
        return true;
      });
      // score popups
      pops = pops.filter(function (q) {
        q.t += dt;
        cx.globalAlpha = Math.max(0, 1 - q.t); cx.fillStyle = '#fde68a';
        cx.font = '800 20px JetBrains Mono, monospace'; cx.textAlign = 'center';
        cx.fillText(q.s, q.x, q.y - q.t * 40);
        cx.globalAlpha = 1;
        return q.t < 1;
      });
    }

    global.addEventListener('resize', function () { size(); });
    return { start: start, reset: reset, spawn: spawn, fire: fire, hit: hit, escape: escape };
  })();

  /* ── events ──────────────────────────────────────────────────────────── */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-cc]');
    if (!b || !host || !host.contains(b)) return;
    var a = b.dataset.cc;
    if (a === 'play') play(+b.dataset.i);
    else if (a === 'ans') answer(+b.dataset.k);
    else if (a === 'next') { b.disabled = true; next(); }
    else if (a === 'share') {
      var st = +b.dataset.st, course = (L.goalOf(G, S.key) || {}).name || '', d = db();
      L.shareCard({ kicker: 'Code Combat · ' + course, big: '⭐'.repeat(st) + '☆'.repeat(3 - st), title: 'I cleared ' + course + ' Mission ' + b.dataset.n,
        sub: b.dataset.t + ' · score ' + d.score + (L.streak && L.streak() ? ' · 🔥 ' + L.streak() + '-day streak' : ''),
        text: '🚀 I cleared ' + course + ' Mission ' + b.dataset.n + ' ' + '⭐'.repeat(st), accent: '#a78bfa', file: 'techforge-mission-' + b.dataset.n,
        alt: 'Cleared ' + course + ' Mission ' + b.dataset.n + ' with ' + st + ' of 3 stars' }, 'ccShare');
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'ccGoal' || !e.target.value) return;
    M = null;
    history.replaceState(null, '', '#g=' + encodeURIComponent(e.target.value));
    var on = journeyKeys();
    if (on.indexOf(e.target.value) >= 0) L.tab(e.target.value);
    render();
    var s = document.getElementById('ccGoal'); if (s) s.focus();
  });
  document.addEventListener('keydown', function (e) {
    if (!M || M.busy || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target.tagName;
    if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') return;
    var n = +e.key;
    if (n >= 1 && n <= 4 && document.querySelector('.cc-opt[data-k="' + (n - 1) + '"]')) { e.preventDefault(); answer(n - 1); }
  });

  function boot() {
    host = document.getElementById('cc');
    L = global.TFLevel;
    if (!host || !L) return;
    L.withGoals(function (g) { G = g; render(); });
  }
  if (global.TFLevel) boot(); else global.addEventListener('tf-level-ready', boot);
})(window);
