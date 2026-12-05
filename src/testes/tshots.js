// capturas para o usuário: node rel/tshots.js <relevo|civis|franceses|milicia|roda>
const {chromium}=require('playwright');
(async()=>{const T=process.argv[2]||'civis',S0={relevo:5200,civis:3350,franceses:3350,milicia:950,roda:3350}[T];
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await ready();
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(2500);
for(let k=0;k<6;k++){const h=await p.$('#kd-pula');if(h&&await h.isVisible()){await h.tap();break}await p.waitForTimeout(700)}
await p.waitForTimeout(1500);await ev('kDlgQ.length=0;kObjQ.length=0;kAvQ.length=0;1');await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await p.waitForTimeout(1200);
const run=async(n)=>{await ev('(function(){for(let i=0;i<'+n+';i++)kS.step(.05);return 1})()');await p.waitForTimeout(300)};
const cam=async(x,h)=>{await ev('(function(){'+x+'})();kHalfT='+(h||14)+';1');await p.waitForTimeout(1200)};
const shot=async(n)=>{await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/s_'+n+'.png'});await ev('window.kAvHold=0;1')};
const fala=()=>ev('kDlgC?kDlgC.t:(kDlgQ[0]?kDlgQ[0].t:"")');
const mid='const S=kS;let x=0,z=0,n=0;for(let p=0;p<S.nP;p++)if(S.ps[p]<8&&S.pk[p]){x+=S.px[p];z+=S.pz[p];n++}if(n){x/=n;z/=n;kTx=(x*2+S.ax)/3;kTz=(z*2+S.az)/3}';
if(T==='relevo'){await cam('kTx=kS.ax;kTz=kS.az',42);await p.waitForTimeout(1500);await shot('relevo');}
else{await ev('kEvs=[{s:kProg-1,t:"'+T+'",on:false},{s:kProg+700,t:"milicia",on:false}];kDirT=0;1');await p.waitForTimeout(1500);}
if(T==='civis'){for(let k=0;k<14;k++){await run(20);const d=+(await ev('(function(){const S=kS;let m=1e9;for(let p=0;p<S.nP;p++)if(S.ps[p]<8&&S.pk[p]===1)m=Math.min(m,Math.hypot(S.px[p]-S.ax,S.pz[p]-S.az));return m})()'));if(d<40)break}
  const near='const S=kS;let b=-1,bd=1e9;for(let p=0;p<S.nP;p++){if(S.ps[p]>=8||S.pk[p]!==1)continue;const d=Math.hypot(S.px[p]-S.ax,S.pz[p]-S.az);if(d<bd){bd=d;b=p}}if(b>=0){kTx=S.px[b];kTz=S.pz[b]}';
  await ev('kDlgQ.length=0;kDlgC=null;kDiz(K_FALAS.civis);1');await cam(near,13);await p.waitForTimeout(2200);await ev(near+';1');await p.waitForTimeout(400);
  console.log('gente:',await ev('(function(){const S=kS,o=[];for(let p=0;p<S.nP;p++)if(S.pk[p])o.push(S.ps[p]+"@"+Math.hypot(S.px[p]-S.ax,S.pz[p]-S.az).toFixed(0)+"m névoa "+kFogAt(S.px[p],S.pz[p]).toFixed(2));return o.join(" | ")})()'));await shot('civis');console.log('fala:',await fala())}
if(T==='franceses'){await ev('(function(){const e=kEvs[0];kS.order(kS.px[e.p]+1.5,kS.pz[e.p]+3);return 1})()');for(let k=0;k<45;k++){await run(30);if(+(await ev('kS.pinfo[kEvs[0].p]')))break}
  await cam('const e=kEvs[0];kTx=kS.px[e.p];kTz=kS.pz[e.p]',9);await ev('kDlgQ.length=0;kDlgC=null;kDiz(K_FALAS.info_mil);kToast("« Les paysans… ils tirent sur les Anglais… »");1');await p.waitForTimeout(2600);await shot('franceses');console.log('fala:',await fala(),'| ferido',await ev('kS.ps[kEvs[0].p]'))}
if(T==='milicia'){const e=JSON.parse(await ev('JSON.stringify(kEvs[0])'));console.log('sebe',e.sebe,'homens',e.n);await ev('(function(){const e=kEvs[0];kS.order(e.mx,e.mz);return 1})()');
  for(let k=0;k<80;k++){await run(12);const r=+(await ev('(function(){let n=0;for(let p=0;p<kS.nP;p++)if(kS.pk[p]===2&&(kS.ps[p]===2||kS.ps[p]===3||kS.ps[p]===4))n++;return n})()'));if(r>=2)break}
  const mm='const S=kS;let x=0,z=0,n=0;for(let p=0;p<S.nP;p++)if(S.pk[p]===2&&S.ps[p]<8){x+=S.px[p];z+=S.pz[p];n++}if(n){kTx=(x/n)*.8+S.ax*.2;kTz=(z/n)*.8+S.az*.2}';
  await ev('kS.halt();1');await run(10);await cam(mm,12);await ev('kDlgQ.length=0;kDlgC=null;kDiz(K_FALAS.milicia);kToastT=0;phaseEl.hidden=true;1');await p.waitForTimeout(2600);await ev(mm+';1');await p.waitForTimeout(500);await shot('milicia');console.log('fala:',await fala(),'| milicianos',await ev('(function(){const o=[];for(let p=0;p<kS.nP;p++)if(kS.pk[p]===2)o.push(kS.ps[p]+"@"+Math.hypot(kS.px[p]-kS.ax,kS.pz[p]-kS.az).toFixed(0));return o.join(" ")})()'))}
if(T==='roda'){await p.waitForTimeout(500);await ev('kDlgQ.length=0;kDlgC=null;kDiz(K_FALAS.roda);1');for(let k=0;k<8;k++){await run(20);const r=+(await ev('(function(){const w=kWag.find(w=>w.broken);return w&&w.rep>=0?kS.ss[w.rep]:-1})()'));if(r===10)break}
  await cam('const w=kWag.find(w=>w.broken);if(w&&w.loose){kTx=(w.loose.position.x+w.bx)/2;kTz=(w.loose.position.z+w.bz2)/2}',6.5);await ev('kDlgQ.length=0;kDlgC=null;kDiz(K_FALAS.roda);kToastT=0;phaseEl.hidden=true;1');await p.waitForTimeout(2600);await shot('roda');console.log('fala:',await fala(),'| quebrada',await ev('kWag.map(w=>w.broken?1:0).join("")'))}
console.log(T,errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
