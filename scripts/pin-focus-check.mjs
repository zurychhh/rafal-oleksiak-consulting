#!/usr/bin/env node
import chromiumExeMod from './chromium-exe.cjs'; const { chromiumExe } = chromiumExeMod
// PILNE TERAZ 3 resztka (d), recenzja 62: Tab po elementach przypietych scen /nawyko (data-pin) — kazdy fokus musi byc
// w calosci w oknie (WCAG 2.4.11 Focus Not Obscured): nie nad gora ekranu, nie pod paskiem cookies / dolna krawedzia,
// nie pod paskiem rozdzialow (position:fixed u gory). Start: fokus na pierwszym elemencie sekcji, potem Tab az fokus
// wyjdzie z sekcji + 1 (pierwszy element za scena tez musi byc widoczny) — oraz to samo Shift+Tab od konca.
// Element wyzszy niz okno (panel z tabindex): musi zaczynac sie w oknie albo pokrywac cala widoczna czesc.
// navigator.webdriver = false (inaczej sceny nie sa przypiete). Bez zapisanej zgody = z paskiem cookies.
// Uzycie: node scripts/pin-focus-check.mjs <url /nawyko> [WxH ...]   Kod 1 = FAIL, 2 = blad uzycia. Tylko localhost.
import { chromium } from 'playwright'

const args = process.argv.slice(2)
const url = args[0]
if (!url || !/^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(url)) { console.error('podaj URL localhost'); process.exit(2) }
const vps = (args.slice(1).length ? args.slice(1) : ['390x844', '375x667', '1440x900', '1100x620'])
  .map((s) => s.split('x').map(Number))
const exe = chromiumExe()
const b = await chromium.launch(exe ? { executablePath: exe } : {})
let fails = 0, checks = 0

const STATE = () => {
  const e = document.activeElement
  if (!e || e === document.body) return null
  const r = e.getBoundingClientRect()
  const ch = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--consent-h')) || 0
  // najnizsza krawedz stalych pasków u gory (pasek rozdzialow), gdy widoczne i nie zawieraja fokusu
  let topBar = 0
  for (const n of document.querySelectorAll('body *')) {
    const s = getComputedStyle(n)
    if (s.position !== 'fixed' || s.visibility === 'hidden' || +s.opacity < 0.1 || n.contains(e)) continue
    const q = n.getBoundingClientRect()
    if (q.height > 0 && q.top <= 1 && q.bottom < innerHeight / 3 && q.width > innerWidth / 2) topBar = Math.max(topBar, q.bottom)
  }
  const sec = e.closest('section[id]')
  return {
    txt: (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40),
    sec: sec ? sec.id : '', pinned: !!(sec && sec.hasAttribute('data-pin')),
    top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), vh: innerHeight, ch, topBar: Math.round(topBar),
  }
}

for (const [W, H] of vps) {
  const ctx = await b.newContext({ viewport: { width: W, height: H } })
  await ctx.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false })
    try { localStorage.removeItem('cookie-consent') } catch {}
  })
  const p = await ctx.newPage()
  await p.goto(url, { waitUntil: 'load' })
  await p.waitForTimeout(2200) // pasek cookies pojawia sie ~1,7 s
  const ids = await p.evaluate(() => [...document.querySelectorAll('section[data-pin][id]')].map((s) => s.id))
  if (!ids.length) { fails++; console.log(`  FAIL ${W}x${H}: zero przypietych sekcji — NIETESTOWANE`); }
  for (const id of ids) {
    for (const dir of ['Tab', 'Shift+Tab']) {
      const ok = await p.evaluate(([id, back]) => {
        const f = [...document.getElementById(id).querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')]
          .filter((e) => !e.disabled && e.getClientRects().length)
        if (!f.length) return false
        const t = back ? f[f.length - 1] : f[0]
        t.scrollIntoView({ block: 'center' }); t.focus(); return true
      }, [id, dir !== 'Tab'])
      if (!ok) continue
      await p.waitForTimeout(500)
      let left = 0
      for (let i = 0; i < 40 && left < 2; i++) {
        if (i) { await p.keyboard.press(dir); await p.waitForTimeout(450) }
        const s = await p.evaluate(STATE)
        if (!s) break
        if (s.sec !== id) left++
        checks++
        const lo = s.topBar, hi = s.vh - s.ch
        // element wyzszy niz widoczna czesc okna (panel kokpitu 927–1431 px z tabindex) — wymagane: zaczyna sie w oknie
        // albo pokrywa cala widoczna czesc; nizszy — w calosci w oknie
        const tall = s.h > hi - lo
        const hidden = tall ? !((s.top >= lo - 1 && s.top < hi - 40) || (s.top <= lo && s.bottom >= hi)) : (s.bottom > hi + 1 || s.top < lo - 1)
        if (s.h && hidden) {
          fails++
          console.log(`  FAIL ${W}x${H} #${id} ${dir} → "${s.txt}" (#${s.sec}${s.pinned ? ' przypieta' : ''}) y=${s.top}..${s.bottom}, okno 0..${s.vh - s.ch} (pasek cookies ${s.ch}), pasek u gory do ${s.topBar}`)
        }
      }
    }
  }
  await ctx.close()
}
await b.close()
console.log(`pin-focus: ${checks} fokusow, ${fails} FAIL`)
if (!checks) { console.log('pin-focus: FAIL NIETESTOWANE'); process.exit(1) }
console.log(fails ? 'pin-focus: FAIL' : 'pin-focus: PASS')
process.exit(fails ? 1 : 0)
