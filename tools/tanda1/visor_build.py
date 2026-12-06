#!/usr/bin/env python3
"""Visor de revisión de la tanda 1 (Roma, Egipto, Inca, China): genera visor.html (artifact) y _visor_local.html."""
import os,json
H=os.path.dirname(os.path.abspath(__file__));T=os.path.dirname(H)
t=open('/home/claude/taller3d/index.html',encoding='utf8').read().split('\n')
i0=next(i for i,l in enumerate(t) if l.startswith('const clamp = '));i1=next(i for i,l in enumerate(t) if l.startswith('const mirror = '))
shim='\n'.join(t[i0:i1+1])
CIV=[('rom','roma','Roma','Domus con atrio y taberna, castrum con torres, puerta de doble arco y pretorio, y calzada de losas con miliario.'),
     ('egi','egipto','Egipto','Casa encalada con toldo, gran pirámide con templo y obeliscos, y avenida de esfinges.'),
     ('inc','inca','Inca','Casa de pirca con techo de ichu, fortaleza de terrazas y puente colgante del Qhapaq Ñan.'),
     ('chi','china','China (Qing)','Casa de patio con aleros curvos, torre de puerta de muralla y calzada con faroles.')]
f=lambda p:open(os.path.join(T,p),encoding='utf8').read()
src=',\n'.join(f"{k}:{{t:function(K){{\n{f(d+'/casa.js')}\n}},c:function(K){{\n{f(d+'/castillo.js')}\n}},r:function(K){{\n{f('senderos/'+d+'.js')}\n}}}}" for k,d,n,ds in CIV)
meta=json.dumps([{'k':k,'n':n,'d':ds} for k,d,n,ds in CIV],ensure_ascii=False)
html=r'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tanda 1 — Roma, Egipto, Inca y China</title>
<style>
:root{color-scheme:dark;--bg:#0f1b26;--panel:#172836;--line:#2a4256;--ink:#e9eef3;--muted:#93a7b8;--gold:#f2c14e}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:grid;grid-template-columns:minmax(0,1fr) 320px;height:100vh;overflow:hidden}
#stage{position:relative;min-height:0}canvas{display:block;width:100%;height:100%;touch-action:none}
.bar{position:absolute;left:12px;right:12px;top:12px;display:flex;flex-wrap:wrap;gap:6px}
button{font:inherit;font-size:14px;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:8px 12px;cursor:pointer;min-height:40px}
button:hover,button:focus-visible{border-color:var(--gold);outline:none}button.on{border-color:var(--gold);color:var(--gold)}
#hint{position:absolute;left:12px;bottom:10px;color:#fff;background:#0f1b26b3;padding:4px 8px;border-radius:6px;font-size:13px}
aside{background:var(--panel);border-left:1px solid var(--line);padding:16px;overflow:auto}
h1{font-size:19px;margin:0 0 4px}h2{font-size:13px;color:var(--muted);margin:18px 0 8px;font-weight:600}p{margin:0 0 8px;color:var(--muted)}
#civs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.row{display:flex;flex-wrap:wrap;gap:8px}.sw{width:32px;height:32px;min-height:32px;border-radius:50%;padding:0;border:2px solid transparent}.sw.on{border-color:#fff}
#desc b{display:block;color:var(--ink);margin-bottom:2px}
@media (max-width:760px){body{grid-template-columns:1fr;grid-template-rows:62vh auto;height:auto;overflow:auto}aside{border-left:0;border-top:1px solid var(--line)}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
</head><body>
<div id="stage"><canvas id="c"></canvas>
<div class="bar" id="views"><button data-v="iso" class="on">Como en el menú</button><button data-v="cerca">Sendero de cerca</button><button data-v="pueblo">Pueblo</button><button data-v="castillo">Castillo</button><button data-v="arriba">Desde arriba</button></div>
<div id="hint">Arrastra para girar · rueda o pellizco para acercar</div></div>
<aside><h1>Tanda 1</h1><p>Pueblo, dos senderos y castillo de cada civilización nueva, sobre hexágonos como en el juego. Cuando des el visto bueno, las integro en /pruebadiseno.</p>
<h2>Civilización</h2><div id="civs"></div>
<h2>Color del jugador</h2><div class="row" id="cols"></div>
<h2>Descripción</h2><p id="desc"></p></aside>
<script type="module">
import * as THREE from 'three';import {OrbitControls} from 'three/addons/controls/OrbitControls.js';import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
{
__SHIM__
const KB={THREE,mat,put,rbox,frame,lathe,extrude,sculpt,jitter,facet,smooth,lerp,clamp,rng,mirror,D:2};
const SRC={__SRC__};const CIV=__META__;
const COLS=[['Rojo','#ef6a5b'],['Azul','#4aa3ff'],['Verde','#8fd14f'],['Violeta','#b78cff'],['Ámbar','#f2b84b'],['Turquesa','#2ec4b6']];
const darken=c=>{const k=new THREE.Color(c),h={};k.getHSL(h);k.setHSL(h.h,Math.min(1,h.s*1.08),h.l*.66);return '#'+k.getHexString();};
const canvas=document.getElementById('c');const R=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
R.setPixelRatio(Math.min(2,devicePixelRatio));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x2a180c);scene.fog=new THREE.Fog(0x2a180c,7,15);
scene.add(new THREE.HemisphereLight(0xfff4e0,0x5a6a4a,1.1));const L=new THREE.DirectionalLight(0xfff1d6,2.5);L.position.set(-2.4,4.2,2.2);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-3,right:3,top:3,bottom:-3});L.shadow.bias=-.0004;scene.add(L);
const mesa=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshStandardMaterial({color:0x7a4a26,roughness:.8}));mesa.rotation.x=-Math.PI/2;mesa.position.y=-.12;mesa.receiveShadow=true;scene.add(mesa);
const C=[0,1,2,3,4,5].map(i=>{const a=Math.PI/3*i;return new THREE.Vector3(Math.cos(a),0,Math.sin(a));});const mid=(a,b)=>a.clone().add(b).multiplyScalar(.5);
const NB=[0,1,2,3,4,5].map(i=>mid(C[i],C[(i+1)%6]).multiplyScalar(2)),cen=[new THREE.Vector3(),NB[5],NB[0],NB[1],NB[2]];
const hg=new THREE.CylinderGeometry(.985,.985,.1,6).rotateY(Math.PI/6),hm=new THREE.MeshStandardMaterial({color:0x9cc45e,roughness:1}),rm=new THREE.MeshStandardMaterial({color:0x7a4a26,roughness:.9}),wm=new THREE.MeshStandardMaterial({color:0x3f8fb8,roughness:.35});
for(const p of cen){const m=new THREE.Mesh(hg,hm);m.position.set(p.x,-.05,p.z);m.receiveShadow=true;scene.add(m);const b=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.09,6).rotateY(Math.PI/6),rm);b.position.set(p.x,-.06,p.z);scene.add(b);}
{const k=v=>Math.round(v.x*40)+','+Math.round(v.z*40),hay=new Set(cen.map(k)),vis=new Set(),D=NB[0].length();for(const c of cen)for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3,v=new THREE.Vector3(c.x+Math.cos(a)*D,0,c.z+Math.sin(a)*D);if(hay.has(k(v))||vis.has(k(v)))continue;vis.add(k(v));const m=new THREE.Mesh(hg,wm);m.position.set(v.x,-.08,v.z);m.receiveShadow=true;scene.add(m);}}
const piezas=new THREE.Group();scene.add(piezas);
const fit=(o,sc)=>{const b=new THREE.Box3().setFromObject(o);o.position.y-=b.min.y;const g=new THREE.Group(),i=new THREE.Group();i.add(o);i.scale.setScalar(sc);g.add(i);return g;};
const sh=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;}});return o;};
const st={k:'rom',col:COLS[1][1]};let pos={};
function build(){piezas.traverse(o=>{if(o.isMesh)o.geometry.dispose();});piezas.clear();const S=SRC[st.k],col=darken(st.col);
  const mk=(f,sc)=>{const o=f({...KB});o.userData.setColorJugador&&o.userData.setColorJugador(col);return sh(fit(o,sc));};
  const tw=mk(S.t,.36*1.9);tw.position.copy(C[0]);tw.rotation.y=.6;piezas.add(tw);
  const ct=mk(S.c,.5*1.35);ct.position.copy(C[2]);ct.rotation.y=-.4;piezas.add(ct);
  for(const [a,b] of [[C[0],C[1]],[C[1],C[2]]]){const e=mid(a,b),rd=S.r({...KB});rd.userData.setColorJugador&&rd.userData.setColorJugador(col);sh(rd);const d=b.clone().sub(a);rd.scale.setScalar(d.length());rd.position.set(e.x,.012,e.z);rd.rotation.y=-Math.atan2(d.z,d.x);piezas.add(rd);}
  const c=CIV.find(x=>x.k===st.k);document.getElementById('desc').innerHTML=`<b>${c.n}</b>${c.d}`;}
