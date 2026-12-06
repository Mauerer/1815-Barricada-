// v72: os aliados até o fim, sem esperar o desenho. O navegador de teste desenha devagar (o jogo anda ~0,3 s por segundo),
// então aqui a simulação e os acontecimentos andam em blocos de 10 s de jogo dentro da página (o mesmo que o quadro faz:
// S.step, kGuide com kEvVer, carroças, chuva e os eventos 24-29), e o desenho só acontece entre um bloco e outro.
// (1) Os 19 prussianos na casa: a companhia vai até a porta atirando; anota as ondas, as baixas, o bando, as carroças e
// quando eles saem para o pelotão misto. (2) Os 5 franceses com um ferido: idem, até entrarem no misto.
// node rel/taliados_rapido.js [longe] [semente]   (longe: a casa escolhida a partir de 70 m adiante na estrada, como no jogo;
// sem isso, 40 m à frente da companhia, o caso mais apertado)
const {chromium}=require('playwright');
(async()=>{const LONGE=process.argv.includes('longe'),SOFR=process.argv.includes('franceses'),S0=+(process.argv.slice(2).find(a=>/^\d+$/.test(a))||3350);const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000}).catch(()=>{});
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kEvs=[];1');await p.waitForTimeout(1000);
// um bloco de T segundos de jogo, em passos de 50 ms, como o quadro faria
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag)kWagStep(dt,S);kChuvaStep(dt,S);S.events.forEach(function(e){const k=e[0];if(k>=24&&k<=29)kEvEvents(S,e)});S.events.length=0;kDlgQ.length=0}if(kDlgC)kDlgNext(true);return 1})()');
const carr='(kWag?kWag.filter(function(w){return w.alive}).length+"/"+kWag.length:"-")';
// (1) os prussianos
const r1=SOFR?{ok:false,pulado:true}:JSON.parse(await ev('JSON.stringify((function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)],T=kWP.rotaEm(Math.min(kWP.total-5,kProg+70)),e='+(LONGE?'{t:"prussianos",on:true,s:kProg+70,x:T[0]-kOx,z:T[1]-kOz}':'{t:"prussianos",on:true,s:kProg,x:S.ax+F[0]*40,z:S.az+F[1]*40}')+';const ok=kEvPrus(S,e.x,e.z,e);if(!ok)return {ok:false};kEvs.push(e);window.__e=e;let den=0,fora=0;e.P.forEach(function(p){if(S.pdin[p])den++;else fora++});const h=S.H[e.h];let zc=1e9;e.Z.forEach(function(zi){S.W.forEach(function(w){if(w.alive)zc=Math.min(zc,Math.hypot(S.zx[zi]-w.x,S.zz[zi]-w.z))})});return {ok:true,dentro:den,fora:fora,bando:e.Z.length,dist:Math.round(Math.hypot(h.x-S.ax,h.z-S.az)),carrocas:'+carr+',carrocas_casa:S.W.map(function(w){return Math.round(Math.hypot(w.x-h.x,w.z-h.z))}).join("/"),infectado_carroca_min:Math.round(zc)}})())'));
console.log('prussianos:',JSON.stringify(r1));
const est1=()=>ev('JSON.stringify((function(){const S=kS,ST=CampSim.ST,e=__e,v=e.P.filter(function(p){return S.pk[p]===ST.P_ALI&&S.ps[p]<ST.P_DYING});return {t:Math.round(S.time),ativo:!!e.ativo,onda:e.onda,vivos:v.length,dentro:v.filter(function(p){return S.pdin[p]}).length,bando:kEvBando(S,e,40),fim:!!e.fim,mix:S.mixSec,companhia:S.alive,cartuchos:S.ammo,carrocas:'+carr+'}})())');
if(r1.ok&&!SOFR){await ev('(function(){const S=kS,h=S.H[__e.h],d=h.d[0];S.fire=true;S.order(d.x+d.nx*12,d.z+d.nz*12);return 1})()');
  const t0=+await ev('kS.time');let s;for(let k=0;k<45;k++){await bloco(10);s=JSON.parse(await est1());console.log('  ',JSON.stringify(s));if(s.fim)break;
    if(s.onda>=3&&s.bando<=3)await ev('(function(){const S=kS,h=S.H[__e.h],d=h.d[0];S.order(d.x+d.nx*6,d.z+d.nz*6);return 1})()')}
  console.log('prussianos: '+(s.fim?'entraram':'NÃO entraram')+' depois de '+Math.round(+await ev('kS.time')-t0)+' s de jogo');
  if(!s.fim)console.log('   por quê:',await ev('JSON.stringify((function(){const S=kS,ST=CampSim.ST,e=__e,h=S.H[e.h],Z=[];e.Z.forEach(function(zi){if(S.zs[zi]>=ST.Z_DYING)return;const d=Math.hypot(S.zx[zi]-e.cx,S.zz[zi]-e.cz);if(d<40)Z.push({d:+d.toFixed(1),st:S.zs[zi],dentro:S.zin[zi],aberta:S.zin[zi]?S.H[S.zin[zi]-1].open:null,alvo:S.ztg[zi]})});return {cd:Math.round(Math.hypot(S.ax-h.x,S.az-h.z)),casa:e.h+1,casaAberta:h.open,bando:Z}})())'));
  await bloco(3);
  console.log('misto:',await ev('(function(){const S=kS,ST=CampSim.ST;let n=0,pr=0,fr=0;for(let i=0;i<S.nS;i++)if(S.sec[i]===S.mixSec&&S.ss[i]<ST.S_DYING){n++;if(S.sec8[i]===9)pr++;else if(S.sec8[i]===8)fr++}return "pelotão "+S.mixSec+" de "+S.nSec+" · "+n+" homens ("+pr+" prussianos, "+fr+" franceses)"})()'),
    '· cartões',await p.evaluate(()=>[...document.querySelectorAll('#kros button')].map(b=>(b.className.split(' ')[0]+(b.classList.contains('mix')?'(M)':''))+':'+(b.querySelector('.ct')||{}).textContent).join(' ')))}
