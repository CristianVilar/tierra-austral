const THREE = K.THREE;
const group = new THREE.Group();
const n = 2 + 2 * K.D; // segmentos de los arcos ojivales
const rnd = K.rng(31);

// ===== Texturas pintadas =====
function lienzo(dibujar) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  dibujar(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// Sillares de piedra oscura
const texPiedra = lienzo(g => {
  g.fillStyle = '#3c3842'; g.fillRect(0, 0, 128, 128);
  for (let j = 0; j < 8; j++) {
    const off = (j % 2) * 16;
    for (let i = -1; i < 4; i++) {
      const v = 150 + Math.floor(rnd() * 60);
      g.fillStyle = `rgb(${v},${v - 8},${v + 4})`;
      g.fillRect(i * 32 + off + 1, j * 16 + 1, 30, 14);
    }
  }
});
texPiedra.repeat.set(2, 2);
// Tejas de pizarra en escama
function tejas(girar) {
  const t = lienzo(g => {
    g.fillStyle = '#3a3c42'; g.fillRect(0, 0, 128, 128);
    for (let j = 0; j < 8; j++) {
      const off = (j % 2) * 8;
      for (let i = -1; i < 8; i++) {
        const v = 175 + Math.floor(rnd() * 45);   // escamas claras: el color del jugador las tiñe
        g.fillStyle = `rgb(${v},${v},${v})`;
        const x = i * 16 + off, y = j * 16;
        g.beginPath();
        g.moveTo(x + 1, y); g.lineTo(x + 15, y); g.lineTo(x + 15, y + 11);
        g.quadraticCurveTo(x + 8, y + 16, x + 1, y + 11);
        g.closePath(); g.fill();
      }
    }
  });
  if (girar) { t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; }
  return t;
}

// ===== Paleta =====
const mPiedra = K.mat(0xd8d2dc, { r: .95 }); mPiedra.map = texPiedra;
const mTeja = K.mat(0x4a5060, { r: .7 }); mTeja.map = tejas(true); mTeja.map.repeat.set(3, 3);
const mTejaT = K.mat(0x4a5060, { r: .7 }); mTejaT.map = tejas(false); mTejaT.map.repeat.set(4, 2);
// Color de jugador (Tierra Austral): tejado y chapitel de pizarra teñidos
group.userData.setColorJugador = (c) => { mTeja.color.set(c).multiplyScalar(.85); mTejaT.color.set(c).multiplyScalar(.85); };
const mMoldura = K.mat(0x8c8579, { r: .9 });
const mZocalo = K.mat(0x4b4650, { r: .95 });
const mMadera = K.mat(0x4a2c1c, { r: .8 });
const mHierro = K.mat(0x1d1d22, { m: .7, r: .35 });
const mVidrio = K.mat(0xffb85c, { r: .3 });
if (mVidrio.emissive) { mVidrio.emissive.set(0xff9a30); mVidrio.emissiveIntensity = 0.6; }
const mHumo = K.mat(0xb9b5c0, { r: 1, opacity: 0.55 });
mHumo.transparent = true; mHumo.depthWrite = false;

// ===== Utilidades de forma =====
function prisma(pts, prof) {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -prof / 2);
  return g;
}
// Arco ojival equilátero: base en y=0, arranque en hs, altura total hs+0.866w
function arco(w, hs) {
  const p = [[-w / 2, 0], [w / 2, 0], [w / 2, hs]];
  for (let i = 1; i <= n; i++) {
    const f = (Math.PI / 3) * i / n;
    p.push([-w / 2 + w * Math.cos(f), hs + w * Math.sin(f)]);
  }
  for (let i = n - 1; i >= 0; i--) {
    const f = (Math.PI / 3) * i / n;
    p.push([w / 2 - w * Math.cos(f), hs + w * Math.sin(f)]);
  }
  return p;
}
// Marco ojival con hueco
function marco(wo, wi, hs, b, prof) {
  const s = new THREE.Shape();
  const po = arco(wo, hs + b).map(p => [p[0], p[1] - b]);
  s.moveTo(po[0][0], po[0][1]);
  for (let i = 1; i < po.length; i++) s.lineTo(po[i][0], po[i][1]);
  s.closePath();
  const pi = arco(wi, hs);
  const h = new THREE.Path();
  h.moveTo(pi[0][0], pi[0][1]);
  for (let i = 1; i < pi.length; i++) h.lineTo(pi[i][0], pi[i][1]);
  h.closePath();
  s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -prof / 2);
  return g;
}
// Ventana ojival: origen en la base del hueco sobre la pared, +Z hacia afuera
function ventana(padre, w, hs, pos, ry, travesano) {
  const g = new THREE.Group();
  g.position.set(pos[0], pos[1], pos[2]);
  g.rotation.y = ry;
  padre.add(g);
  const h = hs + 0.866 * w;
  K.put(g, prisma(arco(w, hs), 0.01), mVidrio, [0, 0, 0.005]);
  K.put(g, marco(w + 0.03, w, hs, 0.012, 0.025), mMoldura, [0, 0, 0.0125]);
  K.put(g, new THREE.BoxGeometry(0.007, h, 0.008), mHierro, [0, h / 2, 0.012]);
  if (travesano) K.put(g, new THREE.BoxGeometry(w, 0.007, 0.008), mHierro, [0, hs * 0.6, 0.012]);
  K.put(g, new THREE.BoxGeometry(w + 0.05, 0.016, 0.035), mMoldura, [0, -0.016, 0.017]);
  return g;
}
// Contrafuerte escalonado para un solo piso: origen al pie del muro, +Z hacia afuera
function contrafuerte(pos, ry) {
  const g = new THREE.Group();
  g.position.set(pos[0], pos[1], pos[2]);
  g.rotation.y = ry;
  group.add(g);
  K.put(g, new THREE.BoxGeometry(0.05, 0.15, 0.07), mPiedra, [0, 0.075, 0.02]);
  K.put(g, new THREE.BoxGeometry(0.052, 0.018, 0.074), mMoldura, [0, 0.155, 0.02]);
  K.put(g, new THREE.BoxGeometry(0.044, 0.08, 0.045), mPiedra, [0, 0.2, 0.008]);
  K.put(g, new THREE.BoxGeometry(0.048, 0.012, 0.06), mMoldura, [0, 0.245, 0.0], [-0.6, 0, 0]);
}

