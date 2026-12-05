// v68: o telhado some devagar quando há homem dentro (de perto) e volta devagar depois que ele sai; de longe não some
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,160))});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1200);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await ready();
await ev('kStart({s:6000});1');await p.waitForTimeout(800);await ready();await ev('kEvs=[];kAvOff=true;kPause=true;1');
const hi=+(await ev('(function(){const S=kS;let b=-1,bd=1e9;for(let k=0;k<S.H.length;k++){const h=S.H[k];const d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<bd){bd=d;b=k}}window._h=b;kTx=S.H[b].x;kTz=S.H[b].z;kHalfT=12;return b})()'));
const a=()=>ev('(function(){const R=kRoofs[window._h];return (R.userData.a===undefined?1:R.userData.a).toFixed(2)+(R.visible?"":" (escondido)")})()');
await p.waitForTimeout(2500);console.log('casa',hi,'telhado',await a());await p.screenshot({path:'fig/telhado_0.png'});
await ev('kS.sin[0]=window._h+1;1');const t0=Date.now();
for(let k=0;k<6;k++){await p.waitForTimeout(150);console.log('  homem dentro +'+(Date.now()-t0)+' ms:',await a())}
await p.screenshot({path:'fig/telhado_1.png'});
await ev('kS.sin[0]=0;1');const t1=Date.now();
for(let k=0;k<10;k++){await p.waitForTimeout(300);console.log('  saiu +'+(Date.now()-t1)+' ms:',await a())}
await p.screenshot({path:'fig/telhado_2.png'});
// de longe: o telhado fica
await ev('kHalfT=28;kS.sin[0]=window._h+1;1');await p.waitForTimeout(2500);console.log('de longe, com homem dentro:',await a());await ev('kS.sin[0]=0;1');
console.log([...new Set(errs)].slice(0,8).join('\n')||'sem erros');await b.close()})();
