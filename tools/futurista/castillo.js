// Ciudadela Neón (Taller 3D, id umx82k7yw) + color de jugador en cúpulas de torres, cabeza del núcleo y marquesina
const T = K.THREE;
const group = new T.Group();
const D = K.D;
const seg = [8, 12, 16][D - 1];
const tSeg = D === 1 ? 6 : 8; // lados de las torres de esquina

// ----- Paleta (más contraste: blanco, pizarra, oscuro, metal, vidrio, cian, naranja) -----
const mBlanco = K.mat(0xe8ecf1, { r: .35 });
const mPanel  = K.mat(0x4a5668, { r: .45 });
const mOscuro = K.mat(0x1e232b, { r: .6 });
const mMetal  = K.mat(0xa7b3c2, { m: .7, r: .3 });
const mVidrio = K.mat(0x16324a, { m: .6, r: .15 });
const mTecho  = K.mat(0xa7b3c2, { m: .35, r: .35 });   // techos: color del jugador
const glow = (c, i, op) => new T.MeshStandardMaterial({
  color: c, emissive: c, emissiveIntensity: i, flatShading: true,
  transparent: op !== undefined, opacity: op === undefined ? 1 : op
});
const mCian    = glow(0x3ef2ff, 2.0);
const mPuerta  = glow(0x3ef2ff, 1.6, 0.75);
const mNaranja = glow(0xff8a3d, 1.6);

// Color de jugador (Tierra Austral)
group.userData.setColorJugador = (c) => { mTecho.color.set(c); };

// ----- Plataforma base octogonal escalonada -----
K.put(group, K.lathe([[0, 0], [0.5, 0], [0.5, 0.012], [0.49, 0.03], [0.47, 0.06], [0, 0.06]], 8), mOscuro, [0, 0, 0]);
K.put(group, K.lathe([[0, 0.058], [0.45, 0.058], [0.44, 0.075], [0.42, 0.085], [0, 0.085]], 8), mBlanco, [0, 0, 0]);
// Franja luminosa del borde
K.put(group, new T.CylinderGeometry(0.497, 0.502, 0.01, 8, 1, true),
  new T.MeshStandardMaterial({ color: 0x3ef2ff, emissive: 0x3ef2ff, emissiveIntensity: 2, side: T.DoubleSide }),
  [0, 0.02, 0]);
const B = 0.085; // nivel del suelo del patio

// ----- Torres de las esquinas (cuerpo blanco + cúpula del color del jugador) -----
const esquinas = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const geoTorre = K.lathe([[0, 0], [0.09, 0], [0.09, 0.03], [0.072, 0.06], [0.064, 0.36], [0.092, 0.39],
  [0.092, 0.44], [0, 0.44]], tSeg);
const geoCupula = K.lathe([[0, 0.44], [0.092, 0.44], [0.07, 0.47], [0.03, 0.5], [0, 0.505]], tSeg);
esquinas.forEach(([sx, sz]) => {
  const torre = new T.Group();
  torre.position.set(sx * 0.28, B, sz * 0.28);
  K.put(torre, geoTorre, mBlanco, [0, 0, 0]);
  K.put(torre, geoCupula, mTecho, [0, 0, 0]);
  // Faldón metálico de la base
  K.put(torre, new T.CylinderGeometry(0.076, 0.092, 0.025, tSeg), mPanel, [0, 0.045, 0]);
  // Anillo de energía del fuste
  K.put(torre, new T.CylinderGeometry(0.07, 0.07, 0.012, tSeg), mCian, [0, 0.25, 0]);
  // Mirador de vidrio y anillo luminoso
  K.put(torre, new T.CylinderGeometry(0.094, 0.094, 0.03, tSeg), mVidrio, [0, 0.418, 0]);
  K.put(torre, new T.CylinderGeometry(0.095, 0.095, 0.01, tSeg), mCian, [0, 0.393, 0]);
  // Ventana vertical hacia afuera
  const a = Math.atan2(sx, sz);
  K.put(torre, new T.BoxGeometry(0.018, 0.14, 0.012), mCian, [Math.sin(a) * 0.066, 0.19, Math.cos(a) * 0.066], [0, a, 0]);
  // Antena con baliza
  K.put(torre, new T.CylinderGeometry(0.004, 0.008, 0.09, 6), mMetal, [0, 0.545, 0]);
  K.put(torre, new T.SphereGeometry(0.011, seg, seg / 2), mNaranja, [0, 0.595, 0]);
  group.add(torre);
});

