// v67: o WebGL perde a placa (como no celular, ao trocar de aplicativo) e volta: as figuras têm de reaparecer
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,160))});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1200);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await ready();
await ev('kStart({s:4300});1');await p.waitForTimeout(800);await ready();await ev('kEvs=[];kAvOff=true;1');
await ev('(function(){const S=kS;for(let k=0;k<20;k++){const a=(k/20-.5)*2.0,r=24+(k%5)*2;S.addZombie(S.ax+Math.sin(S.gf+a)*r,S.az+Math.cos(S.gf+a)*r,k%7,CampSim.ST.Z_CHASE,.3,0)}return 1})()');
const cam='(function(){const S=kS;let x=0,z=0,n=0;for(let i=0;i<S.nS;i++)if(S.ss[i]<14){x+=S.sx[i];z+=S.sz[i];n++}kTx=x/n;kTz=z/n;kHalfT=10;return 1})()';
for(let k=0;k<10;k++){await ev('(function(){for(let i=0;i<4;i++)kS.step(.05);return 1})()');await p.waitForTimeout(250)}
await ev(cam);await p.waitForTimeout(2500);await p.screenshot({path:'fig/ctx_a.png'});
console.log('antes: assadas',await ev('kBakes'),'| células prontas',await ev('(function(){let n=0;for(let i=0;i<kCap;i++)if(kOk[i])n++;return n})()'));
console.log('perde:',await ev('(function(){const x=renderer.getContext().getExtension("WEBGL_lose_context");if(!x)return "sem extensão";window._lx=x;x.loseContext();return "ok"})()'));
await p.waitForTimeout(1500);console.log('  perdido?',await ev('kCtxLost'),'| aviso:',await ev('busyEl.hidden?"-":busyEl.textContent'));
await p.screenshot({path:'fig/ctx_b.png'});
console.log('volta:',await ev('(function(){window._lx.restoreContext();return "ok"})()'));
await p.waitForTimeout(1500);await ready();console.log('  refeito: kBakeQ',await ev('kBakeQ?1:0'),'| perdido?',await ev('kCtxLost'));
for(let k=0;k<6;k++){await ev('(function(){for(let i=0;i<4;i++)kS.step(.05);return 1})()');await p.waitForTimeout(250)}
await ev(cam);await p.waitForTimeout(3500);await p.screenshot({path:'fig/ctx_c.png'});
console.log('depois: células prontas',await ev('(function(){let n=0;for(let i=0;i<kCap;i++)if(kOk[i])n++;return n})()'));
console.log([...new Set(errs)].slice(0,12).join('\n')||'sem erros');await b.close()})();
