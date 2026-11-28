import { chromium } from 'playwright'
import m from './chromium-exe.cjs'; const exe=m.chromiumExe()
import fs from 'fs'
const W=+process.argv[2]||390, H=+process.argv[3]||844
const b = await chromium.launch(exe?{executablePath:exe}:{})
const ctx = await b.newContext({ viewport: { width: W, height: H } })
await ctx.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }) })
const p = await ctx.newPage()
await p.goto('http://localhost:3000/nawyko', { waitUntil: 'load' }); await p.waitForTimeout(1500)
await p.addScriptTag({ content: fs.readFileSync('/home/claude/roc/scripts/pin-every-section.js','utf8') })
const s = await p.evaluate(()=>{const e=document.getElementById('cockpit');const r=e.getBoundingClientRect();return {y:r.top+scrollY,h:r.height}})
let last=-1
for (let y=s.y-200; y<s.y+s.h; y+=60){
  await p.evaluate(y=>scrollTo(0,y),y); await p.waitForTimeout(120)
  const r = await p.evaluate(()=>{const t=document.querySelector('.nk-ck-tab[aria-selected=true]');const m=document.querySelector('.nk-ck-more');const row=document.querySelector('.nk-ck-tabs')
   const a=t.getBoundingClientRect(),mb=m.getBoundingClientRect(),rr=row.getBoundingClientRect();const i=[...row.children].indexOf(t)
   return {i,tl:a.left,tr:a.right,ml:m.hidden?null:mb.left,rowR:rr.right,sl:row.scrollLeft,W:innerWidth}})
  if(r.i!==last){await p.waitForTimeout(500);const r2=await p.evaluate(()=>{const t=document.querySelector('.nk-ck-tab[aria-selected=true]');const m=document.querySelector('.nk-ck-more');const row=document.querySelector('.nk-ck-tabs');const a=t.getBoundingClientRect();return {tl:Math.round(a.left),tr:Math.round(a.right),ml:m.hidden?null:Math.round(m.getBoundingClientRect().left),sl:row.scrollLeft}});console.log(r.i, JSON.stringify(r2), r2.ml!=null&&r2.tr>r2.ml?'POD PRZYCISKIEM':'ok');last=r.i}
}
await b.close()
