// v75: a tela de abertura (sem o atalho dos testes): fotografa a barra, o "Toque para começar" e o menu depois do toque, e
// confere que a música começou (elemento de áudio a tocar) sem a bandeira de autoplay do navegador
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});await ctx.addInitScript(()=>{Object.defineProperty(window,'K_TESTE',{get(){return 0},set(){},configurable:false})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForTimeout(600);await p.screenshot({path:'fig/boot_a.png'});
console.log('carregando:',await p.evaluate(()=>{const e=document.getElementById('kboot');return {visivel:!e.hidden,pronto:e.classList.contains('pronto'),barra:document.getElementById('kb-fill').style.width}}));
await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(800);await p.screenshot({path:'fig/boot_b.png'});
console.log('pronto:',await p.evaluate(()=>({texto:document.querySelector('#kboot .kb-toque').textContent,musica:__ev('JSON.stringify(SND.musica())')})));
await p.touchscreen.tap(450,200);await p.waitForTimeout(3500);await p.screenshot({path:'fig/boot_c.png'});
console.log('depois do toque:',await p.evaluate(()=>({abertura:!document.getElementById('kboot').hidden,musica:__ev('JSON.stringify(SND.musica())'),ambiente:__ev('SND.ready()'),rodape:document.getElementById('mn-foot').textContent,botoes:[...document.querySelectorAll('#mn-main button')].map(b=>b.textContent)})));
console.log(errs.join('\n')||'sem erros');await b.close()})();