// (2) os franceses
const r2=JSON.parse(await ev('JSON.stringify((function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)],e={t:"resgate",on:true,s:kProg};'+(LONGE?'const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+70)),sd=Math.random()<.5?-1:1;kEvResg(S,q[0]-kOx,q[1]-kOz,-q[3]*sd,q[2]*sd,e);':'kEvResg(S,S.ax,S.az,F[0],F[1],e);')+'if(!e.P)return {ok:false};kEvs.push(e);window.__f=e;const ST=CampSim.ST;return {ok:true,n:e.P.length,ferido:e.fer!==undefined&&S.ps[e.fer]===ST.P_DOWN,bando:e.Z.length}})())'));
console.log('franceses:',JSON.stringify(r2));
if(r2.ok){await ev('(function(){const S=kS,e=__f;S.fire=true;S.order(e.cx,e.cz);return 1})()');const t0=+await ev('kS.time');let f;
  for(let k=0;k<30;k++){await bloco(10);f=JSON.parse(await ev('JSON.stringify((function(){const S=kS,ST=CampSim.ST,e=__f,v=e.P.filter(function(p){return S.pk[p]===ST.P_ALI&&S.ps[p]<ST.P_DYING});return {t:Math.round(S.time),ativo:!!e.ativo,vivos:v.length,bando:kEvBando(S,e,40),fim:!!e.fim,companhia:S.alive,carrocas:'+carr+'}})())'));console.log('  ',JSON.stringify(f));if(f.fim)break;
    await ev('(function(){const S=kS,e=__f;S.order(e.cx,e.cz);return 1})()')}
  console.log('franceses: '+(f.fim?'entraram':'NÃO entraram')+' depois de '+Math.round(+await ev('kS.time')-t0)+' s de jogo');
  if(!f.fim)console.log('   por quê:',await ev('JSON.stringify((function(){const S=kS,ST=CampSim.ST,e=__f,v=e.P.filter(function(p){return S.pk[p]===ST.P_ALI&&S.ps[p]<ST.P_DYING});let cx=0,cz=0;v.forEach(function(p){cx+=S.px[p];cz+=S.pz[p]});cx/=v.length;cz/=v.length;const Z=[];for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;const d=Math.hypot(S.zx[i]-cx,S.zz[i]-cz);if(d<9)Z.push({d:+d.toFixed(1),st:S.zs[i],dentro:S.zin[i],doBando:e.Z.indexOf(i)>=0})}return {cd:Math.round(Math.hypot(S.ax-cx,S.az-cz)),perto:Z,estados:v.map(function(p){return S.ps[p]})}})())'));await bloco(3);
  console.log('misto:',await ev('(function(){const S=kS,ST=CampSim.ST;let n=0,pr=0,fr=0,caido=0;for(let i=0;i<S.nS;i++)if(S.sec[i]===S.mixSec&&S.ss[i]<ST.S_DYING){n++;if(S.sec8[i]===9)pr++;else if(S.sec8[i]===8)fr++;if(S.ss[i]===ST.S_DOWN||S.ss[i]===ST.S_HEAL)caido++}return "pelotão "+S.mixSec+" de "+S.nSec+" · "+n+" homens ("+pr+" prussianos, "+fr+" franceses, "+caido+" caído ou em tratamento)"})()'),
    '· cartões',await p.evaluate(()=>[...document.querySelectorAll('#kros button')].map(b=>(b.className.split(' ')[0]+(b.classList.contains('mix')?'(M)':''))+':'+(b.querySelector('.ct')||{}).textContent).join(' ')));
  await ev('kTx=kS.ax;kTz=kS.az;kHalfT=16;1');await p.waitForTimeout(2500);await p.screenshot({path:'fig/aliados_misto.png'})}
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
