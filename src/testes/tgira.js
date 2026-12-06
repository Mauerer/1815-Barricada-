// v73: em pé num celular (navegador), a tela "Gire o celular" cobre tudo e o tempo do jogo para; deitado, some e o jogo segue.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html?intro&gira#campanha');await p.waitForTimeout(1500);await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.setViewportSize({width:915,height:412});await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000}).catch(()=>{});await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutOn=false;1');await p.setViewportSize({width:412,height:915});await p.waitForTimeout(800);
const vis=()=>p.evaluate(()=>getComputedStyle(document.getElementById('kgira')).display!=='none');
await ev('kPause=false;document.body.classList.remove("kobjon");1');const t0=+await ev('kS.time');await p.waitForTimeout(2500);const t1=+await ev('kS.time');
console.log('em pé: tela de girar',await vis(),'· kGira',await ev('kGira'),'· o tempo andou',(t1-t0).toFixed(2),'s');await p.screenshot({path:'fig/gira_pe.png'});
await p.setViewportSize({width:915,height:412});await p.waitForTimeout(800);await ev('kPause=false;1');const t2=+await ev('kS.time');await p.waitForTimeout(2500);const t3=+await ev('kS.time');
console.log('estado:',await ev('JSON.stringify({p:kPause,i:kIntroDone,d:!!kDlgC,t:typeof kTutOn!=="undefined"&&kTutOn,v:kVel,over:kS.over,load:kLoading,r:kReady,slow:kSlow,fs:document.body.className})'));console.log('deitado: tela de girar',await vis(),'· kGira',await ev('kGira'),'· o tempo andou',(t3-t2).toFixed(2),'s');
console.log(errs.join('\n')||'sem erros');await b.close()})();
