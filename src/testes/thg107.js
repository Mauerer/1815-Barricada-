// v107 (navegador, Hougoumont sozinho): A BATALHA COMO O JOGADOR A JOGA. Ocupa os prédios com os pelotões mais perto, fecha as duas
// entradas com barricadas (BAR=1), solta as ondas e mede: os golpes através de parede (infectado em soldado e soldado em infectado),
// os infectados parados (fora, sem atacar nem empurrar barricada, que não andaram 1,5 m em 20 s), quantos estão a até 12 m dos muros,
// as baixas. Grava as posições para o mapa (rel/hgmapa105.py). Uso: OUT=exp107/a.json T=300 BAR=1 OCUPA=1 node rel/thg107.js
const {chromium}=require('playwright');const fs=require('fs');
const OUT=process.env.OUT||'exp107/a.json',T=+(process.env.T||300),CADA=+(process.env.CADA||30),BAR=+(process.env.BAR||0),OCUPA=process.env.OCUPA===undefined?1:+process.env.OCUPA,ONDA=+(process.env.ONDA||1);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(500)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(k===47){kBarCede(S,e[1],e[2],e[4]);window.__cede=(window.__cede||0)+1;(window.__cedeL=window.__cedeL||[]).push([Math.round(S.time),e[4]])}else if(k===51)window.__sobe=(window.__sobe||0)+1});S.events.length=0;kObraStep(dt,S);kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return 1})()');
await bloco(5);
const M=await evj(`(function(){const V=kCap2.V,uv=function(x,z){const dx=x-V[0],dz=z-V[1];return [+(dx*HG_C-dz*HG_S).toFixed(2),+(-dx*HG_S-dz*HG_C).toFixed(2)]};window.__uv=uv;
  const ob=kMap.obst.map(function(o){const q=uv(o.x,o.z);return o.r!==undefined?{u:q[0],v:q[1],r:o.r}:{u:q[0],v:q[1],hx:o.hx,hz:o.hz,ry:o.ry,h:o.h}});
  const cs=kMap.casas.map(function(c){const q=uv(c.x,c.z);return {u:q[0],v:q[1],L:c.L,D:c.D,ry:c.ry,nome:c.nome,portas:(c.portas||[]).map(function(d){return uv(d.x,d.z)})}});
  // parede entre dois pontos: um retângulo de obstáculo (1,2 m ou mais; barricada não) que não contém os dois
  window.__par=function(x0,z0,x1,z1){const O=kS.obstArr,d=Math.hypot(x1-x0,z1-z0),n=Math.max(2,Math.ceil(d/.05));const den=function(o,x,z){const ex=x-o.x,ez=z-o.z,c=Math.cos(o.ry||0),s=Math.sin(o.ry||0);return Math.abs(ex*c-ez*s)<o.hx&&Math.abs(ex*s+ez*c)<o.hz};
    for(let k=0;k<O.length;k++){const o=O[k];if(o.r!==undefined||Math.abs(o.x)>1e6||(o.hx===1.55&&(o.hz===.5||o.hz===.45))||(o.h>0?o.h:1.6)<1.2)continue;if(Math.abs(o.x-x0)>o.hx+o.hz+3||Math.abs(o.z-z0)>o.hx+o.hz+3)continue;if(den(o,x0,z0)&&den(o,x1,z1))continue;
      for(let q=0;q<=n;q++)if(den(o,x0+(x1-x0)*q/n,z0+(z1-z0)*q/n)){window.__parO=[o.nome||'?',+o.hx.toFixed(2),+o.hz.toFixed(2),o.h,__uv(o.x,o.z)];return 1}}return 0};
  return {V:V,C:HG_C,S:HG_S,ob:ob,casas:cs,anel:K_ANEL,entradas:K_ANEL_IN,guns:kS.guns.map(function(g){return uv(g.x,g.z).concat([g.f])})}})()`);
