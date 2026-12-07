// v86 (navegador, campanha): a navegação no mapa da marcha — a janela anda, a grade refaz-se; o custo por passo
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' '))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(1500);
console.log('início:',await ev('JSON.stringify({navOn:kS.navOn,half:kMap.half,obst:kS.obst.length,nS:kS.nS,nZ:kS.nZ})'));
// a companhia mandada 70 m adiante pela estrada (sem diálogos): chega? e quanto custa o passo
const r=await ev(`(function(){const S=kS,dt=.05;kDlgQ.length=0;const p=kWP.rotaPerto(S.ax+kOx,S.az+kOz),T=kWP.rotaEm(Math.min(kWP.total,p[0]+70)),gx=T[0]-kOx,gz=T[1]-kOz;S.order(gx,gz,Math.atan2(gx-S.ax,gz-S.az));
  const t0=performance.now();let n=0,mx=0;for(let q=0;q<140/dt;q++){const a=performance.now();S.step(dt);const e=performance.now()-a;if(e>mx)mx=e;n++;S.events.length=0;kDlgQ.length=0;if(S.over||Math.hypot(S.ax-gx,S.az-gz)<1&&S.coh>.9)break}
  let longe=0;for(let i=0;i<S.nS;i++)if(S.ss[i]<CampSim.ST.S_PIN&&!S.sown[i]&&Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])>3)longe++;
  return JSON.stringify({passos:n,t:(n*dt).toFixed(0)+' s',msPorPasso:+((performance.now()-t0)/n).toFixed(2),piorPasso:+mx.toFixed(1),ancoraAoDestino:+Math.hypot(S.ax-gx,S.az-gz).toFixed(1),coesao:+S.coh.toFixed(2),longeDaVaga:longe,over:S.over})})()`);
console.log('marcha de 70 m:',r);
// o custo de um caminho comprido e de refazer a grade
console.log('custos:',await ev(`(function(){const S=kS;let a=performance.now();for(let k=0;k<20;k++)S.navPath(S.ax,S.az,S.ax+60,S.az-70);const t1=(performance.now()-a)/20,r=S.navPath(S.ax,S.az,S.ax+60,S.az-70);return JSON.stringify({caminho_ms:+t1.toFixed(2),pontos:r.n,passos:r.it,celulas:S.navDump().NN})})()`));
console.log(errs.length?errs.slice(0,5).join('\n'):'sem erros');await b.close()})();
