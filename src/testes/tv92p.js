// v92: a pausa (a dica de que se pode salvar a qualquer momento) e a confirmação depois de tocar em Salvar, como no celular
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await ready();await p.waitForTimeout(2500);await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();return 1})()');
await ev('kStart({s:3400});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(4000);await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();return 1})()');await p.waitForTimeout(3000);
await ev('kPause=true;kUi();1');await p.waitForTimeout(800);await p.screenshot({path:'entrega92/pausa.png'});
console.log('dica:',await p.evaluate(()=>{const q=document.getElementById('kp-ok');return q.hidden?'(escondida)':q.textContent}));
await p.evaluate(()=>{document.querySelector('#kpausa [data-o="salvar"]').click()});await p.waitForTimeout(600);await p.screenshot({path:'entrega92/pausa_salvo.png'});
console.log('confirmação:',await p.evaluate(()=>document.getElementById('kp-ok').textContent));
console.log(errs.slice(0,3).join(' | ')||'sem erros');await b.close()})();
