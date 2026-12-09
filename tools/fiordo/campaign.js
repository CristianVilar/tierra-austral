/* ===================== Campaña: pantalla completa con un hexágono por capítulo ===================== */
const CPINFO=[
  {r:'I',t:'Costa remota',d:'Los primeros pasos en una costa sin explorar: aprende a fundar, comerciar y crecer.',c:'#5FE0B0'},
  {r:'II',t:'Tierras del sur',d:'Pampas, mercados y rivales que negocian fuerte. Cada recurso cuenta.',c:'#F0A64A'},
  {r:'III',t:'Rumbo al Cabo',d:'Mares bravos, islas lejanas y clima extremo en el camino al fin del mundo.',c:'#7CC4F0'},
  {r:'IV',t:'Gran Austral',d:'Seis jugadores y todas las variantes a la vez: la prueba final.',c:'#F07A5A'}];
let CPV={ch:null,sel:null};
const DIFN={easy:'fácil',normal:'normal',hard:'difícil'};
function cpChState(k,c){const ch=CAMPCH[k],n=CAMP.slice(ch.from,ch.to).filter((m,i)=>c.done[ch.from+i]).length,open=campOpen(ch.from,c)||n>0;
  return{n,tot:ch.to-ch.from,open,full:n===ch.to-ch.from};}
