// v83: Hougoumont — a ordem ao grupo escolhido, as estacas (custo e obra) e o monte de infectados contra o muro do jardim
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});
const cam=(u,v,h)=>ev('(function(){const q=kHg(kCap2.V,'+u+','+v+');kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+h+';return 1})()');
const bloco=T=>ev('(function(){const S=kS,dt=.05;window.__c=window.__c||{};for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2&&!window.__semcap)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];window.__c[k]=(window.__c[k]||0)+1;if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(k===47)kBarCede(S,e[1],e[2],e[4])});S.events.length=0;kObraStep(dt,S);kDlgQ.length=0}if(kDlgC)kDlgNext(true);return Math.round(S.time)})()');
// 1) grupo: seis homens do pelotão 0 escolhidos à mão e mandados para (20,58)
console.log('grupo:',await ev(`(function(){const S=kS,q=kHg(kCap2.V,20,58);kGrpLimpa();let n=0;for(let i=0;i<S.nS&&n<6;i++)if(S.sec[i]===0&&S.kind[i]===0&&S.ss[i]<CampSim.ST.S_DOWN){kGrp.push(i);kGrpS[i]=1;n++}kGrpOrdem(S,q[0],q[1],0);kGrpUi();return JSON.stringify({n:kGrp.length,alvo:[Math.round(q[0]),Math.round(q[1])]})})()`));
await bloco(14);console.log(' chegaram:',await ev(`(function(){const S=kS,q=kHg(kCap2.V,20,58);return JSON.stringify(kGrp.map(function(i){return Math.round(Math.hypot(S.sx[i]-q[0],S.sz[i]-q[1])*10)/10}))})()`));
await cam(20,58,9);await p.waitForTimeout(3500);await p.screenshot({path:'fig/v83_e1_grupo.png'});
console.log(' volta:',await ev('(function(){kGrpFila();return kGrp.length+" no grupo"})()'));
// 2) estacas no portão norte: duas (4 suprimentos)
console.log('estacas:',await ev(`(function(){const S=kS,P=function(u,v){return kHg(kCap2.V,u,v)},f0=S.food;kEl('kprep-e').click();const a=kFort;[[3.4,69.6],[6.1,69.6]].forEach(function(q){const w=P(q[0],q[1]);kObraPede(S,w[0],w[1],undefined,kObraTipo('estacas'))});kEl('kprep-e').click();return JSON.stringify({armado:a,f0:f0,f1:S.food,fila:kObras.map(function(o){return o.t})})})()`));
await bloco(50);console.log(' obras:',await ev('JSON.stringify(kS.works.map(function(w){return [w[3],Math.round(w[4])]}))'),'supr',await ev('kS.food'));
await cam(4.75,68,8);await p.waitForTimeout(3500);await p.screenshot({path:'fig/v83_e2_estacas.png'});
// 3) o monte: 16 infectados ao sul do muro do jardim, diante do 95º (sem as ondas)
console.log('monte:',await ev(`(function(){const S=kS,ST=CampSim.ST;window.__semcap=1;S.fire=false;for(let k=0;k<16;k++){const q=kHg(kCap2.V,60+(Math.random()-.5)*5,-9-Math.random()*5);S.addZombie(q[0],q[1],0,ST.Z_IDLE,0,0)}return S.zAlive})()`));
let foto=false;for(let k=0;k<8;k++){await bloco(4);const r=JSON.parse(await ev(`(function(){const S=kS,ST=CampSim.ST;let alto=0,mx=0,v=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;v++;if(S.zpl[i]>0){alto++;mx=Math.max(mx,S.zpl[i])}}return JSON.stringify({vivos:v,noMonte:alto,altura:Math.round(mx*100)/100,escalou:window.__c[51]||0})})()`));console.log('  ',JSON.stringify(r));
  if(!foto&&r.noMonte>=4){foto=true;await cam(60,-1,6.5);await p.waitForTimeout(4000);await p.screenshot({path:'fig/v83_e3_monte.png'})}}
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
