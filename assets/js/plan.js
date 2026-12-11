/* TechForge — "Your plan", on the dashboard.
 *
 * The personalised roadmap: the chosen career or roadmap's lessons, spread
 * evenly over the chosen number of days and grouped by week (or by day for a
 * short plan), as a checklist. Ticking a lesson here is the same as ticking it
 * on the lesson or the roadmap — one tf_completed_topics for the whole site.
 * Above it: the day count, days left, active days, and whether the plan is on
 * track. Below it: anything added to the journey from Explore.
 *
 * Everything comes from window.TFLevel (assets/js/level.js) and localStorage.
 * No server, no account — it works offline and from file://.
 */
(function (global) {
  'use strict';

  var DONE = 'tf_completed_topics';
  var sec = document.getElementById('plan');
  if (!sec) return;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(ymd, withYear) {
    var p = ymd.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    var o = { day: 'numeric', month: 'short' };
    if (withYear) o.year = 'numeric';
    return d.toLocaleDateString(undefined, o);
  }
  function done() { try { var d = JSON.parse(localStorage.getItem(DONE) || '[]'); return Array.isArray(d) ? d : []; } catch (e) { return []; } }
  function toggle(key, on) {
    var d = done(), i = d.indexOf(key);
    if (on && i < 0) d.push(key);
    if (!on && i >= 0) d.splice(i, 1);
    try { localStorage.setItem(DONE, JSON.stringify(d)); } catch (e) {}
  }

  function card(inner, cls) { return '<div class="pl-card' + (cls ? ' ' + cls : '') + '">' + inner + '</div>'; }
  function btn(act, label, icon, primary) {
    return '<button type="button" class="' + (primary ? 'pl-go' : 'dbtn') + '" data-pl="' + act + '">' +
      (icon ? '<i class="ti ' + icon + '" aria-hidden="true"></i> ' : '') + label + '</button>';
  }

  function render() {
    var L = global.TFLevel;
    if (!L) return;
    var head = '<h2 id="planH"><i class="ti ti-calendar-check" aria-hidden="true"></i> Your plan</h2>';

    if (!L.personal()) {
      sec.innerHTML = head + card(
        '<p class="pl-lead">Want a plan made for you? Pick your level, a career or roadmap, and how many days to give it — TechForge spreads the lessons over that time and tracks your days here.</p>' +
        '<p class="pl-muted">Or keep exploring the site as it is. Both work fully offline, with no account.</p>' +
        '<div class="pl-acts">' + btn('personalize', 'Personalize my roadmap', 'ti-sparkles', true) + '</div>', 'pl-empty');
      return;
    }
    if (!L.goal()) {
      sec.innerHTML = head + card(
        '<p class="pl-lead">Choose a career or a roadmap to plan.</p>' +
        '<div class="pl-acts">' + btn('goal', 'Choose a goal', 'ti-target-arrow', true) + '</div>', 'pl-empty');
      return;
    }

    L.withGoals(function (g) {
      var goal = L.goalOf(g), p = L.plan();
      if (!goal) {
        sec.innerHTML = head + card('<p class="pl-lead">That goal is no longer on the site. Choose another one.</p>' +
          '<div class="pl-acts">' + btn('goal', 'Choose a goal', 'ti-target-arrow', true) + '</div>', 'pl-empty');
        return;
      }
      var s = L.stats(g, goal, p), R = L.root;

      var top =
        '<div class="pl-head" style="--c:' + goal.colour + '">' +
          '<span class="pl-ico" aria-hidden="true"><i class="ti ' + goal.icon + '"></i></span>' +
          '<div class="pl-title">' +
            '<p class="pl-kind">' + (goal.kind === 'role' ? 'Career goal' : 'Roadmap goal') + '</p>' +
            '<h3>' + esc(goal.name) + '</h3>' +
            (p ? '<p class="pl-muted">' + fmt(p.start, true) + ' → ' + fmt(s.end, true) + ' · ' + p.days + ' days' + (p.rec ? ' (recommended)' : '') + '</p>' : '') +
          '</div>' +
          (p ? '<span class="pl-status" data-st="' + s.status + '">' + esc(s.statusText) + '</span>' : '') +
        '</div>';

      var bar = '<div class="pl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + s.pct + '" aria-label="' + esc(goal.name) + ' progress" aria-valuetext="' + s.have + ' of ' + s.n + ' lessons, ' + s.pct + '%">' +
        '<span style="width:' + s.pct + '%;background:' + goal.colour + '"></span></div>';

      var nums = p ? '<dl class="pl-nums">' +
          num(s.finished ? 'Finished in' : 'Day', s.finished ? s.finished + ' days' : Math.min(s.day, s.days) + ' of ' + s.days) +
          num(s.left >= 0 ? 'Days left' : 'Days over', Math.abs(s.left)) +
          num('Active days', s.active) +
          num('Lessons done', s.have + ' / ' + s.n) +
        '</dl>' : '<dl class="pl-nums">' + num('Lessons done', s.have + ' / ' + s.n) + num('Done', s.pct + '%') + '</dl>';

      var acts = '<div class="pl-acts">' +
        (s.next ? '<a class="pl-go" href="' + esc(R + s.next[2]) + '"><i class="ti ti-player-play" aria-hidden="true"></i> ' +
          (s.have ? 'Continue' : 'Start') + ': ' + esc(s.next[1]) + '</a>' : '') +
        (p ? btn('time', 'Change timeline', 'ti-calendar-cog') : btn('time', 'Set a timeline', 'ti-calendar-plus', !s.next)) +
        btn('goal', 'Change goal', 'ti-target-arrow') +
        btn('explore', 'Explore & add', 'ti-compass') +
        (p ? btn('restart', 'Restart the clock', 'ti-refresh') : '') +
      '</div>';

      var list = p ? schedule(s, goal, R) :
        '<p class="pl-muted">Set a timeline and the lessons below are spread over your days.</p>' + flat(s, R);

      var ex = L.extras().map(function (k) { return L.goalOf(g, k); }).filter(Boolean);
      var extra = ex.length ? '<h3 class="pl-sub">Also on your journey</h3><ul class="pl-extra">' + ex.map(function (o) {
        var st = L.stats(g, o, null);
        return '<li style="--c:' + o.colour + '"><i class="ti ' + o.icon + '" aria-hidden="true"></i>' +
          '<a href="' + esc(R + (st.next ? st.next[2] : o.href)) + '">' + esc(o.name) + '</a>' +
          '<span class="pl-mini" aria-hidden="true"><span style="width:' + st.pct + '%"></span></span>' +
          '<span class="pl-muted">' + st.have + ' / ' + st.n + '</span>' +
          '<button type="button" class="pl-x" data-pl="remove" data-key="' + o.key + '" aria-label="Remove ' + esc(o.name) + ' from my journey"><i class="ti ti-x" aria-hidden="true"></i></button></li>';
      }).join('') + '</ul>' : '';

      sec.innerHTML = head + card(top + bar + nums + acts) + list + extra;
    });
  }

  function num(k, v) { return '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>'; }

  function item(s, i, R, due, today) {
    var L = s.lessons[i], on = done().indexOf(L[0]) >= 0, late = !on && due && due < today;
    return '<li class="pl-item' + (on ? ' pl-done' : '') + (late ? ' pl-late' : '') + '">' +
      '<input type="checkbox" id="pl' + i + '" data-key="' + esc(L[0]) + '"' + (on ? ' checked' : '') + '/>' +
      '<label for="pl' + i + '">' + esc(L[1]) + '</label>' +
      (late ? '<span class="pl-tag">Overdue</span>' : '') +
      '<a class="pl-open" href="' + esc(R + L[2]) + '" aria-label="Open ' + esc(L[1]) + '"><i class="ti ti-arrow-up-right" aria-hidden="true"></i></a>' +
    '</li>';
  }

  /* lessons by week (or by day for a plan of two weeks or less) */
  function schedule(s, goal, R) {
    var byDay = s.days <= 14, groups = [], cur = null, i;
    for (i = 0; i < s.n; i++) {
      var due = s.due(i), gnum = byDay ? due : Math.ceil(due / 7);
      if (!cur || cur.g !== gnum) { cur = { g: gnum, items: [] }; groups.push(cur); }
      cur.items.push({ i: i, due: due });
    }
    var start = s.plan.start, today = s.day, L = global.TFLevel;
    return '<div class="pl-weeks">' + groups.map(function (gr) {
      var from = byDay ? gr.g : (gr.g - 1) * 7 + 1, to = byDay ? gr.g : Math.min(gr.g * 7, s.days);
      var allDone = gr.items.every(function (x) { return done().indexOf(s.lessons[x.i][0]) >= 0; });
      var now = today >= from && today <= to;
      var label = (byDay ? 'Day ' + gr.g : 'Week ' + gr.g) + ' · ' + fmt(L.addDays(start, from - 1)) + (from !== to ? ' – ' + fmt(L.addDays(start, to - 1)) : '');
      var tag = allDone ? '<span class="pl-tag pl-tag-ok">Done</span>' : now ? '<span class="pl-tag pl-tag-now">' + (byDay ? 'Today' : 'This week') + '</span>' : '';
      return '<section class="pl-week' + (now ? ' pl-now' : '') + '" aria-label="' + esc(label) + '">' +
        '<h3>' + esc(label) + tag + '</h3>' +
        '<ul class="pl-list">' + gr.items.map(function (x) { return item(s, x.i, R, x.due, today); }).join('') + '</ul></section>';
    }).join('') + '</div>';
  }
  function flat(s, R) {
    var out = '<ul class="pl-list pl-flat">';
    for (var i = 0; i < s.n; i++) out += item(s, i, R, 0, 0);
    return out + '</ul>';
  }

  sec.addEventListener('change', function (e) {
    var cb = e.target;
    if (!cb.matches || !cb.matches('input[type="checkbox"][data-key]')) return;
    var id = cb.id;
    toggle(cb.dataset.key, cb.checked);
    render();
    var again = document.getElementById(id);
    if (again) again.focus();
  });
  sec.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pl]');
    if (!b || !global.TFLevel) return;
    var L = global.TFLevel, a = b.dataset.pl;
    if (a === 'personalize') L.open(null, 'start');
    else if (a === 'goal') L.open(null, L.goal() ? 'goal' : 'kind');
    else if (a === 'time') L.open(null, 'time');
    else if (a === 'explore') L.openExplore(null);
    else if (a === 'restart') { if (global.confirm('Restart the clock? Day 1 becomes today. Your ticked lessons stay ticked.')) L.restart(); }
    else if (a === 'remove') L.removeExtra(b.dataset.key);
  });

  global.addEventListener('tf-journey', render);
  global.addEventListener('storage', function (e) { if (!e.key || e.key.indexOf('tf_') === 0) render(); });
  if (global.TFLevel) render(); else global.addEventListener('tf-level-ready', render);
})(window);
