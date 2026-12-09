/* ===================== Multijugador a pantalla completa (como Ajustes) =====================
   Pantallas: el inicio (crear, salas abiertas, unirse con código), la lista de salas abiertas, «conectando», la sala de
   espera del anfitrión y la del invitado. Todas son la misma pantalla .fjmp con distinto data-v, así que las transiciones
   del menú animan la entrada, el cambio entre vistas y la salida. */
const MPSEEN=new Set();
const mpIco=n=>`<span class="mpic">${mi(n)}</span>`;
function mpShell(v,title,body,foot,cls=''){
  return `<div class="fjset fjmp ${cls}" data-v="${v}"><header class="fjsh"><div class="fjst"><img src="/assets/logo-mark.svg" width="48" height="52" alt="Tierra Austral"><h2>${title}</h2></div>
    ${v==='home'||v==='rooms'?`<button class="fjx" onclick="showMenu()" aria-label="Cerrar multijugador"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2"/></svg></button>`:''}</header>
   <div class="fjsb mpbody" id="sbody">${body}</div><div class="mact fjsf">${foot}</div></div>`;
}
function mpOpen(html){openModal(html,true);$('#modal').classList.add('fjs');}
function mpSteps(){
  const st=[['1','Crea una sala','Eres el anfitrión: eliges el mapa, las reglas y los rivales de la IA.'],['2','Comparte el código','Tus amigos entran con el código o con el enlace, desde el computador o el teléfono.'],['3','A jugar','Los asientos libres los ocupan rivales de la IA. Hasta 6 jugadores.']];
  return `<aside class="mpaside"><h3 class="fjh">Cómo funciona</h3><ol class="mpsteps">${st.map(s=>`<li><span class="mphx">${s[0]}</span><div><b>${s[1]}</b><small>${s[2]}</small></div></li>`).join('')}</ol></aside>`;
}
function showNetMenu(code,saved,err){
  if(!AUTH.need({code,saved}))return;
  const nm=(saved&&saved.name)||netName(),si=netSaveInfo();
  const card=(ic,t,d,fn,hero)=>`<button class="mpcard${hero?' hero':''}" onclick="${fn}">${mpIco(ic)}<span class="mpct"><b>${t}</b><small>${d}</small></span><span class="mpgo" aria-hidden="true">›</span></button>`;
  const body=`<div class="mpgrid"><div class="mpmain">
     <p class="mplead">Juega con amigos a distancia: uno crea la sala y comparte el código; los demás entran con él.</p>
     ${err?`<p class="mperr" role="alert">${err}</p>`:''}
     <div class="mpname"><label for="n-name">Tu nombre</label><input id="n-name" maxlength="14" value="${esc(nm)}" placeholder="Tu nombre" autocomplete="nickname"></div>
     <div class="mpcards">
      ${si?card('play','Reanudar sala '+si.code,`Turno ${si.turn} · ${si.names.map(netEsc).join(', ')}. Tus amigos entran con el mismo código.`,'netResume()',true):''}
      ${card('plus','Crear sala','Serás el anfitrión: eliges reglas y rivales, y recibes un código.',"netCreate($('#n-name').value)",!si)}
      ${card('door','Salas abiertas','Partidas públicas en espera: únete sin código.','showPublicRooms()')}
     </div>
     <div class="mpjoin"><label for="n-code">Unirse con un código</label><div class="mpjr"><input id="n-code" maxlength="8" value="${esc(code||'')}" placeholder="ABCDE" autocomplete="off" autocapitalize="characters" spellcheck="false" onkeydown="if(event.key==='Enter'){event.preventDefault();netJoin(this.value,$('#n-name').value)}"><button class="btn primary" onclick="netJoin($('#n-code').value,$('#n-name').value)">Unirse</button></div></div>
    </div>${mpSteps()}</div>`;
  mpOpen(mpShell('home','Multijugador',body,`<span class="fjkh">${'ontouchstart' in window?'':'Funciona igual en computador y teléfono'}</span><button class="btn primary" onclick="showMenu()"><kbd class="fjk on">Esc</kbd>Volver</button>`));
  if(saved&&code&&!err){netJoin(code,nm,saved);}
  if(si)netSaveCheck(si.code).then(ok=>{if(ok)return;const t=document.querySelector('#modal [onclick="netResume()"]');if(t)t.remove();});
}
function showPublicRooms(){
  if(!AUTH.need())return;
  const nm=netName();
  const sk=Array.from({length:3},(_,i)=>`<div class="mproom sk" style="--i:${i}"><span></span><span></span></div>`).join('');
  const body=`<div class="mprooms"><p class="mplead">Partidas en espera que sus anfitriones dejaron públicas. Entra sin necesitar el código.</p>
    <div class="mpname"><label for="n-name">Tu nombre</label><input id="n-name" maxlength="14" value="${esc(nm)}" placeholder="Tu nombre"></div>
    <div id="publist" class="mplist" aria-live="polite">${sk}</div></div>`;
  mpOpen(mpShell('rooms','Salas abiertas',body,`<button class="btn" onclick="showPublicRooms()">${mi('dice')}Actualizar</button><button class="btn primary" onclick="showNetMenu()"><kbd class="fjk on">Esc</kbd>Volver</button>`));
  (NETT.list?NETT.list():Promise.reject()).then(rows=>{
    const el=$('#publist');if(!el)return;
    rows=(Array.isArray(rows)?rows:[]).filter(r=>r&&/^[A-Z0-9]{4,8}$/.test(r.code)&&(+r.n)<(+r.mx));
    el.innerHTML=rows.length?rows.map((r,i)=>{const n=(+r.n)||1,mx=(+r.mx)||4,h=netEsc(String(r.host_name||'Anfitrión').slice(0,14));
      return `<div class="mproom" style="--i:${i}"><span class="mphx">${h[0]?h[0].toUpperCase():'?'}</span><span class="mprt"><b>Sala de ${h}</b><small>${netEsc(r.code)} · ${n} de ${mx} jugadores</small><span class="mpseatp">${Array.from({length:mx},(_,j)=>`<i class="${j<n?'on':''}"></i>`).join('')}</span></span><button class="btn primary" onclick="netJoin('${r.code}',$('#n-name').value)">Unirse</button></div>`;}).join('')
      :`<div class="mpempty">${mpIco('door')}<b>No hay salas abiertas ahora</b><small>Crea una y márcala como pública para que aparezca aquí.</small><button class="fjbtn" onclick="showNetMenu()">Crear una sala</button></div>`;
  }).catch(()=>{const el=$('#publist');if(el)el.innerHTML='<p class="mperr">No se pudo cargar la lista. Revisa tu conexión y pulsa Actualizar.</p>';});
}
/* «conectando»: hexágono que gira mientras se crea la sala o se entra a una */
function mpBusy(title,sub,cancel,guest){
  const html=mpShell('busy',title,`<div class="mpbusy"><span class="mpspin" aria-hidden="true"><i></i><i></i><i></i></span><p>${sub}</p></div>`,
    cancel?`<button class="btn" ${guest?'data-local':'onclick'}="${cancel}">Cancelar</button>`:'');
  if(guest){netGuestModal(html);$('#modal').classList.add('fjs');setTimeout(fjMark,0);}else mpOpen(html);
}
function mpSeats(host){
  const tag=NET.role==='guest'?netTag(NET.id,NET.code):null,out=[];
  for(let s=0;s<NETMAX;s++){
    const r=NET.roster.find(x=>x.seat===s),c=PCOL[s]||'#888';
    if(!r){out.push(`<li class="mpseat ai" style="--pc:${c}"><span class="mphx">IA</span><span class="mpst"><b>Asiento libre</b><small>Lo ocupará un rival de la IA</small></span></li>`);continue;}
    const me=r.tag?r.tag===tag:r.id===NET.id,key=(r.id||r.tag||'')+':'+s,nw=!MPSEEN.has(key);MPSEEN.add(key);
    out.push(`<li class="mpseat${nw?' join':''}" style="--pc:${c}"><span class="mphx">${netEsc((r.name||'?')[0].toUpperCase())}</span><span class="mpst"><b>${netEsc(r.name)}${me?' (tú)':''}</b><small>${r.seat===0?'Anfitrión':(r.online?'Conectado':'Sin conexión')}</small></span>${r.seat!==0?`<span class="mpdot ${r.online?'on':''}" aria-hidden="true"></span>`:''}${host&&r.id&&r.id!==NET.id?`<button class="fjbtn mpkick" onclick="netKick('${netEsc(r.id)}')">Expulsar</button>`:''}</li>`);
  }
  return `<ol class="mpseats">${out.join('')}</ol>`;
}
const mpCode=c=>`<div class="mpcode" aria-label="Código ${c}">${String(c).split('').map((ch,i)=>`<i style="--i:${i}">${ch}</i>`).join('')}</div>`;
function showLobby(){
  if(NET.role!=='host'||!NET.lobby)return;
  NET.inLobby=true;
  const link=netLink();
  const body=`<div class="mpgrid lobby"><div class="mpmain">
     <span class="mpk">Código de la sala</span>${mpCode(NET.code)}
     <p class="mplead">Comparte el código o el enlace. Tus amigos pueden entrar desde el computador o el teléfono.</p>
     <div class="mpshare"><button class="fjbtn" onclick="netCopy('${NET.code}')">Copiar código</button><button class="fjbtn" onclick="netCopy('${link}')">Copiar enlace</button><button class="fjbtn on" onclick="netShare()">Invitar</button></div>
     ${fjYN('Sala pública',NET.pub,'netSetPub(true);showLobby()','netSetPub(false);showLobby()','Aparece en «Salas abiertas» para unirse sin código.')}
    </div>
    <div class="mpside"><h3 class="fjh">Jugadores <small>${NET.roster.length} de ${NETMAX}</small></h3>${mpSeats(true)}</div></div>`;
  mpOpen(mpShell('lobby','Sala '+NET.code,body,`<button class="btn mpdanger" onclick="netLeave()">Cerrar sala</button><button class="btn primary mpcta" onclick="NET.inLobby=false;showStart()">Configurar e iniciar</button>`));
}
function showGuestLobby(){
  if(NET.role!=='guest'||NET.started)return;
  clearInterval(NET.hello);
  const body=`<div class="mpgrid lobby"><div class="mpmain"><span class="mpk">Estás dentro de la sala</span>${mpCode(NET.code)}
     <div class="mpwait"><span class="mpspin sm" aria-hidden="true"><i></i><i></i><i></i></span><p>Esperando a que el anfitrión configure e inicie la partida.</p></div></div>
    <div class="mpside"><h3 class="fjh">Jugadores <small>${NET.roster.length} de ${NETMAX}</small></h3>${mpSeats(false)}</div></div>`;
  netGuestModal(mpShell('lobby','Sala '+NET.code,body,`<button class="btn mpdanger" data-local="netLeave()">Salir de la sala</button>`));
  $('#modal').classList.add('fjs');setTimeout(fjMark,0);
}
