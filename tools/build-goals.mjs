/**
 * Generate assets/js/goals.js — what each goal covers, for the home page's
 * progress ring and the "roadmap or career?" step of the level picker.
 *
 * A goal is either a subject roadmap (Python, DSA, System Design …) or a career
 * (Backend Developer, Data Analyst …). For each one this bakes the progress
 * keys it covers, so the home page can say how far through it you are without
 * fetching thirty roadmap files — it has to open from file:// and offline.
 *
 * Names, icons and colours come from the same places the hubs use: the
 * roadmap cards on roadmaps/index.html and tools/roles.json. Lessons come from
 * each roadmap's own graph, in the graph's order (that order is the plan's
 * day-by-day order), mapped to progress keys through the generated site index
 * — the same mapping scripts/roadmap-topics.mjs gives the roles hub.
 *
 * Recommended timeline: two days per lesson (a lesson here is a whole page —
 * reading it, running its code and trying its questions), at least two weeks,
 * rounded up to whole weeks. Written into each goal as `d`.
 *
 * It also writes assets/js/learn/*.js — each lesson's summary (description and
 * section titles) and quiz questions, and the interview banks — for the weekly
 * Q&A and the final interview prep, loaded only when the journey needs them.
 *
 * Run:   npm run build:goals
 * Check: npm run check:goals   (fails when goals.js is out of date)
 */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const OUT = 'assets/js/goals.js';
const check = process.argv.includes('--check');

const hub = fs.readFileSync('roadmaps/index.html', 'utf8');
const roles = JSON.parse(fs.readFileSync('tools/roles.json', 'utf8')).roles;

/* progress key for each page, from the generated site index */
const siteIndex = (() => {
  const src = fs.readFileSync('assets/js/site-index.js', 'utf8');
  const m = src.match(/window\.TF_SITE_INDEX = (\[[\s\S]*?\]);/);
  if (!m) throw new Error('cannot read TF_SITE_INDEX from assets/js/site-index.js');
  const byPath = new Map();
  for (const e of JSON.parse(m[1])) if (e.path && e.topic) byPath.set(e.path.replace(/\\/g, '/'), e.topic);
  return byPath;
})();

/* one shared list of lessons [key, title, href]; goals carry indexes into it */
const lessons = [];
const lessonIndex = new Map();
function idx(key, title, href) {
  if (!lessonIndex.has(key)) { lessonIndex.set(key, lessons.length); lessons.push([key, title, href]); }
  return lessonIndex.get(key);
}

/* a roadmap's written lessons, in graph order, each once, with the module
   (the graph's `g` group) each one starts in */
function lessonsOf(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const m = html.match(/<script type="application\/json" id="rgGraph">([\s\S]*?)<\/script>/);
  if (!m) return { t: [], m: [] };
  const dir = path.posix.dirname(htmlPath);
  const seen = new Set(), t = [], mods = [];
  let group = 'Getting started';
  for (const n of JSON.parse(m[1]).nodes || []) {
    if (n.g) group = n.g;
    if (!n.href || n.status === 'soon') continue;   // a soon node has no page yet
    const page = path.posix.normalize(path.posix.join(dir, n.href.split('#')[0]));
    const key = siteIndex.get(page);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    t.push(idx(key, n.t, page));
    const last = mods[mods.length - 1];
    if (last && last[0] === group) last[1]++; else mods.push([group, 1]);
  }
  return { t, m: mods };
}

const days = (n) => Math.max(14, Math.ceil((n * 2) / 7) * 7);

/* Interview banks for a goal: the banks its own lessons are, then the banks for
   the sections its lessons come from, most used first, at most four. */
