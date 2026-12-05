// virais contra a companhia em linha: botes, homens imobilizados, salvamentos e mortes debaixo da criatura
const CampSim=require('./camp_sim.js'),ST=CampSim.ST;
for(const big of [0,1])for(const seed of [3,5,8,13]){const S=CampSim({half:100,seed,obst:[],casas:[]});CampSim.company(S,0,0,0,2);
  if(big){CampSim.horde(S,0,24,30,6,7,1,.35);CampSim.horde(S,-22,-12,25,6,7,0,.3);CampSim.horde(S,20,-20,8,3,7,1,1)}else{CampSim.horde(S,0,22,6,3,7,1,1);CampSim.horde(S,-14,26,10,4,7,0,.3)}let ev={},pinT=[],pinned={},maxPin=0,bad=[];
  for(let f=0;f<30*60;f++){S.step(1/30);S.events.forEach(e=>{ev[e[0]]=(ev[e[0]]||0)+1;if(e[0]===19)pinned[e[3]]=S.time;if((e[0]===20||e[0]===21)&&pinned[e[3]]!==undefined){pinT.push((S.time-pinned[e[3]]).toFixed(1)+(e[0]===20?'s':'m'));delete pinned[e[3]]}});S.events.length=0;
    let np=0;for(let i=0;i<S.nS;i++)if(S.ss[i]===ST.S_PIN){np++;const z=S.sgz[i];if(z<0||S.ztg[z]!==i)bad.push('pin sem montado '+i)}maxPin=Math.max(maxPin,np);
    for(let i=0;i<S.nZ;i++)if(S.zs[i]===ST.Z_MOUNT){const j=S.ztg[i];if(j<0||S.ss[j]!==ST.S_PIN)bad.push('montado sem homem '+i)}
    if(S.over)break}
  let vz=0,vl=0;for(let i=0;i<S.nZ;i++)if(S.zv[i]){vz++;if(S.zs[i]<ST.Z_DYING)vl++}
  console.log(big?'GRANDE':'pequeno','semente',seed,'t',S.time.toFixed(0),'vivos',S.alive,'perdidos',S.lost,'virais',vz,'ainda de pé',vl,'mortos',S.kills,'| botes',ev[23]||0,'derrubados',ev[19]||0,'salvos',ev[20]||0,'mortos debaixo',ev[21]||0,'socorros',ev[22]||0,'| tempos',pinT.join(' '),'| máx. ao mesmo tempo',maxPin,bad.length?'ERROS '+bad.slice(0,3).join('; '):'')}
