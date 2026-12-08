// v89d: o cartão da companhia chama de volta o homem mandado sozinho e o pelotão destacado (o passo do tutorial do capitão)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:859,height:386},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(1000);
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kEvs=[];return 1})()');
console.log(await ev(`(function(){const S=kS,ST=CampSim.ST;const run=function(T){for(let q=0;q<T/.05;q++){S.step(.05);kMarchaStep(.05,S);S.events.length=0}};
  let m=-1;for(let i=0;i<S.nS;i++)if(S.kind[i]===CampSim.K.FUZ&&S.ss[i]<ST.S_DOWN&&!S.sdrv[i]){m=i;break}
  S.man=m;const F=[Math.sin(S.gf),Math.cos(S.gf)];S.order(S.sx[m]-F[1]*25,S.sz[m]+F[0]*25);run(15);const longe0=Math.hypot(S.sx[m]-S.slx[m],S.sz[m]-S.slz[m]);
  kSelPel(1);S.order(S.ax-F[1]*30,S.az+F[0]*30);run(15);
  kSelCia();const own=S.secOwn[1],sown=S.sown[m];run(25);
  return JSON.stringify({homemLongeAntes:+longe0.toFixed(1),depoisDoCartao:{homemPreso:sown,pelotaoPreso:own},homemDaVaga:+Math.hypot(S.sx[m]-S.slx[m],S.sz[m]-S.slz[m]).toFixed(1),pelotaoNasVagas:(function(){let n=0,t=0;for(let i=0;i<S.nS;i++){if(S.sec[i]!==1||S.ss[i]>=ST.S_DOWN)continue;t++;if(Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])<2)n++}return n+'/'+t})(),recado:phaseEl.textContent})})()`));
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
