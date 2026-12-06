// v72: as bandoleiras dos franceses e dos prussianos na oficina de modelos, de perto: frente, três quartos, lado e costas.
// node rel/talcas.js [variante...]
const {chromium}=require('playwright');
(async()=>{const V=process.argv.slice(2).length?process.argv.slice(2):['frances','lutzow','prussiano'];
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:900,height:900},deviceScaleFactor:+(process.env.DSF||1)});
await ctx.addInitScript(()=>{try{localStorage.setItem('barricada-cfg2',JSON.stringify({lang:0,res:1080,pix:0}))}catch(e){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#modelos');await p.waitForTimeout(4000);
for(const v of V){await p.click('#mzv button[data-z="'+v+'"]').catch(e=>console.log('sem botão',v));await p.waitForTimeout(2500);
  for(const [nm,az] of [['frente',0],['tq',.7],['lado',1.57],['costas',3.14],['tqc',2.4]]){await ev('mSpin=false;mProfile=false;mAz='+az+';mZoom='+(process.env.ZOOM||.5)+';if(mSold)mSold.fig.visible=false;1');await p.waitForTimeout(900);
    // o retângulo do infectado na tela (para recortar só ele)
    const r=JSON.parse(await ev('JSON.stringify((function(){mZomb.fig.updateMatrixWorld(true);const B=new THREE.Box3().setFromObject(mZomb.fig),cv=renderer.domElement.getBoundingClientRect(),P=[];for(const x of [B.min.x,B.max.x])for(const y of [B.min.y,B.max.y])for(const z of [B.min.z,B.max.z]){const v=new THREE.Vector3(x,y,z).project(camM);P.push([cv.left+(v.x*.5+.5)*cv.width,cv.top+(.5-v.y*.5)*cv.height])}return [Math.min(...P.map(q=>q[0])),Math.min(...P.map(q=>q[1])),Math.max(...P.map(q=>q[0])),Math.max(...P.map(q=>q[1]))]})())'));
    const h=r[3]-r[1],cx=(r[0]+r[2])/2,top=r[1];await p.screenshot({path:'fig/alca_'+v+'_'+nm+'.png',clip:{x:Math.max(0,cx-h*.33),y:Math.max(0,top-4),width:h*.66,height:h*(process.env.HT?+process.env.HT:.62)}})}}
console.log(errs.join(' | ')||'sem erros');await b.close()})();
