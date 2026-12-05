// v69: cada soldado com a sua cor e o seu corte de cabelo (de perto, de longe, e na ficha)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,160))});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1200);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await ready();
await ev('kStart({s:300});1');await p.waitForTimeout(800);await ready();await ev('kEvs=[];kAvOff=true;1');await p.waitForTimeout(1500);
// a companhia parada; a câmera bem perto dos homens do meio, girada para ver a nuca de uns e o rosto de outros
await ev('(function(){const S=kS;let x=0,z=0,n=0;for(let i=0;i<S.nS;i++)if(S.kind[i]===0){x+=S.sx[i];z+=S.sz[i];n++}kTx=x/n;kTz=z/n;kHalfT=3.2;kAzT=Math.PI*.8;kPause=true;return 1})()');
await p.waitForTimeout(6000);await p.screenshot({path:'fig/cabelo_perto.png'});
await ev('kAzT=0;kHalfT=6;1');await p.waitForTimeout(5000);await p.screenshot({path:'fig/cabelo_meio.png'});
await ev('kHalfT=26;1');await p.waitForTimeout(4000);await p.screenshot({path:'fig/cabelo_longe.png'});
console.log('cores',await ev('(function(){const m={};for(let i=0;i<kS.nS;i++){const a=kAppOf(i);const k=Math.round(a[0]*255)+","+Math.round(a[1]*255)+","+Math.round(a[2]*255)+(a[3]>1.5?" comprido":" curto");m[k]=(m[k]||0)+1}return JSON.stringify(m)})()'));
// ficha de dois homens diferentes
for(const k of [3,11]){await ev('kS.man='+k+';kS.sel=-1;1');await p.waitForTimeout(1500);const el=await p.$('#kc-face');if(el)await el.screenshot({path:'fig/cabelo_ficha_'+k+'.png'})}
console.log([...new Set(errs)].slice(0,8).join('\n')||'sem erros');await b.close()})();
