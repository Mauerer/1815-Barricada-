// v101 (navegador → arquivo): o mapa de Hougoumont e a companhia como o tportao99 os põe (em linha do lado de fora do portão norte),
// para rodar o mesmo cenário no Node (rel/thgnode101.js), muito mais depressa que no navegador
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:640,height:360},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/'+(process.env.PAG||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);return 1})()');await p.waitForTimeout(300)}
const J=await ev(`(function(){kTutFim&&kTutFim();kPause=true;const S=kS;
  const P=function(u,v){return kHg(kCap2.V,u,v)},A=P(4.75,84),B=P(4.75,52),f=Math.atan2(B[0]-A[0],B[1]-A[1]);
  S.sel=-1;S.man=-1;S.junta();const sold=[];
  for(let i=0;i<S.nS;i++)sold.push({kind:S.kind[i],sec:S.sec[i],sec8:S.sec8[i],sset:S.sset[i],srif:S.srif[i],x:S.sx[i],z:S.sz[i],f:S.sf[i],shs:S.shs[i],sin:S.sin[i],sdrv:S.sdrv[i],sbrd:S.sbrd[i],ss:S.ss[i],sown:S.sown[i],eon:S.eon?S.eon[i]:0});
  return JSON.stringify({half:kMap.half,halfMax:K_RH_HG,goal:kMap.goal,obst:kMap.obst,casas:kMap.casas,nSec:S.nSec,div:kDiv,ranks:S.ranks,form:S.form,cobra:S.cobra,A:A,B:B,f:f,sold:sold,
    portao:P(4.75,69.6)})})()`);
fs.writeFileSync(process.argv[2]||'exp101/hg_mapa.json',J);console.log('ok',J.length,J.slice(0,80));await b.close()})();
