import chromiumExeMod from './scripts/chromium-exe.cjs'; const { chromiumExe } = chromiumExeMod
import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: chromiumExe() })
const p = await b.newPage({ viewport: { width: 390, height: 844 } })
p.on('console', m => { if (m.type()==='error') console.log('ERR', m.text().slice(0,300)) })
p.on('pageerror', e => console.log('PAGEERR', e.message.slice(0,300)))
await p.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }))
await p.goto('http://localhost:3100/nawyko', { waitUntil: 'networkidle' })
await p.waitForTimeout(1500)
console.log(await p.evaluate(() => [...document.querySelectorAll('section[data-pin]')].map(s=>s.id+':'+s.dataset.pin+':'+s.style.cssText.slice(0,80))))
await b.close()
