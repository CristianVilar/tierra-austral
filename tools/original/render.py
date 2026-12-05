#!/usr/bin/env python3
"""Renderiza las piezas originales juntas (como en la foto) y por separado. Uso: render.py"""
import os,subprocess,time
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H))
t=open('/home/claude/taller3d/index.html',encoding='utf8').read().split('\n')
i0=next(i for i,l in enumerate(t) if l.startswith('const clamp = '));i1=next(i for i,l in enumerate(t) if l.startswith('const mirror = '))
shim='\n'.join(t[i0:i1+1]);IDS=['pueblo','castillo','ladron','sendero']
src=',\n'.join(f"{k}:function(K){{\n{open(os.path.join(H,k+'.js'),encoding='utf8').read()}\n}}" for k in IDS)
html=f'''<!doctype html><meta charset=utf8><body style="margin:0">
<script type="importmap">{{"imports":{{"three":"/proto/vendor/three.module.min.js"}}}}</script>
<script type="module">
import * as THREE from 'three';import {{RoundedBoxGeometry}} from '/proto/vendor/RoundedBoxGeometry.js';
{shim}
const KB={{THREE,mat,put,rbox,frame,lathe,extrude,sculpt,jitter,facet,smooth,lerp,clamp,rng,mirror,D:1}};const SRC={{{src}}};
const r=new THREE.WebGLRenderer({{antialias:true,preserveDrawingBuffer:true}});r.setSize(900,560);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;document.body.appendChild(r.domElement);
window.shot=(lay,view)=>{{const s=new THREE.Scene();s.background=new THREE.Color(0xd9cbb3);
  s.add(new THREE.HemisphereLight(0xffffff,0x8a7458,1.2));const L=new THREE.DirectionalLight(0xfff3e0,2.4);L.position.set(-2,4,3);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{{left:-3,right:3,top:3,bottom:-3}});L.shadow.bias=-.0005;s.add(L);
  const mesa=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshStandardMaterial({{color:0xb59a74,roughness:.9}}));mesa.rotation.x=-Math.PI/2;mesa.receiveShadow=true;s.add(mesa);
  for(const [id,x,z,ry,col] of lay){{const o=SRC[id]({{...KB}});if(o.userData.setColorJugador)o.userData.setColorJugador(col);o.traverse(m=>{{if(m.isMesh){{m.castShadow=m.receiveShadow=true;}}}});
    if(id==='sendero')o.scale.setScalar(1.6);o.position.set(x,0,z);o.rotation.y=ry;s.add(o);}}
  const c=new THREE.PerspectiveCamera(30,900/560,.05,80);c.position.set(...view[0]);c.lookAt(...view[1]);r.render(s,c);}};
window.READY=1;
</script>'''
open(os.path.join(H,'_render.html'),'w',encoding='utf8').write(html)
B,W=0x2f6fc0,0xeeeeea
LAY=[['pueblo',-1.7,.4,.5,B],['castillo',-.4,-.4,.3,B],['pueblo',.6,.6,.2,W],['castillo',2.0,-.1,.1,W],['ladron',-.6,1.9,0,0],['sendero',.9,2.1,.35,B],['sendero',2.3,1.7,-.2,W]]
srv=subprocess.Popen(['python3','-m','http.server','8875'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':900,'height':560})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.goto('http://localhost:8875/tools/original/_render.html')
    while not pg.evaluate('!!window.READY'): pg.wait_for_timeout(200)
    import json
    for name,view in [('mesa',[[.3,4.2,6.4],[.3,.3,.7]]),('arriba',[[.3,7.5,1.2],[.3,0,.7]])]:
      pg.evaluate(f"window.shot({json.dumps(LAY)},{json.dumps(view)})");pg.locator('canvas').screenshot(path=f'/tmp/orig-{name}.png')
    print('errores',errs);b.close()
finally: srv.terminate()
