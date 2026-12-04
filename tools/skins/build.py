#!/usr/bin/env python3
"""Inserta todas las skins de tools/skins/skins.json (modelos del Taller 3D) en un renderer 3D.
Uso: build.py <ruta/3d/index.html>   (idempotente; también limpia el bloque Gótico antiguo)
Los modelos se insertan como funciones reales: la CSP de Vercel no permite new Function/eval."""
import json, re, sys, os
here = os.path.dirname(os.path.abspath(__file__)); tools = os.path.dirname(here)
html_path = sys.argv[1]
skins = json.load(open(here + '/skins.json', encoding='utf8'))
taller = open('/home/claude/taller3d/index.html', encoding='utf8').read().split('\n')
i0 = next(i for i, l in enumerate(taller) if l.startswith('const clamp = '))
i1 = next(i for i, l in enumerate(taller) if l.startswith('const mirror = '))
shim = '\n'.join(taller[i0:i1 + 1])
rob = open(tools + '/ladron/ladron.js', encoding='utf8').read()  # ladrón del Taller 3D
parts = []
for s in skins:
    d = f"{tools}/{s['dir']}"
    c = open(d + '/castillo.js', encoding='utf8').read(); t = open(d + '/casa.js', encoding='utf8').read()
    parts.append(f"{s['id']}:{{c:mkG(function(K){{\n{c}\n}},{s['escalaCastillo']}),t:mkG(function(K){{\n{t}\n}},{s['escalaCasa']})}}")
snippet = ("/* ===== SKINS del Taller 3D (tools/skins) ===== */\nconst SKN=(()=>{\n" + shim +
  "\nconst KB={THREE,mat,put,rbox,frame,lathe,extrude,sculpt,jitter,facet,smooth,lerp,clamp,rng,mirror,D:1};\n"
  "const mkG=(src,sc)=>col=>{const o=src({...KB});\n"
  "  o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});\n"
  "  if(o.userData.setColorJugador)o.userData.setColorJugador(col);\n"
  "  const b=new THREE.Box3().setFromObject(o);o.position.y-=b.min.y;\n"
  "  const g=new THREE.Group(),inner=new THREE.Group();inner.add(o);inner.scale.setScalar(sc);g.add(inner);\n"
  "  if(o.userData.animate)sknAnim.push({g,f:o.userData.animate});return g;};\n"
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
assert 'new Function' not in html
open(html_path, 'w', encoding='utf8').write(html)
print('ok', html_path, len(html), [s['id'] for s in skins])
