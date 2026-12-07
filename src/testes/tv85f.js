// v85: o corte de perto no pátio do castelo (carroças, castelo, capela) e a ficha de um soldado com o HUD novo
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await p.waitForTimeout(1500);
const cam=(u,v,h)=>ev('(function(){const q=kHg(kCap2.V,'+u+','+v+');kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+h+';kToastT=0;phaseEl.hidden=true;return 1})()');
await ev('(function(){const S=kS;for(let q=0;q<600;q++){S.step(.05);kGuide(.05,S);if(kWag){kWagStep(.05,S);kWagPlace(.05)}if(kCap2)kCap2Step(.05,S);S.events.length=0;kDlgQ.length=0}return 1})()');
await cam(12,14,9.5);await p.waitForTimeout(4000);await p.screenshot({path:'fig/v85_f1_patio.png'});
await cam(12,50,9);await ev('(function(){const S=kS;for(let i=0;i<S.nS;i++)if(S.kind[i]===0&&S.sec[i]===0){S.man=i;break}kUi();kCard();return 1})()');await p.waitForTimeout(3000);await p.screenshot({path:'fig/v85_f2_ficha.png'});
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
