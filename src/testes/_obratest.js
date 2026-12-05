const C=require('./cenario.js'),CampSim=require(process.env.SIM||'./camp_sim.js');
const m=C.mapaCampanha();let ok=0,tot=0;
for(const seed of [1,2,3,5,8]){for(const [dx,dz] of [[0,-8],[10,-14],[-12,-10],[16,-20]]){const S=CampSim({half:m.half,seed,goal:m.goal,obst:m.obst,casas:m.casas});CampSim.indoors(S,m.casas,7);CampSim.company(S,m.start[0],m.start[1],Math.PI,8);S.step(1/30);
  const p=[...Array(S.nS).keys()].find(i=>S.kind[i]===3);const tx=S.sx[p]+dx,tz=S.sz[p]+dz;const r=S.build(p,tx,tz,Math.PI,0);let t=0;for(;t<30*40&&!S.works.length;t++)S.step(1/30);
  tot++;if(S.works.length)ok++;else console.log('falhou seed',seed,'alvo',dx,dz,'r',r,'pos',S.sx[p].toFixed(1),S.sz[p].toFixed(1),'alvo',tx.toFixed(1),tz.toFixed(1),'ss',S.ss[p],'sbk',S.sbk[p],'st',S.st[p].toFixed(1),'slt',S.slt[p].toFixed(1),'sbx',S.sbx[p].toFixed(1),S.sbz[p].toFixed(1))}}
console.log('obras feitas',ok,'/',tot);
