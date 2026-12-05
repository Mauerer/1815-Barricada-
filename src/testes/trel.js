// relevo: o chão com altura, os homens, as casas e as carroças em cima dele
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,2).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))errs.push('CON '+m.text().slice(0,200))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await ready();
const S0=+(process.argv[2]||0);if(S0){await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready()}
await p.waitForTimeout(2500);
console.log('relevo:',await ev('kHR?JSON.stringify([kHR.n,kHR.m,kHR.s,Math.round(kHR.x0),Math.round(kHR.z0)]):"sem"'),'| kTy',await ev('kTy.toFixed(2)'),'| chão y',await ev('(function(){const P=kGnd.geometry.attributes.position.array;let a=1e9,b=-1e9;for(let i=1;i<P.length;i+=3){a=Math.min(a,P[i]);b=Math.max(b,P[i])}return a.toFixed(1)+".."+b.toFixed(1)})()'),'| névoa',await ev('kBg.position.y.toFixed(1)'));
console.log('homem 5: chão',await ev('kHgt(kS.sx[5],kS.sz[5]).toFixed(2)'),'| carroça 0 y',await ev('kWag?kWag[0].front.position.y.toFixed(2)+" incl "+kWag[0].front.rotation.x.toFixed(3):"-"'),'| casas h0',await ev('kMap.casas.slice(0,5).map(c=>c.h0.toFixed(1)).join(" ")'));
await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/trel_'+S0+'_a.png'});
await ev('kHalfT=40;1');await p.waitForTimeout(1500);await p.screenshot({path:'fig/trel_'+S0+'_b.png'});
// o toque acha o chão: projeta o homem 5 e volta pelo raio
console.log('raio:',await ev('(function(){const r=stage.getBoundingClientRect(),i=5,v=new THREE.Vector3(kS.sx[i],kHgt(kS.sx[i],kS.sz[i]),kS.sz[i]).project(camK),x=r.left+(v.x*.5+.5)*r.width,y=r.top+(.5-v.y*.5)*r.height,q=kRay(x,y);return [kS.sx[i].toFixed(2),kS.sz[i].toFixed(2),q[0].toFixed(2),q[1].toFixed(2)].join(" ")})()'));
console.log([...new Set(errs)].slice(0,6).join('\n')||'sem erros');await b.close()})();
