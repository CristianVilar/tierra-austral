/* ===================== Progreso a pantalla completa (como Ajustes) =====================
   Pestañas: Resumen, Perfil y marcador, Estadísticas y logros, Reglas y costos. Las tres últimas reutilizan el contenido
   de showProfile, showStats y showRules: se captura su HTML (sin título ni botones de volver) y se muestra en la pestaña.
   Si esas funciones se llaman con el menú abierto (por ejemplo, al guardar el nombre), vuelven a esta pantalla. */
const PRGTABS={sum:'Resumen',prof:'Perfil y marcador',stats:'Estadísticas y logros',rules:'Reglas y costos'};
let PRGTAB='sum';
const PRG0={prof:showProfile,stats:showStats,rules:showRules};
const prgHere=()=>!!(document.querySelector('#land.on')||document.querySelector('#modal.open .fjpg'));
showProfile=function(){if(prgHere())return showProgress('prof');return PRG0.prof.apply(this,arguments);};
showStats=function(){if(prgHere())return showProgress('stats');return PRG0.stats.apply(this,arguments);};
showRules=function(){if(prgHere())return showProgress('rules');return PRG0.rules.apply(this,arguments);};
function prgCapture(fn){
  const om=openModal;let html='';openModal=h=>{html=h;};
  try{fn();}finally{openModal=om;}
  const d=document.createElement('div');d.innerHTML=html;
  d.querySelectorAll('h2').forEach(h=>h.remove());
  const extra=[];d.querySelectorAll('.mact').forEach(a=>{a.querySelectorAll('button').forEach(b=>{if(!/showMenu|closeModal|showProgress/.test(b.getAttribute('onclick')||''))extra.push(b.outerHTML);});a.remove();});
  return d.innerHTML+(extra.length?`<div class="pgx">${extra.join('')}</div>`:'');
}
function prgSummary(){
  const st=loadStats(),L=plLevel(),n=ACH.filter(a=>st.ach[a.id]).length,nm=PNAME?esc(PNAME):'Jugador',cd=campDone();
  const recent=ACH.filter(a=>st.ach[a.id]).slice(-4);
  const bar=(v,t)=>`<span class="pgbar"><i style="width:${Math.round(Math.min(1,v/Math.max(1,t))*100)}%"></i></span>`;
  return `<div class="pgsum"><div><section class="pgme">${avatarHTML(84)}<div class="pgmt"><span class="pgk">Nivel ${L.lv}</span><b>${nm}</b>${bar(L.pct,100)}<small>${L.max?'Nivel máximo alcanzado':`${L.left} de experiencia para el nivel ${L.lv+1}`}</small></div></section>
   <div class="pghx">${hexStat(st.games,'Partidas')}${hexStat(st.wins,`Victorias${st.games?` · ${Math.round(st.wins*100/st.games)} %`:''}`)}${hexStat(`${n}/${ACH.length}`,'Logros')}${hexStat(st.best||0,'Mejor racha')}</div>
   </div><div>${fjH('Tu camino')}
   <div class="pgrow"><div><b>Campaña</b><small>${cd} de ${CAMP.length} misiones</small></div>${bar(cd,CAMP.length)}<button class="fjbtn" onclick="showCampaign()">Abrir</button></div>
   <div class="pgrow"><div><b>Logros</b><small>${n} de ${ACH.length} desbloqueados</small></div>${bar(n,ACH.length)}<button class="fjbtn" onclick="showProgress('stats')">Ver</button></div>
   ${recent.length?`${fjH('Últimos logros')}<div class="pgach">${recent.map(a=>`<div><span class="pgst">★</span><b>${a.n}</b><small>${a.d}</small></div>`).join('')}</div>`:''}
   ${isStandalone()?'':`${fjH('Aplicación')}${fjRow('Instalar app',`<button class="fjbtn" onclick="installApp()">Instalar</button>`,'Juega a pantalla completa y sin conexión.')}`}</div></div>`;
}
function showProgress(tab){
  if(tab&&PRGTABS[tab])PRGTAB=tab;else if(!document.querySelector('#modal.open .fjpg'))PRGTAB='sum';
  tab=PRGTAB;
  const body=tab==='sum'?prgSummary():`<div class="pgcap pg-${tab}">${prgCapture(PRG0[tab])}</div>`;
  const tk=Object.keys(PRGTABS);
  openModal(`<div class="fjset fjpg" data-tab="${tab}"><header class="fjsh"><div class="fjst"><img src="/assets/logo-mark.svg" width="48" height="52" alt="Tierra Austral"><h2>Tu progreso</h2></div>
    <button class="fjx" onclick="showMenu()" aria-label="Cerrar progreso"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2"/></svg></button>
    <div class="fjtbw"><nav class="fjtb" role="tablist" aria-label="Secciones" onscroll="fjTbEdge(this)"><kbd class="fjk">Q</kbd>${tk.map(k=>`<button role="tab" aria-selected="${k===tab}" class="${k===tab?'on':''}" onclick="showProgress('${k}')">${PRGTABS[k]}</button>`).join('')}<kbd class="fjk">E</kbd></nav><button class="fjar l" tabindex="-1" aria-hidden="true" onclick="this.parentNode.querySelector('.fjtb').scrollBy({left:-160,behavior:'smooth'})">‹</button><button class="fjar r" tabindex="-1" aria-hidden="true" onclick="this.parentNode.querySelector('.fjtb').scrollBy({left:160,behavior:'smooth'})">›</button></div></header>
   <div class="fjsb" id="sbody" role="tabpanel">${body}</div>
   <div class="mact fjsf"><span class="fjkh"><kbd class="fjk">Q</kbd><kbd class="fjk">E</kbd>Cambiar sección</span><button class="btn primary" onclick="showMenu()"><kbd class="fjk on">Esc</kbd>Volver</button></div></div>`,true);
  $('#modal').classList.add('fjs');
  const on=document.querySelector('.fjtb button.on'),tb=document.querySelector('.fjtb');
  if(tb){if(on&&tb.scrollWidth>tb.clientWidth){tb.style.scrollBehavior='auto';tb.scrollLeft=on.offsetLeft-(tb.clientWidth-on.offsetWidth)/2;tb.style.scrollBehavior='';}fjTbEdge(tb);requestAnimationFrame(()=>fjTbEdge(tb));}
}
function prgKey(e){
  if(e.key==='Escape'){e.preventDefault();showMenu();return;}
  if(/^[qe]$/i.test(e.key)){e.preventDefault();const k=Object.keys(PRGTABS),i=k.indexOf(PRGTAB);showProgress(k[(i+(/e/i.test(e.key)?1:k.length-1))%k.length]);}
}
