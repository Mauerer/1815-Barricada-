// v82: as fotos de Hougoumont para mostrar: a conversa (jogo parado), a preparação com as obras marcadas no chão, os postos, e a
// barricada do portão norte apertada pela horda
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
const cam=(u,v,h)=>ev('(function(){const q=kHg(kCap2.V,'+u+','+v+');kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+h+';return 1})()');
await p.waitForTimeout(3500);await p.screenshot({path:'fig/v82_f1_conversa.png'});
await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(600);await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(3200);await p.screenshot({path:'fig/v82_f2_artilharia.png'});
for(let k=0;k<4;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(700)}
await p.waitForTimeout(1500);console.log('fase',await ev('kCap2.fase'),'pausa',await ev('kPause'));
await cam(45,34,62);await p.waitForTimeout(4500);await p.screenshot({path:'fig/v82_f3_postos.png'});
// as obras marcadas: Barricada armada, dois toques no portão norte e um parapeito; a foto com os pioneiros a caminho
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(k===47)kBarCede(S,e[1],e[2])});S.events.length=0;kObraStep(dt,S);kDlgQ.length=0}if(kDlgC)kDlgNext(true);return Math.round(S.time)})()');
await cam(5.5,65,9.5);
console.log(await ev(`(function(){const S=kS,P=function(u,v){return kHg(kCap2.V,u,v)};kEl('kprep-b').click();[[3.4,69.6],[6.1,69.6]].forEach(function(q){const w=P(q[0],q[1]);kObraPede(S,w[0],w[1],undefined,0)});const w=P(4.75,60);kFort='trincheira';kObraPede(S,w[0],w[1],undefined,1);kFort='barricada';kPrepUi();return kObras.length})()`));
await bloco(3);await ev('kToastT=0;phaseEl.hidden=true;1');await p.waitForTimeout(3500);await p.screenshot({path:'fig/v82_f4_obras.png'});
await bloco(45);await ev('kFort=null;kPrepUi();kToastT=0;phaseEl.hidden=true;1');await p.waitForTimeout(3500);await p.screenshot({path:'fig/v82_f5_prontas.png'});
console.log('obras feitas:',await ev('kS.works.length'),'fila',await ev('kObras.length'));
// a primeira onda: o bosque, o muro do jardim e os fuzileiros
await ev('kCap2.t=0;1');await bloco(46);await cam(62,-2,24);await p.waitForTimeout(4500);await p.screenshot({path:'fig/v82_f6_onda.png'});
console.log('onda:',await ev('JSON.stringify({onda:kCap2.onda,z:kS.zAlive,chuva:kChuva})'));
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
