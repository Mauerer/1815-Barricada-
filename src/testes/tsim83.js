// v83 (no Node): os infectados amontoam-se contra um muro e passam por cima; as estacas ferem quem as empurra e acabam quebrando
const CampSim=require('../boneco/camp_sim.js'),ST=CampSim.ST;
function mundo(obst,nz,x0){const S=CampSim({half:60,seed:7,obst:obst,casas:[],ammo:0});for(let k=0;k<6;k++)S.addSoldier(-3+k*1.2,9,0,0);S.nSec=1;S.ax=S.gx=0;S.az=S.gz=9;S.gf=Math.PI;S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i]}S.cap=-1;S.fire=false;
  for(let k=0;k<nz;k++)S.addZombie((x0||0)+(Math.random()-.5)*3,-10-Math.random()*6,0,ST.Z_IDLE,0,0);return S}
function roda(S,T,nome){const ev={};let minV=99;for(let f=0;f<T*20;f++){for(let i=0;i<S.nS;i++){S.shp[i]=3;if(S.ss[i]>=ST.S_DOWN){S.ss[i]=ST.S_FORM}}S.over=false;S.step(.05);S.events.forEach(e=>{ev[e[0]]=(ev[e[0]]||0)+1});S.events.length=0}
  let alem=0,vivos=0,alto=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;vivos++;if(S.zz[i]>.9)alem++;if(S.zpl[i]>0)alto++}
  console.log(nome,'| eventos',JSON.stringify(ev),'| vivos',vivos,'| do lado de cá do muro',alem,'| no monte agora',alto,'| obras',JSON.stringify(S.works.map(w=>[w[3],Math.round(w[4]||0)])))}
// 1) um muro de 14 m (fino) entre os homens e 12 infectados
{const S=mundo([{x:0,z:0,hx:58,hz:.3,ry:0}],12);roda(S,40,'muro, 12 infectados   ')}
// 2) o mesmo com 3 infectados: sem monte, ninguém passa
{const S=mundo([{x:0,z:0,hx:58,hz:.3,ry:0}],3);roda(S,40,'muro, 3 infectados    ')}
// 3) estacas (obra 3) num vão de 3 m entre dois muros, 16 infectados
{const S=mundo([{x:-30.6,z:0,hx:29,hz:.3,ry:0},{x:30.6,z:0,hx:29,hz:.3,ry:0}],16);S.addWork(0,0,Math.PI,3);S.events.length=0;roda(S,25,'estacas no vão, 25 s  ');roda(S,60,'estacas no vão, +60 s ')}
