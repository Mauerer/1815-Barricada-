// v75: o sobrevivente que sai de uma casa revistada aparece (figura) e fala; fotografa logo que sai e uns segundos depois
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await ev('kStart({s:'+(process.argv[2]||3350)+'});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(1200);
const r=await ev('(function(){const S=kS;let hb=-1,bd=1e9;for(let i=0;i<S.H.length;i++){const h=S.H[i],d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<bd&&d>12){bd=d;hb=i}}const h=S.H[hb],R=Math.random;Math.random=function(){return .01};kAvOff=false;const ant=new Set(kSobP),flags=[kAvOff,kIntroDone,kSobN,kMap.real,S.houseAt(h.x,h.z)];try{kSobrev(S,h.x,h.z)}finally{Math.random=R}let q=-1;kSobP.forEach(function(x){if(!ant.has(x))q=x});window.__q=q;if(q>=0){kTx=S.px[q];kTz=S.pz[q];kHalfT=7}return JSON.stringify({flags:flags,casa:hb,dist:Math.round(bd),pessoa:q,set:q>=0?S.pset[q]:-1,fala:kDlgQ.map(function(x){return x.t}).concat(kDlgC?[kDlgC.t]:[])})})()');
console.log('sobrevivente:',r);await p.waitForTimeout(2500);await p.screenshot({path:'fig/sobrev_a.png'});
for(let k=0;k<6;k++){await ev('(function(){for(let i=0;i<20;i++)kS.step(.05);const q=__q;if(q>=0){kTx=kS.px[q];kTz=kS.pz[q]}return 1})()');await p.waitForTimeout(400)}
await p.waitForTimeout(1500);await p.screenshot({path:'fig/sobrev_b.png'});console.log('depois:',await ev('(function(){const q=__q,S=kS;return JSON.stringify({ps:S.ps[q],pk:S.pk[q],pinfo:S.pinfo[q],x:Math.round(S.px[q]),z:Math.round(S.pz[q]),dcomp:Math.round(Math.hypot(S.px[q]-S.ax,S.pz[q]-S.az))})})()'));
console.log(errs.join('\n')||'sem erros');await b.close()})();
