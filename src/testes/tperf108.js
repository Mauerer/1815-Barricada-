// v108 (navegador): O PESO POR QUADRO. Em Hougoumont (FSQ_HG) ou na campanha (CAMP=1): triângulos e chamadas de desenho por quadro
// com a câmera perto (15 m), média (30 m) e longe (55 m); milissegundos de simulação por passo e de página por quadro (JavaScript;
// o tempo de desenho daqui é de um desenhador por software e não diz nada do celular). Uso: ONDA=5 node rel/tperf108.js
const {chromium}=require('playwright');const HG=!process.env.CAMP,ONDA=+(process.env.ONDA||5);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
if(HG)await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);
await p.waitForFunction(HG?()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'):()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kS'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(500)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(k===47)kBarCede(S,e[1],e[2],e[4])});S.events.length=0;kObraStep(dt,S);kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return 1})()');
await bloco(5);await ev('CFG.auto=0;1');
if(HG){await ev(`(function(){const S=kS,V=kCap2.V;for(let hi=0;hi<S.H.length;hi++){const h=S.H[hi];if(!h.posts.length||!h.d.length)continue;const L=[];for(let k=0;k<S.nSec;k++)L.push([Math.hypot(S.sax[k]-h.x,S.saz[k]-h.z),k]);L.sort(function(a,b){return a[0]-b[0]});for(const q of L){S.sel=q[1];S.man=-1;if(S.garrison(hi)>0)break}S.sel=-1}
  K_ANEL_IN.forEach(function(e,k){const q=kHg(V,e[0],e[1]+(k?3.4:2.6));S.addWork(q[0],q[1],HG_SUL+Math.PI,0)});return 1})()`);
  await bloco(20);await ev(`kCap2.onda=${ONDA-1};kCap2.fase=2;kCap2.t=.1;1`);await bloco(45)}
console.log(await ev(`(function(){const S=kS;let t=0;kMap.chunks.forEach(function(c){t+=c.P.length/9});return 'infectados '+S.zAlive+', homens '+S.alive+', pedaços do cenário '+kMap.chunks.length+', triângulos do cenário '+Math.round(t)})()`));
const med=await ev(`(function(){const S=kS,N=100;const t0=performance.now();for(let q=0;q<N;q++){S.step(.05);S.events.length=0}return 'simulação: '+((performance.now()-t0)/N).toFixed(2)+' ms por passo'})()`);console.log(med);
for(const h of [15,30,55]){
  await ev(`(function(){const q=${HG?'kHg(kCap2.V,14,24)':'[kS.ax,kS.az]'};kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf=${h};return 1})()`);await p.waitForTimeout(1500);
  console.log('câmera a '+h+' m:',await ev(`(function(){const I=renderer.info;I.autoReset=false;let tj=0,tr=0,tri=0,cal=0;const N=30;for(let q=0;q<30;q++){stepCamp(1/30);kRender()}for(let q=0;q<N;q++){I.reset();const a=performance.now();stepCamp(1/30);const b=performance.now();kRender();const c=performance.now();tj+=b-a;tr+=c-b;tri+=I.render.triangles;cal+=I.render.calls}I.autoReset=true;
    let vis=0;kChunks.forEach(function(c){if(c.visible)vis++});return Math.round(tri/N)+' triângulos, '+Math.round(cal/N)+' chamadas, pedaços ligados '+vis+'/'+kChunks.length+', página '+(tj/N).toFixed(1)+' ms, desenho (software) '+(tr/N).toFixed(0)+' ms, tela '+kPixW+'x'+kPixH})()`))}
console.log(errs.slice(0,4).join('\n')||'sem erros');await b.close()})();
