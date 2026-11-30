// Checks a UI reference page before it is published or shared:
//  - every external stylesheet or script it loads (the artifact viewer blocks most of them)
//  - colour contrast (axe-core, WCAG 2 AA) with the page in light and in dark colour scheme
//  - horizontal overflow at desktop and phone widths
//  - screen buttons that do not switch to a screen
// Usage: node check-page.cjs <path-to-page.html>
// Needs `playwright` and `axe-core` resolvable from the current directory
// (npm install --no-save playwright axe-core && npx playwright install chromium).
const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { resolve, dirname, basename, extname, join } = require('node:path');

const file = resolve(process.argv[2] || '');
if (!process.argv[2]) { console.error('Usage: node check-page.cjs <page.html>'); process.exit(2); }

let chromium, axePath;
try {
  ({ chromium } = require(require.resolve('playwright', { paths: [process.cwd()] })));
  axePath = require.resolve('axe-core/axe.min.js', { paths: [process.cwd()] });
} catch {
  console.error('Needs playwright and axe-core: npm install --no-save playwright axe-core && npx playwright install chromium');
  process.exit(2);
}

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' };
const root = dirname(file);
// Serve over HTTP: file:// pages behave differently from published ones.
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const body = await readFile(join(root, path));
    res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404).end(); }
}).listen(0);

(async () => {
  const port = server.address().port;
  const url = `http://localhost:${port}/${encodeURIComponent(basename(file))}`;
  const axe = await readFile(axePath, 'utf8');
  // Use whichever Chromium-based browser is installed.
  let browser;
  for (const channel of [undefined, 'chromium', 'chrome', 'msedge']) {
    try { browser = await chromium.launch(channel ? { channel } : {}); break; } catch { /* try the next */ }
  }
  if (!browser) { console.error('No browser found: run npx playwright install chromium'); process.exit(2); }
  let problems = 0;
  for (const scheme of ['light', 'dark']) {
    const context = await browser.newContext({ colorScheme: scheme, viewport: { width: 1200, height: 900 } });
    const page = await context.newPage();
    const external = new Set();
    page.on('request', (r) => { const u = r.url(); if (!u.startsWith(`http://localhost:${port}`) && !u.startsWith('data:')) external.add(`${r.resourceType()}: ${u}`); });
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(axe);
    const runContrast = () => page.evaluate(async () => (await window.axe.run(document, { runOnly: ['color-contrast'] })).violations
      .flatMap((v) => v.nodes.map((n) => `${n.target.join(' ')} (${n.any[0]?.data?.contrastRatio}:1, ${n.any[0]?.data?.fgColor} on ${n.any[0]?.data?.bgColor})`)));
    // Check every screen in every prototype theme: hidden screens and the other theme are
    // where unreadable text usually hides. Uses the template's data-screen / data-theme-set
    // buttons; pages without them get a single pass.
    const screens = await page.$$eval('[data-screen]', (els) => [...new Set(els.map((e) => e.dataset.screen))]);
    const themes = await page.$$eval('[data-theme-set]', (els) => els.map((e) => e.dataset.themeSet));
    const contrast = new Set();
    for (const theme of themes.length ? themes : [null]) {
      if (theme) await page.click(`[data-theme-set="${theme}"]`);
      for (const screen of screens.length ? screens : [null]) {
        if (screen) await page.click(`[data-screen="${screen}"]`);
        for (const c of await runContrast()) contrast.add(`${screen ? `screen "${screen}"` : 'page'}${theme ? `, prototype ${theme}` : ''}: ${c}`);
      }
    }
    const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    await page.setViewportSize({ width: 390, height: 800 });
    const wideMobile = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    const deadButtons = await page.evaluate(() => [...document.querySelectorAll('[data-screen]')]
      .filter((b) => !document.getElementById('screen-' + b.dataset.screen)).map((b) => b.dataset.screen));
    console.log(`\n== ${scheme} colour scheme`);
    if (scheme === 'light') {
      for (const e of external) {
        // The viewer allows Google Fonts, and scripts from a few CDNs; everything else is blocked.
        const allowed = /fonts\.(googleapis|gstatic)\.com/.test(e) || (e.startsWith('script') && /cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net\/npm|unpkg\.com/.test(e));
        console.log(`${allowed ? 'note' : 'PROBLEM'} external ${e}`);
        if (!allowed) problems++;
      }
      if (deadButtons.length) { problems++; console.log(`PROBLEM screen buttons with no matching screen: ${deadButtons.join(', ')}`); }
    }
    for (const c of contrast) console.log(`PROBLEM contrast ${c}`);
    problems += contrast.size;
    if (wide) { problems++; console.log('PROBLEM page scrolls sideways at 1200px'); }
    if (wideMobile) { problems++; console.log('PROBLEM page scrolls sideways at 390px'); }
    await context.close();
  }
  await browser.close();
  server.close();
  console.log(problems ? `\n${problems} problem(s) found.` : '\nNo problems found.');
  process.exit(problems ? 1 : 0);
})();
