#!/usr/bin/env python3
"""Genera tools/senderos/visor.html (artifact) y _visor_local.html (pruebas locales) con los 7 senderos."""
import base64,os,json
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H))
t=open('/home/claude/taller3d/index.html',encoding='utf8').read().split('\n')
i0=next(i for i,l in enumerate(t) if l.startswith('const clamp = '));i1=next(i for i,l in enumerate(t) if l.startswith('const mirror = '))
shim='\n'.join(t[i0:i1+1])
CIV=[('clasico','def','Clásico A','Pasarela de madera con baranda (la que está hoy en el juego).','Vigas, remates y tinte de los tablones'),
 ('clasico2','def','Clásico B','Alternativa: camino empedrado de aldea con adoquines, bordillos de madera, un mojón de piedra y un farol.','Bordillos de madera, remate del mojón y sombrerete del farol'),
 ('ingles','en','Inglés','Camino de campiña con grava, huellas de carreta y muros de piedra seca; setos y un letrero de camino.','Remate de los muros'),
 ('castellano','es','Castellano','Puente de arenisca con un arco, adoquines, pretiles encalados y pilares de terracota.','Azulejos del pretil y bolas de los pilares'),
 ('frances','fr','Francés','Alameda de jardín: grava clara, bordillos blancos, setos de boj recortados, conos en maceta y un banco de hierro.','Parterres de flores'),
 ('aleman','de','Alemán','Pasarela de entramado (Fachwerk) con antepechos encalados, cruces de San Andrés y portales techados.','Tejados de los portales y pasamanos'),
 ('gotico','got','Gótico','Calzada de pizarra sobre arcos ojivales, con puntas de hierro y faroles encendidos.','Remate del pretil y gallardetes'),
 ('futurista','fut','Futurista','Vía magnética flotante con barandas de vidrio, arco de acceso, aerogenerador y una cápsula que va y vuelve.','Carril central con flechas, franjas laterales, arco y franja de la cápsula')]