const BANK_FOR = [
  [/^dsa\//, 'dsa-interview'], [/^programming\/python\//, 'python-interview'],
  [/^programming\/(javascript|typescript)\//, 'js-interview'], [/^frontend\//, 'js-interview'],
  [/^programming\/java\//, 'java-interview'], [/^programming\/cpp\//, 'cpp-interview'],
  [/^databases\//, 'sql-interview'], [/^data\//, 'sql-interview'],
  [/^system-design\//, 'system-design-interview'], [/^backend\//, 'system-design-interview'],
  [/^devops\//, 'devops-interview'], [/^systems\/os\//, 'os-interview'],
  [/^systems\/networking\//, 'networking-interview'], [/^aiml\//, 'aiml-interview'],
  [/security/, 'security-interview'], [/oop/, 'oop-interview'],
];
function banksFor(t) {
  const own = [], count = new Map();
  for (const i of t) {
    const p = lessons[i][2];
    const mm = p.match(/^interview\/([a-z-]+-interview)\.html$/);
    if (mm) { if (!own.includes(mm[1])) own.push(mm[1]); continue; }
    for (const [re, bank] of BANK_FOR) if (re.test(p)) count.set(bank, (count.get(bank) || 0) + 1);
  }
  const rest = [...count.entries()].sort((a, b) => b[1] - a[1]).map(([b]) => b).filter((b) => !own.includes(b));
  return own.concat(rest).filter((b) => fs.existsSync(`interview/${b}.html`)).slice(0, 4);
}

function goal(base, href) {
  const { t, m } = lessonsOf(href);
  if (!t.length) throw new Error(`${href} covers no written lessons`);
  return Object.assign(base, { href, d: days(t.length), t, m, iv: banksFor(t) });
}

/* subject roadmaps: every card on the hub that is not a career path */
const roadmaps = [];
const cardRe = /<a class="rd-card" href="([a-z0-9-]+\.html)" style="--rd-c:([^"]+)">\s*<span class="rd-icon"><i class="ti (ti-[a-z0-9-]+)"[^>]*><\/i><\/span>\s*<span class="rd-body"><span class="rd-name">([^<]+)<\/span>/g;
for (const m of hub.matchAll(cardRe)) {
  const [, file, colour, icon, raw] = m;
  roadmaps.push(goal({ id: file.replace('.html', ''), name: decode(raw), icon, colour }, 'roadmaps/' + file));
}
if (roadmaps.length < 10) throw new Error(`found only ${roadmaps.length} subject roadmaps on roadmaps/index.html — did the card markup change?`);

/* careers: the roles hub's own list */
const careers = roles.map((r) => goal({ id: r.file.replace('.html', ''), name: r.name, icon: r.icon, colour: r.colour }, 'roadmaps/paths/' + r.file));

/* ── what the journey teaches and asks, per lesson and per interview bank ──
   Read from the lessons themselves: the meta description and section titles
   make each week's summary, the lesson's own quiz makes its questions, and the
   interview banks' questions and answers make the final interview prep. */
function decode(s) {
  return String(s)
    .replace(/&#(\d+);/g, (e, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (e, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&(amp|lt|gt|quot|apos|nbsp|rarr|larr|harr|rArr|mdash|ndash|hellip|times|le|ge|ne|middot|bull|rsquo|lsquo|rdquo|ldquo|#39);/g, (e, k) => ({
      amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rarr: '→', larr: '←', harr: '↔', rArr: '⇒', mdash: '—', ndash: '–',
      hellip: '…', times: '×', le: '≤', ge: '≥', ne: '≠', middot: '·', bull: '•', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', '#39': "'" })[k]);
}
const text = (h) => decode(String(h).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/* the inner HTML of the element that opens at `start`, counting nested <div>s */
function inner(html, start) {
  const open = html.indexOf('>', start) + 1;
  const re = /<(\/?)div\b[^>]*>/g;
  re.lastIndex = open;
  let depth = 1, m;
  while ((m = re.exec(html))) {
    depth += m[1] ? -1 : 1;
    if (!depth) return html.slice(open, m.index);
  }
  return html.slice(open);
}

const SKIP_SECTION = /quiz|interview questions|practice|further reading|references|key takeaways|what'?s next|next steps|summary|cheat ?sheet|faq/i;
function lessonData(page) {
  const html = fs.readFileSync(page, 'utf8');
  const d = text((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  let s = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((x) => text(x[1]));
  if (s.length < 2) s = [...html.matchAll(/<span class="sec-title">([\s\S]*?)<\/span>/g)].map((x) => text(x[1]));
  s = [...new Set(s.filter((x) => x && x.length < 90 && !SKIP_SECTION.test(x)))].slice(0, 8);

  const q = [];
  // quiz-wrap: options carry quizAnswer(this,true|false)
  for (const m of html.matchAll(/<div class="quiz-wrap">([\s\S]*?)<div class="quiz-feedback">/g)) {
    const qq = text((m[1].match(/<div class="quiz-q">([\s\S]*?)<\/div>/) || [])[1] || '').replace(/^\d+[.)]\s*/, '');
    const opts = [...m[1].matchAll(/<button class="quiz-opt"[^>]*quizAnswer\(this,\s*(true|false)\)[^>]*>([\s\S]*?)<\/button>/g)];
    const ans = opts.findIndex((o) => o[1] === 'true');
    if (qq && opts.length >= 2 && ans >= 0) q.push([qq, opts.map((o) => text(o[2])), ans]);
  }
  // quiz-item: the right letter is on the item, options call answerQ(this,'x')
  for (const m of html.matchAll(/<div class="quiz-item" data-correct="([a-z])">([\s\S]*?)<div class="quiz-feedback">/g)) {
    const qq = text(((m[2].match(/<div class="quiz-q">([\s\S]*?)<\/div>/) || [])[1] || '').replace(/<span class="quiz-q-num">[\s\S]*?<\/span>/, ''));
    const opts = [...m[2].matchAll(/<button class="quiz-opt"[^>]*answerQ\(this,\s*'([a-z])'\)[^>]*>([\s\S]*?)<\/button>/g)];
    const ans = opts.findIndex((o) => o[1] === m[1]);
    if (qq && opts.length >= 2 && ans >= 0) q.push([qq, opts.map((o) => text(o[2].replace(/<span class="opt-letter">[\s\S]*?<\/span>/, ''))), ans]);
  }
  return { d, s, q };
}

function bankData(id) {
  const html = fs.readFileSync(`interview/${id}.html`, 'utf8');
  const name = text((html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || id);
  const q = [];
  for (const m of html.matchAll(/<div class="qna-item"[^>]*>/g)) {
    const block = inner(html, m.index);
    const qq = text((block.match(/<span class="qna-text">([\s\S]*?)<\/span>/) || [])[1] || '');
    const at = block.indexOf('<div class="qna-a"');
    if (!qq || at < 0) continue;
    const a = inner(block, at)
      .replace(/\son[a-z]+="[^"]*"/gi, '')              // no inline handlers travel with the answer
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/\n\s+/g, '\n').trim();
    q.push([qq, a]);
  }
  return { n: name, q };
}

const LEARN = 'assets/js/learn';
const files = new Map();   // path -> contents
const bySection = new Map();
for (const [, , page] of lessons) {
  const sec = page.split('/')[0];
  if (!bySection.has(sec)) bySection.set(sec, {});
  bySection.get(sec)[page] = lessonData(page);
}
for (const [sec, l] of [...bySection.entries()].sort()) {
  files.set(`${LEARN}/${sec}.js`, '/* Generated by tools/build-goals.mjs from the ' + sec + '/ lessons — do not edit. */\n' +
    '(window.TF_LEARN = window.TF_LEARN || { l: {}, b: {} }), Object.assign(window.TF_LEARN.l, ' + JSON.stringify(l) + ');\n');
}
const allBanks = [...new Set([...roadmaps, ...careers].flatMap((x) => x.iv))].sort();
for (const id of allBanks) {
  files.set(`${LEARN}/${id}.js`, '/* Generated by tools/build-goals.mjs from interview/' + id + '.html — do not edit. */\n' +
    '(window.TF_LEARN = window.TF_LEARN || { l: {}, b: {} }), (window.TF_LEARN.b[' + JSON.stringify(id) + '] = ' + JSON.stringify(bankData(id)) + ');\n');
}

/* One version for all of them, from their contents. It is stamped on the
   pages that show the journey (data-learn on plan.js), so a lesson edit
   reaches returning visitors without touching every page on the site. */
const learnV = createHash('sha1').update([...files.entries()].sort().map(([p, c]) => p + c).join('\n')).digest('hex').slice(0, 10);
const HOSTS = ['index.html', 'dashboard.html', 'code-combat.html', 'daily.html', 'world.html'];   // plan.js on the first two, combat.js (Code Combat), daily.js (Daily)
const stamp = (html) => html.replace(/(<script src="assets\/js\/(?:plan|combat|daily|world)\.js\?v=\d+" data-learn=")[0-9a-f]*(")/, `$1${learnV}$2`);

const data = { lessons, roadmaps, roles: careers };
files.set(OUT,
  '/* Generated by tools/build-goals.mjs — do not edit by hand; run npm run build:goals.\n' +
  '   What each roadmap and career covers: its lessons in order, its modules, its\n' +
  '   recommended days and its interview banks — for the journey, the progress\n' +
  '   ring and focus mode. */\n' +
  'window.TF_GOALS = ' + JSON.stringify(data) + ';\n');

const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n') : null);
if (check) {
  const bad = [];
  for (const [p, c] of files) if (read(p) !== c) bad.push(p);
  const extra = fs.existsSync(LEARN) ? fs.readdirSync(LEARN).map((f) => `${LEARN}/${f}`).filter((p) => !files.has(p)) : [];
  bad.push(...extra.map((p) => p + ' (no longer generated)'));
  for (const h of HOSTS) {
    const html = read(h) || '';
    if (!html.includes(`data-learn="${learnV}"`)) bad.push(`${h} (data-learn is not ${learnV})`);
  }
  if (bad.length) {
    console.log('  out of date — run npm run build:goals (and bump GOALS_V in assets/js/level.js if goals.js changed):\n    ' + bad.join('\n    '));
    process.exit(1);
  }
  console.log(`  ok  goals.js and ${files.size - 1} learn files match ${roadmaps.length} roadmaps and ${careers.length} careers (learn ${learnV})`);
} else {
  fs.mkdirSync(LEARN, { recursive: true });
  for (const f of fs.readdirSync(LEARN)) if (!files.has(`${LEARN}/${f}`)) fs.unlinkSync(`${LEARN}/${f}`);
  for (const [p, c] of files) fs.writeFileSync(p, c);
  for (const h of HOSTS) fs.writeFileSync(h, stamp(fs.readFileSync(h, 'utf8')));
  const qs = [...bySection.values()].reduce((n, l) => n + Object.values(l).reduce((m, x) => m + x.q.length, 0), 0);
  const kb = [...files.values()].reduce((n, c) => n + c.length, 0) / 1024;
  console.log(`  wrote ${OUT} + ${files.size - 1} learn files: ${roadmaps.length} roadmaps, ${careers.length} careers, ${lessons.length} lessons, ${qs} quiz questions, ${allBanks.length} interview banks, ${kb.toFixed(0)} KB (learn ${learnV})`);
}
