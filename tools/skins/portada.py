#!/usr/bin/env python3
"""Genera la ilustración del menú (assets/portada-pc.webp y portada-tel.webp) con el propio motor 3D del juego.
Uso: levantar tools/skins/cspsrv.py 8765 y correr  python3 tools/skins/portada.py
La isla y el mar salen del visor /3d-prueba; la cordillera se modela aquí y el cielo con aurora se pinta al componer."""
import base64, io, os, sys
import numpy as np, cv2
from PIL import Image
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
GL = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
SHOTS = {
    'pc': dict(w=2400, h=1350, p=[-4.9, 1.75, 6.6], t=[-1.75, 1.3, -.6], fov=36, mh=5.4),
    'tel': dict(w=1080, h=1680, p=[-4.6, 2.3, 8.2], t=[-.35, .95, -.4], fov=46, mh=6.6),
}
if len(sys.argv) > 1 and sys.argv[1] == 'rapido':
    for s in SHOTS.values(): s['w'] //= 2; s['h'] //= 2
JS = r"""async o=>{const X=__TA,T=X.THREE,R=X.renderer,C=X.camera,S=X.scene;TA3D.controls.enabled=false;window.__free=1;TA3D.todGo('atardecer');await new Promise(r=>setTimeout(r,6500));
 window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,300));
 S.traverse(x=>{if(x.isSprite)x.visible=false;});X.robber.visible=false;TA3D.dice[0].parent.visible=false;
 const ship=TA3D.boats;ship.forEach((b,i)=>{b.visible=i===0;});if(ship[0]){ship[0].position.set(...o.ship);ship[0].rotation.set(0,2.5,0);ship[0].scale.multiplyScalar(1.25);}
 /* fuera el cielo y los cerros del juego */
 S.traverse(m=>{if(!m.isMesh)return;if(m.material&&m.material.side===T.BackSide&&m.geometry.type==='SphereGeometry')m.visible=false;if(m.geometry.boundingSphere===null)m.geometry.computeBoundingSphere();const c=new T.Vector3();m.getWorldPosition(c);if(m!==0&&!m.isInstancedMesh&&!(m.material&&m.material.isShaderMaterial)&&(m.geometry.boundingSphere.radius>14||Math.hypot(c.x,c.z)>16))m.visible=false;});
 /* cordillera: malla facetada con nieve */
 const H=(x,y)=>{let h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h);},N=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g);return (H(a,b)*(1-u)+H(a+1,b)*u)*(1-v)+(H(a,b+1)*(1-u)+H(a+1,b+1)*u)*v;};
 const ridge=(x,y)=>{let s=0,a=.55,f=1,w=1;for(let i=0;i<5;i++){let n=1-Math.abs(2*N(x*f+7.3*i,y*f+3.1*i)-1);n*=n*w;w=Math.min(1,n*1.7);s+=n*a;a*=.5;f*=2.05;}return s;};
 const dir=new T.Vector3(...o.t).sub(new T.Vector3(...o.p)).setY(0).normalize();
 const range=(dist,wd,dp,hh,seed,snowY,col)=>{const nx=190,nz=34,g=new T.PlaneGeometry(wd,dp,nx,nz).rotateX(-Math.PI/2),q=g.attributes.position;
  for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),e=Math.sin((z/dp+.5)*Math.PI),k=Math.pow(Math.max(0,e),.8);q.setX(i,x+(H(i,1)-.5)*wd/nx*.7);q.setZ(i,z+(H(i,2)-.5)*dp/nz*.7);q.setY(i,-.6+k*(.25+ridge(x*o.fr+seed,z*o.fr*1.1+seed))*hh);}
  const h=g.toNonIndexed();h.computeVertexNormals();const P=h.attributes.position,Nn=h.attributes.normal,c=new Float32Array(P.count*3),a=new T.Color(col),b=new T.Color('#f2f6ff'),t=new T.Color();
  for(let i=0;i<P.count;i+=3){const y=(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3,s=y/hh+Nn.getY(i)*.42+(H(i,5)-.5)*.16;t.copy(s>snowY?b:a);t.offsetHSL(0,0,(H(i,9)-.5)*.05);for(let j=0;j<3;j++)c.set([t.r,t.g,t.b],(i+j)*3);}
  h.setAttribute('color',new T.BufferAttribute(c,3));const m=new T.Mesh(h,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1}));m.position.copy(dir).multiplyScalar(dist);m.rotation.y=Math.atan2(-dir.x,-dir.z);S.add(m);return m;};
 range(50,140,24,o.mh,3.7,.86,'#3a5068');range(82,220,34,o.mh*2.05,11.2,.7,'#3d5270');
 /* luz: sol bajo a contraluz y relleno frío */
 let sun=null;S.traverse(l=>{if(l.isDirectionalLight&&l.castShadow)sun=l;if(l.isHemisphereLight){l.color.set('#86a8d8');l.groundColor.set('#2c2a38');l.intensity=1.5;}});
 const sd=new T.Vector3(...o.sun).normalize();sun.position.copy(sd).multiplyScalar(26).add(sun.target.position);sun.color.set('#ffb070');sun.intensity=4.8;sun.shadow.mapSize.set(4096,4096);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}sun.shadow.normalBias=.02;
 const fill=new T.DirectionalLight('#a9c4ff',1.25);fill.position.set(o.p[0],3,o.p[2]);S.add(fill);
 S.traverse(m=>{const u=m.material&&m.material.uniforms;if(!u)return;for(const k in u){const v=u[k].value;if(/^uSunD|^uSd$|uSun$/i.test(k)&&v&&v.isVector3)v.copy(sd);}if(u.uFogN){u.uFogN.value=16;u.uFogF.value=95;}for(const k in u)if(/fog/i.test(k)&&u[k].value&&u[k].value.isColor)u[k].value.set('#5a4a5c');});
 S.traverse(m=>{const l=m.material;for(const q of Array.isArray(l)?l:[l])if(q&&q.roughness!=null&&q.roughness<.7&&!q.metalness)q.roughness=.95;});S.fog.near=20;S.fog.far=150;S.fog.color.set('#54506a');
 S.traverse(m=>{const l=m.material;for(const q of Array.isArray(l)?l:[l])if(q&&q.emissive&&q.emissive.getHexString()==='ffc860')q.emissiveIntensity=2.4;});
 R.setPixelRatio(1);R.setSize(o.w,o.h,false);C.clearViewOffset();C.aspect=o.w/o.h;C.fov=o.fov;C.near=.05;C.far=400;C.updateProjectionMatrix();C.position.set(...o.p);C.lookAt(new T.Vector3(...o.t));C.updateMatrixWorld();R.toneMappingExposure=1.08;S.background=null;
 const out=[];for(const k of [0x000000,0xffffff]){R.setClearColor(k,1);R.render(S,C);out.push(R.domElement.toDataURL('image/png'));}
 const far=new T.Vector3(...o.p).addScaledVector(dir,120).setY(0).project(C),sp=new T.Vector3(...o.p).addScaledVector(sd,300).project(C);out.push([(-far.y*.5+.5),sp.x*.5+.5,-sp.y*.5+.5]);return out;}"""


