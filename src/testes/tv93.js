// v93 (navegador, como no celular deitado): AS MECÂNICAS NOVAS. Na estrada da campanha, um cenário depois do outro: o veterano
// (apelido e ficha), a mordida (Cirurgião; a febre e quem vira; Dar fim), a bandeira no chão (o pano no mapa, quem a ergue, tocar
// nela, a perdida), o berrador (pálido, prepara, berra e acorda os de longe), os cartuchos dos caídos (sozinhos, com a companhia
// calma), o conhecido do 2º batalhão, uma luta de perto (mortes de verdade para o livro) e o Livro da Companhia na pausa.
// Uso: node rel/tv93.js [cenários separados por vírgula] [pasta das fotos]
const {chromium}=require('playwright');const fs=require('fs');
const CEN=(process.argv[2]||'veterano,mordida,bandeira,berrador,cartuchos,conhecido,luta,livro').split(','),OUT=process.argv[3]||'entrega93';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}},
  ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await ready();await p.waitForTimeout(2500);await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();return 1})()');
await ev('kStart({s:2600});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(4000);await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kEvs=[];kPause=false;kIntroDone=true;kAvOff=false;return 1})()');await p.waitForTimeout(2000);
// anota os avisos e as falas
await ev(`(function(){window._T=[];window._F=[];const kt=kToast;kToast=function(t){_T.push([+(kS.time||0).toFixed(1),t]);return kt(t)};
  const kb=kBark;kBark=function(S,cat,x,z,q){const r=kb(S,cat,x,z,q);if(r)_F.push([+(kS.time||0).toFixed(1),cat,kBk.ult[cat],kBk.i]);return r};return 1})()`);
const espera=async(seg,cond)=>{const t0=+await ev('kS.time');for(let k=0;k<600;k++){await p.waitForTimeout(400);if(cond&&await ev(cond)===true)return true;const t=+await ev('kS.time');if(t-t0>=seg)break}return false};
const limpa=()=>ev('(function(){const S=kS;S.zLimpa();S.halt();kBarkReset();kBk.t=0;kDlgQ.length=0;if(kDlgC)kDlgNext(true);kEvs=[];return 1})()');
const fuz=(n)=>evj(`(function(){const S=kS,ST=CampSim.ST,L=[];for(let i=0;i<S.nS;i++)if(S.kind[i]===0&&S.sec8[i]>=0&&S.sec8[i]<8&&S.ss[i]<ST.S_PIN&&!S.snac[i]&&!S.sdrv[i]&&!S.sinf[i]&&!S.sin[i])L.push(i);
  L.sort(function(a,b){return Math.hypot(S.sx[a]-S.ax,S.sz[a]-S.az)-Math.hypot(S.sx[b]-S.ax,S.sz[b]-S.az)});return L.slice(0,${n})})()`);
