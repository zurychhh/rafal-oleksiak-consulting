# pkt 137 (25.12.2026): Tab W PRZOD od gory w WebKitGTK (wersja focus-under-bar-webkit.py z PROBE z focus-under-bar-fwd.js, tryb aria dla /).
# Odczyt po 0.7 s i potwierdzenie drugim odczytem po kolejnych 0.7 s (R146). Klawisze do aktywnego elementu (R141).
# xvfb-run -a python3 -I focus-under-bar-webkit-fwd.py <url> <selektor> [aria|data-on] [szer] [wys]
import sys,time,json,re,pathlib
from selenium import webdriver
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
js=pathlib.Path(__file__).with_name("focus-under-bar-fwd.js").read_text()
mode=sys.argv[3] if len(sys.argv)>3 else "data-on"
PROBE=re.search(r"const PROBE = `(.*?)`;",js,re.S).group(1).replace("${JSON.stringify(BARSEL_ARG)}",json.dumps(sys.argv[2])).replace("${JSON.stringify(MODE_ARG)}",json.dumps(mode))
P="return (function(){"+PROBE.replace(";(()=>{",";return (()=>{",1)+"})()"
o=Options(); o.add_argument("--automation")
d=webdriver.WebKitGTK(options=o,service=Service("/usr/bin/WebKitWebDriver"))
try:
  d.set_window_size(int(sys.argv[4]) if len(sys.argv)>4 else 447,int(sys.argv[5]) if len(sys.argv)>5 else 844)
  d.get(sys.argv[1]); time.sleep(6)
  d.execute_script("scrollTo(0,0)"); time.sleep(1)
  steps=shown=0; first=[]; confirmed=[]; vw=d.execute_script("return innerWidth")
  d.find_element("tag name","body").send_keys(Keys.TAB); time.sleep(0.7)
  for i in range(400):
    c=d.execute_script(P)
    if c and not c.get("zero") and not c.get("inBar"):
      steps+=1; shown+=1 if c.get("on") else 0
      if c.get("full"):
        first.append(c); time.sleep(0.7); c2=d.execute_script(P)
        if c2 and c2.get("full"):
          confirmed.append(c2)
          if len(confirmed)==1: d.save_screenshot("agencja/zrzuty/2026-12-25-focus-fwd-webkit-%s-%d.png"%(re.sub(r'\W','',sys.argv[1].split('/',3)[-1]) or 'home',vw))
    if d.execute_script("return !!(document.activeElement&&document.activeElement.closest('footer'))"): break
    d.switch_to.active_element.send_keys(Keys.TAB); time.sleep(0.7)
  print(json.dumps({"engine":"webkitgtk","url":sys.argv[1],"vw":vw,"steps":steps,"shownSteps":shown,"fullFirstRead":len(first),"fullConfirmed":len(confirmed),"ex":confirmed[:3] or first[:3],"verdict":"NIETESTOWANE" if shown==0 else ("FAIL" if confirmed else "PASS")}))
finally: d.quit()
