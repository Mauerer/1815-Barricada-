// marcha pelo mundo real em Node: a companhia segue a rota por ordens sucessivas e a janela anda com ela
const C=require('./cenario.js'),CampSim=require('./camp_sim.js'),ST=CampSim.ST,fs=require('fs');
const W=JSON.parse(fs.readFileSync(__dirname+'/../mapa/mundo.json','utf8')),WP=C.mundoPrep(W),snap=v=>Math.round(v/50)*50,H=100;
const S0=+(process.env.S0||0),T=+(process.env.T||900),AMMO=process.env.AMMO?+process.env.AMMO:undefined,q0=S0?WP.rotaEm(S0):[WP.camp.rx,WP.camp.rz,WP.camp.tx,WP.camp.tz];
let ox=snap(q0[0]),oz=snap(q0[1]),M=C.mapaCampanha({real:{wp:WP,cx:ox,cz:oz},half:H}),seen=new Set(),nwin=1,tgen=0;
const S=CampSim({half:H,seed:+(process.env.SEED||5),goal:[WP.V.x-6.9-ox,WP.V.z-33-oz,12],obst:M.obst,casas:M.casas,ammo:AMMO});CampSim.indoors(S,M.casas,7);CampSim.company(S,q0[0]-ox,q0[1]-oz,Math.atan2(q0[2],q0[3]),8);
const spawn=()=>{let n=0;M.hordes.forEach(h=>{if(seen.has('h'+h[5]))return;seen.add('h'+h[5]);CampSim.horde(S,h[0],h[1],h[2],h[3],7,h[4]);n+=h[2]});M.feasts.forEach(f=>{if(seen.has('f'+f[5]))return;seen.add('f'+f[5]);CampSim.feast(S,f[0],f[1],f[2],f[3],7,[0])});return n};spawn();
console.log('início em',ox,oz,'zumbis',S.nZ,'homens',S.nS,'casas',M.casas.length);
let tmax=0,tsum=0,nst=0,prog=S0,bad=0;
for(let f=0;f<T*30&&!S.over;f++){const t0=process.hrtime.bigint();S.step(1/30);const ms=Number(process.hrtime.bigint()-t0)/1e6;tmax=Math.max(tmax,ms);tsum+=ms;nst++;S.events.length=0;
  if(f%30===0){for(let i=0;i<S.nS;i++)if(!(S.sx[i]===S.sx[i])||!(S.sz[i]===S.sz[i]))bad++;
    if(S.zAlive&&S.nearestZ(S.ccx,S.ccz,22,0,9)>=0&&S.halt)S.halt()}
  if(f%(8*30)===0){const p=WP.rotaPerto(S.ax+ox,S.az+oz);prog=p[0];if(!S.zAlive||S.nearestZ(S.ccx,S.ccz,14,0,9)<0||f===0){const q=WP.rotaEm(prog+(+process.env.STEP||14));S.order(q[0]-ox,q[1]-oz)}}
  if(Math.max(Math.abs(S.ax),Math.abs(S.az))>40){const nx=snap(S.ax+ox),nz=snap(S.az+oz),t=Date.now();M=C.mapaCampanha({real:{wp:WP,cx:nx,cz:nz},half:H});tgen+=Date.now()-t;const nv=S.janela(nx-ox,nz-oz,M.obst,M.casas);ox=nx;oz=nz;CampSim.indoors(S,M.casas,7,nv);spawn();nwin++}
  if(f%(120*30)===0)console.log('t',(f/30)|0,'rota',prog.toFixed(0)+' m','centro',ox,oz,'âncora',S.ax.toFixed(0),S.az.toFixed(0),'vivos',S.alive,'caídos',S.down,'abates',S.kills,'zumbis',S.zAlive,'nZ',S.nZ,'corpos',S.nC,'casas',S.H.length,'janelas',nwin)}
console.log('fim t',S.time.toFixed(0),S.won?'VITÓRIA':S.over?'derrota':'em curso','rota',prog.toFixed(0),'vivos',S.alive,'caídos',S.down,'perdidos',S.lost,'abates',S.kills,'tiros',S.shots,'cartuchos',S.ammo,'| passo máx ms',tmax.toFixed(2),'médio',(tsum/nst).toFixed(3),'| janelas',nwin,'geração média ms',(tgen/Math.max(1,nwin-1)).toFixed(0),'| NaN',bad);
let far=0;for(let i=0;i<S.nS;i++)if(S.ss[i]<ST.S_DOWN&&Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])>8)far++;console.log('longe da vaga',far,'dentro de casa',[...Array(S.nS).keys()].filter(i=>S.sin[i]&&S.ss[i]<12).length);
