// cena montada: um homem afastado da coluna, um viral a 9 m; prints do bote, do homem imobilizado e do salvamento
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const VW=+(process.env.VW||412),VH=+(process.env.VH||915);
const ctx=await b.newContext({viewport:{width:VW,height:VH},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,2).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))errs.push('CON '+m.text().slice(0,200))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await ready();await p.tap('#k-full');await p.waitForTimeout(2000);
const ST=JSON.parse(await ev('JSON.stringify(CampSim.ST)'));
// o último homem da coluna sai 14 m para o lado; um viral aparece 9 m adiante dele
const info=await ev(`kPause=true;(function(){const S=kS;let w=-1,bd=-1e9;const F=[Math.sin(S.gf),Math.cos(S.gf)];for(let i=0;i<S.nS;i++){if(S.kind[i]!==0||S.sdrv[i]||S.ss[i]>=${ST.S_PIN})continue;const b=-((S.sx[i]-S.ax)*F[0]+(S.sz[i]-S.az)*F[1]);if(b>bd){bd=b;w=i}}
  const R=[F[1],-F[0]],x=S.sx[w]+R[0]*22,z=S.sz[w]+R[1]*22;S.sx[w]=S.slx[w]=x;S.sz[w]=S.slz[w]=z;S.sown[w]=1;S.slf[w]=S.sf[w]=Math.atan2(R[0],R[1]);S.sld[w]=0;S.ss[w]=${ST.S_LOAD};S.st[w]=0;S.slt[w]=0;S.fire=false;
  const zi=S.addZombie(x+R[0]*9,z+R[1]*9,1,${ST.Z_CHASE},1,1);S.ztg[zi]=w;S.zth[zi]=6;window.__w=w;window.__z=zi;return JSON.stringify([w,zi,x,z])})()`);
console.log('cena',info);const [w,zi]=JSON.parse(info);
const step=async(n,cond)=>ev(`(function(){const S=kS;for(let k=0;k<${n};k++){S.step(1/30);if(kWag)kWagStep(1/30,S);for(const e of S.events.splice(0))if(e[0]===2||e[0]===1||(e[0]>=19&&e[0]<=23))(window.__E=window.__E||[]).push(S.time.toFixed(2)+':'+e[0]+':'+(e[0]===2?Math.hypot(e[1]-S.sx[${w}],e[2]-S.sz[${w}]).toFixed(1):e[3]));if((${cond||'()=>false'})(S))return 'ok '+k}return 'fim'})()`);
const look=async(half,nome,ms)=>{await ev(`kTx=kS.sx[${w}]*.5+kS.zx[${zi}]*.5;kTz=kS.sz[${w}]*.5+kS.zz[${zi}]*.5;kHalfT=kHalf=${half};1`);await p.waitForTimeout(ms||5000);await p.screenshot({path:nome});console.log('print',nome,await ev(`JSON.stringify([kS.ss[${w}],kS.zs[${zi}],+kS.zt[${zi}].toFixed(2),+kS.zly[${zi}].toFixed(2)])`))};
console.log('até o bote:',await step(400,`S=>S.zs[${zi}]===${ST.Z_LEAP}&&S.zt[${zi}]>.24`));await look(3.2,'fig/viral_a.png',7000);
console.log('até montar:',await step(60,`S=>S.ss[${w}]===${ST.S_PIN}&&S.st[${w}]>.3`));await look(4.2,'fig/viral_b.png',7000);await look(8,'fig/viral_c.png',4000);
// ninguém vem salvá-lo (ele está longe): passa o tempo; depois o mesmo com um companheiro que mata a criatura
console.log('4 s depois:',await step(120),await ev(`JSON.stringify([kS.ss[${w}],+kS.st[${w}].toFixed(1),kS.zs[${zi}]])`));
console.log('o tiro de misericórdia:',await ev(`(function(){const S=kS;for(let j=0;j<S.nS;j++)if(S.satk[j]===${zi})return 'socorro '+j+' a '+Math.hypot(S.sx[j]-S.sx[${w}],S.sz[j]-S.sz[${w}]).toFixed(1)+' m';return 'ninguém'})()`));
console.log('até o fim:',await step(300,`S=>S.ss[${w}]!==${ST.S_PIN}`),await ev(`JSON.stringify([kS.ss[${w}],kS.spr[${w}],kS.zs[${zi}]])`));
await step(12);await look(3.2,'fig/viral_d.png',6000);
console.log('eventos',await p.evaluate(()=>(window.__E||[]).join(' ')));console.log([...new Set(errs)].slice(0,6).join('\n')||'sem erros');await b.close()})();
