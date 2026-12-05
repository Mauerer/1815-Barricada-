// v64: o cavalo morto vira banquete e o condutor é arrancado do banco
const CampSim=require('./camp_sim.js'),ST=CampSim.ST;
for(const seed of [2,5,9]){const S=CampSim({half:120,seed,obst:[],casas:[]});CampSim.company(S,0,-40,0,2);
  const w={x:0,z:0,f:0,alive:true,hp:8,sx:0,sz:-2.7,sf:0,drv:-1};S.W.push(w);const d=S.addSoldier(w.sx,w.sz,-1,0);S.sdrv[d]=1;w.drv=d;
  for(let k=0;k<7;k++){const a=k*.9;S.addZombie(Math.cos(a)*9,Math.sin(a)*9,0,ST.Z_CHASE)}
  let t=0,ev={},morto=-1;for(;t<30*60;t++){S.step(1/30);for(const e of S.events){ev[e[0]]=(ev[e[0]]||0)+1;if(e[0]===17)morto=t}S.events.length=0;if(morto>=0&&t>morto+30*25)break}
  let come=0,perto=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]===ST.Z_EAT&&S.zc[i]===w.corpo){come++;const dd=Math.hypot(S.zx[i]-S.cx[w.corpo],S.zz[i]-S.cz[w.corpo]);if(dd>.7&&dd<2.2)perto++}}
  console.log('semente',seed,'cavalo morto em',(morto/30).toFixed(1)+'s','comendo o cavalo',come,'em volta (0,7-2,2 m)',perto,'carne',S.cmeat[w.corpo]&&S.cmeat[w.corpo].toFixed(0),'arrancado',ev[30]||0,'eventos',JSON.stringify(ev))}
