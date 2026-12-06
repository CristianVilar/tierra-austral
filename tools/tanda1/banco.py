#!/usr/bin/env python3
"""Banco de pruebas de civilizaciones nuevas: dibuja pueblo + 2 senderos + castillo sobre cinco hexágonos, como en el
menú del juego, y mide cada pieza. Uso: banco.py <id> [<id>...]   (ids: tabla CIVS)  env COLOR, VIEW=iso|arriba|cerca"""
import json,os,subprocess,sys,time,base64,io
from playwright.sync_api import sync_playwright
R='/home/claude/tierra-austral';T=R+'/tools'
CIVS={'got':('gotico/casa.js','gotico/castillo.js','senderos/gotico.js',.36,.5),
      'fut':('futurista/casa.js','futurista/castillo.js','senderos/futurista.js',.32,.5),
      'rom':('roma/casa.js','roma/castillo.js','senderos/roma.js',.36,.5),
      'egi':('egipto/casa.js','egipto/castillo.js','senderos/egipto.js',.36,.5),
      'inc':('inca/casa.js','inca/castillo.js','senderos/inca.js',.36,.5),
      'chi':('china/casa.js','china/castillo.js','senderos/china.js',.36,.5),
      'gre':('grecia/casa.js','grecia/castillo.js','senderos/grecia.js',.36,.5),
      'may':('maya/casa.js','maya/castillo.js','senderos/maya.js',.36,.5),
      'azt':('azteca/casa.js','azteca/castillo.js','senderos/azteca.js',.36,.5),
      'rus':('ruso/casa.js','ruso/castillo.js','senderos/ruso.js',.36,.5),
      'per':('persa/casa.js','persa/castillo.js','senderos/persa.js',.36,.5),
      'mes':('mesopotamia/casa.js','mesopotamia/castillo.js','senderos/mesopotamia.js',.36,.5),
      'ind':('indo/casa.js','indo/castillo.js','senderos/indo.js',.36,.5)}
