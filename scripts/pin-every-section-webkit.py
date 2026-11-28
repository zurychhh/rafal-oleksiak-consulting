# PILNE TERAZ 3 pkt 2: bramka pin-every-section w silniku Safari (WebKitGTK). Ten sam pomiar co Chromium
# (scripts/pin-every-section.js). WebKitGTK pod automatyzacja ma navigator.webdriver = true, a strona wtedy nie przypina —
# dlatego adres dostaje ?pin=1 (dziala tylko na localhost, pinForced() w app/nawyko/step-pin.ts). Sekcje, ktore nie
# znaja ?pin=1 (final — wlasny mechanizm; kokpit zna ?pin=1 od 28.11 pkt 3), wypisuje jako „NIEZNANE-WD” zamiast FAIL/PASS.
# Uzycie: WK_W=390|1440 xvfb-run -a python3 -I scripts/pin-every-section-webkit.py http://localhost:3000/nawyko agencja/podglad/x
import os, sys, time
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service

url, out = sys.argv[1], sys.argv[2]
if not url.startswith(("http://localhost", "http://127.0.0.1")):
    sys.exit("tylko localhost")
url = url + ("&" if "?" in url else "?") + "pin=1"
W = int(os.environ.get("WK_W", "390"))
H = 844 if W < 800 else 900
PES = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "pin-every-section.js")).read()
WD_OWN = {"finale"}  # wlasny mechanizm przypiecia finalu ze straza webdriver; kokpit zna ?pin=1 od PILNE TERAZ 3 pkt 3
opts = Options()
opts.add_argument("--automation")
drv = webdriver.WebKitGTK(options=opts, service=Service("/usr/bin/WebKitWebDriver"))
fails, checked = 0, 0
try:
    drv.set_window_size(W, H)
    drv.get(url)
    time.sleep(4)
    ih = drv.execute_script("return innerHeight")
    drv.execute_script(PES)
    total = drv.execute_script("return document.documentElement.scrollHeight")
    for y in range(0, total, ih):
        drv.execute_script("scrollTo(0, arguments[0])", y); time.sleep(0.05)
    inv = drv.execute_script("return PES.inventory()")
    print(f"== WebKit {W}x{H} (okno {ih})")
    for s in inv:
        if s["options"] < 2 or s["hidden"]:
            continue
        r = drv.execute_script("var e=document.getElementById(arguments[0]).getBoundingClientRect();return [e.top+scrollY,e.height]", s["id"])
        span = max(0, r[1] - ih * 0.2)
        N = max(12, s["options"] * 6)
        seen = []
        stuck = 0
        for i in range(N + 1):
            drv.execute_script("scrollTo(0, arguments[0])", round(r[0] - ih * 0.3 + (span + ih * 0.3) * i / N))
            time.sleep(0.18)
            g = drv.execute_script("return PES.sig(arguments[0])", s["id"])
            if drv.execute_script("return PES.stuck(arguments[0])", s["id"]):
                stuck += 1
            if not seen or seen[-1] != g:
                seen.append(g)
            if i in (N // 3, (2 * N) // 3):
                drv.save_screenshot(f"{out}-{W}-{s['id']}-{i}.png")
        ch = len(seen) - 1
        pin = stuck >= 2
        ok = pin and ch >= s["options"] - 1
        if not ok and s["id"] in WD_OWN:
            print(f"  NIEZNANE-WD #{s['id']} opcji={s['options']} przypieta={pin} zmian={ch} (mechanizm bez ?pin=1)")
            continue
        checked += 1
        if not ok:
            fails += 1
        print(f"  {'PASS' if ok else 'FAIL'} #{s['id']} opcji={s['options']} przypieta={pin} zmian_z_przewijania={ch}")
finally:
    drv.quit()
if not checked:
    print("PINEVERY-WK FAIL NIETESTOWANE"); sys.exit(1)
print(f"PINEVERY-WK {'FAIL' if fails else 'PASS'} sekcji={checked} bledow={fails}")
sys.exit(1 if fails else 0)
