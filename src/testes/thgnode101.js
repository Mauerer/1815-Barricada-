// v101 (Node): o cenário do tportao99 (a companhia em linha do lado de fora do portão norte de Hougoumont, mandada para o meio do
// pátio) com o mapa exportado pelo rel/thgdump101.js. Mede quanto demora até todos nas vagas, os encostados e quantos no lugar aos
// 30, 45 e 60 s. Uso: SIM=caminho node rel/thgnode101.js [mapa.json] [linha|coluna]
const fs=require('fs');const C=require(process.env.SIM||'../boneco/camp_sim.js');const M=JSON.parse(fs.readFileSync(process.argv[2]||'exp101/hg_mapa.json','utf8'));
const FORMA=process.argv[3]||'linha',ST=C.ST;
const S=C({half:M.half,halfMax:M.halfMax,seed:+(process.env.SEED||11),goal:[9999,9999,1],obst:M.obst.map(b=>Object.assign({},b)),casas:M.casas,ammo:900});
for(const s of M.sold){if(s.shs>=0||s.sdrv||s.sbrd||s.sin||s.ss>=ST.S_PIN)continue;const i=S.addSoldier(s.x,s.z,s.sec,s.kind);S.sec8[i]=s.sec8;S.sset[i]=s.sset;S.srif[i]=s.srif}
S.nSec=M.nSec;S.ranks=M.ranks;if(M.cobra!==undefined)S.cobra=M.cobra;
S.sel=-1;S.man=-1;S.junta();S.ax=S.gx=M.A[0];S.az=S.gz=M.A[1];S.gf=M.f;S.setForm(FORMA);S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}
for(let k=0;k<10;k++)S.step(.05);S.order(M.B[0],M.B[1]);if(process.env.DBG)console.log("rkFit",S.rkFit,"g",S.gx.toFixed(1),S.gz.toFixed(1),"gf",S.gf.toFixed(2));
const n=S.nS,R=[];let t=0,enc=0,todos=-1;const marca={};
for(let k=0;k<(+(process.env.T||90))/.05;k++){S.step(.05);t+=.05;S.events.length=0;let ok=0;
  for(let i=0;i<n;i++){if(Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])<1)ok++;for(let j=i+1;j<n;j++){const dx=S.sx[j]-S.sx[i];if(dx>.42||dx<-.42)continue;const dz=S.sz[j]-S.sz[i];if(dx*dx+dz*dz<.42*.42)enc+=.05}}
  if([30,45,60,75,90].some(v=>Math.abs(t-v)<.026))marca[Math.round(t)]=ok;
  if(Math.hypot(S.ax-S.gx,S.az-S.gz)<.5&&ok===n){todos=t;break}}
let ok=0;for(let i=0;i<n;i++)if(Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])<1)ok++;
console.log(FORMA,'homens',n,'| todos nas vagas:',todos<0?'não em '+(process.env.T||90)+' s ('+ok+'/'+n+')':todos.toFixed(1)+' s','| no lugar aos',JSON.stringify(marca),'| encostados (s·par):',enc.toFixed(1));
if(process.env.GRAVA){/* sem gravação por enquanto */}
