// v110 (navegador, Hougoumont sozinho ou campanha): O HUD NUMA TELA DE CELULAR DEITADO. Fotos do HUD em vários estados (nada escolhido,
// um pelotão, o leque de formação, um pioneiro, a pausa) e as medidas de cada bloco (quanto da tela cobre, o menor botão).
// Uso: OUT=exp110/hud [W=859 H=386 DPR=3] [CAMP=1] [PAGE=real.html] node rel/thud110.js
const {chromium}=require('playwright'),fs=require('fs');const OUT=process.env.OUT||'exp110/hud',W=+(process.env.W||859),H=+(process.env.H||386),DPR=+(process.env.DPR||3),HG=!process.env.CAMP;
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:DPR});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
if(HG)await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);
await p.evaluate(()=>{if(!document.body.classList.contains('kfull')){const b=document.getElementById('k-full');if(b)b.click()}});
await p.waitForFunction(HG?()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'):()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kS'),null,{timeout:300000});
await p.waitForTimeout(2500);await p.screenshot({path:OUT+'/0_fala.jpg',type:'jpeg',quality:90});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(500)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kFortDica=2;1');await p.waitForTimeout(1500);
const limpa=()=>ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kToastT=0;kMaoDS=null;kMaoDT=0;1');
const foto=async n=>{await limpa();await p.waitForTimeout(700);await p.screenshot({path:OUT+'/'+n+'.jpg',type:'jpeg',quality:90})};
// as medidas: cada bloco visível do HUD, em % da tela, e o menor botão visível (em px de CSS)
const mede=()=>p.evaluate(()=>{const W=innerWidth,H=innerHeight,R=[];let tot=0,menor=[999,''];const vis=e=>{if(!e)return null;const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||e.hidden)return null;const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&r.bottom>0&&r.top<H&&r.right>0&&r.left<W?r:null};
  for(const id of ['khud','kmini','kfs','kros','bar-campanha','kprep','kcard','kgrp','ksino','phase','kleq']){const e=document.getElementById(id);let r=vis(e);if(!r)continue;if(id==='bar-campanha'||id==='kfs'||id==='kros'||id==='kprep'){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,n=0;(id==='kfs'?[...e.querySelectorAll('button'),document.getElementById('k-velc')]:[...e.querySelectorAll('button')]).forEach(b=>{const q=vis(b);if(!q||(id==='bar-campanha'&&b.id==='k-velc'&&getComputedStyle(b).position==='fixed'))return;n++;x0=Math.min(x0,q.left);y0=Math.min(y0,q.top);x1=Math.max(x1,q.right);y1=Math.max(y1,q.bottom);const m=Math.min(q.width,q.height);if(m<menor[0])menor=[Math.round(m),id+':'+(b.textContent||b.id).trim().slice(0,12)]});if(!n)continue;r={left:x0,top:y0,width:x1-x0,height:y1-y0};R.push(id+' '+n+' botões '+Math.round(r.width)+'x'+Math.round(r.height)+' ('+(r.width*r.height/(W*H)*100).toFixed(1)+'%)')}
    else R.push(id+' '+Math.round(r.width)+'x'+Math.round(r.height)+' ('+(r.width*r.height/(W*H)*100).toFixed(1)+'%)');tot+=r.width*r.height}
  return R.join(' | ')+' || HUD cobre '+(tot/(W*H)*100).toFixed(1)+'% da tela; menor botão '+menor[0]+' px ('+menor[1]+'); tela '+W+'x'+H});
await foto('1_nada');console.log('nada escolhido:',await mede());
await ev('(function(){const S=kS;S.man=-1;S.sel=0;kUi();return 1})()');await foto('2_pelotao');console.log('pelotão escolhido:',await mede());
// o leque de formação (v110) ou, antes, o painel "Mais"
const leq=await p.evaluate(()=>{const b=document.getElementById('k-form')||document.getElementById('k-menu');if(b&&!b.hidden){b.click();return b.id}return ''});await foto('3_'+(leq==='k-form'?'formacao':'mais'));console.log(leq+' aberto:',await mede());
await p.evaluate(()=>{const b=document.getElementById('k-form')||document.getElementById('k-menu');if(b&&!b.hidden)b.click()});
if(leq==='k-form'){await ev('kTutAlvo("forma");1');await foto('3t_tutorial_forma');console.log('tutorial da formação: leque '+await p.evaluate(()=>document.body.classList.contains('kleq')));await p.evaluate(()=>document.getElementById('cv').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));console.log('  depois de tocar no jogo: leque '+await p.evaluate(()=>document.body.classList.contains('kleq')));await ev('kTutAlvo(null);1');console.log('  fim do passo: leque '+await p.evaluate(()=>document.body.classList.contains('kleq')));
  await p.evaluate(()=>document.getElementById('k-menu').click());await foto('3b_mais');await p.evaluate(()=>document.getElementById('k-menu').click())}
await ev('(function(){const S=kS;S.sel=-1;for(let i=0;i<S.nS;i++)if(S.kind[i]===CampSim.K.PIO&&S.ss[i]<CampSim.ST.S_DOWN){S.man=i;break}kUi();kTx=S.sx[S.man];kTz=S.sz[S.man];return S.man})()');await foto('4_pioneiro');console.log('pioneiro escolhido:',await mede());
await ev('(function(){const S=kS;S.man=-1;S.sel=-1;kUi();return 1})()');
await p.evaluate(()=>{const b=document.querySelector('#kros button.est')||document.querySelector('#kros button:nth-child(2)');if(b)b.click()});await foto('4b_grupo');console.log('estado-maior escolhido:',await mede());await ev('(function(){kGrpLimpa();kS.man=-1;kS.sel=-1;kUi();return 1})()');
await p.evaluate(()=>{const b=document.getElementById('k-pz');if(b)b.click()});await foto('5_pausa');await p.evaluate(()=>{const b=document.querySelector('#kpausa button[data-o="seguir"]');if(b)b.click()});
console.log(errs.slice(0,5).join('\n')||'sem erros de página');await b.close()})();
