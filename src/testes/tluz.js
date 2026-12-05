// v69: a mesma cena com a luz do acabamento em várias medidas (sombra das nuvens, vinheta, memória da névoa)
const {chromium}=require('playwright');
(async()=>{const S0=+(process.argv[2]||450),Z=+(process.argv[3]||30);const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1200);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await ready();
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();await ev('kEvs=[];kAvOff=true;1');
await ev('(function(){const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+60));kS.order(q[0]-kOx,q[1]-kOz);return 1})()');
for(let k=0;k<14;k++){await ev('(function(){for(let i=0;i<8;i++)kS.step(.05);return 1})()');await p.waitForTimeout(200)}
await ev('kPause=true;kHalfT='+Z+';1');await p.waitForTimeout(4000);
const V=JSON.parse(process.argv[4]||'[[0.4,0.58,0.4],[0,0.58,0.4],[0,0.3,0.4],[0,0.3,0.55]]');
for(let k=0;k<V.length;k++){const v=V[k];await ev('kGroundU.uClS.value='+v[0]+';kPMat.uniforms.uVig.value='+v[1]+';kPMat.uniforms.uMem.value='+v[2]+';1');await p.waitForTimeout(1500);await p.screenshot({path:'fig/luz_'+k+'.png'})}
console.log(errs.join('\n')||'sem erros');await b.close()})();
