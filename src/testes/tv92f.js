// v92: uma foto, como no celular, do balão de uma fala da horda ("São centenas!") ou do fogo, no meio da luta
const {chromium}=require('playwright');const OUT=process.argv[2]||'entrega92/fala_horda.png',CAT=(process.argv[3]||'cen,dez').split(',');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await ev('kStart({s:2600});1');await p.waitForTimeout(800);await ready();await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000}).catch(()=>{});await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kEvs=[];kPause=false;kTutOn=false;campZoom(9);1');
await ev(`(function(){window._F=[];const kb=kBark;kBark=function(S,cat,x,z,q){const r=kb(S,cat,x,z,q);if(r)_F.push(cat);return r};kBarkReset();kBk.t=0;return 1})()`);
await p.waitForTimeout(3000);
await ev(`(function(){const S=kS,ST=CampSim.ST;for(let k=0;k<64;k++){const a=S.gf+Math.PI*.9*(k/64-.5),d=22+Math.random()*10;S.addZombie(S.ax+Math.sin(a)*d,S.az+Math.cos(a)*d,k%3,ST.Z_CHASE,false,false)}return 1})()`);
let ok='';for(let k=0;k<240;k++){await p.waitForTimeout(500);const f=JSON.parse(await ev('JSON.stringify(_F)'));const c=f.find(function(x){return CAT.indexOf(x)>=0});if(c){ok=c;await p.waitForTimeout(250);break}}
await p.screenshot({path:OUT});console.log('fala:',ok||'(nenhuma das esperadas)','| balão:',await p.evaluate(()=>{const e=document.getElementById('kbark');return e&&!e.hidden?e.textContent:'(sem balão)'}),'| todas:',await ev('JSON.stringify(_F)'));
console.log(errs.slice(0,3).join(' | ')||'sem erros');await b.close()})();
