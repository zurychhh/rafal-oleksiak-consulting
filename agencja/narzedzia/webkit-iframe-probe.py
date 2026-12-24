# Pomiar (pkt 125 kolejki, 24.12.2026): czy ramka 390x844 daje w WebKitGTK innerWidth 390. Uzycie: python3 -m http.server 8791 w agencja/narzedzia/webkit-iframe, potem xvfb-run -a python3 -I agencja/narzedzia/webkit-iframe-probe.py http://localhost:8791 /tmp/x.png
import sys,time
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
o=Options(); o.add_argument("--automation")
d=webdriver.WebKitGTK(options=o,service=Service("/usr/bin/WebKitWebDriver"))
try:
  d.set_window_size(390,844); d.get(sys.argv[1]+"/harness.html"); time.sleep(1.5)
  print("top", d.execute_script("return [innerWidth,innerHeight]"))
  d.switch_to.frame(d.find_element("id","f"))
  print("frame", d.execute_script("return [innerWidth,innerHeight,matchMedia('(max-width:400px)').matches,document.getElementById('b').getBoundingClientRect().width,devicePixelRatio]"))
  d.execute_script("scrollTo(0,1200)"); time.sleep(.3)
  print("frame scrollY", d.execute_script("return scrollY"))
  d.switch_to.default_content()
  d.save_screenshot(sys.argv[2])
finally:
  d.quit()
