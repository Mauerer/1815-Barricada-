// v72: os aliados. (1) Dezenove prussianos defendem uma casa: quantos dentro e fora, o bando, as ondas, a luta com a companhia
// chegando e a entrada no pelotão misto. (2) Os cinco franceses cercados, um deles ferido no chão: entram no mesmo pelotão e o
// ferido vem caído (alguém o leva ao cirurgião). Fotografa a casa cercada e o HUD com o cartão do misto. node rel/taliados.js [s]
const {chromium}=require('playwright');
(async()=>{const S0=+(process.argv[2]||3350);const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000}).catch(()=>{});
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kEvs=[];1');await p.waitForTimeout(1500);
// (1) os prussianos: o acontecimento posto 40 m à frente da companhia
const r1=JSON.parse(await ev('JSON.stringify((function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)],e={t:"prussianos",on:true,s:kProg,x:S.ax+F[0]*40,z:S.az+F[1]*40};const ok=kEvPrus(S,e.x,e.z,e);if(!ok)return {ok:false};kEvs.push(e);window.__e=e;const ST=CampSim.ST;let den=0,fora=0;e.P.forEach(function(p){if(S.pdin[p])den++;else fora++});const h=S.H[e.h];return {ok:true,casa:[Math.round(h.hx*2),Math.round(h.hz*2)],dentro:den,fora:fora,bando:e.Z.length,dist:Math.round(Math.hypot(h.x-S.ax,h.z-S.az))}})())'));
console.log('prussianos:',JSON.stringify(r1));
if(r1.ok){await ev('kTx=kS.H[__e.h].x;kTz=kS.H[__e.h].z;kHalfT=13;1');await p.waitForTimeout(2500);await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/aliados_casa.png'});await ev('window.kAvHold=0;1');
  // a companhia vai até a casa, atirando; o jogo em 2×
  await ev('(function(){const S=kS,h=S.H[__e.h],d=h.d[0];S.fire=true;kVel=2;kUi();S.order(d.x+d.nx*12,d.z+d.nz*12);return 1})()');
  const t0=Date.now();let last='';while(Date.now()-t0<240000){await p.waitForTimeout(4000);
    const st=JSON.parse(await ev('JSON.stringify((function(){const S=kS,ST=CampSim.ST,e=__e,v=e.P.filter(function(p){return S.pk[p]===ST.P_ALI&&S.ps[p]<ST.P_DYING});return {ativo:!!e.ativo,onda:e.onda,vivos:v.length,dentro:v.filter(function(p){return S.pdin[p]}).length,bando:kEvBando(S,e,40),fim:!!e.fim,mix:S.mixSec,nSec:S.nSec,companhia:S.alive}})())'));
    const k=JSON.stringify(st);if(k!==last){console.log('  ',Math.round((Date.now()-t0)/1000)+'s',k);last=k}
    if(st.fim)break;
    if(st.onda>=3&&st.bando<=3)await ev('(function(){const S=kS,h=S.H[__e.h],d=h.d[0];S.order(d.x+d.nx*6,d.z+d.nz*6);return 1})()')}
  await ev('kVel=1;kUi();1');await p.waitForTimeout(1500);
  console.log('depois: pelotão misto',await ev('kS.mixSec'),'· homens nele',await ev('(function(){let n=0;for(let i=0;i<kS.nS;i++)if(kS.sec[i]===kS.mixSec&&kS.ss[i]<CampSim.ST.S_DYING)n++;return n})()'),'· cartões',await p.evaluate(()=>[...document.querySelectorAll('#kros button')].map(b=>(b.className.split(' ')[0]+(b.classList.contains('mix')?'(M)':''))+':'+(b.querySelector('.ct')||{}).textContent).join(' ')),'· nome',await p.evaluate(()=>{const b=document.querySelector('#kros button.mix');return b?b.getAttribute('aria-label'):null}));
  await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/aliados_hud.png'});await ev('window.kAvHold=0;1')}
// (2) os franceses cercados
const r2=JSON.parse(await ev('JSON.stringify((function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)],e={t:"resgate",on:true,s:kProg};kEvResg(S,S.ax,S.az,F[0],F[1],e);if(!e.P)return {ok:false};kEvs.push(e);window.__f=e;const ST=CampSim.ST;return {ok:true,n:e.P.length,ferido:e.fer!==undefined&&S.ps[e.fer]===ST.P_DOWN,sargento:S.pset[e.uf],bando:e.Z.length}})())'));
console.log('franceses:',JSON.stringify(r2));
if(r2.ok){await ev('(function(){const S=kS,e=__f;kTx=e.cx;kTz=e.cz;S.fire=true;kVel=2;kUi();S.order(e.cx,e.cz);return 1})()');await p.waitForTimeout(3000);await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/aliados_franceses.png'});await ev('window.kAvHold=0;1');
  const t0=Date.now();while(Date.now()-t0<150000){await p.waitForTimeout(4000);const f=await ev('__f.fim');if(f===true)break}
  await ev('kVel=1;kUi();1');
  console.log('franceses depois: entrou',await ev('!!__f.fim'),'· misto com',await ev('(function(){let n=0,fr=0,pr=0,caido=0;for(let i=0;i<kS.nS;i++)if(kS.sec[i]===kS.mixSec&&kS.ss[i]<CampSim.ST.S_DYING){n++;if(kS.snac[i]===1)fr++;else if(kS.snac[i]===2)pr++;if(kS.ss[i]===CampSim.ST.S_DOWN||kS.ss[i]===CampSim.ST.S_HEAL)caido++}return n+" ("+fr+" franceses, "+pr+" prussianos, "+caido+" caído ou em tratamento)"})()'))}
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
