// v70: a escolha da dificuldade pelo menu. Campanha abre a escolha; Recruta começa uma marcha com as medidas dele; voltando ao
// menu, aparece Continuar a marcha; Desesperado começa outra. Confere as medidas na simulação e fotografa a escolha.
// node rel/tdif.js [en]
const {chromium}=require('playwright');
(async()=>{const EN=process.argv.includes('en');const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2});
if(EN)await ctx.addInitScript(()=>{try{localStorage.setItem('barricada-cfg2',JSON.stringify({lang:1}))}catch(e){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const medidas=()=>ev('JSON.stringify({dif:CFG.dif,zK:kS.zK,vK:kS.vK,vel:kS.zspK,saque:kS.lootK,falha:kS.pfalha,municao:kS.ammo,carrocas:kWag?kWag.map(w=>w.ammo+"/"+w.food).join(" "):"-",infectados:kS.nZ})');
await p.goto('file://'+process.cwd()+'/real.html#menu');await p.waitForTimeout(2500);
await p.click('#mn-main button[data-a="campanha"]');await p.waitForTimeout(600);
console.log('escolha aberta:',await p.evaluate(()=>!document.getElementById('mn-dif').hidden),'· continuar à vista:',await p.evaluate(()=>!document.querySelector('#mn-dif [data-a="continuar"]').hidden),
  '· textos:',await p.evaluate(()=>[...document.querySelectorAll('#mn-dif .mn-dt,#mn-dif button')].filter(e=>!e.hidden).map(e=>e.innerText.replace(/\n/g,' / ')).join(' | ')));
await p.screenshot({path:'fig/menu_dif'+(EN?'_en':'')+'.png'});
await p.click('#mn-dif button[data-d="0"]');await p.waitForTimeout(2500);await ready();await p.waitForTimeout(1500);console.log('Recruta:',await medidas());
await p.evaluate(()=>{location.hash='#menu'});await p.waitForTimeout(1500);await p.click('#mn-main button[data-a="campanha"]');await p.waitForTimeout(500);
console.log('com marcha em andamento, continuar à vista:',await p.evaluate(()=>!document.querySelector('#mn-dif [data-a="continuar"]').hidden));
await p.click('#mn-dif button[data-d="2"]');await p.waitForTimeout(2500);await ready();await p.waitForTimeout(1500);console.log('Desesperado:',await medidas());
await p.evaluate(()=>{location.hash='#menu'});await p.waitForTimeout(1500);await p.click('#mn-main button[data-a="campanha"]');await p.waitForTimeout(500);await p.click('#mn-dif button[data-d="1"]');await p.waitForTimeout(2500);await ready();await p.waitForTimeout(1500);console.log('Veterano:',await medidas());
console.log(errs.join('\n')||'sem erros');await b.close()})();
