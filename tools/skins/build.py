#!/usr/bin/env python3
"""Inserta todas las skins de tools/skins/skins.json (modelos del Taller 3D) en un renderer 3D.
Uso: build.py <ruta/3d/index.html>   (idempotente; también limpia el bloque Gótico antiguo)
Los modelos se insertan como funciones reales: la CSP de Vercel no permite new Function/eval."""
import json, re, sys, os
here = os.path.dirname(os.path.abspath(__file__)); tools = os.path.dirname(here)
html_path = sys.argv[1]
skins = json.load(open(here + '/skins.json', encoding='utf8'))
_tp = '/home/claude/taller3d/index.html'
taller = open(_tp if os.path.exists(_tp) else html_path, encoding='utf8').read().split('\n')   # sin el taller local, los helpers salen del propio renderer
i0 = next(i for i, l in enumerate(taller) if l.startswith('const clamp = '))
i1 = next(i for i, l in enumerate(taller) if l.startswith('const mirror = '))
shim = '\n'.join(taller[i0:i1 + 1])
rob = open(tools + '/ladron/ladron.js', encoding='utf8').read()  # ladrón del Taller 3D
robo = open(tools + '/original/ladron.js', encoding='utf8').read()  # ladrón original (peón gris)
# senderos por civilización (tools/senderos): estilo del pueblo del dueño -> archivo del modelo
SENDEROS = {'def': 'clasico2', 'en': 'ingles', 'es': 'castellano', 'fr': 'frances', 'de': 'aleman', 'got': 'gotico', 'fut': 'futurista', 'ori': '../original/sendero', 'rom': 'roma', 'egi': 'egipto', 'inc': 'inca', 'chi': 'china', 'gre': 'grecia', 'may': 'maya', 'azt': 'azteca', 'rus': 'ruso', 'per': 'persa', 'mes': 'mesopotamia', 'ind': 'indo', 'map': 'mapuche', 'gau': 'gaucho'}
rds = ',\n'.join(f"{k}:mkR(function(K){{\n{open(tools + '/senderos/' + f + '.js', encoding='utf8').read()}\n}})" for k, f in SENDEROS.items())
parts = []
for s in skins:
    d = f"{tools}/{s['dir']}"
    c = open(d + '/castillo.js', encoding='utf8').read(); t = open(d + '/' + s.get('casa', 'casa.js'), encoding='utf8').read()
    parts.append(f"{s['id']}:{{c:mkG(function(K){{\n{c}\n}},{s['escalaCastillo']}),t:mkG(function(K){{\n{t}\n}},{s['escalaCasa']})}}")
