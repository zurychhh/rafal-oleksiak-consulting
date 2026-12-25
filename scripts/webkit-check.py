# WebKit (Safari engine) check of a page at iPhone size: screenshots at scroll positions and phone-frame widths.
# Why: Chromium-only gates missed a phone that collapsed into a thin bar on iPhone and Mac Safari (Rafał, 24.11.2026).
# Setup (once per container; Playwright's own WebKit download is blocked here):
#   apt-get update && apt-get install -y webkit2gtk-driver xvfb && pip install --break-system-packages selenium
# Usage (local server only, never the production domain):
#   xvfb-run -a python3 -I scripts/webkit-check.py http://localhost:3000/nawyko /tmp/wk-nawyko [css-override-file]
#   WK_W=1440 xvfb-run -a python3 -I scripts/webkit-check.py ...   # Mac size (1440x900, desktop Safari UA)
# Fail rule for the gate: any visible phone narrower than 150 px -> exit code 1 and a FAIL line.
# WK_SCENE=1: WebDriver sets navigator.webdriver, so pages that fall back to their static layout for robots (/work/genactiv)
#   never show the pinned scene here. With WK_SCENE=1 the script hides navigator.webdriver, leaves via client-side navigation
#   (WK_AWAY, default /privacy) and comes back, so the scene mounts in scroll mode; then it screenshots the pinned track
#   (.ga-track or .nk-scene.is-scroll — .nk-track is the 30-day slider, not the scene; fixed 24.11 R4p6) every 8% of its scroll length. Same fail rule. (24.11.2026, spec 15 B)
# Keyboard note (25.12.2026, R149): default Safari (without "Press Tab to highlight each item") likely moves Tab only between
#   text fields and lists, skipping links AND buttons (search-result title: Atlassian JRACLOUD-84700 "Tab key does not focus on
#   new Atlaskit button by default in Safari"; content not read). Browser trait, not a page bug: WebKitGTK here tabs through
#   everything, so keyboard gates measure the strict superset. Full keyboard check in Safari = with that option on.
import os, sys, time
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service

url, out = sys.argv[1], sys.argv[2]
override = open(sys.argv[3]).read() if len(sys.argv) > 3 else None
UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 "
      "(KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1")
W = int(os.environ.get("WK_W", "390"))
H_VIEW = int(os.environ.get("WK_H", "844" if W < 800 else "900"))  # WK_H: niski laptop, np. 620 (spec 25 A3)
if W >= 800:
    UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/605.1.15 "
          "(KHTML, like Gecko) Version/18.0 Safari/605.1.15")
opts = Options()

opts.add_argument("--automation")
# R6' q5 B (spec 39, recenzja 46 Drobne 4): kod wyjscia = wynik. Jedyne miejsce wyjscia to finish() na koncu pliku:
# 0 = PASS, 1 = FAIL, 2 = blad skryptu/sterownika (linia ERROR). Blad przy zamykaniu sterownika nie zmienia wyniku
# (linia WARN), a os._exit po flush omija sprzatanie interpretera (watki/destruktory selenium), zeby nic po linii
# wyniku nie moglo podmienic kodu. gates.sh i tak wymaga zgodnosci kodu z linia (gates_result w gates-lib.sh).
def finish(code, line):
    print(line)
    sys.stdout.flush(); sys.stderr.flush()
    os._exit(code)

try:
    drv = webdriver.WebKitGTK(options=opts, service=Service("/usr/bin/WebKitWebDriver"))
except Exception as e:
    finish(2, f"ERROR: WebKitWebDriver did not start: {type(e).__name__}: {str(e).splitlines()[0] if str(e) else ''}")
class SceneMissing(Exception):
    pass

bad = []
seen = 0
early = None
try:
    drv.set_window_size(W, H_VIEW)
    drv.get(url)
    time.sleep(3)
    if override:
        drv.execute_script("var s=document.createElement('style');s.textContent=arguments[0];document.head.appendChild(s);", override)
        time.sleep(1)
    vw = drv.execute_script("return [window.innerWidth, window.innerHeight]")
    print("viewport", vw)
    # Safari 26+ supports CSS scroll-driven animations (webkit.org/blog/17333); iOS 18 does not -> always @supports + static fallback.
    print("supports animation-timeline:scroll()", drv.execute_script("return CSS.supports('animation-timeline','scroll()')"),
          "| engine", drv.execute_script("return navigator.userAgent.match(/AppleWebKit\\/[\\d.]+/)?.[0]"))
    H = drv.execute_script("return document.documentElement.scrollHeight")
    PHONES = os.environ.get('WK_PHONES', '.nk-phone,.ga-phone,.nk-hphone,.nk-kp-phone,.nk-fz-phone')
    plan = [(f, int(H * f)) for f in [0.0, 0.08, 0.16, 0.24, 0.4, 0.6, 0.8, 0.97]]
    if os.environ.get("WK_SCENE") == "1":
        path = drv.execute_script("return location.pathname + location.search")
        drv.execute_script("Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false,configurable:true})")
        drv.execute_script("window.next.router.push(arguments[0])", os.environ.get("WK_AWAY", "/privacy"))
        time.sleep(2)
        drv.execute_script("window.next.router.push(arguments[0])", path)
        time.sleep(3)
        t = drv.execute_script("const e=document.querySelector('.ga-track,.nk-scene.is-scroll');if(!e)return null;"
                               "const r=e.getBoundingClientRect();return [r.top+scrollY, r.height-innerHeight]")
        print("scene track (top, span):", t)
        if not t:
            raise SceneMissing()
        plan = [(round(k * 0.08, 2), int(t[0] + min(1, k * 0.08) * t[1])) for k in range(13)] + [(1.0, int(t[0] + t[1]))]
    for i, (frac, y) in enumerate(plan):
        drv.execute_script("window.scrollTo(0, arguments[0])", y)
        time.sleep(1.2)
        phones = drv.execute_script(
            "return [...document.querySelectorAll(arguments[0])].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})", PHONES)
        print(f"scroll {frac:.2f} visible phones (w,h):", phones)
        bad += [p for p in phones if p[0] < 150]
        seen += len(phones)
        drv.save_screenshot(f"{out}-{i}.png")
except SceneMissing:
    early = (1, "FAIL: WK_SCENE=1 but no pinned track mounted")
except Exception as e:
    early = (2, f"ERROR: {type(e).__name__}: {(str(e).splitlines() or [''])[0]}")
finally:
    try:
        drv.quit()
    except Exception as e:
        print(f"WARN: driver quit failed ({type(e).__name__}) - result unaffected")
if early:
    finish(*early)
if bad:
    finish(1, f"FAIL: phone narrower than 150 px: {bad}")
# R6 p2 (lekcja R28): po przebudowie R6 p1 telefony /nawyko mialy nowe klasy, selektor ich nie znal i bramka mowila PASS
# przy zerze zmierzonych telefonow. Trasa, ktora MA telefony, z zerem widocznych = bramka slepa = FAIL.
if seen == 0 and any(k in url for k in ("/nawyko", "/work/")):
    finish(1, "FAIL: zero visible phones measured on a route that has phones - selector out of date (blind gate)")
finish(0, "PASS: no visible phone narrower than 150 px")
