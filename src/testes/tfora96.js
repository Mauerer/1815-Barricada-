// v96: uma fala de fora do tutorial no meio dele (como o sobrevivente da revista) passa na frente das que faltam e o tutorial continua
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push(e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(3000);
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kIntroDone=true;kAvOff=false;kPause=false;kS.zLimpa();CFG.tut=1;kUi();kTutQueue();return 1})()');
const r=[];const atual=()=>ev('kDlgC?(kDlgC.tut?"tut: ":"fora: ")+kDlgC.t.slice(0,40):"nenhuma"');
await p.waitForTimeout(3000);r.push('1: '+await atual());
await ev("kTutEv('marcha');1");await p.waitForTimeout(1500);r.push('2: '+await atual());
await ev("kDlgQ.push({t:'Fala de teste de fora do tutorial.',p:false,who:null});1");await p.waitForTimeout(800);r.push('fila: '+await ev('kDlgQ.map(function(q){return q.tut?"T":"F"}).join("")'));
await ev("kTutEv('frente');1");await p.waitForTimeout(1500);r.push('3: '+await atual());
await ev("if(kDlgC)kDlgNext(false);if(kDlgC)kDlgNext(false);1");await p.waitForTimeout(1500);r.push('4: '+await atual()+' | tutorial '+(await ev('kTutOn')?'ligado':'desligado'));
console.log(r.join('\n'));console.log(errs.slice(0,4).join('\n')||'sem erros');await b.close()})();
