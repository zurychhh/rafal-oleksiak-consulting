const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const w of [390,1440]){const p=await b.newPage({viewport:{width:w,height:844}});
await p.coverage.startJSCoverage({resetOnNavigation:false});
await p.goto('http://localhost:3123/',{waitUntil:'networkidle'});await p.waitForTimeout(1500);
const c=await p.coverage.stopJSCoverage();let T=0,U=0;
for(const e of c){if(!e.url.includes('/dc/'))continue;const len=(e.source||'').length;
// count bytes covered by functions with count>0, using block ranges: compute uncovered via ranges count==0 nested
const arr=new Uint8Array(len);for(const f of e.functions)for(const r of f.ranges){const v=r.count>0?1:0;for(let i=r.startOffset;i<r.endOffset&&i<len;i++)arr[i]=v;}
let used=0;for(let i=0;i<len;i++)used+=arr[i];T+=len;U+=used;
console.log(w,e.url.split('/').pop(),(len/1024).toFixed(1),'KB, wykonane',(used/1024).toFixed(1),'KB',(100*used/len).toFixed(0)+'%');}
console.log(w,'RAZEM /dc',(T/1024).toFixed(1),'KB, wykonane',(U/1024).toFixed(1),'KB');await p.close();}
await b.close();})();
