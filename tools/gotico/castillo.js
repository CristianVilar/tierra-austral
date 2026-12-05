const T = K.THREE, D = K.D;
const group = new T.Group();

// ===== Calidad según detalle =====
const S = [8, 12, 16][D - 1];   // segmentos radiales
const NA = D + 1;               // segmentos de cada arco ojival

// ===== Paleta (7 colores) =====
const mPiedra  = K.mat('#6e6a74', { r: .9 });
const mPiedraC = K.mat('#948f99', { r: .85 });
const mTejado  = K.mat('#5e1a1f', { r: .6 });           // tejas rojo oscuro
const mOscuro  = K.mat('#1c1d24', { r: .9 });           // huecos oscuros (separado del tejado)
const mVidrio  = K.mat('#e7a94c', { r: .35 });
if (mVidrio.emissive) { mVidrio.emissive.set('#a85a14'); mVidrio.emissiveIntensity = .7; }
const mRoca    = K.mat('#4e4944', { r: 1 });           // roca cálida de la base
const mMetal   = K.mat('#5a5f66', { m: .7, r: .3 });
const mBandera = K.mat('#c8202c', { r: .8, side: T.DoubleSide }); // color del jugador

// ===== Color de jugador (Tierra Austral) =====
// Todas las banderas comparten mBandera: cambiar su color las cambia a todas.
group.userData.materialJugador = mBandera;
group.userData.materialVidrio = mVidrio;
group.userData.setColorJugador = (c) => { mBandera.color.set(c); mTejado.color.set(c).multiplyScalar(.75); };

// ===== Utilidades =====
// Silueta de arco ojival (equilátero): ancho w, alto total h, base en y=0
function arco(w, h, n) {
  const hs = Math.max(.002, h - .866 * w);
  const p = [[-w / 2, 0], [w / 2, 0]];
  for (let i = 0; i <= n; i++) {
    const a = i / n * Math.PI / 3;
    p.push([-w / 2 + w * Math.cos(a), hs + w * Math.sin(a)]);
  }
  for (let i = 1; i <= n; i++) {
    const a = 2 * Math.PI / 3 + i / n * Math.PI / 3;
    p.push([w / 2 + w * Math.cos(a), hs + w * Math.sin(a)]);
  }
  return p;
}

// Ventana ojival con marco de piedra, vidrio cálido y parteluz
function ventana(par, w, h, x, y, z, ry) {
  const v = new T.Group();
  v.position.set(x, y, z);
  v.rotation.y = ry;
  par.add(v);
  K.put(v, K.extrude(arco(w + .012, h + .01, NA), .005, 0), mPiedraC, [0, -.004, 0]);
  K.put(v, K.extrude(arco(w, h, NA), .005, 0), mVidrio, [0, 0, .003]);
  if (w > .026) K.put(v, new T.BoxGeometry(.003, h * .75, .004), mPiedraC, [0, h * .375, .008]);
  return v;
}

// ===== Estandartes animables =====
// Cada bandera es una cadena de tiras articuladas: cada tira cuelga de la
// bisagra de la anterior, así el giro escalonado produce una onda de viento.
const banderas = [];
const NT = 3;                                   // tiras por bandera
const ondaZ = u => Math.sin(u * 6) * .006 * u;   // ondulado de reposo

function bandera(par, x, y, z, sx, ancho) {
  const w = ancho || .07, h = w * .5;
  K.put(par, new T.CylinderGeometry(.002, .002, .06, 4), mMetal, [x, y + .025, z]);

  // Raíz en el mástil, orientada hacia el lado en que ondea
  const raiz = new T.Group();
  raiz.position.set(x, y + .036, z);
  raiz.rotation.y = sx > 0 ? 0 : Math.PI;
  par.add(raiz);

  const bisagras = [];
  let padre = raiz;
  const wt = w / NT;
  for (let i = 0; i < NT; i++) {
    const u0 = i / NT;
    const b = new T.Group();
    // La primera bisagra queda junto al mástil; las demás en el borde de la tira previa
    if (i === 0) b.position.set(w * .01, 0, 0);
    else b.position.set(wt, 0, ondaZ(u0) - ondaZ((i - 1) / NT));
    padre.add(b);

    const g = new T.PlaneGeometry(wt, h, 2, 2);
    g.translate(wt / 2, 0, 0);
    const gs = K.sculpt(g, v => {
      const u = u0 + v.x / w;
      v.y *= 1 - u * .6;
      v.z += ondaZ(u) - ondaZ(u0);
    }) || g;
    K.put(b, gs, mBandera, [0, 0, 0]);

    bisagras.push(b);
    padre = b;
  }
  banderas.push({ raiz, bisagras, fase: banderas.length * 1.7 });
}

