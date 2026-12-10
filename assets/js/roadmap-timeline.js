/* Roadmap timeline renderer.
 *
 * Reads the same #rgGraph JSON block the flow chart used, so the data stays a
 * single validated source (scripts/validate-graphs.mjs still gates it) and the
 * generator in tools/build-roadmaps.mjs needs no changes.
 *
 * Shape of the render: spine nodes become numbered steps down a central line;
 * whatever hangs off a step — its page sections on a topic roadmap, its
 * optional detours on a career path — becomes that card's bullet list.
 *
 * Classic script, not a module: these pages must open from disk, and ES modules
 * are blocked over file:// (origin null).
 */
(function (global) {
  'use strict';

  /* Colour follows the band, not the step. PRODUCT.md principle 3: the accent
     is wayfinding, so the hue answers "which phase am I in", rather than just
     making the page stripy. */
  var BAND_COLOURS = [
    'var(--cyan)', 'var(--blue)', 'var(--purple)', 'var(--green)',
    'var(--amber)', 'var(--teal)', 'var(--orange)', 'var(--red)',
  ];

  /* ── completion ───────────────────────────────────────────────────────
     A roadmap you cannot tick off is a table of contents. Ticks read and write
     the same tf_completed_topics the lesson pages and the dashboard already
     use, so marking a step here moves the dashboard's numbers too.

     A page's progress key is not derivable from its path — system-design/cdn
     .html is sd/cdn, programming/javascript/dom.html is js/dom — so the
     generated site index carries the real one, and this maps href to it. */
  var topicByPath = null;

  function siteRoot() {
    /* the logo always points at the site root, at whatever depth this page is,
       which beats counting ../ segments ourselves and works over file:// */
    var logo = document.querySelector('.tb-logo');
    var href = logo ? logo.getAttribute('href') : 'index.html';
    return new URL(href.replace(/index\.html$/, ''), global.location.href).href;
  }

  function topicOf(href) {
    if (!href) return null;
    if (topicByPath === null) {
      topicByPath = {};
      (global.TF_SITE_INDEX || []).forEach(function (e) {
        if (e.path && e.topic) topicByPath[e.path] = e.topic;
      });
    }
    var abs, root = siteRoot();
    try { abs = new URL(href.split('#')[0], global.location.href).href; } catch (e) { return null; }
    if (abs.indexOf(root) !== 0) return null;
    return topicByPath[decodeURIComponent(abs.slice(root.length))] || null;
  }

  function progress() {
    return global.TFProgress || { all: function () { return []; },
      is: function () { return false; }, toggle: function () { return false; } };
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* Walk the `after` chain so steps appear in teaching order rather than
     whatever order the JSON happens to list them in. */
  function orderSpine(nodes) {
    var spine = nodes.filter(function (n) { return n.tier === 'spine'; });
    var byId = {};
    spine.forEach(function (n) { byId[n.id] = n; });

    var incoming = {};
    spine.forEach(function (n) {
      (n.after || []).forEach(function (a) {
        if (byId[a]) incoming[n.id] = (incoming[n.id] || 0) + 1;
      });
    });

    var out = [];
    var seen = {};
    var roots = spine.filter(function (n) { return !incoming[n.id]; });
    var queue = roots.length ? roots.slice() : spine.slice(0, 1);

    while (queue.length) {
      var n = queue.shift();
      if (!n || seen[n.id]) continue;
      seen[n.id] = true;
      out.push(n);
      // whichever step lists this one as its prerequisite comes next
      spine.forEach(function (m) {
        if (!seen[m.id] && (m.after || []).indexOf(n.id) !== -1) queue.push(m);
      });
    }
    // anything unreachable (malformed data) still gets shown, at the end
    spine.forEach(function (n) { if (!seen[n.id]) out.push(n); });
    return out;
  }

  /* Group every non-spine node under exactly one step. A career-path detour can
     name two prerequisites (its own, plus the step it follows); attaching it to
     each would print it twice. It belongs at the point it becomes available,
     which is its latest prerequisite in teaching order. */
  function groupChildren(nodes, steps) {
    var order = {};
    steps.forEach(function (s, i) { order[s.id] = i; });

    var buckets = {};
    steps.forEach(function (s) { buckets[s.id] = []; });

    nodes.forEach(function (n) {
      if (n.tier === 'spine') return;
      var owner = null, best = -1;
      (n.after || []).forEach(function (a) {
        if (order[a] !== undefined && order[a] > best) { best = order[a]; owner = a; }
      });
      if (owner === null) owner = steps.length ? steps[0].id : null;
      if (owner !== null && buckets[owner]) buckets[owner].push(n);
    });
    return buckets;
  }

  /* One subnode. `status: "soon"` means the topic belongs on the roadmap but
     TechForge has not written it yet: it renders as a non-link so nobody is
     sent to a 404, tagged in text rather than dimmed — conveying state by
     lowering opacity has broken contrast here before. */
  /* Completion is stored per page, but a roadmap node is often a section of a
     page — the Databases roadmap points at twenty-nine parts of one sql.html.
     So a page is counted once, on the node that owns it, and the other nodes
     pointing into that page mirror its state: they show as done and can toggle
     it, but they do not inflate the total.

     A row used to carry either a checkbox or a jump chevron depending on which
     of those it was, which made a group of four rows look like three tasks and
     an oddity. Every row now has the same leading badge instead — the sequence
     number, becoming a tick — so completing a page visibly completes every row
     that points at it. */
  function badgeFor(node, order, owned) {
    var glyph = order ? String(order) : '&middot;';
    var topic = node.status === 'soon' ? null : topicOf(node.href);

    if (!topic) {
      return {
        html: '<span class="rt-badge" aria-hidden="true">' + glyph + '</span>',
        topic: null, mirror: null,
      };
    }

    var page = node.href.split('#')[0];
    var owns = !owned[page];
    if (owns) owned[page] = true;

    return {
      html: '<button type="button" class="rt-badge rt-badge-btn" data-topic="' + esc(topic) + '"' +
        ' aria-pressed="' + progress().is(topic) + '"' +
        ' aria-label="Mark ' + esc(node.t) + ' as done">' +
        '<span class="rt-badge-n" aria-hidden="true">' + glyph + '</span>' +
        '<i class="ti ti-check rt-badge-c" aria-hidden="true"></i></button>',
      topic: owns ? topic : null,
      mirror: owns ? null : topic,
    };
  }

  /* A step heading has no sequence number of its own — the node on the spine
     carries it — so its control is the plain checkbox, sharing the badge's
     shape and colours. */
  function headTick(step, owned) {
    var topic = step.status === 'soon' ? null : topicOf(step.href);
    if (!topic) return { html: '', topic: null, mirror: null };

    var page = step.href.split('#')[0];
    var owns = !owned[page];
    if (owns) owned[page] = true;

    return {
      html: '<button type="button" class="rt-tick" data-topic="' + esc(topic) + '"' +
        ' aria-pressed="' + progress().is(topic) + '"' +
        ' aria-label="Mark ' + esc(step.t) + ' as done">' +
        '<i class="ti ti-check" aria-hidden="true"></i></button>',
      topic: owns ? topic : null,
      mirror: owns ? null : topic,
    };
  }

  /* `order` is the position in the required sequence, or 0 for an optional
     branch. Once subnodes sit two-up the layout stops answering "which of
     these four do I do first" — reading down and reading across are equally
     plausible — so the sequence is stated rather than implied. Optional nodes
     are deliberately unnumbered: that is what makes them visibly not part of
     the run. */
  function subItem(k, order, owned) {
    var soon = k.status === 'soon';
    var label =
      esc(k.t) +
      (soon ? '<span class="rt-tag">soon</span>' : '') +
      (k.tier === 'branch' ? '<span class="rt-tag">optional</span>' : '');

    /* A soon node may carry the href its page will eventually live at — the
       validator uses it to catch the reverse drift, once that page exists —
       so ignore href here and go by status alone. Some nodes are pure grouping
       labels ("Searching", "Sorting") with no page of their own and never
       will have: those render as a plain pill, not as coming-soon. */
    var pill;
    var b = badgeFor(k, order, owned);
    var state = b.topic || b.mirror;

    if (soon) {
      pill = '<span class="rt-pill-node rt-soon" aria-disabled="true">' + label + '</span>';
    } else if (!k.href) {
      pill = '<span class="rt-pill-node">' + label + '</span>';
    } else {
      pill = '<a class="rt-pill-node" href="' + esc(k.href) + '">' + label + '</a>';
    }

    return '<li class="rt-item' +
      (soon ? ' rt-item-soon' : '') +
      (state && progress().is(state) ? ' rt-done' : '') + '"' +
      (b.topic ? ' data-topic="' + esc(b.topic) + '"' : '') +
      (b.mirror ? ' data-mirror="' + esc(b.mirror) + '"' : '') + '>' +
      b.html + pill + '</li>';
  }

  /* Same rule for a step's own heading. A step can be coming-soon too — the
     whole of HTML and CSS is, today — and its href is then the path the page
     will live at, which would 404 if rendered as a link. */
  function title(step) {
    if (step.status === 'soon') {
      return '<span class="rt-title rt-soon-title" aria-disabled="true">' +
        esc(step.t) + '<span class="rt-tag">soon</span></span>';
    }
    return '<a class="rt-title" href="' + esc(step.href || '#') + '">' + esc(step.t) + '</a>';
  }

  function render(mount, graph) {
    var nodes = graph.nodes || [];
    var steps = orderSpine(nodes);
    if (!steps.length) return null;

    /* one colour per band, in the order the bands first appear */
    var bandColour = {};
    var bandCount = 0;
    steps.forEach(function (s) {
      var band = s.g || '';
      if (band && !bandColour[band]) {
        bandColour[band] = BAND_COLOURS[bandCount % BAND_COLOURS.length];
        bandCount++;
      }
    });
    var fallback = graph.accent || 'var(--blue)';

    var buckets = groupChildren(nodes, steps);

    /* Which pages have already been given a checkbox in this roadmap. Steps are
       walked before their subnodes, so a step owns its page and the sections
       hanging off it become jump markers. */
    var owned = {};

    var road = document.createElement('div');
    road.className = 'rt-road';

    var fill = document.createElement('div');
    fill.className = 'rt-fill';
    road.appendChild(fill);

    var list = document.createElement('ol');
    list.className = 'rt-steps';

    var lastBand = null;
    steps.forEach(function (step, i) {
      var colour = bandColour[step.g] || fallback;
      var kids = buckets[step.id] || [];

      var head = headTick(step, owned);
      var stepMark = head.html;
      var stepState = head.topic || head.mirror;

      var li = document.createElement('li');
      li.className = 'rt-step' + (stepState && progress().is(stepState) ? ' rt-done' : '');
      if (head.topic) li.dataset.topic = head.topic;
      if (head.mirror) li.dataset.mirror = head.mirror;
      li.dataset.colour = colour;
      /* Kept on the element rather than read back out of .rt-title, whose text
         also carries the "soon" tag — an aria-label of "Step 1: HTMLsoon" is
         worse than no label. */
      li.dataset.title = step.t;

      var showBand = step.g && step.g !== lastBand;
      lastBand = step.g || lastBand;

      var seq = 0;
      var bullets = kids.map(function (k) {
        return subItem(k, k.tier === 'branch' ? 0 : ++seq, owned);
      }).join('');

      /* No fallback to the step number: the node on the spine already carries
         it, and a floating chip repeating it was the one element on the card
         that belonged to nothing. */
      var icon = step.i
        ? '<span class="rt-ico"><i class="ti ' + esc(step.i) + '" aria-hidden="true"></i></span>'
        : '';

      /* The toggle labels itself from the step title, so a screen reader hears
         "Collapse React" rather than twenty identical "Collapse" buttons. */
      var listId = 'rt-sub-' + i;
      var toggle = bullets
        ? '<button type="button" class="rt-toggle" aria-expanded="true"' +
            ' aria-controls="' + listId + '"' +
            ' aria-label="Collapse ' + esc(step.t) + '">' +
            '<i class="ti ti-chevron-down" aria-hidden="true"></i>' +
          '</button>'
        : '';

      li.innerHTML =
        '<div class="rt-card" style="--c:' + colour + '">' +
          '<div class="rt-body">' +
            (showBand ? '<div class="rt-band">' + esc(step.g) + '</div>' : '') +
            '<div class="rt-head-row">' + icon + stepMark + title(step) + toggle + '</div>' +
            (step.s ? '<p class="rt-desc">' + esc(step.s) + '</p>' : '') +
            (bullets
              ? '<div class="rt-wrap" data-open="true">' +
                  '<ul class="rt-list" id="' + listId + '">' + bullets + '</ul>' +
                '</div>'
              : '') +
          '</div>' +
        '</div>' +
        '<div class="rt-node" style="--c:' + colour + '">' +
          (i + 1 < 10 ? '0' : '') + (i + 1) +
        '</div>';

      list.appendChild(li);
    });

    road.appendChild(list);

    var summary = document.createElement('div');
    summary.className = 'rt-progress';
    /* polite, not assertive: the count updating is worth hearing after the
       button's own state change, not on top of it */
    summary.setAttribute('aria-live', 'polite');
    mount.appendChild(summary);
    mount.appendChild(road);

    return {
      road: road, fill: fill, summary: summary,
      steps: Array.prototype.slice.call(list.children),
    };
  }

  /* ── scroll behaviour: spine fill, active node, mini-map, pill ────── */
  function wire(view) {
    var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var steps = view.steps;
    var current = -1;

    if (!reduced && 'IntersectionObserver' in global) {
      var seen = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('rt-seen'); seen.unobserve(e.target); }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      steps.forEach(function (s) { seen.observe(s); });
    } else {
      steps.forEach(function (s) { s.classList.add('rt-seen'); });
    }

    /* ── progress ──────────────────────────────────────────────────────
       The spine fill is how far along the path you are, not how far you have
       scrolled. Scroll position is already shown by the active node and the
       step pill; spending the most prominent element in the layout on it too
       was what made this read as a document rather than a route. */
    /* the rows, not the buttons — those carry data-topic too, and matching both
       counted every topic twice. Mirror rows point at a page another row already
       counts: they are painted, never totalled. */
    var trackable = view.road.querySelectorAll('li.rt-step[data-topic], .rt-list li[data-topic]');
    var mirrors = view.road.querySelectorAll('li.rt-step[data-mirror], .rt-list li[data-mirror]');

    function paintRow(el, topic) {
      var is = progress().is(topic);
      el.classList.toggle('rt-done', is);
      /* the step's own tick is nested inside the card, so it is a descendant
         rather than a child — matching only children left it stuck reading
         aria-pressed="false" after the row was ticked */
      var btn = el.querySelector(':scope > .rt-badge-btn, :scope .rt-head-row > .rt-tick');
      if (btn) btn.setAttribute('aria-pressed', String(is));
      return is;
    }

    function paintProgress() {
      var done = 0;
      Array.prototype.forEach.call(trackable, function (el) {
        if (paintRow(el, el.dataset.topic)) done++;
      });
      Array.prototype.forEach.call(mirrors, function (el) {
        paintRow(el, el.dataset.mirror);
      });
      var total = trackable.length;
      var pct = total ? Math.round((done / total) * 100) : 0;
      view.summary.innerHTML = total
        ? '<div class="rt-pbar"><div class="rt-pbar-fill" style="transform:scaleX(' + (done / total) + ')"></div></div>' +
          '<span class="rt-pnum"><strong>' + done + '</strong> of ' + total + ' done · ' + pct + '%</span>'
        : '';
      view.fill.style.transform = 'translateX(-50%) scaleY(' + (total ? done / total : 0) + ')';
    }

    view.road.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('.rt-tick, .rt-badge-btn');
      if (!btn) return;
      progress().toggle(btn.dataset.topic);
      paintProgress();
    });

    /* another tab ticking something off, or a lesson page being finished in
       one, should not leave this roadmap showing stale numbers */
    global.addEventListener('storage', function (e) {
      if (!e.key || e.key === 'tf_completed_topics') paintProgress();
    });

    paintProgress();
    /* the flowchart ticks topics off too, and keeps this summary in step */
    view.repaint = paintProgress;

    /* Disclosure toggles, delegated — one listener beats fifty. Everything
       starts expanded: a roadmap that opens collapsed reads as a file tree,
       which is what was rejected the first time round. */
    view.road.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('.rt-toggle');
      if (!btn) return;
      var wrap = document.getElementById(btn.getAttribute('aria-controls'));
      wrap = wrap && wrap.parentNode;
      if (!wrap) return;
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      wrap.dataset.open = String(open);
      var step = btn.closest('.rt-step');
      btn.setAttribute('aria-label', (open ? 'Collapse ' : 'Expand ') + (step ? step.dataset.title : ''));
      onScroll();   // the spine fill is a function of height, which just changed
    });

    /* mini-map: real buttons in a nav, so it is reachable by keyboard and
       announced as navigation rather than as decoration */
    var map = document.createElement('nav');
    map.className = 'rt-map';
    map.setAttribute('aria-label', 'Roadmap steps');
    var dots = steps.map(function (step, i) {
      var title = step.dataset.title || ('Step ' + (i + 1));
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'rt-dot';
      dot.style.setProperty('--c', step.dataset.colour || 'var(--blue)');
      dot.setAttribute('aria-label', 'Step ' + (i + 1) + ': ' + title);
      dot.addEventListener('click', function () { goTo(i); });
      map.appendChild(dot);
      return dot;
    });
    document.body.appendChild(map);

    /* Visual echo of the mini-map. aria-hidden: the same information is already
       available from the mini-map buttons, and a live region announcing every
       step on scroll would be noise for a screen reader. */
    var pill = document.createElement('div');
    pill.className = 'rt-pill';
    pill.setAttribute('aria-hidden', 'true');
    document.body.appendChild(pill);

    function setActive(i) {
      if (i === current || i < 0 || i >= steps.length) return;
      current = i;
      steps.forEach(function (s, n) {
        var node = s.querySelector('.rt-node');
        if (node) node.classList.toggle('rt-active', n === i);
      });
      dots.forEach(function (d, n) {
        if (n === i) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
      pill.style.setProperty('--c', steps[i].dataset.colour || 'var(--blue)');
      pill.innerHTML = 'STEP <strong>' + (i + 1) + '</strong> OF ' + steps.length;
    }

    function goTo(i) {
      i = Math.max(0, Math.min(steps.length - 1, i));
      steps[i].scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      setActive(i);
    }

    function update() {
      var rect = view.road.getBoundingClientRect();
      var mid = global.innerHeight * 0.5;
      var inside = rect.top < mid && rect.bottom > mid;
      pill.classList.toggle('rt-on', inside);
      if (!inside) return;

      var closest = 0, best = Infinity;
      steps.forEach(function (s, i) {
        var r = s.getBoundingClientRect();
        var d = Math.abs((r.top + r.height / 2) - mid);
        if (d < best) { best = d; closest = i; }
      });
      setActive(closest);
    }

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      global.requestAnimationFrame(function () { update(); ticking = false; });
    }
    global.addEventListener('scroll', onScroll, { passive: true });
    global.addEventListener('resize', onScroll);
    update();

    /* j/k and the arrows step through, the way the rest of the site's
       keyboard shortcuts behave. Never while typing, and never while the
       flowchart is showing — the steps are hidden then. */
    document.addEventListener('keydown', function (e) {
      if (document.body.classList.contains('rt-mode-flow')) return;
      var el = document.activeElement;
      var tag = (el && el.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (el && el.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        goTo(current < 0 ? 0 : current + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        goTo(current < 0 ? 0 : current - 1);
      }
    });
  }

  /* ── flowchart view ───────────────────────────────────────────────────
     The whole roadmap on one canvas, laid out like an architecture diagram:
     each phase is a labelled boundary, each step a card inside it, and wires
     run step to step in teaching order. Nothing is hidden behind a click —
     clicking a card selects it and opens its detail panel (sub-topics, the
     lesson, completion, previous/next) beside the chart. Same #rgGraph data
     as the timeline, so the validators cover both. */
  var FLOW_MQ = '(max-width: 900px)';

  function flowModel(graph) {
    var nodes = graph.nodes || [];
    var steps = orderSpine(nodes);
    if (!steps.length) return null;
    var buckets = groupChildren(nodes, steps);

    var groups = [], current = null, bandNo = 0;
    steps.forEach(function (s) {
      if (!current || (s.g && s.g !== current.name)) {
        current = {
          name: s.g || graph.title || 'Start',
          colour: BAND_COLOURS[bandNo++ % BAND_COLOURS.length],
          steps: [],
        };
        groups.push(current);
      }
      current.steps.push(s);
    });

    var flat = [];
    groups.forEach(function (grp, gi) {
      grp.steps.forEach(function (s) {
        flat.push({ step: s, kids: buckets[s.id] || [], group: grp, gi: gi, i: flat.length });
      });
    });
    return { groups: groups, flat: flat };
  }

  function flowTopic(node) {
    return node.status === 'soon' ? null : topicOf(node.href);
  }

  function renderFlow(graph) {
    var model = flowModel(graph);
    if (!model) return null;

    var html = '';
    model.groups.forEach(function (grp, gi) {
      html += '<section class="fc-group" style="--c:' + grp.colour + '" aria-label="Phase ' + (gi + 1) + ': ' + esc(grp.name) + '">' +
        '<header class="fc-glabel"><span class="fc-gnum">' + (gi < 9 ? '0' : '') + (gi + 1) + '</span>' +
          esc(grp.name) + '<span class="fc-gmeta">' + grp.steps.length + (grp.steps.length === 1 ? ' step' : ' steps') + '</span></header>' +
        '<div class="fc-row">';
      model.flat.forEach(function (it) {
        if (it.group !== grp) return;
        var s = it.step, soon = s.status === 'soon';
        var topic = flowTopic(s);
        html += '<button type="button" class="fc-card' + (soon ? ' fc-soon' : '') + '" data-i="' + it.i + '"' +
          (topic ? ' data-topic="' + esc(topic) + '"' : '') +
          ' aria-pressed="false" aria-controls="fcPanel"' +
          ' aria-label="Step ' + (it.i + 1) + ': ' + esc(s.t) + (soon ? ' (coming soon)' : '') + '">' +
          '<span class="fc-top">' +
            '<span class="fc-ico"><i class="ti ' + esc(s.i || 'ti-point') + '" aria-hidden="true"></i></span>' +
            '<span class="fc-title">' + esc(s.t) + '</span>' +
          '</span>' +
          '<span class="fc-sub">' + (s.s ? esc(s.s) : (it.kids.length ? it.kids.length + (it.kids.length === 1 ? ' sub-topic' : ' sub-topics') : 'Step ' + (it.i + 1))) + '</span>' +
          '<span class="fc-foot">' +
            '<span class="fc-num">STEP ' + (it.i < 9 ? '0' : '') + (it.i + 1) + '</span>' +
            '<span class="fc-badge">' + (soon ? 'SOON' : it.kids.length ? it.kids.length + (it.kids.length === 1 ? ' TOPIC' : ' TOPICS') : 'LESSON') + '</span>' +
            '<span class="fc-done-badge"><i class="ti ti-check" aria-hidden="true"></i>DONE</span>' +
          '</span>' +
          '<span class="fc-meter" aria-hidden="true"><span></span></span>' +
        '</button>';
      });
      html += '</div></section>';
    });

    var wrap = document.createElement('div');
    wrap.className = 'fc-view';
    wrap.innerHTML =
      '<div class="fc-legend" aria-hidden="true">' +
        '<span class="fc-leg-title">Legend</span>' +
        '<span><i class="fc-dot fc-dot-done"></i>Done</span>' +
        '<span><i class="fc-dot fc-dot-sel"></i>Selected</span>' +
        '<span><i class="fc-dot fc-dot-soon"></i>Coming soon</span>' +
        '<span class="fc-leg-hint">Click a step to see its topics</span>' +
      '</div>' +
      '<div class="fc-layout">' +
        '<div class="fc-canvas"><svg class="fc-wires" aria-hidden="true"></svg>' + html + '</div>' +
        '<aside class="fc-panel" id="fcPanel" aria-live="polite"></aside>' +
      '</div>';
    return { el: wrap, model: model };
  }

  /* An orthogonal wire with rounded elbows, from the right edge of one card to
     the left edge of the next when they share a row, otherwise down out of the
     first, across, and into the top of the next. */
  function wirePath(a, b) {
    var r = 10, d;
    if (Math.abs(a.cy - b.cy) < 4 && b.l > a.r) {
      d = 'M' + a.r + ' ' + a.cy + ' H' + b.l;
    } else {
      var x1 = a.cx, y1 = a.b, x2 = b.cx, y2 = b.t;
      var my = y1 + Math.max(14, (y2 - y1) / 2);
      if (Math.abs(x2 - x1) < 2 * r) {
        d = 'M' + x1 + ' ' + y1 + ' V' + y2;
      } else {
        var dir = x2 > x1 ? 1 : -1;
        d = 'M' + x1 + ' ' + y1 + ' V' + (my - r) +
          ' Q' + x1 + ' ' + my + ' ' + (x1 + dir * r) + ' ' + my +
          ' H' + (x2 - dir * r) +
          ' Q' + x2 + ' ' + my + ' ' + x2 + ' ' + (my + r) +
          ' V' + y2;
      }
    }
    return d;
  }

  function wireFlow(flow, view) {
    var root = flow.el, model = flow.model;
    var canvas = root.querySelector('.fc-canvas');
    var svg = root.querySelector('.fc-wires');
    var panel = root.querySelector('.fc-panel');
    var layout = root.querySelector('.fc-layout');
    var cards = Array.prototype.slice.call(root.querySelectorAll('.fc-card'));
    var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var selected = -1;
    var drawn = false;

    function box(el) {
      var c = canvas.getBoundingClientRect(), r = el.getBoundingClientRect();
      var l = r.left - c.left, t = r.top - c.top;
      return { l: l, t: t, r: l + r.width, b: t + r.height, cx: l + r.width / 2, cy: t + r.height / 2 };
    }

    function drawWires() {
      if (!canvas.offsetWidth) return;
      svg.setAttribute('width', canvas.scrollWidth);
      svg.setAttribute('height', canvas.scrollHeight);
      var out = '';
      for (var i = 0; i + 1 < cards.length; i++) {
        var colour = model.flat[i + 1].group.colour;
        out += '<path class="fc-wire" data-to="' + (i + 1) + '" style="--c:' + colour + '" d="' +
          wirePath(box(cards[i]), box(cards[i + 1])) + '"/>';
      }
      svg.innerHTML = out;
      if (!drawn && !reduced) {
        drawn = true;
        svg.classList.add('fc-draw');
        global.setTimeout(function () { svg.classList.remove('fc-draw'); }, 1600);
      }
      paintWires();
    }

    function paintWires() {
      Array.prototype.forEach.call(svg.querySelectorAll('.fc-wire'), function (p) {
        var to = +p.dataset.to;
        p.classList.toggle('fc-on', selected >= 0 && to <= selected);
        p.classList.toggle('fc-next', to === selected + 1);
        p.classList.toggle('fc-passed', cards[to - 1].classList.contains('fc-is-done'));
      });
    }

    function subRow(k) {
      var soon = k.status === 'soon';
      var topic = flowTopic(k);
      var done = topic && progress().is(topic);
      var tags = (soon ? '<span class="fc-tag">soon</span>' : '') +
        (k.tier === 'branch' ? '<span class="fc-tag">optional</span>' : '');
      var tick = topic
        ? '<button type="button" class="fc-tick" data-topic="' + esc(topic) + '" aria-pressed="' + !!done + '"' +
            ' aria-label="Mark ' + esc(k.t) + ' as done"><i class="ti ti-check" aria-hidden="true"></i></button>'
        : '<span class="fc-tick fc-tick-off" aria-hidden="true"></span>';
      var label = soon || !k.href
        ? '<span class="fc-link fc-link-off">' + esc(k.t) + tags + '</span>'
        : '<a class="fc-link" href="' + esc(k.href) + '">' + esc(k.t) + tags +
            '<i class="ti ti-arrow-up-right" aria-hidden="true"></i></a>';
      return '<li class="fc-subrow' + (done ? ' fc-is-done' : '') + '">' + tick + label + '</li>';
    }

    function renderPanel() {
      var it = model.flat[selected];
      if (!it) { panel.innerHTML = ''; return; }
      var s = it.step, soon = s.status === 'soon';
      var topic = flowTopic(s);
      var done = topic && progress().is(topic);
      var kidsDone = it.kids.filter(function (k) { var t = flowTopic(k); return t && progress().is(t); }).length;

      panel.style.setProperty('--c', it.group.colour);
      panel.innerHTML =
        '<div class="fc-p-head">' +
          '<div class="fc-p-eyebrow">Phase ' + (it.gi + 1) + ' · ' + esc(it.group.name) + '</div>' +
          '<div class="fc-p-title"><span class="fc-ico"><i class="ti ' + esc(s.i || 'ti-point') + '" aria-hidden="true"></i></span>' +
            '<h2>' + esc(s.t) + '</h2></div>' +
          '<div class="fc-p-chips">' +
            '<span class="fc-chip">Step ' + (it.i + 1) + ' of ' + model.flat.length + '</span>' +
            (it.kids.length ? '<span class="fc-chip">' + kidsDone + ' / ' + it.kids.length + ' topics done</span>' : '') +
            (soon ? '<span class="fc-chip fc-chip-soon">Coming soon</span>' : '') +
            (done ? '<span class="fc-chip fc-chip-done"><i class="ti ti-check" aria-hidden="true"></i>Completed</span>' : '') +
          '</div>' +
        '</div>' +
        (s.s ? '<p class="fc-p-desc">' + esc(s.s) + '</p>' : '') +
        (it.kids.length
          ? '<div class="fc-p-label">Topics in this step</div><ul class="fc-sublist">' + it.kids.map(subRow).join('') + '</ul>'
          : '') +
        '<div class="fc-p-actions">' +
          (soon || !s.href ? '' :
            '<a class="fc-btn fc-btn-primary" href="' + esc(s.href) + '"><i class="ti ti-book" aria-hidden="true"></i>Open lesson</a>') +
          (topic
            ? '<button type="button" class="fc-btn fc-btn-toggle" data-topic="' + esc(topic) + '" aria-pressed="' + !!done + '">' +
                '<i class="ti ' + (done ? 'ti-circle-check-filled' : 'ti-circle-check') + '" aria-hidden="true"></i>' +
                (done ? 'Completed' : 'Mark complete') + '</button>'
            : '') +
        '</div>' +
        '<div class="fc-p-nav">' +
          '<button type="button" class="fc-btn fc-btn-ghost" data-go="-1"' + (it.i === 0 ? ' disabled' : '') + '>' +
            '<i class="ti ti-arrow-left" aria-hidden="true"></i>Previous</button>' +
          '<button type="button" class="fc-btn fc-btn-ghost" data-go="1"' + (it.i === model.flat.length - 1 ? ' disabled' : '') + '>' +
            'Next<i class="ti ti-arrow-right" aria-hidden="true"></i></button>' +
        '</div>';
      if (!reduced) {
        panel.classList.remove('fc-swap');
        void panel.offsetWidth;   // restart the entrance animation
        panel.classList.add('fc-swap');
      }
    }

    function placePanel() {
      /* On a phone the panel sits straight under the phase you picked from,
         rather than at the very end of a long chart. */
      var narrow = global.matchMedia && global.matchMedia(FLOW_MQ).matches;
      if (narrow && selected >= 0) {
        var grp = cards[selected].closest('.fc-group');
        if (grp && grp.nextSibling !== panel) grp.parentNode.insertBefore(panel, grp.nextSibling);
      } else if (panel.parentNode !== layout) {
        layout.appendChild(panel);
      }
    }

    function select(i, focus) {
      if (i < 0 || i >= cards.length) return;
      selected = i;
      cards.forEach(function (c, n) {
        c.classList.toggle('fc-sel', n === i);
        c.setAttribute('aria-pressed', String(n === i));
      });
      placePanel();
      renderPanel();
      drawWires();
      if (focus) cards[i].focus({ preventScroll: true });
      var narrow = global.matchMedia && global.matchMedia(FLOW_MQ).matches;
      if (narrow && focus !== 'init') {
        panel.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    }

    function paintCards() {
      cards.forEach(function (c, n) {
        var it = model.flat[n];
        var done = c.dataset.topic && progress().is(c.dataset.topic);
        c.classList.toggle('fc-is-done', !!done);
        var tracked = it.kids.map(flowTopic).filter(Boolean);
        var got = tracked.filter(function (t) { return progress().is(t); }).length;
        var pct = done ? 1 : tracked.length ? got / tracked.length : 0;
        c.querySelector('.fc-meter span').style.transform = 'scaleX(' + pct + ')';
      });
    }

    function repaint() {
      paintCards();
      if (selected >= 0) renderPanel();
      paintWires();
      if (view && view.repaint) view.repaint();
    }

    canvas.addEventListener('click', function (e) {
      var card = e.target.closest && e.target.closest('.fc-card');
      if (card) select(+card.dataset.i);
    });

    /* hovering a card previews the wire that leads into it */
    canvas.addEventListener('mouseover', function (e) {
      var card = e.target.closest && e.target.closest('.fc-card');
      Array.prototype.forEach.call(svg.querySelectorAll('.fc-wire'), function (p) {
        p.classList.toggle('fc-hover', !!card && +p.dataset.to === +card.dataset.i);
      });
    });
    canvas.addEventListener('mouseleave', function () {
      Array.prototype.forEach.call(svg.querySelectorAll('.fc-hover'), function (p) { p.classList.remove('fc-hover'); });
    });

    /* arrow keys walk the chart once a card has focus */
    canvas.addEventListener('keydown', function (e) {
      var card = e.target.closest && e.target.closest('.fc-card');
      if (!card) return;
      var i = +card.dataset.i;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select(Math.min(cards.length - 1, i + 1), true); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select(Math.max(0, i - 1), true); }
    });

    root.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('.fc-tick[data-topic], .fc-btn-toggle');
      if (t) { progress().toggle(t.dataset.topic); repaint(); return; }
      var go = e.target.closest && e.target.closest('[data-go]');
      if (go && !go.disabled) select(selected + (+go.dataset.go), true);
    });

    global.addEventListener('storage', function (e) {
      if (!e.key || e.key === 'tf_completed_topics') repaint();
    });

    if ('ResizeObserver' in global) new ResizeObserver(function () { placePanel(); drawWires(); }).observe(canvas);
    else global.addEventListener('resize', function () { placePanel(); drawWires(); });

    paintCards();
    /* open on the first step not yet done, so a returning learner lands where
       they left off */
    var start = 0;
    for (var n = 0; n < cards.length; n++) {
      if (!cards[n].classList.contains('fc-is-done') && !cards[n].classList.contains('fc-soon')) { start = n; break; }
    }
    select(start, 'init');

    return { redraw: function () { drawn = false; drawWires(); } };
  }

  /* ── view switch ──────────────────────────────────────────────────────
     Flowchart is the default; the timeline stays one click away, and the
     choice is remembered across roadmaps. */
  var VIEW_KEY = 'tf_roadmap_view';

  function savedView() {
    try { return global.localStorage.getItem(VIEW_KEY) === 'timeline' ? 'timeline' : 'flow'; }
    catch (e) { return 'flow'; }
  }

  function mount(mountEl, dataEl) {
    if (!mountEl || !dataEl) return;
    var graph;
    try { graph = JSON.parse(dataEl.textContent); } catch (err) { return; }
    if (graph.accent) mountEl.style.setProperty('--rt-accent', graph.accent);
    var view = render(mountEl, graph);
    if (!view) return;

    var flow = renderFlow(graph);
    if (!flow) { wire(view); return; }

    var bar = document.createElement('div');
    bar.className = 'fc-bar';
    bar.innerHTML =
      '<div class="fc-switch" role="group" aria-label="Roadmap view">' +
        '<button type="button" data-view="flow"><i class="ti ti-hierarchy-3" aria-hidden="true"></i>Flowchart</button>' +
        '<button type="button" data-view="timeline"><i class="ti ti-timeline" aria-hidden="true"></i>Timeline</button>' +
      '</div>';
    mountEl.insertBefore(bar, mountEl.firstChild);
    mountEl.insertBefore(flow.el, view.road);

    wire(view);
    var ctl = wireFlow(flow, view);

    function apply(mode) {
      mountEl.dataset.view = mode;
      document.body.classList.toggle('rt-mode-flow', mode === 'flow');
      Array.prototype.forEach.call(bar.querySelectorAll('[data-view]'), function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.view === mode));
      });
      if (mode === 'flow') ctl.redraw();
      global.dispatchEvent(new Event('scroll'));
    }
    bar.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-view]');
      if (!b) return;
      try { global.localStorage.setItem(VIEW_KEY, b.dataset.view); } catch (err) { /* private mode */ }
      apply(b.dataset.view);
    });
    apply(savedView());
  }

  function init() {
    mount(document.getElementById('rgMount'), document.getElementById('rgGraph'));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.TFRoadmapTimeline = { render: render, renderFlow: renderFlow, mount: mount };
}(typeof window !== 'undefined' ? window : globalThis));
