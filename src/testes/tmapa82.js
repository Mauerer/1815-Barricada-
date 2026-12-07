// v82: o esquema de Hougoumont no eixo da fazenda (u para leste, v para norte): os obstáculos da simulação (muros, sebes, casas),
// as portas, os homens (azul, por pelotão), os aliados parados (verde), as peças e os infectados (vermelho). Para conferir as posições
const {chromium}=require('playwright');const fs=require('fs');
const ARG=process.argv.slice(2),OUT=ARG[0]||'fig/v82_esquema.png',U0=+(ARG[1]||-45),U1=+(ARG[2]||130),V0=+(ARG[3]||-25),V1=+(ARG[4]||105),PASSO=+(ARG[5]||0);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('!!kCap2'),null,{timeout:300000});
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kPause=true;'+(PASSO>0?'kCap2.t=0;':'')+'1');
if(PASSO>0)console.log('passos:',await ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+PASSO+'/dt;q++){S.step(dt);kGuide(dt,S);if(kCap2)kCap2Step(dt,S);S.events.length=0;kDlgQ.length=0}if(kDlgC)kDlgNext(true);return Math.round(S.time)})()'));
const url=await ev(`(function(){const V=kCap2.V,S=kS,ST=CampSim.ST,U0=${U0},U1=${U1},V0=${V0},V1=${V1},K=9,W=(U1-U0)*K,H=(V1-V0)*K;
  const uv=function(x,z){const dx=x-V[0],dz=z-V[1];return [dx*HG_C-dz*HG_S,-dx*HG_S-dz*HG_C]},P=function(u,v){return [(u-U0)*K,(V1-v)*K]},PW=function(x,z){const q=uv(x,z);return P(q[0],q[1])};
  const cn=document.createElement('canvas');cn.width=W;cn.height=H;const x=cn.getContext('2d');x.fillStyle='#20241c';x.fillRect(0,0,W,H);
  x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=1;x.font='11px sans-serif';x.fillStyle='rgba(255,255,255,.5)';
  for(let u=Math.ceil(U0/10)*10;u<=U1;u+=10){const a=P(u,V0),c=P(u,V1);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(c[0],c[1]);x.stroke();x.fillText(u,a[0]+2,H-4)}
  for(let v=Math.ceil(V0/10)*10;v<=V1;v+=10){const a=P(U0,v),c=P(U1,v);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(c[0],c[1]);x.stroke();x.fillText(v,2,a[1]-2)}
  const ret=function(o,cor,fill){const c=Math.cos(o.ry||0),s=Math.sin(o.ry||0),pts=[[-o.hx,-o.hz],[o.hx,-o.hz],[o.hx,o.hz],[-o.hx,o.hz]].map(function(q){return PW(o.x+q[0]*c+q[1]*s,o.z-q[0]*s+q[1]*c)});x.beginPath();pts.forEach(function(q,k){k?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath();if(fill){x.fillStyle=fill;x.fill()}x.strokeStyle=cor;x.lineWidth=1;x.stroke()};
  S.obst.forEach(function(o){ret(o,'#c8b890','rgba(200,184,144,.35)')});
  S.H.forEach(function(h,k){const c=kMap.casas[k];ret({x:h.x,z:h.z,hx:c.L/2,hz:c.D/2,ry:c.ry},'#e07050','rgba(224,112,80,.25)');const q=PW(h.x,h.z);x.fillStyle='#ffb090';x.fillText((c.key||'casa')+' '+k,q[0]-14,q[1]);
    (c.portas||[]).forEach(function(d){const w=PW(d.x,d.z);x.fillStyle='#ff0';x.fillRect(w[0]-3,w[1]-3,6,6)})});
  (S.works||[]).forEach(function(w){ret({x:w[0],z:w[1],hx:1.55,hz:.5,ry:w[2]},'#fff','rgba(255,255,255,.6)')});
  const cores=['#4aa3ff','#7fd0ff','#3ad1c0','#b48cff','#ff9de0','#ffd24a','#9be36a','#ff8a3a','#5a7bff','#c0c0c0','#58e070'];
  for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DYING)continue;const q=PW(S.sx[i],S.sz[i]),s8=S.sec8[i];x.fillStyle=s8===8?'#5a7bff':s8===9?'#d0d0d0':s8===10?'#58e070':S.kind[i]===1?'#fff':S.kind[i]===3?'#ff8a3a':S.kind[i]>=4?'#ffd24a':cores[(S.sec[i]>=0?S.sec[i]:0)%4];x.beginPath();x.arc(q[0],q[1],S.kind[i]===1?4:2.6,0,7);x.fill();
    const f=S.sf[i];x.strokeStyle=x.fillStyle;x.beginPath();x.moveTo(q[0],q[1]);const e=PW(S.sx[i]+Math.sin(f)*1.1,S.sz[i]+Math.cos(f)*1.1);x.lineTo(e[0],e[1]);x.stroke()}
  for(let i=0;i<S.nP;i++){if(S.ps[i]>=ST.P_DYING)continue;const q=PW(S.px[i],S.pz[i]);x.fillStyle=S.ps[i]===ST.P_DOWN?'#a06060':'#e8e060';x.fillRect(q[0]-2.5,q[1]-2.5,5,5)}
  (S.guns||[]).forEach(function(g){const q=PW(g.x,g.z),e=PW(g.x+Math.sin(g.f)*6,g.z+Math.cos(g.f)*6);x.strokeStyle='#ffef80';x.lineWidth=3;x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(e[0],e[1]);x.stroke();x.fillStyle='#ffef80';x.beginPath();x.arc(q[0],q[1],5,0,7);x.fill()});
  x.fillStyle='#ff3030';let nz=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;const q=PW(S.zx[i],S.zz[i]);if(q[0]<0||q[0]>W||q[1]<0||q[1]>H)continue;nz++;x.fillRect(q[0]-2,q[1]-2,4,4)}
  (kWag||[]).forEach(function(w){const q=PW(w.x,w.z);x.fillStyle='#ffa030';x.fillRect(q[0]-5,q[1]-5,10,10)});
  const g=PW(S.goal[0],S.goal[1]);x.fillStyle='#0f0';x.beginPath();x.arc(g[0],g[1],5,0,7);x.fill();
  x.fillStyle='#fff';x.font='14px sans-serif';x.fillText('t='+Math.round(S.time)+' s · infectados na área: '+nz+' (vivos: '+S.zAlive+') · onda '+(kCap2?kCap2.onda:'-')+' · homens '+S.alive,10,18);
  return cn.toDataURL('image/png')})()`);
if(!String(url).startsWith('data:'))console.log('falhou:',String(url).slice(0,300));else fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));
console.log(await ev('JSON.stringify({nS:kS.nS,nP:kS.nP,nZ:kS.nZ,zA:kS.zAlive,obst:kS.obst.length,casas:kS.H.length,t:kCap2.t,chuva:kChuva})'));
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
