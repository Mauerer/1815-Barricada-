// pressão no atlas das figuras numa luta grande: quantas células pedidas não estavam prontas (o boneco aparece com outro quadro)
const {chromium}=require('playwright');
(async()=>{const S0=+(process.argv[2]||5600),FIGS=+(process.argv[3]||80);const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1200);await p.evaluate(f=>{try{CFG.figs=f}catch(e){}},FIGS);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await ready();
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();
await ev('window._c={pedidos:0,falta:0,def:0,perto:0,outro:0,nm:{}};const _o=kSlot;kSlot=function(set,fr,d,a0){_c.pedidos++;const key=kKey(set,fr,d),sl=kSlotOf[key],ok=sl>=0&&kOk[sl];if(!ok)_c.falta++;const r=_o.apply(null,arguments);if(!ok){const T=kTabOf(set);let nm="?";for(const n in T){if(n!=="n"&&fr>=T[n][0]&&fr<T[n][0]+T[n][1])nm=n}if(r===kDef[set*8+((Math.round(d/3)%8)+8)%8]){_c.def++;_c.nm[nm]=(_c.nm[nm]||0)+1}else{const k2=kKeyOf[r],f2=Math.floor(k2/K_ND)%K_FMAX;if(f2>=a0&&f2<a0+(T[nm]?T[nm][1]:1))_c.perto++;else _c.outro++}}return r};1');
// a companhia em linha, parada, e um bando grande vindo de frente
await ev('(function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)];for(let k=0;k<70;k++){const a=(k/70-.5)*2.4,r=30+(k%7)*2;S.addZombie(S.ax+Math.sin(S.gf+a)*r,S.az+Math.cos(S.gf+a)*r,k%7,CampSim.ST.Z_CHASE,.5,0)}return 1})()');
await p.waitForTimeout(500);const t0=Date.now();await ev('_c.pedidos=0;_c.falta=0;_c.def=0;kBakes=0;1');
for(let k=0;k<20;k++){await p.waitForTimeout(1000)}
console.log('figs',FIGS,'atlas',await ev('kCap'),'| em 20 s: pedidos',await ev('_c.pedidos'),'faltas',await ev('_c.falta'),'('+await ev('(100*_c.falta/Math.max(1,_c.pedidos)).toFixed(1)')+'%) figura de pé no lugar',await ev('_c.def'),'| outro quadro da mesma animação',await ev('_c.perto'),'outra animação',await ev('_c.outro'),'| de pé por animação',await ev('JSON.stringify(_c.nm)'),'| assadas',await ev('kBakes'),'ms/célula',await ev('kBakeMs.toFixed(1)'),'| qps',await ev('kFps'),'| abates',await ev('kS.kills'));
console.log(errs.join('\n')||'sem erros');await b.close()})();
