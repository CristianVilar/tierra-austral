import http.server,json,sys,os
os.chdir('/home/claude/tierra-austral')
csp=json.load(open('vercel.json'))['headers'][0]['headers'][0]['value']
class H(http.server.SimpleHTTPRequestHandler):
  def end_headers(self):
    self.send_header('Content-Security-Policy',csp);super().end_headers()
  def log_message(self,*a):pass
http.server.ThreadingHTTPServer(('',int(sys.argv[1])),H).serve_forever()
