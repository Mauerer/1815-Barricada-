// v92: as cabeças NO TAMANHO DO JOGO (o atlas das figuras tem 64 px para 2,6 m: a cabeça fica com uns 6 px), ampliadas para
// ver: é nesse tamanho que o deslocamento de profundidade do cabelo-chave pode puxá-lo por cima do chapéu. Uso:
// node rel/tcab_g.js [sets] [saída] [estilo 1|2] [px por 0,4 m (10 = figuras normais, 12 = grandes)]
const {chromium}=require('playwright');const ESTILO=+(process.argv[4]||1),NPX=+(process.argv[5]||10),COR=process.argv[6]||'1,0,1';const SETS=(process.argv[2]||'0,51,2,3,4,5,6,14').split(',').map(Number),OUT=process.argv[3]||'fig/v92/cabg';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const fs=require('fs');fs.mkdirSync(OUT,{recursive:true});const tot={};
for(const set of SETS){
  const js='(function(){const R=[];kPrep('+set+');for(let k=0;k<12;k++){const c=document.createElement("canvas");kFaceTo('+set+',c,'+NPX+',.2,1.7,k*Math.PI/6,.7,['+COR+','+ESTILO+']);R.push(c.toDataURL())}return JSON.stringify(R)})()';
  const r0=await ev(js);if(String(r0).startsWith('EXC')){console.log('set',set,r0);continue}const urls=JSON.parse(r0);
  const q=await b.newPage({viewport:{width:1200,height:240},deviceScaleFactor:1});
  await q.setContent('<body style="margin:0;background:#3a4a3a;font:600 14px sans-serif;color:#e9dcb8"><div style="display:flex;flex-wrap:wrap;width:1200px">'+urls.map(u=>'<img src="'+u+'" style="width:100px;height:100px;image-rendering:pixelated">').join('')+'</div><div style="padding:4px 10px">set '+set+' · tamanho do jogo ('+NPX+' px por 0,4 m), ampliado · cabelo em magenta · 12 lados, do alto como a câmera</div></body>');
  await q.screenshot({path:OUT+'/set'+set+'_e'+ESTILO+'.png'});await q.close();console.log('set',set,'ok')}
console.log(errs.slice(0,4).join(' | ')||'sem erros');await b.close()})();
