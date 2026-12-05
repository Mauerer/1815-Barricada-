// os acontecimentos da marcha, um por vez, num começo limpo: node rel/tev.js <civis|franceses|milicia|roda> [s]
const {chromium}=require('playwright');
(async()=>{const T=process.argv[2]||'civis',S0=+(process.argv[3]||3350),INTRO=process.argv[4]==='intro';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:process.env.LAND?{width:915,height:412}:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))errs.push('CON '+m.text().slice(0,200))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html'+(INTRO?'?intro':'')+'#campanha');await p.waitForTimeout(1500);if(process.env.FULL)await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(1200);
if(INTRO){await ev('kIntroDone=true;kDlgQ.length=0;kDlgC=null;kDlgEnd&&kDlgEnd(true);1');await p.waitForTimeout(500)}
const st=()=>ev('(function(){const S=kS,c={};for(let p=0;p<S.nP;p++){const k=["","civ","mil","fra"][S.pk[p]]+":"+S.ps[p];c[k]=(c[k]||0)+1}let ch=0;for(let i=0;i<S.nZ;i++)if(S.zs[i]===2||S.zs[i]===3)ch++;return JSON.stringify({gente:c,caca:ch,vivos:S.alive,feridos:S.down,racoes:S.food,log:kEvLog,over:S.over})})()');
const run=async(n)=>{await ev('(function(){for(let i=0;i<'+n+';i++)kS.step(.05);return 1})()');await p.waitForTimeout(350)};
const cam=async(x,h)=>{await ev('(function(){'+x+'})();kHalfT='+(h||14)+';1');await p.waitForTimeout(1400)};
const shot=async(n)=>{await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/tev_'+n+'.png'});await ev('window.kAvHold=0;1')};
const mid='const S=kS;let x=0,z=0,n=0;for(let p=0;p<S.nP;p++)if(S.ps[p]<8&&S.pk[p]){x+=S.px[p];z+=S.pz[p];n++}if(n){x/=n;z/=n;kTx=(x*2+S.ax)/3;kTz=(z*2+S.az)/3}';
await ev('kEvs=[{s:kProg-1,t:"'+(T==='franceses2'?'franceses':T)+'",on:false},{s:kProg+600,t:"milicia",on:false}];kDirT=0;1');await p.waitForTimeout(1200);
console.log(T,'nasceu:',await st());
if(T==='civis'){for(let k=0;k<12;k++){await run(20);const d=await ev('(function(){const S=kS;let m=1e9;for(let p=0;p<S.nP;p++)if(S.ps[p]<8&&S.pk[p]===1)m=Math.min(m,Math.hypot(S.px[p]-S.ax,S.pz[p]-S.az));return m})()');if(d<42)break}
  await cam(mid,13);await shot('civis_a');await run(30);await cam(mid,13);await shot('civis_b');await run(240);console.log('  depois:',await st());
  // v67: os civis salvos seguem atrás da última carroça
  for(let k=0;k<3;k++){await run(120);console.log('  civis (distância à carroça de trás):',await ev('(function(){const S=kS,W=S.W||[],F=[Math.sin(S.gf),Math.cos(S.gf)];let w=null,bb=1e9;for(const q of W){if(!q.alive)continue;const pr=(q.x-S.ax)*F[0]+(q.z-S.az)*F[1];if(pr<bb){bb=pr;w=q}}const r=[];for(let p=0;p<S.nP;p++)if(S.pk[p]===1&&S.ps[p]<8)r.push(w?Math.hypot(S.px[p]-w.x,S.pz[p]-w.z).toFixed(0):Math.hypot(S.px[p]-S.ax,S.pz[p]-S.az).toFixed(0)+"a");return r.join(" ")})()'))}
  await cam('const S=kS;let x=0,z=0,n=0;for(let p=0;p<S.nP;p++)if(S.ps[p]<8&&S.pk[p]===1){x+=S.px[p];z+=S.pz[p];n++}if(n){kTx=x/n;kTz=z/n}',12);await shot('civis_c')}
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
// v66: as conversas (com o rosto de quem fala): completa a fala, fotografa, passa à seguinte
const dlg=async(n,max)=>{for(let k=0;k<(max||8);k++){let d='';for(let w=0;w<12&&!d;w++){await p.waitForTimeout(250);d=await ev('kDlgC?JSON.stringify([kDlgC.who?kDlgC.who.n:"capitão",kDlgC.t]):""')}if(!d)break;await ev('kDlgNext(false);if(kDlgC){kDlgN=kDlgC.t.length;kEl("kd-txt").textContent=kDlgC.t;kEl("kdlg").classList.add("fim")}1');await p.waitForTimeout(400);console.log('    fala',d);if(k<5)await p.screenshot({path:'fig/tev_'+n+'_d'+k+'.png'});await ev('kDlgNext(false);1')}};
const vivosA='(function(){const e=kEvs[0];return e.P?e.P.filter(p=>kS.pk[p]===4&&kS.ps[p]<8).length:-1})()';
if(T==='prussianos'||T==='resgate'){for(let k=0;k<40&&!(await ev('kEvs[0].P?1:0'));k++){await ev('(function(){const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+45));kS.order(q[0]-kOx,q[1]-kOz);return 1})()');await run(20)}
  const e=JSON.parse(await ev('JSON.stringify({t:kEvs[0].t,P:kEvs[0].P,h:kEvs[0].h,cx:kEvs[0].cx,cz:kEvs[0].cz})'));console.log('  evento',JSON.stringify(e));
  const alvo='{x:kEvs[0].cx,z:kEvs[0].cz}';
  await cam('const h='+alvo+';kTx=h.x;kTz=h.z',11);await shot(T+'_a');
  for(let k=0;k<110;k++){await ev('(function(){const h='+alvo+',dx=h.x-kS.ax,dz=h.z-kS.az,L=Math.hypot(dx,dz)||1,r=L>16?L-14:0;if(r>0)kS.order(kS.ax+dx/L*r,kS.az+dz/L*r);return 1})()');await run(16);
    const f=JSON.parse(await ev('JSON.stringify({at:!!kEvs[0].ativo,fim:!!kEvs[0].fim,q:kDlgQ.length+(kDlgC?1:0)})'));if(k===10||k===22){await cam('const h='+alvo+';kTx=(h.x*2+kS.ax)/3;kTz=(h.z*2+kS.az)/3',13);await shot(T+'_b'+k)}
    if(k%5===0)console.log('   ',k,await ev('(function(){const e=kEvs[0],h='+alvo+';let zp=0;for(let i=0;i<kS.nZ;i++)if(kS.zs[i]<10&&Math.hypot(kS.zx[i]-h.x,kS.zz[i]-h.z)<34)zp++;const hh=e.h>=0&&kS.H[e.h]?kS.H[e.h]:null,R=hh?Math.max(hh.hx,hh.hz):0;let pe=0;const zh={};if(hh)for(let i=0;i<kS.nZ;i++)if(kS.zs[i]<10&&Math.hypot(kS.zx[i]-hh.x,kS.zz[i]-hh.z)<R+2.4){pe++;const k=kS.zs[i]+(kS.zin[i]?"i":"")+(kS.houseAt(kS.zx[i],kS.zz[i])>=0?"h":"");zh[k]=(zh[k]||0)+1}const sh={};for(let i=0;i<kS.nS;i++)if(kS.ss[i]<14){sh[kS.ss[i]]=(sh[kS.ss[i]]||0)+1}return JSON.stringify({sold:sh,bando:kEvBando(kS,e,40),perto:pe,zh:zh,lt:e.lt||0,cd:Math.round(Math.hypot(kS.ax-h.x,kS.az-h.z)),at:!!e.ativo,viv:e.P.filter(p=>kS.pk[p]===4&&kS.ps[p]<8).length,zp:zp,ps:e.P.map(p=>kS.ps[p]).join(),pause:kPause})})()'));if(f.fim)break}
  console.log('  fim:',await ev('kEvs[0].fim?1:0'),'| aliados vivos:',await ev(vivosA),'| na companhia:',await ev('(function(){let n=0;for(let i=0;i<kS.nS;i++)if(kS.sset[i]>=22&&kS.ss[i]<14)n++;return n})()'),'| tropa',await ev('kS.alive'));
  await cam(mid,10);await dlg(T,6);await run(40);await cam('let x=0,z=0,n=0;for(let i=0;i<kS.nS;i++)if(kS.sset[i]>=22&&kS.ss[i]<14){x+=kS.sx[i];z+=kS.sz[i];n++}if(n){kTx=x/n;kTz=z/n}',8);await shot(T+'_c');console.log('  depois:',await st())}
if(T==='franceses2'){await ev('(function(){const e=kEvs[0];kS.order(kS.px[e.p]+1.5,kS.pz[e.p]+3);return 1})()');for(let k=0;k<40;k++){await run(30);if(+(await ev("kS.pinfo[kEvs[0].p]")))break}
  await cam('const e=kEvs[0];kTx=kS.px[e.p];kTz=kS.pz[e.p]',8);await dlg('fran',6)}
if(T==='sobrev'){const r=await ev('(function(){const S=kS;let b=-1,bd=1e9;for(let k=0;k<S.H.length;k++){const h=S.H[k];if(!h.d.length)continue;const d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<bd){bd=d;b=k}}const h=S.H[b];const R=Math.random;Math.random=()=>.1;kSobN=0;kSobrev(S,h.x,h.z);Math.random=R;kTx=h.x;kTz=h.z;kHalfT=10;return b+" "+Math.round(bd)})()');console.log('  casa',r,'gente',await st());
  await p.waitForTimeout(1200);await dlg('sobrev',3);for(let k=0;k<20;k++){await run(20);if(+(await ev('kS.food')))break}console.log('  depois:',await st())}
if(T==='chegada'){await ev('kAvQ.length=0;kAvT=0;kAviso("","Braine-l’Alleud","Vila · 2 km de Mont-Saint-Jean","lugar");1');await p.waitForTimeout(2300);await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/tev_chegada.png'});await ev('window.kAvHold=0;kAvT=0;1');
  await p.waitForTimeout(3600);await ev('kAviso("CAPÍTULO II","Braine-l’Alleud","A vila que ninguém defendeu","cap");1');await p.waitForTimeout(2300);await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/tev_capitulo.png'});await ev('window.kAvHold=0;1');
  await p.waitForTimeout(4800);await ev('kObjQ.push("Siga a estrada até Merbe-Braine");kToast("Carroça 1: +10 cartuchos (restam 40)");1');await p.waitForTimeout(900);await p.screenshot({path:'fig/tev_objetivo.png'})}
console.log([...new Set(errs)].slice(0,8).join('\n')||'sem erros');await b.close()})();
