// v109 (navegador, Hougoumont sozinho): fotos das árvores (copas de galhos com folhas). Uso: OUT=exp109/arv [VISTAS=pomar,bosque] node rel/tfoto109.js
const {chromium}=require('playwright'),fs=require('fs');const OUT=process.env.OUT||'exp109/arv';
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
p.on('console',m=>{if(m.type()==='error'&&errs.length<8)errs.push('CON '+m.text().slice(0,300))});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(600)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kFortDica=2;1');
const cam=(u,v,h)=>ev(`(function(){const q=kHg(kCap2.V,${u},${v});kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf=${h};return 1})()`);
const foto=async n=>{await p.waitForTimeout(2600);await ev('phaseEl.hidden=true;kToastT=0;kMaoDS=null;kMaoDT=0;if(kFog){kFogStep=function(){};for(let q=0;q<kFog.N*kFog.N;q++){kFog.D[q*4]=255;kFog.D[q*4+1]=255}kFog.tex.needsUpdate=true;kChunks.forEach(function(c){c.userData.on=true})}1');await p.waitForTimeout(700);await p.screenshot({path:OUT+'/'+n+'.jpg',type:'jpeg',quality:90})};
console.log('malhas:',await ev('(function(){let f=0,tf=0,t=0;kChunks.forEach(function(c){const n=c.geometry.attributes.position.count/3;if(c.userData.fol){f++;tf+=n}else t+=n});return "pedaços com copas "+f+", triângulos de cartão "+tf+", triângulos sólidos "+t})()'));
const V={pomar:[150,40,13],pomar_perto:[150,40,7],bosque:[20,-28,14],bosque_perto:[20,-28,8],jardim:[78,30,16],olmos:[5,92,12],geral:[40,30,40],longe:[60,20,55]};
for(const n of (process.env.VISTAS||Object.keys(V).join(',')).split(',')){const q=V[n];await cam(q[0],q[1],q[2]);await foto(n)}
console.log(errs.slice(0,8).join('\n')||'sem erros de página');await b.close()})();
