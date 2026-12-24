// Pomiar (pkt 131 kolejki, 24.12.2026): pasek zakladek kokpitu /nawyko z klawiatury, Chromium 390 i 1440 (Playwright).
// Tab z poprzedniego elementu fokusowalnego -> aktywna zakladka; ArrowRight x7 (zawijanie), End, Home; Tab -> panel.
// Dla kazdego kroku: id aktywnego elementu, aria-selected, czy zakladka cala widoczna w pasku i nie pod przyciskiem "›".
// node agencja/narzedzia/tabs-keyboard.js http://localhost:3100/nawyko
const { chromium } = require('playwright');
const PREP = `(()=>{const t=document.querySelector('.nk-ck-tabs [role=tab][aria-selected=true]');t.scrollIntoView({block:'center'});
const f=[...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(e=>e.tabIndex>=0&&!e.disabled&&e.checkVisibility());
const i=f.indexOf(t);const p=f[i-1];p.focus({preventScroll:true});return {prev:(p.id||p.className||p.tagName).toString().slice(0,40),idx:i}})()`;
const PROBE = `(()=>{const a=document.activeElement,l=document.querySelector('.nk-ck-tabs'),m=document.querySelector('.nk-ck-more');
const r=a.getBoundingClientRect(),L=l.getBoundingClientRect(),M=(m&&!m.hidden)?m.getBoundingClientRect():null;
const inBar=r.left>=L.left-1&&r.right<=L.right+1, underMore=!!M&&r.right>M.left+1&&r.left<M.right;
const inView=r.top>=0&&r.bottom<=innerHeight, partly=r.top<innerHeight&&r.bottom>0;
return {role:a.getAttribute('role'),id:a.id,text:(a.textContent||'').trim().slice(0,22),sel:a.getAttribute('aria-selected'),
 nSel:document.querySelectorAll('.nk-ck-tabs [role=tab][aria-selected=true]').length,
 tabbable:[...document.querySelectorAll('.nk-ck-tabs [role=tab]')].filter(e=>e.tabIndex===0).length,
 inBar,underMore,inView,partly,panelFor:a.getAttribute('aria-labelledby')}})()`;
const KEYS=['Tab','ArrowRight','ArrowRight','ArrowRight','ArrowRight','ArrowRight','ArrowRight','ArrowRight','End','Home','ArrowLeft','Tab'];
(async()=>{const fs=require('fs'),cand=['/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell','/opt/pw-browsers/chromium-1243/chrome-linux/chrome'].filter(x=>fs.existsSync(x));const b=await chromium.launch(cand.length?{executablePath:cand[0]}:{});
for(const w of [[390,844],[1440,900]]){const p=await b.newPage({viewport:{width:w[0],height:w[1]}});
 await p.goto(process.argv[2],{waitUntil:'networkidle'});await p.waitForTimeout(1500);
 const pre=await p.evaluate(PREP);await p.waitForTimeout(400);const rows=[];
 for(const k of KEYS){await p.keyboard.press(k);await p.waitForTimeout(700);rows.push([k,await p.evaluate(PROBE)]);}
 console.log(JSON.stringify({vw:w[0],pre,rows}));await p.close();}
await b.close();})();
