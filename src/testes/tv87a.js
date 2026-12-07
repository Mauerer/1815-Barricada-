// v87: a companhia tem fuzileiros de polaina alta (tipo 0) e de calça comprida (tipo 51); a figura nova desenha-se sem erro
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
await p.addInitScript(()=>{window.FSQ_HG=1});const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await p.waitForTimeout(6000);
console.log(await ev('(function(){const S=kS;let a=0,b=0;for(let i=0;i<S.nS;i++)if(S.kind[i]===0){if(S.sset[i]===51)b++;else if(!S.sset[i])a++}return "fuzileiros de polaina "+a+", de calça comprida "+b+", erros de pose "+kPoseErr.length})()'));
await ev('(function(){const q=kHg(kCap2.V,10.5,50);kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf=5;return 1})()');await p.waitForTimeout(5000);await p.screenshot({path:'fig/v87c_jogo.png'});
console.log(errs.length?errs.slice(0,5).join('\n'):'sem erros');await b.close()})();
