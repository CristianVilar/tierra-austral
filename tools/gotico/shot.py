import sys,subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8765'],cwd='/home/claude/tierra-austral',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':640,'height':480})
    pg.on('console',lambda m:print('console',m.text)); pg.on('pageerror',lambda e:print('ERR',e))
    for k,n in(('c','c-got'),('t','t-got')):
      pg.goto(f'http://localhost:8765/tools/gotico/preview.html?k={k}');pg.wait_for_function('window.DONE',timeout=60000);pg.screenshot(path=f'/tmp/{n}.png')
    b.close()
finally: srv.terminate()
