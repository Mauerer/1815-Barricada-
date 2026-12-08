// v89d: revistas em várias casas (com e sem infectados dentro, com a companhia e com um homem só): quem revista volta?
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:859,height:386},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(1000);
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kEvs=[];return 1})()');
const S0=+await ev('kWP.camp.s');
// percorre a marcha: a cada trecho, a companhia anda até a casa mais perto ainda não revistada e revista (às vezes com um homem só)
for(let rodada=0;rodada<8;rodada++){
  const r=await ev(`(function(){const S=kS,ST=CampSim.ST;let hi=-1,bd=1e9;for(let k=0;k<S.H.length;k++){const h=S.H[k];if(h.looted||!h.d.length)continue;const d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<bd){bd=d;hi=k}}if(hi<0||bd>120)return JSON.stringify({sem:1,bd:Math.round(bd)});
    const h=S.H[hi],d=h.d[0];kOrdem(S,d.x+d.nx*9,d.z+d.nz*9);for(let q=0;q<500;q++){S.step(.05);kMarchaStep(.05,S);S.events.length=0;if(Math.hypot(S.ax-d.x-d.nx*9,S.az-d.z-d.nz*9)<2)break}
    let zin=0;for(let i=0;i<S.nZ;i++)if(S.zin[i]===hi+1&&S.zs[i]<ST.Z_DYING)zin++;
    const so=${rodada}%2===1;S.sel=-1;S.man=-1;if(so){let bi=-1,bb=1e9;for(let i=0;i<S.nS;i++){if(S.kind[i]!==CampSim.K.FUZ||S.ss[i]>=ST.S_DOWN||S.sdrv[i])continue;const e=Math.hypot(S.sx[i]-d.x,S.sz[i]-d.z);if(e<bb){bb=e;bi=i}}S.man=bi}
    const n=S.search(hi),who=[];for(let i=0;i<S.nS;i++)if(S.shs[i]===hi)who.push(i);S.man=-1;let tLoot=-1,tVolta=-1;
    for(let q=0;q<1800;q++){S.step(.05);kMarchaStep(.05,S);S.events.length=0;const t=(q+1)*.05;if(tLoot<0&&h.looted)tLoot=t;
      if(tVolta<0&&who.every(function(i){return S.ss[i]>=ST.S_DOWN||(S.shs[i]<0&&!S.sown[i]&&Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])<2.5)}))tVolta=t;if(tVolta>0&&tLoot>0)break}
    const fim=who.map(function(i){return [S.shs[i],S.sst[i],S.sin[i]?1:0,S.sown[i],S.ss[i],+Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i]).toFixed(1)].join('/')});
    let zfim=0;for(let i=0;i<S.nZ;i++)if(S.zin[i]===hi+1&&S.zs[i]<ST.Z_DYING)zfim++;
    return JSON.stringify({casa:hi,soUm:so,infectadosDentro:zin,restam:zfim,mandados:n,revistadaEm:tLoot,voltaramEm:tVolta,portas:h.d.map(function(x){return x.open+':'+x.hp}).join(','),fim:fim})})()`);
  console.log('rodada',rodada,r);
  // anda 120 m pela estrada
  await ev('(function(){const S=kS;const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+120));kOrdem(S,q[0]-kOx,q[1]-kOz);for(let k=0;k<1400;k++){S.step(.05);kGuide(.05,S);kMarchaStep(.05,S);if(kWag){kWagStep(.05,S);kWagPlace(.05)}S.events.length=0;kDlgQ.length=0}return 1})()');
  await p.waitForFunction(()=>__ev('!kGenBusy&&!kBuildQ'),null,{timeout:120000}).catch(()=>{});await p.waitForTimeout(300)}
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