const gAspillera = new T.BoxGeometry(.008, .045, .004);
const gAlmena = new T.BoxGeometry(.022, .03, .016);
const gMensula = new T.BoxGeometry(.009, .018, .016);

// ===== Torre redonda con almenas y aguja cónica =====
function torre(x, z, r, h, hc, y0, voladiza) {
  const t = new T.Group();
  t.position.set(x, 0, z);
  group.add(t);

  // Cuerpo torneado (con ménsula si es voladiza)
  const p = voladiza
    ? [[0, y0 - .07], [r * .2, y0 - .07], [r * .6, y0 - .045], [r * 1.08, y0]]
    : [[0, y0], [r * 1.16, y0], [r * 1.08, y0 + .025]];
  p.push([r, y0 + .05], [r, h - .035], [r * 1.22, h], [r * 1.22, h + .03], [0, h + .03]);
  K.put(t, K.lathe(p, S), mPiedra, [0, 0, 0]);

  // Moldura intermedia
  K.put(t, new T.TorusGeometry(r * 1.01, .004, 4, S), mPiedraC, [0, (y0 + h) / 2 + .02, 0], [Math.PI / 2, 0, 0]);

  // Almenas en corona
  const n = Math.max(6, Math.round(r * 110));
  const gm = new T.BoxGeometry(r * .4, .028, .014);
  for (let i = 0; i < n; i++) {
    const a = (i + .5) / n * Math.PI * 2;
    K.put(t, gm, mPiedra, [Math.sin(a) * r * 1.14, h + .044, Math.cos(a) * r * 1.14], [0, a, 0]);
  }

  // Aguja de tejas con base acampanada
  const yb = h + .025, m = 3 + D * 2;
  const q = [[0, yb], [r * 1.05, yb], [r * 1.02, yb + .01]];
  for (let i = 1; i <= m; i++) {
    const u = i / m;
    q.push([i === m ? 0 : r * Math.pow(1 - u, 1.5), yb + .01 + (hc - .01) * u]);
  }
  K.put(t, K.lathe(q, S), mTejado, [0, 0, 0]);

  // Remate metálico
  const top = yb + hc;
  K.put(t, new T.CylinderGeometry(.0018, .0018, .04, 4), mMetal, [0, top + .012, 0]);
  K.put(t, new T.SphereGeometry(.005, 6, 4), mMetal, [0, top + .002, 0]);
  return t;
}

// ===== Base rocosa y patio =====
K.put(group, K.jitter(K.rbox(.98, .06, .88, .02, 2), .006, 3), mRoca, [0, .03, 0]);
K.put(group, new T.BoxGeometry(.7, .012, .56), mPiedraC, [0, .065, 0]);
K.put(group, new T.BoxGeometry(.09, .012, .07), mPiedraC, [0, .064, .42]); // camino a la puerta

const rng = K.rng(11);
const nR = [10, 16, 24][D - 1];
for (let i = 0; i < nR; i++) {
  const u = rng();
  let x, z;
  if (u < .25)      { x = -.49 + rng() * .98; z = .44; }
  else if (u < .5)  { x = -.49 + rng() * .98; z = -.44; }
  else if (u < .75) { x = .49;  z = -.44 + rng() * .88; }
  else              { x = -.49; z = -.44 + rng() * .88; }
  if (z > .4 && Math.abs(x) < .09) continue;
  const rr = .022 + rng() * .025;
  K.put(group, K.jitter(new T.DodecahedronGeometry(rr, 0), rr * .3, i + 1), mRoca,
    [x, rr * .9, z], [rng() * 3, rng() * 3, 0]);
}

