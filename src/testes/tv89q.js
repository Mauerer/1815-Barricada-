// v89c: as dicas de construir na hora, em Hougoumont: o cartão do machado pisca e as duas dicas saem, uma de cada vez
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:859,height:386},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await p.waitForTimeout(2500);
const toast=()=>p.evaluate(()=>{const e=document.querySelector('#ktoast,.toast,#toast');return e?e.textContent.slice(0,120):'?'});
console.log('preparação:',await ev('JSON.stringify({dica:kFortDica,pisca:document.body.dataset.tut||""})'),'|',await toast());
await p.screenshot({path:'fig/v89_dica1.png'});
await p.evaluate(()=>{document.querySelector('#kros button.pio').click()});await p.waitForTimeout(800);
console.log('depois de tocar no machado:',await ev('JSON.stringify({dica:kFortDica,pisca:document.body.dataset.tut||"",homem:kS.man,tipo:kS.man>=0?kS.kind[kS.man]:-1})'),'|',await toast());
await p.screenshot({path:'fig/v89_dica2.png'});
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
