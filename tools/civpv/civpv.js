/* ===== Vista 3D de civilización (menú Apariencia): /3d-prueba/?civ=<id>&col=<hex>&demo ===== */
const CIVPV=(()=>{const m=location.search.match(/[?&]civ=([a-z]+)/);return m?m[1]:null;})();
if(CIVPV)document.documentElement.classList.add('civpv');
let civPv=null;
function civPvBuild(id,colRaw){
  const T=THREE,k=new T.Color(colRaw||'#d13b3b'),h={};k.getHSL(h);k.setHSL(h.h,Math.min(1,h.s*1.08),h.l*.66);const col='#'+k.getHexString();
  const tl=[];world.traverse(o=>{if(o.isMesh&&o.userData.tile)tl.push(o)});
  const base=tl.find(o=>o.userData.tile.type==='wool')||tl[0];
  const ring=world.children.find(o=>o.isMesh&&o.geometry&&o.geometry.type==='ExtrudeGeometry'&&Math.abs(o.position.x-base.position.x)<1e-3&&Math.abs(o.position.z-base.position.z)<1e-3);
  if(!mesaGrp)mesaGrp=mz_buildMesa();
  const mesa=mesaGrp.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===100);
  const mar=mesaGrp.children.find(o=>o.isMesh&&o!==mesa&&o.geometry.type!=='PlaneGeometry');
  const s=new T.Scene();s.background=new T.Color(0x2a180c);s.fog=new T.Fog(0x2a180c,7,15);
  s.add(new T.HemisphereLight(0xfff4e0,0x5a6a4a,1.1));const L=new T.DirectionalLight(0xfff1d6,2.5);L.position.set(-2.4,4.2,2.2);L.castShadow=true;
  L.shadow.mapSize.set(COARSE?1024:2048,COARSE?1024:2048);Object.assign(L.shadow.camera,{left:-3.2,right:3.2,top:3.2,bottom:-3.2,near:.1,far:14});L.shadow.bias=-.0004;s.add(L);
  base.geometry.computeBoundingBox();const top=base.geometry.boundingBox.max.y,P=base.geometry.attributes.position,cs=[],ry=base.position.y;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),r=Math.hypot(x,z);if(y>top-.02&&r>.9)cs.push([Math.atan2(z,x),x,z,r]);}
  const ang=[];for(const c of cs.sort((a,b)=>b[3]-a[3])){if(ang.every(a=>Math.abs(Math.atan2(Math.sin(a[0]-c[0]),Math.cos(a[0]-c[0])))>.5))ang.push(c);if(ang.length===6)break;}
  ang.sort((a,b)=>a[0]-b[0]);const C=ang.map(a=>new T.Vector3(a[1],0,a[2]));
  const mid=(a,b)=>a.clone().add(b).multiplyScalar(.5);
  const NB=[0,1,2,3,4,5].map(i=>mid(C[i],C[(i+1)%6]).multiplyScalar(2)),cen=[new T.Vector3(),NB[5],NB[0],NB[1],NB[2]];   // solo los hexágonos que tocan las piezas (sin los dos vecinos vacíos del otro lado)
  if(mesa){const m=new T.Mesh(mesa.geometry,mesa.material);m.rotation.copy(mesa.rotation);m.position.set(0,mesa.position.y-ry,0);m.receiveShadow=true;s.add(m);}
  for(const p of cen){const m=new T.Mesh(base.geometry,base.material);m.position.set(p.x,0,p.z);m.castShadow=m.receiveShadow=true;s.add(m);
    if(ring){const r=new T.Mesh(ring.geometry,ring.material);r.rotation.copy(ring.rotation);r.position.set(p.x,ring.position.y-ry,p.z);r.receiveShadow=true;s.add(r);}}
  if(mar){const kk=v=>Math.round(v.x*40)+','+Math.round(v.z*40),hay=new Set(cen.map(kk)),vis=new Set(),D=NB[0].length();
    for(const c of cen)for(let i=0;i<6;i++){const a=i*Math.PI/3,v=new T.Vector3(c.x+Math.cos(a)*D,0,c.z+Math.sin(a)*D);if(hay.has(kk(v))||vis.has(kk(v)))continue;vis.add(kk(v));
      const m=new T.Mesh(mar.geometry,mar.material);m.position.set(v.x,mar.position.y-ry,v.z);m.receiveShadow=true;s.add(m);}}
  const an=[],piezas=new T.Group();s.add(piezas);
  const put=(g,p,r,sc)=>{g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}if(m.userData&&m.userData.animate)an.push(m.userData.animate);});
    g.position.set(p.x,top+.03,p.z);g.rotation.y=r;if(sc)g.scale.multiplyScalar(sc);piezas.add(g);};
  const sty=MK.STYB.t[id]?id:'def';
  put(MK.STYB.t[sty](col),C[0],.6,1.9);put(MK.STYB.c[sty](col),C[2],-.4,1.35);
  for(const [a,b] of [[C[0],C[1]],[C[1],C[2]]]){const e=mid(a,b),rd=(MK.RD&&MK.RD[sty])?MK.RD[sty](col):null;if(!rd)continue;const dir=b.clone().sub(a);rd.scale.setScalar(dir.length());
    rd.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;}});rd.position.set(e.x,top+.022,e.z);rd.rotation.y=-Math.atan2(dir.z,dir.x);piezas.add(rd);}
  const out=C[1].clone().normalize(),tg=new T.Vector3(C[1].x*.62,top+.14,C[1].z*.62),side=new T.Vector3(-out.z,0,out.x);
  const pos=tg.clone().addScaledVector(out,-2.6).addScaledVector(side,.25).add(new T.Vector3(0,2.55,0));
  return {s,an,tg,pos};
}
function civPvSet(id,col){
  const keep=civPv&&civPv.cam?{p:civPv.cam.position.clone(),t:civPv.ctl.target.clone()}:null;
  const b=civPvBuild(id,col);
  if(!civPv){const cam=new THREE.PerspectiveCamera(32,innerWidth/Math.max(1,innerHeight),.05,60);
    const ctl=new OrbitControls(cam,canvas);ctl.enableDamping=true;ctl.enablePan=false;ctl.minDistance=1.6;ctl.maxDistance=5.5;ctl.maxPolarAngle=1.38;ctl.minPolarAngle=.25;
    ctl.autoRotate=!REDUCED;ctl.autoRotateSpeed=.55;const stop=()=>{ctl.autoRotate=false;};canvas.addEventListener('pointerdown',stop);canvas.addEventListener('wheel',stop,{passive:true});
    civPv={cam,ctl,t:0};}
  civPv.s=b.s;civPv.an=b.an;
  if(keep){civPv.cam.position.copy(keep.p);civPv.ctl.target.copy(keep.t);}else{civPv.cam.position.copy(b.pos);civPv.ctl.target.copy(b.tg);}
  civPv.ctl.update();
}
async function civPvStart(){
  controls.enabled=false;
  civPvSet(CIVPV,(location.search.match(/[?&]col=%23?([0-9a-fA-F]{6})/)||[])[1]?'#'+location.search.match(/[?&]col=%23?([0-9a-fA-F]{6})/)[1]:null);
  addEventListener('message',e=>{if(e.origin!==location.origin)return;const d=e.data;if(d&&d.t==='civ')civPvSet(d.id,d.col);});
  addEventListener('resize',()=>{civPv.cam.aspect=innerWidth/Math.max(1,innerHeight);civPv.cam.updateProjectionMatrix();});
  const L=$('#load');if(L)L.remove();
  const ck=new THREE.Clock();
  const tick=()=>{requestAnimationFrame(tick);const dt=Math.min(ck.getDelta(),.05);civPv.t+=dt;
    for(const f of civPv.an){try{f(civPv.t)}catch(e){}}civPv.ctl.update();renderer.render(civPv.s,civPv.cam);};
  tick();
  window.__civPv=()=>civPv;try{parent.postMessage({t:'civready'},location.origin);}catch(e){}
}
/* ===== fin vista 3D de civilización ===== */
