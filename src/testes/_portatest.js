// v63: só um arromba a porta; os outros esperam dos lados
const C=require('./cenario.js'),CampSim=require('./camp_sim.js'),ST=CampSim.ST;
const m=C.mapaCampanha(),S=CampSim({half:m.half,seed:5,goal:m.goal,obst:m.obst,casas:m.casas});CampSim.indoors(S,m.casas,7);CampSim.company(S,m.start[0],m.start[1],Math.PI,8);
S.step(1/30);// casa mais perto da companhia
let hb=-1,bd=1e9;S.H.forEach((h,k)=>{const d=Math.hypot(h.x-S.ccx,h.z-S.ccz);if(d<bd&&!h.looted){bd=d;hb=k}});
console.log('casa',hb,'dist',bd.toFixed(1));
// leva a companhia até perto da casa
const h=S.H[hb];S.order(h.x+6,h.z+6);for(let f=0;f<30*25;f++)S.step(1/30);
const n=S.search(hb);console.log('mandados',n);
let maxOpen=0,log=0;
for(let f=0;f<30*60;f++){S.step(1/30);const party=[...Array(S.nS).keys()].filter(i=>S.shs[i]===hb);const op=party.filter(i=>S.ss[i]===ST.S_OPEN).length;maxOpen=Math.max(maxOpen,op);
  if(f%45===0){const d=h.d[S.sdr[party[0]]||0];console.log((f/30).toFixed(1)+'s','porta aberta',!!(d&&d.open),'arrombando',op,'grupo',party.map(i=>S.ss[i]+'/'+S.sst[i]+'@'+(d?Math.hypot(S.sx[i]-d.x,S.sz[i]-d.z).toFixed(1):'?')).join(' '))}
  if(h.looted&&!party.length)break}
console.log('máximo arrombando ao mesmo tempo',maxOpen,'saqueada',!!h.looted);
