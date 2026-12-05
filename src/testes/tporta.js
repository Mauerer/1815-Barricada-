// v63: um só arromba a porta, os outros esperam encostados; e a vista mais longa (névoa)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:852,height:393},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await p.waitForTimeout(1500);
const ev=c=>p.evaluate(x=>__ev(x),c);
// a vista: câmera afastada sobre a companhia

// a casa mais perto e a revista
const r=await ev("(function(){let hb=-1,bd=1e9;kS.H.forEach(function(h,k){const d=Math.hypot(h.x-kS.ccx,h.z-kS.ccz);if(d<bd&&!h.looted&&!h.open&&h.d.some(function(q){return !q.open})){bd=d;hb=k}});const h=kS.H[hb];kS.order(h.x+(h.d[0].nx)*9,h.z+(h.d[0].nz)*9);for(let t=0;t<30*30;t++){kS.step(1/30);kS.events.length=0}const n=kS.search(hb);let op=-1,max=0;for(let t=0;t<30*60;t++){kS.step(1/30);kS.events.length=0;let c=0;for(let i=0;i<kS.nS;i++)if(kS.shs[i]===hb&&kS.ss[i]===CampSim.ST.S_OPEN)c++;max=Math.max(max,c);if(c&&kS.st[[...Array(kS.nS).keys()].find(i=>kS.shs[i]===hb&&kS.ss[i]===CampSim.ST.S_OPEN)]>.6){op=t;break}}const d=h.d[kS.sdr[[...Array(kS.nS).keys()].find(i=>kS.shs[i]===hb)]||0];kPause=true;kTx=d.x+d.nx*1.5;kTz=d.z+d.nz*1.5;kHalfT=kHalf=6;return [hb,bd.toFixed(0),n,op,max,h.nome||'']})()");
console.log('revista',r);await p.waitForTimeout(2500);await p.screenshot({path:'fig/v63_porta.png'});
console.log(errs.join('|')||'sem erros');await b.close()})();
