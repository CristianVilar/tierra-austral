const NGTABS={game:'Partida',rules:'Reglas'};
let NGTAB='game';
function ngTab(t){NGTAB=NGTABS[t]?t:'game';const r=document.querySelector('.fjns');if(!r)return;r.dataset.tab=NGTAB;
  r.querySelectorAll('.fjtb [role=tab]').forEach(b=>{const on=b.dataset.t===NGTAB;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});
  const sb=r.querySelector('.fjsb');if(sb)sb.scrollTop=0;
  const on=r.querySelector('.fjtb button.on'),tb=r.querySelector('.fjtb');
  if(tb){if(on&&tb.scrollWidth>tb.clientWidth){tb.style.scrollBehavior='auto';tb.scrollLeft=on.offsetLeft-(tb.clientWidth-on.offsetWidth)/2;tb.style.scrollBehavior='';}fjTbEdge(tb);}
}
/* convierte listas y casillas del formulario en selectores ‹ › sin cambiar los controles originales (siguen siendo la fuente de verdad) */
function ngLabel(sel){const o=sel.options[sel.selectedIndex];return o?o.textContent:'';}
function ngEnhance(root){
  root.querySelectorAll('select:not([data-fj])').forEach(sel=>{
    sel.dataset.fj='1';sel.classList.add('fjhid');
    const w=document.createElement('span');w.className='fjcy'+(sel.closest('small')?' sm':'');w.setAttribute('role','group');w.setAttribute('aria-label',sel.getAttribute('aria-label')||'');
    const step=d=>{if(sel.disabled)return;const n=sel.options.length;if(!n)return;let i=sel.selectedIndex;
      // en «Igualar a…» se salta la opción vacía
      do{i=(i+d+n)%n;}while(!sel.options[i].value&&sel.options.length>1&&sel.id&&/-all$/.test(sel.id));
      sel.selectedIndex=i;sel.dispatchEvent(new Event('change',{bubbles:true}));ngSync();};
    const a=document.createElement('button');a.type='button';a.textContent='‹';a.setAttribute('aria-label','Anterior');
    const b=document.createElement('button');b.type='button';b.textContent='›';b.setAttribute('aria-label','Siguiente');
    const v=document.createElement('b');v.setAttribute('aria-live','polite');
    a.onclick=e=>{e.preventDefault();e.stopPropagation();step(-1);};b.onclick=e=>{e.preventDefault();e.stopPropagation();step(1);};
    w.append(a,v,b);sel.after(w);sel._fj=v;sel._fjw=w;
  });
  root.querySelectorAll('label.chk input[type=checkbox]:not([data-fj])').forEach(ck=>{
    ck.dataset.fj='1';ck.classList.add('fjhid');
    const lab=ck.closest('label.chk');
    const w=document.createElement('span');w.className='fjcy fjck';
    const tg=e=>{e.preventDefault();e.stopPropagation();if(ck.disabled)return;ck.checked=!ck.checked;ck.dispatchEvent(new Event('change',{bubbles:true}));ngSync();};
    const a=document.createElement('button');a.type='button';a.textContent='‹';a.setAttribute('aria-label','Cambiar');
    const b=document.createElement('button');b.type='button';b.textContent='›';b.setAttribute('aria-label','Cambiar');
    const v=document.createElement('b');a.onclick=tg;b.onclick=tg;w.append(a,v,b);lab.append(w);ck._fj=v;ck._fjw=w;
    lab.addEventListener('click',e=>{if(e.target.closest('select,input,button,.fjcy'))return;e.preventDefault();tg(e);});
  });
}
function ngSync(){
  const r=document.querySelector('.fjns');if(!r)return;
  r.querySelectorAll('select[data-fj]').forEach(s=>{if(s._fj){s._fj.textContent=ngLabel(s)||(s.id==='df-all'||s.id==='tm-all'?'Igualar a…':'');s._fjw.classList.toggle('off',!!s.disabled);}});
  r.querySelectorAll('input[type=checkbox][data-fj]').forEach(c=>{if(c._fj){c._fj.textContent=c.checked?'Sí':'No';c._fjw.classList.toggle('yes',c.checked);c._fjw.classList.toggle('off',!!c.disabled);c.closest('label.chk').classList.toggle('dis',!!c.disabled);}});
  const sv=r.querySelector('.fjngsum');if(sv){const nb=+($('#c-bots')||{}).value||0,sp=$('#c-spec')&&$('#c-spec').checked;
    sv.innerHTML=`<span>${sp?'Solo mirar · 4 rivales':(nb===0?'Sin rivales de la IA':nb+' rival'+(nb>1?'es':''))}</span><span>${$('#c-map')?esc(ngLabel($('#c-map'))):''}</span><span>${$('#r-pts')&&$('#r-pts').checked?($('#r-tgt').value+' puntos'):('Límite de '+($('#r-max')||{}).value+' turnos')}</span>`;}
}
function showStart(){
  const num=(a,b,sel)=>{let o='';for(let i=a;i<=b;i++)o+=`<option value="${i}" ${i===sel?'selected':''}>${i}</option>`;return o;};
  const row=(lb,desc,ctl,cls)=>`<div class="fjr ${cls||''}"><div class="fjrl"><b>${lb}</b>${desc?`<small>${desc}</small>`:''}</div><div class="fjrc">${ctl}</div></div>`;
  const chk=(id,lb,desc,extra)=>`<label class="chk fjr"><input id="${id}" type="checkbox"${extra||''}><span class="fjrl"><b>${lb}</b><small>${desc}</small></span></label>`;
  const tk=Object.keys(NGTABS);NGTAB='game';
  openModal(`<div class="fjset fjns" data-tab="game">
   <header class="fjsh"><div class="fjst"><img src="/assets/logo-mark.svg" width="48" height="52" alt="Tierra Austral"><h2>Nueva partida</h2></div>
    <button class="fjx" onclick="showMenu()" aria-label="Volver al menú"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2"/></svg></button>
    <div class="fjtbw"><nav class="fjtb" role="tablist" aria-label="Secciones" onscroll="fjTbEdge(this)"><kbd class="fjk">Q</kbd>${tk.map(k=>`<button role="tab" data-t="${k}" aria-selected="${k==='game'}" class="${k==='game'?'on':''}" onclick="ngTab('${k}')">${NGTABS[k]}</button>`).join('')}<kbd class="fjk">E</kbd></nav><button class="fjar l" tabindex="-1" aria-hidden="true" onclick="this.parentNode.querySelector('.fjtb').scrollBy({left:-160,behavior:'smooth'})">‹</button><button class="fjar r" tabindex="-1" aria-hidden="true" onclick="this.parentNode.querySelector('.fjtb').scrollBy({left:160,behavior:'smooth'})">›</button></div></header>
   <div class="fjngb">
   <div class="fjsb" id="sbody" role="tabpanel">
    <div class="ngp ngcols" data-p="game"><div class="ngc">
    <section>
     <h3 class="fjh">Escenario</h3>
     <div class="scnp" role="group" aria-label="Escenarios rápidos">${SCN.map(x=>`<button class="scnb${x[0]==='clasica'?' on':''}" data-k="${x[0]}" onclick="scnPreset('${x[0]}');ngSync()"><b>${x[1]}</b><small>${x[2]}</small></button>`).join('')}</div>
     <h3 class="fjh">Partida</h3>
     ${row('Tu nombre','Máximo 14 caracteres.',`<input id="c-name" type="text" value="${esc(PNAME||'Tú')}" maxlength="14" oninput="drawTimeRows()" aria-label="Tu nombre">`,'field')}
     ${row('Rivales','Con 4 o 5 rivales se juega en el mapa grande.',`<select id="c-bots" onchange="rowsChanged();drawMapPrev();ngSync()" aria-label="Rivales"><option value="2">2 rivales</option><option value="3" selected>3 rivales</option><option value="4">4 rivales</option><option value="5">5 rivales</option></select>`,'field')}
     ${row('Ritmo de los rivales','Qué tan rápido juegan sus turnos.',`<select id="c-speed" aria-label="Ritmo de los rivales"><option value="1">Normal</option><option value="0.45">Rápido</option></select>`,'field')}
     ${chk('c-spec','Solo mirar','Cuatro rivales de la IA juegan solos y tú observas.',' onchange="rowsChanged()"')}
     ${chk('r-tut','Tutorial guiado','Una tarjeta te explica paso a paso tus primeras jugadas.')}
    </section>
    <section>
     <h3 class="fjh">Rivales</h3>
     ${row('Todos los rivales','Fácil se distrae y regala tratos; difícil planifica y bloquea al líder.',`<select id="df-all" onchange="dfAll(this.value);ngSync()" aria-label="Igualar dificultad"><option value="">Igualar a…</option>${Object.keys(DIFFN).map(d=>`<option value="${d}">${DIFFN[d]}</option>`).join('')}</select>`)}
     <div id="df-rows"></div>
    </section></div>
    <div class="ngc"><section>
     <h3 class="fjh">Mapa</h3>
     ${row('Tipo de mapa','Cómo se reparten terrenos y números.',`<select id="c-map" onchange="mapChanged();ngSync()" aria-label="Tipo de mapa">${Object.keys(MAPNAMES).map(k=>`<option value="${k}">${MAPNAMES[k]}</option>`).join('')}</select>`,'field')}
     <div class="fjr" id="map-edit" style="display:none"><div class="fjrl"><b>Mapa propio</b><small>Dibuja o modifica tu mapa.</small></div><div class="fjrc"><button class="fjbtn" type="button" id="map-edbtn" onclick="openEditor()">Crear mapa</button></div></div>
     ${chk('r-exp','Expansión «Islas lejanas»','Una isla extra al otro lado de un estrecho. Se llega con barcos y el primero en fundar allí gana 1 punto.')}
     ${chk('r-nop','Sin puertos','El mar no tiene puertos: el banco cobra siempre 4:1.')}
    </section></div></div>
    <div class="ngp ngcols" data-p="rules"><div class="ngc">
     <h3 class="fjh">Cómo se gana</h3>
     <label class="chk fjr"><input id="r-pts" type="checkbox" checked onchange="ruleGuard('r-pts')"><span class="fjrl"><b>Meta de puntos</b><small>Gana quien llegue primero a <select id="r-tgt" aria-label="Puntos para ganar">${num(3,12,10)}</select> puntos.</small></span></label>
     <label class="chk fjr"><input id="r-lim" type="checkbox" onchange="ruleGuard('r-lim')"><span class="fjrl"><b>Límite de turnos</b><small>Al terminar el turno <input id="r-max" type="number" min="10" max="999" value="100" aria-label="Turnos máximos" oninput="ngSync()"> gana quien tenga más puntos.</small></span></label>
     <h3 class="fjh">Reglas</h3>
     ${chk('r-dis','Descartar con un 7','Quien tenga 8 o más cartas entrega la mitad al banco.',' checked')}
     ${chk('r-trd','Comercio entre jugadores','Proponer tratos a los rivales y recibir los suyos.',' checked')}
     ${chk('r-dev','Cartas de desarrollo','Guardias, Cosecha, Acaparador, Senderos libres e Hitos.',' checked')}
     ${chk('r-bon','Sendero más largo y Guardia mayor','2 puntos cada uno.',' checked')}
     <label class="chk fjr"><input id="r-tm" type="checkbox" onchange="toggleTm()"><span class="fjrl"><b>Tiempo por turno</b><small>Si no terminas a tiempo, tu turno acaba solo.</small></span></label>
     <div id="tm-box" style="display:none">
      ${row('Todos los jugadores','De 15 a 80 segundos.',`<select id="tm-all" onchange="tmAll(this.value);ngSync()" aria-label="Igualar tiempos"><option value="">Igualar a…</option>${TMOPT.map(t=>`<option value="${t}">${t} s</option>`).join('')}</select>`)}
      <div id="tm-rows"></div>
     </div>
    </div><div class="ngc">
     <h3 class="fjh">Variantes</h3>
     ${chk('r-obj','Misiones secretas','Cada jugador recibe una misión oculta que da 2 puntos secretos.')}
     <label class="chk fjr"><input id="r-fac" type="checkbox"><span class="fjrl"><b>Facciones</b><small>Cada jugador es un pueblo con una habilidad única. Tu pueblo: <select id="c-fac" aria-label="Tu facción"><option value="rand">Al azar</option>${FACK.map(k=>`<option value="${k}">${FACN[k].n}</option>`).join('')}</select></small></span></label>
     ${chk('r-auc','Subasta por ronda','Cada ronda sale un lote y se oferta a sobre cerrado.')}
     ${chk('r-upg','Mejoras de ciudad','Murallas, Almacén y Mercado para tus castillos.')}
     ${chk('r-wild','Tierras salvajes','Tres hexágonos rinden el doble, pero las fieras se llevan 1 carta.')}
     ${chk('r-pers','Rivales con personalidad','Comerciante, Agresivo o Constructor.')}
     ${chk('r-teams','Equipos 2 contra 2','Solo con 4 jugadores: te juntas con quien juega frente a ti.')}
     <h3 class="fjh">Eventos</h3>
     <label class="chk fjr"><input id="r-ev" type="checkbox"><span class="fjrl"><b>Eventos</b><small>Cada <select id="r-evn" aria-label="Frecuencia de eventos">${num(1,6,3)}</select> rondas ocurre algo inesperado.</small></span></label>
     ${chk('r-wx','Clima extendido','Helada, Crecida y Ventisca se suman a los eventos.')}
    </div></div>
   </div>
   <aside class="fjnga" aria-label="Vista previa">
    <div id="map-prev" class="mapprev" onclick="if($('#c-map').value==='custom')openEditor()"></div>
    <p id="map-desc" class="hintp"></p>
    <button class="fjbtn" type="button" id="map-again" onclick="drawMapPrev()">Ver otro ejemplo</button>
    <div class="fjngsum" aria-live="polite"></div>
   </aside>
   </div>
   <div class="mact fjsf"><span class="fjkh"><kbd class="fjk">Q</kbd><kbd class="fjk">E</kbd>Cambiar sección</span><button class="btn" onclick="showMenu()"><kbd class="fjk">Esc</kbd>Volver</button><button class="btn primary" onclick="startFromForm()">Empezar</button></div>
  </div>`,true);
  $('#modal').classList.add('fjs');
  NETH.styleStart();rowsChanged();mapChanged();
  const root=document.querySelector('.fjns');ngEnhance(root);ngSync();
  const mo=new MutationObserver(()=>{mo.disconnect();try{ngEnhance(root);ngSync();}catch(e){}mo.observe(root,{childList:true,subtree:true});});
  mo.observe(root,{childList:true,subtree:true});
  root.addEventListener('change',()=>setTimeout(ngSync,0));
  const tb=root.querySelector('.fjtb');if(tb){fjTbEdge(tb);requestAnimationFrame(()=>fjTbEdge(tb));}
}
