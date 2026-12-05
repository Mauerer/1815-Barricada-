// a fumaça da linha de tiro de perto (antes era pontilhado; v67: transparência de verdade)
const {chromium}=require('playwright');
(async()=>{const OUT=process.argv[2]||'fig/fumo.png';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1200);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await ready();
await ev('kStart({s:4300});1');await p.waitForTimeout(800);await ready();await ev('kEvs=[];kAvOff=true;1');
await ev('(function(){const S=kS;for(let k=0;k<40;k++){const a=(k/40-.5)*2.0,r=26+(k%5)*2;S.addZombie(S.ax+Math.sin(S.gf+a)*r,S.az+Math.cos(S.gf+a)*r,k%7,CampSim.ST.Z_CHASE,.3,0)}return 1})()');
await ev('(function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)];kTx=S.ax+F[0]*4;kTz=S.az+F[1]*4;kHalfT=8;return 1})()');
for(let k=0;k<14;k++){await ev('(function(){for(let i=0;i<4;i++)kS.step(.05);return 1})()');await p.waitForTimeout(300)}
await ev('(function(){const S=kS;let x=0,z=0,n=0;for(let i=0;i<S.nS;i++)if(S.ss[i]<14){x+=S.sx[i];z+=S.sz[i];n++}const F=[Math.sin(S.gf),Math.cos(S.gf)];kTx=x/n+F[0]*3;kTz=z/n+F[1]*3;kHalfT=8;kAzT=kAz;return 1})()');await p.waitForTimeout(2500);await p.screenshot({path:OUT});
console.log(errs.join('\n')||'sem erros');await b.close()})();
