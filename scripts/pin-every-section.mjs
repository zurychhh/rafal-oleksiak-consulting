#!/usr/bin/env node
// PILNE TERAZ 3 pkt 2: bramka pin-every-section (Chromium). Każda sekcja /nawyko z >= 2 opcjami musi być przypięta, a
// przewinięcie przez jej tor zwykłym przewijaniem musi zmienić stan co najmniej (opcje - 1) razy. Pomiar: scripts/pin-every-section.js.
// navigator.webdriver = false (jak cockpit-pin/step-pin). Wypisuje tabelę sekcji; FAIL wymienia sekcje bez przypięcia.
// Uzycie: node scripts/pin-every-section.mjs <url localhost> [WxH ...]   (domyślnie 390x844 1440x900). Kod 1 = FAIL.
import chromiumExeMod from './chromium-exe.cjs'; const { chromiumExe } = chromiumExeMod
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
const args = process.argv.slice(2)
const url = args[0]
if (!url || !/^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(url)) { console.error('podaj URL localhost'); process.exit(2) }
const vps = (args.slice(1).length ? args.slice(1) : ['390x844', '1440x900']).map((s) => s.split('x').map(Number))
const PES = readFileSync(new URL('./pin-every-section.js', import.meta.url), 'utf8')
const exe = chromiumExe()
const b = await chromium.launch(exe ? { executablePath: exe } : {})
let fails = 0, checked = 0
for (const [W, H] of vps) {
  const ctx = await b.newContext({ viewport: { width: W, height: H } })
  await ctx.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }) })
  const p = await ctx.newPage()
  await p.goto(url, { waitUntil: 'load' })
  await p.waitForTimeout(1500)
  await p.addScriptTag({ content: PES })
  // przewinięcie całej strony raz (dopasowania scen liczą się blisko ekranu)
  const total = await p.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < total; y += H) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(60) }
  const inv = await p.evaluate(() => PES.inventory())
  console.log(`== ${W}x${H}`)
  for (const s of inv.filter((s) => s.options >= 2 && !s.hidden)) {
    checked++
    // tor: od wejścia sekcji na górę ekranu do jej końca; 6 próbek na opcję
    const fresh = await p.evaluate((id) => { const e = document.getElementById(id).getBoundingClientRect(); return { y: e.top + scrollY, h: e.height } }, s.id)
    const span = Math.max(0, fresh.h - H * 0.2)
    const N = Math.max(12, s.options * 6)
    const seen = []
    let stuckSeen = 0
    for (let i = 0; i <= N; i++) {
      await p.evaluate((y) => scrollTo(0, y), Math.round(fresh.y - H * 0.3 + ((span + H * 0.3) * i) / N))
      await p.waitForTimeout(140)
      const g = await p.evaluate((id) => PES.sig(id), s.id)
      if (await p.evaluate((id) => PES.stuck(id), s.id)) stuckSeen++
      if (seen[seen.length - 1] !== g) seen.push(g)
    }
    const changes = seen.length - 1
    const pinNow = stuckSeen >= 2
    const ok = pinNow && changes >= s.options - 1
    if (!ok) fails++
    console.log(`  ${ok ? 'PASS' : 'FAIL'} #${s.id} opcji=${s.options} przypieta=${pinNow}(${stuckSeen}/${N + 1}) zmian_z_przewijania=${changes}`)
  }
  await ctx.close()
}
await b.close()
if (!checked) { console.log('PINEVERY FAIL NIETESTOWANE (0 sekcji z opcjami)'); process.exit(1) }
console.log(`PINEVERY ${fails ? 'FAIL' : 'PASS'} sekcji=${checked} bez_przypiecia_lub_krokow=${fails}`)
process.exit(fails ? 1 : 0)