const out=C[1].clone().normalize(),side=new THREE.Vector3(-out.z,0,out.x),tg=new THREE.Vector3(C[1].x*.62,.14,C[1].z*.62);
const VIEWS={iso:[tg.clone().addScaledVector(out,-2.6).addScaledVector(side,.25).add(new THREE.Vector3(0,2.55,0)),tg],
  cerca:[tg.clone().addScaledVector(out,-1.4).addScaledVector(side,.6).add(new THREE.Vector3(0,1.0,0)),tg],
  pueblo:[C[0].clone().add(new THREE.Vector3(.9,.8,1.2)),C[0].clone().add(new THREE.Vector3(0,.25,0))],
  castillo:[C[2].clone().add(new THREE.Vector3(1.1,1.0,1.4)),C[2].clone().add(new THREE.Vector3(0,.3,0))],
  arriba:[new THREE.Vector3(tg.x,4.4,tg.z+.01),tg]};
const cam=new THREE.PerspectiveCamera(32,1,.05,80);const ctl=new OrbitControls(cam,canvas);ctl.enableDamping=true;ctl.maxPolarAngle=1.45;ctl.minDistance=.6;ctl.maxDistance=7;
let anim=null;function setView(v,now){const [p,t]=VIEWS[v];if(now){cam.position.copy(p);ctl.target.copy(t);ctl.update();return;}anim={p0:cam.position.clone(),t0:ctl.target.clone(),p1:p.clone(),t1:t.clone(),u:0};}
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#views button').forEach(x=>x.classList.toggle('on',x===b));setView(b.dataset.v);});
const civs=document.getElementById('civs');civs.innerHTML=CIV.map(c=>`<button data-k="${c.k}">${c.n}</button>`).join('');
const mark=()=>[...civs.children].forEach(b=>b.classList.toggle('on',b.dataset.k===st.k));
civs.onclick=e=>{const b=e.target.closest('button');if(!b)return;st.k=b.dataset.k;mark();build();};
const cols=document.getElementById('cols');COLS.forEach(([n,c])=>{const b=document.createElement('button');b.className='sw'+(c===st.col?' on':'');b.title=n;b.setAttribute('aria-label',n);b.style.background=c;b.onclick=()=>{st.col=c;[...cols.children].forEach(x=>x.classList.toggle('on',x===b));build();};cols.appendChild(b);});
function size(){const r=canvas.parentElement.getBoundingClientRect();R.setSize(r.width,r.height,false);cam.aspect=r.width/Math.max(1,r.height);cam.updateProjectionMatrix();}
new ResizeObserver(size).observe(canvas.parentElement);size();mark();build();setView('iso',true);
window.__show=(k,v,c)=>{st.k=k;if(c)st.col=c;mark();build();setView(v,true);document.querySelectorAll('#views button').forEach(x=>x.classList.toggle('on',x.dataset.v===v));};
let last=performance.now();R.setAnimationLoop(()=>{const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;
  if(anim){anim.u=Math.min(1,anim.u+dt*2.2);const e=1-Math.pow(1-anim.u,3);cam.position.lerpVectors(anim.p0,anim.p1,e);ctl.target.lerpVectors(anim.t0,anim.t1,e);if(anim.u>=1)anim=null;}
  ctl.update();R.render(scene,cam);});
window.__ready=1;
}
</script></body></html>'''
html=html.replace('__SHIM__',shim).replace('__SRC__',src).replace('__META__',meta)
open(os.path.join(H,'visor.html'),'w',encoding='utf8').write(html)
loc=html.replace('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js','/proto/vendor/three.module.min.js').replace('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/','/proto/vendor/')
loc=loc.replace("three/addons/controls/OrbitControls.js","three/addons/OrbitControls.js").replace("three/addons/geometries/RoundedBoxGeometry.js","three/addons/RoundedBoxGeometry.js")
open(os.path.join(H,'_visor_local.html'),'w',encoding='utf8').write(loc);print('ok',len(html))