// ===== Murallas almenadas con talud, ménsulas y contrafuertes =====
function muro(x, z, len, ry, hueco, refuerzo) {
  const w = new T.Group();
  w.position.set(x, 0, z);
  w.rotation.y = ry;
  group.add(w);

  // Lienzo y talud inclinado en la base
  K.put(w, new T.BoxGeometry(len, .22, .05), mPiedra, [0, .17, 0]);
  const gt0 = new T.BoxGeometry(len, .07, .08);
  const gt = K.sculpt(gt0, v => { if (v.y > 0) v.z *= .62; }) || gt0;
  K.put(w, gt, mPiedra, [0, .095, 0]);
  K.put(w, new T.BoxGeometry(len, .008, .056), mPiedraC, [0, .134, 0]); // imposta

  // Adarve volado sobre ménsulas
  K.put(w, new T.BoxGeometry(len, .016, .072), mPiedraC, [0, .272, .006]);
  const lim = len / 2 - .085;
  const n = Math.floor(lim * 2 / .042);
  for (let i = 0; i <= n; i++) {
    const px = -lim + i * (2 * lim / n);
    if (Math.abs(px) < hueco) continue;
    K.put(w, gAlmena, mPiedra, [px, .295, .03]);
    K.put(w, gMensula, mPiedraC, [px, .256, .033]);
  }

  // Aspilleras simétricas
  const ns = Math.floor(lim / .11);
  for (let k = -ns; k <= ns; k++) {
    const px = k * .11;
    if (Math.abs(px) < hueco) continue;
    K.put(w, gAspillera, mOscuro, [px, .19, .026]);
  }

  // Contrafuertes en talud
  if (refuerzo) {
    for (const s of [-1, 1]) {
      const gb0 = new T.BoxGeometry(.026, .15, .03);
      const gb = K.sculpt(gb0, v => { if (v.y > 0 && v.z > 0) v.z = -.008; }) || gb0;
      K.put(w, gb, mPiedra, [s * .165, .135, .04]);
    }
  }
}
muro(0, .3, .74, 0, .15, false);
muro(0, -.3, .74, Math.PI, 0, true);
muro(.37, 0, .6, Math.PI / 2, 0, true);
muro(-.37, 0, .6, -Math.PI / 2, 0, true);

// ===== Torres de esquina =====
for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
  const r = .08;
  const t = torre(sx * .37, sz * .3, r, .46, .26, .06, false);
  const out = Math.atan2(sx, sz);
  for (const da of [-.55, .55]) {
    const a = out + da;
    ventana(t, .026, .09, Math.sin(a) * (r - .001), .32, Math.cos(a) * (r - .001), a);
  }
  // Ventana baja hacia afuera y aspillera
  ventana(t, .02, .055, Math.sin(out) * (r - .001), .19, Math.cos(out) * (r - .001), out);
  K.put(t, gAspillera, mOscuro, [Math.sin(out) * r, .12, Math.cos(out) * r], [0, out, 0]);

  // Estandartes en las cuatro torres de esquina
  bandera(t, 0, .46 + .025 + .26, 0, sx, .07);
}

// ===== Cubos intermedios en laterales =====
for (const sx of [-1, 1]) {
  const r = .05;
  const t = torre(sx * .37, 0, r, .36, .15, .06, false);
  const a = sx * Math.PI / 2;
  ventana(t, .02, .065, Math.sin(a) * (r - .001), .24, 0, a);
  K.put(t, gAspillera, mOscuro, [Math.sin(a) * r, .14, 0], [0, a, 0]);
}

// ===== Cubo trasero con poterna =====
{
  const r = .055;
  const t = torre(0, -.3, r, .38, .16, .06, false);
  ventana(t, .022, .075, 0, .25, -(r - .001), Math.PI);
  K.put(group, K.extrude(arco(.044, .075, NA), .012, 0), mPiedraC, [0, .06, -.348], [0, Math.PI, 0]);
  K.put(group, K.extrude(arco(.032, .066, NA), .0125, 0), mOscuro, [0, .06, -.3485], [0, Math.PI, 0]);
}

// ===== Puerta principal (barbacana) =====
K.put(group, new T.BoxGeometry(.2, .3, .1), mPiedra, [0, .21, .34]);
for (const sx of [-1, 1]) {
  const r = .055;
  const t = torre(sx * .11, .35, r, .38, .17, .06, false);
  ventana(t, .022, .08, 0, .22, r - .001, 0);
  const a = sx * Math.PI / 2;
  K.put(t, gAspillera, mOscuro, [Math.sin(a) * r, .14, Math.cos(a) * r], [0, a, 0]);
}

