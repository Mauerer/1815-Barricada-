// v85: o HUD enxuto — estado normal, os botões que alternam, Mais aberto, grupo escolhido
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});await p.waitForTimeout(500);
console.log('modo:',await p.evaluate(()=>document.body.className+' | k-full '+document.getElementById('k-full').textContent+' | menu oculto '+document.getElementById('k-menu').hidden));
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await p.waitForTimeout(4500);
await ev('(function(){const q=kHg(kCap2.V,14,50);kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf=17;kToastT=0;phaseEl.hidden=true;return 1})()');await p.waitForTimeout(2500);await p.screenshot({path:'fig/v85_c1_hud.png'});
console.log(await p.evaluate(()=>{const R=[];['kfs','k-pz','k-esc','k-menu','k-full','kmini','kros','kpel','bar-campanha','k-filc','k-velc','k-fogo','kprep'].forEach(id=>{const e=document.getElementById(id);const r=e.getBoundingClientRect(),cs=getComputedStyle(e);R.push(id+': '+(e.hidden||cs.display==='none'?'oculto':Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)+'x'+Math.round(r.height)))});return R.join(' | ')}));
await p.click('#k-filc');await p.click('#k-velc');console.log('alternou:',await ev('JSON.stringify({ranks:kS.ranks,vel:kVel,lb:kEl("k-velc").textContent})'));await p.click('#k-velc');await p.click('#k-velc');await p.click('#k-filc');await p.click('#k-filc');
console.log('voltou:',await ev('JSON.stringify({ranks:kS.ranks,vel:kVel})'));
await p.click('#k-menu');await p.waitForTimeout(700);await p.screenshot({path:'fig/v85_c2_mais.png'});await p.click('#k-menu');
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
