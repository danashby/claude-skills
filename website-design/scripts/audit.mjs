#!/usr/bin/env node
// Website audit: accessibility, mobile, SEO/meta, privacy and content checks, with screenshots.
//
// Usage:
//   node audit.mjs <folder-or-url> [--pages /,/about] [--out ./audit-out] [--external] [--no-axe]
//
// A folder is served on a local port (with "/about" -> "about.html" fallback, like Netlify).
// Needs Node 22+ (built-in WebSocket and fetch) and Google Chrome or Chromium.
// Set CHROME_PATH if Chrome is not in a standard location.

import http from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { tmpdir } from 'node:os';

// ---------- args ----------
const args = process.argv.slice(2);
if (!args.length || args.includes('-h') || args.includes('--help')) {
  console.log('Usage: node audit.mjs <folder-or-url> [--pages /,/about] [--out dir] [--external] [--no-axe]');
  process.exit(0);
}
const target = args[0];
const opt = (name, dflt) => { const i = args.indexOf(name); return i > -1 ? args[i + 1] : dflt; };
const pages = opt('--pages', '/').split(',').map(p => p.trim()).filter(Boolean);
const outDir = resolve(opt('--out', './audit-out'));
const checkExternal = args.includes('--external');
const useAxe = !args.includes('--no-axe');
mkdirSync(outDir, { recursive: true });

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, mobile: false },
  { name: 'phone', width: 390, height: 844, mobile: true }
];

// ---------- local static server for folders ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain', '.xml': 'application/xml' };

function serve(root) {
  return new Promise(res => {
    const server = http.createServer(async (req, rsp) => {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let file = normalize(join(root, path));
      if (!file.startsWith(root)) { rsp.writeHead(403); return rsp.end(); }
      try { if (statSync(file).isDirectory()) file = join(file, 'index.html'); } catch {}
      if (!existsSync(file) && !extname(file) && existsSync(file + '.html')) file += '.html';
      try {
        const body = await readFile(file);
        rsp.writeHead(200, { 'content-type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream' });
        rsp.end(body);
      } catch { rsp.writeHead(404); rsp.end('not found'); }
    });
    server.listen(0, '127.0.0.1', () => res(server));
  });
}

// ---------- Chrome over the DevTools protocol ----------
function findChrome() {
  const candidates = [process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    'C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean);
  const found = candidates.find(p => existsSync(p));
  if (!found) { console.error('Chrome not found. Set CHROME_PATH.'); process.exit(2); }
  return found;
}

async function launchChrome() {
  const profile = join(tmpdir(), `audit-chrome-${process.pid}`);
  const proc = spawn(findChrome(), ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--no-default-browser-check', `--user-data-dir=${profile}`, '--remote-debugging-port=0', 'about:blank'],
    { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => {
    let buf = '';
    const t = setTimeout(() => rej(new Error('Chrome did not start')), 15000);
    proc.stderr.on('data', d => {
      buf += d;
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(t); res(m[1]); }
    });
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map(), listeners = [];
  ws.onmessage = ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id); pending.delete(msg.id);
      msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
    } else if (msg.method) listeners.forEach(l => l(msg));
  };
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
    const i = ++id; pending.set(i, { res, rej });
    ws.send(JSON.stringify({ id: i, method, params, sessionId }));
  });
  return { send, on: fn => listeners.push(fn), close: () => { try { ws.close(); } catch {} proc.kill(); } };
}

