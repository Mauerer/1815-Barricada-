// v77: a nuvem de pólvora da linha (paisagem, câmera perto): logo depois do fogo e seis segundos depois
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await ev('kStart({s:3350});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(1000);await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kEvs=[];kTutOn=false;kPause=false;1');
await ev('(function(){const S=kS;for(let i=0;i<S.nZ;i++)if(S.zs[i]<CampSim.ST.Z_DYING)S.zs[i]=CampSim.ST.Z_DEAD;return 1})()');
await p.waitForTimeout(3000);
await ev(`(function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)],R=[F[1],-F[0]];for(let k=0;k<14;k++){const u=(k-6.5)*1.6;S.addZombie(S.ax+F[0]*12+R[0]*u,S.az+F[1]*12+R[1]*u,k%4,CampSim.ST.Z_CHASE,.2,0)}kTx=S.ax+F[0]*4;kTz=S.az+F[1]*4;kHalfT=11;return 1})()`);
const roda=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);for(const e of S.events)if(e[0]===1)kShot(e[1],e[2],e[3],false);S.events.length=0;kSmokeStep(dt,kSm.U.uPx.value)}return S.shots})()');
await roda(5);await p.waitForTimeout(1500);await p.screenshot({path:'fig/v77_fumo1.png'});console.log('tiros',await ev('kS.shots'),'fumaça viva',await ev('(function(){let n=0;for(let k=0;k<K_SMAX;k++)if(kSm.Q[k*7+1]>0)n++;return n})()'));
await roda(6);await p.waitForTimeout(1500);await p.screenshot({path:'fig/v77_fumo2.png'});console.log('fps',await ev('kFps'));
console.log(errs.slice(0,4).join('\n')||'sem erros');await b.close()})();
