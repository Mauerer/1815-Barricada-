// v89c: (1) o tutorial do capitão (as dez falas gravadas; na das carroças, anel nelas e a câmera vai lá); (2) o quadro de escolha
// com um pelotão já escolhido pega só quem está dentro; (3) a grade das ordens com Marcha e Salvar; (4) tocar numa carroça com
// o comboio escolhido tira cartuchos
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:859,height:386},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(1500);
// (1) o tutorial
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutQueue();return 1})()');const vistas=[];
for(let k=0;k<24;k++){await p.waitForTimeout(700);const o=JSON.parse(await ev('JSON.stringify({t:kDlgC?kDlgC.t.slice(0,40):null,w:kDlgC?kDlgC.w:null,alvo:document.body.dataset.tut||"",voz:kDlgC?!!(K_VOZ_ID[kDlgC.t]&&K_VOZ[K_VOZ_ID[kDlgC.t]]):null})'));if(!o.t)break;
  const key=o.t+'|'+o.alvo;if(!vistas.includes(key)){vistas.push(key);console.log('  fala:',JSON.stringify(o))}
  if(o.alvo==='carro'){await p.waitForTimeout(1600);await p.screenshot({path:'fig/v89_tut_carro.png'});console.log('  anéis nas carroças / foco:',await ev('JSON.stringify({kTutSel:kTutSel,foco:!!kFocoPos(),cam:[Math.round(kTx),Math.round(kTz)],carro:kTutCarro().map(Math.round)})'))}
  await ev('(function(){if(kDlgC&&kDlgC.w)kTutEv(kDlgC.w);else if(kDlgC)kDlgNext(false);return 1})()')}
// (2) o quadro de escolha com o 1.º pelotão escolhido
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kSelPel(0);kPan=null;kTx=kS.sx[kS.cap];kTz=kS.sz[kS.cap];kHalfT=kHalf=12;return 1})()');await p.waitForTimeout(1500);
console.log('antes do quadro:',await ev('JSON.stringify({sel:kS.sel,pelotao0:(function(){let n=0;for(let i=0;i<kS.nS;i++)if(kS.sec[i]===0&&kS.ss[i]<CampSim.ST.S_DOWN)n++;return n})()})'));
// um quadro pequeno em volta de 3 a 6 homens do 1.º pelotão, na tela
const caixa=await ev(`(function(){const S=kS,r=stage.getBoundingClientRect(),P=[];for(let i=0;i<S.nS;i++){if(S.sec[i]!==0||S.ss[i]>=CampSim.ST.S_DOWN||S.sdrv[i])continue;kBV.set(S.sx[i],kHgt(S.sx[i],S.sz[i])+.9,S.sz[i]).project(camK);P.push([(kBV.x*.5+.5)*r.width+r.left,(.5-kBV.y*.5)*r.height+r.top])}
  P.sort(function(a,b){return a[0]-b[0]});const q=P.slice(0,4),x0=Math.min.apply(null,q.map(function(a){return a[0]}))-3,x1=Math.max.apply(null,q.map(function(a){return a[0]}))+3,y0=Math.min.apply(null,q.map(function(a){return a[1]}))-3,y1=Math.max.apply(null,q.map(function(a){return a[1]}))+3;return JSON.stringify([x0,y0,x1,y1])})()`);
const B=JSON.parse(caixa);await ev('(function(){kSelM=true;kGrpUi();return 1})()');
await p.evaluate(B=>{const el=document.getElementById('stage'),c=el.querySelector('canvas')||el;const f=(t,X,Y)=>c.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:7,pointerType:'touch',clientX:X,clientY:Y,isPrimary:true}));f('pointerdown',B[0],B[1]);for(let k=1;k<=6;k++)f('pointermove',B[0]+(B[2]-B[0])*k/6,B[1]+(B[3]-B[1])*k/6);f('pointerup',B[2],B[3])},B);await p.waitForTimeout(500);
console.log('depois do quadro:',await ev('JSON.stringify({grupo:kGrp.length,sel:kS.sel,acesos:(function(){let n=0;const S=kS,man=S.man;for(let i=0;i<S.nS;i++){const sel=i===man||(man<0&&S.sel>=0&&S.sec[i]===S.sel)||kGrpS[i]===1;if(sel)n++}return n})(),ciaAceso:kRos.cia.getAttribute("aria-pressed")})'));
await p.screenshot({path:'fig/v89_quadro.png'});
// (3) a grade das ordens
await ev('(function(){kGrpFila();kSelCia();return 1})()');await p.waitForTimeout(600);
console.log('grade:',await p.evaluate(()=>[...document.querySelectorAll('#kform button,#kord button')].filter(b=>getComputedStyle(b).display!=='none').map(b=>{const r=b.getBoundingClientRect();return (b.dataset.f||b.dataset.o)+'@'+Math.round(r.left)+','+Math.round(r.top)}).join(' ')));
await p.screenshot({path:'fig/v89_grade.png'});
// (4) carroças: escolhe o comboio e toca numa carroça
console.log('carroça:',await ev(`(function(){const S=kS;kSelWag();const w=kWag[0],a0=S.ammo,c0=w.ammo;S.ammo=40;let hit=false;const p=[w.bx,w.bz2];if(kWagSel&&kWag&&kWP&&kWagTap(p,-1))hit=true;return JSON.stringify({escolhido:kWagSel,cartaoAceso:kRos.wag.getAttribute('aria-pressed'),tirou:hit,municao:S.ammo,naCarroca:w.ammo})})()`));
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