// Arco de entrada con dovelas
K.put(group, K.extrude(arco(.11, .165, NA), .004, 0), mPiedraC, [0, .06, .389]);
K.put(group, K.extrude(arco(.09, .15, NA), .004, 0), mOscuro, [0, .06, .391]);

// Rastrillo de hierro
const wA = .09, hsA = .15 - .866 * wA;
for (let i = -2; i <= 2; i++) {
  const x = i * .015;
  const hb = hsA + Math.sqrt(Math.max(0, wA * wA - Math.pow(Math.abs(x) + wA / 2, 2))) - .006;
  K.put(group, new T.CylinderGeometry(.0025, .0025, hb, 4), mMetal, [x, .06 + hb / 2, .397]);
}
for (const hy of [.035, .07, .105]) {
  K.put(group, new T.BoxGeometry(.075, .004, .004), mMetal, [0, .06 + hy, .398]);
}

// Ventana sobre la puerta, matacanes y almenas
ventana(group, .03, .07, 0, .245, .391, 0);
K.put(group, new T.BoxGeometry(.22, .03, .02), mPiedra, [0, .35, .395]);
for (let i = 0; i < 7; i++) {
  K.put(group, new T.BoxGeometry(.01, .02, .015), mPiedraC, [-.09 + i * .03, .328, .392]);
}
for (let i = 0; i < 5; i++) {
  K.put(group, gAlmena, mPiedra, [-.08 + i * .04, .38, .395]);
}

// ===== Torre del homenaje =====
const kz = -.06;
K.put(group, new T.BoxGeometry(.34, .5, .28), mPiedra, [0, .31, kz]);
K.put(group, new T.BoxGeometry(.35, .012, .29), mPiedraC, [0, .29, kz]);
K.put(group, new T.BoxGeometry(.35, .014, .29), mPiedraC, [0, .553, kz]);

// Almenas del parapeto
for (let i = 0; i < 7; i++) {
  const x = -.12 + i * .04;
  K.put(group, gAlmena, mPiedra, [x, .575, kz + .135]);
  K.put(group, gAlmena, mPiedra, [x, .575, kz - .135]);
}
for (let i = 0; i < 6; i++) {
  const z = kz - .1 + i * .04;
  K.put(group, gAlmena, mPiedra, [.165, .575, z], [0, Math.PI / 2, 0]);
  K.put(group, gAlmena, mPiedra, [-.165, .575, z], [0, Math.PI / 2, 0]);
}

// Tejado piramidal (rojo oscuro, esbelto)
const gTe = new T.ConeGeometry(1, 1, 4, 1);
gTe.rotateY(Math.PI / 4);
gTe.scale(.155 / .7071, .26, .125 / .7071);
K.put(group, gTe, mTejado, [0, .69, kz]);

// Buhardillas en el tejado (frente y espalda)
for (const sz of [1, -1]) {
  const d = new T.Group();
  d.position.set(0, .585, kz + sz * .1);
  d.rotation.y = sz > 0 ? 0 : Math.PI;
  group.add(d);
  K.put(d, new T.BoxGeometry(.044, .05, .05), mPiedra, [0, .025, 0]);
  const gp = new T.CylinderGeometry(.034, .034, .056, 3);
  gp.rotateX(-Math.PI / 2);
  K.put(d, gp, mTejado, [0, .067, 0]);
  ventana(d, .016, .034, 0, .006, .0255, 0);
  K.put(d, new T.CylinderGeometry(.0015, .0015, .025, 4), mMetal, [0, .095, .02]);
}

// Linterna con vidrio y aguja central
K.put(group, new T.CylinderGeometry(.036, .042, .08, 8), mPiedra, [0, .795, kz]);
for (let i = 0; i < 4; i++) {
  const a = i * Math.PI / 2;
  K.put(group, new T.BoxGeometry(.012, .03, .006), mVidrio,
    [Math.sin(a) * .038, .8, kz + Math.cos(a) * .038], [0, a, 0]);
}
K.put(group, new T.CylinderGeometry(.046, .046, .008, 8), mPiedraC, [0, .838, kz]);
const qa = [[0, .842], [.04, .842]];
const ma = 3 + D * 2;
for (let i = 1; i <= ma; i++) {
  const u = i / ma;
  qa.push([i === ma ? 0 : .036 * Math.pow(1 - u, 1.4), .842 + .17 * u]);
}
K.put(group, K.lathe(qa, 8), mTejado, [0, 0, kz]);
K.put(group, new T.CylinderGeometry(.002, .002, .03, 4), mMetal, [0, 1.022, kz]);
K.put(group, new T.BoxGeometry(.014, .003, .003), mMetal, [0, 1.027, kz]);