// ---------- checks that run inside the page ----------
const PAGE_CHECKS = `(() => {
  const vw = window.innerWidth;
  const sel = el => {
    if (el.id) return '#' + el.id;
    const cls = [...el.classList].slice(0, 2).join('.');
    return el.tagName.toLowerCase() + (cls ? '.' + cls : '');
  };
  const visible = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const meta = n => document.querySelector('meta[name="' + n + '"], meta[property="' + n + '"]')?.content || '';

  // Horizontal overflow: the page should never scroll sideways
  const scrollW = document.documentElement.scrollWidth;
  const overflowing = [];
  if (scrollW > vw + 1) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.right > vw + 1 && r.width > 0 && !el.closest('[data-audit-ignore-overflow]')) {
        let p = el.parentElement, clipped = false;
        while (p) { const o = getComputedStyle(p).overflowX; if (o === 'hidden' || o === 'clip' || o === 'auto' || o === 'scroll') { clipped = true; break; } p = p.parentElement; }
        if (!clipped) overflowing.push(sel(el));
      }
      if (overflowing.length >= 5) break;
    }
  }

  // Tap targets (WCAG 2.2 minimum is 24x24 CSS px; 44x44 is the comfortable target)
  const small = [];
  for (const el of document.querySelectorAll('a[href], button, input, select, textarea, [role="button"]')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    const inline = getComputedStyle(el).display === 'inline' && el.closest('p, li');
    if (!inline && (r.width < 24 || r.height < 24)) small.push(sel(el) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }

  // Tiny text
  const tiny = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode; if (!t.textContent.trim()) continue;
    const el = t.parentElement; if (!el || !visible(el)) continue;
    if (parseFloat(getComputedStyle(el).fontSize) < 12) tiny.add(sel(el));
  }

  // Images
  const imgs = [...document.images];
  const broken = imgs.filter(i => i.complete && i.naturalWidth === 0 && i.currentSrc).map(i => i.currentSrc);
  const noAlt = imgs.filter(i => !i.hasAttribute('alt')).map(i => i.currentSrc || i.src);
  const distorted = imgs.filter(i => {
    if (!i.naturalWidth || !visible(i) || getComputedStyle(i).objectFit !== 'fill') return false;
    const r = i.getBoundingClientRect();
    return Math.abs((r.width / r.height) - (i.naturalWidth / i.naturalHeight)) > 0.05;
  }).map(i => i.currentSrc);

  // Headings
  const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(visible).map(h => +h.tagName[1]);
  const skips = [];
  for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) skips.push('h' + hs[i - 1] + '→h' + hs[i]);

  // Privacy: personal contact details and documents that often contain them
  const text = document.body.innerText;
  const hrefs = [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
  const emails = [...new Set([...(text.match(/[\\w.+-]+@[\\w-]+\\.[\\w.]+/g) || []).map(e => e.replace(/\\.+$/, '')), ...hrefs.filter(h => h.startsWith('mailto:')).map(h => h.slice(7).split('?')[0])])];
  const phones = [...new Set([...(text.match(/(?:\\+\\d{1,3}[\\s.-]?)?(?:\\(?0?\\d{2,5}\\)?[\\s.-]?)\\d{3,4}[\\s.-]?\\d{3,4}/g) || []).filter(p => p.replace(/\\D/g, '').length >= 10 && !/^(19|20)\\d\\d\\s*[-–]\\s*(19|20)\\d\\d$/.test(p.trim())), ...hrefs.filter(h => h.startsWith('tel:'))])];
  const docs = hrefs.filter(h => /\\.(pdf|docx?|xlsx?)(\\?|#|$)/i.test(h));

  // Leftover template or placeholder content
  const placeholders = [];
  for (const [label, re] of [['lorem ipsum', /lorem ipsum/i], ['example.com address', /@example\\.(com|org)|example\\.com/i], ['TODO/FIXME', /\\b(TODO|FIXME|TBD)\\b/], ['"Your Name" style placeholder', /your (name|company|email) here|john doe|jane doe/i]]) {
    if (re.test(text) || hrefs.some(h => re.test(h))) placeholders.push(label);
  }
  const deadLinks = hrefs.filter(h => h === '#' || h === '' || /^javascript:/i.test(h));

  // Motion: animations should have a reduced-motion fallback
  let hasReducedMotionCSS = false, keyframes = 0;
  for (const sheet of document.styleSheets) {
    let rules; try { rules = sheet.cssRules; } catch { continue; }
    for (const r of rules) {
      if (r.type === CSSRule.KEYFRAMES_RULE) keyframes++;
      if (r.media && /prefers-reduced-motion/.test(r.media.mediaText)) hasReducedMotionCSS = true;
    }
  }
  const scriptsMention = [...document.scripts].some(s => /prefers-reduced-motion/.test(s.textContent));
  const hasDarkCSS = [...document.styleSheets].some(s => { try { return [...s.cssRules].some(r => r.media && /prefers-color-scheme:\\s*dark/.test(r.media.mediaText)); } catch { return false; } });

  // Lines that end with a single short word (orphans) in headings and short paragraphs
  const orphans = [];
  for (const el of document.querySelectorAll('h1,h2,h3,p,figcaption,blockquote')) {
    if (!visible(el) || el.textContent.length > 220) continue;
    const range = document.createRange(); range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter(r => r.width > 0);
    const lines = [...new Set(rects.map(r => Math.round(r.top)))];
    if (lines.length < 2) continue;
    const lastTop = Math.max(...lines);
    const lastW = rects.filter(r => Math.round(r.top) === lastTop).reduce((a, r) => a + r.width, 0);
    const words = el.textContent.trim().split(/\\s+/);
    if (lastW < el.getBoundingClientRect().width * 0.18 && words.at(-1).length <= 12) orphans.push(sel(el) + ' "…' + words.slice(-3).join(' ') + '"');
    if (orphans.length >= 8) break;
  }

  return {
    title: document.title, lang: document.documentElement.lang,
    meta: { description: meta('description'), viewport: meta('viewport'), ogTitle: meta('og:title'), ogDescription: meta('og:description'), ogImage: meta('og:image'), themeColor: meta('theme-color'),
      canonical: document.querySelector('link[rel="canonical"]')?.href || '', favicon: !!document.querySelector('link[rel~="icon"]'), appleTouch: !!document.querySelector('link[rel="apple-touch-icon"]'),
      jsonLd: document.querySelectorAll('script[type="application/ld+json"]').length },
    h1Count: hs.filter(h => h === 1).length, headingSkips: [...new Set(skips)],
    skipLink: !!document.querySelector('a[href="#main"], a[href^="#"][class*="skip"], .skip-link, .skip'),
    mainLandmark: !!document.querySelector('main, [role="main"]'),
    overflow: { scrollWidth: scrollW, viewport: vw, elements: overflowing },
    smallTargets: small.slice(0, 10), smallTargetCount: small.length,
    tinyText: [...tiny].slice(0, 10),
    images: { total: imgs.length, broken, noAlt, distorted, missingDims: imgs.filter(i => !i.getAttribute('width') && !i.getAttribute('height')).length, lazy: imgs.filter(i => i.loading === 'lazy').length },
    privacy: { emails, phones, docs },
    placeholders, deadLinks: deadLinks.length,
    motion: { keyframes, hasReducedMotion: hasReducedMotionCSS || scriptsMention },
    hasDarkCSS, orphans,
    links: hrefs
  };
})()`;

