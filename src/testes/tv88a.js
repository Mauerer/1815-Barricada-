// v88: o painel Como jogar — o botão Ajuda abre e pausa; Entendi fecha, devolve a pausa e guarda que já foi visto
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
await p.addInitScript(()=>{window.FSQ_HG=1});const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await p.waitForTimeout(5000);
console.log('antes:',await ev('JSON.stringify({painel:!kEl("kajuda").hidden,pausa:kPause,botao:kEl("k-ajuda").textContent})'));
await p.click('#k-ajuda');await p.waitForTimeout(600);await p.screenshot({path:'fig/v88_ajuda.png'});
const r=await p.evaluate(()=>{const e=document.getElementById('kajuda').getBoundingClientRect(),s=document.getElementById('kajuda');return {x:Math.round(e.left),y:Math.round(e.top),w:Math.round(e.width),h:Math.round(e.height),rola:s.scrollHeight>s.clientHeight+2}});
console.log('aberto:',await ev('JSON.stringify({painel:!kEl("kajuda").hidden,pausa:kPause})'),JSON.stringify(r));
await p.click('#kajuda-ok');await p.waitForTimeout(400);console.log('fechado:',await ev('JSON.stringify({painel:!kEl("kajuda").hidden,pausa:kPause})'),await p.evaluate(()=>localStorage.getItem('barricada-ajuda')));
console.log(errs.length?errs.slice(0,5).join('\n'):'sem erros');await b.close()})();
