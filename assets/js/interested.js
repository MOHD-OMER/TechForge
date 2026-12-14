/* TechForge — Interested.
 *
 * For people exploring as it is: every course roadmap and career roadmap on
 * the site, each with a heart to mark it as interesting. The ones you pick sit
 * at the top as shortcuts. No goal, no timeline, no tracking — just a list
 * you keep. Stored in localStorage (tf_interested), so it works offline.
 */
(function (global) {
  'use strict';

  var STORE = 'tf_interested';
  var L, G, host, filter = 'all', query = '';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function picks() {
    try { var a = JSON.parse(localStorage.getItem(STORE) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function setPicks(a) { try { localStorage.setItem(STORE, JSON.stringify(a)); } catch (e) {} }

  function all() {
    return G.roadmaps.map(function (o) { return { key: 'roadmap:' + o.id, kind: 'Course', o: o }; })
      .concat(G.roles.map(function (o) { return { key: 'role:' + o.id, kind: 'Career', o: o }; }));
  }

  function card(it, mine) {
    var o = it.o, on = mine.indexOf(it.key) >= 0;
    var lessons = (o.t || []).length;
    return '<li class="in-card' + (on ? ' on' : '') + '" style="--c:' + esc(o.colour || 'var(--blue)') + '">' +
      '<span class="in-ico" aria-hidden="true"><i class="ti ' + esc(o.icon || 'ti-route') + '"></i></span>' +
      '<span class="in-t"><a href="' + esc(L.root + o.href) + '">' + esc(o.name) + '</a>' +
        '<small>' + it.kind + ' · ' + lessons + ' lessons' + (o.d ? ' · about ' + L.weeks(o.d).replace(/^about /, '') : '') + '</small></span>' +
      '<button type="button" class="in-heart" data-in="' + esc(it.key) + '" aria-pressed="' + on + '" aria-label="Interested in ' + esc(o.name) + '">' +
        '<i class="ti ti-heart' + (on ? '-filled' : '') + '" aria-hidden="true"></i></button>' +
    '</li>';
  }

  function render(focusKey) {
    if (L.personal() && L.goal()) {
      host.innerHTML = '<div class="in-note"><p>You are following a journey, so the site shows only your course. ' +
        'Other courses and careers are behind <b>Explore Other Careers / Roadmaps</b>.</p>' +
        '<button type="button" class="in-btn" id="inExplore"><i class="ti ti-compass" aria-hidden="true"></i> Explore Other Careers / Roadmaps</button></div>';
      document.getElementById('inExplore').addEventListener('click', function () { L.openExplore('inExplore'); });
      return;
    }
    var mine = picks(), items = all();
    var byKey = {}; items.forEach(function (it) { byKey[it.key] = it; });
    var chosen = mine.map(function (k) { return byKey[k]; }).filter(Boolean);
    var q = query.toLowerCase();
    var shown = items.filter(function (it) {
      return (filter === 'all' || (filter === 'course') === (it.kind === 'Course')) && (!q || it.o.name.toLowerCase().indexOf(q) >= 0);
    });
    host.innerHTML =
      '<section class="in-mine" aria-labelledby="inMineT"><h2 id="inMineT"><i class="ti ti-heart-filled" aria-hidden="true"></i> Your picks <span class="in-n">' + chosen.length + '</span></h2>' +
        (chosen.length ? '<ul class="in-grid">' + chosen.map(function (it) { return card(it, mine); }).join('') + '</ul>'
          : '<p class="in-empty">Nothing yet. Tap the <i class="ti ti-heart" aria-hidden="true"></i> on any course or career below and it will wait for you here.</p>') +
      '</section>' +
      '<section aria-labelledby="inAllT"><h2 id="inAllT"><i class="ti ti-books" aria-hidden="true"></i> All courses and careers</h2>' +
        '<div class="in-tools">' +
          '<div class="in-tabs" role="group" aria-label="Show">' +
            [['all', 'All', items.length], ['course', 'Courses', G.roadmaps.length], ['career', 'Careers', G.roles.length]].map(function (t) {
              return '<button type="button" class="in-tab" data-f="' + t[0] + '" aria-pressed="' + (filter === t[0]) + '">' + t[1] + ' <span>' + t[2] + '</span></button>';
            }).join('') +
          '</div>' +
          '<label class="in-search"><i class="ti ti-search" aria-hidden="true"></i><span class="in-sr">Filter by name</span>' +
            '<input type="search" id="inQ" placeholder="Filter by name" value="' + esc(query) + '" autocomplete="off"/></label>' +
        '</div>' +
        (shown.length ? '<ul class="in-grid">' + shown.map(function (it) { return card(it, mine); }).join('') + '</ul>'
          : '<p class="in-empty">No course or career matches “' + esc(query) + '”.</p>') +
      '</section>' +
      '<p class="in-sr" aria-live="polite" id="inLive"></p>';
    if (focusKey) {
      var b = host.querySelector(focusKey);
      if (b) b.focus();
    }
  }

  function say(t) { var l = document.getElementById('inLive'); if (l) l.textContent = t; }

  document.addEventListener('click', function (e) {
    if (!host) return;
    var h = e.target.closest && e.target.closest('.in-heart');
    if (h && host.contains(h)) {
      var k = h.dataset.in, mine = picks(), i = mine.indexOf(k), name = h.getAttribute('aria-label').replace(/^Interested in /, '');
      if (i >= 0) mine.splice(i, 1); else mine.push(k);
      setPicks(mine);
      render('.in-mine ~ section .in-heart[data-in="' + k + '"]');   // focus stays on that course's heart in the full list
      say(i >= 0 ? name + ' removed from your picks.' : name + ' added to your picks.');
      return;
    }
    var t = e.target.closest && e.target.closest('.in-tab');
    if (t && host.contains(t)) { filter = t.dataset.f; render('.in-tab[data-f="' + filter + '"]'); }
  });
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'inQ') return;
    query = e.target.value;
    var pos = e.target.selectionStart;
    render('#inQ');
    var q = document.getElementById('inQ'); if (q) try { q.setSelectionRange(pos, pos); } catch (x) {}
  });
  global.addEventListener('storage', function (e) { if (host && G && (e.key === STORE || e.key === null)) render(); });

  function boot() {
    host = document.getElementById('interested');
    L = global.TFLevel;
    if (!host || !L) return;
    L.withGoals(function (g) { G = g; render(); });
  }
  if (global.TFLevel) boot(); else global.addEventListener('tf-level-ready', boot);
})(window);
