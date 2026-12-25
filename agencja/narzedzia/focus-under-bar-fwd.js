// pkt 135 (25.12.2026): Tab W PRZOD od gory (wersja focus-under-bar-any.js). node focus-under-bar-fwd.js <url> <selektor paska> [aria — pasek widoczny = aria-hidden!=true, dla / z paskiem formularza na dole]
// pkt 134 (25.12.2026): wersja z dowolnym paskiem: node focus-under-bar-any.js <url> <selektor paska>
// Pomiar (pkt 133 kolejki, 25.12.2026): Shift+Tab od dolu /nawyko — czy element z fokusem jest zaslaniany W CALOSCI
// przez widoczny pasek rozdzialow .cb (WCAG 2.2 SC 2.4.11). 9 punktow prostokata przez elementFromPoint; po 2 odczytach
// (zaraz po klawiszu i po 600 ms — po przejsciu paska). node agencja/narzedzia/focus-under-bar.js http://localhost:3100/nawyko
const { chromium } = require('playwright');
const BARSEL_ARG=process.argv[3]||'.nk .cb';
const MODE_ARG=process.argv[4]||'data-on';
const PROBE = `const BARSEL=${JSON.stringify(BARSEL_ARG)},MODE=${JSON.stringify(MODE_ARG)};(()=>{const a=document.activeElement,cb=document.querySelector(BARSEL);if(!a||a===document.body)return null;
const on=cb&&(MODE==='aria'?(cb.getAttribute('aria-hidden')!=='true'&&getComputedStyle(cb).display!=='none'&&cb.getBoundingClientRect().top<innerHeight):cb.hasAttribute('data-on'));const r=a.getBoundingClientRect();if(!r.width||!r.height)return {zero:1};
if(cb&&cb.contains(a))return {inBar:1};const C=cb.getBoundingClientRect();
const xs=[r.left+1,r.left+r.width/2,r.right-1],ys=[r.top+1,r.top+r.height/2,r.bottom-1];let pts=0,cov=0;
for(const x of xs)for(const y of ys){if(x<0||y<0||x>=innerWidth||y>=innerHeight)continue;pts++;const e=document.elementFromPoint(x,y);if(e&&cb.contains(e))cov++;}
return {on,pts,cov,full:on&&pts>0&&cov===pts,top:Math.round(r.top),h:Math.round(r.height),barB:Math.round(C.bottom),
 t:(a.id||a.getAttribute('aria-label')||a.textContent||a.tagName).trim().slice(0,30)}})()`;
(async()=>{const fs=require('fs'),cand=['/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'].filter(x=>fs.existsSync(x));
const b=await chromium.launch(cand.length?{executablePath:cand[0]}:{});
for(const w of [[390,844],[1440,900],[1100,620]]){const p=await b.newPage({viewport:{width:w[0],height:w[1]}});
 await p.goto(process.argv[2],{waitUntil:'networkidle'});await p.waitForTimeout(1200);
 await p.evaluate(()=>{scrollTo(0,0);});await p.waitForTimeout(800);
 await p.evaluate(()=>{const f=[...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(e=>e.tabIndex>=0&&!e.disabled&&e.checkVisibility());document.activeElement&&document.activeElement.blur();});
 let steps=0,shownSteps=0,full0=[],full1=[];
 for(let i=0;i<400;i++){await p.keyboard.press('Tab');await p.waitForTimeout(60);const a=await p.evaluate(PROBE);
  await p.waitForTimeout(600);const c=await p.evaluate(PROBE);if(!c||c.zero||c.inBar)continue;steps++;if(c.on)shownSteps++;
  if(a&&a.full)full0.push(a);if(c.full)full1.push(c);
  if(await p.evaluate(()=>!!(document.activeElement&&document.activeElement.closest("footer"))))break;}
 console.log(JSON.stringify({vw:w,steps,shownSteps,fullAfter60ms:full0.length,fullAfter660ms:full1.length,ex:[...full0.slice(0,3),...full1.slice(0,3)]}));await p.close();}
await b.close();})();
