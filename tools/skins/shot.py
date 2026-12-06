"""Genera assets/sty3/t-<id>.jpg y c-<id>.jpg para cada skin de skins.json (o solo las indicadas)."""
import sys,subprocess,time,json,os
from playwright.sync_api import sync_playwright
from PIL import Image
R='/home/claude/tierra-austral';here=R+'/tools/skins'
skins=json.load(open(here+'/skins.json'));ids=sys.argv[1:] or [s['id'] for s in skins]
srv=subprocess.Popen(['python3','-m','http.server','8790'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for s in skins:
      if s['id'] not in ids:continue
      d=R+'/tools/'+s['dir']
      pg=b.new_page(viewport={'width':640,'height':480});pg.on('pageerror',lambda e:print('ERR',e))   # página nueva por skin: evita que src.js quede en caché
      open(here+'/src.js','w').write('window.SRC={c:function(K){\n'+open(d+'/castillo.js').read()+'\n},t:function(K){\n'+open(d+'/'+s.get('casa','casa.js')).read()+'\n}};')
      for k in 'ct':
        pg.goto(f'http://localhost:8790/tools/skins/preview.html?k={k}');pg.wait_for_function('window.DONE',timeout=60000)
        pg.screenshot(path=f'/tmp/{k}-{s["id"]}.png')
        Image.open(f'/tmp/{k}-{s["id"]}.png').convert('RGB').resize((320,240),Image.LANCZOS).save(f'{R}/assets/sty3/{k}-{s["id"]}.jpg',quality=88)
      pg.close();print('ok',s['id'])
    b.close()
finally: srv.terminate(); os.path.exists(here+'/src.js') and os.remove(here+'/src.js')
