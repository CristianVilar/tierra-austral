/* ===================== Transiciones del menú =====================
   Entrada: cada pantalla (menú, Ajustes, Nueva partida, Progreso, Campaña…) entra con su animación solo cuando cambia
   de pantalla; al cambiar de pestaña se anima el contenido; al cambiar una opción no se anima nada.
   Salida: al elegir algo del menú o al volver/cerrar desde una pantalla, la pantalla actual sale primero (240 ms) y
   recién entonces se ejecuta la acción del botón, así nunca queda un estado a medias. */
const FJT={last:null,busy:false,pass:false,ms:240};
const fjRM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}};
function fjScreenKey(){
  const s=document.querySelector('#modal.open .fjset');
  if(s)return{el:s,type:[...s.classList].filter(c=>c!=='fjset'&&c!=='fjin'&&c!=='fjout').sort().join('.')||'set',sub:s.dataset.tab||s.dataset.v||''};
  const l=document.getElementById('land'),li=document.getElementById('landin');
  if(l&&l.classList.contains('on')&&li&&li.classList.contains('fjm'))return{el:li,type:'menu',sub:''};
  return null;
}
function fjMark(){
  const k=fjScreenKey(),prev=FJT.last;FJT.last=k?{type:k.type,sub:k.sub}:null;
  if(!k||fjRM())return;
  if(!prev||prev.type!==k.type){k.el.classList.remove('fjin');void k.el.offsetWidth;k.el.classList.add('fjin');}
  else if(prev.sub!==k.sub&&k.type.indexOf('fjcp')<0){const b=k.el.querySelector('.fjsb');if(b){b.classList.remove('fjtabin');void b.offsetWidth;b.classList.add('fjtabin');}}
}
(function(){
  const om=openModal;openModal=function(){const r=om.apply(this,arguments);setTimeout(fjMark,0);return r;};
  const sm=showMenu;showMenu=function(){const r=sm.apply(this,arguments);fjMark();return r;};
  const cm=closeModal;closeModal=function(){const r=cm.apply(this,arguments);setTimeout(fjMark,0);return r;};
})();
/* botones que llevan a otra pantalla: ítems del menú, la partida guardada, el pie de cada pantalla, cerrar y jugar */
const FJNAV='.fjmi,.fjsv,.fjset .fjsf .btn,.fjset .fjx,.fjset .cpplay';
function fjLeave(el,run){
  if(fjRM()||!el||FJT.busy){run();return;}
  FJT.busy=true;el.classList.remove('fjin');el.classList.add('fjout');
  setTimeout(()=>{FJT.busy=false;FJT.pass=true;try{run();}finally{FJT.pass=false;}if(el.isConnected)el.classList.remove('fjout');},FJT.ms);
}
document.addEventListener('click',e=>{
  if(FJT.pass||!e.isTrusted)return;
  const b=e.target.closest&&e.target.closest(FJNAV);if(!b||b.disabled)return;
  const k=fjScreenKey();if(!k||!k.el.contains(b))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(b.classList.contains('fjmi'))b.classList.add('picked');
  fjLeave(k.el,()=>b.click());
},true);
document.addEventListener('keydown',e=>{
  if(FJT.pass||!e.isTrusted||e.key!=='Escape'||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=fjScreenKey();if(!k||k.type==='menu')return;
  if(k.type.indexOf('fjcp')>=0&&typeof CPV!=='undefined'&&CPV.ch!==null)return;   // dentro de un capítulo, Esc vuelve a los capítulos con su propia transición
  if(document.querySelector('#editor.open'))return;
  {const mp=document.querySelector('#modal.open .fjmp');if(mp&&/^(lobby|busy)$/.test(mp.dataset.v))return;}
  e.preventDefault();e.stopImmediatePropagation();
  fjLeave(k.el,()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})));
},true);
