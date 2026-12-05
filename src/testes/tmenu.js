// o menu do jogo (fotografia em pé e deitado)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
for(const [w,h,n] of [[412,915,'pe'],[915,412,'deitado']]){const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
  await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'barricada.html')+'#menu');await p.waitForTimeout(2500);await p.screenshot({path:'fig/menu_'+n+'.png'});
  if(process.env.CFG){const ok=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Configura/i.test(x.textContent));if(b){b.click();return true}return false});await p.waitForTimeout(800);if(ok)await p.screenshot({path:'fig/menu_'+n+'_cfg.png'})}
  console.log(n,errs.join(' | ')||'sem erros');await ctx.close()}
await b.close()})();
