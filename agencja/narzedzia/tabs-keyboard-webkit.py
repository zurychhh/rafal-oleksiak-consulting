# Pomiar (pkt 131 kolejki, 24.12.2026): to samo co tabs-keyboard.js, w WebKitGTK w ramce 390x844 (posrednik strip-xfo-proxy.py, harness open.html).
# Uwaga: w WebKitGTK pod xvfb klawisze przez ActionChains ida od poczatku dokumentu (ramka bez fokusu systemu) -> wysylamy do aktywnej zakladki; wejscie Tab mierzy Chromium.
# xvfb-run -a python3 -I agencja/narzedzia/tabs-keyboard-webkit.py <harness_open_url> <url_trasy_przez_posrednik>
import sys,time,json,re,pathlib
from selenium import webdriver
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
js=pathlib.Path(__file__).with_name("tabs-keyboard.js").read_text()
PREP=re.search(r"const PREP = `(.*?)`;",js,re.S).group(1); PROBE=re.search(r"const PROBE = `(.*?)`;",js,re.S).group(1)
K={"Tab":Keys.TAB,"ArrowRight":Keys.ARROW_RIGHT,"ArrowLeft":Keys.ARROW_LEFT,"End":Keys.END,"Home":Keys.HOME}
SEQ=['ArrowRight']*7+['End','Home','ArrowLeft','Tab']
o=Options(); o.add_argument("--automation")
d=webdriver.WebKitGTK(options=o,service=Service("/usr/bin/WebKitWebDriver"))
try:
  d.set_window_size(390,844)
  if sys.argv[1]=="direct": d.get(sys.argv[2]); time.sleep(6)
  else: d.get(sys.argv[1]+"?u="+sys.argv[2]); time.sleep(6); d.switch_to.frame(d.find_element("id","f"))
  print(json.dumps({"vw":d.execute_script("return innerWidth"),"pre":d.execute_script("return "+PREP)})); d.execute_script("document.querySelector('.nk-ck-tabs [role=tab][aria-selected=true]').focus()"); time.sleep(0.5)
  print("start",json.dumps(d.execute_script("return "+PROBE)))
  for k in SEQ:
    d.find_element("css selector",".nk-ck-tabs [role=tab][aria-selected=true]").send_keys(K[k]); time.sleep(0.8)
    print(k,json.dumps(d.execute_script("return "+PROBE)))
  d.save_screenshot(sys.argv[3] if len(sys.argv)>3 else "/tmp/tabs-webkit.png")
finally: d.quit()
