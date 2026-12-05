const C=require('./cenario.js'),CampSim=require(process.env.SIM||'./camp_sim.js'),ST=CampSim.ST;
const m=C.mapaCampanha(),S=CampSim({half:m.half,seed:7,goal:m.goal,obst:m.obst,casas:m.casas});CampSim.indoors(S,m.casas,7);CampSim.company(S,m.start[0],m.start[1],Math.PI,8);
for(let f=0;f<30*400;f++){if(f%(30*8)===0&&!S.over){const z=S.gz-8;S.order(14*Math.sin(z*.017+.4)+4*Math.sin(z*.041+1),z)}
  if(f%90===0&&!S.over){for(let k=0;k<S.H.length;k++){const h=S.H[k];if(h.looted||h._ord)continue;if(Math.hypot(h.x-S.ccx,h.z-S.ccz)<26){h._ord=S.search(k);console.log((f/30).toFixed(0)+'s revistar casa',k,'homens',h._ord)}}}
  S.step(1/30);S.events.length=0}
S.H.forEach((h,k)=>{if(h._ord)console.log('casa',k,'saqueada',!!h.looted,'aberta',!!h.open)});
