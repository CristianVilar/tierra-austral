// Sendero clásico — el actual del tablero 3D (pasarela de madera con baranda), sin cambios
const {THREE, mirror} = K;
const group = new THREE.Group();
function hash2(x,y,s){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,2147483647);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
const flatMat=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r,flatShading:true});
const darkM=flatMat(0x3a2a18,.9),beamM=flatMat(0x993322,.7),capM=flatMat(0xcc3333,.55);
const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');
const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(.74*2.6,1);
const bedM=new THREE.MeshStandardMaterial({map:tex,roughness:.82});
function pintar(col){const pc=new THREE.Color(col);
  for(let i=0;i<4;i++){const cc=new THREE.Color(0xb98d52).lerp(pc,.38);cc.offsetHSL(0,0,(hash2(i,2,8)-.5)*.1);x.fillStyle='#'+cc.getHexString();x.fillRect(i*16,0,16,64);
    x.strokeStyle='rgba(60,35,10,.35)';x.lineWidth=1;for(let k=0;k<5;k++){const yy=6+k*12+hash2(i,k,5)*5;x.beginPath();x.moveTo(i*16+1,yy);x.lineTo(i*16+15,yy+hash2(k,i,6)*3-1.5);x.stroke();}
    x.fillStyle='rgba(30,16,4,.7)';x.fillRect(i*16+14,0,2,64);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(i*16,0,2,64);
    x.fillStyle='rgba(30,16,4,.6)';x.beginPath();x.arc(i*16+8,6,1.6,0,7);x.arc(i*16+8,58,1.6,0,7);x.fill();}
  tex.needsUpdate=true;}
pintar(0xcc3333);
group.userData.setColorJugador=c=>{const pc=new THREE.Color(c);beamM.color.copy(pc).lerp(new THREE.Color(0x2a1a0c),.25);capM.color.copy(pc);pintar(pc);};
const L=.74,B=(w,h,d,m,px,py,pz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(px,py,pz);group.add(o);return o;};
const Y=.01;   // base en y=0 (en el tablero el sendero va 0,01 más arriba)
B(L*1.14,.012,.3,flatMat(0x6b5536,1),0,-.004+Y,0);
mirror(s=>B(L*1.1,.008,.045,flatMat(0x4f3f26,1),0,.003+Y,s*.088));
for(let k=0;k<4;k++){const st=new THREE.Mesh(new THREE.IcosahedronGeometry(.018+(k%2)*.008,0),flatMat(0x8d8578,1));st.position.set(-L*.4+k*(L*.27),.006+Y,(k%2?1:-1)*.125);group.add(st);}
B(L,.026,.11,bedM,0,.02+Y,0);
mirror(sz=>{B(L+.02,.03,.022,beamM,0,.022+Y,sz*.062);B(L*.96,.012,.012,darkM,0,.082+Y,sz*.062);
  const n=Math.max(2,Math.round(L/.2));for(let k=0;k<=n;k++){const px=-L*.48+k*(L*.96/n);
    const p=new THREE.Mesh(new THREE.CylinderGeometry(.009,.011,.075,6),darkM);p.position.set(px,.06+Y,sz*.062);group.add(p);
    const c=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),capM);c.position.set(px,.1+Y,sz*.062);group.add(c);}});
mirror(sx=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.016,.02,.1,7),darkM);p.position.set(sx*(L/2-.02),-.01+Y,0);group.add(p);});
return group;
