// v92: o cabelo-chave no tamanho do jogo, como está (deslocamento de profundidade no verde) e com ordem de desenho (o azul
// primeiro sem gravar profundidade, o verde por cima, nenhum deslocamento). Ciano = o azul que num homem de cabelo curto vira pele.
const {chromium}=require('playwright');const SETS=(process.argv[2]||'0,5').split(',').map(Number),OUT=process.argv[3]||'fig/v92/cabg3',NPX=+(process.argv[4]||10);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const fs=require('fs');fs.mkdirSync(OUT,{recursive:true});const cy=process.argv[5]||'0,1,1';await ev('(K_PELE[0]='+cy.split(',')[0]+',K_PELE[1]='+cy.split(',')[1]+',K_PELE[2]='+cy.split(',')[2]+',1)');
for(const modo of ['atual','ordem']){
 if(modo==='ordem')await ev('(K_HK1.polygonOffset=false,K_HK1.needsUpdate=true,K_HK2.depthWrite=false,K_HK2.needsUpdate=true,kUnits.forEach(function(U){if(U&&U.u.hair2){U.u.hair2.renderOrder=1;U.u.hair.m.renderOrder=2}}),1)');
 for(const est of [1,2])for(const set of SETS){
  const js='(function(){const R=[];kPrep('+set+');kUnit('+set+',false);'+(modo==='ordem'?'kUnits.forEach(function(U){if(U&&U.u.hair2){U.u.hair2.renderOrder=1;U.u.hair.m.renderOrder=2}});':'')+'for(let k=0;k<12;k++){const c=document.createElement("canvas");kFaceTo('+set+',c,'+NPX+',.2,1.7,k*Math.PI/6,.7,[1,0,1,'+est+']);R.push(c.toDataURL())}return JSON.stringify(R)})()';
  const r0=await ev(js);if(String(r0).startsWith('EXC')){console.log('set',set,r0);continue}const urls=JSON.parse(r0);
  const q=await b.newPage({viewport:{width:1200,height:100},deviceScaleFactor:1});
  await q.setContent('<body style="margin:0;background:#3a4a3a"><div style="display:flex;width:1200px">'+urls.map(u=>'<img src="'+u+'" style="width:100px;height:100px;image-rendering:pixelated">').join('')+'</div></body>');
  await q.screenshot({path:OUT+'/set'+set+'_e'+est+'_'+modo+'.png'});await q.close()}}
console.log(errs.slice(0,4).join(' | ')||'sem erros');await b.close()})();