snippet = ("/* ===== SKINS del Taller 3D (tools/skins) ===== */\nconst SKN=(()=>{\n" + shim +
  "\nconst KB={THREE,mat,put,rbox,frame,lathe,extrude,sculpt,jitter,facet,smooth,lerp,clamp,rng,mirror,D:1};\n"
  "/* fusiona las piezas fijas que comparten material: de cientos de objetos a unos pocos (menos llamadas de dibujo en teléfonos) */\n"
  "const sknMerge=o=>{if(window.__sknNoMerge||(o.userData.animate&&!o.userData.dyn))return;const dyn=new Set(o.userData.dyn||[]);o.updateMatrixWorld(true);\n"
  "  const inv=new THREE.Matrix4().copy(o.matrixWorld).invert(),by=new Map(),rm=[];\n"
  "  o.traverse(m=>{if(!m.isMesh||Array.isArray(m.material)||m.isInstancedMesh)return;for(let p=m;p&&p!==o;p=p.parent)if(dyn.has(p))return;\n"
  "    let g=m.geometry;if(!g.attributes.position||!g.attributes.normal)return;g=g.index?g.toNonIndexed():g.clone();\n"
  "    const M=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld);g.applyMatrix4(M);\n"
  "    const pos=g.attributes.position.array,nor=g.attributes.normal.array,n=pos.length/3,uv=g.attributes.uv?g.attributes.uv.array:new Float32Array(n*2);\n"
  "    if(M.determinant()<0){for(let i=0;i<n;i+=3){for(const [A,k] of [[pos,3],[nor,3],[uv,2]]){for(let j=0;j<k;j++){const t=A[(i+1)*k+j];A[(i+1)*k+j]=A[(i+2)*k+j];A[(i+2)*k+j]=t;}}}}\n"
  "    const key=m.material.uuid;if(!by.has(key))by.set(key,{mat:m.material,p:[],n:[],u:[]});const e=by.get(key);e.p.push(pos);e.n.push(nor);e.u.push(uv);rm.push(m);});\n"
  "  if(rm.length<8)return;rm.forEach(m=>m.parent.remove(m));\n"
  "  const cat=a=>{let L=0;a.forEach(x=>L+=x.length);const r=new Float32Array(L);let o2=0;a.forEach(x=>{r.set(x,o2);o2+=x.length;});return r;};\n"
  "  for(const e of by.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(cat(e.p),3));g.setAttribute('normal',new THREE.BufferAttribute(cat(e.n),3));g.setAttribute('uv',new THREE.BufferAttribute(cat(e.u),2));g.computeBoundingSphere();\n"
  "    const mm=new THREE.Mesh(g,e.mat);mm.castShadow=mm.receiveShadow=true;o.add(mm);}};\n"
  "const mkG=(src,sc)=>col=>{const o=src({...KB});\n"
  "  o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});\n"
  "  if(o.userData.setColorJugador)o.userData.setColorJugador(col);\n"
  "  try{sknMerge(o);}catch(e){console.error('skin merge',e);}\n"
  "  const b=new THREE.Box3().setFromObject(o);o.position.y-=b.min.y;\n"
  "  const g=new THREE.Group(),inner=new THREE.Group();inner.add(o);inner.scale.setScalar(sc);g.add(inner);\n"
  "  if(o.userData.animate)sknAnim.push({g,f:o.userData.animate});return g;};\n"
  "/* senderos: un molde fusionado por estilo y color; cada sendero es una copia que comparte geometría y materiales */\n"
  "const mkR=src=>{const cache=new Map();return col=>{const k=String(col);let t=cache.get(k);\n"
  "  if(!t){t=src({...KB});t.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});if(t.userData.setColorJugador)t.userData.setColorJugador(col);\n"
  "    try{sknMerge(t);}catch(e){console.error('sendero merge',e);}cache.set(k,t);}\n"
  "  return t.clone(true);};};\n"
  "MK.RD={" + rds + "};\n"
  "MK.ORI=()=>{const o=(function(K){\n" + robo + "\n})({...KB});\n"
  "  o.traverse(m=>{if(m.isMesh){m.castShadow=true;}});const b=new THREE.Box3().setFromObject(o);o.position.y-=b.min.y;\n"
  "  const w=new THREE.Group();w.add(o);w.scale.setScalar(.5/Math.max(.01,b.max.y-b.min.y));return w;};\n"
  "MK.ROB=()=>{const o=(function(K){\n" + rob + "\n})({...KB,D:2});\n"
  "  o.traverse(m=>{if(m.isMesh){m.castShadow=true;}});const b=new THREE.Box3().setFromObject(o);o.position.y-=b.min.y;\n"
  "  const w=new THREE.Group();w.add(o);w.scale.setScalar(.55/Math.max(.01,b.max.y-b.min.y));return w;};\n"
  "return {" + ",\n".join(parts) + "};})();\n"
  "const sknSafe=(f,d)=>c=>{try{return f(c)}catch(e){console.error('skin',e);return wrap(d,.082)(c)}};\n/* ===== fin SKINS ===== */\n")
html = open(html_path, encoding='utf8').read()
html = re.sub(r'/\* ===== Estilo Gótico:.*?\}\)\(\);\n', '', html, flags=re.S)
html = re.sub(r'/\* ===== SKINS del Taller 3D.*?/\* ===== fin SKINS ===== \*/\n', '', html, flags=re.S)
# línea de registro: se reescribe completa
pat = re.compile(r'MK\.STYB=null;return \{t:.*?\}\)\(\);', re.S)
m = pat.search(html); assert m, 'no encuentro el registro de estilos'
tx = ','.join(f"{s['id']}:sknSafe(SKN.{s['id']}.t,H.def)" for s in skins)
cx = ','.join(f"{s['id']}:sknSafe(SKN.{s['id']}.c,C.def)" for s in skins)
reg = ("MK.STYB=null;return {t:{...mk({en:H.en,es:H.es,fr:H.fr,de:H.de,def:H.def},.082)," + tx +
       "},c:{...mk({en:C.en,es:C.es,fr:C.fr,de:C.de,def:C.def},.082)," + cx + "}};})();")
html = html[:m.start()] + snippet + reg + html[m.end():]
html = html.replace('gotAnim', 'sknAnim')
if 'const sknAnim=' not in html:
    html = html.replace("const portSprites=[]", "const sknAnim=[];const portSprites=[]", 1)
if 'for(let gi=sknAnim.length' not in html:
    html = html.replace("  for(const h of smokes){", "  for(let gi=sknAnim.length-1;gi>=0;gi--){const a=sknAnim[gi];if(!a.g.parent&&a.seen){sknAnim.splice(gi,1);continue;}a.seen=a.seen||!!a.g.parent;if(a.g.parent)a.f(T);}\n  for(const h of smokes){", 1)
MARK = '/* ladrón del Taller 3D (tools/ladron) */'
if MARK not in html:
    a = html.index('  // ladrón encapuchado low-poly (hoja de referencia)\n  {')
    b = html.index('  const thiefKids=[...robber.children]')
    old = html[a:b]
    body = old[old.index('{') + 1: old.rstrip().rindex('}')]
    html = html[:a] + '  ' + MARK + '\n  {let ok=false;try{if(MK.ROB){robber.add(MK.ROB());ok=true;}}catch(e){console.error(\'ladron\',e);}\n   if(!ok){' + body + '}}\n' + html[b:]
