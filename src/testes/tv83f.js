// v83: a foto do monte — infectados amontoados contra o muro leste do jardim, com seis homens do lado de dentro
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});
const cam=(u,v,h)=>ev('(function(){const q=kHg(kCap2.V,'+u+','+v+');kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+h+';return 1})()');
const bloco=T=>ev('(function(){const S=kS,dt=.05;window.__c=window.__c||{};for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);S.events.forEach(function(e){const k=e[0];window.__c[k]=(window.__c[k]||0)+1});S.events.length=0;kDlgQ.length=0}if(kDlgC)kDlgNext(true);return Math.round(S.time)})()');
await ev('kCap2.fim=true;kEl("kprep").hidden=true;kSlow=false;1');
console.log(await ev(`(function(){const S=kS,ST=CampSim.ST,q=kHg(kCap2.V,105.5,30);kGrpLimpa();let n=0;for(let i=0;i<S.nS&&n<8;i++)if(S.sec[i]===1&&S.kind[i]===0&&S.ss[i]<ST.S_DOWN){kGrp.push(i);kGrpS[i]=1;n++}kGrpOrdem(S,q[0],q[1],HG_LESTE);S.fire=false;return n+' homens mandados ao muro leste'})()`));
await bloco(45);
console.log(await ev(`(function(){const S=kS,ST=CampSim.ST,q0=kHg(kCap2.V,105.5,30);const d=kGrp.map(function(i){return Math.round(Math.hypot(S.sx[i]-q0[0],S.sz[i]-q0[1]))});for(let k=0;k<20;k++){const q=kHg(kCap2.V,121+Math.random()*6,30+(Math.random()-.5)*6);S.addZombie(q[0],q[1],k%5,ST.Z_IDLE,0,0)}return 'distâncias '+d.join(',')})()`));
await cam(110,30,7.5);await ev('kPause=true;1');let foto=0;
for(let k=0;k<14&&foto<2;k++){await bloco(3);const r=JSON.parse(await ev(`(function(){const S=kS,ST=CampSim.ST;let alto=0,mx=0,v=0,den=0;const V=kCap2.V;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;v++;if(S.zpl[i]>0){alto++;mx=Math.max(mx,S.zpl[i])}const dx=S.zx[i]-V[0],dz=S.zz[i]-V[1],u=dx*HG_C-dz*HG_S;if(u<109.6)den++}return JSON.stringify({vivos:v,noMonte:alto,altura:Math.round(mx*100)/100,dentro:den,escalou:window.__c[51]||0})})()`));console.log('  ',JSON.stringify(r));
  if((foto===0&&r.noMonte>=5)||(foto===1&&r.escalou>=2)){foto++;await ev('kPause=false;1');await p.waitForTimeout(700);await ev('kPause=true;1');await p.waitForTimeout(2500);await p.evaluate(()=>{const e=document.getElementById('kpausa')||document.querySelector('.kpausa');if(e)e.style.visibility='hidden'});await p.screenshot({path:'fig/v83_f'+foto+'_monte.png'})}}
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
