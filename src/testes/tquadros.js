// todos os quadros de todas as tabelas posam sem erro (os conjuntos dados na linha de comando)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const SETS=(process.argv[2]||'0,1,2,3,4,5,22,27,37,41,42,43,44').split(',').map(Number);
console.log(await p.evaluate(S=>__ev(`(function(){const R={};for(const set of [${S.join(',')}]){const U=kUnit(set,false),u=U.u,T=kTabOf(set);let n=0,bad=[];for(const nm in T){const q=T[nm];if(!q||q.length<2)continue;for(let k=0;k<q[1];k++){const F=U.P.fn[q[0]+k];if(!F)continue;
    if(u._hid){for(const o of u._hid)o.visible=true;u._hid=null}if(u._v0)for(const o of u._v0)o[0].visible=o[1];try{F[0](u);n++}catch(e){if(bad.length<3)bad.push(nm+k+': '+e.message.slice(0,60))}}}R[set]=n+(bad.length?' ERROS '+bad.join(' | '):' ok')}return JSON.stringify(R)})()`),SETS));
console.log(errs.slice(0,4).join('\n')||'sem erros');await b.close()})();
