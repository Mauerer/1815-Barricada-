// v98 (navegador, campanha): O ESTADO-MAIOR NA FORMAÇÃO DE MARCHA. Na estrada: a companhia para; o estado-maior é mandado
// (botão do estado-maior) para um lugar à frente e ao lado; Salvar; 40 s de marcha. Mede: se o estado-maior entrou na formação
// salva, se deixou de ter ordem própria, quanto ficou longe da vaga dele e se andou junto com a companhia (metros ao longo da
// estrada). Depois, com a marcha ligada, manda o estado-maior para longe de novo e toca na companhia: tem de voltar.
// Uso: node rel/tmarcha98.js [prefixo das fotos]
const {chromium}=require('playwright');const FIG=process.argv[2]||'';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message+' '+(e.stack||'').split('\n')[1]}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();await p.waitForTimeout(600);
await ev(`(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kPause=true;
  window.__passo=function(n,piloto){const S=kS,dt=.05;
    for(let k=0;k<n;k++){if(piloto&&(window.__pk=(window.__pk||0)+1)%60===1){const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+60));S.sel=-1;S.man=-1;kOrdem(S,q[0]-kOx,q[1]-kOz)}
      S.step(dt);kGuide(dt,S);kMarchaStep(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}S.events.forEach(function(e){const c=e[0];if(c>=24&&c<=29)kEvEvents(S,e)});S.events.length=0;kDlgQ.length=0;if(kDlgC)kDlgNext(true)}
    return 1};
  // o estado-maior: [classe, metros adiante da âncora ao longo da estrada, metros de lado, ordem própria, distância à vaga]
  window.__est=function(){const S=kS,ST=CampSim.ST,A=kRotaS(S.ax,S.az),o=[];for(let i=0;i<S.nS;i++){if(S.sec[i]>=0||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sbrd[i])continue;const q=kRotaS(S.sx[i],S.sz[i]);
      o.push({i:i,k:S.kind[i],adiante:+(q[0]-A[0]).toFixed(1),lado:+q[1].toFixed(1),sown:S.sown[i],eon:S.eon[i],vaga:+Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i]).toFixed(1),st:S.ss[i]})}return o};
  window.__cam=function(h){const S=kS;let x=0,z=0,n=0;for(let i=0;i<S.nS;i++)if(S.ss[i]<CampSim.ST.S_PIN){x+=S.sx[i];z+=S.sz[i];n++}kPan=null;kTx=x/n;kTz=z/n;kHalfT=kHalf=h||24;return 1};
  return 1})()`);
const foto=async(n,h)=>{if(!FIG)return;await ev('(function(){__cam('+(h||16)+');const e=document.getElementById("kpausa");if(e)e.style.visibility="hidden";kUi();return 1})()');await p.waitForTimeout(900);await p.screenshot({path:FIG+'_'+n+'.png'})};
const anda=async(seg,piloto)=>{for(let t=0;t<seg;t+=5){await ev('__passo(100,'+(piloto?1:0)+')')}};
const resumo=async(nome)=>{const E=JSON.parse(await ev('JSON.stringify(__est())'));const prog=+await ev('kRotaS(kS.ax,kS.az)[0].toFixed(1)');
  console.log(nome.padEnd(30),'âncora na estrada',String(prog).padStart(7),'m |',E.map(e=>'k'+e.k+(e.sown?'*':'')+' '+e.adiante+'/'+e.lado+' (vaga a '+e.vaga+')').join('  '));return {E,prog}};
await anda(30,true);
// 1) para; o estado-maior é mandado 10 m adiante e 4 m para o lado
await ev('kS.halt();1');await anda(6,false);await resumo('parada');
console.log('mandar',await ev(`(function(){const S=kS;kSelEst();const n=kGrp.length;const A=kRotaS(S.ax,S.az),R=kWP.rotaEm(A[0]+10),x=R[0]-kOx+R[3]*4,z=R[1]-kOz-R[2]*4;kGrpOrdem(S,x,z);return n+' do estado-maior mandados'})()`));
await anda(10,false);await resumo('mandado (antes de salvar)');await foto('1_mandado');
// 2) Salvar
const sv=await ev(`(function(){const S=kS;kMarchaSalva(S);return JSON.stringify({on:kMarcha.on,est:Object.keys(kMarcha.F.est||{}),aviso:phaseEl.textContent,grupo:kGrp.length})})()`);console.log('salvar',sv);
const R0=await resumo('logo depois de salvar');
// 3) 40 s de marcha com a formação ligada
await anda(40,true);const R1=await resumo('40 s de marcha');await foto('2_marcha');
const andou=R1.prog-R0.prog,longe=R1.E.filter(e=>e.vaga>3).length,proprio=R1.E.filter(e=>e.sown).length;
console.log('=> a companhia andou',andou.toFixed(1),'m; do estado-maior: '+R1.E.length+', com ordem própria '+proprio+', a mais de 3 m da vaga '+longe+'; adiante da âncora (antes -> depois): '+R0.E.map((e,k)=>e.adiante+'->'+(R1.E[k]||{}).adiante).join(' '));
// 4) com a marcha ligada e a companhia parada: manda o estado-maior para longe (fica lá) e toca na companhia (volta)
await ev(`(function(){const S=kS;kSelEst();const A=kRotaS(S.ax,S.az),R=kWP.rotaEm(Math.max(0,A[0]-15)),x=R[0]-kOx+R[3]*9,z=R[1]-kOz-R[2]*9;kGrpOrdem(S,x,z);return 1})()`);await anda(8,false);const RM=await resumo('mandado com a marcha ligada');console.log('=> mandados com ordem própria: '+RM.E.filter(e=>e.sown).length);
console.log('tocar na companhia',await ev(`(function(){kSelCia();return phaseEl.textContent})()`));await anda(20,true);const R2=await resumo('20 s depois');
console.log('=> com ordem própria '+R2.E.filter(e=>e.sown).length+', a mais de 3 m da vaga '+R2.E.filter(e=>e.vaga>3).length);
// 5) desligar e religar a marcha não perde o estado-maior; a formação salva traz o estado-maior
console.log('religar',await ev(`(function(){const S=kS;kMarchaLiga(S,false,true);S.setForm('coluna');kMarchaLiga(S,true);const F=kMarchaLe(S);return JSON.stringify({on:kMarcha.on,salvo:Object.keys((F&&F.est)||{}).length,v:F&&F.v})})()`));
await anda(15,true);const R3=await resumo('15 s depois de religar');
console.log(errs.length?errs.join('\n'):'sem erros na página');await b.close()})();
