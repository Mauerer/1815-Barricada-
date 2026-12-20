// v105.1 (navegador, Hougoumont sozinho): O RECHEIO DOS PRÉDIOS, DE PERTO (ocupados: sem telhado e com as paredes cortadas). Baseado no
// tcasas105. Uso: OUT=exp1051/dentro node rel/tdentro1051.js
// v105 (navegador, Hougoumont sozinho): OS PRÉDIOS QUE VIRARAM CASAS. Fotos de cada um vazio (telhado, portas fechadas) e ocupado
// (sem telhado, os homens nas seteiras); e quantos postos cada um tem. Uso: OUT=exp105/casas node rel/tcasas105.js
const {chromium}=require('playwright'),fs=require('fs');const OUT=process.env.OUT||'exp1051/dentro';
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(600)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');
await ev('kFortDica=2;1');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kCap2)kCap2Step(dt,S);S.events.length=0;kObraStep(dt,S);kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return 1})()');
const cam=(u,v,h)=>ev(`(function(){const q=kHg(kCap2.V,${u},${v});kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf=${h};return 1})()`);
// os prédios (u de desenho, v; meia largura da câmera)
const P=[['escritorio',23.7,3.2,6.5],['estrebarias',-13.7,17.3,10.5],['estrebarias_a',-13.7,12.5,8],['estrebarias_b',-13.7,22.5,8],['celeiro_grande',-11.1,52.6,15],['celeiro_ponta_a',-11.1,44,8.5],['celeiro_ponta_b',-11.1,61,8.5],['estabulo_grande',19.9,66.2,9],['estabulo_vacas',25.8,55.6,8],['pomar',125,40,11],['bosque',60,-40,13]];
console.log('casas:',await ev('kS.H.length'),JSON.stringify(await evj('kS.H.map(function(h){return [h.nome,h.posts.length,h.d.length,h.jw.length]})')));
await bloco(2);
// ocupar: o pelotão mais perto de cada prédio (menos o 95º)
console.log('mandados:',JSON.stringify(await evj(`(function(){const S=kS,R=[],HS=(process_env_H||'3,4,5,6,7,8').split(',').map(Number);for(const hi of HS){const h=S.H[hi];const L=[];for(let k=0;k<S.nSec;k++){if(k===S.rifSec)continue;L.push([Math.hypot(S.sax[k]-h.x,S.saz[k]-h.z),k])}L.sort(function(a,b){return a[0]-b[0]});let n=0,bk=-1;for(const q of L){const o=S.sel,om=S.man;S.sel=q[1];S.man=-1;n=S.garrison(hi);S.sel=o;S.man=om;if(n>0){bk=q[1];break}}R.push([h.nome,bk,n])}return R})()`.replace('process_env_H',JSON.stringify(process.env.H||'')))));
await bloco(30);
for(const q of P){await cam(q[1],q[2],q[3]);await p.waitForTimeout(2400);await ev('phaseEl.hidden=true;kToastT=0;kMaoDS=null;kMaoDT=0;1');await p.waitForTimeout(400);await p.screenshot({path:OUT+'/'+q[0]+'.jpg',type:'jpeg',quality:90})}
console.log('nos postos:',JSON.stringify(await evj(`(function(){const S=kS,R={};for(let i=0;i<S.nS;i++){if(S.shs[i]<3||!S.sgar[i])continue;const h=S.H[S.shs[i]],q=h.posts[S.spost[i]];R[h.nome]=R[h.nome]||[0,0];R[h.nome][1]++;if(q&&Math.hypot(S.sx[i]-q.x,S.sz[i]-q.z)<.5)R[h.nome][0]++}return R})()`)));
console.log(errs.slice(0,5).join('\n')||'sem erros de página');await b.close()})();
