// Hábitat Austral Nexo (Taller 3D, id umx83sy6g) + color de jugador en cúpula, collar y acentos
const T = K.THREE;
const group = new T.Group();
const D = K.D;
const S = [0, 12, 20, 32][D]; // segmentos según detalle
const HEX = Math.PI / 6;      // giro para que el hexágono muestre un lado plano al frente

// ===== Paleta =====
const blanco  = K.mat(0xe9edf1, { r: .35, m: .1 });
const grafito = K.mat(0x2a3038, { r: .5, m: .3 });
const metal   = K.mat(0x9aa5ae, { m: .7, r: .3 });
const naranja = K.mat(0xff7a2f, { r: .4 });                 // acentos: color del jugador
const techo   = K.mat(0xff7a2f, { r: .35, m: .15 });        // collar de la cúpula: color del jugador
const piedra  = K.mat(0x6d675e, { r: .9 });
const tinte   = K.mat(0x1e3a4a, { r: .1, m: .5 });          // vidrio oscuro envolvente
const vidrio  = K.mat(0x7fd8ff, { r: .1, m: .2, opacity: .5 });
vidrio.transparent = true;
const vidrioDomo = K.mat(0x7fd8ff, { r: .1, m: .2, opacity: .6 }); // cúpula teñida con el color del jugador
vidrioDomo.transparent = true;

// Color de jugador (Tierra Austral)
group.userData.setColorJugador = (c) => {
  const col = new T.Color(c);
  naranja.color.copy(col);
  techo.color.copy(col);
  vidrioDomo.color.copy(col).lerp(new T.Color(0xffffff), .3);
};

// Materiales luminosos (emisivos si el material lo permite)
function brillo(c, i) {
  const m = K.mat(c, { r: .3 });
  if (m.emissive) { m.emissive.set(c); m.emissiveIntensity = i; }
  return m;
}
const luz       = brillo(0x3fe0ff, .9);
const luzAnillo = brillo(0x3fe0ff, 1);
const luzPunta  = brillo(0xff4a3a, 1);

// Textura de celdas solares
const cv = document.createElement('canvas');
cv.width = cv.height = 64;
const cx = cv.getContext('2d');
cx.fillStyle = '#1b2a4a'; cx.fillRect(0, 0, 64, 64);
cx.strokeStyle = '#5b7fb8'; cx.lineWidth = 1;
for (let i = 0; i <= 64; i += 8) {
  cx.beginPath(); cx.moveTo(i, 0); cx.lineTo(i, 64); cx.stroke();
  cx.beginPath(); cx.moveTo(0, i); cx.lineTo(64, i); cx.stroke();
}
const texSol = new T.CanvasTexture(cv);
texSol.colorSpace = T.SRGBColorSpace;
const solar = K.mat(0xffffff, { r: .3, m: .4 });
solar.map = texSol; solar.needsUpdate = true;

// Afinado del módulo: se estrecha hacia el techo (silueta aerodinámica)
const Y0 = 0.205, ALTO = 0.2;
const afinar = (geo, cy) => K.sculpt(geo, v => {
  const f = 1 - 0.1 * K.clamp((v.y + cy - Y0) / ALTO);
  v.x *= f; v.z *= f;
});

// ===== Base de piedra hexagonal =====
K.put(group, K.jitter(new T.CylinderGeometry(0.52, 0.54, 0.04, 6), 0.006, 3), piedra, [0, 0.02, 0], [0, HEX, 0]);

// ===== Pilotes en los vértices del hexágono + núcleo central =====
for (let i = 0; i < 6; i++) {
  const a = HEX + i * Math.PI / 3;
  const x = Math.sin(a) * 0.3, z = Math.cos(a) * 0.3;
  K.put(group, new T.CylinderGeometry(0.02, 0.032, 0.125, Math.max(6, S / 2)), metal, [x, 0.1, z]);
  K.put(group, new T.CylinderGeometry(0.038, 0.042, 0.012, 8), grafito, [x, 0.046, z]);
}
K.put(group, K.lathe([[0.09, 0], [0.09, 0.02], [0.06, 0.04], [0.055, 0.1], [0.08, 0.125], [0.001, 0.125]], S), grafito, [0, 0.038, 0]);
K.put(group, new T.TorusGeometry(0.058, 0.006, 5, S), luz, [0, 0.1, 0], [Math.PI / 2, 0, 0]);

