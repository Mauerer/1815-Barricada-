const CampSim=require('../boneco/camp_sim.js'),ST=CampSim.ST;
const S=CampSim({half:60,seed:7,obst:[{x:0,z:0,hx:58,hz:.3,ry:0}],casas:[],ammo:0});for(let k=0;k<6;k++)S.addSoldier(-3+k*1.2,9,0,0);S.nSec=1;S.ax=S.gx=0;S.az=S.gz=9;S.gf=Math.PI;S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i]}S.cap=-1;S.fire=false;
for(let k=0;k<12;k++)S.addZombie((Math.random()-.5)*3,-10-Math.random()*6,0,ST.Z_IDLE,0,0);
for(let f=0;f<40*20;f++){S.over=false;S.step(.05);S.events.length=0;if(f%100===99){const L=[];let nb=0;for(let i=0;i<S.nZ;i++){if(S.zmb[i]>=0)nb++;L.push(S.zs[i]+':'+S.zx[i].toFixed(0)+','+S.zz[i].toFixed(1))}console.log('t',(f+1)/20,'barrados',nb,L.join(' '),'sold z',S.sz[0].toFixed(1))}}
