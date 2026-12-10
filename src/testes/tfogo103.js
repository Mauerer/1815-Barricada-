// v103 (Node): O FOGO POR FILEIRAS EM NÚMEROS. A companhia de 87 homens parada em linha contra hordas grandes (andando em bloco, com 24% ou 60% de corredores, ou vindo pela frente): a que distância se atira, com que acerto, abates (de tiro e de baioneta), caídos, salvas e tempo de joelho. Uso: SIM=caminho CASOS=carga150,rapida250 SEEDS=7,8,9 node rel/tfogo103.js
const C=require(process.env.SIM),ST=C.ST;
function cia(seed){const S=C({half:160,seed:seed||7,obst:[],casas:[],ammo:4000});C.company(S,0,20,Math.PI,8);S.setDiv(2);S.setForm('linha');S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}S.fire=true;if(process.env.FFP&&S.ffp)Object.assign(S.ffp,JSON.parse(process.env.FFP));return S}
// uma horda que vem andando até a companhia (como as ondas de Hougoumont): cada um para um ponto da linha; quem vê um homem ataca
function carga(S,n,W,z0,P){let r=9871;const R=()=>{r=(r*16807)%2147483647;return r/2147483647};for(let k=0;k<n;k++){const x=(R()-.5)*W,z=-z0-R()*P,zi=S.addZombie(x,z,k%6,ST.Z_WALK,0,0);if(zi>=0){S.zix[zi]=(R()-.5)*30;S.ziz[zi]=19;S.zit[zi]=120;S.zsur[zi]=1;S.ztg[zi]=-1;S.zth[zi]=1+R()*2;S.zf[zi]=Math.atan2(S.zix[zi]-x,19-z)}}}
function cargaR(S,n,W,z0,P){let r=9871;const R=()=>{r=(r*16807)%2147483647;return r/2147483647};for(let k=0;k<n;k++){const x=(R()-.5)*W,z=-z0-R()*P,zi=S.addZombie(x,z,k%6,ST.Z_WALK,.25,0);if(zi>=0){S.zix[zi]=(R()-.5)*30;S.ziz[zi]=19;S.zit[zi]=120;S.zsur[zi]=1;S.ztg[zi]=-1;S.zth[zi]=1+R()*2;S.zf[zi]=Math.atan2(S.zix[zi]-x,19-z)}}}
function horda(S,n,fn){let r=4321;const R=()=>{r=(r*16807)%2147483647;return r/2147483647};for(let k=0;k<n;k++){const p=fn(R);const z=S.addZombie(p[0],p[1],k%6,ST.Z_CHASE,0,0);if(z>=0){S.ztg[z]=-1;S.zth[z]=0}}}
const casos={frente120:S=>horda(S,120,R=>[(R()-.5)*70,-10-R()*35]),frente200:S=>horda(S,200,R=>[(R()-.5)*80,-10-R()*45]),
  onda200:S=>horda(S,200,R=>[(R()-.5)*90,-50-R()*40]),onda300:S=>horda(S,300,R=>[(R()-.5)*100,-50-R()*50]),
  carga80:S=>carga(S,80,70,30,40),carga150:S=>carga(S,150,80,30,50),carga250:S=>carga(S,250,90,30,60),
  rapida100:S=>cargaR(S,100,80,30,50),rapida160:S=>cargaR(S,160,80,30,50),rapida250:S=>cargaR(S,250,90,40,70)};
const B=[5,10,15,20,99];
for(const nm of (process.env.CASOS||'frente120,frente200,onda200').split(',')){const H={n:[0,0,0,0,0],k:[0,0,0,0,0]};let sal=0,ati=0,jo=0,mel=0,tot=0,cai=0,mor=0,vivos=0,maxN=0;const SEEDS=(process.env.SEEDS||'7,8,9').split(',').map(Number);
  for(const sd of SEEDS){const S=cia(sd);casos[nm](S);
    for(let k=0;k<(+process.env.T||90)*20;k++){const zs0=Array.from(S.zs.slice(0,S.nZ));S.over=false;S.step(.05);
      for(let i=0;i<S.nS;i++)if(S.ss[i]===ST.S_FIRE&&S.st[i]===0&&S.stg[i]>=0){const z=S.stg[i],d=Math.hypot(S.zx[z]-S.sx[i],S.zz[z]-S.sz[i]);const b=B.findIndex(x=>d<x);H.n[b]++;if(zs0[z]<ST.Z_DYING&&S.zs[z]>=ST.Z_DYING)H.k[b]++}
      S.events.forEach(e=>{if(e[0]===2)tot++;if(e[0]===10)cai++;if(e[0]===74)sal++;if(e[0]===73&&e[4]===1)ati++});S.events.length=0;if(S.sajo)for(let i=0;i<S.nS;i++)if(S.sajo[i])jo+=.05;
      let zv=0;for(let q=0;q<S.nZ;q++)if(S.zs[q]<ST.Z_DYING)zv++;if(!zv)break}
    for(let i=0;i<S.nS;i++)if(S.ss[i]>=ST.S_DYING)mor++;for(let q=0;q<S.nZ;q++)if(S.zs[q]<ST.Z_DYING)vivos++}
  const n=SEEDS.length,tiros=H.n.reduce((a,b)=>a+b,0),acertos=H.k.reduce((a,b)=>a+b,0);
  console.log(nm.padEnd(10),'tiros',(tiros/n).toFixed(0),'acertos',(acertos/n).toFixed(0),'abates',(tot/n).toFixed(0),'(baioneta etc',((tot-acertos)/n).toFixed(0)+')','caidos',(cai/n).toFixed(1),'mortos',(mor/n).toFixed(1),'vivos',(vivos/n).toFixed(0),'ativ',(ati/n).toFixed(1),'salvas',(sal/n).toFixed(1),'joelho-s',(jo/n).toFixed(0),
    '| por distância <5/<10/<15/<20/20+:',H.n.map((x,j)=>(x/n).toFixed(0)+'@'+(x?(100*H.k[j]/x).toFixed(0):'-')+'%').join(' '))}