// ---------- run ----------
let base, server;
if (/^https?:\/\//.test(target)) base = target.replace(/\/$/, '');
else {
  const root = resolve(target);
  if (!existsSync(root)) { console.error('Not found: ' + root); process.exit(2); }
  server = await serve(root);
  base = `http://127.0.0.1:${server.address().port}`;
}

let axeSource = null;
if (useAxe) {
  const cache = join(tmpdir(), 'axe-core-4.10.2.min.js');
  try {
    if (existsSync(cache)) axeSource = readFileSync(cache, 'utf8');
    else {
      const r = await fetch('https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js');
      if (r.ok) { axeSource = await r.text(); writeFileSync(cache, axeSource); }
    }
  } catch {}
  if (!axeSource) console.warn('Could not load axe-core (offline?). Accessibility rules scan skipped; other checks still run.');
}

const chrome = await launchChrome();
const report = { target, base, date: new Date().toISOString(), pages: [] };
const allLinks = new Set();

for (const path of pages) {
  const pageReport = { path, runs: [] };
  for (const vp of VIEWPORTS) {
    for (const scheme of ['light', 'dark']) {
      const { targetId } = await chrome.send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await chrome.send('Target.attachToTarget', { targetId, flatten: true });
      const s = (m, p) => chrome.send(m, p, sessionId);
      const errors = [];
      chrome.on(msg => {
        if (msg.sessionId !== sessionId) return;
        if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description?.split('\n')[0] || msg.params.exceptionDetails.text);
        if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map(a => a.value ?? a.description).join(' '));
        if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') errors.push(msg.params.entry.text + (msg.params.entry.url ? ' ' + msg.params.entry.url : ''));
      });
      await s('Page.enable'); await s('Runtime.enable'); await s('Log.enable');
      await s('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile });
      if (vp.mobile) await s('Emulation.setTouchEmulationEnabled', { enabled: true });
      await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
      const loaded = new Promise(res => chrome.on(m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') res(); }));
      await s('Page.navigate', { url: base + path });
      await Promise.race([loaded, new Promise(r => setTimeout(r, 15000))]);
      await new Promise(r => setTimeout(r, 2500)); // let fonts, fetches and entrance animations settle

      const { result } = await s('Runtime.evaluate', { expression: PAGE_CHECKS, returnByValue: true });
      const checks = result.value;
      if (scheme === 'dark' && !checks.hasDarkCSS) { await chrome.send('Target.closeTarget', { targetId }); continue; } // no dark theme to test

      let axe = null;
      if (axeSource) {
        await s('Runtime.evaluate', { expression: axeSource });
        const r = await s('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'] }, resultTypes: ['violations'] }).then(r => r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, count: v.nodes.length, examples: v.nodes.slice(0,3).map(n => n.target.join(' ')) })))` });
        axe = r.result.value || [];
      }

      const { contentSize } = await s('Page.getLayoutMetrics');
      const fullH = Math.min(Math.ceil(contentSize.height), 16000);
      await s('Emulation.setDeviceMetricsOverride', { width: vp.width, height: fullH, deviceScaleFactor: 1, mobile: vp.mobile });
      await s('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' }); // axe scrolls while checking contrast
      await new Promise(r => setTimeout(r, 400));
      const shot = await s('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: vp.width, height: fullH, scale: 1 } });
      const slug = (path === '/' ? 'home' : path.replace(/^\/|\/$/g, '').replace(/[^\w-]+/g, '-')) + `-${vp.name}-${scheme}.png`;
      writeFileSync(join(outDir, slug), Buffer.from(shot.data, 'base64'));

      if (scheme === 'light') checks.links.forEach(h => allLinks.add(new URL(h, base + path).href));
      delete checks.links;
      pageReport.runs.push({ viewport: vp.name, scheme, screenshot: slug, checks, axe, consoleErrors: [...new Set(errors)].slice(0, 10) });
      await chrome.send('Target.closeTarget', { targetId });
    }
  }
  report.pages.push(pageReport);
}
chrome.close();

// ---------- links ----------
const linkResults = [];
for (const href of allLinks) {
  const u = new URL(href);
  if (!/^https?:$/.test(u.protocol)) continue;
  const internal = href.startsWith(base);
  if (!internal && !checkExternal) continue;
  u.hash = '';
  try {
    let r = await fetch(u, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(10000) });
    if (r.status === 405 || r.status === 403) r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(10000) });
    if (r.status >= 400) linkResults.push({ url: u.href, status: r.status, internal });
  } catch (e) { linkResults.push({ url: u.href, status: 'error: ' + e.message, internal }); }
}
report.brokenLinks = linkResults;
server?.close();

// ---------- summarise ----------
// Group identical findings across viewports/themes: "msg (seen on: /, /about [phone])"
const grouped = { critical: new Map(), warning: new Map(), ask: new Map(), info: new Map() };
const add = (level, msg) => {
  const m = msg.match(/^(\/[^\s:\[]*)(?: \[([^\]]+)\])?: ([\s\S]*)$/);
  const [key, where] = m ? [m[3].replace(/127\.0\.0\.1:\d+/g, 'localhost'), m[1] + (m[2] ? ` (${m[2]})` : '')] : [msg, ''];
  if (!grouped[level].has(key)) grouped[level].set(key, new Set());
  if (where) grouped[level].get(key).add(where);
};
for (const p of report.pages) {
  for (const run of p.runs) {
    const c = run.checks, where = `${p.path} [${run.viewport}${run.scheme === 'dark' ? ', dark' : ''}]`;
    if (c.overflow.scrollWidth > c.overflow.viewport + 1) add('critical', `${where}: page scrolls sideways (${c.overflow.scrollWidth}px wide in a ${c.overflow.viewport}px viewport). Culprits: ${c.overflow.elements.join(', ') || 'unknown'}`);
    if (c.images.broken.length) add('critical', `${where}: broken images: ${c.images.broken.join(', ')}`);
    if (run.consoleErrors.length) add('critical', `${where}: console errors: ${run.consoleErrors.join(' | ')}`);
    for (const v of run.axe || []) add(['critical', 'serious'].includes(v.impact) ? 'critical' : 'warning', `${where}: [axe ${v.impact}] ${v.help} (${v.id}, ${v.count}x) e.g. ${v.examples.join('; ')}`);
    if (run.viewport === 'phone' && c.smallTargetCount) add('warning', `${where}: ${c.smallTargetCount} tap targets under 24px, e.g. ${c.smallTargets.slice(0, 4).join(', ')}`);
    if (c.tinyText.length) add('warning', `${where}: text under 12px in ${c.tinyText.slice(0, 5).join(', ')}`);
    if (c.images.distorted.length) add('warning', `${where}: images stretched out of their aspect ratio: ${c.images.distorted.join(', ')}`);
    if (c.orphans.length) add('info', `${where}: lines ending in a lone word: ${c.orphans.slice(0, 4).join(' · ')} (try text-wrap: balance/pretty)`);
    if (run.viewport === 'desktop' && run.scheme === 'light') {
      if (!c.title) add('critical', `${p.path}: missing <title>`);
      if (!c.lang) add('critical', `${p.path}: <html> has no lang attribute`);
      if (!c.meta.viewport) add('critical', `${p.path}: missing viewport meta tag`);
      if (!c.meta.description) add('warning', `${p.path}: missing meta description`);
      if (!c.meta.ogImage || !c.meta.ogTitle) add('warning', `${p.path}: missing Open Graph title/image (link previews will look bare)`);
      if (c.meta.ogImage && !/^https?:\/\//.test(c.meta.ogImage)) add('warning', `${p.path}: og:image should be an absolute URL`);
      if (!c.meta.favicon) add('warning', `${p.path}: no favicon`);
      if (!c.meta.canonical) add('info', `${p.path}: no canonical link`);
      if (!c.meta.appleTouch) add('info', `${p.path}: no apple-touch-icon`);
      if (!c.meta.themeColor) add('info', `${p.path}: no theme-color`);
      if (c.h1Count !== 1) add('warning', `${p.path}: ${c.h1Count} visible <h1> elements (expected 1)`);
      if (c.headingSkips.length) add('info', `${p.path}: heading levels skip: ${c.headingSkips.join(', ')}`);
      if (!c.skipLink) add('warning', `${p.path}: no skip-to-content link`);
      if (!c.mainLandmark) add('warning', `${p.path}: no <main> landmark`);
      if (c.images.noAlt.length) add('critical', `${p.path}: images without alt: ${c.images.noAlt.slice(0, 5).join(', ')}`);
      if (c.images.missingDims) add('info', `${p.path}: ${c.images.missingDims} images without width/height (causes layout shift; pair with CSS height:auto)`);
      if (c.motion.keyframes && !c.motion.hasReducedMotion) add('warning', `${p.path}: ${c.motion.keyframes} CSS animations but no prefers-reduced-motion handling`);
      if (c.placeholders.length) add('critical', `${p.path}: placeholder/template content: ${c.placeholders.join(', ')}`);
      if (c.deadLinks) add('warning', `${p.path}: ${c.deadLinks} links point nowhere (href="#" or empty)`);
      if (c.privacy.emails.length) add('ask', `${p.path}: email addresses published: ${c.privacy.emails.join(', ')}. Confirm with the owner that each one is meant to be public.`);
      if (c.privacy.phones.length) add('ask', `${p.path}: phone numbers published: ${c.privacy.phones.join(', ')}. Confirm with the owner.`);
      if (c.privacy.docs.length) add('ask', `${p.path}: downloadable documents: ${c.privacy.docs.join(', ')}. CVs and PDFs often contain personal contact details; confirm before publishing.`);
      add('info', `${p.path}: dark theme ${c.hasDarkCSS ? 'present (also tested)' : 'not present'}`);
    }
  }
}
for (const l of linkResults) add(l.internal ? 'critical' : 'warning', `Broken ${l.internal ? 'internal' : 'external'} link: ${l.url} (${l.status})`);

const issues = {};
for (const [level, map] of Object.entries(grouped)) issues[level] = [...map].map(([msg, wh]) => wh.size ? `${msg}  [${[...wh].join('; ')}]` : msg);
report.issues = issues;
writeFileSync(join(outDir, 'report.json'), JSON.stringify(report, null, 2));
const md = [`# Website audit`, ``, `Target: ${target}  `, `Pages: ${pages.join(', ')}  `, `Date: ${report.date}`, ``,
  ...['critical', 'warning', 'ask', 'info'].flatMap(level => [`## ${{ critical: 'Must fix', warning: 'Should fix', ask: 'Ask the owner', info: 'Notes' }[level]} (${issues[level].length})`, '', ...(issues[level].length ? issues[level].map(i => `- ${i}`) : ['- None']), '']),
  `## Screenshots`, '', ...report.pages.flatMap(p => p.runs.map(r => `- ${r.screenshot}`))].join('\n');
writeFileSync(join(outDir, 'report.md'), md);

console.log(`\nAudit of ${target}`);
console.log(`Must fix: ${issues.critical.length} · Should fix: ${issues.warning.length} · Ask the owner: ${issues.ask.length} · Notes: ${issues.info.length}`);
for (const level of ['critical', 'warning', 'ask']) for (const i of issues[level]) console.log(`  [${level}] ${i}`);
console.log(`\nReport: ${join(outDir, 'report.md')}\nScreenshots: ${outDir}`);
process.exit(issues.critical.length ? 1 : 0);
