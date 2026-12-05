// depuração: o que cada corpo está mostrando (célula, chave, pronto)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1200);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await ready();
await ev('kStart({s:4300});1');await p.waitForTimeout(800);await ready();await ev('kEvs=[];1');
await ev('(function(){const S=kS;for(let k=0;k<30;k++){const a=(k/30-.5)*2.2,r=14+(k%5)*2.5;S.addZombie(S.ax+Math.sin(S.gf+a)*r,S.az+Math.cos(S.gf+a)*r,k%7,CampSim.ST.Z_CHASE,.3,0)}return 1})()');
for(let k=0;k<30;k++){await ev('(function(){for(let i=0;i<8;i++)kS.step(.05);return 1})()');await p.waitForTimeout(200)}
await p.waitForTimeout(3000);
const r=await ev(`(function(){const S=kS,out=[];for(let i=0;i<S.nC&&out.length<40;i++){if(S.ckind[i]!==0)continue;const sl=kDead.C[i*3]+kDead.C[i*3+1]*kCols,key=kKeyOf[sl];let ks='-';if(key>=0){const d=key%K_ND,q=(key-d)/K_ND,fr=q%K_FMAX,set=(q-fr)/K_FMAX;ks=set+'/'+fr+'/'+d}
 const T=kTabOf(S.cset[i]),dk=S.cpose[i]-50,q=T['zc'+dk];out.push(i+': set '+S.cset[i]+' cp '+S.cpose[i]+' zc'+dk+'='+(q?q[0]:'?')+' sl '+sl+' key '+ks+' ok '+kOk[sl]+' pin '+kPin[sl]+' tint '+kDead.C[i*3+2].toFixed(2)+' y '+kDead.P[i*3+1].toFixed(2))}
 return 'nC '+S.nC+' inst '+kDead.g.instanceCount+' vis '+kDead.m.visible+' kDeadN '+kDeadN+'\\n'+out.join('\\n')})()`);
console.log(r);
const s=await ev('(function(){const S=kS;let n=0,dz=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]===CampSim.ST.Z_DYING)dz++;if(S.zs[i]===CampSim.ST.Z_DEAD)n++}return "zumbis "+S.nZ+" dying "+dz+" dead "+n})()');console.log(s);
console.log(errs.join('\n')||'sem erros');await b.close()})();
