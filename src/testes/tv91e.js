// v91b (navegador, campanha): O CARTÃO DO ESTADO-MAIOR. Escolhe só o capitão, as bandeiras, o tambor, o cirurgião e os pioneiros
// livres; o toque no chão (eventos de toque de verdade no mapa) manda só eles; os pelotões não se mexem; a companhia segue e eles
// ficam; "Voltar à fila" devolve-os; tocar de novo no cartão larga a escolha; na fala das carroças só o cartão delas pisca
const {chromium}=require('playwright');const FIG=process.argv[2]||'';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:FIG?2:1});const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message+' '+(e.stack||'').split('\n')[1]}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();await p.waitForTimeout(600);
await ev(`(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kPause=true;{const kp=document.getElementById('kpausa');if(kp)kp.style.display='none'}
  window.__passo=function(n,piloto){const S=kS,dt=.05;for(let k=0;k<n;k++){if(piloto&&(window.__pk=(window.__pk||0)+1)%60===1){const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+60));kOrdem(S,q[0]-kOx,q[1]-kOz)}
    S.step(dt);kGuide(dt,S);kMarchaStep(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}S.events.forEach(function(e){const c=e[0];if(c>=24&&c<=29)kEvEvents(S,e)});S.events.length=0;kDlgQ.length=0;if(kDlgC)kDlgNext(true)}kRoster(S);kUi();return 1};
  window.__tela=function(x,z){const r=stage.getBoundingClientRect();kBV.set(x,kHgt(x,z),z).project(camK);return [(kBV.x*.5+.5)*r.width+r.left,(.5-kBV.y*.5)*r.height+r.top]};
  return 1})()`);
