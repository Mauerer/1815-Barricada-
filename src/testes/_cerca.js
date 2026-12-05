const C=require('./cenario.js'),CampSim=require(process.env.SIM||'./camp_sim.js');
const m=C.mapaCampanha();
for(const [x0,z0,tx,tz] of [[-0.1,88.8,-4.2,83.5],[-10.9,87.9,-5.7,83.3],[-6,89,-6,84],[-3,86.5,-5,90],[2,88,-8,84]]){
  const S=CampSim({half:m.half,seed:3,goal:m.goal,obst:m.obst,casas:m.casas});CampSim.indoors(S,m.casas,7);CampSim.company(S,0,120,Math.PI,8);S.step(1/30);
  const i=10;S.sx[i]=x0;S.sz[i]=z0;S.sown[i]=1;S.slx[i]=tx;S.slz[i]=tz;let t=0;for(;t<30*20;t++){S.slx[i]=tx;S.slz[i]=tz;S.step(1/30);if(Math.hypot(S.sx[i]-tx,S.sz[i]-tz)<.5)break}
  console.log('de',x0,z0,'para',tx,tz,'=>',t<600?'chegou em '+(t/30).toFixed(1)+'s':'NÃO chegou: '+S.sx[i].toFixed(1)+','+S.sz[i].toFixed(1)+' sdt '+S.sdt[i].toFixed(1)+' w '+S.sdx[i].toFixed(1)+','+S.sdz[i].toFixed(1))}
