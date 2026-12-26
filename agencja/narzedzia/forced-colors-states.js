// pkt 146: forced-colors stanow, ktore powstaja dopiero po interakcji albo tylko na wybranych trasach (Chromium emulacja)
// R156: BRAK = brak pomiaru, nie PASS; najpierw sprawdz w TSX, czy element z tym stanem istnieje na danej trasie
// uzycie: PW=$(npm root -g)/playwright node agencja/narzedzia/forced-colors-states.js http://localhost:3123 outdir
const { chromium } = require(process.env.PW || 'playwright');
const [base, out] = process.argv.slice(2);
const g = e => { const c = getComputedStyle(e); const a = getComputedStyle(e, '::after');
  return { bg: c.backgroundColor, fg: c.color, bs: c.boxShadow, bb: c.borderBottomStyle + ' ' + c.borderBottomWidth + ' ' + c.borderBottomColor, afterBg: a.backgroundColor, afterLeft: a.left }; };
const cases = [
  { path: '/tools', sel: '.sn-nav a[aria-current]', sib: '.sn-nav a:not([aria-current])' },
  { path: '/nawyko', sel: '.sn-nav a[aria-current]', sib: '.sn-nav a:not([aria-current])' },
  { path: '/work/genactiv', sel: '.ga-any.ga-on', sib: null, act: async p => { await p.locator('.ga-any input').first().evaluate(i => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, '#123456'); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); }, before: '.ga-any' },
  { path: '/work/genactiv', sel: '.ga-toggle.ga-on', sib: '.ga-toggle:not(.ga-on)', scroll: true },
];
(async () => {
  const b = await chromium.launch();
  for (const w of [390, 1440]) for (const fc of ['none', 'active']) for (const k of cases) {
    const p = await b.newPage({ viewport: { width: w, height: w < 800 ? 844 : 900 } });
    await p.emulateMedia({ forcedColors: fc, reducedMotion: 'reduce' });
    await p.goto(base + k.path, { waitUntil: 'networkidle' });
    let before = null;
    if (k.before) { const l = p.locator(k.before).first(); await l.scrollIntoViewIfNeeded(); before = await l.evaluate(g); }
    if (k.act) { await k.act(p); await p.waitForTimeout(300); }
    const loc = p.locator(k.sel).first(), sl = k.sib ? p.locator(k.sib).first() : null;
    if (k.scroll) for (let i = 0; i < 120 && !((await loc.count()) && (await sl.count())); i++) { const end = await p.evaluate(() => { scrollBy(0, innerHeight * 0.5); return innerHeight + scrollY >= document.documentElement.scrollHeight - 2; }); await p.waitForTimeout(200); if (end) break; }
    if (!(await loc.count()) || (sl && !(await sl.count()))) { console.log(w, fc, k.path, k.sel, 'BRAK', sl ? 'lub rodzenstwa' : ''); await p.close(); continue; }
    const a = await loc.evaluate(g), z = sl ? await sl.evaluate(g) : before;
    const diff = Object.keys(a).filter(x => a[x] !== z[x]);
    console.log(JSON.stringify({ w, fc, path: k.path, sel: k.sel, vs: k.sib || 'przed wyborem', diff, a, z }));
    await loc.scrollIntoViewIfNeeded().catch(() => {});
    const box = await loc.evaluate(e => (e.closest('nav,.ga-toggle-row,.ga-pick') || e).getBoundingClientRect().toJSON());
    await p.screenshot({ path: `${out}/${w}-${fc}-${k.path.replace(/\W+/g, '_')}-${k.sel.replace(/\W+/g, '_')}.png`, clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: Math.min(w, box.width + 16), height: Math.min(400, box.height + 16) } }).catch(e => console.log('zrzut', e.message));
    await p.close();
  }
  await b.close();
})();
