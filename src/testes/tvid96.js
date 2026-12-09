// v96: OS VÍDEOS DO "COMO JOGAR". Grava, do próprio jogo (navegador como no celular deitado), um vídeo curto de cada assunto:
// a mãozinha faz o gesto e o dedo de verdade (eventos de toque do navegador) faz a ordem no mesmo instante. O relógio da página é
// falso e anda 1/30 s por quadro: o jogo anda igual mesmo com o navegador de teste lento. Quadros em JPEG; cada vídeo em H.264.
// Uso: node rel/tvid96.js [ids separados por vírgula, padrão todos] [s da estrada para o vídeo das casas]
//   -> tutorial/<id>.mp4 (e os quadros em rel/vid96/<id>/)
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process');
const TODOS='marchar,frente,formacao,pelotao,homem,quadro,obra,casa,ferido,mordido';
const IDS=(process.argv[2]||TODOS).split(','),W=916,H=412,FPS=30;
fs.mkdirSync('tutorial',{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const cdp=await ctx.newCDPSession(p);
const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push(e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(q=>({x:Math.round(q[0]),y:Math.round(q[1])}))});
await p.clock.install();
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
const pronto=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!kLoadOn'),null,{timeout:300000});
await pronto();await p.waitForTimeout(3000);
// sem falas, sem tutorial, sem dicas que aparecem sozinhas, sem infectados
const limpa=`(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kIntroDone=true;kPause=false;kDicaArr=true;kFortDica=2;kTabDica=1;const S=kS;S.zLimpa();S.man=-1;S.sel=-1;kGrpLimpa();kSelM=false;kArm=null;kWagSel=false;kMaoDemo=null;kMaoDS=null;kUi();return 1})()`;
await ev(limpa);
// o relógio da página para; daqui em diante o tempo só anda quadro a quadro
await p.clock.pauseAt(await p.evaluate(()=>Date.now())+500);
// o desenho da cena só quando _NR estiver apagado
await ev('(function(){window._NR=0;const r=kRender;kRender=function(){if(window._NR)return;return r.apply(this,arguments)};window._TOK=null;const t=kToast;kToast=function(x){if(window._TOK&&!window._TOK.test(String(x)))return;return t.apply(this,arguments)};kDica93=function(){};return 1})()');
let FR=0,DIR='',QT=0;
// cada quadro do vídeo: o jogo anda os passos de 16 ms que cabem nele (o relógio falso dispara um a cada 16 ms) e só o último
// desenha a cena (o navegador de teste desenha devagar)
async function quadro(){const ms=Math.round((QT+1)*1000/FPS)-Math.round(QT*1000/FPS);QT++;await ev('_NR=1;1');await p.clock.runFor(ms-16);await ev('_NR=0;1');await p.clock.runFor(16);
  await p.screenshot({path:DIR+'/f'+String(FR++).padStart(4,'0')+'.jpg',type:'jpeg',quality:92})}
async function espera(s){const n=Math.round(s*FPS);for(let i=0;i<n;i++)await quadro()}
async function anda(s){const n=Math.round(s*FPS);let t=0;for(let i=0;i<n;i++){t+=Math.round((QT+1)*1000/FPS)-Math.round(QT*1000/FPS);QT++}await ev('_NR=1;1');await p.clock.runFor(t-16);await ev('_NR=0;1');await p.clock.runFor(16)}   // sem gravar (e sem desenhar)
let DN=0;const demo=async(g,P,Q)=>ev(`kMaoDemo={k:'demo${++DN}',t0:performance.now(),alvo:function(){return {g:'${g}',p0:[${P[0]},${P[1]}]${Q?',p1:['+Q[0]+','+Q[1]+']':''}}}};1`);
// um toque: a mãozinha chega, aperta (o dedo de verdade toca aí) e some
async function toque(P){await demo('toque',P);await espera(.4);await touch('touchStart',[P]);await quadro();await touch('touchEnd',[]);await espera(1.05);await ev('kMaoDemo=null;1')}
// segurar e arrastar (seg: o jogo pede o dedo parado 0,24 s antes) ou o quadro de Escolher: o dedo segue a mão
async function arrasto(P,Q,seg){await demo(seg?'arrasto':'quadro',P,Q);await espera(.3);await touch('touchStart',[P]);await espera(.45);
  for(let i=1;i<=30;i++){let k=i/30;k=k*k*(3-2*k);await touch('touchMove',[[P[0]+(Q[0]-P[0])*k,P[1]+(Q[1]-P[1])*k]]);await quadro()}
  await espera(.05);await touch('touchEnd',[]);await espera(.8);await ev('kMaoDemo=null;1')}
const centro=async sel=>evj(`(function(){const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();return r.width>1?[Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)]:null})()`);
const tela=async(x,z,h)=>evj(`(function(){const p=kMaoMundo(${x},${z},${h||0});return p&&p.map(Math.round)})()`);
// a vista: o meio da companhia um pouco acima do meio da tela, com o zoom pedido
const vista=async(z,dx,dz)=>ev(`(function(){const S=kS;let x=0,y=0,n=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_PIN||S.sdrv[i])continue;x+=S.sx[i];y+=S.sz[i];n++}kPan=null;kTx=x/n+(${dx||0});kTz=y/n+(${dz||0});kHalfT=${z};kHalf=${z};return 1})()`);
// um ponto do chão d metros à frente da companhia e l para o lado
const frente=async(d,l)=>evj(`(function(){const S=kS,f=S.gf;return [S.ax+Math.sin(f)*${d}+Math.cos(f)*${l||0},S.az+Math.cos(f)*${d}-Math.sin(f)*${l||0}]})()`);
// ajudas na página: um ponto livre do chão perto da companhia (deslocamentos na tela a partir do meio dela), o homem que o toque
// escolhe, o soldado do meio da tela
await ev(`(function(){window._CEN=function(){const S=kS;let x=0,z=0,n=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_PIN||S.sdrv[i]||S.sin[i])continue;x+=S.sx[i];z+=S.sz[i];n++}return [x/n,z/n]};
  window._VS=function(L,c0){const S=kS,cw=_CEN(),c=c0||kMaoMundo(cw[0],cw[1],0)||[innerWidth/2,innerHeight/2];for(const o of L){const p=[Math.round(c[0]+o[0]),Math.round(c[1]+o[1])];
    if(!kMaoDentro(p)||!kMaoLivreZ(p)||kPickMan(p[0],p[1])>=0)continue;const g=kRay(p[0],p[1]);if(S.houseAt(g[0],g[1])>=0)continue;return p}return null};
  window._HOM=function(j){const S=kS;if(!kMaoHomemOk(S,j))return null;return kMaoMundo(S.sx[j],S.sz[j],.9).map(Math.round)};
  window._MEIO=function(f){const S=kS,c=[innerWidth/2,innerHeight*.55];let b=-1,bd=1e9;for(let j=0;j<S.nS;j++){if(S.kind[j]!==0||j===S.cap||!f(j))continue;const p=kMaoMundo(S.sx[j],S.sz[j],.9);if(!p||!kMaoLivreZ(p)||kPickMan(p[0],p[1])!==j)continue;const d=Math.hypot(p[0]-c[0],p[1]-c[1]);if(d<bd){bd=d;b=j}}return b};
  return 1})()`);
const VS=async(L,c)=>evj(`_VS(${JSON.stringify(L)}${c?','+JSON.stringify(c):''})`);
const reune=async()=>{await ev("(function(){const b=document.querySelector('#kord button[data-o=\"reunir\"]');if(b)b.click();kSelCia();return 1})()");await anda(4)};
// antes de cada vídeo: a companhia em Linha, parada e assentada (sem gravar)
const prepara=async()=>{await ev("(function(){const b=document.querySelector('#kform button[data-f=\"linha\"]');if(b)b.click();for(let k=0;k<3&&kS.ranks!==3;k++)document.getElementById('k-filc').click();kS.halt();return 1})()");await anda(5);await ev(limpa)};
// só os avisos da ação do vídeo aparecem (os outros, de antes ou de dicas que chegam sozinhas, ficam de fora)
const avisos=async re=>ev(`(function(){window._TOK=${re?re.toString():'/^$/'};phaseEl.hidden=true;kToastT=0;return 1})()`);
const vistaEm=async(z,w)=>ev(`(function(){kPan=null;kTx=${w[0]};kTz=${w[1]};kHalfT=${z};kHalf=${z};return 1})()`);
const pos=async j=>evj(`[kS.sx[${j}],kS.sz[${j}]]`);
// a vista com o ponto do mundo w a (dx,dy) pixels do meio da tela (a mesma conta do arrastar do dedo)
const vistaTela=async(z,w,dx,dy)=>ev(`(function(){const mpp=2*${z}/Math.max(1,stage.clientHeight),sa=Math.sin(kAz),ca=Math.cos(kAz),se=Math.sin(K_EL),dx=${dx},dy=${dy};kPan=null;kHalfT=${z};kHalf=${z};
  kTx=${w[0]}-ca*dx*mpp-sa*dy*mpp/se;kTz=${w[1]}+sa*dx*mpp-ca*dy*mpp/se;return 1})()`);
const CLIPES={
  // toque no chão: a companhia marcha para lá
  async marchar(){await avisos();await vista(11);await anda(.3);const P=await VS([[-170,60],[-160,-20],[170,70],[-120,90],[160,-30]]);await espera(.3);await toque(P);await espera(4.6)},
  // segure e arraste: a companhia vai para o ponto e vira a frente para onde o dedo foi
  async frente(){await avisos();await vista(12);await anda(.3);const P=await VS([[150,30],[-150,40],[140,-40]]),Q=await VS([[90,60],[90,-60],[-90,60]],P);await espera(.3);await arrasto(P,Q,true);await espera(5.6)},
  // o Quadrado e depois a Linha
  async formacao(){await avisos();await vista(12);await anda(.3);await espera(.3);await toque(await centro('#kform button[data-f="quadrado"]'));await espera(3);await toque(await centro('#kform button[data-f="linha"]'));await espera(2.6)},
  // o cartão do pelotão I, o chão (só ele vai) e o cartão da bandeira (a companhia se reúne)
  async pelotao(){await avisos(/se reúne|regroups|formação de marcha|march formation/);await vista(12);await anda(.3);await espera(.3);await toque(await centro('#kros button.pel:not(.est)'));
    const P=await VS([[-200,40],[-190,-30],[200,60]]);await toque(P);await espera(3.6);await toque(await centro('#kros button.cia'));await espera(3)},
  // um homem: tocar nele (a ficha), o chão (só ele vai) e Voltar à fila; a vista bem perto dele
  async homem(){await avisos();const j=await ev('_MEIO(function(){return true})');await vistaTela(8,await pos(j),60,20);await anda(.3);let M=await evj('_HOM('+j+')');if(!M){const j2=await ev('_MEIO(function(){return true})');M=await evj('_HOM('+j2+')')}
    await espera(.3);await toque(M);const P=await VS([[180,30],[200,-40],[160,80],[-160,60]],M);await toque(P);await espera(2.4);const F=await centro('#kman button[data-o="fila"]');if(F)await toque(F);await espera(2.6)},
  // Escolher, o quadro em volta de alguns homens e o chão
  async quadro(){await avisos(/Escolher|escolhid|Select|selected/);await vista(10);await anda(.3);await espera(.3);await toque(await centro('#k-esc'));await espera(.1);
    const B=await evj("(function(){const a=kMaoAlvo('esc');return a&&a.g==='quadro'&&{p0:a.p0.map(Math.round),p1:a.p1.map(Math.round)}})()");await arrasto(B.p0,B.p1,false);await espera(.2);
    const P=await VS([[-200,40],[200,50],[-190,-40],[190,90]]);await toque(P);await espera(2.6)},
  // as obras: o cartão do machado (um pioneiro), Barricada, e segurar e arrastar no lugar (perto dele); a vista no pioneiro
  async obra(){await avisos(/Barricada|pioneiro|Barricade|pioneer/);const pi=await ev('(function(){const S=kS;for(let i=0;i<S.nS;i++)if(S.kind[i]===CampSim.K.PIO&&S.ss[i]<CampSim.ST.S_PIN)return i;return -1})()');
    await vistaEm(10,await pos(pi));await anda(.3);await espera(.3);await toque(await centro('#kros button.pio'));const B=await centro('#k-barr');if(!B)return;await toque(B);
    const q=await evj('(function(){const S=kS;return S.man>=0?kMaoMundo(S.sx[S.man],S.sz[S.man],0).map(Math.round):null})()'),P=await VS([[80,20],[-80,20],[70,-40],[-70,60],[100,50]],q),Q=await VS([[70,40],[-70,40],[70,-40]],P);
    await arrasto(P,Q,true);await espera(5)},
  // as casas: a companhia ao lado de uma casa (andando sem gravar); tocar nela (revistar); Ocupar e tocar nela (as janelas)
  async casa(){await avisos(/Revistar|Ocupar|casa|Search|Occupy|house/);const hi=await ev(`(function(){const S=kS;let b=-1,bd=1e9;for(let i=0;i<S.H.length;i++){const h=S.H[i];if(h.looted||!h.posts||!h.posts.length)continue;const d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<bd){bd=d;b=i}}if(b<0)return -1;
      const h=S.H[b],dx=S.ax-h.x,dz=S.az-h.z,L=Math.hypot(dx,dz)||1;kOrdem(S,h.x+dx/L*14,h.z+dz/L*14);for(let k=0;k<2400;k++){S.step(.05);if(k%40===0&&k>400&&Math.hypot(S.ax-(h.x+dx/L*14),S.az-(h.z+dz/L*14))<1.5)break}S.events.length=0;return b})()`);
    if(hi<0){console.log('casa: nenhuma casa com janelas');return}await ev(`(function(){const S=kS,h=S.H[${hi}],c=_CEN();kPan=null;kTx=h.x*.6+c[0]*.4;kTz=h.z*.6+c[1]*.4;kHalfT=11;kHalf=11;return 1})()`);await anda(1.5);await avisos(/Revistar|Ocupar|casa|Search|Occupy|house/);
    const P=await evj("(function(){const a=kMaoAlvo('casa');return a&&a.p0.map(Math.round)})()");console.log('casa '+hi+': alvo '+JSON.stringify(P));if(!Array.isArray(P))return;await espera(.3);await toque(P);await espera(3.2);await toque(await centro('#k-ocup'));
    const P2=await evj("(function(){const S=kS,h=S.H["+hi+"];for(const hh of [1.2,.4,2.4]){const p=kMaoMundo(h.x,h.z,hh);if(p&&kMaoLivre(p))return p.map(Math.round)}return null})()");if(Array.isArray(P2))await toque(P2);await espera(3.2)},
  // um homem cai: tocar num soldado perto e depois no ferido (ele o arrasta até o cirurgião); a vista perto
  async ferido(){await avisos(/Socorrer|Rescue/);const w=await ev('(function(){const S=kS;let b=-1,bv=1e9;for(let j=0;j<S.nS;j++){if(S.kind[j]!==0||j===S.cap||S.ss[j]>=CampSim.ST.S_PIN||S.sdrv[j]||S.sin[j])continue;let n=0;for(let k=0;k<S.nS;k++)if(k!==j&&S.ss[k]<CampSim.ST.S_PIN&&Math.hypot(S.sx[k]-S.sx[j],S.sz[k]-S.sz[j])<1.6)n++;const p=kMaoMundo(S.sx[j],S.sz[j],.9);if(!p||!kMaoLivreZ(p))continue;const v=n*40-p[0]*.3;if(v<bv){bv=v;b=j}}return b})()');await vistaEm(9,await pos(w));await anda(.3);await ev(`kS.wound(${w});1`);await espera(.1);await ev('kMaoDS=null;1');await espera(1.1);
    const j=await ev(`(function(){const S=kS,w=${w};let b=-1,bd=1e9;for(let j=0;j<S.nS;j++){if(j===w||S.kind[j]!==0||!kMaoHomemOk(S,j))continue;const d=Math.hypot(S.sx[j]-S.sx[w],S.sz[j]-S.sz[w]);if(d<bd){bd=d;b=j}}return b})()`);
    await toque(await evj('_HOM('+j+')'));const F=await evj(`(function(){const S=kS;return kMaoMundo(S.sx[${w}],S.sz[${w}],.25).map(Math.round)})()`);await toque(F);await espera(7)},
  // o mordido: tocar nele e no Cirurgião; a vista perto
  async mordido(){await avisos(/foi mordido|was bitten/);const i=await ev('(function(){const S=kS;return _MEIO(function(j){return !S.sinf[j]})})()');await vistaEm(9,await pos(i));await anda(.3);
    await ev(`(function(){const S=kS,i=${i};S.sinf[i]=1;S.sinT[i]=0;S.sinN[i]=120;S.sinD[i]=240;S.events.push([65,S.sx[i],S.sz[i],i]);return 1})()`);await espera(.1);await ev('kMaoDS=null;1');await espera(1.2);
    await toque(await evj('_HOM('+i+')'));const C=await centro('#k-cirg');if(C)await toque(C);await espera(3.5)},
};
const res=[];
for(const id of IDS){if(!CLIPES[id]){res.push(id+': (ainda sem roteiro)');continue}
  DIR='rel/vid96/'+id;fs.rmSync(DIR,{recursive:true,force:true});fs.mkdirSync(DIR,{recursive:true});FR=0;await ev(limpa);if(id!==IDS[0])await reune();await ev(limpa);if(id!=='casa')await prepara();
  const t0=Date.now();await CLIPES[id]();const dt=(Date.now()-t0)/1000;
  const tmp='tutorial/'+id+'.tmp.mp4';execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-i',DIR+'/f%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart','-an',tmp]);
  fs.renameSync(tmp,'tutorial/'+id+'.mp4');res.push(id+': '+FR+' quadros ('+(FR/FPS).toFixed(1)+' s) em '+dt.toFixed(0)+' s; '+Math.round(fs.statSync('tutorial/'+id+'.mp4').size/1024)+' KB')}
console.log(res.join('\n'));console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
