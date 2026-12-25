// Pkt 138: ile kroków Tab to linki, przyciski, pola formularza (domyślne Safari może pomijać linki — NIE SPRAWDZONE w treści źródła).
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:3123';
(async () => {
  const b = await chromium.launch();
  for (const r of ['/', '/nawyko', '/work/genactiv']) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    await p.goto(base + r, { waitUntil: 'networkidle' });
    const res = await p.evaluate(() => {
      const sel = 'a[href],button,input,select,textarea,summary,[tabindex]';
      const out = { link: 0, button: 0, field: 0, other: 0, buttonNames: [] };
      for (const el of document.querySelectorAll(sel)) {
        if (el.tabIndex < 0 || el.disabled || el.type === 'hidden') continue;
        if (el.closest('[inert],[aria-hidden="true"]')) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || !el.getClientRects().length) continue;
        const t = el.tagName;
        if (t === 'A') out.link++;
        else if (t === 'BUTTON' || t === 'SUMMARY' || ['button','submit','checkbox','radio'].includes(el.type)) { out.button++; if (out.buttonNames.length < 40) out.buttonNames.push((el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40)); }
        else if (['INPUT','SELECT','TEXTAREA'].includes(t)) out.field++;
        else out.other++;
      }
      return out;
    });
    console.log(r, JSON.stringify(res));
    await p.close();
  }
  await b.close();
})();
