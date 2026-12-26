// pkt 146: przewijanie do stanu, ktory powstaje po przewinieciu
// pkt 143: stany wybrania i fokus /nawyko w trybie forced-colors (Chromium emulacja)
// uzycie: node agencja/narzedzia/forced-colors-check.js http://localhost:3123/nawyko outdir ['sel1||sel2']  (pkt 145: lista selektorow z argumentu)
const { chromium } = require(process.env.PW || 'playwright');
const [url, out, list] = process.argv.slice(2);
const SEL = list ? list.split('||') : ['.nk-ck-tab[aria-selected="true"]', '.nk-sw[aria-pressed="true"]', '.nk-htabs .is-on', '.nk-fz-dots .is-on, .nk-fz-dots [aria-current]'];
(async () => {
  const b = await chromium.launch();
  for (const w of [390, 1440]) for (const fc of ['none', 'active']) {
    const p = await b.newPage({ viewport: { width: w, height: w < 800 ? 844 : 900 } });
    await p.emulateMedia({ forcedColors: fc, reducedMotion: 'reduce' });
    await p.goto(url, { waitUntil: 'networkidle' });
    const mq = await p.evaluate(() => matchMedia('(forced-colors: active)').matches);
    for (const s of SEL) {
      const loc = p.locator(s).first();
      // pkt 146: stan powstaje po przewinieciu — przewijaj co 0,7 ekranu, az selektor sie pojawi
      if (!(await loc.count())) { await p.evaluate(() => scrollTo(0, 0)); for (let i = 0; i < 80 && !(await loc.count()); i++) { const end = await p.evaluate(() => { scrollBy(0, innerHeight * 0.7); return innerHeight + scrollY >= document.documentElement.scrollHeight - 2; }); await p.waitForTimeout(250); if (end) break; } }
      if (!(await loc.count())) { console.log(w, fc, s, 'BRAK'); continue; }
      await loc.scrollIntoViewIfNeeded().catch(()=>{});
      // porownanie z niewybranym rodzenstwem
      const r = await loc.evaluate(el => {
        const sib = [...el.parentElement.children].find(x => x !== el && x.tagName === el.tagName);
        const g = e => { const c = getComputedStyle(e); const sp = e.matches('label,input') ? (e.querySelector('span')||e.nextElementSibling) : null; const cs = sp ? getComputedStyle(sp) : null; return { bg: c.backgroundColor, fg: c.color, bs: c.boxShadow, ol: c.outlineStyle + ' ' + c.outlineWidth, bd: c.borderTopStyle + ' ' + c.borderTopWidth + ' ' + c.borderTopColor, fca: c.forcedColorAdjust, spanBg: cs ? cs.backgroundColor : null, spanBs: cs ? cs.boxShadow : null }; };
        const a = g(el), z = sib ? g(sib) : null;
        const diff = z ? Object.keys(a).filter(k => a[k] !== z[k]) : null;
        return { sel: a, sib: z, diff };
      });
      console.log(JSON.stringify({ w, fc, mq, s, diff: r.diff, sel: r.sel, sib: r.sib }));
      const name = s.replace(/[^a-z]+/gi, '_').slice(0, 30);
      await loc.screenshot({ path: `${out}/${w}-${fc}-${name}.png` }).catch(()=>{});
    }
    // fokus: pierwsza zakladka kokpitu klawiatura
    const t = p.locator('.nk-ck-tab').first();
    if (await t.count()) { await t.focus(); const o = await t.evaluate(e => { const c = getComputedStyle(e); return c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor; }); console.log(w, fc, 'fokus nk-ck-tab outline:', o); }
    await p.close();
  }
  await b.close();
})();