// ===== Medidas principales =====
const cx = 0.08;          // centro X del cuerpo
const W = 0.5, Dp = 0.5;  // ancho y fondo del cuerpo
const y0 = 0.05;          // nivel sobre el zócalo
const yE = 0.30;          // altura del alero (un solo piso)
const GH = 0.30;          // altura del hastial
const zF = Dp / 2;        // cara frontal
const dy = yE - 0.45;     // desplazamiento respecto a la versión de dos pisos

// ===== Zócalo =====
K.put(group, K.rbox(0.76, 0.05, 0.66, 0.01, 2), mZocalo, [0, 0.025, 0.02]);

// ===== Cuerpo principal (un piso) =====
K.put(group, new THREE.BoxGeometry(W, yE - y0, Dp), mPiedra, [cx, (yE + y0) / 2, 0]);
K.put(group, new THREE.BoxGeometry(W + 0.02, 0.045, Dp + 0.02), mZocalo, [cx, y0 + 0.0225, 0]);
K.put(group, new THREE.BoxGeometry(W + 0.03, 0.025, Dp + 0.03), mMoldura, [cx, yE, 0]);
K.put(group, prisma([[-W / 2, 0], [W / 2, 0], [0, GH]], Dp), mPiedra, [cx, yE, 0]);

// ===== Tejado empinado =====
const a = Math.atan2(GH, W / 2), sl = Math.hypot(W / 2, GH);
const th = 0.025, ov = 0.05, L = sl + ov, Dz = Dp + 0.08;
K.mirror(s => {
  const px = cx + s * (W / 4 + Math.sin(a) * th / 2 + Math.cos(a) * ov / 2);
  const py = yE + GH / 2 + Math.cos(a) * th / 2 - Math.sin(a) * ov / 2;
  K.put(group, new THREE.BoxGeometry(L, th, Dz), mTeja, [px, py, 0], [0, 0, -s * a]);
});
// Cumbrera con crestería de hierro
const yR = yE + GH + th / Math.cos(a) - 0.005;
K.put(group, new THREE.BoxGeometry(0.035, 0.035, Dz), mHierro, [cx, yR, 0]);
const nc = 5 + 2 * K.D;
for (let i = 0; i < nc; i++) {
  const z = -Dz / 2 + 0.04 + (Dz - 0.08) * i / (nc - 1);
  K.put(group, new THREE.ConeGeometry(0.008, 0.045, 4), mHierro, [cx, yR + 0.04, z]);
  K.put(group, new THREE.SphereGeometry(0.008, 6, 4), mHierro, [cx, yR + 0.022, z]);
}
// Pináculos en los extremos del hastial
const pinaculo = K.lathe([[0, 0], [0.016, 0.004], [0.01, 0.025], [0.02, 0.04], [0.008, 0.06], [0, 0.1]], 6 + 2 * K.D);
K.put(group, pinaculo, mHierro, [cx, yR + 0.01, Dz / 2 - 0.01]);
K.put(group, pinaculo, mHierro, [cx, yR + 0.01, -Dz / 2 + 0.01]);

