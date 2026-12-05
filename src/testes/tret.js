// retratos de corpo inteiro dos uniformes (fotografados do modelo, sem o atlas): node rel/tret.js 22,23,... [giro]
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:600,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await ready();
const sets=(process.argv[2]||'22,23,24,25,26').split(','),rots=(process.argv[3]||'.42,2.9').split(',').map(Number),out=process.argv[4]||'fig/ret.png';
const urls=JSON.parse(await ev('(function(){const R=[];for(const s of '+JSON.stringify(sets.map(Number))+')for(const r of '+JSON.stringify(rots)+'){const c=document.createElement("canvas");const U=kUnit(s,false);const old=kFaceTo;kFaceTo(s,c,200,1.02,.98,r);R.push(c.toDataURL())}return JSON.stringify(R)})()'));
// gira: kFaceTo usa sempre .42; a segunda vista gira a peça antes
const html='<body style="margin:0;background:#4a4a40">'+urls.map(u=>'<img src="'+u+'" style="width:200px;height:200px;image-rendering:pixelated">').join('')+'</body>';
fs.writeFileSync('/tmp/ret.html',html);const q=await b.newPage({viewport:{width:200*rots.length,height:200*sets.length}});await q.goto('file:///tmp/ret.html');await q.screenshot({path:out,fullPage:true});
console.log(errs.join('\n')||'sem erros');await b.close()})();
