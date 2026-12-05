// a gente da estrada de perto: os cinco tipos parados, e depois apontando, correndo e caídos
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await ready();await ev('kStart({s:3350});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(1000);
await ev('(function(){const S=kS,ST=CampSim.ST,F=[Math.sin(S.gf),Math.cos(S.gf)],R=[F[1],-F[0]],x0=S.ax+F[0]*9,z0=S.az+F[1]*9;window.__P=[];for(let k=0;k<5;k++){const x=x0+R[0]*(k-2)*1.6,z=z0+R[1]*(k-2)*1.6,q=S.addPerson(x,z,S.gf+Math.PI,ST.P_CIV,17+k,{tx:x,tz:z});S.pinfo[q]=1;__P.push(q)}kTx=x0;kTz=z0;kHalfT=4.5;kFogStep&&0;return 1})()');
await p.waitForTimeout(3500);await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/tfig_a.png'});await ev('window.kAvHold=0;1');
// apontar, carregar, correr, golpe e caído
await ev('(function(){const S=kS,ST=CampSim.ST,P=__P;S.ps[P[0]]=ST.P_AIM;S.pt[P[0]]=2;S.ps[P[1]]=ST.P_LOAD;S.pt[P[1]]=3;S.ps[P[2]]=ST.P_FIRE;S.pt[P[2]]=.1;S.ps[P[3]]=ST.P_DOWN;S.pinfo[P[3]]=1;S.pk[P[3]]=3;S.ps[P[4]]=ST.P_MELEE;S.pt[P[4]]=.4;window.__frz=setInterval(function(){S.pt[P[0]]=2;S.pt[P[1]]=3;S.pt[P[2]]=.1;S.pt[P[4]]=.4;S.ps[P[0]]=ST.P_AIM;S.ps[P[1]]=ST.P_LOAD;S.ps[P[2]]=ST.P_FIRE;S.ps[P[4]]=ST.P_MELEE},30);return 1})()');
await p.waitForTimeout(4000);await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/tfig_b.png'});
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
