const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' | '+(e.stack||'').split('\n').slice(1,4).join(' ')));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,300))});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(+(process.argv[2]||25000));
console.log(errs.slice(0,8).join('\n')||'sem erros');console.log(await p.evaluate(()=>{try{return __ev('JSON.stringify({ready:kReady,bake:!!kBakeQ,load:kLoading,pose:kPoseErr.slice(0,6)})')}catch(e){return 'EXC '+e.message}}));await b.close()})();
