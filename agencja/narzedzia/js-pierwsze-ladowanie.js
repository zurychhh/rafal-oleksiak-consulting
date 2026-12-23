const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
const R=process.argv.slice(2);for(const r of (R.length?R:['/nawyko','/work/genactiv'])){for(const w of [390,1440]){
const p=await b.newPage({viewport:{width:w,height:844}});let raw=0,enc=0,n=0;
p.on('response',async res=>{const u=res.url();if(!u.endsWith('.js')&&!u.includes('.js?'))return;n++;try{const bd=await res.body();raw+=bd.length;}catch{};const h=await res.allHeaders();enc+=+(h['content-length']||0);});
await p.goto('http://localhost:3123'+r,{waitUntil:'networkidle'});await p.waitForTimeout(800);
console.log(r,w,'pliki',n,'JS rozpakowany KB',(raw/1024).toFixed(1));await p.close();}}
await b.close();})();
