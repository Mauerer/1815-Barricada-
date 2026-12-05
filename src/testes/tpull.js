// v64: o condutor arrancado do banco (forçado: um infectado agarra o condutor da carroça 1)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:640,height:480},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(800);
const ev=c=>p.evaluate(x=>__ev(x),c);
const r=await ev("(function(){kS.fire=false;kWagHold=kWagS(kWag[1]);const w=kWag[1],d=w.drv,c=Math.cos(w.sf),s=Math.sin(w.sf),zx=w.sx+c*1.4,zz=w.sz-s*1.4,z=kS.addZombie(zx,zz,3,CampSim.ST.Z_ATK);kS.ztg[z]=d;kS.zf[z]=Math.atan2(w.sx-zx,w.sz-zz);kS.ss[d]=CampSim.ST.S_GRAB;kS.st[d]=0;kS.sgz[d]=z;kS.step(1/30);kTx=w.sx;kTz=w.sz;kHalfT=kHalf=4.2;return 'condutor '+d+' sdrv '+kS.sdrv[d]+' eventos '+kS.events.map(function(e){return e[0]}).join(',')})()");
console.log(r);
// deixa a página tratar o evento e congela a meio da queda
for(let k=0;k<40;k++){await p.waitForTimeout(40);const t=await ev("(function(){const q=kPull[kWag[1].drv>=0?kWag[1].drv:Object.keys(kPull)[0]];const v=Object.values(kPull)[0];return v?v.t:-1})()");if(t>.18){await ev('kPause=true;kPull[Object.keys(kPull)[0]].t=.28;1');break}}
console.log('na queda:',await ev("(function(){const i=+Object.keys(kPull)[0];if(isNaN(i))return 'sem queda';const z=kS.sgz[i];return 'homem '+i+' ss '+kS.ss[i]+' pos '+kS.sx[i].toFixed(2)+','+kS.sz[i].toFixed(2)+' banco '+kPull[i].x0.toFixed(2)+','+kPull[i].z0.toFixed(2)+' zumbi '+z+(z>=0?' em '+kS.zx[z].toFixed(2)+','+kS.zz[z].toFixed(2)+' zs '+kS.zs[z]:'')})()"));await ev('kHalfT=kHalf=3.2;kAz=kAzT=kAz+2.2;1');await p.waitForTimeout(1200);await p.screenshot({path:'fig/v64_puxado1.png'});
await ev("kPause=false;1");await p.waitForTimeout(1500);console.log('depois:',await ev("(function(){const w=kWag[1];let i=-1;for(let j=0;j<kS.nS;j++)if(kS.sgz[j]>=0||kS.ss[j]===5){i=j}return i<0?'ninguém agarrado':'homem '+i+' ss '+kS.ss[i]+' pos '+kS.sx[i].toFixed(2)+','+kS.sz[i].toFixed(2)})()"));await ev('kPause=true;1');await p.waitForTimeout(800);await p.screenshot({path:'fig/v64_puxado2.png'});
console.log(errs.join('|')||'sem erros');await b.close()})();
