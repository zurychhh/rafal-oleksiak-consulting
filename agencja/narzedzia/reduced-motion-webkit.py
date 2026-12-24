# Reduced motion w silniku Safari (WebKitGTK + selenium), R134.
# WebKitGTK bierze prefers-reduced-motion z ustawienia GTK gtk-enable-animations;
# skrypt uruchamia siebie z XDG_CONFIG_HOME wskazującym settings.ini z 0 (reduce) albo 1 (kontrola).
# Uwaga: okno WebKitGTK ma min. szerokość ok. 447 px (innerWidth), więc „390” to w praktyce 447.
# Użycie: xvfb-run -a python3 -I agencja/narzedzia/reduced-motion-webkit.py http://localhost:3123 / /nawyko
import os, sys, subprocess, tempfile, time
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
base, routes = sys.argv[1], sys.argv[2:]
if os.environ.get('RM_CHILD') is None:
    for anim in ('0', '1'):
        d = tempfile.mkdtemp(); os.makedirs(d + '/gtk-3.0'); os.makedirs(d + '/gtk-4.0')
        for v in ('gtk-3.0', 'gtk-4.0'):
            open(f'{d}/{v}/settings.ini', 'w').write(f'[Settings]\ngtk-enable-animations={anim}\n')
        subprocess.run([sys.executable, '-I', __file__, *sys.argv[1:]], env={**os.environ, 'XDG_CONFIG_HOME': d, 'RM_CHILD': anim})
    sys.exit(0)
COUNT = "return document.getAnimations().filter(a=>a.playState==='running').length"
INLINE = """const r=document.querySelector('#dc-root')||document.body;const els=[...r.querySelectorAll('*')].slice(0,800);
const snap=()=>els.map(e=>e.getAttribute('style')||'');const a=snap();window.scrollBy(0,60);
return new Promise(res=>setTimeout(()=>{const b=snap();res(a.filter((s,i)=>s!==b[i]).length)},700));"""
drv = webdriver.WebKitGTK(options=Options(), service=Service('/usr/bin/WebKitWebDriver'))
for route in routes:
    for w, h in ((390, 844), (1440, 900)):
        drv.set_window_size(w, h + 100); drv.get(base + route); time.sleep(3)
        mq = drv.execute_script("return matchMedia('(prefers-reduced-motion: reduce)').matches")
        out = [drv.execute_script(COUNT)]
        for f in (0.25, 0.5, 0.75, 0.95):
            drv.execute_script("window.scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*arguments[0])", f); time.sleep(0.8)
            out.append(drv.execute_script(COUNT))
        drv.execute_script("window.scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*0.3)"); time.sleep(0.8)
        inl = drv.execute_script("return (async()=>{" + INLINE + "})()")
        iw = drv.execute_script('return innerWidth')
        if w == 390: drv.save_screenshot(f"/tmp/claude-0/s/wk-rm{route.replace('/', '_')}-{os.environ['RM_CHILD']}.png")
        print(f"{route} {w}(inner {iw}) gtk-anim={os.environ['RM_CHILD']} reduce-match={mq}: load={out[0]} scroll={'/'.join(map(str,out[1:]))} inline-changed={inl}", flush=True)
drv.quit()
