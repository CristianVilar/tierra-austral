#!/usr/bin/env python3
"""Genera la vista previa de cada civilización para el menú Apariencia: pueblo, castillo y sendero puestos sobre tres
hexágonos de pradera del propio tablero (sin recursos, números ni puertos), con los modelos reales del renderer 3D.
Pueblo y castillo a dos senderos de distancia sobre cinco hexágonos de pradera rodeados de mar.
Salida: assets/sty3/v-<id>.jpg (siempre) y v-<id>.mp4 (bucle de 4 s, solo si la civilización tiene animaciones).
Uso: civ_previews.py [ids...]"""
import base64,io,os,shutil,subprocess,sys,tempfile,time
from playwright.sync_api import sync_playwright
from PIL import Image
R='/home/claude/tierra-austral'
IDS=sys.argv[1:] or ['def','en','es','fr','de','got','fut','ori']
FPS,LOOP,W,H=20,4.0,640,360
SETUP="""(id)=>{const A=window.__TA,T=A.THREE,MK=A.MK,col='#b33a2c';
  const tiles=[];A.world.traverse(o=>{if(o.isMesh&&o.userData.tile)tiles.push(o)});
  const base=tiles.find(o=>o.userData.tile.type==='wool')||tiles[0];
  const ring=A.world.children.find(o=>o.isMesh&&o.geometry&&o.geometry.type==='ExtrudeGeometry'&&Math.abs(o.position.x-base.position.x)<1e-3&&Math.abs(o.position.z-base.position.z)<1e-3);
  // mesa del modo «mesa» del juego: madera y fichas de mar
  let mesa=null;A.scene.traverse(o=>{if(!mesa&&o.isMesh&&o.geometry&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===100)mesa=o;});
  const mar=mesa&&mesa.parent.children.find(o=>o.isMesh&&o!==mesa&&o.geometry.type!=='PlaneGeometry');
  const s=new T.Scene();s.background=new T.Color(0x2a180c);s.fog=new T.Fog(0x2a180c,6,13);
  s.add(new T.HemisphereLight(0xfff4e0,0x5a6a4a,1.1));const L=new T.DirectionalLight(0xfff1d6,2.5);L.position.set(-2.4,4.2,2.2);L.castShadow=true;
  L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.1,far:14});L.shadow.bias=-.0004;s.add(L);
  if(mesa){const m=new T.Mesh(mesa.geometry,mesa.material);m.rotation.copy(mesa.rotation);m.position.set(0,mesa.position.y-base.position.y,0);m.receiveShadow=true;s.add(m);}
  // esquinas del hexágono de pradera (cara superior), para ubicar vecinos, vértices y arista
  base.geometry.computeBoundingBox();const bb=base.geometry.boundingBox,top=bb.max.y,P=base.geometry.attributes.position,cs=[];
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),r=Math.hypot(x,z);if(y>top-.02&&r>.9)cs.push([Math.atan2(z,x),x,z,r]);}
  const ang=[];for(const c of cs.sort((a,b)=>b[3]-a[3])){if(ang.every(a=>Math.abs(Math.atan2(Math.sin(a[0]-c[0]),Math.cos(a[0]-c[0])))>.5))ang.push(c);if(ang.length===6)break;}
  ang.sort((a,b)=>a[0]-b[0]);const C=ang.map(a=>new T.Vector3(a[1],0,a[2]));
  const mid=(a,b)=>a.clone().add(b).multiplyScalar(.5);
  // cinco hexágonos de pradera (el central y sus seis vecinos) y una corona de fichas de mar
  const NB=[0,1,2,3,4,5].map(i=>mid(C[i],C[(i+1)%6]).multiplyScalar(2)),cen=[new T.Vector3(),NB[5],NB[0],NB[1],NB[2]];   // solo los hexágonos que tocan las piezas (sin los dos vecinos vacíos del otro lado)
  const ry=base.position.y;
  for(const p of cen){const m=new T.Mesh(base.geometry,base.material);m.position.set(p.x,0,p.z);m.castShadow=m.receiveShadow=true;s.add(m);
    if(ring){const r=new T.Mesh(ring.geometry,ring.material);r.rotation.copy(ring.rotation);r.position.set(p.x,ring.position.y-ry,p.z);r.receiveShadow=true;s.add(r);}}
  if(mar){const k=v=>Math.round(v.x*40)+','+Math.round(v.z*40),hay=new Set(cen.map(k)),vis=new Set(),D=NB[0].length();
    for(const c of cen)for(let i=0;i<6;i++){const a=i*Math.PI/3,v=new T.Vector3(c.x+Math.cos(a)*D,0,c.z+Math.sin(a)*D);if(hay.has(k(v))||vis.has(k(v)))continue;vis.add(k(v));
      const m=new T.Mesh(mar.geometry,mar.material);m.position.set(v.x,mar.position.y-ry,v.z);m.receiveShadow=true;s.add(m);}}
  const anims=[];const put=(g,p,ryy,sc)=>{g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}if(m.userData&&m.userData.animate)anims.push(m.userData.animate);});
    g.position.set(p.x,top+.03,p.z);g.rotation.y=ryy;if(sc)g.scale.multiplyScalar(sc);s.add(g);};
  // pueblo y castillo a dos senderos de distancia, como en el juego: pueblo en una esquina, dos senderos seguidos, castillo
  put(MK.STYB.t[id](col),C[0],.6,1.9);put(MK.STYB.c[id](col),C[2],-.4,1.35);
  for(const [a,b] of [[C[0],C[1]],[C[1],C[2]]]){const e=mid(a,b),rd=MK.RD[id](col),dir=b.clone().sub(a);rd.scale.setScalar(dir.length());
    rd.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;}});rd.position.set(e.x,top+.022,e.z);rd.rotation.y=-Math.atan2(dir.z,dir.x);s.add(rd);}
  // cámara: desde el centro del hexágono base hacia la esquina del medio, para ver los dos senderos de lado
  const out=C[1].clone().normalize(),tg=new T.Vector3(C[1].x*.62,top+.12,C[1].z*.62),side=new T.Vector3(-out.z,0,out.x);
  const cam=new T.PerspectiveCamera(32,16/9,.05,60);cam.position.copy(tg).addScaledVector(out,-2.6).addScaledVector(side,.25).add(new T.Vector3(0,2.55,0));
  cam.lookAt(tg);cam.updateMatrixWorld(true);
  window.__pv={s,cam,anims};return anims.length;}"""
