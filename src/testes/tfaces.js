// v71: os rostos de quem fala (os mesmos da caixa de fala do jogo), em PNG, para a página das vozes. node rel/tfaces.js
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(1500);
const R={};for(const [k,s] of [['cap',1],['fer',22],['sgt',26],['pru',30],['civ_m',32],['civ_f',33],['sob_m',36],['sob_f',35]]){
  R[k]=await p.evaluate(([s,cap])=>__ev('(function(){try{if(typeof kPrep==="function")kPrep('+s+');const c=document.createElement("canvas");kFaceTo('+s+',c,34,'+(cap?.29:.34)+','+(cap?1.69:1.6)+',undefined,'+(cap?.1:-.2)+');return c.toDataURL("image/png")}catch(e){return "ERR "+e.message}})()'),[s,k==='cap']);
  await p.waitForTimeout(300)}
// os que saíram vazios (figura ainda não pronta) tentam de novo
for(const k in R)if(R[k].length<300||R[k].startsWith('ERR')){await p.waitForTimeout(2000);const s={cap:1,fer:22,sgt:26,pru:30,civ_m:32,civ_f:33,sob_m:36,sob_f:35}[k];R[k]=await p.evaluate(s=>__ev('(function(){const c=document.createElement("canvas");kFaceTo('+s+',c,34,.34,1.6,undefined,-.2);return c.toDataURL("image/png")})()'),s)}
fs.writeFileSync('vozpag/rostos.json',JSON.stringify(R));console.log(Object.entries(R).map(([k,v])=>k+':'+v.length).join(' '),errs.join(' | ')||'sem erros');await b.close()})();
