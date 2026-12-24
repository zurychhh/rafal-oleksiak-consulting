# Tylko localhost: posrednik do localhost:<upstream>, zdejmuje X-Frame-Options (pkt 126; strona ma DENY, ramka 390 w WebKitGTK inaczej pusta).
# Uzycie: python3 -I agencja/narzedzia/strip-xfo-proxy.py 8793 3100
import sys,http.server,urllib.request
UP=f"http://127.0.0.1:{sys.argv[2]}"
class H(http.server.BaseHTTPRequestHandler):
  def do_GET(s):
    try: r=urllib.request.urlopen(urllib.request.Request(UP+s.path,headers={k:v for k,v in s.headers.items() if k.lower()!='host'}))
    except urllib.error.HTTPError as e: r=e
    b=r.read(); s.send_response(r.status)
    for k,v in r.headers.items():
      if k.lower() not in('x-frame-options','transfer-encoding','connection','content-length'): s.send_header(k,v)
    s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b)
  def log_message(s,*a): pass
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
