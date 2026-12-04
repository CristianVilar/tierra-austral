#!/usr/bin/env python3
"""Inserta el estilo Gótico (modelos del Taller 3D) en un renderer 3D del juego.
Uso: build.py <ruta/index.html>   (idempotente)"""
import json, re, sys
here = __import__('os').path.dirname(__file__)
html_path = sys.argv[1]
taller = open('/home/claude/taller3d/index.html', encoding='utf8').read().split('\n')
i0 = next(i for i, l in enumerate(taller) if l.startswith('const clamp = '))
i1 = next(i for i, l in enumerate(taller) if l.startswith('const mirror = '))
shim = '\n'.join(taller[i0:i1 + 1])
cas = open(here + '/castillo.js', encoding='utf8').read()
cas = cas.replace("mBandera.color.set(c); };", "mBandera.color.set(c); };")
cas = cas.replace("const rng = K.rng(11);", "const rng = K.rng(11);")
cas = cas.replace("\nconst T = K.THREE", "\nconst T = K.THREE")
casa = open(here + '/casa.js', encoding='utf8').read()
snippet = f'''/* ===== Estilo Gótico: modelos del Taller 3D (castillo de pizarra + casa gótica) ===== */
const GOT=(()=>{{
{shim}
const KB={{THREE,mat,put,rbox,frame,lathe,extrude,sculpt,jitter,facet,smooth,lerp,clamp,rng,mirror,D:1}};
const SRC={{c:function(K){{
{cas}
}},t:function(K){{
{casa}
}}}};
const mkG=(src,sc)=>col=>{{const o=src({{...KB}});
  o.traverse(m=>{{if(m.isMesh){{m.castShadow=true;m.receiveShadow=true;}}}});
  if(o.userData.setColorJugador)o.userData.setColorJugador(col);
  const b=new THREE.Box3().setFromObject(o);o.position.y-=b.min.y;
  const g=new THREE.Group(),inner=new THREE.Group();inner.add(o);inner.scale.setScalar(sc);g.add(inner);
  if(o.userData.animate)gotAnim.push({{g,f:o.userData.animate}});return g;}};
return {{c:mkG(SRC.c,.5),t:mkG(SRC.t,.36)}};}})();
'''
html = open(html_path, encoding='utf8').read()
html = re.sub(r'/\* ===== Estilo Gótico:.*?\}\)\(\);\n', '', html, flags=re.S)
head = "MK.STYB=null;return {t:mk({en:H.en,es:H.es,fr:H.fr,de:H.de,def:H.def"
assert head in html
html = html.replace(head, snippet + head.replace("def:H.def", "def:H.def"), 1)
html = html.replace("c:mk({en:C.en,es:C.es,fr:C.fr,de:C.de,def:C.def},.082)};})();",
                    "c:mk({en:C.en,es:C.es,fr:C.fr,de:C.de,def:C.def},.082)};})();", 1) if False else html
# registrar got en t y c
html = html.replace("t:mk({en:H.en,es:H.es,fr:H.fr,de:H.de,def:H.def},.082),c:mk({en:C.en,es:C.es,fr:C.fr,de:C.de,def:C.def},.082)};})();",
  "t:{...mk({en:H.en,es:H.es,fr:H.fr,de:H.de,def:H.def},.082),got:c=>{try{return GOT.t(c)}catch(e){console.error(e);return wrap(H.def,.082)(c)}}},c:{...mk({en:C.en,es:C.es,fr:C.fr,de:C.de,def:C.def},.082),got:c=>{try{return GOT.c(c)}catch(e){console.error(e);return wrap(C.def,.082)(c)}}}};})();", 1)
assert 'GOT.t(c)' in html and 'GOT.c(c)' in html
# lista de animaciones (antes de smokes loop) y llamada en el bucle
if 'const gotAnim=' not in html:
    html = html.replace("const portSprites=[]", "const gotAnim=[];const portSprites=[]", 1)
    html = html.replace("  for(const h of smokes){", "  for(let gi=gotAnim.length-1;gi>=0;gi--){const a=gotAnim[gi];if(!a.g.parent&&a.seen){gotAnim.splice(gi,1);continue;}a.seen=a.seen||!!a.g.parent;if(a.g.parent)a.f(T);}\n  for(const h of smokes){", 1)
open(html_path, 'w', encoding='utf8').write(html)
print('ok', len(html))
