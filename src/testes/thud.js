// v72: o HUD de comando na campanha, em pé e deitado, para ver o que há (e depois o novo). node rel/thud.js [nome]
const {chromium}=require('playwright');
(async()=>{const nm=process.argv[2]||'hud';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
for(const [w,h,o] of [[412,915,'pe'],[915,412,'deitado']]){const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
  const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
  await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
  await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000}).catch(()=>{});await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');await p.waitForTimeout(2500);
  await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/'+nm+'_'+o+'.png'});await ev('window.kAvHold=0;1');
  console.log(o,errs.join(' | ')||'sem erros');await ctx.close()}
await b.close()})();
