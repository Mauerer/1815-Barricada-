// v71: a página das vozes: abre, toca uma fala e uma cena, troca o idioma e fotografa (telefone e computador). node rel/tvozpag.js
const {chromium}=require('playwright'),fs=require('fs');
fs.writeFileSync('vozpag/_teste.html','<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>'+fs.readFileSync('vozpag/vozes.html','utf8')+'</body></html>');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
for(const [w,h,nm] of [[390,844,'tel'],[1280,860,'pc']]){const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('file://'+process.cwd()+'/vozpag/_teste.html');await p.waitForTimeout(800);
  await p.screenshot({path:'fig/vozpag_'+nm+'.png'});
  await p.click('#c-fer [data-cena]');await p.waitForTimeout(1500);
  const st=await p.evaluate(()=>({nome:document.getElementById('dname').textContent,txt:document.getElementById('dtx').textContent,st:document.getElementById('dst').textContent,on:document.querySelectorAll('.row.on').length,larg:document.documentElement.scrollWidth}));
  console.log(nm,JSON.stringify(st));await p.screenshot({path:'fig/vozpag_'+nm+'_cena.png'});
  await p.click('.seg button[data-l="en"]');await p.waitForTimeout(400);await p.locator('#c-pru').scrollIntoViewIfNeeded();await p.waitForTimeout(300);await p.screenshot({path:'fig/vozpag_'+nm+'_en.png'});
  await p.locator('#agrid').scrollIntoViewIfNeeded();await p.waitForTimeout(300);await p.screenshot({path:'fig/vozpag_'+nm+'_aud.png'});
  console.log(errs.join(' | ')||'sem erros');await ctx.close()}
await b.close()})();