FRAME="""(t)=>{const A=window.__TA,T=A.THREE,{s,cam,anims}=window.__pv;anims.forEach(f=>{try{f(t)}catch(e){}});
  const Rr=A.renderer,old=new T.Vector2();Rr.getSize(old);const rt=Rr.getRenderTarget();Rr.setRenderTarget(null);Rr.setSize(%d,%d,false);
  const sm=Rr.shadowMap.enabled;Rr.shadowMap.enabled=true;Rr.render(s,cam);const u=Rr.domElement.toDataURL('image/jpeg',.92);
  Rr.shadowMap.enabled=sm;Rr.setRenderTarget(rt);Rr.setSize(old.x,old.y,false);return u;}""" % (W*2, H*2)
srv=subprocess.Popen(['python3',R+'/tools/skins/cspsrv.py','8893']);time.sleep(1)
def img(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((W,H),Image.LANCZOS)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1280,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.add_init_script("localStorage.setItem('ta3d-env','mesa')");pg.goto('http://localhost:8893/3d-prueba/')
    t0=time.time()
    while time.time()-t0<90 and not pg.evaluate("()=>!!(window.__TA&&__TA.MK.STYB&&__TA.MK.RD)"): pg.wait_for_timeout(300)
    pg.wait_for_timeout(2500)
    for k in IDS:
      n=pg.evaluate(SETUP,k)
      img(pg.evaluate(FRAME,1.3)).save(f'{R}/assets/sty3/v-{k}.jpg',quality=86)
      mp4=f'{R}/assets/sty3/v-{k}.mp4'
      if n:
        d=tempfile.mkdtemp()
        for i in range(int(FPS*LOOP)):
          img(pg.evaluate(FRAME,i/FPS)).save(f'{d}/f{i:03d}.jpg',quality=92)
        subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate',str(FPS),'-i',f'{d}/f%03d.jpg','-c:v','libx264','-preset','veryfast','-crf','27',
                        '-pix_fmt','yuv420p','-movflags','+faststart','-an',mp4],check=True)
        shutil.rmtree(d)
      elif os.path.exists(mp4): os.remove(mp4)
      print('ok',k,'animaciones',n,(os.path.getsize(mp4)//1024 if n else 0),'KB')
    print('errores',errs[:3]);b.close()
finally: srv.terminate()