// ===== Plataforma hexagonal con anillo de luz =====
K.put(group, new T.CylinderGeometry(0.46, 0.44, 0.04, 6), grafito, [0, 0.18, 0], [0, HEX, 0]);
K.put(group, new T.CylinderGeometry(0.466, 0.466, 0.008, 6), luz, [0, 0.172, 0], [0, HEX, 0]);

// ===== Módulo habitable (cápsula afinada) =====
K.put(group, afinar(K.rbox(0.56, ALTO, 0.4, 0.09, D + 1), 0.305), blanco, [0, 0.305, 0]);
K.put(group, K.rbox(0.54, 0.016, 0.39, 0.09, 2), naranja, [0, 0.208, 0]);           // zócalo de acento
K.put(group, afinar(K.rbox(0.572, 0.07, 0.412, 0.095, D + 1), 0.32), tinte, [0, 0.32, 0]);
K.put(group, afinar(K.rbox(0.576, 0.006, 0.416, 0.095, 2), 0.357), luz, [0, 0.357, 0]); // línea de luz superior
K.put(group, K.rbox(0.3, 0.052, 0.01, 0.01, 2), vidrio, [-0.08, 0.32, 0.2]);

// Puerta presurizada
const px = 0.12;
K.put(group, K.rbox(0.11, 0.165, 0.08, 0.012, 2), grafito, [px, 0.29, 0.17]);
K.put(group, new T.CylinderGeometry(0.022, 0.022, 0.01, S), vidrio, [px, 0.33, 0.212], [Math.PI / 2, 0, 0]);
K.mirror(s => K.put(group, new T.BoxGeometry(0.006, 0.16, 0.006), luz, [px + s * 0.06, 0.29, 0.212]));

// ===== Cúpula de observación (hemisferio con nervios) =====
const domo = new T.Group();
domo.position.set(-0.04, 0, 0);
group.add(domo);
K.put(domo, new T.CylinderGeometry(0.16, 0.175, 0.05, S), techo, [0, 0.4, 0]);   // collar encastrado
K.put(domo, new T.TorusGeometry(0.162, 0.008, 6, S), luzAnillo, [0, 0.425, 0], [Math.PI / 2, 0, 0]);
const perfil = [[0.155, 0], [0.155, 0.012]];
const nA = D * 3 + 3;
for (let i = 1; i <= nA; i++) {
  const a = (i / nA) * Math.PI / 2;
  perfil.push([Math.max(0.001, 0.155 * Math.cos(a)), 0.012 + 0.155 * Math.sin(a)]);
}
K.put(domo, K.lathe(perfil, S), vidrioDomo, [0, 0.425, 0]);
for (let i = 0; i < 2; i++) {
  K.put(domo, new T.TorusGeometry(0.157, 0.0035, 4, S, Math.PI), metal, [0, 0.437, 0], [0, i * Math.PI / 2, 0]);
}
// Columna de control interior
K.put(domo, K.lathe([[0.075, 0], [0.075, 0.015], [0.05, 0.03], [0.035, 0.09], [0.05, 0.11], [0.001, 0.12]], S), grafito, [0, 0.425, 0]);
K.put(domo, new T.TorusGeometry(0.05, 0.006, 5, S), luz, [0, 0.528, 0], [Math.PI / 2, 0, 0]);
// Antena con baliza
K.put(domo, new T.CylinderGeometry(0.016, 0.022, 0.02, 8), metal, [0, 0.592, 0]);
K.put(domo, new T.CylinderGeometry(0.005, 0.007, 0.13, 6), metal, [0, 0.66, 0]);
K.put(domo, new T.SphereGeometry(0.015, 8, 6), luzPunta, [0, 0.73, 0]);
// Anillo sensor giratorio
const sensor = new T.Group();
sensor.position.set(0, 0.64, 0);
domo.add(sensor);
K.put(sensor, new T.TorusGeometry(0.04, 0.005, 5, S), metal, [0, 0, 0], [Math.PI / 2, 0, 0]);
K.mirror(s => K.put(sensor, new T.BoxGeometry(0.012, 0.01, 0.02), naranja, [s * 0.042, 0, 0]));

