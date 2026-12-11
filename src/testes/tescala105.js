// v105 (navegador, Hougoumont sozinho): PRINTS DA ESCALADA. Avança a batalha até haver um monte de N+ infectados num muro ou
// sebe; põe a câmera nele e deixa o jogo correr 3 s; pausa e tira um print do monte; depois anda a simulação à mão (pausada) até
// alguém começar a subir perto do centro (a pausa é a de diálogo, sem o painel de pausa por cima) e tira prints em quatro pontos da subida (agarrando, puxando o corpo, em cima, caindo).
// Uso: OUT=exp105/escala node rel/tescala105.js [N=5] [H=8 (meia largura da câmera)] [T=420] [FR=.2,.4,.6,.8]
// VIDEO=1 [SEG=8] [HV=6]: em vez dos prints da subida, grava quadros (OUT/q/f0000.jpg...) a 30 por segundo de simulação
const {chromium}=require('playwright'),fs=require('fs');const OUT=process.env.OUT||'exp105/escala',N=+(process.env.N||5),HALF=+(process.env.H||8),TMAX=+(process.env.T||420);
const FR=(process.env.FR||'.2,.4,.6,.8').split(',').map(Number);
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(600)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');
// um passo da simulação como a página dá (o acontecimento 51 arma o desenho da escalada, como no laço do jogo)
await ev(`(function(){window.__passo=function(dt){const S=kS;S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);let r=null;S.events.forEach(function(e){const k=e[0];if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(k===47){kBarCede(S,e[1],e[2],e[4])}else if(k===51&&e.length>=9){kZPulo.set(e[3],[S.time,e[4],e[5],e[6]||0,e[1],e[2],e[7]||1.9,e[8]||1.4]);r=e}});S.events.length=0;kObraStep(dt,S);kDlgQ.length=0;return r};
  window.__monte=function(){const S=kS,ST=CampSim.ST,L=[];for(let i=0;i<S.nZ;i++)if(S.zs[i]<ST.Z_DYING&&S.zpl[i]>0)L.push(i);let b=null;for(const i of L){let n=0,x=0,z=0;for(const j of L)if(Math.hypot(S.zx[j]-S.zx[i],S.zz[j]-S.zz[i])<3){n++;x+=S.zx[j];z+=S.zz[j]}if(!b||n>b[0])b=[n,x/n,z/n,S.zmb[i]]}if(b){const o=S.obstArr[b[3]];b.push(o?+(o.h||0).toFixed(2):0,o&&o.sebe?1:0)}return b};
  window.__ate=function(x,z,r,T){const S=kS,dt=.05;for(let q=0;q<T/dt;q++){const e=__passo(dt);if(e&&Math.hypot(e[4]-x,e[5]-z)<r)return [S.time,e[3],e[4],e[5],e[1],e[2],e[6],e[7],e[8]];if(S.over)break}return null};
  window.__ateT=function(t1){const S=kS,dt=.025;while(S.time<t1-1e-6){__passo(Math.min(dt,t1-S.time))}return S.time};return 1})()`);
const bloco=T=>ev('(function(){const dt=.05;for(let q=0;q<'+T+'/dt;q++){__passo(dt);if(kS.over)break}if(kDlgC)kDlgNext(true);return 1})()');
await bloco(3);await ev('if(kCap2.fase===2)kCap2.t=.1;1');
let t=0,m=null;while(t<TMAX){await bloco(5);t+=5;m=await evj('__monte()');if(process.env.DBG)console.log('t',t,JSON.stringify(m));if(m&&m[0]>=N)break}
console.log('monte em t',t,JSON.stringify(m));if(!m||m[0]<N){console.log('nenhum monte de',N);await b.close();return}
await ev(`kPan=null;kTx=${m[1]};kTz=${m[2]};kHalfT=kHalf=${HALF};1`);await p.waitForTimeout(3500);
await ev('kPause=true;kDlgPause=true;kPausaUi();1');await p.waitForTimeout(1500);
m=await evj('__monte()');console.log('monte (pausado)',JSON.stringify(m));await ev(`kTx=${m[1]};kTz=${m[2]};1`);await p.waitForTimeout(1800);await p.screenshot({path:OUT+'/monte.png'});
// o vídeo: a simulação anda 1/30 s por quadro (pausada para o jogo, sem o painel), dois quadros de desenho, um print JPEG
if(process.env.VIDEO){const FR=+(process.env.SEG||8)*30;fs.mkdirSync(OUT+'/q',{recursive:true});await ev(`kHalfT=kHalf=${+(process.env.HV||6)};1`);await p.waitForTimeout(1500);
  for(let f=0;f<FR;f++){await ev('__passo(1/30);1');await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await p.screenshot({path:OUT+'/q/f'+String(f).padStart(4,'0')+'.jpg',type:'jpeg',quality:92})}
  console.log('quadros',FR)}
else{let n=0;for(let tent=0;tent<4&&n<2;tent++){
  const c=await evj(`__ate(${m[1]},${m[2]},7,25)`);console.log('subida',JSON.stringify(c));if(!c)break;
  await ev(`kTx=${(c[2]+c[4])/2};kTz=${(c[3]+c[5])/2};1`);
  for(const f of FR){await ev(`__ateT(${c[0]+f*c[8]})`);await p.waitForTimeout(1600);await p.screenshot({path:OUT+`/subida${n}_${Math.round(f*100)}.png`})}
  n++;m=await evj('__monte()')||m}}
console.log(errs.slice(0,5).join('\n')||'sem erros de página');await b.close()})();
