# Pomiar (pkt 129 kolejki, 24.12.2026): cele dotyku PO interakcji (otwarte <details>: formularze, FAQ) w ramce 390 w WebKitGTK.
# Uzywa tej samej miary M co webkit-iframe-forms.py (R138: widoczne, bez nakladek fixed, wyjatek odstepu 24 px jak axe target-size).
# xvfb-run -a python3 -I agencja/narzedzia/webkit-iframe-open.py <harness_dir_url> <trasa1> [<trasa2>...]   (harness = ramka 390 z src=?u=<trasa>)
import sys,time,json,re,pathlib
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
src=pathlib.Path(__file__).with_name("webkit-iframe-forms.py").read_text()
M=re.search(r'M="""(.*?)"""',src,re.S).group(1)
OPEN="""const s=[...document.querySelectorAll('details:not([open])>summary')];s.forEach(x=>x.click());return s.length"""
o=Options(); o.add_argument("--automation")
d=webdriver.WebKitGTK(options=o,service=Service("/usr/bin/WebKitWebDriver"))
try:
  d.set_window_size(390,844)
  for r in sys.argv[2:]:
    d.get(sys.argv[1]+"?u="+r); time.sleep(5)
    d.switch_to.frame(d.find_element("id","f"))
    before=d.execute_script(M); n=d.execute_script(OPEN); time.sleep(1.5); after=d.execute_script(M)
    print(r,json.dumps({"before":{k:before[k] for k in("vw","sw","controls","small")},"opened":n,"after":{k:after[k] for k in("vw","sw","controls","small","outsideN")}}))
    d.switch_to.default_content()
finally: d.quit()
