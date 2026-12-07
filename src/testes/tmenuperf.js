// v75: o custo do menu: triângulos e malhas por grupo, e o tempo do stepMenu (CPU) e do desenho
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
const t0=Date.now();await p.goto('file://'+process.cwd()+'/real.html#menu');await p.waitForFunction(()=>window.__ev&&__ev('mnReady'),null,{timeout:300000});console.log('pronto em',Date.now()-t0,'ms');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>__ev(`(function(){const G={};let tot=0,ms=0;mnScene.children.forEach(function(o){let t=0,m=0;o.traverse(function(q){if(q.isMesh||q.isPoints||q.isLineSegments){m++;const g=q.geometry;if(g&&g.attributes.position)t+=(g.index?g.index.count:g.attributes.position.count)/3}});const k=o.type+(o.children.length?'+':'');G[k]=G[k]||{n:0,tri:0,malhas:0};G[k].n++;G[k].tri+=Math.round(t);G[k].malhas+=m;tot+=t;ms+=m});
  const T=[];for(let k=0;k<60;k++){const a=performance.now();stepMenu(1/60);T.push(performance.now()-a)}T.sort(function(a,b){return a-b});
  const R=[];for(let k=0;k<10;k++){const a=performance.now();renderer.render(mnScene,camMn);renderer.getContext().finish();R.push(performance.now()-a)}R.sort(function(a,b){return a-b});
  renderer.info.autoReset=false;renderer.info.reset();renderer.render(mnScene,camMn);const ci=renderer.info.render.calls,ti=renderer.info.render.triangles;renderer.info.autoReset=true;
  return JSON.stringify({grupos:G,triangulos:Math.round(tot),malhas:ms,stepMenu_ms_mediana:+T[30].toFixed(2),stepMenu_ms_p90:+T[54].toFixed(2),desenho_ms_mediana:+R[5].toFixed(1),chamadas:ci,tri_desenhados:ti,tela:renderer.domElement.width+'x'+renderer.domElement.height})})()`)));
console.log(errs.join('\n')||'sem erros');await b.close()})();
