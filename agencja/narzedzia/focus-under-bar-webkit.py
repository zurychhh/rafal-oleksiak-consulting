# pkt 134 (25.12.2026): Shift+Tab od dolu w WebKitGTK (okno min. 447 px) — czy fokus znika CALY pod przypietym paskiem u gory (WCAG 2.2 SC 2.4.11).
# PROBE z focus-under-bar-any.js. Klawisze wysylane do aktywnego elementu (R141). xvfb-run -a python3 -I focus-under-bar-webkit.py <url> <selektor> [szer] [wys]
import sys,time,json,re,pathlib
from selenium import webdriver
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
js=pathlib.Path(__file__).with_name("focus-under-bar-any.js").read_text()
PROBE=re.search(r"const PROBE = `(.*?)`;",js,re.S).group(1).replace("${JSON.stringify(BARSEL_ARG)}",json.dumps(sys.argv[2]))
P="return (function(){"+PROBE.replace(";(()=>{",";return (()=>{",1)+"})()"
o=Options(); o.add_argument("--automation")
d=webdriver.WebKitGTK(options=o,service=Service("/usr/bin/WebKitWebDriver"))
try:
  d.set_window_size(int(sys.argv[3]) if len(sys.argv)>3 else 390,int(sys.argv[4]) if len(sys.argv)>4 else 844)
  d.get(sys.argv[1]); time.sleep(6)
  d.execute_script("scrollTo(0,document.documentElement.scrollHeight)"); time.sleep(1)
  d.execute_script("const f=[...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(e=>e.tabIndex>=0&&!e.disabled&&e.getClientRects().length);f[f.length-1].focus();")
  steps=shown=0; full=[]; vw=d.execute_script("return innerWidth")
  for i in range(200):
    d.switch_to.active_element.send_keys(Keys.SHIFT+Keys.TAB); time.sleep(0.7)
    c=d.execute_script(P)
    if not c or c.get("zero") or c.get("inBar"): continue
    steps+=1; shown+=1 if c.get("on") else 0
    if c.get("full"):
      full.append(c)
      if len(full)==1: d.save_screenshot("agencja/zrzuty/2026-12-25-focus-pod-paskiem-webkit-%d.png"%vw)
    if d.execute_script("return scrollY<5"): break
  print(json.dumps({"engine":"webkitgtk","vw":vw,"steps":steps,"shownSteps":shown,"full":len(full),"ex":full[:3]}))
finally: d.quit()
