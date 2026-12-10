// v99 (navegador, Hougoumont): O DESFILE NO PORTÃO DE VERDADE. A companhia inteira (os pelotões juntos, fora quem guarnece as casas)
// em linha do lado de fora do portão
// norte da fazenda é mandada para dentro do pátio; o jogo fica parado e anda aos passos de 0,05 s (relógio do teste), com fotos de
// tempo em tempo e a medida de quanto demora até todos estarem nas vagas, quantos pares se encostam e quantos ficam empacados.
// Uso: node rel/tportao99.js [prefixo das fotos] [linha|coluna]
const {chromium}=require('playwright');const FIG=process.argv[2]||'',FORMA=process.argv[3]||'linha',ZOOM=+(process.env.ZOOM||22),FOTOS=(process.env.FOTOS||'4,10,16,22,30').split(',').map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '))});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message+' '+(e.stack||'').split('\n')[1]}},x);
await p.goto('file://'+process.cwd()+'/'+(process.env.PAG||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);return 1})()');await p.waitForTimeout(300)}
console.log('pronto',await ev(`(function(){kTutFim&&kTutFim();kPause=true;const S=kS;
  window.__passo=function(n){const S=kS,dt=.05;for(let k=0;k<n;k++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}S.events.length=0;kDlgQ.length=0;if(kDlgC)kDlgNext(true)}return 1};
  // a companhia em ${FORMA} do lado de fora do portão norte, de frente para ele; a ordem: o meio do pátio
  const P=function(u,v){return kHg(kCap2.V,u,v)},A=P(4.75,84),B=P(4.75,52),f=Math.atan2(B[0]-A[0],B[1]-A[1]);
  S.sel=-1;S.man=-1;S.junta();S.ax=S.gx=A[0];S.az=S.gz=A[1];S.gf=f;S.setForm('${FORMA}');S.reslot();for(let i=0;i<S.nS;i++){if(S.sdrv[i]||S.sbrd[i]||S.shs[i]>=0)continue;S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}
  window.__B=B;return S.nS+' homens; portão em '+P(4.75,69.6).map(function(v){return v.toFixed(1)}).join(',')})()`));
const foto=async(n)=>{if(!FIG)return;await ev('(function(){const q=kHg(kCap2.V,4.75,70);kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+ZOOM+';const e=document.getElementById("kpausa");if(e)e.style.visibility="hidden";try{phaseEl.hidden=true}catch(er){}kUi();return 1})()');await p.waitForTimeout(900);await p.screenshot({path:FIG+'_'+n+'.png'})};
await ev('__passo(10);1');await foto('0');
await ev('(function(){const S=kS;kOrdem(S,__B[0],__B[1]);return 1})()');
const M={todos:-1,enc:0};let t=0;
for(let k=0;k<120;k++){const r=JSON.parse(await ev(`(function(){const S=kS,ST=CampSim.ST;__passo(10);let ok=0,n=0,enc=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sbrd[i]||S.shs[i]>=0)continue;n++;if(Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])<1)ok++;
    for(let j=i+1;j<S.nS;j++){const dx=S.sx[j]-S.sx[i];if(dx>.42||dx<-.42)continue;const dz=S.sz[j]-S.sz[i];if(dx*dx+dz*dz<.42*.42)enc++}}
  return JSON.stringify({ok:ok,n:n,enc:enc,anc:Math.hypot(S.ax-S.gx,S.az-S.gz),col:S.sda?Array.from(S.sda).filter(function(x){return x}).length:0})})()`));
  t+=.5;M.enc+=r.enc*.5;if(k%4===3)console.log((t).toFixed(0)+' s: nas vagas '+r.ok+'/'+r.n+' | na coluna do desfile '+r.col+' | encostados (pares) '+r.enc);
  if(FOTOS.includes(k))await foto(String(k/2));if(r.anc<.5&&r.ok===r.n){M.todos=t;break}}
await foto('fim');console.log('=> todos nas vagas aos',M.todos<0?'mais de 60 s':M.todos+' s','| encostados (s·par):',M.enc.toFixed(1));
console.log(errs.length?errs.join('\n'):'sem erros na página');await b.close()})();
