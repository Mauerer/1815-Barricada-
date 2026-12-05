// v67: a tocaia no navegador: a companhia marcha até ela; fotos quando se mostram (de pé, apontando), depois da primeira salva e no fim
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const p=await (await b.newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await ev('kStart({s:'+(+(process.argv[2]||4300))+'});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(1200);await ev('kIntroDone=true;kDlgQ.length=0;kDlgC=null;kDlgEnd&&kDlgEnd(true);1');
await ev('kEvs=[{s:kProg-1,t:"milicia",on:false}];kDirT=0;1');for(let k=0;k<10&&!(+(await ev('kEvs[0].on?1:0')));k++)await p.waitForTimeout(500);
console.log('tocaia',await ev('JSON.stringify(kEvs.map(e=>[e.t,e.on,e.g,e.n,e.sebe,e.mx!==undefined?Math.round(Math.hypot(e.mx-kS.ax,e.mz-kS.az)):null]))'));
const st=()=>ev('(function(){const c={};for(let p=0;p<kS.nP;p++){if(kS.pk[p]!==2)continue;const k=kS.ps[p];c[k]=(c[k]||0)+1}return JSON.stringify(c)})()');
let rev=false;for(let k=0;k<200;k++){await ev('(function(){const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+40));kS.order(q[0]-kOx,q[1]-kOz);for(let i=0;i<10;i++)kS.step(.05);return 1})()');await p.waitForTimeout(250);if(+(await ev('(function(){for(let p=0;p<kS.nP;p++)if(kS.pk[p]===2&&kS.ps[p]!==6)return 1;return 0})()'))){rev=true;break}}
console.log('mostrou-se:',rev,await st(),'| câmera vai para a tocaia:',await ev('kPan?"sim":"não"'));await p.waitForTimeout(1600);
await p.screenshot({path:'fig/toc_a.png'});console.log('  a',await st(),'| fala:',await ev('kDlgC?kDlgC.t:"-"'));
for(let k=0;k<4;k++){await ev('(function(){for(let i=0;i<6;i++)kS.step(.05);return 1})()');await p.waitForTimeout(300)}await p.screenshot({path:'fig/toc_b.png'});console.log('  b',await st());
for(let k=0;k<40;k++){await ev('(function(){for(let i=0;i<10;i++)kS.step(.05);return 1})()');await p.waitForTimeout(200);if(await ev('(function(){for(let p=0;p<kS.nP;p++)if(kS.pk[p]===2&&kS.ps[p]<8)return 0;return 1})()'))break}
await p.screenshot({path:'fig/toc_c.png'});console.log('  fim',await st(),'| companhia',await ev('kS.alive'),'feridos',await ev('kS.down'));
console.log(errs.join('\n')||'sem erros');await b.close()})();