src=',\n'.join(f"{k}:function(K){{\n{open(os.path.join(H,k+'.js'),encoding='utf8').read()}\n}}" for k,*_ in CIV)
thumbs={k:'data:image/jpeg;base64,'+base64.b64encode(open(f'{R}/assets/sty3/t-{sid}.jpg','rb').read()).decode() for k,sid,*_ in CIV}
meta=json.dumps([{'k':k,'n':n,'d':d,'c':c,'img':thumbs[k]} for k,sid,n,d,c in CIV],ensure_ascii=False)
html=r'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Senderos de Tierra Austral</title>
<style>
/* VOICE: taller de modelos, sobrio. IDEA: mesa de revisión de piezas. PICTURE: el sendero en 3D. COLOUR: azul noche del juego + oro. TYPE: sistema. LAYOUT: escena + panel. */
:root{color-scheme:dark;--bg:#0f1b26;--panel:#172836;--line:#2a4256;--ink:#e9eef3;--muted:#93a7b8;--gold:#f2c14e}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:grid;grid-template-columns:minmax(0,1fr) 320px;height:100vh;overflow:hidden}
#stage{position:relative;min-height:0}
canvas{display:block;width:100%;height:100%}
.bar{position:absolute;left:12px;right:12px;display:flex;flex-wrap:wrap;gap:6px}
#views{top:12px}
button{font:inherit;font-size:14px;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:8px 12px;cursor:pointer;min-height:40px}
button:hover,button:focus-visible{border-color:var(--gold);outline:none}
button.on{border-color:var(--gold);color:var(--gold)}
#hint{position:absolute;left:12px;bottom:10px;color:#fff;background:rgba(15,27,38,.7);padding:4px 8px;border-radius:6px;font-size:13px}
aside{background:var(--panel);border-left:1px solid var(--line);padding:16px;overflow:auto}
h1{font-size:19px;margin:0 0 4px}
h2{font-size:13px;color:var(--muted);margin:18px 0 8px;font-weight:600}
p{margin:0 0 8px;color:var(--muted)}
#civs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#civs button{text-align:left;padding:8px 10px}
.row{display:flex;flex-wrap:wrap;gap:8px}
.sw{width:32px;height:32px;min-height:32px;border-radius:50%;padding:0;border:2px solid transparent}
.sw.on{border-color:#fff}
label{display:flex;align-items:center;gap:8px;margin:6px 0;cursor:pointer}
.card{margin-top:10px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#10202c}
.card img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}
.card div{padding:10px 12px}
.card b{display:block;margin-bottom:4px}
.tag{color:var(--gold);font-size:13px}
@media (max-width:760px){body{grid-template-columns:1fr;grid-template-rows:60vh auto;height:auto;overflow:auto}aside{border-left:0;border-top:1px solid var(--line)}}
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
</head>
<body>
<div id="stage">
  <canvas id="c"></canvas>
  <div class="bar" id="views">
    <button data-v="iso" class="on">Isométrica</button><button data-v="frente">Frente</button><button data-v="lado">Lado</button>
    <button data-v="arriba">Arriba</button><button data-v="detalle">Detalle</button><button data-v="tablero">Como en el tablero</button>
  </div>
  <div id="hint">Arrastra para girar · rueda o pellizco para acercar</div>
</div>
<aside>
  <h1>Senderos por civilización</h1>
  <p>En el juego, cada sendero sigue el estilo del pueblo que eligió su jugador. Mismo tamaño que el sendero actual: 0,74 de largo (un lado de hexágono mide 1).</p>
  <h2>Civilización</h2>
  <div id="civs"></div>
  <button id="todos" style="margin-top:6px;width:100%">Ver todos juntos</button>
  <h2>Color del jugador</h2>
  <div class="row" id="cols"></div>
  <h2>Mostrar</h2>
  <label><input type="checkbox" id="glow"> Brillo de partida bajo el sendero</label>
  <label><input type="checkbox" id="ref" checked> Lado del hexágono y vértices</label>
  <div class="card" id="card"></div>
</aside>
<script type="module">
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
{
__SHIM__
const KB={THREE,mat,put,rbox,frame,lathe,extrude,sculpt,jitter,facet,smooth,lerp,clamp,rng,mirror,D:1};
const SRC={__SRC__};
const CIV=__META__;
const COLS=[['Rojo','#ef6a5b'],['Azul','#4aa3ff'],['Verde','#8fd14f'],['Violeta','#b78cff'],['Ámbar','#f2b84b'],['Turquesa','#2ec4b6']];
const darken=c=>{const k=new THREE.Color(c),h={};k.getHSL(h);k.setHSL(h.h,Math.min(1,h.s*1.08),h.l*.66);return '#'+k.getHexString();};

const canvas=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();scene.background=new THREE.Color(0xcfe3ee);
scene.add(new THREE.HemisphereLight(0xfff4e0,0x6f7a5a,1.15));
const sun=new THREE.DirectionalLight(0xfff1d6,2.3);sun.position.set(-1.5,3,2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:9});sun.shadow.bias=-.0004;scene.add(sun);
const camera=new THREE.PerspectiveCamera(30,1,.01,60);
const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;

const flat=c=>new THREE.MeshStandardMaterial({color:c,roughness:1,flatShading:true});
const grass=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.25,.06,6),flat(0x8fbf5a));grass.position.y=-.04;grass.receiveShadow=true;scene.add(grass);
const big=new THREE.Mesh(new THREE.BoxGeometry(2.4,.06,4),flat(0x8fbf5a));big.position.y=-.04;big.receiveShadow=true;big.visible=false;scene.add(big);
const refG=new THREE.Group();scene.add(refG);

const st={k:'clasico2',col:COLS[0][1],glow:false,all:false};
const shown=new THREE.Group();scene.add(shown);let anims=[];const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function build(k,z){
  const o=SRC[k]({...KB});o.userData.setColorJugador&&o.userData.setColorJugador(darken(st.col));
  o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;}});if(o.userData.animate)anims.push(o.userData.animate);
  const g=new THREE.Group();g.add(o);g.position.set(0,.002,z||0);
  if(st.glow){const pc=new THREE.Color(darken(st.col));
    const gl=new THREE.Mesh(new THREE.BoxGeometry(.82,.01,.27),new THREE.MeshBasicMaterial({color:pc,transparent:true,opacity:.6,toneMapped:false,depthWrite:false}));gl.position.y=.004;g.add(gl);
    const gb=new THREE.Mesh(new THREE.BoxGeometry(.84,.008,.31),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,toneMapped:false,depthWrite:false}));gb.position.y=.002;g.add(gb);}
  return g;}
function edgeRef(z){const e=new THREE.Mesh(new THREE.BoxGeometry(1,.002,.008),new THREE.MeshBasicMaterial({color:0xffffff}));e.position.set(0,-.008,z);refG.add(e);
  for(const sx of [-.5,.5]){const v=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.004,20),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));v.position.set(sx,-.006,z);refG.add(v);}}
function dispose(g){g.traverse(o=>{if(o.isMesh){o.geometry.dispose();}});}
function rebuild(){
  dispose(shown);shown.clear();refG.clear();anims=[];
  if(st.all){CIV.forEach((c,i)=>{const z=(3.5-i)*.42;shown.add(build(c.k,z));edgeRef(z);});}
  else{shown.add(build(st.k,0));edgeRef(0);}
  grass.visible=!st.all;big.visible=st.all;refG.visible=document.getElementById('ref').checked;
  drawCard();}

