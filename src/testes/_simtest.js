// teste da simulação no mapa novo: a companhia segue a estrada para o norte por ordens sucessivas
const C=require('./cenario.js'),CampSim=require(process.env.SIM||'./camp_sim.js'),ST=CampSim.ST;
const m=C.mapaCampanha(),S=CampSim({half:m.half,seed:+(process.env.SEED||5),goal:m.goal,obst:m.obst,casas:m.casas,ammo:process.env.AMMO?+process.env.AMMO:undefined});CampSim.indoors(S,m.casas,7);CampSim.company(S,m.start[0],m.start[1],Math.PI,8);
m.hordes.forEach(h=>CampSim.horde(S,h[0],h[1],h[2],h[3],7,h[4]));m.feasts.forEach(f=>CampSim.feast(S,f[0],f[1],f[2],f[3],7,[0]));
const cnt=()=>{const c={};for(let i=0;i<S.nS;i++){const k=Object.keys(ST).find(n=>n[0]==='S'&&ST[n]===S.ss[i]);c[k]=(c[k]||0)+1}return JSON.stringify(c).replace(/"|S_/g,'')};
let ev={},tsum=0,nst=0,tmax=0,healed=0,blocked=0,built=0;const T=+(process.env.T||600),adv=+(process.env.ADV||10);
console.log('início zumbis',S.nZ,'homens',S.nS);
if(process.env.BUILD){const p=[...Array(S.nS).keys()].find(i=>S.kind[i]===3);S.build(p,S.sx[p],S.sz[p]-8,Math.PI,0)}
for(let f=0;f<T*30;f++){const t0=process.hrtime.bigint();S.step(1/30);const ms=Number(process.hrtime.bigint()-t0)/1e6;tmax=Math.max(tmax,ms);tsum+=ms;nst++;
  S.events.forEach(e=>{ev[e[0]]=(ev[e[0]]||0)+1});S.events.length=0;
  if(process.env.CASAS&&f%90===0&&!S.over){for(let k=0;k<S.H.length;k++){const h=S.H[k];if(h.looted||h._ord)continue;if(Math.hypot(h.x-S.ccx,h.z-S.ccz)<26){h._ord=S.search(k)}}}
  if(f%30===0&&!S.over&&S.zAlive&&S.nearestZ(S.ccx,S.ccz,+(process.env.CAUT||14)+8,0,9)>=0&&S.halt)S.halt();
  if(f%(adv*30)===0&&!S.over){const z=S.gz-(process.env.STEP?+process.env.STEP:8);if(S.zAlive&&S.nearestZ(S.ccx,S.ccz,+(process.env.CAUT||14),0,9)<0||f===0)S.order(m.roadX(z),z)}
  if(f%(60*30)===0)console.log('t',(f/30)|0,'gz',S.gz.toFixed(0),'cc',S.ccx.toFixed(0),S.ccz.toFixed(0),'vivos',S.alive,'caídos',S.down,'perdidos',S.lost,'abates',S.kills,'tiros',S.shots,'zumbis',S.zAlive,cnt());
  if(S.over)break}
console.log('fim t',S.time.toFixed(0),S.won?'VITÓRIA':S.over?'derrota':'em curso','vivos',S.alive,'caídos',S.down,'perdidos',S.lost,'abates',S.kills,'tiros',S.shots,'passo máx ms',tmax.toFixed(2),'médio',(tsum/nst).toFixed(3),'capitão',S.ss[S.cap],'vida',S.shp[S.cap]);
console.log('eventos: tiro',ev[1]|0,'pistola',ev[9]|0,'ferida',ev[5]|0,'defesa',ev[8]|0,'agarrão',ev[6]|0,'caiu',ev[10]|0,'levantou',ev[11]|0,'morreu',ev[3]|0,'obra',ev[7]|0);
// quem ficou longe da vaga (preso?)
let far=0;for(let i=0;i<S.nS;i++)if(S.ss[i]<ST.S_DOWN&&Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])>6)far++;console.log('longe da vaga',far,'obras',S.works.length,'| portas',ev[12]|0,'saques',ev[13]|0,'rações usadas',ev[14]|0,'cartuchos',S.ammo,'rações',S.food,'casas revistadas',S.H.filter(h=>h.looted).length+'/'+S.H.length,'dentro',[...Array(S.nS).keys()].filter(i=>S.sin[i]&&S.ss[i]<12).length,'em revista',[...Array(S.nS).keys()].filter(i=>S.shs[i]>=0).length);
if(process.env.LONGE)for(let i=0;i<S.nS;i++)if(S.ss[i]<ST.S_DOWN&&Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])>6)console.log('longe',i,'k',S.kind[i],'ss',S.ss[i],'shs',S.shs[i],'sst',S.sst[i],'sin',S.sin[i],'pos',S.sx[i].toFixed(1),S.sz[i].toFixed(1),'vaga',S.slx[i].toFixed(1),S.slz[i].toFixed(1),'sdt',S.sdt[i].toFixed(1),'sown',S.sown[i],'satk',S.satk[i]);
