// v89: a fazenda refeita pela gravura: os caminhos por dentro (a arcada, a porta do jardim, a portinha do jardim pequeno) e as vistas
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await p.waitForTimeout(1500);
console.log('caminhos:',await ev(`(function(){const S=kS,V=kCap2.V,H=function(u,v){return kHgM(V,u,v)},cam=function(a,b){const A=H(a[0],a[1]),B=H(b[0],b[1]),r=S.navPath(A[0],A[1],B[0],B[1]);return (r.custo<1e8?r.custo.toFixed(0)+' m':'SEM CAMINHO')+' (reta '+Math.hypot(a[0]-b[0],a[1]-b[1]).toFixed(0)+')'},z=function(a,b){const A=H(a[0],a[1]),B=H(b[0],b[1]);return S.navLos(A[0],A[1],B[0],B[1],0)?'livre':'tapado'};
  return JSON.stringify({patio_norte_ao_sul_pela_arcada:cam([10.5,50],[8,12]),patio_sul_ao_terraco:cam([20,14],[34,20]),terraco_ao_jardim_pequeno:cam([32,5],[20,-6]),patio_norte_ao_jardim:cam([18,45],[34,45]),fora_sul_ao_jardim_pequeno:cam([20,-20],[20,-6]),fora_oeste_ao_patio:cam([-25,32],[-8,33]),
   infectado_ve:{portao_sul:z([5.1,-4],[5.1,10]),porta_oeste:z([-20,32.6],[-12,32.6]),muro_jardim_pequeno:z([20,-16],[20,-6]),arcada:z([-4.2,36],[-4.2,22]),porta_jardim:z([24,20.25],[33,20.25]),portinha:z([30.9,3],[30.9,-5])}})})()`));
await ev('(function(){kFogStep=function(dt,S){const F=kFog;F.tgt.fill(1);F.vis.fill(1);F.exp.fill(255);for(let q=0;q<F.N*F.N;q++){F.D[q*4]=255;F.D[q*4+1]=255}F.tex.needsUpdate=true;kChunks.forEach(function(c){c.visible=true})};kVisStep=function(){};kVisL.value=22;return 1})()');
await p.addStyleTag({content:'#bar-campanha,#kfs,#kmini,#kprep,#phase,#kcard,#ktop,#kobj,.kfs,#kbad,#khud,#kdica,#ktoast,.toast{display:none!important}'});
const az0=+await ev('kAz');
const cam=(u,v,h,da)=>ev('(function(){const q=kHgM(kCap2.V,'+u+','+v+');kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+h+';kAz=kAzT='+(az0+da)+';return kAz})()');
await cam(16,26,25,Math.PI/2);await p.waitForTimeout(3000);await p.screenshot({path:'fig/v89_h1.png'});
await cam(64,26,40,Math.PI/2);await p.waitForTimeout(3000);await p.screenshot({path:'fig/v89_h2.png'});
await cam(12,22,13,Math.PI/2);await p.waitForTimeout(3000);await p.screenshot({path:'fig/v89_h3.png'});
console.log(errs.length?errs.slice(0,5).join('\n'):'sem erros');await b.close()})();
