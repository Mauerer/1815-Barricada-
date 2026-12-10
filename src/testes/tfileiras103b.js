// v103 (navegador): O FOGO POR FILEIRAS NO JOGO. Na campanha, a companhia parada em linha e uma horda enorme vindo pela frente
// (N infectados andando até a linha, como as ondas de Hougoumont). Relógio falso, 1/30 s por passo. Conta as salvas, quantos
// recarregam de joelho, os abates, os caídos, os erros de página e de pose; guarda quadros (para prints e vídeo) em OUT.
// Uso: N=160 OUT=exp103/jogo SEG=40 GRAVA=0 node rel/tfileiras103b.js
const {chromium}=require('playwright'),fs=require('fs');
const N=+(process.env.N||160),OUT=process.env.OUT||'exp103/jogo',SEG=+(process.env.SEG||40),GRAVA=+(process.env.GRAVA||0),G0=+(process.env.G0||0),PASSO=+(process.env.PASSO||3),HALF=+(process.env.HALF||9),AZ=process.env.AZ;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:916,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:+(process.env.DSF||1)});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push(e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.clock.install();
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html'));await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!kLoadOn'),null,{timeout:300000});await p.waitForTimeout(3000);
await ev(`(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kIntroDone=true;kPause=false;kDicaArr=true;kFortDica=2;kTabDica=1;const S=kS;S.zLimpa();S.man=-1;S.sel=-1;kGrpLimpa();kSelM=false;kUi();
  const b=document.querySelector('#kform button[data-f="linha"]');if(b)b.click();S.halt();S.fire=true;${AZ!==undefined?'kAz=kAzT='+AZ+';':''}return 1})()`);
await p.clock.pauseAt(await p.evaluate(()=>Date.now())+500);
await ev('(function(){window._NR=0;const r=kRender;kRender=function(){if(window._NR)return;return r.apply(this,arguments)};return 1})()');
let QT=0;async function passo(grava,arq){const ms=Math.round((QT+1)*1000/30)-Math.round(QT*1000/30);QT++;await ev('_NR=1;1');if(grava){await p.clock.runFor(ms-16);await ev('_NR=0;1');await p.clock.runFor(16);await p.screenshot({path:arq,type:'jpeg',quality:92})}else await p.clock.runFor(ms)}
for(let k=0;k<150;k++)await passo(false);
// a horda: N infectados entre 30 e 62 m à frente da linha, numa faixa larga, andando até ela (quem vê um homem ataca)
if(process.env.SEMENTE)await ev(`Math.random=(function(){let r=${+process.env.SEMENTE};return function(){r=(r*16807)%2147483647;return r/2147483647}})();1`);
console.log('antes:',JSON.stringify(await evj(`(function(){const S=kS,ST=CampSim.ST,g=S.gf,F=[Math.sin(g),Math.cos(g)],L=[Math.cos(g),-Math.sin(g)];let feitos=0,fz=0;for(let i=0;i<S.nS;i++)if(S.kind[i]===0&&S.ss[i]<ST.S_PIN)fz++;
  for(let k=0;k<${N}*4&&feitos<${N};k++){const fw=30+Math.random()*32,l=(Math.random()-.5)*70,x=S.ax+F[0]*fw+L[0]*l,z=S.az+F[1]*fw+L[1]*l;if(S.houseAt(x,z)>=0||Math.abs(x)>S.HALF-4||Math.abs(z)>S.HALF-4)continue;
    const zi=S.addZombie(x,z,Math.floor(Math.random()*K_ZT.length),ST.Z_WALK,.25,0);if(zi<0)continue;const tl=(Math.random()-.5)*24;S.zix[zi]=S.ax+L[0]*tl;S.ziz[zi]=S.az+L[1]*tl;S.zit[zi]=120;S.zsur[zi]=1;S.ztg[zi]=-1;S.zth[zi]=1+Math.random()*2;S.zf[zi]=Math.atan2(S.zix[zi]-x,S.ziz[zi]-z);feitos++}
  let x=0,z=0,n=0;for(let i=0;i<S.nS;i++){if(${process.env.SECC||-1}>=0&&S.sec[i]!==${process.env.SECC||-1})continue;x+=S.sx[i];z+=S.sz[i];n++}kPan=null;kTx=x/n+F[0]*${process.env.FRENTE||7};kTz=z/n+F[1]*${process.env.FRENTE||7};kHalfT=${HALF};kHalf=${HALF};window._K0=S.kills;window._A0=S.ammo;window._EV=[];window._KC={};const kc=kCell;kCell=function(o,i,x,z,set,nm,k){_KC[nm]=(_KC[nm]||0)+1;return kc.apply(this,arguments)};
  const st=S.step;S.step=function(dt){st.call(S,dt);for(const e of S.events)if(e[0]>=73&&e[0]<=75)_EV.push([+(S.time||0).toFixed(1),e[0],e[3],e[4]])};
  return {zumbis:feitos,fuzileiros:fz,form:S.form,gf:+g.toFixed(2),kAz:+kAz.toFixed(2),ammo:S.ammo}})()`)));
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
let fr=0,maxJo=0,jo=0,cai=0;const L=[];
for(let k=0;k<SEG*30;k++){const g=GRAVA&&k>=G0*30&&k%PASSO===0;await passo(g,OUT+'/f'+String(fr).padStart(4,'0')+'.jpg');if(g)fr++;
  if(k%15===0){const st=await evj(`(function(){const S=kS,ST=CampSim.ST;let j=0,ld=0,vi=0;for(let i=0;i<S.nS;i++){if(S.sajo&&S.sajo[i])j++;if(S.ss[i]===ST.S_LOAD)ld++}for(let q=0;q<S.nZ;q++)if(S.zs[q]<ST.Z_DYING)vi++;return [+(S.time||0).toFixed(1),S.ffon?S.ffon[16]:-1,j,ld,S.kills-_K0,S.alive,vi,_A0-S.ammo]})()`);L.push(st);maxJo=Math.max(maxJo,st[2]);jo+=st[2]*.5}}
const EV=await evj('_EV');const fim=L[L.length-1];
console.log('linha do tempo [t, fogo por fileiras, de joelho, recarregando, abates, de pé, infectados vivos, cartuchos gastos]:');
for(let i=0;i<L.length;i+=4)console.log('  '+JSON.stringify(L[i]));
console.log('eventos 73 (liga/desliga):',JSON.stringify(EV.filter(e=>e[1]===73)),'| salvas (74):',EV.filter(e=>e[1]===74).length,'| avisos de retaguarda (75):',EV.filter(e=>e[1]===75).length);
console.log('máx de joelho ao mesmo tempo:',maxJo,'| homem·s de joelho:',jo.toFixed(0),'| abates:',fim[4],'| cartuchos:',fim[7],'| quadros gravados:',fr);
console.log('células desenhadas por animação (todos os quadros gravados):',JSON.stringify(await evj('_KC')));console.log('erros de pose:',await ev('JSON.stringify(kPoseErr.slice(0,8))'));
console.log(errs.slice(0,6).join('\n')||'sem erros de página');await b.close()})();
