// v89d: (1) ordens a um pelotão e à companhia em linha, para os lados e para trás; (2) a revista com a companhia indo embora
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:859,height:386},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(1000);
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kEvs=[];const S=kS;for(let i=0;i<S.nZ;i++)if(S.zs[i]<CampSim.ST.Z_DYING)S.zs[i]=CampSim.ST.Z_DEAD;return 1})()');
const passo=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kMarchaStep(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}S.events.length=0;kDlgQ.length=0}return 1})()');
await ev('(function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)];kOrdem(S,S.ax+F[0]*30,S.az+F[1]*30);return 1})()');await passo(25);
const mede=(rot,ang,dist,sel)=>ev(`(function(){const S=kS,ST=CampSim.ST,sel=${sel};S.sel=sel;S.man=-1;const ax=sel>=0?(S.secOwn[sel]?S.sax[sel]:S.ax):S.ax,az=sel>=0?(S.secOwn[sel]?S.saz[sel]:S.az):S.az,f0=sel>=0&&S.secOwn[sel]?S.secf[sel]:S.gf,a=f0+${ang}*Math.PI/180,tx=ax+Math.sin(a)*${dist},tz=az+Math.cos(a)*${dist},ids=[],d0=[];
    for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DOWN||S.sdrv[i]||S.sown[i]||(sel>=0&&S.sec[i]!==sel))continue;ids.push(i);d0.push(Math.hypot(S.sx[i]-tx,S.sz[i]-tz))}
    S.order(tx,tz);const piora=new Float32Array(ids.length);for(let q=0;q<700;q++){S.step(.05);kMarchaStep(.05,S);S.events.length=0;for(let k=0;k<ids.length;k++){const i=ids[k],d=Math.hypot(S.sx[i]-tx,S.sz[i]-tz)-d0[k];if(d>piora[k])piora[k]=d}}
    let n6=0,mx=0,ok=0;for(let k=0;k<ids.length;k++){if(piora[k]>6)n6++;mx=Math.max(mx,piora[k]);const i=ids[k];if(Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])<2)ok++}S.sel=-1;
    return '${rot}'.padEnd(22)+' homens '+ids.length+' | afastaram >6 m: '+n6+' | pior '+mx.toFixed(1)+' m | nas vagas '+ok})()`);
for(const [nm,ang] of [['pelotão I esquerda',90],['pelotão I atrás',180],['pelotão I direita',-90]])console.log(await mede(nm,ang,30,0));
await ev('(function(){kSelCia();kS.setForm("linha");return 1})()');await passo(15);
for(const [nm,ang] of [['linha esquerda',90],['linha atrás',180],['linha frente',0]])console.log(await mede(nm,ang,40,-1));
await ev('(function(){kS.setForm("coluna");return 1})()');await passo(10);
// (2) revista e a companhia vai embora
const r=await ev(`(function(){const S=kS,ST=CampSim.ST;let hi=-1,bd=1e9;for(let k=0;k<S.H.length;k++){const h=S.H[k];if(h.looted||!h.d.length)continue;const d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<bd){bd=d;hi=k}}if(hi<0)return 'sem casa';
  const h=S.H[hi];S.sel=-1;S.man=-1;const n=S.search(hi),who=[];for(let i=0;i<S.nS;i++)if(S.shs[i]===hi)who.push(i);let ev58=null;
  for(let q=0;q<60;q++){S.step(.05);S.events.length=0}
  const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+150));kOrdem(S,q[0]-kOx,q[1]-kOz);let tV=-1;
  for(let k=0;k<1600;k++){S.step(.05);kMarchaStep(.05,S);S.events.forEach(function(e){if(e[0]===58)ev58=e.slice()});S.events.length=0;if(tV<0&&who.every(function(i){return S.shs[i]<0&&!S.sown[i]}))tV=(k+1)*.05}
  return JSON.stringify({casa:hi,dist:Math.round(bd),mandados:n,revistada:h.looted,evento58:ev58,voltaramEm:tV,longeAgora:Math.round(Math.hypot(S.ax-h.x,S.az-h.z)),daVaga:who.map(function(i){return +Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i]).toFixed(1)})})})()`);
console.log('revista e a companhia vai embora:',r);
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