// ===== Buhardilla ojival en el faldón derecho =====
const buh = new THREE.Group();
buh.position.set(cx + 0.21, 0, 0.06);
buh.rotation.y = Math.PI / 2;
group.add(buh);
const yB = 0.62 + dy, yBb = 0.47 + dy, hB = 0.07, wB = 0.12;
K.put(buh, new THREE.BoxGeometry(wB, yB - yBb, 0.16), mPiedra, [0, (yB + yBb) / 2, -0.08]);
K.put(buh, prisma([[-wB / 2, 0], [wB / 2, 0], [0, hB]], 0.16), mPiedra, [0, yB, -0.08]);
K.put(buh, new THREE.BoxGeometry(wB + 0.015, 0.014, 0.17), mMoldura, [0, yB, -0.08]);
const b = Math.atan2(hB, wB / 2), Lb = Math.hypot(wB / 2, hB) + 0.02, tb = 0.014;
K.mirror(s => {
  K.put(buh, new THREE.BoxGeometry(Lb, tb, 0.2), mTeja,
    [s * (wB / 4 + Math.sin(b) * tb / 2), yB + hB / 2 + Math.cos(b) * tb / 2, -0.08], [0, 0, -s * b]);
});
K.put(buh, pinaculo, mHierro, [0, yB + hB + 0.005, 0.01], [0, 0, 0], 0.6);
ventana(buh, 0.05, 0.03, [0, 0.52 + dy, 0], 0, false);

// ===== Chimenea =====
const xC = cx + 0.12, zC = -0.12;
K.put(group, new THREE.BoxGeometry(0.07, 0.31, 0.07), mPiedra, [xC, 0.555, zC]);
K.put(group, new THREE.BoxGeometry(0.09, 0.025, 0.09), mMoldura, [xC, 0.71, zC]);
K.mirror(s => {
  K.put(group, new THREE.CylinderGeometry(0.012, 0.015, 0.05, 6), mZocalo, [xC + s * 0.018, 0.745, zC]);
});

// ===== Humo animado =====
const humo = new THREE.Group();
humo.position.set(xC, 0.765, zC);
group.add(humo);
const nH = 4 + 2 * K.D;
const geoH = K.jitter(new THREE.IcosahedronGeometry(0.03, K.D > 1 ? 1 : 0), 0.005, 7);
const bocanadas = [];
for (let i = 0; i < nH; i++) {
  const p = K.put(humo, geoH, mHumo, [0, 0, 0]);
  p.scale.setScalar(0.001);
  bocanadas.push(p);
}

// ===== Torre octogonal con chapitel =====
const torre = new THREE.Group();
torre.position.set(-0.2, 0, 0.18);
torre.rotation.y = Math.PI / 8;
group.add(torre);
const rT = 0.12, yT = 0.47;
K.put(torre, new THREE.CylinderGeometry(0.13, 0.135, 0.045, 8), mZocalo, [0, y0 + 0.0225, 0]);
K.put(torre, new THREE.CylinderGeometry(rT, rT, yT - y0, 8), mPiedra, [0, (yT + y0) / 2, 0]);
K.put(torre, new THREE.CylinderGeometry(rT + 0.008, rT + 0.008, 0.014, 8), mMoldura, [0, 0.22, 0]);
K.put(torre, new THREE.CylinderGeometry(0.14, 0.125, 0.035, 8), mMoldura, [0, yT + 0.015, 0]);
K.put(torre, new THREE.ConeGeometry(0.15, 0.3, 8), mTejaT, [0, yT + 0.03 + 0.15, 0]);
K.put(torre, K.lathe([[0, 0], [0.02, 0.005], [0.012, 0.02], [0.022, 0.035], [0, 0.07]], 6 + 2 * K.D), mHierro, [0, yT + 0.315, 0]);
const ap = rT * Math.cos(Math.PI / 8);
ventana(group, 0.05, 0.05, [-0.2, 0.27, 0.18 + ap], 0, false);
ventana(group, 0.04, 0.04, [-0.2, 0.10, 0.18 + ap], 0, false);
ventana(group, 0.05, 0.05, [-0.2 - ap, 0.27, 0.18], -Math.PI / 2, false);
ventana(group, 0.04, 0.04, [-0.2 - ap, 0.10, 0.18], -Math.PI / 2, false);

