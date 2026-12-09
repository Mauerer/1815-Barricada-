// v92: as cabeças de perto (o cabelo em magenta, para ver se passa por cima ou através do chapéu), cada tipo de homem em cinco
// ângulos, do alto como a câmera do jogo (elevação .7) e de frente (.1). Uso: node rel/tcabeca.js [sets separados por vírgula] [saída]
const {chromium}=require('playwright');const ESTILO=+(process.argv[4]||1);const SETS=(process.argv[2]||'0,51,1,2,3,4,5,6,7').split(',').map(Number),OUT=process.argv[3]||'fig/v92/cabecas';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const fs=require('fs');fs.mkdirSync(OUT,{recursive:true});
for(const set of SETS){
  const js='(function(){const R=[];kPrep('+set+');for(const el of [.7,.1])for(const rr of [0,.8,1.57,2.4,3.14]){const c=document.createElement("canvas");kFaceTo('+set+',c,220,.2,1.7,rr,el,[1,0,1,'+ESTILO+']);R.push(c.toDataURL())}return JSON.stringify(R)})()';
  const r0=await ev(js);if(String(r0).startsWith('EXC')){console.log('set',set,r0);continue}const urls=JSON.parse(r0);
  const q=await b.newPage({viewport:{width:1100,height:470},deviceScaleFactor:1});
  await q.setContent('<body style="margin:0;background:#3a4a3a;font:600 16px sans-serif;color:#e9dcb8"><div style="display:flex;flex-wrap:wrap;width:1100px">'+urls.map(u=>'<img src="'+u+'" style="width:220px;height:220px;image-rendering:pixelated">').join('')+'</div><div style="padding:4px 10px">set '+set+' · em cima: do alto (como no jogo); embaixo: de frente · cabelo em magenta</div></body>');
  await q.screenshot({path:OUT+'/set'+set+'_e'+ESTILO+'.png'});await q.close();console.log('set',set,'ok')}
console.log(errs.slice(0,4).join(' | ')||'sem erros');await b.close()})();
