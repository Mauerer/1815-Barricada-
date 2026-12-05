// retratos grandes dos franceses que se juntam (casaca azul; barretina descoberta com placa, ou coberta) e da milícia
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const SETS=(process.argv[2]||'22,23,24,25,26').split(',').map(Number),OUT=process.argv[3]||'fig/franceses_v67.png',SZ=+(process.argv[4]||300);
const urls=JSON.parse(await ev('(function(){const R=[];for(const s of ['+SETS.join(',')+']){kPrep(s);const c=document.createElement("canvas");kFaceTo(s,c,'+SZ+',1.0,.95,.42,.1);R.push(c.toDataURL())}return JSON.stringify(R)})()'));
const fs=require('fs');fs.writeFileSync('/tmp/fig_fra.html','<body style="margin:0;background:#3c3a33;display:flex">'+urls.map(u=>'<img src="'+u+'" style="width:'+SZ+'px;height:'+SZ+'px;image-rendering:pixelated">').join('')+'</body>');
const q=await b.newPage({viewport:{width:SZ*SETS.length,height:SZ},deviceScaleFactor:1});await q.goto('file:///tmp/fig_fra.html');await q.screenshot({path:OUT});
console.log(errs.join('\n')||'sem erros');await b.close()})();
