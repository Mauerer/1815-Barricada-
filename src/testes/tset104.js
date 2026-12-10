// v104 (navegador, Hougoumont): AS SETEIRAS DO MURO DO JARDIM. O 95º começa nelas; com o pelotão escolhido, o botão Ocupar e um toque
// no muro tiram-nos de lá; mandados andar, voltam a ocupá-las com outro toque; um toque na sebe do norte (sem seteiras) só avisa.
// Fotos em OUT. Uso: OUT=exp104/set node rel/tset104.js
const {chromium}=require('playwright');const fs=require('fs');const OUT=process.env.OUT||'exp104/set';
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(600)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');
await ev(`(function(){const V=kCap2.V;window.__uv=function(x,z){const dx=x-V[0],dz=z-V[1];return [+(dx*HG_C-dz*HG_S).toFixed(2),+(-dx*HG_S-dz*HG_C).toFixed(2)]};window.__toasts=[];const t0=kToast;kToast=function(m){__toasts.push(m);return t0.apply(this,arguments)};return 1})()`);
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kCap2)kCap2Step(dt,S);S.events.length=0;kObraStep(dt,S);kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return 1})()');
const cam=(u,v,h)=>ev(`(function(){const q=kHg(kCap2.V,${u},${v});kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf=${h};return 1})()`);
const nas=()=>evj(`(function(){const S=kS;let n=0,ok=0;const R=[];for(let i=0;i<S.nS;i++){if(S.sec[i]!==S.rifSec||S.ss[i]>=CampSim.ST.S_DYING)continue;if(S.sspt[i]>=0&&S.sown[i]){n++;if(Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])<.4)ok++}}return {nasSeteiras:n,chegaram:ok,postos:S.nSet}})()`);
// toque no centro do palco (a câmera centrada no ponto (u, v))
const toca=async(u,v)=>{await cam(u,v,9);await p.waitForTimeout(1200);const st=await p.$eval('#stage',e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
  await p.evaluate(([x,y])=>{const el=document.getElementById('stage'),c=el.querySelector('canvas')||el,f=(t)=>c.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:9,pointerType:'touch',clientX:x,clientY:y,isPrimary:true}));f('pointerdown');f('pointerup')},st);await p.waitForTimeout(400)};
console.log('início:',JSON.stringify(await nas()));
await bloco(3);await cam(64,0,9);await p.waitForTimeout(3500);await p.screenshot({path:OUT+'/1_inicio.png'});
// o 95º escolhido; Ocupar; toque no muro: saem
await ev('kS.sel=kS.rifSec;kS.man=-1;kArm="ocupar";kUi();1');await toca(64,-1);
console.log('toque 1 (saem):',JSON.stringify(await evj('__toasts.slice(-1)')),JSON.stringify(await nas()));
// mandados para o meio do jardim; depois Ocupar + toque no muro: voltam
await ev('(function(){const q=kHg(kCap2.V,60,20);kS.sel=kS.rifSec;kS.man=-1;kS.order(q[0],q[1],HG_SUL);return 1})()');await bloco(20);
console.log('no jardim:',JSON.stringify(await nas()));
await ev('kS.sel=kS.rifSec;kS.man=-1;kArm="ocupar";kUi();1');await toca(70,-1);
console.log('toque 2 (ocupam):',JSON.stringify(await evj('__toasts.slice(-1)')),JSON.stringify(await nas()));
await bloco(25);console.log('25 s depois:',JSON.stringify(await nas()));
await cam(70,0,9);await p.waitForTimeout(3500);await p.screenshot({path:OUT+'/2_ocupam.png'});
// a sebe do norte não tem seteiras
await ev('kS.sel=1;kS.man=-1;kArm="ocupar";kUi();1');await toca(40,68);
console.log('toque 3 (sebe):',JSON.stringify(await evj('__toasts.slice(-1)')));
// um infectado do lado de fora, a 12 m: quem atira dele?
const r=await evj(`(function(){const S=kS,q=kHg(kCap2.V,70,-12);const zi=S.addZombie(q[0],q[1],0,CampSim.ST.Z_IDLE,0,0);let n=0,m=0;for(let i=0;i<S.nS;i++){if(S.sec[i]!==S.rifSec||!(S.sspt[i]>=0))continue;n++;if(!S.fogoBarrado(S.sx[i],S.sz[i],S.zx[zi],S.zz[zi]))m++}return {seteiras:n,linhaLivre:m}})()`);
console.log('infectado a 12 m do muro, de fora:',JSON.stringify(r));
await bloco(6);console.log('6 s depois, vivo?',await ev('(function(){const S=kS;let v=0;for(let i=0;i<S.nZ;i++)if(S.zs[i]<CampSim.ST.Z_DYING)v++;return v})()'));
console.log(errs.slice(0,6).join('\n')||'sem erros de página');await b.close()})();
