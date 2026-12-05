// varredura visual: a companhia em vários pontos da rota, de perto e de longe, de dois lados (procura defeitos de desenho)
const {chromium}=require('playwright');
(async()=>{const SS=(process.argv[2]||'120,2500,4300,6000,7600,9300').split(',').map(Number);const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+' '+m.text().slice(0,200))});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1200);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await ready();
for(const s of SS){await ev('kStart({s:'+s+'});1');await p.waitForTimeout(800);await ready();await ev('kEvs=[];kAvOff=true;1');await p.waitForTimeout(4000);
  await p.screenshot({path:'fig/varre_'+s+'_a.png'});
  await ev('kHalfT=7;kAzT+=Math.PI/2;1');await p.waitForTimeout(5000);await p.screenshot({path:'fig/varre_'+s+'_b.png'});
  await ev('kHalfT=24;kAzT+=Math.PI*.75;1');await p.waitForTimeout(5000);await p.screenshot({path:'fig/varre_'+s+'_c.png'});
  console.log(s,'ok',await ev('kFps'))}
console.log([...new Set(errs)].slice(0,20).join('\n')||'sem erros');await b.close()})();
