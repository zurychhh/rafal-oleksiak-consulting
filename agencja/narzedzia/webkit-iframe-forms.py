# Pomiar (pkt 128 kolejki, 24.12.2026): /calculator i /tool w ramce 390 (posrednik strip-xfo-proxy.py) vs okno 447 w WebKitGTK.
# R138: licz tylko widoczne (checkVisibility) i bez nakladek fixed; ponizej 24 px blad tylko bez wyjatku odstepu (kolo 24 px, jak axe target-size).
# R139: element w przewijanym/obcietym kontenerze (overflow-x auto/scroll/hidden/clip) nie jest 'poza oknem' (pasek zakladek /nawyko).
# Mierzy: szerokosc, przelewanie poziome, elementy poza oknem, pola/przyciski widoczne i ich rozmiar (<24 px = cel dotyku za maly, WCAG 2.2 SC 2.5.8), tabele szersze niz okno.
# xvfb-run -a python3 -I agencja/narzedzia/webkit-iframe-forms.py <harness_url> <direct_url> <prefiks_zrzutu>
import sys,time,json
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
M="""const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(!e.checkVisibility||e.checkVisibility({opacityProperty:true,visibilityProperty:true}))};
const ctl=[...document.querySelectorAll('input:not([type=hidden]),select,textarea,button,[role=slider],[role=button]')].filter(vis);
const C=e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};const sm=e=>{const r=e.getBoundingClientRect();return Math.min(r.width,r.height)<24};const small=ctl.filter(e=>sm(e)&&ctl.some(o=>o!==e&&getComputedStyle(o).position!=='fixed'&&(()=>{const [x,y]=C(e),q=o.getBoundingClientRect();const d=Math.hypot(Math.max(q.left-x,0,x-q.right),Math.max(q.top-y,0,y-q.bottom));return sm(o)?Math.hypot(x-C(o)[0],y-C(o)[1])<24:d<12})())).map(e=>e.tagName+'.'+(e.type||'')+':'+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height));
const out=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();if(!(r.width>0&&r.right>innerWidth+1&&getComputedStyle(e).position!=='fixed'))return false;for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){if(/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX))return false}return true}).map(e=>e.tagName+'.'+String(e.className).slice(0,30));
const tw=[...document.querySelectorAll('table')].map(t=>Math.round(t.getBoundingClientRect().width));
const iw=ctl.filter(e=>e.tagName==='INPUT'||e.tagName==='SELECT').map(e=>Math.round(e.getBoundingClientRect().width));
return {vw:innerWidth,sw:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,controls:ctl.length,small:small,outside:out.slice(0,8),outsideN:out.length,tables:tw,inputW:[Math.min(...iw),Math.max(...iw)]}"""
def run(d,label,out):
  print(label,json.dumps(d.execute_script(M)))
  H=d.execute_script("return document.documentElement.scrollHeight")
  for i,f in enumerate([0,.35,.7]):
    d.execute_script("scrollTo(0,arguments[0])",int(H*f)); time.sleep(1)
    d.save_screenshot(f"{out}-{label}-{i}.png")
o=Options(); o.add_argument("--automation")
d=webdriver.WebKitGTK(options=o,service=Service("/usr/bin/WebKitWebDriver"))
try:
  d.set_window_size(390,844)
  d.get(sys.argv[1]); time.sleep(4)
  d.switch_to.frame(d.find_element("id","f")); run(d,"frame",sys.argv[3]); d.switch_to.default_content()
  d.get(sys.argv[2]); time.sleep(4); run(d,"direct",sys.argv[3])
finally: d.quit()
