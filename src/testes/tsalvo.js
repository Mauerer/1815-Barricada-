// v73: o salvamento. Monta uma companhia diferente da do começo (mortos, um ferido, munição gasta, dois franceses no pelotão
// misto, uma carroça perdida), salva, e carrega de novo pelo "Continuar a marcha" do menu: confere homem a homem. E o ponto de
// controle automático (700 m de marcha com tudo calmo) mostra "Progresso salvo". node rel/tsalvo.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!kLoadOn'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await ready();
await ev('kStart({s:3350});1');await p.waitForTimeout(800);await ready();await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000}).catch(()=>{});
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutOn=false;1');await p.waitForTimeout(500);
// a companhia mexida
const antes=JSON.parse(await ev('JSON.stringify((function(){const S=kS,ST=CampSim.ST;[3,11,25,40,60].forEach(function(i){S.ss[i]=ST.S_DEAD});S.shp[7]=1;S.ammo=321;S.food=7;'+
  'const a=S.recruit(S.ax,S.az,S.gf,26,1,2),c=S.recruit(S.ax,S.az,S.gf,1,1,0);S.setDiv(2);kWag[1].alive=false;if(S.W[1])S.W[1].alive=false;kSaid.teste=1;'+
  'const ok=kSalva(S,"Teste");const G=kSalvoLe();return {ok:ok,s:G.s,vivosSalvos:G.vivos,n:G.sold.length,nomes:[0,1,2,90].map(function(i){return S.snm[i]+"/"+S.ssn[i]}),fr:[S.snm[a],S.ssn[a],S.snm[c],S.ssn[c]],ammo:S.ammo,wag:G.wag.map(function(w){return w[0]}).join(""),kb:Math.round(JSON.stringify(G).length/1024)}})())'));
console.log('salvo:',JSON.stringify(antes));
// o jogo acaba (perdido) e o menu oferece continuar
await ev('kS.over=true;1');await p.evaluate(()=>{location.hash='#menu'});await p.waitForTimeout(1500);
await p.click('#mn-main button[data-a="campanha"]');await p.waitForTimeout(400);
const bt=await p.evaluate(()=>{const b=document.querySelector('#mn-dif [data-a="continuar"]');return b&&!b.hidden?b.innerText.replace(/\s+/g,' '):null});console.log('menu: botão',JSON.stringify(bt));
await p.click('#mn-dif [data-a="continuar"]');await p.waitForTimeout(1500);await ready();await p.waitForTimeout(1500);
const depois=JSON.parse(await ev('JSON.stringify((function(){const S=kS,ST=CampSim.ST;let fr=0;const fn=[];for(let i=0;i<S.nS;i++)if(S.sec8[i]===8&&S.ss[i]<ST.S_DYING){fr++;fn.push(S.snm[i],S.ssn[i])}'+
  'return {prog:Math.round(kProg),vivos:S.alive,mortos:[3,11,25,40,60].filter(function(i){return S.ss[i]===ST.S_DEAD}).length,ferido:S.shp[7],ammo:S.ammo,food:S.food,nomes:[0,1,2,90].map(function(i){return S.snm[i]+"/"+S.ssn[i]}),franceses:fr,fn:fn,misto:S.mixSec,div:S.div,wag:kWag.map(function(w){return w.alive?1:0}).join(""),said:!!kSaid.teste,tut:kTutOn}})())'));
const kv=antes.vivosSalvos;console.log('carregado:',JSON.stringify(depois));
const ok=depois.vivos===kv&&depois.mortos===5&&depois.ferido>=1&&depois.ferido<=2&&depois.ammo===321&&depois.franceses===2&&JSON.stringify(depois.nomes)===JSON.stringify(antes.nomes)&&JSON.stringify(depois.fn)===JSON.stringify(antes.fr)&&depois.wag===antes.wag&&depois.said;
console.log('confere:',ok?'tudo igual':'DIFERENTE');
// o ponto de controle automático
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutOn=false;kFight=false;kCk.s=kProg-800;kCk.t=0;window.__t0=kSalvoLe().t;1');let auto=null;
for(let k=0;k<20&&!auto;k++){await p.waitForTimeout(500);auto=await ev('kSalvoLe().t!==__t0?document.querySelector(".phase").textContent:null')}
console.log('ponto automático:',JSON.stringify(auto));
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