// ===== Paneles solares en el techo =====
for (const z of [-0.07, 0.06]) {
  K.put(group, new T.CylinderGeometry(0.006, 0.006, 0.05, 6), metal, [0.2, 0.425, z]);
  K.put(group, new T.BoxGeometry(0.1, 0.008, 0.095), solar, [0.2, 0.452, z], [0.35, 0, 0]);
}

// ===== Tanque trasero de agua/oxígeno =====
const tx = -0.12, ty = 0.245, tz = -0.3;
K.put(group, new T.CapsuleGeometry(0.045, 0.11, 4, S), blanco, [tx, ty, tz], [0, 0, Math.PI / 2]);
K.mirror(s => {
  K.put(group, new T.TorusGeometry(0.046, 0.005, 4, S), naranja, [tx + s * 0.045, ty, tz], [0, Math.PI / 2, 0]);
  K.put(group, new T.BoxGeometry(0.02, 0.025, 0.06), grafito, [tx + s * 0.045, 0.21, tz]);
});
K.put(group, new T.CylinderGeometry(0.012, 0.012, 0.1, 8), metal, [tx, ty, -0.21], [Math.PI / 2, 0, 0]);

// ===== Aerogenerador (vientos australes) =====
const mx = 0.27, mz = -0.27, my = 0.69;
K.put(group, new T.CylinderGeometry(0.03, 0.035, 0.015, 8), grafito, [mx, 0.205, mz]);
K.put(group, new T.CylinderGeometry(0.009, 0.016, 0.48, Math.max(6, S / 2)), blanco, [mx, 0.44, mz]);
K.put(group, new T.SphereGeometry(1, S, S / 2).scale(0.022, 0.022, 0.05), blanco, [mx, my, mz - 0.005]);
const rotor = new T.Group();
rotor.position.set(mx, my, mz + 0.045);
group.add(rotor);
K.put(rotor, new T.ConeGeometry(0.018, 0.035, S), naranja, [0, 0, 0.01], [Math.PI / 2, 0, 0]);
const palaGeo = K.sculpt(new T.BoxGeometry(0.028, 0.17, 0.005, 1, 4, 1), v => {
  const t = (v.y + 0.085) / 0.17;
  v.x *= 1 - 0.65 * t;          // pala afinada
  v.z += v.x * 0.6 * t;         // leve torsión
});
for (let i = 0; i < 3; i++) {
  const brazo = new T.Group();
  brazo.rotation.z = i * Math.PI * 2 / 3;
  rotor.add(brazo);
  K.put(brazo, palaGeo, blanco, [0, 0.095, 0], [0, 0.3, 0]);
}

// ===== Rampa de acceso (pendiente suave hasta el suelo) =====
const ang = Math.atan2(0.2, 0.3), largo = Math.hypot(0.2, 0.3);
K.put(group, K.rbox(0.12, 0.012, largo, 0.004, 1), metal, [px, 0.1, 0.398 + 0.15], [ang, 0, 0]);
K.mirror(s => K.put(group, new T.BoxGeometry(0.006, 0.006, largo), luz, [px + s * 0.058, 0.108, 0.398 + 0.15], [ang, 0, 0]));

// ===== Baranda de vidrio en el borde frontal =====
K.put(group, new T.BoxGeometry(0.24, 0.05, 0.006), vidrio, [-0.08, 0.225, 0.385]);
K.put(group, new T.BoxGeometry(0.24, 0.008, 0.012), metal, [-0.08, 0.252, 0.385]);
K.mirror(s => K.put(group, new T.CylinderGeometry(0.005, 0.005, 0.055, 6), metal, [-0.08 + s * 0.12, 0.225, 0.385]));

// ===== Animación =====
group.userData.loop = 4;
group.userData.dyn = [rotor, sensor];   // partes que se mueven (no se fusionan)
group.userData.animate = (t) => {
  const w = 2 * Math.PI / 4;
  rotor.rotation.z = -t * w * 2;     // turbina: 2 vueltas por ciclo
  sensor.rotation.y = t * w;         // sensor: 1 vuelta por ciclo
  if (luzPunta.emissive) luzPunta.emissiveIntensity = 0.3 + 0.9 * Math.max(0, Math.sin(t * w * 2));
  if (luzAnillo.emissive) luzAnillo.emissiveIntensity = 0.7 + 0.3 * Math.sin(t * w);
  if (luz.emissive) luz.emissiveIntensity = 0.75 + 0.2 * Math.sin(t * w + 1);
};

return group;