const cpHex=(inner,cls='')=>`<span class="cphx ${cls}"><span class="cphb"></span><span class="cphi">${inner}</span></span>`;
const cpLock='<svg class="cplk" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const cpCheck='<svg class="cpck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"/></svg>';
function cpMissionDetail(i,c){
  const m=CAMP[i],open=campOpen(i,c),done=c.done[i],r=m.rules||{};
  const ds=[...new Set(m.diff)].map(x=>DIFN[x]||x),vars=[r.events&&'Eventos',r.wx&&'Clima',r.expansion&&'Islas lejanas',r.upg&&'Mejoras de ciudad',r.fac&&'Facciones',r.obj&&'Misiones secretas',r.auc&&'Subasta',r.wild&&'Tierras salvajes',r.pers&&'Rivales con personalidad',r.nop&&'Sin puertos'].filter(Boolean);
  const mp=(MAPNAMES[m.map||'balanced']||'').replace(/\s*\(.*$/,'');
  return `<div class="cpd" style="--d:${i}">
    <span class="cpdn">Misión ${i+1}</span><h3>${esc(m.n)}</h3><p>${esc(m.d)}</p>
    <dl class="cpst"><div><dt>Meta</dt><dd>${r.target||10}<small> puntos</small></dd></div><div><dt>Rivales</dt><dd>${m.bots}<small> ${ds.join(' y ')}</small></dd></div><div><dt>Mapa</dt><dd class="sm">${esc(mp)}</dd></div>${done?`<div><dt>Tu mejor marca</dt><dd>${c.best[i]}<small> rondas</small></dd></div>`:''}</dl>
    ${vars.length?`<div class="cpvars">${vars.map(v=>`<span>${v}</span>`).join('')}</div>`:''}
    <div class="cpgo">${open?`<button class="btn primary cpplay" onclick="startCampaign(${i})">${done?'Repetir misión':'Jugar misión'}<kbd class="fjk on">Enter</kbd></button>`:`<span class="cplocked">${cpLock}Gana la misión anterior para desbloquearla.</span>`}</div></div>`;
}
function showCampaign(ch,sel){
  const c=loadCamp(),tot=campDone(),pct=Math.round(tot/CAMP.length*100);
  if(ch===undefined)ch=null;CPV.ch=ch;
  let body;
  if(ch===null){
    body=`<div class="cphexes">${CAMPCH.map((x,k)=>{const s=cpChState(k,c),I=CPINFO[k]||{};
      const pips=Array.from({length:s.tot},(_,j)=>`<i class="${c.done[x.from+j]?'on':''}"></i>`).join('');
      return `<button class="cph ${s.open?'':'lock'} ${s.full?'full':''}" style="--i:${k};--cc:${I.c}" ${s.open?`onclick="cpOpenCh(${k},this)"`:'aria-disabled="true"'} aria-label="${esc(x.n)}: ${s.n} de ${s.tot} misiones${s.open?'':'. Bloqueado'}">
        ${cpHex(`<span class="cpr">${I.r}</span>${s.open?'':cpLock}`,s.full?'full':'')}
        <span class="cpt">${esc(I.t||x.n)}</span>
        <span class="cpp">${pips}</span>
        <span class="cps">${s.full?`${cpCheck}Completo`:s.open?(s.n?`${s.n} de ${s.tot} misiones`:'Nuevo'):esc(x.lockTxt||'Bloqueado')}</span></button>`;}).join('')}</div>`;
  }else{
    const x=CAMPCH[ch],I=CPINFO[ch]||{},s=cpChState(ch,c);
    const ids=Array.from({length:s.tot},(_,j)=>x.from+j);
    if(sel==null||sel<x.from||sel>=x.to)sel=ids.find(i=>campOpen(i,c)&&!c.done[i])??ids.filter(i=>campOpen(i,c)).pop()??x.from;
    CPV.sel=sel;
    body=`<div class="cpch" style="--cc:${I.c}">
      <aside class="cpca">${cpHex(`<span class="cpr">${I.r}</span>`,s.full?'full':'')}<span class="cpcn">Capítulo ${I.r}</span><h3>${esc(I.t)}</h3><p>${esc(I.d)}</p>
        <div class="cpbar"><span style="width:${s.n/s.tot*100}%"></span></div><small>${s.n} de ${s.tot} misiones completadas</small></aside>
      <ol class="cppath">${ids.map((i,j)=>{const o=campOpen(i,c),d=c.done[i];
        return `<li style="--j:${j}"><button class="cpm ${d?'done':o?'open':'lock'} ${i===sel?'sel':''}" onclick="cpSel(${i})" aria-pressed="${i===sel}">${cpHex(d?cpCheck:o?`<b>${i+1}</b>`:cpLock)}<span class="cpmt"><b>${esc(CAMP[i].n)}</b><small>${d?`${c.best[i]} rondas`:o?'Disponible':'Bloqueada'}</small></span></button></li>`;}).join('')}</ol>
      <section class="cpdw" id="cpdw" aria-live="polite">${cpMissionDetail(sel,c)}</section></div>`;
  }
  openModal(`<div class="fjset fjcp" data-v="${ch===null?'all':'ch'}"><header class="fjsh"><div class="fjst"><img src="/assets/logo-mark.svg" width="48" height="52" alt="Tierra Austral"><h2>Campaña</h2></div>
    <div class="cptot"><span><b>${tot}</b> / ${CAMP.length} misiones</span><span class="cpbar"><span style="width:${pct}%"></span></span></div>
    <button class="fjx" onclick="closeModal()" aria-label="Cerrar campaña"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2"/></svg></button></header>
   <div class="fjsb cpbody" id="sbody">${body}</div>
   <div class="mact fjsf">${ch===null?`<span class="fjkh">Elige un capítulo</span><button class="btn primary" onclick="showMenu()"><kbd class="fjk on">Esc</kbd>Volver</button>`
     :`<span class="fjkh"><kbd class="fjk">↑</kbd><kbd class="fjk">↓</kbd>Elegir misión</span><button class="btn" onclick="cpBack()"><kbd class="fjk">Esc</kbd>Capítulos</button>`}</div></div>`,true);
  $('#modal').classList.add('fjs');
}
function cpOpenCh(k,el){
  const root=document.querySelector('.fjcp');
  if(!root||matchMedia('(prefers-reduced-motion: reduce)').matches){showCampaign(k);return;}
  root.classList.add('leaving');if(el)el.classList.add('picked');
  setTimeout(()=>showCampaign(k),330);
}
function cpBack(){const root=document.querySelector('.fjcp');if(!root||matchMedia('(prefers-reduced-motion: reduce)').matches){showCampaign(null);return;}
  root.classList.add('leaving-ch');setTimeout(()=>showCampaign(null),230);}
function cpSel(i){
  const c=loadCamp();CPV.sel=i;
  document.querySelectorAll('.cpm').forEach(b=>{const on=b.getAttribute('onclick')===`cpSel(${i})`;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on);});
  const w=$('#cpdw');if(w){w.innerHTML=cpMissionDetail(i,c);if(matchMedia('(max-width:760px)').matches)w.scrollIntoView({behavior:'smooth',block:'nearest'});}
}
function cpKey(e){
  if(e.key==='Escape'){e.preventDefault();if(CPV.ch!==null)cpBack();else showMenu();return true;}
  if(CPV.ch===null)return false;
  const x=CAMPCH[CPV.ch];
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=Math.min(x.to-1,Math.max(x.from,CPV.sel+(e.key==='ArrowDown'?1:-1)));cpSel(n);
    const b=document.querySelector('.cpm.sel');if(b)b.focus({preventScroll:false});return true;}
  if(e.key==='Enter'){const b=document.querySelector('.cpplay');if(b&&!(e.target&&e.target.closest&&e.target.closest('button')&&!e.target.classList.contains('cpm'))){e.preventDefault();b.click();}return true;}
  return false;
}
