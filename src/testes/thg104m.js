// v104 (navegador): OS SOLDADOS ANDANDO DENTRO DE HOUGOUMONT. Sem infectados: cada pelotão recebe uma ordem de ir de um pátio a outro
// (passando pelas portas dos muros) e mede-se em quanto tempo chegam, quantos travam (parados longe da vaga) e onde. Grava o mapa de
// cada instante para o rel/hgmapa104.py. Uso: OUT=exp104/m.json node rel/thg104m.js
const {chromium}=require('playwright');const fs=require('fs');
const OUT=process.env.OUT||'exp104/m.json';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(500)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.length=0;kObraStep(dt,S);kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return 1})()');
await bloco(3);
const M=await evj(`(function(){const V=kCap2.V,uv=function(x,z){const dx=x-V[0],dz=z-V[1];return [+(dx*HG_C-dz*HG_S).toFixed(2),+(-dx*HG_S-dz*HG_C).toFixed(2)]};window.__uv=uv;
  const ob=kMap.obst.map(function(o){const q=uv(o.x,o.z);return o.r!==undefined?{u:q[0],v:q[1],r:o.r}:{u:q[0],v:q[1],hx:o.hx,hz:o.hz,ry:o.ry,h:o.h}});
  const cs=kMap.casas.map(function(c){const q=uv(c.x,c.z);return {u:q[0],v:q[1],L:c.L,D:c.D,ry:c.ry,nome:c.nome,portas:(c.portas||[]).map(function(d){return uv(d.x,d.z)})}});
  return {V:V,C:HG_C,S:HG_S,ob:ob,casas:cs,anel:K_ANEL,entradas:K_ANEL_IN,guns:kS.guns.map(function(g){return uv(g.x,g.z).concat([g.f])})}})()`);
const ORD=JSON.parse(process.env.ORD||'[[0,60,30],[1,10,40],[2,20,-6],[3,4,58],[4,100,55]]');
const snap=()=>evj(`(function(){const S=kS,ST=CampSim.ST,NS=Object.keys(ST).filter(function(k){return k.slice(0,2)==='S_'}).reduce(function(o,k){o[ST[k]]=k.slice(2);return o},{}),So=[];
  for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DYING)continue;const q=__uv(S.sx[i],S.sz[i]);So.push([q[0],q[1],NS[S.ss[i]]||S.ss[i],S.sec[i],S.shs[i],S.sin[i]?1:0,+Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i]).toFixed(1)])}return {t:Math.round(S.time),Z:[],So:So,onda:0}})()`);
console.log('ordens [pelotão, u, v]:',JSON.stringify(ORD));
await ev(`(function(){const S=kS;window.__P={};${JSON.stringify(ORD)}.forEach(function(o){const k=o[0];if(k>=S.nSec)return;const q=kHg(kCap2.V,o[1],o[2]),o2=S.sel,om=S.man;S.sel=k;S.man=-1;S.order(q[0],q[1],Math.atan2(q[0]-S.sax[k],q[1]-S.saz[k]));S.sel=o2;S.man=om});return 1})()`);
const snaps=[];const pos={};
for(let t=5;t<=90;t+=5){await bloco(5);const s=await snap();if(t%15===0)snaps.push(s);
  const porSec={};s.So.forEach(x=>{const k=x[3];if(k<0||x[4]>=0)return;porSec[k]=porSec[k]||{n:0,longe:0,parados:0};porSec[k].n++;if(x[6]>2)porSec[k].longe++});
  // parados: mesma posição (±0,3 m) de 5 s atrás e a mais de 2 m da vaga
  s.So.forEach((x,i)=>{const kk=i;const o=pos[kk];if(o&&x[6]>2&&Math.hypot(x[0]-o[0],x[1]-o[1])<.3&&x[3]>=0&&x[4]<0){porSec[x[3]].parados++}pos[kk]=[x[0],x[1]]});
  console.log('t',t,Object.keys(porSec).map(k=>'pel'+k+': '+porSec[k].longe+'/'+porSec[k].n+' longe, '+porSec[k].parados+' parados').join(' | '))}
fs.writeFileSync(OUT,JSON.stringify({mapa:M,snaps:snaps}));console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