if(OCUPA)console.log('ocupados:',JSON.stringify(await evj(`(function(){const S=kS,R=[];for(let hi=0;hi<S.H.length;hi++){const h=S.H[hi];if(!h.posts.length||!h.d.length)continue;const u=__uv(h.x,h.z);if(u[0]<-20||u[0]>32||u[1]<-2||u[1]>72)continue;const L=[];for(let k=0;k<S.nSec;k++){if(k===S.rifSec)continue;L.push([Math.hypot(S.sax[k]-h.x,S.saz[k]-h.z),k])}L.sort(function(a,b){return a[0]-b[0]});let n=0;for(const q of L){const o=S.sel,om=S.man;S.sel=q[1];S.man=-1;n=S.garrison(hi);S.sel=o;S.man=om;if(n>0)break}R.push([h.nome,h.posts.length,n])}return R})()`)));
if(BAR)console.log('barricadas:',await ev(`(function(){const S=kS,V=kCap2.V;let n=0;K_ANEL_IN.forEach(function(e,k){const q=kHg(V,e[0],e[1]+(k?3.4:2.6));S.addWork(q[0],q[1],HG_SUL+Math.PI,0);n++});return n+' obras '+S.works.length})()`));
await bloco(20);
if(process.env.GATE)await ev(`kS.portoes[0].hp=${+process.env.GATE};1`);
await ev(`kS.dbgM=[];kCap2.onda=${ONDA-1};kCap2.fase=2;kCap2.t=.1;1`);
const snaps=[],resumo=[];let t=0,prev=null,mT={z:0,zp:0,s:0,sp:0,zc:0,sc:0};
while(t<T){await bloco(5);t+=5;
  const r=await evj(`(function(){const S=kS,ST=CampSim.ST,NZ=Object.keys(ST).filter(function(k){return k.slice(0,2)==='Z_'}).reduce(function(o,k){o[ST[k]]=k.slice(2);return o},{}),NS=Object.keys(ST).filter(function(k){return k.slice(0,2)==='S_'}).reduce(function(o,k){o[ST[k]]=k.slice(2);return o},{}),Z=[],So=[];
    for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;const j=S.ztg[i],q=__uv(S.zx[i],S.zz[i]);let tg=null;if(j>=0)tg=__uv(S.sx[j],S.sz[j]);Z.push([q[0],q[1],NZ[S.zs[i]]||S.zs[i],S.zin[i]?1:0,tg,j>=0&&S.muroEntre(S.zx[i],S.zz[i],S.sx[j],S.sz[j])?1:0,S.zsur[i]?1:0,S.zrt?+S.zrt[i].toFixed(1):0,S.zpn?S.zpn[i]:0,Math.round(S.zCampo(S.zx[i],S.zz[i])),j>=0?S.sin[j]:-1,S.zpl?+S.zpl[i].toFixed(2):0,S.zass?S.zass[i]:0,S.zmb?(S.zmb[i]>=0?1:0):0,S.zpt?+S.zpt[i].toFixed(1):0,i,S.zpr[i]?1:0,kHgFora(q[0],q[1])?1:0,S.zup?+S.zup[i].toFixed(2):0])}
    for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DYING)continue;const q=__uv(S.sx[i],S.sz[i]);So.push([q[0],q[1],NS[S.ss[i]]||S.ss[i],S.sec[i],S.shs[i],S.sin[i]?1:0])}
    const m={z:0,zp:0,s:0,sp:0,zc:0,sc:0};(S.dbgM||[]).forEach(function(e){const casa=e[5]!==e[6],par=casa||(!e[5]&&__par(e[1],e[2],e[3],e[4]));if(par&&!casa)(window.__parL=window.__parL||[]).push([e[0],__uv(e[1],e[2]),__uv(e[3],e[4]),e[5],e[6],+Math.hypot(e[1]-e[3],e[2]-e[4]).toFixed(2),window.__parO]);if(e[5]===e[6]&&e[5]>0&&e[8]!==undefined&&(e[7]>=.5)!==(e[8]>=.5))m.and=(m.and||0)+1;if(e[7]>=.5)m.cima=(m.cima||0)+1;if(e[0]===1){m.z++;if(par)m.zp++;if(casa)m.zc++}else{m.s++;if(par)m.sp++;if(casa)m.sc++}});S.dbgM=[];
    return {t:Math.round(S.time),onda:kCap2.onda,Z:Z,So:So,guns:S.guns.map(function(g){return [g.tiros,g.mortos]}),m:m,vivos:S.alive,mortosZ:S.kills,cart:S.ammo,obras:S.works.length,cede:window.__cede||0,sobe:window.__sobe||0,cedeL:window.__cedeL||[]}})()`);
  for(const k in r.m)mT[k]=(mT[k]||0)+r.m[k];
  if(t%20===0){// parados: fora de casa, sem atacar nem empurrar barricada, que não andaram 1,5 m em 20 s
    let par=0,parF=0;if(prev){const A=new Map(prev.Z.map(z=>[z[15],z]));for(const z of r.Z){const a=A.get(z[15]);if(!a||z[3]||z[2]==='ATK'||z[2]==='EAT'||z[2]==='EATW'||z[16])continue;if(Math.hypot(z[0]-a[0],z[1]-a[1])<1.5){par++;if(z[17])parF++}}}
    prev=r;r.par=par;const den=r.Z.filter(z=>!z[17]).length,perto=r.Z.filter(z=>z[0]>-30&&z[0]<165&&z[1]>-22&&z[1]<82).length,hist={};r.Z.forEach(z=>{hist[z[2]]=(hist[z[2]]||0)+1});
    console.log('t',r.t,'onda',r.onda,'infectados',r.Z.length,'| perto da fazenda',perto,'| dentro dos muros',den,'| parados',par,'(fora dos muros',parF+')','| homens',r.vivos,'| mortos',r.mortosZ,'| cart.',r.cart,'| barricadas',r.obras,'cedidas',r.cede,'| subidas',r.sobe,JSON.stringify(hist));
    resumo.push({t:r.t,onda:r.onda,z:r.Z.length,perto:perto,den:den,par:par,parF:parF,vivos:r.vivos,mortos:r.mortosZ})}
  if(t%CADA===0)snaps.push(r)}
console.log('GOLPES no andar de cima',mT.cima||0,'| entre andares diferentes',mT.and||0);console.log('GOLPES: infectado em soldado',mT.z,'(através de parede',mT.zp,', casa',mT.zc,') | soldado em infectado',mT.s,'(através de parede',mT.sp,', casa',mT.sc,')');
const PL=await evj('window.__parL||[]');PL.slice(0,+(process.env.NPAR||14)).forEach(e=>console.log('  através:',JSON.stringify(e)));fs.writeFileSync(OUT,JSON.stringify({mapa:M,snaps:snaps,resumo:resumo,golpes:mT,par:PL}));console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
