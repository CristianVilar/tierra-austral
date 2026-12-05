#!/usr/bin/env python3
"""Genera assets/sty3/v-<id>.jpg: pueblo, castillo y sendero de cada civilización, dibujados con los modelos reales del
renderer 3D (/3d-prueba), para el menú Apariencia. Uso: civ_previews.py [ids...]"""
import base64,subprocess,sys,time
from playwright.sync_api import sync_playwright
R='/home/claude/tierra-austral'
IDS=sys.argv[1:] or ['def','en','es','fr','de','got','fut','ori']
JS="""(id)=>{const A=window.__TA,T=A.THREE,MK=A.MK,col='#b33a2c';
  const s=new T.Scene();s.background=new T.Color(0xcfe3ee);
  s.add(new T.HemisphereLight(0xfff4e0,0x6f7a5a,1.15));const L=new T.DirectionalLight(0xfff1d6,2.4);L.position.set(-2.2,4,2.6);L.castShadow=true;
  L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-2.5,right:2.5,top:2.5,bottom:-2.5,near:.1,far:12});L.shadow.bias=-.0005;s.add(L);
  const gm=new T.MeshStandardMaterial({color:0x8fbf5a,roughness:1,flatShading:true});
  const hex=new T.Mesh(new T.CylinderGeometry(1.75,1.8,.12,6),gm);hex.position.y=-.06;hex.rotation.y=Math.PI/6;hex.receiveShadow=true;s.add(hex);
  const sh=new T.Mesh(new T.CylinderGeometry(1.8,1.9,.06,6),new T.MeshStandardMaterial({color:0x6f8f45,roughness:1,flatShading:true}));sh.position.y=-.13;sh.rotation.y=Math.PI/6;s.add(sh);
  const put=(g,x,z,ry,sc)=>{g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});g.position.set(x,0,z);g.rotation.y=ry;if(sc)g.scale.multiplyScalar(sc);s.add(g);return g;};
  const town=MK.STYB.t[id](col),city=MK.STYB.c[id](col);
  put(town,-.78,-.12,.5,1.9);put(city,.72,-.25,-.35,1.35);
  const rd=MK.RD[id](col);put(rd,0,.62,.08,1.25);
  const cam=new T.PerspectiveCamera(28,16/9,.05,60);cam.position.set(.3,1.75,2.75);cam.lookAt(0,.22,.12);cam.updateMatrixWorld(true);
  const Rr=A.renderer,old=new T.Vector2();Rr.getSize(old);const rt=Rr.getRenderTarget();Rr.setRenderTarget(null);Rr.setSize(960,540,false);
  const sm=Rr.shadowMap.enabled;Rr.shadowMap.enabled=true;Rr.render(s,cam);const u=Rr.domElement.toDataURL('image/jpeg',.9);
  Rr.shadowMap.enabled=sm;Rr.setRenderTarget(rt);Rr.setSize(old.x,old.y,false);return u;}"""
srv=subprocess.Popen(['python3',R+'/tools/skins/cspsrv.py','8893']);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1280,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto('http://localhost:8893/3d-prueba/')
    t0=time.time()
    while time.time()-t0<90 and not pg.evaluate("()=>!!(window.__TA&&__TA.MK.STYB&&__TA.MK.RD)"): pg.wait_for_timeout(300)
    pg.wait_for_timeout(1500)
    from PIL import Image;import io
    for k in IDS:
      u=pg.evaluate(JS,k)
      Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((640,360),Image.LANCZOS).save(f'{R}/assets/sty3/v-{k}.jpg',quality=86)
      print('ok',k)
    print('errores',errs[:3]);b.close()
finally: srv.terminate()
