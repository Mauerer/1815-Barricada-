// v89 (navegador, Hougoumont sozinho): a fazenda maior. Tamanho da janela, a grade nas passagens, os caminhos por dentro e por fora
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' '))});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
const t0=Date.now();
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await p.waitForTimeout(1500);
console.log('pronto em',((Date.now()-t0)/1000).toFixed(0),'s');
const cam=(u,v,h)=>ev('(function(){const q=kHgM(kCap2.V,'+u+','+v+');kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+h+';return 1})()');
console.log('janela:',await ev('JSON.stringify({half:kMap.half,HALF:kS.HALF,text:kMap.text,obst:kS.obst.length,casas:kMap.casas.length,chunks:kMap.chunks.length,fog:kFog.N,E:K_HG_E,nS:kS.nS,centro:[Math.round(kOx),Math.round(kOz)]})'));
console.log('grade:',await ev(`(function(){const S=kS,V=kCap2.V,H=function(u,v){return kHgM(V,u,v)},em=function(u,v){const q=H(u,v);return S.navEm(q[0],q[1])},cam=function(a,b){const A=H(a[0],a[1]),B=H(b[0],b[1]),r=S.navPath(A[0],A[1],B[0],B[1]);return (r.custo<1e8?r.custo.toFixed(0)+' m':'SEM CAMINHO')+' (reta '+Math.hypot(a[0]-b[0],a[1]-b[1]).toFixed(0)+')'};
  return JSON.stringify({navOn:S.navOn,portaoNorte:em(4.6,69.6),brechaSebe:em(kHgU(60),68),portaoJardim:em(28.6,45),muroSul:em(120,-1),muroLeste:em(K_HG_E,30),sebeNorte:em(150,68),
   patio_fora_norte:cam([10.5,50],[4.6,82]),patio_jardim:cam([10.5,50],[140,30]),jardim_fora_sul:cam([140,10],[140,-20]),jardim_fora_leste:cam([200,30],[K_HG_E+12,30]),jardim_fora_norte:cam([150,60],[150,75]),fora_sul_patio:cam([120,-20],[10.5,50])})})()`));
// os postos: ninguém dentro de parede; o 95º junto do muro do sul
console.log('postos:',await ev(`(function(){const S=kS,ST=CampSim.ST,V=kCap2.V;let presos=0,fora=0,n=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DOWN||S.sdrv[i]||S.shs[i]>=0)continue;n++;if(S.navEm(S.sx[i],S.sz[i])>=2)presos++;const dx=S.sx[i]-V[0],dz=S.sz[i]-V[1];if(kHgFora(dx*HG_C-dz*HG_S,-dx*HG_S-dz*HG_C))fora++}return JSON.stringify({de_pe:n,em_parede:presos,fora_dos_muros:fora,canhoes:S.guns.length,obras:S.works.length})})()`));
await ev('(function(){kFog.exp.fill(1);return 1})()');
await cam(118,34,55);await p.waitForTimeout(3000);await p.screenshot({path:'fig/v89_a1_geral.png'});
await cam(60,34,36);await p.waitForTimeout(2500);await p.screenshot({path:'fig/v89_a2_oeste.png'});
await cam(160,34,36);await p.waitForTimeout(2500);await p.screenshot({path:'fig/v89_a3_leste.png'});
await cam(120,60,14);await p.waitForTimeout(2500);await p.screenshot({path:'fig/v89_a4_brecha.png'});
await cam(110,4,12);await p.waitForTimeout(2500);await p.screenshot({path:'fig/v89_a5_murosul.png'});
console.log('desenho:',await ev('JSON.stringify({tri:renderer.info.render.triangles,calls:renderer.info.render.calls,fps:kFps,genMs:Math.round(kGenMs)})'));
console.log(errs.length?errs.slice(0,5).join('\n'):'sem erros');await b.close()})();