// ----- Murallas con cara exterior inclinada -----
const geoMuro = K.sculpt(K.rbox(0.46, 0.22, 0.08, 0.012, 2), (v) => {
  const t = K.clamp((v.y + 0.11) / 0.22);
  if (v.z > 0) v.z *= K.lerp(1, 0.4, t);
});
const nBloques = [3, 4, 5][D - 1] * 2 - 1; // número impar: uno queda centrado
const geoAlmena = K.rbox(0.04, 0.035, 0.022, 0.006, 1);
[0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ry, i) => {
  const muro = new T.Group();
  muro.position.set(Math.sin(ry) * 0.28, B, Math.cos(ry) * 0.28);
  muro.rotation.y = ry;
  K.put(muro, geoMuro, mPanel, [0, 0.11, 0]);
  K.put(muro, K.rbox(0.46, 0.018, 0.064, 0.006, 1), mBlanco, [0, 0.228, -0.006]);
  for (let k = 0; k < nBloques; k++) {
    const x = K.lerp(-0.18, 0.18, k / (nBloques - 1));
    if (i === 2 && Math.abs(x) < 0.05) continue; // hueco para la antena parabólica
    K.put(muro, geoAlmena, mBlanco, [x, 0.25, 0.012]);
  }
  K.put(muro, new T.BoxGeometry(0.42, 0.008, 0.01), mCian, [0, 0.13, 0.026]);
  K.mirror((s) => {
    K.put(muro, K.rbox(0.026, 0.2, 0.02, 0.005, 1), mBlanco, [s * 0.15, 0.1, 0.03], [-0.11, 0, 0]);
  });

  if (i === 0) {
    // ----- Portal principal -----
    K.put(muro, K.frame(0.17, 0.17, 0.11, 0.12, 0.06), mOscuro, [0, 0.085, 0.04]);
    K.put(muro, new T.BoxGeometry(0.11, 0.12, 0.01), mPuerta, [0, 0.07, 0.035]);
    // Marquesina sobre el portal (color del jugador)
    K.put(muro, K.rbox(0.21, 0.025, 0.08, 0.008, 2), mTecho, [0, 0.18, 0.05]);
    K.put(muro, new T.BoxGeometry(0.17, 0.006, 0.01), mCian, [0, 0.166, 0.085]);
    K.mirror((s) => {
      K.put(muro, new T.CylinderGeometry(0.016, 0.02, 0.2, 6), mOscuro, [s * 0.105, 0.1, 0.06]);
      K.put(muro, new T.CylinderGeometry(0.017, 0.017, 0.012, 6), mCian, [s * 0.105, 0.205, 0.06]);
    });
  } else if (i === 2) {
    // ----- Antena parabólica en la muralla trasera -----
    K.put(muro, new T.CylinderGeometry(0.012, 0.018, 0.05, 6), mMetal, [0, 0.26, 0]);
    const plato = new T.Group();
    plato.position.set(0, 0.285, 0);
    plato.rotation.x = 0.9;
    K.put(plato, K.lathe([[0, 0], [0.03, 0.005], [0.06, 0.02], [0.075, 0.035], [0.07, 0.038],
      [0.055, 0.026], [0.028, 0.012], [0, 0.008]], seg), mBlanco, [0, 0, 0]);
    K.put(plato, new T.CylinderGeometry(0.003, 0.004, 0.05, 6), mMetal, [0, 0.03, 0]);
    K.put(plato, new T.SphereGeometry(0.008, seg, seg / 2), mNaranja, [0, 0.056, 0]);
    muro.add(plato);
  } else {
    // ----- Troneras de vidrio en los laterales -----
    [-0.075, 0, 0.075].forEach((x) => {
      K.put(muro, new T.BoxGeometry(0.03, 0.09, 0.014), mVidrio, [x, 0.1, 0.03], [-0.11, 0, 0]);
      K.put(muro, new T.BoxGeometry(0.03, 0.006, 0.016), mCian, [x, 0.148, 0.026], [-0.11, 0, 0]);
    });
  }
  group.add(muro);
});

