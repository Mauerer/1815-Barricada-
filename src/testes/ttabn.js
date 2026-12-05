const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915}})).newPage();const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
console.log(await ev('JSON.stringify({TF:K_TF.n,TE:K_TE.n,TB:K_TB.n,TZ:K_TZ.n,FMAX:K_FMAX,T:ZDEATH.map(function(d){return d.T})})'));
console.log(await ev('(function(){let v66=90;ZDEATH.forEach(function(d){v66+=Math.max(9,Math.min(18,Math.round(d.T*4.5)))});return "v66 TZ.n="+(v66+ZDEATH.length)})()'));
console.log(errs.join('\n')||'sem erros');await b.close()})();
