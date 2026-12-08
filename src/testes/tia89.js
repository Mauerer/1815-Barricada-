// v89d: a IA dos soldados. (A) ordens à companhia para os lados e para trás: quantos homens se afastam do destino antes de
// irem para ele; (B) a revista de uma casa: quem revista volta para a fila?
const {chromium}=require('playwright');const TAG=process.argv[2]||'a';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:859,height:386},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(1000);
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kEvs=[];const S=kS;for(let i=0;i<S.nZ;i++)if(S.zs[i]<CampSim.ST.Z_DYING)S.zs[i]=CampSim.ST.Z_DEAD;return 1})()');
// anda para a frente uns 30 m pela estrada, em coluna, para começar como no print
const passo=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);kMarchaStep(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}S.events.length=0;kDlgQ.length=0}return 1})()');
await ev('(function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)];kOrdem(S,S.ax+F[0]*30,S.az+F[1]*30);return 1})()');await passo(25);
const casos=[['esquerda',90],['direita',-90],['atrás',180],['atrás-esq',135],['frente-esq',45]];
for(const [nm,ang] of casos){
  const r=await ev(`(function(){const S=kS,ST=CampSim.ST,a=S.gf+${ang}*Math.PI/180,tx=S.ax+Math.sin(a)*40,tz=S.az+Math.cos(a)*40,ids=[],d0=[];
    for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DOWN||S.sdrv[i]||S.sown[i])continue;ids.push(i);d0.push(Math.hypot(S.sx[i]-tx,S.sz[i]-tz))}
    kOrdem(S,tx,tz);const piora=new Float32Array(ids.length);let t=0,ancMax=0;const a0=Math.hypot(S.ax-tx,S.az-tz);
    for(let q=0;q<600;q++){S.step(.05);kMarchaStep(.05,S);if(kWag){kWagStep(.05,S);kWagPlace(.05)}S.events.length=0;t+=.05;ancMax=Math.max(ancMax,Math.hypot(S.ax-tx,S.az-tz)-a0);
      for(let k=0;k<ids.length;k++){const i=ids[k],d=Math.hypot(S.sx[i]-tx,S.sz[i]-tz)-d0[k];if(d>piora[k])piora[k]=d}}
    let n3=0,n6=0,mx=0;for(let k=0;k<piora.length;k++){if(piora[k]>3)n3++;if(piora[k]>6)n6++;mx=Math.max(mx,piora[k])}
    let chegou=0;for(let k=0;k<ids.length;k++){const i=ids[k];if(Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])<2)chegou++}
    return JSON.stringify({homens:ids.length,afastaram3m:n3,afastaram6m:n6,piorMax:+mx.toFixed(1),ancoraAfastou:+ancMax.toFixed(1),ancoraFalta:+Math.hypot(S.ax-tx,S.az-tz).toFixed(1),nasVagas:chegou})})()`);
  console.log('ordem',nm.padEnd(10),r);await passo(3)}
// (B) revistar a casa mais perto
const rb=await ev(`(function(){const S=kS,ST=CampSim.ST;let hi=-1,bd=1e9;for(let k=0;k<S.H.length;k++){const h=S.H[k];if(h.looted||!h.d.length)continue;const d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<bd&&d<70){bd=d;hi=k}}if(hi<0)return 'sem casa perto';
  S.sel=-1;S.man=-1;const n=S.search(hi);const who=[];for(let i=0;i<S.nS;i++)if(S.shs[i]===hi)who.push(i);const log=[];
  for(let q=0;q<1800;q++){S.step(.05);kMarchaStep(.05,S);S.events.length=0;if(q%100===99){log.push(Math.round((q+1)*.05)+'s:'+who.map(function(i){return [S.shs[i],S.sst[i],S.sin[i]?1:0,S.sown[i],S.ss[i],Math.round(Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i]))].join('/')}).join(' '))}}
  return JSON.stringify({casa:hi,dist:Math.round(bd),mandados:n,revistada:S.H[hi].looted,aberta:S.H[hi].open,porta:S.H[hi].d.map(function(d){return [d.open,d.hp]}),fim:who.map(function(i){return {shs:S.shs[i],sst:S.sst[i],dentro:S.sin[i],sown:S.sown[i],ss:S.ss[i],daVaga:+Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i]).toFixed(1)}}),log:log})})()`);
console.log('revista:',rb);
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
