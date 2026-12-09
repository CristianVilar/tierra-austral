/* ===================== Menú «Fiordo»: inicio y ajustes ===================== */
let HUBTAB='play',SETTAB=null;
{const mb=document.getElementById('mbar'),bw=document.querySelector('main.boardwrap');if(mb&&bw)bw.appendChild(mb);}
function hubTab(t){HUBTAB=t;if(t==='prog')showProgress();}
const FJTRI='<svg class="fjtri" width="14" height="18" viewBox="0 0 14 18" aria-hidden="true"><path d="M1 1l12 8-12 8z"/></svg>';
function fjArt(){
  return `<svg class="fjart fjpc" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
   <defs><linearGradient id="fjsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07111B"/><stop offset=".46" stop-color="#0E2738"/><stop offset=".62" stop-color="#2B3448"/><stop offset=".63" stop-color="#0B1D2A"/><stop offset="1" stop-color="#08131C"/></linearGradient></defs>
   <rect width="1440" height="900" fill="url(#fjsk)"/>
   <ellipse class="fjaur" cx="980" cy="210" rx="520" ry="60" fill="#5FE0B0" opacity=".16" transform="rotate(-8 980 210)"/>
   <ellipse class="fjaur b" cx="1060" cy="250" rx="380" ry="26" fill="#9FF0D0" opacity=".14" transform="rotate(-10 1060 250)"/>
   <circle cx="1120" cy="560" r="90" fill="#F0A64A" opacity=".22"/><circle cx="1120" cy="560" r="44" fill="#F6C27A" opacity=".55"/>
   <path d="M0 560L130 430 230 500 380 360 520 480 640 400 760 520 880 380 1010 470 1130 330 1270 450 1440 380V567H0z" fill="#1B3346"/>
   <path d="M380 360l40 40-28-8-22 20zM1130 330l46 52-30-12-26 22zM880 380l34 40-24-6z" fill="#D9EAF0" opacity=".85"/>
   <path d="M0 567L180 470 300 530 460 440 600 520 740 470 900 540 1040 480 1200 540 1320 500 1440 530V567z" fill="#132636"/>
   <path d="M0 567h1440v6H0z" fill="#F0A64A" opacity=".25"/>
   <path d="M0 573L180 650 300 600 460 690 600 610 740 660 900 590 1040 650 1200 590 1320 630 1440 600V573z" fill="#132636" opacity=".35"/>
   <g opacity=".9"><path d="M1040 700l46-26 46 26v52l-46 26-46-26z" fill="#1F3B2C"/><path d="M1040 752l46 26 46-26v12l-46 26-46-26z" fill="#0E1F16"/><rect x="1078" y="690" width="14" height="22" fill="#D9C08A"/><path d="M1074 690l11-12 11 12z" fill="#B5443A"/></g>
  </svg>
  <svg class="fjart fjtel" viewBox="0 0 390 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
   <defs><linearGradient id="fjsk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07111B"/><stop offset=".64" stop-color="#0E2738"/><stop offset=".92" stop-color="#2B3448"/><stop offset=".93" stop-color="#0B1D2A"/><stop offset="1" stop-color="#08131C"/></linearGradient></defs>
   <rect width="390" height="330" fill="url(#fjsk2)"/>
   <ellipse class="fjaur" cx="250" cy="120" rx="220" ry="26" fill="#5FE0B0" opacity=".18" transform="rotate(-10 250 120)"/>
   <g transform="translate(0 -40)">
    <circle cx="300" cy="330" r="46" fill="#F0A64A" opacity=".25"/><circle cx="300" cy="330" r="22" fill="#F6C27A" opacity=".6"/>
    <path d="M0 345L50 280 90 312 150 240 205 300 255 250 300 300 345 260 390 290V346H0z" fill="#1B3346"/>
    <path d="M150 240l18 20-12-3-10 9zM255 250l16 18-10-3z" fill="#D9EAF0" opacity=".85"/>
    <path d="M0 346L70 300 130 330 200 290 270 325 330 300 390 320V346z" fill="#132636"/>
    <rect y="346" width="390" height="40" fill="#0B1D2A"/><rect y="346" width="390" height="3" fill="#F0A64A" opacity=".25"/>
   </g>
  </svg>`;
}
function fjItem(lb,fn,o){o=o||{};
  return `<button class="fjmi${o.on?' on':''}${o.cls?' '+o.cls:''}" onclick="${fn}"${o.on?' aria-describedby="fjsub0"':''}><span class="fjbar" aria-hidden="true"></span><span class="fjtx"><span class="fjlb">${lb}</span>${o.x?` <small class="fjx">${o.x}</small>`:''}${o.sub?`<span class="fjsub"${o.on?' id="fjsub0"':''}>${o.sub}</span>`:''}</span>${o.on?FJTRI:''}</button>`;
}
function showMenu(){
  if(NET.role){landHide();if(NET.role==='host'&&NET.lobby&&!NET.started)showLobby();else showRoomMenu();return;}
  closeModal();
  const l=document.getElementById('land');if(!l){return;}
  const sv=saveInfo(),dk=todayKey(),dd=(LS.get('ta-daily',{})||{})[dk],st=loadStats(),L=plLevel(),u=AUTH.user,ig=inGame();
  if(ig)setMenuPause(true);
  LANDM='hub';
  l.classList.add('on');document.body.classList.add('landon');
  const li=$('#landin');li.className='landin hubm fjm';
  let items='';
  if(ig)items+=fjItem('Continuar','landHide()',{on:1,sub:`Turno ${G.turn||1} · la partida está en pausa`});
  else if(sv)items+=fjItem('Continuar','resumeGame()',{on:1,sub:`Turno ${sv.turn} · ${esc(niceCase(sv.names[0])||'Tú')} y ${Math.max(0,sv.names.length-1)} rivales`});
  else items+=fjItem('Jugar','showStart()',{on:1,sub:'Partida rápida: elige mapa, rivales y dificultad'});
  if(ig||sv)items+=fjItem('Nueva partida','showStart()');
  items+=fjItem('Campaña','showCampaign()',{x:`${campDone()} / ${CAMP.length}`});
  items+=fjItem('Partida diaria','startDaily()',{x:dd?(dd.won?'Ganada':'Jugada hoy'):''});
  items+=fjItem('Multijugador','showNetMenu()',{x:u?'':'Requiere cuenta'});
  items+=fjItem('Progreso','showProgress()');
  items+=fjItem('Ajustes',"showSettings('board')");
  items+=fjItem('Tutorial','playTutorial()');
  const ach=ACH.filter(a=>st.ach[a.id]).length;
  const nm=PNAME?esc(PNAME):'Jugador';
  const cont=ig?'landHide()':sv?'resumeGame()':'';
  const plist=ig?G.players.map((p,i)=>[niceCase(p.name),PCOL[i]]):sv?sv.names.map((n,i)=>[niceCase(n),PCOL[i]]):[];
  const aside=cont?`<aside class="fjsave" aria-label="${ig?'Partida en curso':'Partida guardada'}"><button class="fjsv" onclick="${cont}">
     <span class="fjthumb" aria-hidden="true" style="background-image:url(/assets/partida-mesa.jpg)"></span>
     <span class="fjsvb"><span class="fjsvh"><b>${ig?'Partida en curso':'Partida guardada'}</b><span>${ig?`Turno ${G.turn||1}`:fmtDate(sv.at)}</span></span>
     <span class="fjpl">${plist.map(([n,c])=>`<span><i style="background:${c}"></i>${esc(n)}</span>`).join('')}</span>
     <span class="fjhint"><kbd class="fjk on">Enter</kbd>para continuar</span></span></button></aside>`:'';
  li.innerHTML=`<div class="fj">
   ${fjArt()}<div class="fjshade" aria-hidden="true"></div>
   <header class="fjtop">
    <div class="fjbrand"><h1><img class="fjlogo" data-logo="1" src="${logoSrc()}" width="760" height="253" alt="${logoAlt()}"></h1><p class="fjtag">Construye, comercia y conquista el fin del mundo.</p></div>
    <div class="fjside"><button class="fjme" onclick="showSettings('acct')" aria-label="${nm}, nivel ${L.lv}. Nombre, cuenta e idioma">
     <span class="fjmt"><b>${nm}</b><span>Nivel ${L.lv} · ${st.games||0} partidas · ${st.wins||0} victorias</span><span class="fjxp" title="${L.max?'Nivel máximo alcanzado':L.left+' de experiencia para el nivel '+(L.lv+1)}"><i style="width:${L.pct}%"></i></span></span>
     ${avatarHTML(58)}<span class="fjlv">Nivel ${L.lv}</span></button>
    ${u?'':`<p class="fjguest fjg2">Modo invitado: tu progreso queda solo en este dispositivo. <button class="fjlink" onclick="showLogin()">Iniciar sesión</button></p>`}</div>
   </header>
   <nav class="fjnavm" aria-label="Menú principal">${items}
    ${u?'':`<p class="fjguest">Modo invitado: tu progreso queda solo en este dispositivo. <button class="fjlink" onclick="showLogin()">Iniciar sesión</button></p>`}
   </nav>
   ${aside}
   <footer class="fjfoot">
    ${isStandalone()?'':`<button onclick="installApp()">Instalar app</button>`}
    <span class="fjver"><span>v${APPVER} · versión de prueba de diseño</span></span>
   </footer>
  </div>
  <nav class="fjtabs" aria-label="Secciones"><button onclick="showProgress()">${mi('trophy')}<span>Progreso</span></button><button onclick="showSettings('board')">${mi('gear')}<span>Ajustes</span></button></nav>`;
  {const nv=li.querySelector('nav.fjtabs'),old=document.getElementById('h2nav');if(old)old.remove();if(nv){nv.id='h2nav';document.body.appendChild(nv);}}
  l.scrollTop=0;
  if(SETTAB)showSettings(SETTAB);
}
function showProgress(){
  const st=loadStats();
  openModal(`<h2>Tu progreso</h2>
   <div class="h2stat">${hexStat(st.games,'Partidas')}${hexStat(st.wins,'Victorias')}${hexStat(ACH.filter(a=>st.ach[a.id]).length+'/'+ACH.length,'Logros')}</div>
   <div class="h2rows">
    ${h2row('users','Perfil y marcador','Contra tus amigos','showProfile()')}
    ${h2row('trophy','Estadísticas y logros','Récords y medallas','showStats()')}
    ${h2row('list','Reglas y costos','Referencia rápida','showRules()')}
    ${isStandalone()?'':h2row('install','Instalar app','Juega a pantalla completa y sin conexión','installApp()')}
   </div>
   <div class="mact"><button class="btn primary" onclick="showMenu()">Volver</button></div>`);
}
const FJTABS={board:'Juego',look:'Apariencia',sound:'Sonido',a11y:'Accesibilidad',acct:'Cuenta'};
function setX(tab,fn){SETTAB=tab;fn();if(!$('#land.on'))showSettings(tab);}
function fjCyc(lb,opts,i,desc){
  const n=opts.length,p=opts[(i-1+n)%n],q=opts[(i+1)%n];
  return `<div class="fjr"><div class="fjrl"><b>${lb}</b>${desc?`<small>${desc}</small>`:''}</div><div class="fjcy" role="group" aria-label="${lb}"><button aria-label="Anterior: ${p[0]}" onclick="${p[1]}">‹</button><b aria-live="polite">${opts[i][0]}</b><button aria-label="Siguiente: ${q[0]}" onclick="${q[1]}">›</button></div></div>`;
}
const fjRow=(lb,c,desc)=>`<div class="fjr"><div class="fjrl"><b>${lb}</b>${desc?`<small>${desc}</small>`:''}</div><div class="fjrc">${c}</div></div>`;
const fjYN=(lb,on,fnOn,fnOff,desc)=>fjCyc(lb,[['Sí',fnOn],['No',fnOff]],on?0:1,desc);
const fjH=t=>`<h3 class="fjh">${t}</h3>`;
function fjLook(){
  const net=typeof NET!=='undefined'&&NET.role,seat=net?0:Math.min(STYSEAT,5),civ=styOf(seat).t,rnd=!net&&styRnd();
  setTimeout(civ3dMount,260);
  const tabs=net||rnd?'':`<div class="civp" role="group" aria-label="Jugador">${[0,1,2,3,4,5].map(i=>`<button class="btn${i===seat?' on':''}" data-seat="${i}" onclick="setStySeat(${i})" aria-pressed="${i===seat}"><span class="sw" style="background:${PCOL[i]}"></span>${i===0?'Tú':'J'+(i+1)}</button>`).join('')}</div>`;
  const list=`<div class="fjcv" role="group" aria-label="Civilización">${Object.keys(STYN).map(id=>`<button class="btn${civ===id?' on':''}" data-civ="${id}" onclick="setCiv(${seat},'${id}')" aria-pressed="${civ===id}">${STYN[id]}</button>`).join('')}</div>`;
  const ti=Math.max(0,THEMES.findIndex(t=>t[0]===THEME));
  const rob=[['Ladrón',"setRobSkin('thief');showSettings('look')"],['Puma',"setRobSkin('puma');showSettings('look')"],['Original',"setRobSkin('ori');showSettings('look')"]];
  const rows=fjRow('Tu color',`<div class="fjsw" role="group" aria-label="Tu color">${MYCOLS.map((c,i)=>`<button class="${i===MYCOL?'on':''}" style="background:${c[1]}" onclick="setMyColor(${i})" aria-label="${c[0]}" aria-pressed="${i===MYCOL}"></button>`).join('')}</div>`,CBP.on?'Con el modo daltonismo se usan colores especiales.':'')
    +fjCyc('Tema del tablero',THEMES.map(t=>[t[1],`setTheme('${t[0]}')`]),ti)
    +fjCyc('Ficha del ladrón',rob,ROBSKIN==='puma'?1:ROBSKIN==='ori'?2:0,'Solo cambia su aspecto y su nombre.')
    +(net?'':fjCyc('Rivales de la IA',[['Los que elijo','setStyRnd(false)'],['Al azar','setStyRnd(true)']],rnd?1:0,rnd?'Cada rival recibe una civilización al azar en cada partida.':'Elige arriba la civilización de cada rival.'))
    +fjYN('Iniciales sobre construcciones',MARKS,'setMarks(true)','setMarks(false)','La inicial de cada jugador sobre sus pueblos y castillos en 3D.');
  return `<div class="civw fjlook"><section class="fjcivs" aria-labelledby="fjh-civ"><div class="fjch"><h3 class="fjh" id="fjh-civ">Civilización</h3><span>Pueblos, castillos y senderos</span></div>${tabs}${list}<div class="fjrows">${rows}</div></section>${civPv(civ)}</div>`;
}
function fjTbEdge(n){const w=n&&n.parentNode;if(!w)return;const m=n.scrollWidth-n.clientWidth;w.classList.toggle('cl',n.scrollLeft>4);w.classList.toggle('cr',m>4&&n.scrollLeft<m-4);}
function showSettings(tab){
  if(tab==='layout')tab='board';
  const keep=SETTAB===tab&&$('#sbody')?$('#sbody').scrollTop:0;
  SETTAB=tab=FJTABS[tab]?tab:'board';
  let body='';
  if(tab==='board')body=fjCyc('Vista del tablero',[['2D',"setX('board',()=>setView('2d'))"],['3D (beta)',"setX('board',()=>setView('3d'))"]],view3d()?1:0,'Plano para jugar rápido o en relieve.')
    +fjCyc('Estilo del mapa 2D',[['Clásico',"setX('board',()=>setSkin(''))"],['Antiguo',"setX('board',()=>setSkin('old'))"]],MAPSKIN==='old'?1:0,'Clásico o mapa antiguo de navegante.')
    +fjCyc('Disposición en partida',[['Pantalla completa',"setX('board',()=>setCompact(true))"],['Clásica',"setX('board',()=>setCompact(false))"]],isCompact()?0:1,'Pantalla completa: el tablero ocupa todo con los controles encima.')
    +fjH('Partidas en línea')
    +[['chat','Chat y reacciones','Botón de chat y mensajes de la sala.'],['alert','Aviso de turno','Sonido y título de la pestaña cuando te toca.'],['vib','Vibración','Vibra el teléfono al empezar tu turno.'],['notif','Notificación del sistema','Avisa cuando te toca y la pestaña está en segundo plano.']].map(o=>fjYN(o[1],OPT[o[0]],`setOpt('${o[0]}',true)`,`setOpt('${o[0]}',false)`,o[2])).join('');
  if(tab==='look')body=fjLook();
  if(tab==='sound')body=fjYN('Efectos de sonido',SND.on,"if(!SND.on)toggleSound();showSettings('sound')","if(SND.on)toggleSound();showSettings('sound')",'Dados, construcciones y tratos.')
    +fjRow('Volumen de efectos',`<input type="range" min="0" max="100" value="${Math.round((SND.vol??.6)*100)}" oninput="setVol(this.value)" aria-label="Volumen de efectos">`)
    +fjYN('Música',MUS.on,"if(!MUS.on)toggleMusic();showSettings('sound')","if(MUS.on)toggleMusic();showSettings('sound')",'Música ambiente durante la partida.')
    +fjRow('Volumen de música',`<input type="range" min="0" max="100" value="${Math.round((MUS.vol??.35)*100)}" oninput="setMVol(this.value)" aria-label="Volumen de música">`)
    +fjYN('Dejar sonar otras apps',AMIX.on,"setAmix(true);showSettings('sound')","setAmix(false);showSettings('sound')",'La música, los videos o los podcasts de otras apps siguen sonando mientras juegas. En iPhone, el juego se calla con el modo silencio.');
  if(tab==='a11y')body=fjYN('Letra grande',OPT.big,"setOpt('big',true)","setOpt('big',false)",'Agranda textos y botones de los paneles.')
    +fjYN('Alto contraste',OPT.hc,"setOpt('hc',true)","setOpt('hc',false)",'Fondo negro, textos blancos y bordes marcados.')
    +fjYN('Modo daltonismo',CBP.on,"setPalette(true);showSettings('a11y')","setPalette(false);showSettings('a11y')",'Colores y símbolos que se distinguen sin depender del color.');
  if(tab==='acct'){const lk=Object.keys(LANGS);
    body=fjCyc('Idioma',lk.map(k=>[LANGS[k],`SETTAB='acct';setLang('${k}');showMenu()`]),Math.max(0,lk.indexOf(LANG)),'Textos del juego.')
    +fjRow('Nombre',`<button class="fjbtn" onclick="SETTAB=null;showWelcome()">Cambiar</button>`,`${PNAME?esc(PNAME):'Sin nombre'} · máximo 14 caracteres.`)
    +fjRow('Cuenta',AUTH.user?`<button class="fjbtn" onclick="SETTAB=null;showAccount()">Ver cuenta</button>`:`<button class="fjbtn on" onclick="SETTAB=null;showLogin()">Iniciar sesión</button>`,AUTH.user?esc(AUTH.user.email||'Conectado'):'Modo invitado: el progreso queda en este dispositivo.')
    +(isStandalone()?'':fjRow('Instalar app',`<button class="fjbtn" onclick="SETTAB=null;installApp()">Instalar</button>`,'Pantalla completa y sin conexión.'));}
  const tk=Object.keys(FJTABS);
  openModal(`<div class="fjset" data-tab="${tab}"><header class="fjsh"><div class="fjst"><img src="/assets/logo-mark.svg" width="48" height="52" alt="Tierra Austral"><h2>Ajustes</h2></div>
    <button class="fjx" onclick="SETTAB=null;closeModal()" aria-label="Cerrar ajustes"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2"/></svg></button>
    <div class="fjtbw"><nav class="fjtb" role="tablist" aria-label="Secciones" onscroll="fjTbEdge(this)"><kbd class="fjk">Q</kbd>${tk.map(k=>`<button role="tab" aria-selected="${k===tab}" class="${k===tab?'on':''}" onclick="showSettings('${k}')">${FJTABS[k]}</button>`).join('')}<kbd class="fjk">E</kbd></nav><button class="fjar l" tabindex="-1" aria-hidden="true" onclick="this.parentNode.querySelector('.fjtb').scrollBy({left:-160,behavior:'smooth'})">‹</button><button class="fjar r" tabindex="-1" aria-hidden="true" onclick="this.parentNode.querySelector('.fjtb').scrollBy({left:160,behavior:'smooth'})">›</button></div></header>
   <div class="fjsb" id="sbody" role="tabpanel">${body}</div>
   <div class="mact fjsf"><span class="fjkh"><kbd class="fjk">Q</kbd><kbd class="fjk">E</kbd>Cambiar sección</span><button class="btn primary" onclick="SETTAB=null;closeModal()"><kbd class="fjk on">Esc</kbd>Volver</button></div></div>`,true);
  $('#modal').classList.add('fjs');
  const sb=$('#sbody');if(sb)sb.scrollTop=keep;
  const on=document.querySelector('.fjtb button.on'),tb=document.querySelector('.fjtb');
  if(tb){if(on&&tb.scrollWidth>tb.clientWidth){tb.style.scrollBehavior='auto';tb.scrollLeft=on.offsetLeft-(tb.clientWidth-on.offsetWidth)/2;tb.style.scrollBehavior='';}fjTbEdge(tb);requestAnimationFrame(()=>fjTbEdge(tb));}
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target,typing=t&&t.matches&&t.matches('input:not([type=range]),textarea,select,[contenteditable]');
  if(typing)return;
  const m=document.querySelector('#modal.open.fjs');
  if(m){
    if(e.key==='Escape'){e.preventDefault();SETTAB=null;closeModal();return;}
    if(e.key==='q'||e.key==='Q'||e.key==='e'||e.key==='E'){const k=Object.keys(FJTABS),i=k.indexOf(SETTAB);if(i<0)return;e.preventDefault();showSettings(k[(i+(/e/i.test(e.key)?1:k.length-1))%k.length]);}
    return;
  }
  if(document.querySelector('#modal.open')||!landOpen()||LANDM!=='hub'||!document.querySelector('#landin.fjm'))return;
  if(e.key==='Escape'){e.preventDefault();showSettings('board');return;}
  if(e.key==='p'||e.key==='P'){e.preventDefault();showProgress();return;}
  if(e.key==='Enter'&&!(t&&t.closest&&t.closest('button'))){const b=document.querySelector('.fjmi.on');if(b){e.preventDefault();b.click();}return;}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){const bs=[...document.querySelectorAll('.fjmi')];if(!bs.length)return;e.preventDefault();
    const i=bs.indexOf(document.activeElement);bs[i<0?0:(i+(e.key==='ArrowDown'?1:bs.length-1))%bs.length].focus();}
});
