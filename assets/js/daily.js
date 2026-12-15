/* TechForge — Daily: the streak, today's challenge and the Revise deck.
 *
 * The streak and the deck live in assets/js/level.js (TFLevel), so a lesson
 * quiz or Code Combat feeds them from any page. This page shows them:
 *   - a flame with your streak, your best, and the last four weeks
 *   - one question a day, the same for the whole day, from your course
 *   - the Revise deck: questions you missed, back after 1, 3 and 7 days
 * Everything is in localStorage, offline.
 */
(function (global) {
  'use strict';

  var me = document.currentScript;
  var LEARN_V = (me && me.getAttribute('data-learn')) || '0';
  var LEARN_ROOT = (me && me.getAttribute('src') || '').replace(/daily\.js(\?.*)?$/, 'learn/');
  var CHAL = 'tf_daily';
  var reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var L, G, host, queue = [], qi = 0, session = { right: 0, done: 0 };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function jget(k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function say(t) { var l = document.getElementById('dyLive'); if (l) { l.textContent = ''; setTimeout(function () { l.textContent = t; }, 30); } }

  function loadLearn(page, fn) {
    var T = global.TF_LEARN;
    if (T && T.l && T.l[page]) return fn();
    var s = document.createElement('script');
    s.src = LEARN_ROOT + page.split('/')[0] + '.js?v=' + LEARN_V;
    s.onload = s.onerror = fn;
    document.head.appendChild(s);
  }

  /* ── today's challenge: the same question all day ─────────────────── */
  function pool() {
    var key = L.personal() && L.goal(), goal = key && L.goalOf(G, key);
    if (goal) {
      var gt = L.gate(G, goal);
      var open = goal.t.filter(function (i, pos) { return gt.ok[pos]; });
      return { name: goal.name, idx: open.length ? open : goal.t.slice(0, 3) };
    }
    return { name: 'all of TechForge', idx: G.lessons.map(function (l, i) { return i; }) };
  }
  function challenge(fn) {
    var p = pool(), day = L.today(), start = hash(day) % p.idx.length, tries = 0;
    (function next() {
      if (tries >= Math.min(p.idx.length, 12)) return fn(null, p);
      var les = G.lessons[p.idx[(start + tries++) % p.idx.length]];
      loadLearn(les[2], function () {
        var d = global.TF_LEARN && global.TF_LEARN.l[les[2]];
        if (!d || !d.q || !d.q.length) return next();
        var q = d.q[hash(day + les[0]) % d.q.length];
        fn({ q: q[0], o: q[1], a: q[2], t: les[1], h: les[2] }, p);
      });
    })();
  }

  /* ── page ──────────────────────────────────────────────────────────── */
  function calendar() {
    var days = L.activity(), t = L.today(), out = '', i;
    var since = Object.keys(days).sort()[0] || t;            // before your first day nothing was missed
    var dow = (new Date().getDay() + 6) % 7;                 // Monday first
    var first = L.addDays(t, -(21 + dow));
    var names = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    out += '<div class="dy-cal" role="img" aria-label="Your last four weeks: ' + countIn(first, t) + ' active days">';
    for (i = 0; i < 7; i++) out += '<span class="dy-dow" aria-hidden="true">' + names[i] + '</span>';
    for (i = 0; i < 28; i++) {
      var d = L.addDays(first, i), st = d > t ? 'future' : days[d] ? 'done' : d === t ? 'today' : d < since ? 'before' : 'miss';
      out += '<span class="dy-day ' + st + '" title="' + d + (st === 'done' ? ' · practised' : st === 'miss' ? ' · missed' : '') + '">' +
        (st === 'done' ? '<i class="ti ti-flame" aria-hidden="true"></i>' : st === 'miss' ? '<i class="ti ti-x" aria-hidden="true"></i>' : '') + '</span>';
    }
    return out + '</div>';
  }
  function countIn(a, b) { var n = 0, days = L.activity(); Object.keys(days).forEach(function (d) { if (d >= a && d <= b) n++; }); return n; }

  function hero() {
    var n = L.streak(), best = L.best(), done = !!L.activity()[L.today()];
    var msg = done ? (n >= 7 ? 'On fire. See you tomorrow!' : 'Done for today — come back tomorrow to grow it.')
      : n ? 'Practise today to keep your ' + n + '-day streak alive.' : 'Answer one question to light your first flame.';
    return '<section class="dy-hero' + (done ? ' lit' : '') + '" aria-labelledby="dyStreakT">' +
      '<div class="dy-flame" aria-hidden="true"><i class="ti ti-flame"></i></div>' +
      '<div class="dy-num"><h2 id="dyStreakT"><b id="dyN">' + n + '</b> day streak</h2>' +
        '<p>' + msg + '</p><p class="dy-best"><i class="ti ti-trophy" aria-hidden="true"></i> Best: ' + best + (best === 1 ? ' day' : ' days') + '</p>' +
        (n ? '<button type="button" class="dy-btn dy-share" id="dyShare"><i class="ti ti-share" aria-hidden="true"></i> Share my streak</button>' : '') + '</div>' +
      calendar() +
    '</section>';
  }

  function qBlock(c, id, label) {
    return '<p class="dy-src">' + label + ' · <a href="' + esc(L.root + c.h) + '">' + esc(c.t) + '</a></p>' +
      '<p class="dy-q" id="' + id + 'Q">' + esc(c.q) + '</p>' +
      '<div class="dy-opts" role="group" aria-labelledby="' + id + 'Q">' + c.o.map(function (o, k) {
        return '<button type="button" class="dy-opt" data-k="' + k + '"><kbd aria-hidden="true">' + (k + 1) + '</kbd><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>';
  }

  function renderChallenge(c, p) {
    var box = document.getElementById('dyChal');
    var done = jget(CHAL, {})[L.today()];
    if (!c) { box.innerHTML = '<h2><i class="ti ti-bolt" aria-hidden="true"></i> Today\'s challenge</h2><p class="dy-empty">No question is ready today. Open a lesson and take its quiz.</p>'; return; }
    box.innerHTML = '<h2><i class="ti ti-bolt" aria-hidden="true"></i> Today\'s challenge <small>from ' + esc(p.name) + '</small></h2>' +
      '<div class="dy-card" data-c="chal">' + qBlock(c, 'dyC', 'One question a day') + '<div class="dy-fb" id="dyCFb"></div></div>';
    var card = box.querySelector('.dy-card');
    card._c = c;
    if (done) show(card, c, done.k, true);
  }

  function show(card, c, k, quiet) {
    var btns = card.querySelectorAll('.dy-opt'), ok = k === c.a;
    btns.forEach(function (b, j) {
      b.disabled = true;
      if (j === c.a) b.classList.add('right');
      else if (j === k) b.classList.add('wrong');
    });
    var fb = card.querySelector('.dy-fb');
    fb.innerHTML = ok
      ? '<p class="ok"><i class="ti ti-circle-check" aria-hidden="true"></i> Right! Today counts towards your streak.</p>'
      : '<p class="no"><i class="ti ti-bulb" aria-hidden="true"></i> The answer is <b>' + esc(c.o[c.a]) + '</b>. It is in your Revise deck for tomorrow.</p>';
    if (!quiet) burst(card, ok);
  }

  /* ── the Revise deck ───────────────────────────────────────────────── */
  function cards() {
    var d = L.deck(), t = L.today(), all = Object.keys(d.cards).map(function (id) { var c = d.cards[id]; c.id = id; return c; });
    return {
      due: all.filter(function (c) { return c.due <= t; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; }),
      later: all.filter(function (c) { return c.due > t; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; }),
      mastered: d.mastered || 0
    };
  }
  function renderRevise() {
    var box = document.getElementById('dyRev'), c = cards();
    var stats = '<div class="dy-stats">' +
      '<span class="due"><b>' + c.due.length + '</b> due now</span>' +
      '<span><b>' + c.later.length + '</b> coming back</span>' +
      '<span class="mast"><b>' + c.mastered + '</b> mastered</span></div>';
    var head = '<h2><i class="ti ti-brain" aria-hidden="true"></i> Revise</h2>' +
      '<p class="dy-sub">Every question you miss — in a lesson quiz, in Code Combat or here — comes back after <b>1</b>, <b>3</b> and <b>7</b> days. Get it right three times and it is mastered.</p>' + stats;
    if (!c.due.length) {
      var nxt = c.later[0];
      box.innerHTML = head + '<div class="dy-clear"><i class="ti ti-confetti" aria-hidden="true"></i><p>' +
        (session.done ? 'Deck cleared — ' + session.right + ' of ' + session.done + ' right this round.' : c.later.length ? 'Nothing due today.' : 'Your deck is empty.') + '</p>' +
        '<p class="dy-sub">' + (nxt ? 'Next card is due on ' + nxt.due + '.' : 'Miss a question anywhere and it will turn up here.') + '</p></div>' +
        (c.later.length ? '<details class="dy-list"><summary>Cards coming back (' + c.later.length + ')</summary><ul>' + c.later.map(function (x) {
          return '<li><span>' + esc(x.q) + '</span><small>' + x.due + ' · step ' + (x.box + 1) + ' of 3</small></li>';
        }).join('') + '</ul></details>' : '');
      return;
    }
    queue = c.due; qi = 0;
    box.innerHTML = head + '<div class="dy-card" data-c="rev" id="dyRevCard"></div>';
    nextCard();
  }
  function nextCard() {
    var card = document.getElementById('dyRevCard');
    if (!card) return;
    if (qi >= queue.length) { renderRevise(); return; }
    var c = queue[qi];
    card.innerHTML = '<div class="dy-prog" aria-hidden="true"><span style="width:' + Math.round(qi / queue.length * 100) + '%"></span></div>' +
      qBlock(c, 'dyR', 'Card ' + (qi + 1) + ' of ' + queue.length + ' · step ' + (c.box + 1) + ' of 3') + '<div class="dy-fb"></div>';
    card._c = c;
  }

  /* a small reward: a ring of sparks from the card */
  function burst(card, ok) {
    if (reduce) return;
    var b = document.createElement('span');
    b.className = 'dy-burst ' + (ok ? 'ok' : 'no');
    for (var i = 0; i < 12; i++) { var s = document.createElement('i'); s.style.setProperty('--a', (i * 30) + 'deg'); b.appendChild(s); }
    card.appendChild(b);
    setTimeout(function () { b.remove(); }, 900);
  }

  function answer(card, k) {
    var c = card._c;
    if (!c || card.querySelector('.dy-opt[disabled]')) return;
    var ok = k === c.a;
    if (card.dataset.c === 'chal') {
      var d = jget(CHAL, {}); d[L.today()] = { k: k, ok: ok }; jset(CHAL, d);
      L.practice({ q: c.q, o: c.o, a: c.a, t: c.t, h: c.h, src: 'daily' }, ok);
      show(card, c, k);
      say(ok ? 'Right! Your streak is ' + L.streak() + ' days.' : 'Not quite. The answer is ' + c.o[c.a] + '. Added to your Revise deck.');
      refreshTop();
      renderRevise();
      return;
    }
    var r = L.reviewCard(c.id, ok);
    session.done++; if (ok) session.right++;
    show(card, c, k, true);
    burst(card, ok);
    var fb = card.querySelector('.dy-fb');
    fb.innerHTML = (ok
      ? '<p class="ok"><i class="ti ti-circle-check" aria-hidden="true"></i> ' + (r.result === 'mastered' ? 'Mastered! This one won\'t come back.' : 'Right! Back on ' + r.due + ' to make it stick.') + '</p>'
      : '<p class="no"><i class="ti ti-refresh" aria-hidden="true"></i> The answer is <b>' + esc(c.o[c.a]) + '</b>. It comes back tomorrow.</p>') +
      '<button type="button" class="dy-btn" data-next><i class="ti ti-arrow-right" aria-hidden="true"></i> ' + (qi + 1 < queue.length ? 'Next card' : 'Finish') + '</button>';
    fb.querySelector('[data-next]').focus({ preventScroll: true });
    say(ok ? (r.result === 'mastered' ? 'Mastered.' : 'Right.') : 'Not quite. The answer is ' + c.o[c.a] + '.');
    refreshTop();
  }
  function refreshTop() {
    var h = document.querySelector('.dy-hero');
    if (h) { var tmp = document.createElement('div'); tmp.innerHTML = hero(); h.replaceWith(tmp.firstChild); }
  }

  document.addEventListener('click', function (e) {
    if (!host) return;
    var o = e.target.closest && e.target.closest('.dy-opt');
    if (o && host.contains(o)) return answer(o.closest('.dy-card'), +o.dataset.k);
    if (e.target.closest && e.target.closest('#dyShare')) {
      var k = L.streak(), m = L.deck().mastered || 0;
      return L.shareCard({ kicker: 'Learning streak', big: '🔥 ' + k, title: k + '-Day Learning Streak', sub: 'Best ' + L.best() + ' days · ' + m + ' questions mastered',
        text: '🔥 I am on a ' + k + '-day learning streak', accent: '#fb923c', file: 'techforge-streak-' + k, alt: k + '-day learning streak on TechForge' }, 'dyShare');
    }
    var n = e.target.closest && e.target.closest('[data-next]');
    if (n && host.contains(n)) { qi++; nextCard(); var f = document.querySelector('#dyRevCard .dy-opt'); if (f) f.focus({ preventScroll: true }); }
  });
  document.addEventListener('keydown', function (e) {
    if (!host || !/^[1-4]$/.test(e.key) || e.target.matches('input,textarea,select')) return;
    var card = document.querySelector('#dyRevCard .dy-opt:not([disabled])') ? document.getElementById('dyRevCard')
      : document.querySelector('.dy-card[data-c="chal"] .dy-opt:not([disabled])') ? document.querySelector('.dy-card[data-c="chal"]') : null;
    var b = card && card.querySelectorAll('.dy-opt')[+e.key - 1];
    if (b) b.click();
  });

  function boot() {
    host = document.getElementById('daily');
    L = global.TFLevel;
    if (!host || !L) return;
    L.withGoals(function (g) {
      G = g;
      host.innerHTML = hero() +
        '<div class="dy-grid"><section class="dy-panel" id="dyChal" aria-label="Today\'s challenge"><p class="dy-empty">Loading today\'s question…</p></section>' +
        '<section class="dy-panel" id="dyRev" aria-label="Revise"></section></div>' +
        '<p class="dy-sr" aria-live="polite" id="dyLive"></p>';
      renderRevise();
      challenge(renderChallenge);
    });
  }
  if (global.TFLevel) boot(); else global.addEventListener('tf-level-ready', boot);
})(window);