def img(d):
    return np.asarray(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')).astype(np.float32) / 255


def noise(w, h, sx, sy, rng):
    return cv2.resize(rng.random((max(2, int(h / sy)), max(2, int(w / sx)))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)


def cielo(w, h, hz, sx, rng):
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None] / max(hz, .05); x = np.linspace(0, 1, w, dtype=np.float32)[None]
    st = [(0, (6, 16, 34)), (.35, (13, 40, 66)), (.62, (46, 74, 104)), (.82, (168, 112, 104)), (.95, (250, 170, 104)), (1.1, (255, 200, 130))]
    sky = np.stack([np.interp(y[:, 0], [a for a, _ in st], [c[i] / 255 for _, c in st]) for i in range(3)], -1)[:, None].astype(np.float32).repeat(w, 1)
    g = np.exp(-(((x - sx) * w / h) ** 2 / .22 + (y - .98) ** 2 / .12)); sky += g[..., None] * np.array([.5, .27, .08], np.float32)
    # estrellas
    s = np.zeros((h, w), np.float32); n = int(w * h / 5200)
    s[rng.integers(0, int(h * hz * .6), n), rng.integers(0, w, n)] = rng.random(n) ** 3 * 1.6
    s = cv2.GaussianBlur(s, (0, 0), h / 1500) * 6; sky += s[..., None] * np.clip(1 - y * 1.6, 0, 1)[..., None]
    # aurora: cortinas verticales sobre dos cintas onduladas
    for c, a, wd, col, ph in [(.34, .10, .30, (.16, .95, .62), 0), (.20, .08, .22, (.22, .75, .9), 2.1)]:
        cy = c + a * np.sin(x * 5.2 + ph) + .05 * np.sin(x * 12 + ph * 2)
        d = (cy - y); ray = .45 + .85 * noise(w, 1 if h < 1 else h, w / 170, h, rng) * noise(w, h, w / 45, h, rng)
        v = np.where(d > 0, np.exp(-(np.clip(d, 0, None) / wd) ** 1.3 * 2.2), np.exp(-(d / .025) ** 2)) * ray
        v = cv2.GaussianBlur(v.astype(np.float32), (0, 0), h / 420) * (.55 + .45 * np.sin(x * 3.1 + ph + .6))
        sky += np.clip(v, 0, None)[..., None] * np.array(col, np.float32) * .5
    # nubes bajas teñidas
    cl = noise(w, h, w / 7, h / 34, rng) * .6 + noise(w, h, w / 20, h / 80, rng) * .4
    m = np.clip((cl - .56) * 4, 0, 1) * np.exp(-((y - .76) / .16) ** 2); sky = sky * (1 - .5 * m[..., None]) + .5 * m[..., None] * np.array([.98, .62, .46], np.float32)
    return np.clip(sky, 0, 1.3)


with sync_playwright() as p:
    b = p.chromium.launch(args=GL)
    for n, o in SHOTS.items():
        o = dict(o, sun=[.62, .3, -.72], fr=.085, ship=[2.6, 0, -9.5] if n == 'pc' else [1.4, 0, -9])
        g = b.new_page(viewport={'width': 900, 'height': 600}); g.on('pageerror', lambda e: print('ERR', e))
        g.add_init_script("localStorage.setItem('ta3d-q','2')")
        g.goto('http://localhost:8765/3d-prueba/?nointro'); g.wait_for_function("()=>!document.getElementById('load')&&window.TA3D", timeout=90000)
        k, w, m = g.evaluate(JS, o); g.close()
        K, W = img(k), img(w); h, wd = K.shape[:2]; rng = np.random.default_rng(12)
        al = np.clip(1 - (W - K).mean(-1, keepdims=True), 0, 1); hz, sx, sy = m
        sky = cielo(wd, h, hz, sx, rng); im = K + sky * (1 - al)
        # bruma en el horizonte, resplandor, contraste y viñeta
        y = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]; x = np.linspace(0, 1, wd, dtype=np.float32)[None, :, None]
        hz_m = np.exp(-((y - hz) / .05) ** 2) * .42; im = im * (1 - hz_m) + hz_m * np.array([1, .72, .5], np.float32)
        sm = cv2.resize(im, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); bl = np.clip(sm - .72, 0, None)
        bl = cv2.GaussianBlur(bl, (0, 0), h / 200) * .8 + cv2.GaussianBlur(bl, (0, 0), h / 60) * .8; im += cv2.resize(bl, (wd, h)) * .85
        sun = np.exp(-(((x - sx) * wd / h) ** 2 + (y - hz + .02) ** 2) / .16); im += sun * np.array([.24, .12, .03], np.float32)
        im = np.clip(im, 0, None); im = im / (1 + np.clip(im - .8, 0, None) * .9); im = np.clip(im, 0, 1); im = im * im * (3 - 2 * im) * .4 + im * .6
        lum = im.mean(-1, keepdims=True); im = lum + (im - lum) * 1.1; im = im * (1 - (1 - lum) * .1) + (1 - lum) * .1 * np.array([.05, .16, .24], np.float32)
        vg = 1 - .42 * np.clip(((x - .5) ** 2 * 2.1 + (y - .5) ** 2 * 1.5) * 1.6, 0, 1); im = np.clip(im * vg, 0, 1)
        o8 = Image.fromarray((im * 255 + rng.random(im.shape) * .9).astype(np.uint8)); s = (1920, 1080) if n == 'pc' else (900, 1400)
        o8 = o8.resize(s, Image.LANCZOS); f = f'{R}/assets/portada-{n}.webp'; o8.save(f, quality=80, method=6); print(f, os.path.getsize(f) // 1024, 'KB', m)
    b.close()
