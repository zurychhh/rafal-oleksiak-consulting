# Pomiar (pkt 126 kolejki, 24.12.2026): prawdziwa trasa w ramce 390x806 vs okno WebKitGTK (min. 447 px). Uzycie:
# xvfb-run -a python3 -I agencja/narzedzia/webkit-iframe-route.py <harness_url> <direct_url> <prefiks_zrzutu>
import sys,time
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
P='.nk-phone,.ga-phone,.nk-hphone,.nk-kp-phone,.nk-fz-phone'
M="return [innerWidth,[...document.querySelectorAll(arguments[0])].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.width>0}).map(e=>Math.round(e.getBoundingClientRect().width)),[...document.querySelectorAll('*')].filter(e=>getComputedStyle(e).position==='sticky'&&e.getBoundingClientRect().top<=1&&e.getBoundingClientRect().bottom>0).length,document.documentElement.scrollWidth]"
def run(d,label,out):
  H=d.execute_script("return document.documentElement.scrollHeight")
  for i,f in enumerate([0,.1,.2,.3,.45,.6,.8,.97]):
    d.execute_script("scrollTo(0,arguments[0])",int(H*f)); time.sleep(1.2)
    print(label,f,"[vw, phones w, sticky@top, scrollWidth]",d.execute_script(M,P))
    if i in (0,3): d.save_screenshot(f"{out}-{label}-{i}.png")
o=Options(); o.add_argument("--automation")
d=webdriver.WebKitGTK(options=o,service=Service("/usr/bin/WebKitWebDriver"))
try:
  d.set_window_size(390,844)
  d.get(sys.argv[1]); time.sleep(4)
  print("top",d.execute_script("return [innerWidth,innerHeight]"))
  d.switch_to.frame(d.find_element("id","f")); run(d,"frame",sys.argv[3]); d.switch_to.default_content()
  d.get(sys.argv[2]); time.sleep(4); run(d,"direct",sys.argv[3])
finally: d.quit()