const civs=document.getElementById('civs');
civs.innerHTML=CIV.map(c=>`<button data-k="${c.k}">${c.n}</button>`).join('');
const setCivBtns=()=>{[...civs.children].forEach(b=>b.classList.toggle('on',!st.all&&b.dataset.k===st.k));document.getElementById('todos').classList.toggle('on',st.all);};
civs.onclick=e=>{const b=e.target.closest('button');if(!b)return;st.k=b.dataset.k;const was=st.all;st.all=false;setCivBtns();rebuild();if(was)setView('iso');};
document.getElementById('todos').onclick=()=>{st.all=true;setCivBtns();rebuild();setView('todos');};
const cols=document.getElementById('cols');
COLS.forEach(([n,c],i)=>{const b=document.createElement('button');b.className='sw'+(i?'':' on');b.title=n;b.setAttribute('aria-label',n);b.style.background=c;
  b.onclick=()=>{st.col=c;[...cols.children].forEach(x=>x.classList.toggle('on',x===b));rebuild();};cols.appendChild(b);});
document.getElementById('glow').onchange=e=>{st.glow=e.target.checked;rebuild();};
document.getElementById('ref').onchange=e=>{refG.visible=e.target.checked;};
function drawCard(){const el=document.getElementById('card');
  if(st.all){el.innerHTML='<div><b>Todos juntos</b><span style="color:var(--muted)">De adelante hacia atrás: '+CIV.map(c=>c.n).join(', ')+'.</span></div>';return;}
  const c=CIV.find(x=>x.k===st.k);
  el.innerHTML=`<img alt="Pueblo ${c.n}" src="${c.img}"><div><b>${c.n}</b><span style="color:var(--muted)">${c.d}</span><div class="tag" style="margin-top:6px">Color del jugador: ${c.c}</div></div>`;}

const VIEWS={iso:[[1.0,.75,1.15],[0,.05,0]],frente:[[1.45,.15,0],[0,.06,0]],lado:[[0,.14,1.45],[0,.06,0]],arriba:[[0,1.75,.0001],[0,0,0]],detalle:[[.5,.28,.38],[.25,.07,.04]],tablero:[[1.6,2.4,2.6],[0,0,0]],todos:[[2.7,2.6,3.1],[0,0,.1]]};
let camT=null;
function setView(v,instant){if(st.all&&v!=='todos'&&v!=='arriba'&&v!=='lado'){/* en conjunto, las vistas se alejan */}
  const [p,t]=st.all&&v!=='todos'?({arriba:[[0,3.6,.0001],[0,0,0]],lado:[[3.2,.5,0],[0,0,0]],frente:[[0,.4,3.6],[0,0,0]]}[v]||VIEWS.todos):VIEWS[v];
  if(instant){camera.position.set(...p);controls.target.set(...t);controls.update();return;}
  camT={p0:camera.position.clone(),t0:controls.target.clone(),p1:new THREE.Vector3(...p),t1:new THREE.Vector3(...t),u:0};}
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#views button').forEach(x=>x.classList.toggle('on',x===b));setView(b.dataset.v);});
window.__show=(k,v,o)=>{Object.assign(st,o||{});if(k==='todos'){st.all=true;}else{st.all=false;st.k=k;}setCivBtns();rebuild();setView(v,true);};

function size(){const r=canvas.parentElement.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/Math.max(1,r.height);camera.updateProjectionMatrix();}
addEventListener('resize',size);new ResizeObserver(size).observe(canvas.parentElement);
setCivBtns();rebuild();size();setView('iso',true);
let last=performance.now();
renderer.setAnimationLoop(()=>{const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
  if(camT){camT.u=Math.min(1,camT.u+dt*2.2);const e=1-Math.pow(1-camT.u,3);camera.position.lerpVectors(camT.p0,camT.p1,e);controls.target.lerpVectors(camT.t0,camT.t1,e);if(camT.u>=1)camT=null;}
  if(!reduce){const T=now/1000;anims.forEach(f=>f(T));}controls.update();renderer.render(scene,camera);});
window.__cam=(p,t)=>{camT=null;camera.position.set(...p);controls.target.set(...t);controls.update();};
window.__ready=1;
}
</script>
</body>
</html>
'''
html=html.replace('__SHIM__',shim).replace('__SRC__',src).replace('__META__',meta)
open(os.path.join(H,'visor.html'),'w',encoding='utf8').write(html)
loc=html.replace('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js','/proto/vendor/three.module.min.js').replace('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/','/proto/vendor/')
loc=loc.replace("three/addons/controls/OrbitControls.js","three/addons/OrbitControls.js").replace("three/addons/geometries/RoundedBoxGeometry.js","three/addons/RoundedBoxGeometry.js")
open(os.path.join(H,'_visor_local.html'),'w',encoding='utf8').write(loc)
print('ok',len(html))
