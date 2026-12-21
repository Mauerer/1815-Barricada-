// v108: perfil de CPU de 90 quadros da batalha de Hougoumont (onda ONDA), por função (tempo próprio). Uso: ONDA=6 node rel/tprof108.js
const {chromium}=require('playwright');const ONDA=+(process.env.ONDA||6),H=+(process.env.H||15);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR '+e.message));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(500)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(k===47)kBarCede(S,e[1],e[2],e[4])});S.events.length=0;kObraStep(dt,S);kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return 1})()');
await bloco(5);
await ev(`(function(){const S=kS,V=kCap2.V;for(let hi=0;hi<S.H.length;hi++){const h=S.H[hi];if(!h.posts.length||!h.d.length)continue;const L=[];for(let k=0;k<S.nSec;k++)L.push([Math.hypot(S.sax[k]-h.x,S.saz[k]-h.z),k]);L.sort(function(a,b){return a[0]-b[0]});for(const q of L){S.sel=q[1];S.man=-1;if(S.garrison(hi)>0)break}S.sel=-1}
  K_ANEL_IN.forEach(function(e,k){const q=kHg(V,e[0],e[1]+(k?3.4:2.6));S.addWork(q[0],q[1],HG_SUL+Math.PI,0)});return 1})()`);
await bloco(20);for(let o=Math.max(1,ONDA-2);o<=ONDA;o++){await ev(`kCap2.onda=${o-1};kCap2.fase=2;kCap2.t=.1;1`);await bloco(o===ONDA?40:8)}
await ev(`(function(){const q=kHg(kCap2.V,14,24);kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf=${H};return 1})()`);
// aquece (as figuras que faltam assar) e mede
await ev('(function(){for(let q=0;q<40;q++){stepCamp(1/30);kRender()}return 1})()');
const cdp=await ctx.newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:200});await cdp.send('Profiler.start');
const r=await ev('(function(){const N=90;let ts=0,tr=0;for(let q=0;q<N;q++){const a=performance.now();stepCamp(1/30);const b=performance.now();kRender();ts+=b-a;tr+=performance.now()-b}return "infectados "+kS.zAlive+", homens "+kS.alive+": página "+(ts/N).toFixed(1)+" ms por quadro, desenho (software) "+(tr/N).toFixed(1)+" ms"})()');
const {profile}=await cdp.send('Profiler.stop');console.log(r);
const self=new Map(),dt=profile.timeDeltas,byId=new Map(profile.nodes.map(n=>[n.id,n]));let tot=0;
profile.samples.forEach((id,k)=>{const n=byId.get(id),f=n.callFrame,key=(f.functionName||'(anon)')+':'+f.lineNumber;self.set(key,(self.get(key)||0)+dt[k]);tot+=dt[k]});
[...self.entries()].sort((a,b)=>b[1]-a[1]).slice(0,+(process.env.TOP||28)).forEach(e=>console.log((e[1]/1000/90).toFixed(2).padStart(6)+' ms/quadro  '+e[0]));
await b.close()})();
