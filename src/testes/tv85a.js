// v85: as caixas do HUD em tela cheia (915x412), para redesenhar
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{window.FSQ_HG=1});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await p.waitForTimeout(800);
console.log(await p.evaluate(()=>{const R=[];['khud','kprep','kfs','k-pz','k-esc','k-menu','k-full','kmini','kros','kpel','kform','kfil','kvel','kord','ksel','kesp','ktempo','kcard','kgrp','bar-campanha'].forEach(id=>{const e=document.getElementById(id);if(!e){R.push(id+': —');return}const r=e.getBoundingClientRect(),cs=getComputedStyle(e);R.push(id+': '+(e.hidden||cs.display==='none'?'oculto':Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)+'x'+Math.round(r.height))+' pos:'+cs.position+' n:'+e.children.length)});
  R.push('px='+getComputedStyle(document.documentElement).getPropertyValue('--px')+' ps='+getComputedStyle(document.documentElement).getPropertyValue('--ps')+' body='+document.body.className);
  R.push('kfull label='+document.getElementById('k-full').textContent+' menu hidden='+document.getElementById('k-menu').hidden);return R.join('\n')}));
console.log(errs.slice(0,4).join('\n')||'sem erros');await b.close()})();
