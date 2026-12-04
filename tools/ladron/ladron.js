// Ladrón encapuchado v2 (Taller 3D, id umx8hk4vs) — low-poly facetado, alto ≈ 1
const {THREE, mat, put, rbox, sculpt, jitter, smooth, lerp, mirror, lathe, D} = K;
const g = new THREE.Group();
const cloak = mat(0x4a4446, {r:.95}), lining = mat(0x2c2829, {r:1, side:THREE.BackSide});
const tunic = mat(0x6e4630), pants = mat(0x5c3a26), leather = mat(0x3d2a1d), boot = mat(0x4a3527), cuff = mat(0x3c2b20);
const skin = mat(0xd99a6c, {r:.75}), ink = mat(0x141110, {r:.45}), blush = mat(0xd47f66, {r:.85});
const gold = mat(0xd09a3e, {r:.3, m:.8}), bronze = mat(0x8f6b45, {r:.42, m:.6});

// segmentos para piezas redondeadas de extremidades
const LS = D >= 3 ? 16 : D == 2 ? 11 : 7;
const SS = D >= 3 ? 18 : D == 2 ? 12 : 8;

// botas redondeadas: esfera esculpida con suela plana, puntera baja y talón marcado
const bootGeo = sculpt(new THREE.SphereGeometry(1, SS, Math.round(SS * .75)), v => {
  if (v.y < -.55) v.y = -.55 + (v.y + .55) * .15;                  // suela plana
  if (v.z > 0 && v.y > -.2) v.y -= v.z * (v.y + .2) * .45;          // puntera más baja
  if (v.z < -.3) v.y += (v.z + .3) * .08;                           // talón algo recogido
  v.x *= 1 - .12 * Math.max(0, -v.z);                               // talón más estrecho que la puntera
});
bootGeo.scale(.088, .076, .112);
// caña de la bota: anillo torneado
const cuffGeo = lathe([[0,-.025],[.066,-.025],[.077,-.012],[.079,.006],[.07,.025],[0,.025]], LS);
// pierna: perfil torneado levemente cónico
const legGeo = lathe([[0,-.088],[.05,-.088],[.056,-.06],[.059,0],[.062,.06],[.056,.088],[0,.09]], LS);
legGeo.scale(1, 1, 1.06);
mirror(s => {
  put(g, bootGeo, boot, [s*.095,.047,.03], [0,s*-.06,0]);
  put(g, cuffGeo, cuff, [s*.088,.135,0]);
  put(g, legGeo, pants, [s*.07,.215,0]);
});
// torso con vuelo bajo el cinturón
put(g, sculpt(rbox(.31,.24,.2,.03,2), v => { const t = smooth(.04,-.12,v.y); v.x *= 1 + t*.06; v.z *= 1 + t*.05; }), tunic, [0,.43,0]);
put(g, sculpt(rbox(.32,.07,.205,.02,1), v => { if (v.y < 0) { v.x *= 1.06; v.z *= 1.06; } }), tunic, [0,.285,0]);
// cinturón y hebilla cuadrada
put(g, rbox(.33,.052,.214,.012,1), leather, [0,.315,0]);
put(g, K.frame(.078,.058,.046,.028,.016), bronze, [0,.315,.11]);
// correa diagonal con rombo dorado
put(g, rbox(.40,.048,.014,.005,1), leather, [-.005,.435,.103], [0,0,-.66]);
put(g, rbox(.34,.048,.014,.005,1), leather, [.01,.44,-.103], [0,0,.66]);
put(g, K.frame(.08,.08,.044,.044,.018, true), gold, [.075,.485,.113]);
// brazos: manga torneada con hombro redondo y puño algo acampanado
const armGeo = lathe([[0,.092],[.03,.09],[.046,.075],[.051,.04],[.052,-.02],[.056,-.065],[.058,-.086],[0,-.09]], LS);
armGeo.scale(1, 1, 1.12);
// manos: manopla de esfera esculpida, más ancha abajo, con pulgar
const handGeo = sculpt(new THREE.SphereGeometry(1, SS, Math.round(SS * .75)), v => {
  v.x *= 1 - v.y * .1;
  v.z *= 1 - v.y * .06;
  if (v.y < -.6) v.y = -.6 + (v.y + .6) * .5;                       // nudillos un poco planos
});
handGeo.scale(.05, .052, .052);
const thumbGeo = new THREE.SphereGeometry(1, Math.max(6, SS - 4), Math.max(4, Math.round(SS * .5)));
thumbGeo.scale(.019, .026, .019);
mirror(s => {
  put(g, armGeo, tunic, [s*.195,.42,.005], [0,0,s*.08]);
  put(g, handGeo, skin, [s*.205,.31,.012]);
  put(g, thumbGeo, skin, [s*.19,.322,.056], [.3,0,s*-.25]);
});
// cara: esfera esculpida, coronilla suave, mejillas llenas y mentón redondeado
const FS = D >= 3 ? 28 : D == 2 ? 20 : 12;
const face = sculpt(new THREE.SphereGeometry(1, FS, Math.round(FS * .75)), v => {
  if (v.y > .6) v.y = .6 + (v.y - .6) * .75;                       // coronilla algo plana
  const lo = smooth(.1, -.9, v.y);                                  // 0 arriba, 1 en el mentón
  v.x *= 1 + .06 * smooth(.4, -.3, v.y) - .2 * lo * lo;             // pómulos anchos, mentón estrecho
  v.z *= 1 - .08 * lo * lo;
  const ch = Math.exp(-((Math.abs(v.x) - .6) ** 2 + (v.y + .3) ** 2 + (v.z - .6) ** 2) / .12);
  v.x += Math.sign(v.x) * ch * .05; v.z += ch * .06;                // mejillas abultadas
  if (v.z > 0) v.z *= .92;                                          // frente algo aplanado
});
face.scale(.15, .13, .125);
put(g, face, skin, [0,.705,.02]);
// nariz pequeña y redonda
put(g, new THREE.SphereGeometry(.022, 8, 6), skin, [0,.672,.134], [0,0,0], [1,.85,.7]);
// ojos, cejas y rubor siguiendo la curva de la cara
mirror(s => {
  put(g, rbox(.034,.05,.014,.016,3), ink, [s*.056,.70,.127], [0,s*.32,0]);
  put(g, sculpt(rbox(.08,.026,.014,.008,1), v => { v.y *= 1 + v.x * s * -6; }), ink, [s*.062,.765,.113], [-.35,s*.36,s*.42]);
  put(g, new THREE.SphereGeometry(1, 10, 6), blush, [s*.096,.664,.099], [0,s*.62,0], [.026,.016,.01]);
});
// capucha: icosaedro esculpido, punta hacia atrás y abertura justa para la cara
const HD = D >= 3 ? 3 : D == 2 ? 2 : 1;
const tip = new THREE.Vector3(0,.6,-.8).normalize(), n = new THREE.Vector3();
let hood = sculpt(new THREE.IcosahedronGeometry(1, HD), v => {
  n.copy(v).normalize();
  const w = Math.pow(Math.max(0, n.dot(tip)), 4); v.addScaledVector(tip, w * .62);
  const k = lerp(1.3, .9, (Math.min(v.y, 1) + 1) / 2); v.x *= k; v.z *= lerp(1.12, .95, (Math.min(v.y, 1) + 1) / 2);
  if (v.y < -.8) v.y = -.8 + (v.y + .8) * .3;
  if (v.z > 0) { const m = smooth(.6,.47,Math.abs(v.x)) * smooth(.3,.16,v.y); v.z = lerp(v.z, .02, m); }
});
hood.scale(.272,.245,.26);
put(g, jitter(hood, .01, 11), cloak, [0,.785,-.05]);
put(g, hood.clone(), lining, [0,.785,-.05]);
// capa: nace bajo la capucha, cerrada en el cuello, abierta adelante y más larga atrás
const RS = D >= 3 ? 30 : D == 2 ? 22 : 14, HS = D >= 3 ? 8 : D == 2 ? 6 : 3;
let cape = sculpt(new THREE.CylinderGeometry(1,1,1,RS,HS,true), (v, uv) => {
  const t = .5 - v.y, b = uv.x * Math.PI * 2 - Math.PI, s = b < 0 ? 1 : -1;
  const gap = lerp(.25, 1.62, smooth(0,.75,t)), fa = gap + (Math.PI - Math.abs(b)) * (Math.PI - gap) / Math.PI;
  const a = s * fa, back = fa / Math.PI;
  const r = (.15 + .185 * (1 - Math.pow(1 - t, 2.4))) * (1 + .045 * Math.sin(a * 7) * t);
  v.x = Math.sin(a) * r * lerp(1.06, 1.16, t); v.z = Math.cos(a) * r * .97;
  v.y = .63 - t * lerp(.43, .5, back);
});
cape = jitter(cape, .007, 5);
put(g, cape, cloak, [0,0,-.03]); put(g, cape, lining, [0,0,-.03]);
return g;
