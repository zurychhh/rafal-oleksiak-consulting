// pkt 148: forced-colors na /work/genactiv — przelacznik zgody (po kliku "Agree and turn on") i "Build path" (.ga-gates)
// R156: BRAK = brak pomiaru, nie PASS. uzycie: PW=$(npm root -g)/playwright node agencja/narzedzia/forced-colors-gates.js http://localhost:3123 outdir
const { chromium } = require(process.env.PW || 'playwright');
const [base, out] = process.argv.slice(2);
const st = (e, pe) => { const c = getComputedStyle(e, pe || null); return { bg: c.backgroundColor, fg: c.color, bs: c.boxShadow, fca: c.forcedColorAdjust }; };
(async () => {
  const b = await chromium.launch();
  for (const w of [390, 1440]) for (const fc of ['none', 'active']) {
    const p = await b.newPage({ viewport: { width: w, height: w < 800 ? 844 : 900 } });
    await p.emulateMedia({ forcedColors: fc, reducedMotion: 'reduce' });
    await p.goto(base + '/work/genactiv', { waitUntil: 'networkidle' });
    const mq = await p.evaluate(() => matchMedia('(forced-colors: active)').matches);
    // przelacznik: stan przed i po kliku
    const tog = p.locator('.ga-toggle').first();
    let toggle = 'BRAK';
    if (await tog.count()) {
      await tog.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
      const off = await tog.evaluate(e => [getComputedStyle(e).backgroundColor, getComputedStyle(e, '::after').backgroundColor, getComputedStyle(e.closest('.ga-toggle-row')).backgroundColor]);
      const btn = p.getByRole('button', { name: /Agree and turn on/ }).first();
      if (await btn.count()) { await btn.click().catch(() => {}); await p.waitForTimeout(400); }
      const on = await tog.evaluate(e => [e.className, getComputedStyle(e).backgroundColor, getComputedStyle(e, '::after').backgroundColor]);
      toggle = { off, on };
      const box = await tog.evaluate(e => e.closest('.ga-toggle-row').getBoundingClientRect().toJSON());
      await p.screenshot({ path: `${out}/${w}-${fc}-toggle-on.png`, clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: Math.min(w - box.x + 8, box.width + 16), height: box.height + 16 } }).catch(() => {});
    }
    // Build path: przewijaj, az bedzie i krok zapalony, i niezapalony
    const g = p.locator('.ga-gates').first(); let gates = 'BRAK';
    if (await g.count()) {
      await g.scrollIntoViewIfNeeded();
      for (let i = 0; i < 40; i++) { const n = await p.evaluate(() => [document.querySelectorAll('.ga-gates li.ga-on').length, document.querySelectorAll('.ga-gates li:not(.ga-on)').length]); if (n[0] && n[1]) break; await p.evaluate(() => scrollBy(0, 120)); await p.waitForTimeout(150); }
      gates = await p.evaluate(s => { const S = new Function('return ' + s)(); const on = document.querySelector('.ga-gates li.ga-on'), off = document.querySelector('.ga-gates li:not(.ga-on)');
        if (!on || !off) return 'BRAK pary on/off';
        const r = x => ({ li: S(x), dot: S(x.querySelector('i')), line: S(x, '::before'), em: S(x.querySelector('em')) });
        return { on: r(on), off: r(off), n: [document.querySelectorAll('.ga-gates li.ga-on').length, document.querySelectorAll('.ga-gates li').length] }; }, st.toString());
      const box = await g.evaluate(e => e.getBoundingClientRect().toJSON());
      await p.screenshot({ path: `${out}/${w}-${fc}-gates.png`, clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: Math.min(w - Math.max(0, box.x - 8), box.width + 16), height: Math.min(600, box.height + 16) } }).catch(e => console.log('zrzut', e.message));
    }
    console.log(JSON.stringify({ w, fc, mq, toggle, gates }));
    await p.close();
  }
  await b.close();
})();
