// v82: por que o 95º atira pouco do muro? Olha o estado de cada fuzileiro com a primeira onda encostada no muro
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kPause=true;kCap2.t=0;1');
const bloco=T=>ev(`(function(){const S=kS,dt=.05;for(let q=0;q<${T}/dt;q++){S.step(dt);kGuide(dt,S);if(kCap2)kCap2Step(dt,S);S.events.length=0;kDlgQ.length=0}if(kDlgC)kDlgNext(true);return Math.round(S.time)})()`);
for(const T of [30,25,25,25]){await bloco(T);console.log(await ev(`JSON.stringify((function(){const S=kS,ST=CampSim.ST,V=kCap2.V,uv=function(x,z){const dx=x-V[0],dz=z-V[1];return [Math.round(dx*HG_C-dz*HG_S),Math.round(-dx*HG_S-dz*HG_C)]};const est={},L=[];
  for(let i=0;i<S.nS;i++){if(S.sec8[i]!==10||S.ss[i]>=ST.S_DYING)continue;est[S.ss[i]]=(est[S.ss[i]]||0)+1;if(L.length<5){const zi=S.nearestZ(S.sx[i],S.sz[i],40,0,9);L.push({uv:uv(S.sx[i],S.sz[i]),ss:S.ss[i],ld:S.sld[i],own:S.sown[i],hs:S.shs[i],f:Math.round(((S.sf[i]-HG_RY)*57.3+720)%360),z:zi>=0?uv(S.zx[zi],S.zz[zi]).concat([Math.round(Math.hypot(S.zx[zi]-S.sx[i],S.zz[zi]-S.sz[i])),S.zs[zi]]):null})}}
  const zs={};let perto=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;zs[S.zs[i]]=(zs[S.zs[i]]||0)+1;const q=uv(S.zx[i],S.zz[i]);if(q[1]>-14&&q[0]>40&&q[0]<90)perto++}
  return {t:Math.round(S.time),tiros:S.shots,cart:S.ammo,fire:S.fire,zth:S._zth,est95:est,zEst:zs,zPertoDoMuro:perto,amostra:L}})())`))}
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
