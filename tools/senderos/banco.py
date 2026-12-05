#!/usr/bin/env python3
"""Banco de pruebas: renderiza los senderos (formato Taller) desde varias vistas. Uso: banco.py [ids...]"""
import json,os,subprocess,sys,time
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H))
IDS=['clasico','clasico2','ingles','castellano','frances','aleman','gotico','futurista']
ids=sys.argv[1:] or IDS
t=open('/home/claude/taller3d/index.html',encoding='utf8').read().split('\n')
i0=next(i for i,l in enumerate(t) if l.startswith('const clamp = '));i1=next(i for i,l in enumerate(t) if l.startswith('const mirror = '))
shim='\n'.join(t[i0:i1+1])
src=',\n'.join(f"{k}:function(K){{\n{open(os.path.join(H,k+'.js'),encoding='utf8').read()}\n}}" for k in IDS)
html=f'''<!doctype html><meta charset=utf8><body style="margin:0">
<script type="importmap">{{"imports":{{"three":"/proto/vendor/three.module.min.js"}}}}</script>
<script type="module">
import * as THREE from 'three';
import {{RoundedBoxGeometry}} from '/proto/vendor/RoundedBoxGeometry.js';
{shim}
const KB={{THREE,mat,put,rbox,frame,lathe,extrude,sculpt,jitter,facet,smooth,lerp,clamp,rng,mirror,D:1}};
const SRC={{{src}}};
const r=new THREE.WebGLRenderer({{antialias:true,preserveDrawingBuffer:true}});r.setSize(700,420);r.shadowMap.enabled=true;r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;document.body.appendChild(r.domElement);
window.shot=(id,view,col)=>{{const s=new THREE.Scene();s.background=new THREE.Color(0xcfe3ee);
  s.add(new THREE.HemisphereLight(0xfff4e0,0x6f7a5a,1.15));const L=new THREE.DirectionalLight(0xfff1d6,2.3);L.position.set(-1.5,3,2);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{{left:-1,right:1,top:1,bottom:-1}});s.add(L);
  const gr=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,.06,6),new THREE.MeshStandardMaterial({{color:0x8fbf5a,flatShading:true}}));gr.position.y=-.03;gr.receiveShadow=true;s.add(gr);
  for(const x of [-.5,.5]){{const v=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.004,20),new THREE.MeshBasicMaterial({{color:0xffffff,transparent:true,opacity:.6}}));v.position.set(x,.002,0);s.add(v);}}
  const o=SRC[id]({{...KB}});if(o.userData.setColorJugador)o.userData.setColorJugador(col||0xef6a5b);let n=0;o.traverse(m=>{{if(m.isMesh){{m.castShadow=m.receiveShadow=true;n++;}}}});s.add(o);
  const b=new THREE.Box3().setFromObject(o);
  const c=new THREE.PerspectiveCamera(30,700/420,.01,50);const V={{iso:[1.0,.75,1.15],arriba:[0,1.7,.001],lado:[0,.12,1.5],frente:[1.4,.14,0],cap:[.16,.15,.2]}}[view];c.position.set(...V);c.lookAt(0,view==='cap'?.075:.04,0);
  r.render(s,c);return {{n,alto:+(b.max.y).toFixed(3),ancho:+(b.max.z-b.min.z).toFixed(3),largo:+(b.max.x-b.min.x).toFixed(3),y0:+b.min.y.toFixed(3)}};}};
window.READY=1;
</script>'''
open(os.path.join(H,'_banco.html'),'w',encoding='utf8').write(html)
srv=subprocess.Popen(['python3','-m','http.server','8870'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':700,'height':420})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'GL Driver' not in m.text else None)
    pg.goto('http://localhost:8870/tools/senderos/_banco.html')
    t0=time.time()
    while not pg.evaluate('!!window.READY') and time.time()-t0<30: pg.wait_for_timeout(200)
    for k in ids:
      for v in (['cap','iso'] if os.environ.get('CAP') else ['iso','arriba','lado']):
        info=pg.evaluate(f"window.shot('{k}','{v}',{os.environ.get('COLOR','0xef6a5b')})");pg.locator('canvas').screenshot(path=f'/tmp/sd-{k}-{v}.png')
      print(k,json.dumps(info))
    print('errores',errs[:5]);b.close()
finally: srv.terminate()
