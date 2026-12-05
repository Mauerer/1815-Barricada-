// o menu do jogo (fotografia em pé e deitado)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
for(const [w,h,n] of [[412,915,'pe'],[915,412,'deitado'],[360,740,'pequeno']]){const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2});if(process.env.EN)await ctx.addInitScript(()=>{try{localStorage.setItem('barricada-cfg2',JSON.stringify({lang:1}))}catch(e){}});const p=await ctx.newPage();const sx=process.env.EN?'_en':'';const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
  await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'barricada.html')+'#menu');await p.waitForTimeout(2500);await p.screenshot({path:'fig/menu_'+n+sx+'.png'});
  if(process.env.CFG){const ok=await p.evaluate(()=>{const b=document.querySelector('#mn-main button[data-a="config"]');if(b){b.click();return true}return false});await p.waitForTimeout(800);if(ok)await p.screenshot({path:'fig/menu_'+n+sx+'_cfg.png'});console.log(n,'Voltar à vista:',await p.evaluate(()=>{const r=document.querySelector('#mn-cfg button[data-a="voltar"]').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth}))}
  console.log(n,errs.join(' | ')||'sem erros');await ctx.close()}
await b.close()})();
