// v89b: o tutorial do capitão com as falas novas (Escolher, obras, tábuas, Ajuda): cada fala aparece e acende o que mostra
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:859,height:386},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(1500);
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutQueue();return 1})()');
for(let k=0;k<16;k++){await p.waitForTimeout(900);const r=await ev('JSON.stringify({t:kDlgC?kDlgC.t.slice(0,48):null,w:kDlgC?kDlgC.w:null,alvo:document.body.dataset.tut||"",on:kTutOn})');console.log(k,r);
  const o=JSON.parse(r);if(!o.t)break;if(o.alvo==='pio'){await p.screenshot({path:'fig/v89_tut_pio.png'})}
  await ev('(function(){if(kDlgC&&kDlgC.w)kTutEv(kDlgC.w);else if(kDlgC)kDlgNext(false);return 1})()')}
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