sk=open(R+'/tools/skins/skins.json').read()
t=open('/home/claude/taller3d/index.html',encoding='utf8').read().split('\n')
i0=next(i for i,l in enumerate(t) if l.startswith('const clamp = '));i1=next(i for i,l in enumerate(t) if l.startswith('const mirror = '))
shim='\n'.join(t[i0:i1+1])
def page(ids):
    src=',\n'.join(f"{k}:{{t:function(K){{\n{open(T+'/'+CIVS[k][0]).read()}\n}},c:function(K){{\n{open(T+'/'+CIVS[k][1]).read()}\n}},r:function(K){{\n{open(T+'/'+CIVS[k][2]).read()}\n}},st:{CIVS[k][3]},sc:{CIVS[k][4]}}}" for k in ids if os.path.exists(T+'/'+CIVS[k][0]) and os.path.exists(T+'/'+CIVS[k][1]) and os.path.exists(T+'/'+CIVS[k][2]))
    return f'''<!doctype html><meta charset=utf8><body style="margin:0">
<script type="importmap">{{"imports":{{"three":"/proto/vendor/three.module.min.js"}}}}</script>
<script type="module">
import * as THREE from 'three';import {{RoundedBoxGeometry}} from '/proto/vendor/RoundedBoxGeometry.js';
{shim}
const KB={{THREE,mat,put,rbox,frame,lathe,extrude,sculpt,jitter,facet,smooth,lerp,clamp,rng,mirror,D:2}};const SRC={{{src}}};
const r=new THREE.WebGLRenderer({{antialias:true,preserveDrawingBuffer:true}});r.setSize(1280,720);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;document.body.appendChild(r.domElement);
const fit=(o,sc)=>{{const b=new THREE.Box3().setFromObject(o);o.position.y-=b.min.y;const g=new THREE.Group(),i=new THREE.Group();i.add(o);i.scale.setScalar(sc);g.add(i);return g;}};
const darken=c=>{{const k=new THREE.Color(c),h={{}};k.getHSL(h);k.setHSL(h.h,Math.min(1,h.s*1.08),h.l*.66);return '#'+k.getHexString();}};
window.shot=(id,col,view)=>{{const S=SRC[id];col=darken(col);const s=new THREE.Scene();s.background=new THREE.Color(0x2a180c);
  s.add(new THREE.HemisphereLight(0xfff4e0,0x5a6a4a,1.1));const L=new THREE.DirectionalLight(0xfff1d6,2.5);L.position.set(-2.4,4.2,2.2);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{{left:-3,right:3,top:3,bottom:-3}});L.shadow.bias=-.0004;s.add(L);
  const mesa=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshStandardMaterial({{color:0x7a4a26,roughness:.8}}));mesa.rotation.x=-Math.PI/2;mesa.position.y=-.12;mesa.receiveShadow=true;s.add(mesa);
  const C=[0,1,2,3,4,5].map(i=>{{const a=Math.PI/3*i;return new THREE.Vector3(Math.cos(a),0,Math.sin(a));}});const mid=(a,b)=>a.clone().add(b).multiplyScalar(.5);
  const NB=[0,1,2,3,4,5].map(i=>mid(C[i],C[(i+1)%6]).multiplyScalar(2)),cen=[new THREE.Vector3(),NB[5],NB[0],NB[1],NB[2]];
  const hg=new THREE.CylinderGeometry(.985,.985,.1,6).rotateY(Math.PI/6),hm=new THREE.MeshStandardMaterial({{color:0x9cc45e,roughness:1}}),rm=new THREE.MeshStandardMaterial({{color:0x7a4a26,roughness:.9}});
  for(const p of cen){{const m=new THREE.Mesh(hg,hm);m.position.set(p.x,-.05,p.z);m.receiveShadow=true;s.add(m);const b=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.09,6).rotateY(Math.PI/6),rm);b.position.set(p.x,-.06,p.z);s.add(b);}}
  for(const v of [NB[3],NB[4],NB[0].clone().multiplyScalar(2),NB[1].clone().multiplyScalar(2),NB[5].clone().multiplyScalar(2),NB[2].clone().multiplyScalar(2)]){{const m=new THREE.Mesh(hg,new THREE.MeshStandardMaterial({{color:0x3f8fb8,roughness:.4}}));m.position.set(v.x,-.08,v.z);s.add(m);}}
  const sh=o=>{{o.traverse(m=>{{if(m.isMesh){{m.castShadow=m.receiveShadow=true;}}}});return o;}};
  const meas={{}};const mk=(f,sc,k)=>{{const o=f({{...KB}});o.userData.setColorJugador&&o.userData.setColorJugador(col);const b=new THREE.Box3().setFromObject(o);const z=b.getSize(new THREE.Vector3());meas[k]=[+z.x.toFixed(3),+z.y.toFixed(3),+z.z.toFixed(3)];return sh(fit(o,sc));}};
  const tw=mk(S.t,S.st*1.9,'pueblo');tw.position.copy(C[0]);tw.rotation.y=.6;s.add(tw);
  const ct=mk(S.c,S.sc*1.35,'castillo');ct.position.copy(C[2]);ct.rotation.y=-.4;s.add(ct);
  for(const [a,b] of [[C[0],C[1]],[C[1],C[2]]]){{const e=mid(a,b),rd=S.r({{...KB}});rd.userData.setColorJugador&&rd.userData.setColorJugador(col);sh(rd);const d=b.clone().sub(a);rd.scale.setScalar(d.length());rd.position.set(e.x,.012,e.z);rd.rotation.y=-Math.atan2(d.z,d.x);s.add(rd);}}
  {{const o=S.r({{...KB}});const b=new THREE.Box3().setFromObject(o);const z=b.getSize(new THREE.Vector3());meas.sendero=[+z.x.toFixed(3),+z.y.toFixed(3),+z.z.toFixed(3)];}}
  const out=C[1].clone().normalize(),tg=new THREE.Vector3(C[1].x*.62,.14,C[1].z*.62),side=new THREE.Vector3(-out.z,0,out.x);
  const cam=new THREE.PerspectiveCamera(32,16/9,.05,60);
  if(view==='arriba'){{cam.position.set(tg.x,4.2,tg.z+.01);}}else if(view==='cerca'){{cam.position.copy(tg).addScaledVector(out,-1.4).addScaledVector(side,.6).add(new THREE.Vector3(0,1.0,0));}}
  else cam.position.copy(tg).addScaledVector(out,-2.6).addScaledVector(side,.25).add(new THREE.Vector3(0,2.55,0));
  cam.lookAt(tg);r.render(s,cam);return meas;}};
window.READY=1;
</script>'''
if __name__=='__main__':
    ids=sys.argv[1:];col=os.environ.get('COLOR','#ef6a5b');views=os.environ.get('VIEW','iso').split(',')
    open(R+'/tools/tanda1/_banco.html','w').write(page(ids))
    srv=subprocess.Popen(['python3','-m','http.server','8877'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
      with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':1280,'height':720})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        pg.goto('http://localhost:8877/tools/tanda1/_banco.html')
        t0=time.time()
        while not pg.evaluate('!!window.READY') and time.time()-t0<20: pg.wait_for_timeout(200)
        for k in ids:
          for v in views:
            m=pg.evaluate(f"window.shot('{k}','{col}','{v}')");pg.locator('canvas').screenshot(path=f'/tmp/t1-{k}-{v}.png')
          print(k,m)
        print('errores',errs);b.close()
    finally: srv.terminate()
