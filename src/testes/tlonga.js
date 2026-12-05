// v68: campanha longa em miniatura: várias lutas seguidas, com a câmera girando, e o atlas das figuras ao longo do tempo
// (células presas, livres, e vezes em que não havia lugar para uma figura nova). node rel/tlonga.js [página] [rodadas] [figs]
const {chromium}=require('playwright');
(async()=>{const PG=process.argv[2]||'real.html',RD=+(process.argv[3]||8),FIGS=+(process.argv[4]||0);const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,160))});
await p.goto('file://'+process.cwd()+'/'+PG+'#campanha');await p.waitForTimeout(1200);if(FIGS)await p.evaluate(f=>{try{CFG.figs=f}catch(e){}},FIGS);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await ready();
if(FIGS)await ev('CFG.figs='+FIGS+';kBakeStart();1');await ready();
await ev('kStart({s:4300});1');await p.waitForTimeout(800);await ready();await ev('kEvs=[];kAvOff=true;window._kf=0;const _f=kFree;kFree=function(){const r=_f();if(r<0)window._kf++;return r};1');
const st=()=>ev('(function(){let pin=0,liv=0;for(let c=0;c<kCap;c++){if(kPin[c])pin++;if(kKeyOf[c]<0)liv++}return JSON.stringify({cel:kCap,K_CW:K_CW,presas:pin,livres:liv,semLugar:window._kf,corpos:kS.nC,vivos:kS.alive})})()');
console.log('início',await st());
for(let r=0;r<RD;r++){
  await ev('(function(){const S=kS;for(let k=0;k<36;k++){const a=(k/36)*6.283,rr=15+(k%5)*2.5;S.addZombie(S.ax+Math.sin(a)*rr,S.az+Math.cos(a)*rr,k%7,CampSim.ST.Z_CHASE,.4,0)}return 1})()');
  for(let k=0;k<16;k++){await ev('(function(){for(let i=0;i<6;i++)kS.step(.05);return 1})()');await p.waitForTimeout(200)}
  await ev('kAzT+=Math.PI/4;1');await p.waitForTimeout(1500);
  console.log('rodada',r+1,await st())}
console.log([...new Set(errs)].slice(0,8).join('\n')||'sem erros');await b.close()})();
