// v95 (navegador, como no celular deitado): A SELEÇÃO INDIVIDUAL. Na estrada da campanha, com a companhia parada, toca (toque de
// dedo de verdade, como no celular) no meio do corpo de cada soldado visível, em três distâncias da câmera, e conta o que o toque
// escolheu: o homem certo, outro homem, o pelotão inteiro (a bandeirinha do pelotão por cima dele) ou nada (o toque virou ordem de
// marcha, que o teste anula). Entre um toque e outro, desfaz a escolha.
// Uso: node rel/tsel95.js [zooms separados por vírgula, padrão 9,15,26] [rótulo]
const {chromium}=require('playwright');
const ZOOMS=(process.argv[2]||'9,15,26').split(',').map(Number),ROT=process.argv[3]||'';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push(e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}},
  ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await ready();await p.waitForTimeout(2500);await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();return 1})()');
await ev('kStart({s:2600});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(4000);await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kEvs=[];kPause=false;return 1})()');await p.waitForTimeout(1500);
// a companhia parada e em linha; as ordens de marcha que um toque errado daria ficam anotadas e não acontecem
await ev(`(function(){const S=kS;S.zLimpa();S.halt();window._ORD=0;kOrdem=function(){_ORD++};kToast=function(){};return 1})()`);await p.waitForTimeout(3000);
const tot={};
for(const z of ZOOMS){
  await ev(`(function(){const S=kS;let x=0,y=0,n=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_PIN||S.sdrv[i])continue;x+=S.sx[i];y+=S.sz[i];n++}kTx=x/n;kTz=y/n;kHalfT=${z};kHalf=${z};return 1})()`);await p.waitForTimeout(2500);
  // onde está o meio do corpo de cada homem visível, na tela (o mesmo cálculo do jogo: pés e cabeça projetados)
  const L=await evj(`(function(){const S=kS,r=stage.getBoundingClientRect(),W=r.width,H=r.height,o=[];for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_PIN||S.sdrv[i]||S.sin[i])continue;const gy=kHgt(S.sx[i],S.sz[i]);
    kBV.set(S.sx[i],gy,S.sz[i]).project(camK);if(kBV.z>1)continue;const fx=(kBV.x*.5+.5)*W,fy=(.5-kBV.y*.5)*H;kBV.set(S.sx[i],gy+1.85,S.sz[i]).project(camK);const hy=(.5-kBV.y*.5)*H;
    const x=r.left+fx,y=r.top+(fy+hy)/2;if(x<60||x>W-60||y<70||y>H-90)continue;o.push([i,Math.round(x),Math.round(y),Math.round(fy-hy),S.sec[i]])}return o})()`);
  const R={certo:0,outro:0,pelotao:0,nada:0,n:L.length,alt:0};const ex=[];
  for(const [i,x0,y0,h,sec] of L){R.alt+=h;await ev('kS.man=-1;kS.sel=-1;kGrpLimpa();kUi();_ORD=0;1');await p.waitForTimeout(60);
    // a posição na hora do toque (o homem pode ter se mexido um pouco desde a lista)
    const P=await evj(`(function(){const S=kS,i=${i},r=stage.getBoundingClientRect(),W=r.width,H=r.height,gy=kHgt(S.sx[i],S.sz[i]);kBV.set(S.sx[i],gy,S.sz[i]).project(camK);const fx=(kBV.x*.5+.5)*W,fy=(.5-kBV.y*.5)*H;
      kBV.set(S.sx[i],gy+1.85,S.sz[i]).project(camK);const hy=(.5-kBV.y*.5)*H;return [Math.round(r.left+fx),Math.round(r.top+(fy+hy)/2)]})()`);const x=P[0],y=P[1];
    await p.touchscreen.tap(x,y);await p.waitForTimeout(140);const q=await evj('[kS.man,kS.sel,_ORD]');
    if(q[0]===i)R.certo++;else if(q[0]>=0)R.outro++;else if(q[1]>=0){R.pelotao++;if(ex.length<4)ex.push('homem '+i+' (pelotão '+sec+') em '+x+','+y+' -> pelotão '+q[1])}else{R.nada++;if(ex.length<4)ex.push('homem '+i+' em '+x+','+y+' -> nada'+(q[2]?' (ordem de marcha)':''))}}
  R.alt=R.n?Math.round(R.alt/R.n):0;tot[z]=R;
  console.log('zoom '+z+' (altura média do homem na tela '+R.alt+' px): '+R.n+' toques | homem certo '+R.certo+' | outro homem '+R.outro+' | pelotão inteiro '+R.pelotao+' | nada '+R.nada);if(ex.length)console.log('   '+ex.join('\n   '))}
await ev('kS.man=-1;kS.sel=-1;kUi();1');await p.waitForTimeout(300);await p.screenshot({path:'rel/tsel95'+ROT+'.png'});
console.log(errs.slice(0,4).join('\n')||'sem erros');await b.close()})();