const toasts=async(t0)=>(await evj('_T')).filter(q=>q[0]>=t0).map(q=>q[0]+'s '+q[1]);
const falas=async(t0)=>(await evj('_F')).filter(q=>q[0]>=t0).map(q=>q[0]+'s '+q[1]+':'+q[2]);
const foto=async(nome)=>{await p.screenshot({path:OUT+'/'+nome+'.png'});console.log('  foto',OUT+'/'+nome+'.png')};
const cam=(x,z,h)=>ev(`kTx=${x};kTz=${z};kHalfT=${h||9};1`);
await ev(`window._cen=function(){const S=kS;let x=0,z=0,n=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_PIN||S.sdrv[i])continue;x+=S.sx[i];z+=S.sz[i];n++}return [x/n,z/n]};1`);
for(const c of CEN){await limpa();await p.waitForTimeout(600);const t0=+await ev('kS.time');console.log('== '+c);
  if(c==='veterano'){const [i]=await fuz(1);
    await ev(`(function(){const S=kS,i=${i};S.skl[i]=8;kVetS[i]=6;kVetM[i]=2;S.events.push([2,S.sx[i]+3,S.sz[i]+3,0,i]);return 1})()`);await p.waitForTimeout(700);
    const r=await evj(`{nick:kNick[${i}],txt:kNickTxt(${i}),vet:kS.svet[${i}]}`);console.log('  apelido',JSON.stringify(r));
    await ev(`kS.man=${i};kArm=null;kUi();1`);const q=await evj(`[kS.sx[${i}],kS.sz[${i}]]`);await cam(q[0],q[1],8);await p.waitForTimeout(1500);
    console.log('  ficha:',await p.evaluate(()=>['kc-rank','kc-name','kc-state'].map(id=>document.getElementById(id).textContent).join(' | ')));await foto('veterano');
    await ev('kS.man=-1;kUi();1')}
  else if(c==='mordida'){const [i,j,k]=await fuz(3);
    // 1) Cirurgião antes da febre
    await ev(`kS.morde(${i});1`);await p.waitForTimeout(600);await ev(`kS.man=${i};kArm=null;kUi();1`);let q=await evj(`[kS.sx[${i}],kS.sz[${i}]]`);await cam(q[0],q[1],7);await p.waitForTimeout(1400);
    console.log('  botões na ficha do mordido:',JSON.stringify(await p.evaluate(()=>({cir:!document.getElementById('k-cirg').hidden,fim:!document.getElementById('k-dfim').hidden,estado:document.getElementById('kc-state').textContent}))));
    await foto('mordido');
    await p.evaluate(()=>document.getElementById('k-cirg').click());await p.waitForTimeout(400);
    console.log('  depois de Cirurgião:',JSON.stringify(await evj(`{st:kS.ss[${i}],down:kS.ss[${i}]===CampSim.ST.S_DOWN,cau:kS.scau[${i}]}`)));
    const cur=await espera(45,`!kS.sinf[${i}]||kS.ss[${i}]>=CampSim.ST.S_DYING`);console.log('  tratado:',cur,JSON.stringify(await evj(`{sinf:kS.sinf[${i}],st:kS.ss[${i}]}`)));
    // 2) a febre e quem vira
    await ev(`(function(){const S=kS,j=${j};S.morde(j);S.sinT[j]=S.sinN[j]-.3;return 1})()`);await p.waitForTimeout(1500);
    await ev(`kS.man=${j};kUi();1`);q=await evj(`[kS.sx[${j}],kS.sz[${j}]]`);await cam(q[0],q[1],7);await p.waitForTimeout(1200);
    console.log('  com febre:',JSON.stringify(await evj(`{sinf:kS.sinf[${j}]}`)),await p.evaluate(()=>document.getElementById('kc-state').textContent));await foto('febre');
    const nz0=+await ev('kS.zAlive');await ev(`(function(){const S=kS;S.man=-1;S.sinT[${j}]=S.sinD[${j}]-.3;return 1})()`);await espera(5,`kS.ss[${j}]===CampSim.ST.S_DEAD`);
    console.log('  virou:',JSON.stringify(await evj(`{st:kS.ss[${j}],zumbis:kS.zAlive,antes:${nz0},livro:kLivro.length?kLivro[kLivro.length-1]:null}`)));
    await ev('kS.zLimpa();1');
    // 3) Dar fim (dois toques)
    await ev(`kS.morde(${k});kS.man=${k};kUi();1`);await p.waitForTimeout(800);await p.evaluate(()=>document.getElementById('k-dfim').click());await p.waitForTimeout(300);
    console.log('  1º toque em Dar fim:',JSON.stringify(await evj(`{st:kS.ss[${k}],aviso:_T[_T.length-1][1]}`)));
    await p.evaluate(()=>document.getElementById('k-dfim').click());await espera(4);
    console.log('  2º toque:',JSON.stringify(await evj(`{st:kS.ss[${k}],livro:kLivro[kLivro.length-1]}`)));
    console.log('  avisos:',(await toasts(t0)).join(' / '));console.log('  falas:',(await falas(t0)).join(', '))}
  else if(c==='bandeira'){
    const bi=+await ev('(function(){const S=kS;for(let i=0;i<S.nS;i++)if(S.kind[i]===CampSim.K.BAN&&S.ss[i]<CampSim.ST.S_PIN)return i;return -1})()');
    await ev(`kS.soltaBand(${bi});1`);await p.waitForTimeout(300);let B=await evj('kS.band.map(function(b){return [b.k,+b.x.toFixed(1),+b.z.toFixed(1)]})');console.log('  caiu do',bi,JSON.stringify(B),'pano no mapa:',await ev('kBandM.size'));
    await cam(B[0][1],B[0][2],6);await p.waitForTimeout(900);await foto('bandeira_chao');
    const ok=await espera(25,'kS.band.length===0');const nb=await evj('(function(){const S=kS,L=[];for(let i=0;i<S.nS;i++)if(S.kind[i]===CampSim.K.BAN&&S.ss[i]<CampSim.ST.S_DYING)L.push([i,S.sset[i],S.sec8[i]]);return L})()');
    console.log('  erguida:',ok,'porta-bandeira agora:',JSON.stringify(nb),'antigo:',JSON.stringify(await evj(`[kS.kind[${bi}],kS.sset[${bi}]]`)));
    // a do rei: tocar nela manda alguém
    const ri=+await ev('(function(){const S=kS;for(let i=0;i<S.nS;i++)if(S.kind[i]===CampSim.K.BN2&&S.ss[i]<CampSim.ST.S_PIN)return i;return -1})()');
    await ev(`kS.soltaBand(${ri});1`);await p.waitForTimeout(200);B=await evj('kS.band.map(function(b){return [b.k,b.x,b.z]})');
    console.log('  toque na do rei:',await ev(`kBandToque(kS,${B[0][1]+.3},${B[0][2]-.2})`),(await toasts(t0)).slice(-1)[0]);
    console.log('  erguida:',await espera(25,'kS.band.length===0'));
    // a perdida: a companhia a mais de 90 m
    await ev(`(function(){const S=kS;for(let i=0;i<S.nS;i++)if(S.kind[i]===CampSim.K.BAN&&S.ss[i]<CampSim.ST.S_PIN){S.soltaBand(i);break}S.band.forEach(function(b){b.x=S.ax+120;b.z=S.az});return 1})()`);
    await espera(2,'kS.band.length===0');console.log('  perdida:',JSON.stringify(await evj('{bperd:kS.bperd,livro:kLivro.filter(function(e){return e.bp}).length}')));
    console.log('  avisos:',(await toasts(t0)).join(' / '));console.log('  falas:',(await falas(t0)).join(', '))}
  else if(c==='berrador'){
    const r=await evj(`(function(){const S=kS,ST=CampSim.ST,C=_cen(),F=[Math.sin(S.gf),Math.cos(S.gf)],L=[];S.fire=false;
      for(let k=0;k<6;k++){const a=S.gf+(k-2.5)*.35,d=58+k*2;const z=S.addZombie(C[0]+Math.sin(a)*d,C[1]+Math.cos(a)*d,k%3,ST.Z_IDLE,false,false);if(z>=0)L.push(z)}
      const g=S.addZombie(C[0]+F[0]*27,C[1]+F[1]*27,3,ST.Z_CHASE,false,false);if(g>=0&&!S.zgr[g]){S.zgr[g]=1;S.ngr++}S.zsp[g]=1.2;window._G=g;window._L=L;return {g:g,L:L}})()`);
    console.log('  berrador',r.g,'e',r.L.length,'parados a ~60 m');
    const segue=async()=>cam(+await ev('kS.zx[_G]'),+await ev('kS.zz[_G]'),10);await segue();await p.waitForTimeout(1700);await segue();await p.waitForTimeout(300);await foto('berrador');
    const prep=await espera(15,'kS.zgT[_G]>0.9');await segue();await p.waitForTimeout(150);await foto('berrador_prepara');console.log('  preparando:',prep);
    const berr=await espera(6,'kS.zgD[_G]===1');await p.waitForTimeout(350);await foto('berrador_berro');
    console.log('  berrou:',berr,'acordaram:',await ev('_L.filter(function(z){return kS.zs[z]!==CampSim.ST.Z_IDLE&&kS.zs[z]<CampSim.ST.Z_DYING}).length')+' de '+r.L.length);
    await ev('kS.fire=true;1');await espera(12);console.log('  avisos:',(await toasts(t0)).join(' / '));console.log('  falas:',(await falas(t0)).join(', '))}
  else if(c==='cartuchos'){await ev('kS.zLimpa();1');await espera(8,'!kFight&&kAmeaca===0');
    const r=await evj(`(function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)],R=[F[1],-F[0]],C=[],O=_cen();for(let k=0;k<3;k++){const c=S.addCorpse(O[0]+R[0]*(7+k*1.6)+F[0]*(k-1)*2.5,O[1]+R[1]*(7+k*1.6)+F[1]*(k-1)*2.5,1.2*k,0,1,60,12);C.push([c,S.camm[c]])}window._C=C;return {C:C,ammo:S.ammo}})()`);
    console.log('  corpos com cartuchos:',JSON.stringify(r.C),'munição',r.ammo);
    await cam(+await ev('kS.cx[_C[1][0]]'),+await ev('kS.cz[_C[1][0]]'),7);
    const aj=await espera(30,'(function(){if(!document.getElementById("phase").hidden)return false;for(let i=0;i<kS.nS;i++)if(kS.saqT[i]>.6)return true;return false})()');await foto('cartuchos');console.log('  ajoelhado recolhendo:',aj);
    await espera(25,'_C.every(function(c){return !kS.camm[c[0]]})');console.log('  depois:',JSON.stringify(await evj('{ammo:kS.ammo,resta:_C.map(function(c){return kS.camm[c[0]]})}')));
    console.log('  avisos:',(await toasts(t0)).join(' / '));console.log('  falas:',(await falas(t0)).join(', '))}
  else if(c==='conhecido'){const [j]=await fuz(1);await ev('kS.fire=false;1');
    const z=+await ev(`(function(){const S=kS,j=${j};return S.addZombie(S.sx[j]+7,S.sz[j]+2,0,CampSim.ST.Z_IDLE,false,false)})()`);
    const m0=await evj(`(function(){const S=kS;let m=0,n=0;for(let i=0;i<S.nS;i++){if(Math.hypot(S.sx[i]-S.sx[${j}],S.sz[i]-S.sz[${j}])<10){m+=S.sme[i];n++}}return [m/n,n]})()`);
    let ok=false;for(let k=0;k<40&&!ok;k++){ok=await ev('(function(){kConZ.clear();kBk.t=0;kBk.c.con=0;return kConStep(kS)})()')===true;if(!ok)await p.waitForTimeout(150)}
    const m1=await evj(`(function(){const S=kS;let m=0,n=0;for(let i=0;i<S.nS;i++){if(Math.hypot(S.sx[i]-S.sx[${j}],S.sz[i]-S.sz[${j}])<10){m+=S.sme[i];n++}}return [m/n,n]})()`);
    console.log('  reconheceu:',ok,'fala:',(await falas(t0)).slice(-1)[0],'medo perto antes/depois:',m0[0].toFixed(2),m1[0].toFixed(2),'('+m1[1]+' homens)');
    await ev(`kTx=kS.sx[${j}];kTz=kS.sz[${j}];kHalfT=8;1`);await p.waitForTimeout(1200);await foto('conhecido');await ev('kS.fire=true;1')}
  else if(c==='luta'){const n=+await ev(`(function(){const S=kS,ST=CampSim.ST,O=_cen();let c=0;for(let k=0;k<22;k++){const a=S.gf+(k/22-.5)*2.4,d=6+Math.random()*4;if(S.addZombie(O[0]+Math.sin(a)*d,O[1]+Math.cos(a)*d,k%4,ST.Z_CHASE,false,false)>=0)c++}return c})()`);
    await cam(+await ev('_cen()[0]'),+await ev('_cen()[1]'),14);await espera(30);
    console.log('  '+n+' infectados de perto; mortos:',await ev('kS.lost'),'mordidos agora:',await ev('(function(){let n=0;for(let i=0;i<kS.nS;i++)if(kS.sinf[i]&&kS.ss[i]<CampSim.ST.S_DYING)n++;return n})()'),'livro:',await ev('kLivro.length'));
    console.log('  avisos:',(await toasts(t0)).slice(0,12).join(' / '));console.log('  falas:',(await falas(t0)).join(', '))}
  else if(c==='livro'){await ev('kPause=true;kUi();1');await p.waitForTimeout(700);await p.evaluate(()=>document.querySelector('#kpausa [data-o="livro"]').click());await p.waitForTimeout(700);
    console.log('  livro:',await p.evaluate(()=>document.getElementById('kl-s').textContent),'|',await p.evaluate(()=>[...document.querySelectorAll('#kl-l li')].slice(0,6).map(l=>l.textContent).join(' || ')));
    await foto('livro');await p.evaluate(()=>document.querySelector('#klivro [data-o="fechar"]').click());await p.waitForTimeout(300);console.log('  fechou:',await p.evaluate(()=>document.getElementById('klivro').hidden));await ev('kPause=false;kUi();1')}}
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
