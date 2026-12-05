// v67: corpos de infectados no chão depois de uma luta (antes, a célula deles podia ser reaproveitada e o corpo aparecia de pé)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1200);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await ready();
await ev('kStart({s:4300});1');await p.waitForTimeout(800);await ready();await ev('kEvs=[];1');
await ev('(function(){const S=kS;for(let k=0;k<45;k++){const a=(k/45-.5)*2.2,r=20+(k%5)*2.5;S.addZombie(S.ax+Math.sin(S.gf+a)*r,S.az+Math.cos(S.gf+a)*r,k%7,CampSim.ST.Z_CHASE,.3,0)}return 1})()');
for(let k=0;k<40;k++){await ev('(function(){for(let i=0;i<8;i++)kS.step(.05);return 1})()');await p.waitForTimeout(250)}
// passa o tempo com muitas figuras novas sendo assadas (gira a câmera: todos os lados), para forçar o atlas a reaproveitar células
for(let k=0;k<8;k++){await ev('kAzT+=Math.PI/4;1');await p.waitForTimeout(900)}
await ev('(function(){const S=kS;let x=0,z=0,n=0;for(let c=0;c<S.nC;c++){if(S.ckind[c]!==0)continue;x+=S.cx[c];z+=S.cz[c];n++}if(n){kTx=x/n;kTz=z/n}kHalfT=11;kAzT=0;return 1})()');await p.waitForTimeout(2500);
await p.screenshot({path:'fig/mortos.png'});console.log('corpos de infectados',await ev('(function(){let n=0;for(let c=0;c<kS.nC;c++)if(kS.ckind[c]===0)n++;return n})()'),'| presos no atlas',await ev('(function(){let n=0;for(let c=0;c<kCap;c++)if(kPin[c])n++;return n})()'));
console.log(errs.join('\n')||'sem erros');await b.close()})();