for(let t=0;t<20;t+=5)await ev('__passo(100,1)');await ev('kS.halt();1');for(let t=0;t<6;t+=5)await ev('__passo(100,0)');
// 1) o cartão
console.log('cartões:',await ev(`JSON.stringify((function(){const L=[].map.call(document.querySelectorAll('#kros button'),function(x){return x.className.split(' ').slice(0,2).join('.')+(x.querySelector('.ct')?'='+x.querySelector('.ct').textContent:'')});return {ordem:L,rotulo:kRos.est&&kRos.est.getAttribute('aria-label')}})())`));
const quem=await ev(`JSON.stringify((function(){const S=kS,o=[];for(let i=0;i<S.nS;i++)if(S.sec[i]<0&&S.ss[i]<CampSim.ST.S_DOWN)o.push(S.kind[i]);return o})())`);console.log('estado-maior de pé (classes):',quem);
// 2) tocar no cartão (clique de verdade no botão)
await p.click('#kros button.est');await p.waitForTimeout(300);
const sel=await ev(`JSON.stringify((function(){const S=kS;return {grupo:kGrp.length,classes:kGrp.map(function(i){return S.kind[i]}),dosPelotoes:kGrp.filter(function(i){return S.sec[i]>=0}).length,sel:S.sel,cartaoAceso:kRos.est.getAttribute('aria-pressed'),ciaAceso:kRos.cia.getAttribute('aria-pressed'),painel:!kEl('kgrp').hidden,texto:kEl('kgrp-t').textContent,recado:phaseEl.textContent.slice(0,70)}})())`);console.log('escolhido:',sel);
// 3) tocar no chão 16 m ao lado da estrada: eventos de toque no mapa
const alvo=JSON.parse(await ev(`JSON.stringify((function(){const S=kS,A=kRotaS(S.ax,S.az),R=kWP.rotaEm(A[0]-12),x=R[0]-kOx+R[3]*16,z=R[1]-kOz-R[2]*16;kPan=null;kTx=x;kTz=z;kHalfT=kHalf=20;return [x,z]})())`));
await p.waitForTimeout(900);
const P0=await ev(`JSON.stringify((function(){const S=kS,o=[];for(let i=0;i<S.nS;i++)o.push([S.sx[i],S.sz[i]]);return o})())`);
const xy=JSON.parse(await ev('JSON.stringify(__tela('+alvo[0]+','+alvo[1]+'))'));
await p.evaluate(B=>{const el=document.getElementById('stage'),c=el.querySelector('canvas')||el;const f=(t,X,Y)=>c.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:9,pointerType:'touch',clientX:X,clientY:Y,isPrimary:true}));f('pointerdown',B[0],B[1]);f('pointerup',B[0],B[1])},xy);
await p.waitForTimeout(200);for(let t=0;t<14;t+=5)await ev('__passo(100,0)');
const r3=await ev(`JSON.stringify((function(){const S=kS,P0=${P0},A=[${alvo}];let mx=0,me=0,de=0,ne=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_DOWN)continue;const d=Math.hypot(S.sx[i]-P0[i][0],S.sz[i]-P0[i][1]);if(S.sec[i]>=0&&!S.sdrv[i]){if(d>mx)mx=d}else if(kGrpS[i]){me=Math.max(me,Math.hypot(S.sx[i]-A[0],S.sz[i]-A[1]));ne++}}return {homensDoGrupo:ne,longeDoAlvo:+me.toFixed(1),pelotaoMaiorPasso:+mx.toFixed(2)}})())`);console.log('depois do toque no chão:',r3);
if(FIG){await ev('(function(){try{phaseEl.hidden=true}catch(e){}return 1})()');await p.waitForTimeout(500);await p.screenshot({path:FIG+'_1_estado_maior.png'})}
// 4) a companhia segue 30 m pela estrada; o estado-maior fica
await ev('(function(){const q=kWP.rotaEm(kProg+30);kGrpLimpa();kS.sel=-1;kS.man=-1;kOrdem(kS,q[0]-kOx,q[1]-kOz);return 1})()');for(let t=0;t<20;t+=5)await ev('__passo(100,0)');
console.log('a companhia andou:',await ev(`JSON.stringify((function(){const S=kS,A=[${alvo}];let me=0,n=0;for(let i=0;i<S.nS;i++)if(S.sec[i]<0&&S.ss[i]<CampSim.ST.S_DOWN&&S.sown[i]){n++;me=Math.max(me,Math.hypot(S.sx[i]-A[0],S.sz[i]-A[1]))}return {ficaram:n,longeDoLugar:+me.toFixed(1),ancoraAndou:+Math.hypot(S.ax-A[0],S.az-A[1]).toFixed(0)}})())`));
// 5) escolher de novo e "Voltar à fila"
await p.click('#kros button.est');await p.waitForTimeout(200);await p.click('#kgrp button');await p.waitForTimeout(200);for(let t=0;t<25;t+=5)await ev('__passo(100,0)');
console.log('voltar à fila:',await ev(`JSON.stringify((function(){const S=kS;let n=0,mx=0;const fora=[];for(let i=0;i<S.nS;i++)if(S.sec[i]<0&&S.ss[i]<CampSim.ST.S_DOWN&&!S.sdrv[i]&&!S.sbrd[i]){n++;if(S.sown[i])fora.push('k'+S.kind[i]+' st'+S.ss[i]+' bk'+S.sbk[i]);else mx=Math.max(mx,Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i]))}return {estadoMaior:n,comOrdemPropria:fora,maiorDistanciaDaVaga:+mx.toFixed(1),grupo:kGrp.length,cartaoAceso:kRos.est.getAttribute('aria-pressed')}})())`));
// 6) tocar duas vezes no cartão: escolhe e larga
await p.click('#kros button.est');await p.waitForTimeout(150);const a1=await ev('kRos.est.getAttribute("aria-pressed")+"/"+kGrp.length+" "+JSON.stringify(kGrp.map(function(i){return kS.kind[i]}))+" pioneiros: "+JSON.stringify((function(){const S=kS,o=[];for(let i=0;i<S.nS;i++)if(S.kind[i]===3)o.push("st"+S.ss[i]+" bk"+S.sbk[i]+" own"+S.sown[i]+" sec"+S.sec[i]);return o})())');await p.click('#kros button.est');await p.waitForTimeout(150);
console.log('duas vezes:',a1,'->',await ev('kRos.est.getAttribute("aria-pressed")+"/"+kGrp.length+" cia "+kRos.cia.getAttribute("aria-pressed")'));
// 7) na fala das carroças, quem pisca
console.log('fala dos pelotões, pisca:',await ev(`JSON.stringify((function(){document.body.dataset.tut='pel';const o={pelotao1:getComputedStyle(kRos[0].b).animationName,estadoMaior:getComputedStyle(kRos.est).animationName};delete document.body.dataset.tut;return o})())`));
console.log('fala das carroças, pisca:',await ev(`JSON.stringify((function(){document.body.dataset.tut='com';const o={};[['carroças',kRos.wag],['machado',kRos.pio],['estado-maior',kRos.est]].forEach(function(q){if(q[1])o[q[0]]=getComputedStyle(q[1]).animationName});delete document.body.dataset.tut;return o})())`));
if(FIG){await p.screenshot({path:FIG+'_2_cartoes.png',clip:{x:0,y:300,width:460,height:112}})}
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
