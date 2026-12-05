// v68: o quanto a imagem pisca com o jogo parado (grão do pós-processamento, quantização, sombras): fotos seguidas, mesma cena
const {chromium}=require('playwright');
(async()=>{const OUT=process.argv[2]||'pisca';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1200);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await ready();
await ev('kStart({s:'+(process.argv[3]||6000)+'});1');await p.waitForTimeout(800);await ready();await ev('kEvs=[];kAvOff=true;1');await p.waitForTimeout(4000);
await ev('kPause=true;1');await p.waitForTimeout(3000);
for(let k=0;k<4;k++){await p.screenshot({path:'fig/'+OUT+'_'+k+'.png'});await p.waitForTimeout(170)}
console.log(errs.join('\n')||'sem erros');await b.close()})();