CVM = '/* ===== Vista 3D de civilización'
cv = open(tools + '/civpv/civpv.js', encoding='utf8').read()
html = re.sub(r'/\* ===== Vista 3D de civilización.*?/\* ===== fin vista 3D de civilización ===== \*/\n', '', html, flags=re.S)
a = html.index('/* ---------- arranque ---------- */')
html = html[:a] + cv + html[a:]
if 'await buildIsland();if(CIVPV)' not in html:
    old = 'await buildIsland();try{window.__merge'
    assert old in html
    html = html.replace(old, 'await buildIsland();if(CIVPV){await civPvStart();return;}try{window.__merge', 1)
if 'html.civpv body>' not in html:
    html = html.replace('</head>', '<style>html.civpv body>*:not(#c){display:none!important}html.civpv,html.civpv body{background:#2a180c}html.civpv #c{touch-action:none}</style>'
      '<script>if(/[?&]civ=/.test(location.search))document.documentElement.classList.add("civpv")</script>\n</head>', 1)
html = html.replace("addEventListener('storage',e=>{if(EMBED||e.key!=='ta-3d'", "addEventListener('storage',e=>{if(EMBED||CIVPV||e.key!=='ta-3d'", 1)
ORM = '/*ORIROB*/'
if ORM not in html:
    a = html.index('pumaG.scale.setScalar(1.3);pumaG.visible=false;}') + len('pumaG.scale.setScalar(1.3);pumaG.visible=false;}')
    html = html[:a] + "\n  " + ORM + "const oriG=new THREE.Group();robber.add(oriG);try{if(MK.ORI)oriG.add(MK.ORI());}catch(e){console.error('ladron original',e);}oriG.visible=false;" + html[a:]
    old = "window.setRobSkin=k=>{const p=k==='puma';pumaG.visible=p;thiefKids.forEach(o=>o.visible=!p);};"
    assert old in html
    html = html.replace(old, "window.setRobSkin=k=>{const p=k==='puma',q=k==='ori';pumaG.visible=p;oriG.visible=q;thiefKids.forEach(o=>o.visible=!p&&!q);};", 1)
RDM = '/*RDSKIN*/'
if RDM not in html:
    a = html.index('function mkRoad(c,o,p,col){')
    html = html[:a] + html[a:].replace('function mkRoad(c,o,p,col){', 'function mkRoad(c,o,p,col,sk){', 1)
    a = html.index('function mkRoad(c,o,p,col,sk){'); b = html.index('tiles[ti].top));', a) + len('tiles[ti].top));')
    inj = (RDM + "if(sk&&MK.RD&&MK.RD[sk]){try{const rd=new THREE.Group(),sg=MK.RD[sk](col);sg.scale.setScalar(len);rd.add(sg);"
      "if(LV){const pcn=new THREE.Color(col),L=len*.74;const gl=new THREE.Mesh(new THREE.BoxGeometry(L+.08,.01,.27),new THREE.MeshBasicMaterial({color:pcn.getHex(),transparent:true,opacity:.6,toneMapped:false,depthWrite:false}));gl.position.y=.004;rd.add(gl);"
      "const gb=new THREE.Mesh(new THREE.BoxGeometry(L+.1,.008,.31),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,toneMapped:false,depthWrite:false}));gb.position.y=.002;rd.add(gb);}"
      "rd.position.set(mx,tt+.022,mz);rd.rotation.y=-Math.atan2(o.z-c.z,o.x-c.x);world.add(rd);return rd;}catch(e){console.error('sendero',e);}}\n      ")
    html = html[:b] + inj + html[b:]
    html = html.replace('if(o)mkRoad(c,o,p,PCOL[p]);', 'if(o)mkRoad(c,o,p,PCOL[p],_d);', 1)
    old = 'for(const e of Es){if(e.owner==null||!e.kind||LRD.has(e.id))continue;'
    assert old in html
    html = html.replace(old, "for(const e of Es){if(e.owner==null||!e.kind)continue;const _rk=(((st.G.players[e.owner]||{}).sty)||{}).t||'def';"
      "{const old=LRD.get(e.id);if(old){if(old.sk===_rk)continue;world.remove(old.g);const mi=moored.indexOf(old.g);if(mi>=0)moored.splice(mi,1);LRD.delete(e.id);}}", 1)
    html = html.replace('else{g=mkRoad(ca,cb,e.owner,col);}', 'else{g=mkRoad(ca,cb,e.owner,col,_rk);}', 1)
    html = html.replace('      LRD.set(e.id,{g});}', '      LRD.set(e.id,{g,sk:_rk});}', 1)
    html = html.replace('const LB=new Map(),LRD=new Map();', 'const LB=new Map(),LRD=new Map();MK.LRD=LRD;', 1)
    assert "LRD.set(e.id,{g,sk:_rk})" in html and 'MK.LRD=LRD;' in html and 'mkRoad(ca,cb,e.owner,col,_rk)' in html and 'mkRoad(c,o,p,PCOL[p],_d)' in html
assert 'new Function' not in html
open(html_path, 'w', encoding='utf8').write(html)
print('ok', html_path, len(html), [s['id'] for s in skins])
