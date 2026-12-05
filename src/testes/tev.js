// os acontecimentos da marcha, um por vez, num começo limpo: node rel/tev.js <civis|franceses|milicia|roda> [s]
const {chromium}=require('playwright');
(async()=>{const T=process.argv[2]||'civis',S0=+(process.argv[3]||3350),INTRO=process.argv[4]==='intro';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))errs.push('CON '+m.text().slice(0,200))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html'+(INTRO?'?intro':'')+'#campanha');await p.waitForTimeout(1500);await ready();
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(1200);
if(INTRO){await ev('kIntroDone=true;kDlgQ.length=0;kDlgC=null;kDlgEnd&&kDlgEnd(true);1');await p.waitForTimeout(500)}
const st=()=>ev('(function(){const S=kS,c={};for(let p=0;p<S.nP;p++){const k=["","civ","mil","fra"][S.pk[p]]+":"+S.ps[p];c[k]=(c[k]||0)+1}let ch=0;for(let i=0;i<S.nZ;i++)if(S.zs[i]===2||S.zs[i]===3)ch++;return JSON.stringify({gente:c,caca:ch,vivos:S.alive,feridos:S.down,racoes:S.food,log:kEvLog,over:S.over})})()');
const run=async(n)=>{await ev('(function(){for(let i=0;i<'+n+';i++)kS.step(.05);return 1})()');await p.waitForTimeout(350)};
const cam=async(x,h)=>{await ev('(function(){'+x+'})();kHalfT='+(h||14)+';1');await p.waitForTimeout(1400)};
const shot=async(n)=>{await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/tev_'+n+'.png'});await ev('window.kAvHold=0;1')};
const mid='const S=kS;let x=0,z=0,n=0;for(let p=0;p<S.nP;p++)if(S.ps[p]<8&&S.pk[p]){x+=S.px[p];z+=S.pz[p];n++}if(n){x/=n;z/=n;kTx=(x*2+S.ax)/3;kTz=(z*2+S.az)/3}';
await ev('kEvs=[{s:kProg-1,t:"'+T+'",on:false},{s:kProg+600,t:"milicia",on:false}];kDirT=0;1');await p.waitForTimeout(1200);
console.log(T,'nasceu:',await st());
if(T==='civis'){for(let k=0;k<12;k++){await run(20);const d=await ev('(function(){const S=kS;let m=1e9;for(let p=0;p<S.nP;p++)if(S.ps[p]<8&&S.pk[p]===1)m=Math.min(m,Math.hypot(S.px[p]-S.ax,S.pz[p]-S.az));return m})()');if(d<42)break}
  await cam(mid,13);await shot('civis_a');await run(30);await cam(mid,13);await shot('civis_b');await run(240);console.log('  depois:',await st())}
if(T==='franceses'){await ev('(function(){const e=kEvs[0];kS.order(kS.px[e.p]+1.5,kS.pz[e.p]+3);return 1})()');for(let k=0;k<40;k++){await run(30);if(+(await ev("kS.pinfo[kEvs[0].p]")))break}
  await cam('const e=kEvs[0];kTx=kS.px[e.p];kTz=kS.pz[e.p]',9);await shot('fran_a');console.log('  o ferido falou:',await ev('kS.pinfo[kEvs[0].p]'),'| avisado:',await ev('JSON.stringify(kEvs.filter(q=>q.avisado).map(q=>q.t))'),'| fala:',await ev('JSON.stringify(kDlgQ.map(q=>q.t).concat(kDlgC?[kDlgC.t]:[]))'));
  await run(240);await cam('const e=kEvs[0];kTx=kS.px[e.p];kTz=kS.pz[e.p]',9);await shot('fran_b');console.log('  depois:',await st())}
if(T==='milicia'){const e=JSON.parse(await ev('JSON.stringify(kEvs[0])'));console.log('  bando',e.g,'homens',e.n);await ev('(function(){const e=kEvs[0];kS.order(e.x,e.z);return 1})()');
  for(let k=0;k<70;k++){await run(15);const r=+(await ev('(function(){let n=0;for(let p=0;p<kS.nP;p++)if(kS.pk[p]===2&&(kS.ps[p]===2||kS.ps[p]===3||kS.ps[p]===4))n++;return n})()'));if(r>=2)break}
  await cam(mid,15);await shot('mil_a');await run(12);await cam(mid,15);await shot('mil_b');await run(300);console.log('  depois:',await st())}
if(T==='roda'){console.log('  carroças',await ev('kWag.map(w=>[w.alive,w.drv,w.p>w.spL].join("/")).join(" ")'),'| quebrada',await ev('kWag.map(w=>w.broken?1:0).join("")'),'| conserta',await ev('JSON.stringify(kWag.map(w=>w.rep))'));
  await cam('const w=kWag.find(w=>w.broken);if(w){kTx=w.bx;kTz=w.bz2}',6);await p.waitForTimeout(3600);await shot('roda_a');
  for(let k=0;k<8;k++){await run(30);const r=await ev('(function(){const w=kWag.find(w=>w.broken);return w&&w.rep>=0?kS.ss[w.rep]:-1})()');if(+r===10)break}
  await cam('const w=kWag.find(w=>w.broken);if(w){kTx=w.bx;kTz=w.bz2}',6);await p.waitForTimeout(3600);await shot('roda_b');
  for(let k=0;k<10;k++){await run(40);if(await ev('kWag.every(w=>!w.broken)'))break}console.log('  consertada:',await ev('kWag.every(w=>!w.broken)'),await st())}
console.log([...new Set(errs)].slice(0,8).join('\n')||'sem erros');await b.close()})();
