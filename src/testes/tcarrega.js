// v73: a tela de carregamento enxuta (o capítulo e a barra) e em silêncio: nenhum ambiente toca enquanto ela está de pé; quando
// ela some, os ambientes entram. node rel/tload.js [en]
const {chromium}=require('playwright');
(async()=>{const EN=process.argv.includes('en');const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});
if(EN)await ctx.addInitScript(()=>{try{localStorage.setItem('barricada-cfg2',JSON.stringify({lang:1}))}catch(e){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>{try{return __ev('typeof SND')==='object'}catch(e){return false}},null,{timeout:60000});await p.evaluate(()=>__ev("window.__amb=[];(function(){const f=SND.amb;SND.amb=function(w){const on=Object.keys(w||{}).filter(function(k){return w[k]>0.001});const el=document.getElementById('kload');__amb.push([el&&!el.hidden&&!el.classList.contains('sai')?1:0,on.length]);return f.apply(this,arguments)}})();1"));await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
let shot=false;for(let k=0;k<240;k++){await p.waitForTimeout(500);const st=await p.evaluate(()=>{const e=document.getElementById('kload');return e?[!e.hidden,e.innerText.replace(/\s+/g,' ').trim(),e.classList.contains('sai')]:[false,'',false]});
  if(st[0]&&!shot&&/\S/.test(st[1])&&k>3){await p.screenshot({path:'fig/load'+(EN?'_en':'')+'.png'});console.log('texto na tela:',JSON.stringify(st[1]));shot=true}
  if(shot&&!st[0])break}
await p.waitForTimeout(2500);
const A=await p.evaluate(()=>window.__amb);const durante=A.filter(a=>a[0]).map(a=>a[1]),depois=A.filter(a=>!a[0]).map(a=>a[1]);
console.log('ambientes ligados enquanto carrega (máx.):',durante.length?Math.max(...durante):'-','em',durante.length,'quadros · depois:',depois.length?Math.max(...depois):'-');
console.log(errs.join('\n')||'sem erros');await b.close()})();
