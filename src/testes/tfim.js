// v69: o quadro do fim da marcha. Vitória (pelo caminho de verdade: a fala do capitão e depois o quadro), o botão
// Recomeçar, e a derrota; em português e em inglês, em pé e deitado. node rel/tfim.js [en] [deitado]
const {chromium}=require('playwright');
(async()=>{const EN=process.argv.includes('en'),LAND=process.argv.includes('deitado'),tag=(EN?'en':'pt')+(LAND?'_deitado':'');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:LAND?{width:915,height:412}:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2});
await ctx.addInitScript(l=>{try{localStorage.setItem('barricada-cfg2',JSON.stringify({lang:l}))}catch(e){}},EN?1:0);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000});await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kAvQ.length=0;kObjQ.length=0;1');await p.waitForTimeout(600);
// o aplicativo vai para segundo plano no meio da marcha: o jogo fica em pausa
console.log('segundo plano: em pausa antes',await ev('kPause'),'· depois',await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));const r=__ev('kPause');delete document.hidden;Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));return r}));
await ev('kPause=false;kUi();1');
// vitória: algumas baixas, um aliado e civis, como numa marcha de verdade
await ev('(function(){const S=kS;S.lost=7;S.kills=243;S.time=1873;kRecrN=4;kCivN=3;if(kWag&&kWag[2])kWag[2].alive=false;S.won=true;S.over=true;return 1})()');
const t0=Date.now();await p.waitForFunction(()=>__ev('kFimOn'),null,{timeout:60000});console.log('quadro em',((Date.now()-t0)/1000).toFixed(1),'s; a fala do fim saiu:',await ev('!!kSaid.fim'));
await p.waitForTimeout(2000);await p.screenshot({path:'fig/fim_vitoria_'+tag+'.png'});
console.log('vitória:',await p.evaluate(()=>document.getElementById('kfim').innerText.replace(/\n+/g,' | ')));
// Recomeçar pelo botão do quadro
await p.evaluate(()=>{const x=document.querySelector('#kfim button[data-o="novo"]');x.click()});await p.waitForTimeout(1500);await ready();
console.log('depois de recomeçar: quadro escondido',await p.evaluate(()=>document.getElementById('kfim').hidden),'· jogo novo',await ev('!kS.over&&kS.alive'));
await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000});await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kAvQ.length=0;kObjQ.length=0;1');await p.waitForTimeout(600);
// derrota: o capitão cai a caminho do próximo lugar
await ev('(function(){const S=kS;S.lost=19;S.kills=88;S.time=642;kProg=2500;kNext=kWP.PT[1].n;S.ss[S.cap]=CampSim.ST.S_DYING;S.over=true;return 1})()');
await p.waitForFunction(()=>__ev('kFimOn'),null,{timeout:60000});await p.waitForTimeout(2000);await p.screenshot({path:'fig/fim_derrota_'+tag+'.png'});
console.log('derrota:',await p.evaluate(()=>document.getElementById('kfim').innerText.replace(/\n+/g,' | ')));
console.log(errs.join('\n')||'sem erros');await b.close()})();
