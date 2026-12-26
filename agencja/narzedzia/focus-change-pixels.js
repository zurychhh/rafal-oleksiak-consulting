// Pkt 141 kolejki nauki (26.12.2026): WCAG 2.2 SC 2.4.13 (AAA) — pomiar na PIKSELACH, nie w kodzie.
// Dla kazdej kontrolki osiagalnej Tabem na trasie: zrzut obszaru wokol elementu z fokusem i bez fokusu,
// liczba pikseli, ktore zmienily kontrast >= 3:1 miedzy stanami, wobec wymaganej powierzchni
// (obwod elementu x 2 px). Uzycie: node focus-change-pixels.js <url> <szer> <kolor marki #RRGGBB> [maxKrokow]
// Tylko localhost. Bez animacji (reducedMotion), zeby roznica pochodzila tylko z fokusu.
const { chromium } = require('playwright')
const { PNG } = require('pngjs')
const [url, w = '390', colour = '#D6202B', max = '80'] = process.argv.slice(2)
if (!/^http:\/\/localhost/.test(url || '')) { console.error('tylko localhost'); process.exit(2) }
const lum = (r, g, b) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
;(async () => {
  const exe = require('../../scripts/chromium-exe.cjs').chromiumExe() || ''
  const br = await chromium.launch(require('fs').existsSync(exe) ? { executablePath: exe } : {})
  const pg = await br.newPage({ viewport: { width: +w, height: +w < 600 ? 844 : 900 }, reducedMotion: 'reduce' })
  await pg.addInitScript((c) => { try { localStorage.setItem('oc-brand-v1', JSON.stringify({ name: '', colour: c })); localStorage.setItem('cookie-consent', 'declined') } catch {} }, colour)
  await pg.goto(url, { waitUntil: 'networkidle' })
  await pg.waitForTimeout(800)
  const seen = new Set(); let pass = 0, fail = 0, skip = 0; const fails = []; let dup = 0, stop = 'limit krokow'
  for (let i = 0; i < +max; i++) {
    await pg.keyboard.press('Tab'); await pg.waitForTimeout(120)
    const info = await pg.evaluate(() => {
      const el = document.activeElement; if (!el || el === document.body) return null
      // znacznik tylko na biezacym elemencie: stary znacznik (po pominieciu) kazal blurowac inny element -> 0 zmian
      document.querySelectorAll('[data-fcp]').forEach((n) => n.removeAttribute('data-fcp'))
      el.setAttribute('data-fcp', '1')
      const r = el.getBoundingClientRect()
      const d = (el.tagName + '.' + (el.className && el.className.baseVal === undefined ? String(el.className).split(' ')[0] : '') + ' ' + (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30))
      return { d, x: r.x, y: r.y, sy: scrollY, w: r.width, h: r.height, vh: innerHeight, vw: innerWidth }
    })
    if (!info) continue
    const scrollY0 = info.sy
    const key = info.d + '@' + Math.round(info.x) + ',' + Math.round(info.y + scrollY0)
    if (seen.has(key)) { if (++dup > 3) { stop = 'powtorka: ' + key; break } continue }
    dup = 0; seen.add(key)
    if (info.w < 2 || info.h < 2 || info.y < 0 || info.y + info.h > info.vh) { skip++; continue }
    const pad = 14
    const clip = { x: Math.max(0, info.x - pad), y: Math.max(0, info.y - pad), width: Math.min(info.vw, info.x + info.w + pad) - Math.max(0, info.x - pad), height: Math.min(info.vh, info.y + info.h + pad) - Math.max(0, info.y - pad) }
    const shot = clip
    const a = PNG.sync.read(await pg.screenshot({ clip: shot }))
    // stan bez fokusu: ukrywamy pierscien przez blur, scroll stoi
    await pg.evaluate(() => { const el = document.querySelector('[data-fcp]'); el && el.blur() })
    await pg.waitForTimeout(80)
    const b = PNG.sync.read(await pg.screenshot({ clip: shot }))
    await pg.evaluate(() => { const el = document.querySelector('[data-fcp]'); if (el) { el.removeAttribute('data-fcp'); el.focus({ preventScroll: true }) } })
    if (process.env.DUMP && info.d.includes(process.env.DUMP)) { require('fs').writeFileSync(process.env.DUMP_DIR + '/a.png', PNG.sync.write(a)); require('fs').writeFileSync(process.env.DUMP_DIR + '/b.png', PNG.sync.write(b)) }
    let changed = 0
    for (let p = 0; p < a.data.length; p += 4) {
      if (ratio(lum(a.data[p], a.data[p + 1], a.data[p + 2]), lum(b.data[p], b.data[p + 1], b.data[p + 2])) >= 3) changed++
    }
    const dpr = a.width / clip.width
    const need = 2 * (info.w + info.h) * 2 * dpr * dpr // obwod x 2 px (w pikselach zrzutu)
    if (changed >= need) pass++
    else { fail++; fails.push(`${info.d} | zmienione ${changed} < wymagane ${Math.round(need)}`) }
  }
  console.log(JSON.stringify({ url, w, colour, kontrolki: seen.size, pass, fail, poza_oknem: skip, stop, fails }, null, 1))
  await br.close()
})()
