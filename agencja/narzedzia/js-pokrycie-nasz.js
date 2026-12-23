const {chromium}=require('playwright');
const route=process.argv[2]||'/nawyko';
(async()=>{const b=await chromium.launch();
for(const w of [390,1440]){const p=await b.newPage({viewport:{width:w,height:844}});
await p.coverage.startJSCoverage({resetOnNavigation:false});
await p.goto('http://localhost:3123'+route,{waitUntil:'networkidle'});await p.waitForTimeout(1500);
const c=await p.coverage.stopJSCoverage();const rows=[];
for(const e of c){if(!e.url.includes('/_next/static/'))continue;const src=e.source||'';const len=src.length;
const arr=new Uint8Array(len);for(const f of e.functions)for(const r of f.ranges){const v=r.count>0?1:0;for(let i=r.startOffset;i<r.endOffset&&i<len;i++)arr[i]=v;}
let used=0;for(let i=0;i<len;i++)used+=arr[i];
const fw=/react-dom|scheduler|next\/dist|__NEXT|turbopack|webpack/.test(src.slice(0,200000))&&!/nawyko|Tovemi|scratch/i.test(src);
rows.push({f:e.url.split('/').pop(),kb:len/1024,used:used/1024,fw});}
let o={T:0,U:0},f={T:0,U:0};
for(const r of rows){const t=r.fw?f:o;t.T+=r.kb;t.U+=r.used;console.log(w,r.fw?'FW ':'OUR',r.f,r.kb.toFixed(1),'KB wyk.',r.used.toFixed(1),(100*r.used/r.kb).toFixed(0)+'%');}
console.log(w,'NASZ',o.T.toFixed(1),'→',o.U.toFixed(1),'KB; FRAMEWORK',f.T.toFixed(1),'→',f.U.toFixed(1),'KB');await p.close();}
await b.close();})();
