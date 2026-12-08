// v91d (navegador, como no celular): SALVAR E CONTINUAR. Joga até um ponto, salva (com a formação de marcha ligada e salva antes
// da v91, e as falas da abertura já ditas), fecha o jogo, abre de novo e toca em "Continuar campanha" no menu: onde a companhia
// aparece, se o jogo anda, se a tropa obedece a um toque no chão. Depois o mesmo com um ponto salvo ainda no acampamento.
// Uso: node rel/tv91s.js [s do ponto salvo, padrão 1500] [prefixo das fotos]
const {chromium}=require('playwright');const S0=+(process.argv[2]||1500),FIG=process.argv[3]||'';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});await ctx.addInitScript(()=>{Object.defineProperty(window,'K_TESTE',{get(){return 0},set(){},configurable:false})});
let p=await ctx.newPage();const errs=[];const ouve=pg=>pg.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '))});ouve(p);
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const abre=async()=>{await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500)};
// 1) uma marcha nova pelo menu, e a companhia levada ao ponto S0 com a abertura já vista; salva como o jogo salva
await abre();await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await ready();await p.waitForTimeout(2500);
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();return 1})()');
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(2500);await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();return 1})()');
const salvo=await ev(`(function(){const S=kS;kSaid.abre=1;kSaid.cia=1;kMarchaSalva(S);delete kMarcha.F.est;delete kMarcha.F.v;const ok=kSalva(S,'Teste');const G=kSalvoLe();return JSON.stringify({ok:ok,s:G&&G.s,lug:G&&G.lug,pt:G&&G.pt,marcha:!!(G&&G.marcha&&G.marcha.on),ditas:G&&G.said.length})})()`);
console.log('salvo:',salvo);
// 2) fecha e abre o jogo de novo; "Continuar campanha" no menu
await p.close();p=await ctx.newPage();ouve(p);await abre();
const botao=await p.evaluate(()=>{const b=document.querySelector('#mn-main [data-a="continuar"]');return b?{visivel:!b.hidden,texto:b.textContent}:null});console.log('botão do menu:',JSON.stringify(botao));
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="continuar"]').click()});
await ready();await p.waitForTimeout(5000);
const est=()=>ev(`(function(){const S=kS;return JSON.stringify({prog:Math.round(kProg),pausa:kPause,pausaDaFala:kDlgPause,introFeita:kIntroDone,fala:!!kDlgC,lugar:(kEl('k-lug')||{}).textContent||'',tempo:+(S.time||0).toFixed(1),vivos:S.alive,municao:S.ammo,marcha:kMarcha.on})})()`);
console.log('carregado:',await est());
if(FIG)await p.screenshot({path:FIG+'_carregado.png'});
// 3) um toque no chão 25 m adiante na estrada: a companhia tem de ir
const alvo=JSON.parse(await ev(`JSON.stringify((function(){const S=kS,q=kWP.rotaEm(Math.min(kWP.total-5,kProg+25)),x=q[0]-kOx,z=q[1]-kOz;kPan=null;kTx=x;kTz=z;kHalfT=kHalf=20;return [x,z,S.ax,S.az]})())`));
await p.waitForTimeout(800);
const xy=JSON.parse(await ev(`JSON.stringify((function(){const r=stage.getBoundingClientRect();kBV.set(${alvo[0]},kHgt(${alvo[0]},${alvo[1]}),${alvo[1]}).project(camK);return [(kBV.x*.5+.5)*r.width+r.left,(.5-kBV.y*.5)*r.height+r.top]})())`));
await p.evaluate(B=>{const el=document.getElementById('stage'),c=el.querySelector('canvas')||el;const f=(t,X,Y)=>c.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:9,pointerType:'touch',clientX:X,clientY:Y,isPrimary:true}));f('pointerdown',B[0],B[1]);f('pointerup',B[0],B[1])},xy);
await p.waitForTimeout(300);console.log('ordem recebida:',await ev(`(function(){const S=kS,a=[${alvo}];return JSON.stringify({objetivoNoAlvo:+Math.hypot(S.gx-a[0],S.gz-a[1]).toFixed(1),escolhido:S.sel,homem:S.man,grupo:kGrp.length,carrocas:kWagSel})})()`));await p.waitForTimeout(25000);
console.log('depois do toque:',await ev(`(function(){const S=kS,a=[${alvo}];return JSON.stringify({ancoraAndou:+Math.hypot(S.ax-a[2],S.az-a[3]).toFixed(1),faltaAoAlvo:+Math.hypot(S.ax-a[0],S.az-a[1]).toFixed(1),tempo:+(S.time||0).toFixed(1)})})()`));
if(FIG)await p.screenshot({path:FIG+'_andou.png'});
// 4) passados 25 s de jogo (passo a passo), onde está cada um ao longo da estrada: pelotões e estado-maior na ordem da formação salva
console.log('formação depois de 25 s:',await ev(`(function(){const S=kS,ST=CampSim.ST;kPause=true;for(let k=0;k<500;k++){S.step(.05);kGuide(.05,S);kMarchaStep(.05,S);if(kWag){kWagStep(.05,S);kWagPlace(.05)}S.events.length=0}
  const A=kRotaS(S.ax,S.az),o={F:kMarcha.F.sec.map(function(q){return q?q[0]:null}),est:kMarcha.F.est?Object.keys(kMarcha.F.est).map(function(k){return k+':'+kMarcha.F.est[k][0]}).join(' '):'-',sec:[],est2:[],longe:0};
  for(let k=0;k<S.nSec;k++){let n=0,u=0;for(let i=0;i<S.nS;i++)if(S.sec[i]===k&&S.ss[i]<ST.S_DOWN&&!S.sdrv[i]){u+=kRotaS(S.sx[i],S.sz[i])[0];n++}if(n)o.sec.push(+(u/n-A[0]).toFixed(1))}
  for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DOWN||S.sdrv[i])continue;if(S.sec[i]<0)o.est2.push(+(kRotaS(S.sx[i],S.sz[i])[0]-A[0]).toFixed(1));if(!S.sown[i]&&Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])>3)o.longe++}
  kPause=false;return JSON.stringify(o)})()`));
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
