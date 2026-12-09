// v97: UMA LUTA DE VERDADE COM O SANGUE NOVO. Na campanha, 45 infectados vêm de frente contra a companhia; 25 s de jogo
// (relógio falso, 1/30 s por passo). Mede quanto custa o kGoreStep por quadro, quantas gotas voam no máximo, quantas manchas
// ficam, e guarda alguns quadros (rel/luta97/).
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:916,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push(e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.clock.install();
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!kLoadOn'),null,{timeout:300000});await p.waitForTimeout(3000);
await ev(`(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kIntroDone=true;kPause=false;kDicaArr=true;kFortDica=2;kTabDica=1;const S=kS;S.zLimpa();S.man=-1;S.sel=-1;kGrpLimpa();kSelM=false;kUi();kDica93=function(){};
  const b=document.querySelector('#kform button[data-f="linha"]');if(b)b.click();S.halt();window._GT=[];const g=kGoreStep;kGoreStep=function(a,b2,c){const t=performance.now();g(a,b2,c);_GT.push(performance.now()-t)};return 1})()`);
await p.clock.pauseAt(await p.evaluate(()=>Date.now())+500);
await ev('(function(){window._NR=0;const r=kRender;kRender=function(){if(window._NR)return;return r.apply(this,arguments)};return 1})()');
let QT=0;async function passo(grava,arq){const ms=Math.round((QT+1)*1000/30)-Math.round(QT*1000/30);QT++;await ev('_NR=1;1');if(grava){await p.clock.runFor(ms-16);await ev('_NR=0;1');await p.clock.runFor(16);await p.screenshot({path:arq,type:'jpeg',quality:88})}else await p.clock.runFor(ms)}
for(let k=0;k<150;k++)await passo(false);
// a horda: 45 infectados num arco a 26 m na frente da companhia
await ev(`(function(){const S=kS,ST=CampSim.ST,g=S.gf;for(let k=0;k<45;k++){const a=g+(k/44-.5)*1.6,r=24+Math.random()*6,zi=S.addZombie(S.ax+Math.sin(a)*r,S.az+Math.cos(a)*r,k%3,ST.Z_CHASE,0,0);if(zi>=0){S.zsp[zi]=1+Math.random()*.6}}
  let x=0,z=0,n=0;for(let i=0;i<S.nS;i++){x+=S.sx[i];z+=S.sz[i];n++}kPan=null;kTx=x/n+Math.sin(g)*6;kTz=z/n+Math.cos(g)*6;kHalfT=8;kHalf=8;window._K0=S.kills;return 1})()`);
fs.rmSync('rel/luta97',{recursive:true,force:true});fs.mkdirSync('rel/luta97',{recursive:true});
let maxN=0,fr=0;const L=[];
for(let k=0;k<750;k++){const g=k%15===0;await passo(g,'rel/luta97/f'+String(fr).padStart(3,'0')+'.jpg');if(g)fr++;
  if(k%15===0){const st=await evj(`(function(){const S=kS,G=kG;return [S.kills-_K0,G.n,G.sn,G.pool.length,kBloodN,S.nS-S.dead]})()`);L.push(st);maxN=Math.max(maxN,st[1])}}
const T=await evj(`(function(){const a=_GT.slice().sort(function(x,y){return x-y});return {n:a.length,med:a[a.length>>1],p95:a[Math.floor(a.length*.95)],max:a[a.length-1]}})()`);
const fim=L[L.length-1];
console.log('mortos:',fim[0],'| gotas no ar (máx):',maxN,'| manchas novas:',fim[2],'| poças crescendo agora:',fim[3],'| manchas antigas:',fim[4]);
console.log('kGoreStep (ms, navegador de teste sem GPU): mediana',T.med&&T.med.toFixed(3),'p95',T.p95&&T.p95.toFixed(3),'máx',T.max&&T.max.toFixed(2),'em',T.n,'quadros');
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
