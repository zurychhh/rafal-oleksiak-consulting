// pkt 150: czy background: Highlight w @media (forced-colors: active) przetrwa BEZ forced-color-adjust:none?
// Strona syntetyczna (kopia reguł .ga-toggle z app/work/genactiv), Chromium z emulacją forcedColors:'active'.
const { chromium } = require('playwright');
const css = `
.ga-toggle{position:relative;display:inline-block;width:52px;height:30px;border-radius:999px;background:#3a2a2d;margin:8px}
.ga-toggle::after{content:'';position:absolute;top:4px;left:4px;width:22px;height:22px;border-radius:50%;background:#c9bfc1}
.ga-toggle.ga-on{background:#c0392b}.ga-toggle.ga-on::after{left:auto;right:4px;background:#fff}
@media (forced-colors: active){
 .A.ga-on{background:Highlight}
 .B.ga-on{background:Highlight;forced-color-adjust:none}
 .C{border:1px solid CanvasText}.C.ga-on{background:Highlight}.C::after{background:CanvasText}.C.ga-on::after{background:HighlightText}
 .D{border:1px solid CanvasText}.D.ga-on{background:Highlight;forced-color-adjust:none}.D::after{background:CanvasText;forced-color-adjust:none}.D.ga-on::after{background:HighlightText}
}`;
const html = `<style>${css}</style><body style="background:#fff">` +
 ['A','B','C','D'].map(v=>`<div id="${v}"><b>${v}</b> <span class="ga-toggle ${v}"></span><span class="ga-toggle ${v} ga-on"></span></div>`).join('') + '</body>';
(async()=>{
 const b = await chromium.launch(); const out = {};
 for (const fc of ['none','active']) {
  const p = await b.newPage({viewport:{width:390,height:300}});
  await p.emulateMedia({forcedColors: fc}); await p.setContent(html);
  out[fc] = await p.evaluate(()=>({mm: matchMedia('(forced-colors: active)').matches,
   rows: ['A','B','C','D'].map(v=>{const [off,on]=document.querySelectorAll('#'+v+' .ga-toggle');const g=e=>getComputedStyle(e);
    return {v, off:g(off).backgroundColor, on:g(on).backgroundColor, onBorder:g(on).borderTopStyle+' '+g(on).borderTopColor,
     knobOff:getComputedStyle(off,'::after').backgroundColor, knobOn:getComputedStyle(on,'::after').backgroundColor,
     fca: g(on).forcedColorAdjust};})}));
  await p.screenshot({path:`${process.argv[2]}/fc150-${fc}.png`}); await p.close();
 }
 console.log(JSON.stringify(out,null,1)); await b.close();
})();
