// Liczy działające animacje (document.getAnimations) przy reduce i no-preference
// (kontrola pozytywna, R132) po załadowaniu i w 4 pozycjach przewijania.
// Użycie: node agencja/narzedzia/reduced-motion.js http://localhost:3100 / /calculator
const { chromium } = require('playwright');
const [base, ...routes] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  for (const route of routes) for (const w of [390, 1440]) for (const rm of ['reduce', 'no-preference']) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, reducedMotion: rm });
    const p = await ctx.newPage();
    await p.goto(base + route, { waitUntil: 'networkidle' });
    await p.waitForTimeout(1500);
    const count = () => p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
    const out = [await count()];
    for (const f of [0.25, 0.5, 0.75, 0.95]) {
      await p.evaluate(f => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), f);
      await p.waitForTimeout(700);
      out.push(await count());
    }
    if (rm === 'reduce' && w === 390) await p.screenshot({ path: `/tmp/rm${route.replace(/\//g, '_') || '_root'}-390.png` });
    console.log(`${route} ${w} ${rm}: load=${out[0]} scroll25/50/75/95=${out.slice(1).join('/')}`);
    await ctx.close();
  }
  await b.close();
})();
