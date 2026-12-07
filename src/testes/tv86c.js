// v86 (navegador, Hougoumont): os infectados a forçar o muro e a barricada (arranham e batem), o pulo por cima do monte
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' '))});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await p.waitForTimeout(1500);
const bloco=T=>ev('(function(){const S=kS,dt=.05,E={};for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){E[e[0]]=(E[e[0]]||0)+1;if(e[0]===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}});S.events.length=0;kObraStep(dt,S);kTabStep(dt,S);kDlgQ.length=0;if(S.over)break}return JSON.stringify(E)})()');
// sem tiros (para eles chegarem ao muro) e a horda já
await ev('(function(){kS.fire=false;kCap2.t=0;for(let i=0;i<kS.nS;i++)kS.shp[i]=99;return 1})()');
let achou='';for(let k=0;k<14&&!achou;k++){await bloco(20);achou=await ev('(function(){const S=kS,ST=CampSim.ST;let b=-1,bn=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING||!S.zpr[i])continue;let n=0;for(let j=0;j<S.nZ;j++)if(S.zs[j]<ST.Z_DYING&&S.zpr[j]&&Math.hypot(S.zx[j]-S.zx[i],S.zz[j]-S.zz[i])<5)n++;if(n>bn){bn=n;b=i}}if(bn<5)return "";kPan=null;kTx=S.zx[b];kTz=S.zz[b];kHalfT=kHalf=7;return "t "+(S.time|0)+" s, "+bn+" a forçar juntos"})()')}
console.log('a forçar:',achou||'ninguém em 280 s');
await ev('(function(){kS.fire=false;return 1})()');await p.waitForTimeout(3500);await p.screenshot({path:'fig/v86_c1_forcar.png'});await p.waitForTimeout(1200);await p.screenshot({path:'fig/v86_c2_forcar.png'});
// o pulo: espera um evento 51 com a página a correr e fotografa a meio do salto
const pulo=await p.evaluate(()=>new Promise(res=>{const t0=performance.now();(function f(){const m=__ev('kZPulo'),S=__ev('kS');if(m.size){const [i,v]=m.entries().next().value;__ev('(function(){kPan=null;kTx='+v[4]+';kTz='+v[5]+';return 1})()');setTimeout(()=>res('infectado '+i+' aos '+(S.time|0)+' s'),260);return}if(performance.now()-t0>90000){res('');return}setTimeout(f,60)})()}));
console.log('pulo:',pulo||'nenhum em 90 s reais');if(pulo)await p.screenshot({path:'fig/v86_c3_pulo.png'});
console.log(errs.length?errs.slice(0,5).join('\n'):'sem erros');await b.close()})();