// Torrecillas voladizas en las esquinas del homenaje
for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
  torre(sx * .17, kz + sz * .14, .04, .62, .15, .37, true);
}

// Rosetón frontal
const rosa = new T.Group();
rosa.position.set(0, .43, kz + .14);
group.add(rosa);
K.put(rosa, new T.CylinderGeometry(.064, .064, .01, S * 2), mPiedraC, [0, 0, 0], [Math.PI / 2, 0, 0]);
K.put(rosa, new T.CircleGeometry(.053, S * 2), mVidrio, [0, 0, .0055]);
K.put(rosa, new T.TorusGeometry(.053, .0045, 4, S * 2), mPiedraC, [0, 0, .006]);
K.put(rosa, new T.TorusGeometry(.02, .004, 4, S), mPiedraC, [0, 0, .007]);
K.put(rosa, new T.SphereGeometry(.008, 8, 6), mPiedraC, [0, 0, .007]);
const nRadios = D > 1 ? 12 : 8;
for (let i = 0; i < nRadios; i++) {
  const a = i / nRadios * Math.PI * 2;
  K.put(rosa, new T.BoxGeometry(.003, .033, .004), mPiedraC,
    [Math.sin(a) * .036, Math.cos(a) * .036, .007], [0, 0, -a]);
  const b = a + Math.PI / nRadios;
  K.put(rosa, new T.TorusGeometry(.008, .0022, 3, 8), mPiedraC,
    [Math.sin(b) * .04, Math.cos(b) * .04, .007]);
}
K.put(rosa, new T.TorusGeometry(.07, .005, 4, S, Math.PI), mPiedraC, [0, 0, .005]); // guardapolvo

// Ventanales y portal del frente
for (const sx of [-1, 1]) ventana(group, .028, .13, sx * .105, .31, kz + .141, 0);
K.put(group, K.extrude(arco(.074, .135, NA), .004, 0), mPiedraC, [0, .06, kz + .14]);
K.put(group, K.extrude(arco(.06, .12, NA), .004, 0), mOscuro, [0, .06, kz + .142]);

// Contrafuertes laterales con pináculos y ventanales
K.mirror(s => {
  const x = s * .17;
  K.put(group, new T.BoxGeometry(.06, .26, .04), mPiedra, [x + s * .02, .19, kz]);
  K.put(group, new T.BoxGeometry(.035, .16, .034), mPiedraC, [x + s * .012, .40, kz]);
  K.put(group, new T.ConeGeometry(.018, .07, 4), mTejado, [x + s * .012, .515, kz]);
  for (const dz of [.07, -.07]) {
    ventana(group, .03, .11, x + s * .001, .34, kz + dz, s * Math.PI / 2);
  }
});

// Ventanales traseros
for (const sx of [-1, 1]) ventana(group, .03, .12, sx * .08, .33, kz - .141, Math.PI);

// ===== Animación: banderas al viento =====
// Ciclo de 4 s: ráfaga lenta (0,5 Hz) + aleteo (1 Hz), ambos múltiplos de 2π/4.
const LOOP = 4;
const w1 = 2 * Math.PI / LOOP * 2;   // ráfaga
const w2 = 2 * Math.PI / LOOP * 4;   // aleteo
group.userData.loop = LOOP;
group.userData.dyn = banderas.map(b => b.raiz);   // partes que se mueven (no se fusionan)
group.userData.animate = (t) => {
  for (const b of banderas) {
    const f = b.fase;
    b.bisagras[0].rotation.y = .12 * Math.sin(w1 * t + f);
    for (let i = 1; i < b.bisagras.length; i++) {
      b.bisagras[i].rotation.y =
        (.2 + .1 * i) * Math.sin(w2 * t + f - i * 1.1) +
        .06 * Math.sin(w1 * t + f - i * .6);
    }
  }
};

return group;