// ===== Puerta principal =====
const puerta = new THREE.Group();
puerta.position.set(cx + 0.02, y0, zF);
group.add(puerta);
const wP = 0.11, hsP = 0.1;
K.put(puerta, prisma(arco(wP, hsP), 0.012), mMadera, [0, 0, 0.006]);
K.put(puerta, marco(wP + 0.04, wP, hsP, 0.01, 0.032), mMoldura, [0, 0, 0.016]);
for (let i = -1; i <= 1; i++) {
  K.put(puerta, new THREE.BoxGeometry(0.003, hsP + 0.06, 0.004), mZocalo, [i * wP / 4, (hsP + 0.06) / 2, 0.013]);
}
[0.04, 0.12].forEach(y => {
  K.put(puerta, new THREE.BoxGeometry(wP * 0.9, 0.008, 0.006), mHierro, [0, y, 0.015]);
});
K.put(puerta, new THREE.TorusGeometry(0.01, 0.0025, 4, 8 + 2 * K.D), mHierro, [0.025, 0.085, 0.018]);
K.put(group, new THREE.BoxGeometry(0.17, 0.02, 0.06), mMoldura, [cx + 0.02, y0 + 0.01, zF + 0.03]);
// Farol a la izquierda de la puerta
const xF = cx - 0.075;
K.put(group, new THREE.BoxGeometry(0.006, 0.006, 0.04), mHierro, [xF, 0.21, zF + 0.02]);
K.put(group, new THREE.BoxGeometry(0.026, 0.036, 0.026), mVidrio, [xF, 0.19, zF + 0.04]);
K.put(group, new THREE.ConeGeometry(0.022, 0.025, 4), mHierro, [xF, 0.22, zF + 0.04], [0, Math.PI / 4, 0]);
K.put(group, new THREE.BoxGeometry(0.03, 0.006, 0.03), mHierro, [xF, 0.17, zF + 0.04]);

// ===== Ventanas del cuerpo (una sola planta) =====
const hsV = 0.08;
ventana(group, 0.07, hsV, [cx + 0.15, 0.10, zF], 0, false);
ventana(group, 0.09, 0.05, [cx, yE + 0.04, zF], 0, true);
[-0.1, 0.1].forEach(z => {
  ventana(group, 0.07, hsV, [cx + W / 2, 0.10, z], Math.PI / 2, false);
});
ventana(group, 0.07, hsV, [cx - 0.1, 0.10, -zF], Math.PI, false);
ventana(group, 0.07, hsV, [cx + 0.1, 0.10, -zF], Math.PI, false);
ventana(group, 0.09, 0.05, [cx, yE + 0.04, -zF], Math.PI, true);
ventana(group, 0.07, hsV, [cx - W / 2, 0.10, -0.12], -Math.PI / 2, false);

// ===== Contrafuertes =====
contrafuerte([cx + W / 2 - 0.025, 0.05, -zF], Math.PI);
contrafuerte([cx - W / 2 + 0.025, 0.05, -zF], Math.PI);
contrafuerte([cx + W / 2, 0.05, 0.0], Math.PI / 2);
contrafuerte([cx + W / 2 - 0.02, 0.05, zF], 0);

// ===== Animación del humo =====
const LOOP = 4;
group.userData.loop = LOOP;
group.userData.dyn = [humo];   // partes que se mueven (no se fusionan)
group.userData.animate = (t) => {
  for (let i = 0; i < nH; i++) {
    const f = ((t / LOOP + i / nH) % 1 + 1) % 1;
    const p = bocanadas[i];
    const ondula = Math.sin(f * Math.PI * 2 + i * 1.7) * 0.012;
    p.position.set(f * 0.07 + ondula, f * 0.26, -f * 0.03 + ondula * 0.5);
    const crece = K.smooth(0, 0.15, f) * (1 - K.smooth(0.7, 1, f));
    p.scale.setScalar(Math.max(0.001, crece * (0.5 + f * 1.4)));
    p.rotation.set(f * Math.PI * 2, f * Math.PI * 2 + i, 0);
  }
};

return group;
