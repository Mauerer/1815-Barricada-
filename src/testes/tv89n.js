// v89b: o painel Como jogar no tamanho de um celular deitado (859 x 386, dpr 3): cabe, está na letra do HUD e fecha com um toque
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:859,height:386},hasTouch:true,isMobile:true,deviceScaleFactor:3});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(2500);
console.log('aberto sozinho:',await p.evaluate(()=>!document.getElementById('kajuda').hidden),'| rótulo da oficina:',await p.evaluate(()=>{const e=document.getElementById('busy');return getComputedStyle(e).display+' '+e.textContent}));
await p.evaluate(()=>{document.getElementById('k-ajuda').click()});await p.waitForTimeout(600);
console.log('painel:',await p.evaluate(()=>{const e=document.getElementById('kajuda'),r=e.getBoundingClientRect(),bt=document.getElementById('kajuda-ok').getBoundingClientRect();return JSON.stringify({aberto:!e.hidden,caixa:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],tela:[innerWidth,innerHeight],rola:e.scrollHeight>e.clientHeight+1,botaoVisivel:bt.bottom<=r.bottom+1&&bt.top>=r.top,fonte:getComputedStyle(e).fontFamily})}));
await p.screenshot({path:'fig/v89_ajuda.png'});
const r=await p.evaluate(()=>{const e=document.getElementById('kajuda').getBoundingClientRect();return [e.left+e.width*.3,e.top+e.height*.5]});await p.touchscreen.tap(r[0],r[1]);await p.waitForTimeout(400);
console.log('depois de um toque no meio do painel, aberto:',await p.evaluate(()=>!document.getElementById('kajuda').hidden),'| pausa:',await ev('kPause'));
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
