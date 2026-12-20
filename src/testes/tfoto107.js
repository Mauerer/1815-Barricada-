// v107 (navegador, Hougoumont sozinho): fotos do portão sul (fechado; arrombado) e da porta do jardim pequeno. Uso: OUT=exp107/fotos node rel/tfoto107.js
const {chromium}=require('playwright'),fs=require('fs');const OUT=process.env.OUT||'exp107/fotos';
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(600)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kFortDica=2;1');
const cam=(u,v,h)=>ev(`(function(){const q=kHg(kCap2.V,${u},${v});kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf=${h};return 1})()`);
const foto=async n=>{await p.waitForTimeout(2600);await ev('phaseEl.hidden=true;kToastT=0;kMaoDS=null;kMaoDT=0;1');await p.waitForTimeout(400);await p.screenshot({path:OUT+'/'+n+'.jpg',type:'jpeg',quality:90})};
console.log('portões:',await ev('JSON.stringify(kS.portoes.map(function(p){return [p.hp,p.hp0]}))'));
await cam(5.1,2,7);await foto('portao_sul_fechado');
await cam(30.9,-1,7);await foto('porta_jardim_pequeno');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(k===47){kBarCede(S,e[1],e[2],e[4]);if(e[4]===5)kPortCede(S,e[5])}});S.events.length=0;kObraStep(dt,S);kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return 1})()');
await ev('kCap2.onda=1;kCap2.fase=2;kCap2.t=.1;1');await bloco(70);await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');await cam(6,-3,11);await foto('batalha_portao_sul');
await ev('kS.portaoAbre(0);1');await p.waitForTimeout(800);await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');await bloco(6);await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');await cam(5.1,4,8);await foto('portao_sul_arrombado');
console.log(errs.slice(0,5).join('\n')||'sem erros de página');await b.close()})();
