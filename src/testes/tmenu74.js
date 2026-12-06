// v74: o menu novo ("Depois de Quatre-Bras"): fotografias deitado em alguns momentos (o relâmpago incluído), quantas chamadas
// de desenho e triângulos a cena tem, e os erros
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const W=+(process.env.W||915),H=+(process.env.H||412);const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:+(process.env.DPR||2)});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text())});
const t0=Date.now();await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'#menu');await p.waitForFunction(()=>window.__ev&&__ev('mnReady'),null,{timeout:300000});
console.log('pronto em',Date.now()-t0,'ms');await p.waitForTimeout(2500);
const info=await p.evaluate(()=>__ev('(function(){const i=renderer.info;let n=0,m=0;mnScene.traverse(function(o){n++;if(o.isMesh)m++});return {calls:i.render.calls,tri:i.render.triangles,obj:n,meshes:m,geos:i.memory.geometries,tex:i.memory.textures}})()'));console.log(JSON.stringify(info));
const nm=process.env.N||'menu74';await p.screenshot({path:'fig/'+nm+'_a.png'});
for(const [tt,k] of (process.env.TS||'30:b,6.05:c').split(',').map(x=>x.split(':'))){await p.evaluate(t=>__ev('mnT='+t+'-0.016;mnFl.t=999;mnFl.s=9;1'),tt);if(k==='c')await p.evaluate(()=>__ev('mnFl.t=0.001;1'));await p.waitForTimeout(k==='c'?90:900);await p.screenshot({path:'fig/'+nm+'_'+k+'.png'})}
// tempo de quadro (no swiftshader é lento; serve só para comparar)
const ft=await p.evaluate(()=>new Promise(r=>{let n=0,t0=performance.now();const f=()=>{n++;if(n<30)requestAnimationFrame(f);else r((performance.now()-t0)/30)};requestAnimationFrame(f)}));console.log('quadro ~',ft.toFixed(1),'ms');
console.log(errs.slice(0,8).join('\n')||'sem erros');await b.close()})();
