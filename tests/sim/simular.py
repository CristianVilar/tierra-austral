#!/usr/bin/env python3
"""Simula partidas completas entre bots (velocidad instantánea) y guarda estadísticas en JSON.
Uso: python3 tests/sim/simular.py <pagina> <n_partidas> <jugadores> <dificultades,separadas,por,coma> <salida.json>
Ej.: python3 tests/sim/simular.py pruebadiseno 200 4 normal,normal,normal,normal /tmp/s4.json"""
import subprocess,time,json,sys,os
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
page,n,np_,diffs,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4].split(','),sys.argv[5]
srv=subprocess.Popen(['python3','-m','http.server',os.environ.get('PORT','8797')],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
JS="""async([np,diffs])=>{landHide();window.showWin=()=>{};window.render=()=>{};
const PIP={2:1,3:2,4:3,5:4,6:5,8:5,9:4,10:3,11:2,12:1};
const gain=[];const _p=produce;window.produce=function(s){const before=G.players.map(p=>({...p.res}));const r=_p.apply(this,arguments);
  G.players.forEach((p,i)=>{gain[i]=gain[i]||{};for(const k in p.res){const d=p.res[k]-(before[i][k]||0);if(d>0)gain[i][k]=(gain[i][k]||0)+d;}});return r;};
let sevens=0,pips=null;const pipsNow=()=>G.players.map(p=>{let s=0,types={};for(const h of H){if(!h.num)continue;for(const v of h.v)if(V[v].b&&V[v].b.owner===p.id){s+=PIP[h.num]||0;types[h.type]=1;}}return {pips:s,tipos:Object.keys(types).length};});
const _r=rollDice;window.rollDice=function(){if(!pips)pips=pipsNow();const s=_r.apply(this,arguments);if(s===7)sevens++;return s;};
launch({name:'A',bots:np,speed:0,spectate:true,rules:{},diff:diffs});SPEED=0;
const t0=performance.now();
while(!G.over&&performance.now()-t0<60000){await new Promise(r=>setTimeout(r,20));}
const br=G.players.map(p=>{let pu=0,ci=0;for(const v of V)if(v.b&&v.b.owner===p.id){if(v.b.type==='c')ci++;else pu++;}
  return {pueblos:pu,castillos:ci,sendero:G.lr===p.id,guardia:G.la===p.id,cartasVP:p.dev.filter(c=>c.t==='vp').length,vp:vp(p.id),gan:gain[p.id]||{},dev:p.dev.length};});
return {over:G.over,turnos:G.turn,ganador:G.winner,primero:(G.first==null?0:G.first),sietes:sevens,inicio:pips,jug:br,diffs:G.players.map(p=>p.diff||null)};}"""
res=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch();errs=[]
    for i in range(n):
      fresh=(i%25==0)
      if not fresh:
        try: pg.reload();pg.wait_for_timeout(800)
        except Exception: fresh=True   # la pestaña se cayó (memoria): abrir otra
      if fresh:
        try: pg.close()
        except Exception: pass
        pg=b.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.goto('http://localhost:'+os.environ.get('PORT','8797')+f'/{page}/index.html');pg.wait_for_timeout(1500)
      try: res.append(pg.evaluate(JS,[np_,diffs]))
      except Exception as e: errs.append('eval '+str(e)[:150])
    b.close()
finally: srv.terminate()
json.dump({'pagina':page,'jugadores':np_,'diffs':diffs,'partidas':res,'errores':errs[:20]},open(out,'w'),ensure_ascii=False)
print('ok',len(res),'partidas',len(errs),'errores')
