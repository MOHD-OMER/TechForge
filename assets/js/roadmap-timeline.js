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
       tree view is showing — the steps are hidden then. */
    document.addEventListener('keydown', function (e) {
      if (document.body.classList.contains('rt-mode-tree')) return;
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

  /* ── tree view ────────────────────────────────────────────────────────
     The same graph drawn as a tree you open one level at a time: the roadmap
     at the root, its phases (bands) below, each phase's steps below that, and
     a step's sections or detours as the leaves. Opening a branch closes its
     siblings, so the tree only ever shows one path deep and stays readable
     instead of growing several thousand pixels wide. */
  var treeSeq = 0;

  function treeLeaf(k) {
    var soon = k.status === 'soon';
    var topic = soon ? null : topicOf(k.href);
    var label = '<span class="tt-label">' + esc(k.t) + '</span>' +
      (soon ? '<span class="tt-tag">soon</span>' : '') +
      (k.tier === 'branch' ? '<span class="tt-tag">optional</span>' : '') +
      '<i class="ti ti-check tt-check" aria-hidden="true"></i>' +
      (soon || !k.href ? '' : '<i class="ti ti-arrow-up-right tt-arrow" aria-hidden="true"></i>');
    var attrs = ' class="tt-leaf' + (soon ? ' tt-soon' : '') + '"' +
      (topic ? ' data-topic="' + esc(topic) + '"' : '');
    if (soon) return '<span' + attrs + ' aria-disabled="true">' + label + '</span>';
    if (!k.href) return '<span' + attrs + '>' + label + '</span>';
    return '<a' + attrs + ' href="' + esc(k.href) + '">' + label + '</a>';
  }

  /* A branch node: a button that opens its children, plus a count so you can
     see how much is inside before you open it. */
  /* A node that opens a row below it. `level` is its depth (0 root, 1 phase,
     2 step); the row it opens is `rowId`. */
  function treeButton(level, labelHtml, title, count, rowId, open, colour, tip) {
    return '<button type="button" class="tt-node tt-d' + level + '" data-level="' + level + '"' +
      ' aria-expanded="' + open + '" aria-controls="' + rowId + '"' +
      ' aria-label="' + (open ? 'Collapse ' : 'Expand ') + esc(title) + '"' +
      (colour ? ' style="--c:' + colour + '"' : '') +
      (tip ? ' data-tip="' + esc(tip) + '"' : '') +
      ' data-title="' + esc(title) + '">' +
      labelHtml +
      '<span class="tt-count" aria-hidden="true">' + count + '</span>' +
      '<i class="ti ti-chevron-down tt-chev" aria-hidden="true"></i>' +
    '</button>';
  }

  /* Rows, not nesting. Only one branch is ever open per level, so the tree is
     drawn as one row per level — root, phases, the open phase's steps, the
     open step's topics — each centred on the full width. A nested tree grew
     sideways from whichever phase was open, and opening one near an edge
     doubled its width; rows keep the whole thing on screen at a readable
     size. Lines are drawn from each open node down into its row. */
  function renderTree(graph) {
    var nodes = graph.nodes || [];
    var steps = orderSpine(nodes);
    if (!steps.length) return null;
    var buckets = groupChildren(nodes, steps);

    var groups = [], current = null, bandNo = 0;
    steps.forEach(function (s) {
      if (!current || (s.g && s.g !== current.name)) {
        current = { name: s.g || 'Start', colour: BAND_COLOURS[bandNo++ % BAND_COLOURS.length], steps: [] };
        groups.push(current);
      }
      current.steps.push(s);
    });

    var title = graph.title || 'Roadmap';
    var rootRow = 'tt-c-' + (++treeSeq);
    var phaseCells = '', stepRows = '', leafRows = '';

    groups.forEach(function (grp, gi) {
      var stepsRow = 'tt-c-' + (++treeSeq);
      phaseCells += '<div class="tt-cell" style="--c:' + grp.colour + '">' +
        treeButton(1, '<span class="tt-label">' + esc(grp.name) + '</span>', grp.name, grp.steps.length,
          stepsRow, false, grp.colour,
          grp.steps.length + (grp.steps.length === 1 ? ' step: ' : ' steps: ') +
            grp.steps.map(function (st) { return st.t; }).join(' · ')) +
      '</div>';

      var cells = '';
      grp.steps.forEach(function (s) {
        var kids = buckets[s.id] || [];
        var soon = s.status === 'soon';
        var topic = soon ? null : topicOf(s.href);
        var icon = s.i ? '<i class="ti ' + esc(s.i) + ' tt-ico" aria-hidden="true"></i>' : '';
        var label = icon + '<span class="tt-label">' + esc(s.t) + '</span>' +
          (soon ? '<span class="tt-tag">soon</span>' : '');

        if (!kids.length) {
          var attrs = ' class="tt-node tt-d2 tt-solo"' + (topic ? ' data-topic="' + esc(topic) + '"' : '') +
            (s.s ? ' data-tip="' + esc(s.s) + '"' : '');
          var check = '<i class="ti ti-check tt-check" aria-hidden="true"></i>';
          cells += '<div class="tt-cell">' + (soon || !s.href
            ? '<span' + attrs + (soon ? ' aria-disabled="true"' : '') + '>' + label + check + '</span>'
            : '<a' + attrs + ' href="' + esc(s.href) + '">' + label + check + '</a>') + '</div>';
          return;
        }

        var leavesRow = 'tt-c-' + (++treeSeq);
        var go = soon || !s.href ? '' :
          '<a class="tt-go" href="' + esc(s.href) + '" aria-label="Open ' + esc(s.t) + '"' +
            (topic ? ' data-topic="' + esc(topic) + '"' : '') + '>' +
            '<i class="ti ti-arrow-up-right" aria-hidden="true"></i></a>';
        cells += '<div class="tt-cell">' +
          treeButton(2, label, s.t, kids.length, leavesRow, false, '', s.s || '') + go + '</div>';
        leafRows += '<div class="tt-row tt-r3 tt-leaves" id="' + leavesRow + '" style="--c:' + grp.colour + '"' +
          ' data-label="Topics in ' + esc(s.t) + '" hidden>' + kids.map(treeLeaf).join('') + '</div>';
      });
      stepRows += '<div class="tt-row tt-r2" id="' + stepsRow + '" style="--c:' + grp.colour + '"' +
        ' data-label="Phase ' + (gi + 1) + ' · ' + esc(grp.name) + '" hidden>' + cells + '</div>';
    });

    var rootLabel = '<i class="ti ti-route tt-ico" aria-hidden="true"></i>' +
      '<span class="tt-label">' + esc(title) + '</span>';

    var wrap = document.createElement('div');
    wrap.className = 'tt-view';
    wrap.innerHTML =
      '<div class="tt-tools"><p class="tt-hint"><span class="tt-wide">Click</span><span class="tt-narrow">Tap</span> a node to open what is inside it. ' +
        '<i class="ti ti-arrow-up-right" aria-hidden="true"></i> opens the lesson.</p>' +
        '<div class="tt-zoom" role="group" aria-label="Zoom">' +
          '<button type="button" class="tt-zbtn" data-zoom="out" aria-label="Zoom out"><i class="ti ti-minus" aria-hidden="true"></i></button>' +
          '<button type="button" class="tt-zbtn tt-zfit" data-zoom="fit" aria-label="Fit the whole tree on screen"><i class="ti ti-arrows-maximize" aria-hidden="true"></i><span class="tt-zval">100%</span></button>' +
          '<button type="button" class="tt-zbtn" data-zoom="in" aria-label="Zoom in"><i class="ti ti-plus" aria-hidden="true"></i></button>' +
        '</div></div>' +
      '<div class="tt-stage"><div class="tt-tree">' +
        '<svg class="tt-lines" aria-hidden="true"></svg>' +
        '<div class="tt-row tt-r0"><div class="tt-cell">' +
          treeButton(0, rootLabel, title, groups.length, rootRow, true, '', '') + '</div></div>' +
        '<div class="tt-row tt-r1" id="' + rootRow + '" data-label="Phases">' + phaseCells + '</div>' +
        stepRows + leafRows +
      '</div></div>';
    return wrap;
  }

  function setOpen(tree, btn, open) {
    var row = document.getElementById(btn.getAttribute('aria-controls'));
    if (!row) return;
    var level = +btn.dataset.level;
    /* one path open: opening or closing a node closes everything at its level
       and below, other than itself */
    Array.prototype.forEach.call(tree.querySelectorAll('button.tt-node[aria-expanded="true"]'), function (b) {
      if (b === btn || +b.dataset.level < level) return;
      b.setAttribute('aria-expanded', 'false');
      b.setAttribute('aria-label', 'Expand ' + (b.dataset.title || ''));
      var r = document.getElementById(b.getAttribute('aria-controls'));
      if (r) r.hidden = true;
    });
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', (open ? 'Collapse ' : 'Expand ') + (btn.dataset.title || ''));
    row.hidden = !open;
  }

  function wireTree(tree) {
    var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var stage = tree.querySelector('.tt-stage');
    var treeEl = tree.querySelector('.tt-tree');
    var svg = tree.querySelector('.tt-lines');
    var zval = tree.querySelector('.tt-zval');

    function narrow() { return global.matchMedia && global.matchMedia('(max-width: 720px)').matches; }

    /* ── lines ────────────────────────────────────────────────────────────
       From each open node down to a bus above its row, then into every
       child. Measured with offset* — layout units inside the tree — so the
       drawing is unaffected by the zoom applied to it. */
    function geo(el) {
      var x = 0, y = 0, n = el;
      while (n && n !== treeEl) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      return { l: x, t: y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2 };
    }
    /* ── phones: the same tree, run top to bottom ─────────────────────────
       Each open node's row moves in right under the node, indented, so the
       chart grows downward like an org chart: a trunk from the node and a
       branch into every child. On a wide screen the rows go back to being
       one row per level. */
    var rowOrder = Array.prototype.slice.call(treeEl.querySelectorAll(':scope > .tt-row'));
    function place() {
      if (narrow()) {
        rowOrder.forEach(function (row) {
          var btn = tree.querySelector('button.tt-node[aria-controls="' + row.id + '"]');
          var cell = btn && btn.closest('.tt-cell');
          if (cell && cell.nextElementSibling !== row) cell.parentNode.insertBefore(row, cell.nextElementSibling);
        });
        treeEl.classList.add('tt-vert');
      } else if (treeEl.classList.contains('tt-vert')) {
        rowOrder.forEach(function (row) { treeEl.appendChild(row); });
        treeEl.classList.remove('tt-vert');
      }
    }
    function drawVertical() {
      var out = '';
      Array.prototype.forEach.call(tree.querySelectorAll('button.tt-node[aria-expanded="true"]'), function (btn) {
        var row = document.getElementById(btn.getAttribute('aria-controls'));
        if (!row || row.hidden) return;
        var kids = Array.prototype.slice.call(row.querySelectorAll(row.classList.contains('tt-leaves')
          ? ':scope > .tt-leaf' : ':scope > .tt-cell > .tt-node, :scope > .tt-cell > .tt-solo'));
        if (!kids.length) return;
        var p = geo(btn), rg = geo(row);
        var colour = row.style.getPropertyValue('--c') || btn.style.getPropertyValue('--c') || 'var(--rt-accent, var(--blue))';
        var x = rg.l + 11;                              // the trunk runs down the row's indent
        var ys = kids.map(function (k) { var g = geo(k); return { y: g.t + g.h / 2, l: g.l }; });
        out += '<path class="tt-line tt-line-on" pathLength="1" style="--c:' + colour + '" d="M' + x + ' ' + (p.t + p.h) +
          ' V' + ys[ys.length - 1].y + '"/>';
        ys.forEach(function (k, i) {
          out += '<path class="tt-line tt-drop" pathLength="1" data-row="' + row.id + '" data-i="' + i + '" style="--c:' + colour + '"' +
            ' d="M' + x + ' ' + k.y + ' H' + k.l + '"/>';
        });
      });
      svg.innerHTML = out;
    }
    function drawLines() {
      if (!treeEl.offsetWidth) { svg.innerHTML = ''; return; }
      if (narrow()) {
        svg.setAttribute('width', treeEl.offsetWidth);
        svg.setAttribute('height', treeEl.offsetHeight);
        return drawVertical();
      }
      svg.setAttribute('width', treeEl.offsetWidth);
      svg.setAttribute('height', treeEl.offsetHeight);
      var out = '';
      Array.prototype.forEach.call(tree.querySelectorAll('button.tt-node[aria-expanded="true"]'), function (btn) {
        var row = document.getElementById(btn.getAttribute('aria-controls'));
        if (!row || row.hidden) return;
        var p = geo(btn);
        var rg = geo(row);
        var colour = row.style.getPropertyValue('--c') || btn.style.getPropertyValue('--c') || 'var(--rt-accent, var(--blue))';
        var kids = row.classList.contains('tt-leaves')
          ? [row]
          : Array.prototype.slice.call(row.querySelectorAll(':scope > .tt-cell > .tt-node'));
        if (!kids.length) return;
        var top = rg.t;
        var busY = p.t + p.h + (top - (p.t + p.h)) / 2;
        var xs = kids.map(function (k) { return geo(k).cx; });
        var minX = Math.min.apply(null, xs.concat([p.cx])), maxX = Math.max.apply(null, xs.concat([p.cx]));
        var d = 'M' + p.cx + ' ' + (p.t + p.h) + ' V' + busY;
        if (maxX - minX > 1) d += ' M' + minX + ' ' + busY + ' H' + maxX;
        out += '<path class="tt-line tt-line-on" pathLength="1" style="--c:' + colour + '" d="' + d + '"/>';
        kids.forEach(function (k, i) {
          var kt = k === row ? rg.t : geo(k).t;
          out += '<path class="tt-line tt-drop" pathLength="1" data-row="' + row.id + '" data-i="' + i + '" style="--c:' + colour + '"' +
            ' d="M' + xs[i] + ' ' + busY + ' V' + kt + '"/>';
        });
      });
      svg.innerHTML = out;
    }

    /* ── fit: the whole tree is always on screen ─────────────────────────
       CSS zoom (not transform) so the stage's height follows the scaled
       tree. "Fit" re-fits after every open and close; zooming by hand fixes
       the scale and lets the stage scroll. */
    var mode = 'fit', scale = 1;
    function fit() {
      if (!stage.offsetWidth) return;
      place();
      if (narrow()) { treeEl.style.zoom = ''; zval.textContent = '100%'; drawLines(); return; }
      if (mode === 'fit') {
        treeEl.style.zoom = '';
        var cs = global.getComputedStyle(stage);
        var avail = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4;
        /* the widest visible row, not the tree's scroll width — the line layer
           is sized from the tree, and measuring it fed back into the fit */
        var natural = 0;
        Array.prototype.forEach.call(treeEl.querySelectorAll(':scope > .tt-row:not([hidden])'), function (r) {
          natural = Math.max(natural, r.offsetWidth);
        });
        scale = natural > avail ? Math.max(0.35, Math.floor(avail / natural * 100) / 100) : 1;
      }
      treeEl.style.zoom = scale === 1 ? '' : String(scale);
      zval.textContent = Math.round(scale * 100) + '%';
      tree.querySelector('.tt-zfit').setAttribute('aria-pressed', String(mode === 'fit'));
      stage.classList.toggle('tt-fitted', mode === 'fit');
      drawLines();
    }
    /* only a change of width needs a re-fit; the stage's height changes every
       time a row opens, and re-fitting on that redrew the lines endlessly */
    var lastW = -1, fitQueued = false;
    function refit() {
      if (stage.clientWidth === lastW || fitQueued) return;
      fitQueued = true;
      global.requestAnimationFrame(function () { fitQueued = false; lastW = stage.clientWidth; fit(); });
    }
    tree.querySelector('.tt-zoom').addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-zoom]');
      if (!b) return;
      var z = b.dataset.zoom;
      if (z === 'fit') mode = 'fit';
      else { mode = 'manual'; scale = Math.min(1.6, Math.max(0.35, scale + (z === 'in' ? 0.15 : -0.15))); }
      fit();
    });
    if ('ResizeObserver' in global) new ResizeObserver(refit).observe(stage);
    else global.addEventListener('resize', refit);

    /* ── open / close ──────────────────────────────────────────────────── */
    function pulse(el) {
      if (reduced || !el) return;
      el.classList.remove('tt-pop');
      void el.offsetWidth;            // restart the animation
      el.classList.add('tt-pop');
    }

    tree.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('button.tt-node');
      if (!btn) return;
      var open = btn.getAttribute('aria-expanded') !== 'true';
      setOpen(tree, btn, open);
      pulse(btn);
      hideTip();
      fit();
      if (open) {
        var row = document.getElementById(btn.getAttribute('aria-controls'));
        if (row && narrow()) {
          /* a phone grows the chart downward: keep the node that opened in view */
          var bar = document.querySelector('.topbar');
          var top = btn.getBoundingClientRect().top + global.pageYOffset - (bar ? bar.offsetHeight : 58) - 12;
          if (btn.getBoundingClientRect().top < (bar ? bar.offsetHeight : 58) || row.getBoundingClientRect().bottom > global.innerHeight)
            global.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });   // scrollIntoView stops at the clipped stage
        } else if (row && row.getBoundingClientRect().bottom > global.innerHeight) {
          row.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
        }
      }
    });

    var reset = tree.querySelector('.tt-reset');
    if (reset) reset.addEventListener('click', function () {
      var phase = tree.querySelector('button.tt-d1[aria-expanded="true"]');
      if (phase) setOpen(tree, phase, false);
      fit();
    });

    /* ── ripple: every button answers the press where it was pressed ───── */
    tree.addEventListener('pointerdown', function (e) {
      if (reduced) return;
      var el = e.target.closest && e.target.closest('.tt-node, .tt-leaf, .tt-go, .tt-zbtn, .tt-reset');
      if (!el || el.getAttribute('aria-disabled') === 'true') return;
      var r = el.getBoundingClientRect();
      var z = treeEl.contains(el) ? (parseFloat(treeEl.style.zoom) || 1) : 1;
      var size = Math.max(r.width, r.height) * 2 / z;
      var dot = document.createElement('span');
      dot.className = 'tt-ripple';
      dot.style.width = dot.style.height = size + 'px';
      dot.style.left = ((e.clientX - r.left) / z - size / 2) + 'px';
      dot.style.top = ((e.clientY - r.top) / z - size / 2) + 'px';
      el.appendChild(dot);
      global.setTimeout(function () { if (dot.parentNode) dot.parentNode.removeChild(dot); }, 650);
    });

    /* ── hover: light the line into the node, and show its summary ─────── */
    var tip = document.createElement('div');
    tip.className = 'tt-tip';
    tip.id = 'ttTip';
    /* the role is given only while the tip has text: an empty tooltip has no
       accessible name, which axe reports as a serious violation */
    document.body.appendChild(tip);
    var tipFor = null;

    function showTip(el) {
      var text = el.getAttribute('data-tip');
      if (!text) { hideTip(); return; }
      tipFor = el;
      tip.textContent = text;
      tip.setAttribute('role', 'tooltip');
      tip.style.setProperty('--c', global.getComputedStyle(el).getPropertyValue('--c'));
      tip.classList.add('tt-tip-on');
      el.setAttribute('aria-describedby', 'ttTip');
      var r = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
      var left = Math.min(global.innerWidth - t.width - 8, Math.max(8, r.left + r.width / 2 - t.width / 2));
      var top = r.top - t.height - 10;
      tip.classList.toggle('tt-tip-below', top < 70);
      if (top < 70) top = r.bottom + 10;
      tip.style.left = left + 'px';
      tip.style.top = top + 'px';
    }
    function hideTip() {
      tip.classList.remove('tt-tip-on');
      tip.removeAttribute('role');
      if (tipFor) tipFor.removeAttribute('aria-describedby');
      tipFor = null;
    }

    function lightDrop(el) {
      Array.prototype.forEach.call(svg.querySelectorAll('.tt-hot'), function (p) { p.classList.remove('tt-hot'); });
      if (!el) return;
      var cell = el.closest('.tt-cell, .tt-leaves');
      var row = cell && cell.closest('.tt-row');
      if (!row || row.classList.contains('tt-r0')) return;
      var idx = row.classList.contains('tt-leaves') ? 0
        : Array.prototype.indexOf.call(row.querySelectorAll(':scope > .tt-cell'), cell);
      var drop = svg.querySelector('.tt-drop[data-row="' + row.id + '"][data-i="' + idx + '"]');
      if (drop) drop.classList.add('tt-hot');
    }

    stage.addEventListener('mouseover', function (e) {
      var el = e.target.closest && e.target.closest('.tt-node, .tt-leaf, .tt-go');
      lightDrop(el);
      if (el && el.classList.contains('tt-node')) showTip(el); else hideTip();
    });
    stage.addEventListener('mouseleave', function () { lightDrop(null); hideTip(); });
    stage.addEventListener('focusin', function (e) {
      var el = e.target.closest && e.target.closest('.tt-node, .tt-leaf, .tt-go');
      lightDrop(el);
      if (el && el.classList.contains('tt-node')) showTip(el);
    });
    stage.addEventListener('focusout', function () { hideTip(); });
    global.addEventListener('scroll', hideTip, { passive: true });
    stage.addEventListener('scroll', hideTip, { passive: true });

    return { fit: fit };
  }

  function paintTree(tree) {
    Array.prototype.forEach.call(tree.querySelectorAll('[data-topic]'), function (el) {
      el.classList.toggle('tt-done', progress().is(el.dataset.topic));
    });
  }

  /* ── view switch ──────────────────────────────────────────────────────
     Tree is the default; the timeline stays one click away, and the choice is
     remembered across roadmaps. */
  var VIEW_KEY = 'tf_roadmap_view';

  function savedView() {
    try { return global.localStorage.getItem(VIEW_KEY) === 'timeline' ? 'timeline' : 'tree'; }
    catch (e) { return 'tree'; }
  }

  function mount(mountEl, dataEl) {
    if (!mountEl || !dataEl) return;
    var graph;
    try { graph = JSON.parse(dataEl.textContent); } catch (err) { return; }
    if (graph.accent) mountEl.style.setProperty('--rt-accent', graph.accent);
    var view = render(mountEl, graph);
    if (!view) return;

    var tree = renderTree(graph);
    if (tree) {
      var bar = document.createElement('div');
      bar.className = 'tt-bar';
      bar.innerHTML =
        '<div class="tt-switch" role="group" aria-label="Roadmap view">' +
          '<button type="button" data-view="tree"><i class="ti ti-binary-tree" aria-hidden="true"></i>Tree</button>' +
          '<button type="button" data-view="timeline"><i class="ti ti-timeline" aria-hidden="true"></i>Timeline</button>' +
        '</div>' +
        '<button type="button" class="tt-reset"><i class="ti ti-arrows-minimize" aria-hidden="true"></i>Collapse all</button>';
      tree.querySelector('.tt-tools').appendChild(bar.querySelector('.tt-reset'));
      mountEl.insertBefore(bar, mountEl.firstChild);
      mountEl.insertBefore(tree, view.road);

      var apply = function (mode) {
        mountEl.dataset.view = mode;
        document.body.classList.toggle('rt-mode-tree', mode === 'tree');
        Array.prototype.forEach.call(bar.querySelectorAll('[data-view]'), function (b) {
          b.setAttribute('aria-pressed', String(b.dataset.view === mode));
        });
        if (mode === 'tree') {
          paintTree(tree);
          if (ctl) ctl.fit();
        }
        global.dispatchEvent(new Event('scroll'));
      };
      bar.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-view]');
        if (!b) return;
        try { global.localStorage.setItem(VIEW_KEY, b.dataset.view); } catch (err) { /* private mode */ }
        apply(b.dataset.view);
      });
      global.addEventListener('storage', function (e) {
        if (!e.key || e.key === 'tf_completed_topics') paintTree(tree);
      });
      var ctl = wireTree(tree);
      apply(savedView());
    }
    wire(view);
  }

  function init() {
    mount(document.getElementById('rgMount'), document.getElementById('rgGraph'));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.TFRoadmapTimeline = { render: render, renderTree: renderTree, mount: mount };
}(typeof window !== 'undefined' ? window : globalThis));