// ----- Rampa de acceso frontal -----
K.put(group, new T.BoxGeometry(0.13, 0.01, 0.13), mOscuro, [0, B + 0.004, 0.385]);
K.mirror((s) => {
  K.put(group, new T.BoxGeometry(0.006, 0.012, 0.13), mCian, [s * 0.06, B + 0.005, 0.385]);
});

// ----- Pilones emisores exteriores -----
[0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ry) => {
  [-0.13, 0.13].forEach((off) => {
    const x = Math.sin(ry) * 0.385 + Math.cos(ry) * off;
    const z = Math.cos(ry) * 0.385 - Math.sin(ry) * off;
    K.put(group, new T.CylinderGeometry(0.013, 0.02, 0.06, 6), mOscuro, [x, B + 0.03, z]);
    K.put(group, new T.SphereGeometry(0.012, seg, seg / 2), mCian, [x, B + 0.065, z]);
  });
});

// ----- Torre central (núcleo de mando) -----
const nucleo = new T.Group();
nucleo.position.set(0, B, 0);
K.put(nucleo, K.lathe([[0, 0], [0.18, 0], [0.18, 0.03], [0.14, 0.07], [0, 0.07]], 6), mOscuro, [0, 0, 0]);
K.put(nucleo, K.lathe([[0, 0.06], [0.13, 0.06], [0.12, 0.1], [0.095, 0.55], [0, 0.55]], 6), mBlanco, [0, 0, 0]);
for (let i = 0; i < 6; i++) {
  const a = (i + 0.5) * Math.PI / 3;
  K.put(nucleo, new T.BoxGeometry(0.014, 0.3, 0.018), mCian, [Math.sin(a) * 0.092, 0.33, Math.cos(a) * 0.092], [0, a, 0]);
}
K.put(nucleo, new T.TorusGeometry(0.17, 0.01, 6, seg * 2), mCian, [0, 0.43, 0], [Math.PI / 2, 0, 0]);
for (let i = 0; i < 4; i++) {
  const a = i * Math.PI / 2;
  K.put(nucleo, new T.BoxGeometry(0.012, 0.012, 0.09), mMetal, [Math.sin(a) * 0.135, 0.43, Math.cos(a) * 0.135], [0, a, 0]);
}
// Cabeza de mando (color del jugador) con banda de vidrio
K.put(nucleo, K.lathe([[0, 0.54], [0.1, 0.54], [0.16, 0.59], [0.16, 0.66], [0.1, 0.72], [0, 0.73]], 6), mTecho, [0, 0, 0]);
K.put(nucleo, new T.CylinderGeometry(0.162, 0.162, 0.035, 6), mVidrio, [0, 0.628, 0]);
K.put(nucleo, new T.CylinderGeometry(0.163, 0.163, 0.01, 6), mCian, [0, 0.598, 0]);
K.put(nucleo, new T.CylinderGeometry(0.035, 0.035, 0.01, 6), mCian, [0, 0.73, 0]);
K.put(nucleo, new T.CylinderGeometry(0.004, 0.03, 0.18, 6), mMetal, [0, 0.82, 0]);
K.put(nucleo, new T.SphereGeometry(0.012, seg, seg / 2), mNaranja, [0, 0.91, 0]);
group.add(nucleo);

// ----- Puentes tubulares núcleo-torres -----
esquinas.forEach(([sx, sz]) => {
  const puente = new T.Group();
  puente.position.set(0, B + 0.3, 0);
  puente.rotation.y = Math.atan2(sx, sz);
  K.put(puente, new T.CylinderGeometry(0.016, 0.016, 0.25, seg), mPanel, [0, 0, 0.215], [Math.PI / 2, 0, 0]);
  K.put(puente, new T.BoxGeometry(0.008, 0.006, 0.23), mCian, [0, -0.016, 0.215]);
  K.put(puente, new T.CylinderGeometry(0.024, 0.024, 0.02, seg), mMetal, [0, 0, 0.33], [Math.PI / 2, 0, 0]);
  group.add(puente);
});

return group;
