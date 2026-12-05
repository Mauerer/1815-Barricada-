// v69: o retrato da ficha de vários soldados (cada um com o seu cabelo) e do capitão (sempre o mesmo)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1200);
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await ev('kStart({s:300});1');await p.waitForTimeout(800);await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const L=JSON.parse(await ev(`(function(){const R=[],S=kS;let n=0;for(let i=0;i<S.nS&&R.length<12;i++){const K=S.kind[i];if(K===1&&R.some(r=>r.k===1))continue;if(K===0&&n>=7)continue;if(K===0)n++;const fs=S.sset[i]||(K===7?14:K),c=document.createElement('canvas');kFaceTo(fs,c,96,undefined,undefined,undefined,undefined,kAppOf(i));R.push({k:K,u:c.toDataURL()})}return JSON.stringify(R)})()`));
require('fs').writeFileSync('/tmp/fichas.html','<body style="margin:0;background:#3c3a33;display:flex;flex-wrap:wrap;width:'+(96*6)+'px">'+L.map(r=>'<img src="'+r.u+'" style="width:96px;height:96px;image-rendering:pixelated">').join('')+'</body>');
const q=await b.newPage({viewport:{width:96*6,height:96*2}});await q.goto('file:///tmp/fichas.html');await q.screenshot({path:'fig/fichas_v69.png'});
console.log('tipos',L.map(r=>r.k).join(','));console.log(errs.join('\n')||'sem erros');await b.close()})();
