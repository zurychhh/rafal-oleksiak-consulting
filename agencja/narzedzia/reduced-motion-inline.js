// Druga warstwa (R133): ruch liczony w JS przez style inline (szablon /dc/ na `/`) nie widać w getAnimations.
// Porównuje atrybuty style pod #dc-root przy przewijaniu, reduce vs no-preference (kontrola pozytywna). Uruchamiać spoza repo (R128).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const rm of ['reduce','no-preference']){const c=await b.newContext({viewport:{width:390,height:844},reducedMotion:rm});const p=await c.newPage();
await p.goto('http://localhost:3100/',{waitUntil:'networkidle'});await p.waitForTimeout(1500);
const snap=()=>p.evaluate(()=>[...document.querySelectorAll('#dc-root [style]')].map(e=>e.getAttribute('style')));
await p.evaluate(()=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*0.4));await p.waitForTimeout(800);const a=await snap();
await p.evaluate(()=>scrollBy(0,60));await p.waitForTimeout(100);const m=await snap();
await p.waitForTimeout(1200);const z=await snap();
let d1=0,d2=0;for(let i=0;i<Math.min(a.length,m.length);i++){if(a[i]!==m[i])d1++;}for(let i=0;i<Math.min(m.length,z.length);i++){if(m[i]!==z[i])d2++;}
console.log(rm,'elements',a.length,'changed on 60px scroll',d1,'still changing after',d2);await c.close();}
await b.close();})();
