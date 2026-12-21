// v108 (navegador): O DESEMPENHO AUTOMÁTICO E OS QUADROS NA TELA. Aqui o desenho é por software (poucos quadros por segundo): com a
// opção ligada, a escala da imagem tem de descer aos degraus até 52%; desligada, volta a 100%. Confere as duas opções novas no menu.
const {chromium}=require('playwright'),fs=require('fs');const OUT=process.env.OUT||'exp108';
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{window.FSQ_HG=1;window.K_AUTO_T=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);
console.log('menu:',await p.evaluate(()=>JSON.stringify([...document.querySelectorAll('#mn-cfg .grp')].map(g=>g.dataset.k+': '+g.querySelector('span').textContent+' ['+[...g.querySelectorAll('button')].map(x=>x.textContent).join('|')+']').slice(-5))));
console.log('de fábrica:',await ev('JSON.stringify({auto:CFG.auto,fps:CFG.fps})'));
await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(400)}
await ev('CFG.fps=1;1');
for(let k=0;k<7;k++){await p.waitForTimeout(3500);console.log('t',((k+1)*3.5).toFixed(1),await ev('JSON.stringify(kAutoDbg())+" tela "+kPixW+"x"+kPixH+" | "+(document.getElementById("kfps")?document.getElementById("kfps").textContent:"sem mostrador")'))}
await ev('phaseEl.hidden=true;1');await p.screenshot({path:OUT+'/auto_52.jpg',type:'jpeg',quality:90});
await ev('CFG.auto=0;1');await p.waitForTimeout(2500);console.log('desligado:',await ev('JSON.stringify(kAutoDbg())+" tela "+kPixW+"x"+kPixH'));
await ev('CFG.fps=0;1');await p.waitForTimeout(1500);console.log('mostrador escondido:',await ev('document.getElementById("kfps").hidden'));
// o clique no menu grava a opção
await p.evaluate(()=>{const b=document.querySelector('#mn-cfg .grp[data-k="auto"] button[data-v="1"]');b.click()});console.log('depois do clique em Automático:',await ev('CFG.auto')+' guardado '+await p.evaluate(()=>JSON.parse(localStorage.getItem('barricada-cfg2')).auto));
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
