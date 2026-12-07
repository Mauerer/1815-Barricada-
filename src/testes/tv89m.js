// v89b: o caminho do jogador, como no celular: abertura, toque, Campanha, Veterano; fotografa o carregamento a cada 250 ms para
// achar o que aparece por cima (a oficina de modelos?) e, já na marcha, conta os soldados que têm figura no atlas
const {chromium}=require('playwright');const PG=process.argv[2]||'real.html',TAG=process.argv[3]||'m';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});await ctx.addInitScript(()=>{Object.defineProperty(window,'K_TESTE',{get(){return 0},set(){},configurable:false})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
await p.goto('file://'+process.cwd()+'/'+PG);await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);
await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);
await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
const vis=()=>p.evaluate(()=>{const q=s=>{const e=document.querySelector(s);if(!e)return '-';const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return (cs.display!=='none'&&cs.visibility!=='hidden'&&r.width>0&&r.height>0&&!e.hidden)?'V':'.'};return 'tab='+(window.tab||'?')+' hash='+location.hash+' kload'+q('#kload')+' barMod'+q('#bar-modelos')+' barCamp'+q('#bar-campanha')+' menu'+q('#menu')+' kfull='+document.body.classList.contains('kfull')+' ready='+__ev('kReady')+' bake='+__ev('!!kBakeQ')});
for(let k=0;k<14;k++){await p.screenshot({path:'fig/v89'+TAG+'_load'+String(k).padStart(2,'0')+'.png'});console.log(k*250,await vis());await p.waitForTimeout(150)}
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(3000);
console.log('ajuda aberta:',await p.evaluate(()=>!document.getElementById('kajuda').hidden));
const r=await p.evaluate(()=>__ev(`(function(){const S=kS,ST=CampSim.ST,C={};let sem=0,n=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DOWN)continue;n++;const set=S.sset[i]||(S.kind[i]===0?0:S.kind[i]);C[set]=(C[set]||0)+1}
  const NK=kSlotOf.length;let fora=0;for(let i=0;i<S.nS;i++){const st=S.sset[i];if(st&&kKey(st,0,0)>=NK)fora++}let d51=[];for(let d=0;d<8;d++)d51.push(kDef[51*8+d]);return JSON.stringify({vivos:n,porTipo:C,figurasForaDaTabela:fora,NK:NK,celulasDo51:d51,prep51:kPrepd[51]})})()`));
console.log('soldados:',r);
await p.evaluate(()=>__ev('(function(){const S=kS;kPan=null;kTx=S.sx[S.cap];kTz=S.sz[S.cap];kHalfT=kHalf=9;return 1})()'));await p.waitForTimeout(2500);await p.screenshot({path:'fig/v89'+TAG+'_coluna.png'});
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
