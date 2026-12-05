// v66: a milícia erra muito, mas mata quando acerta: tiros, acertos, mortos e feridos em 12 tocaias
const CampSim=require('../boneco/camp_sim.js'),ST=CampSim.ST;let tiros=0,mortos=0,caidos=0,acertos=0;
for(let sd=1;sd<=12;sd++){const S=CampSim({half:100,seed:sd});CampSim.company(S,0,0,Math.PI,8);S.step(.05);for(let k=0;k<5;k++)S.addPerson(-5+k*2.5,-48,0,ST.P_MIL,18,{g:1,cob:1});
  const L0=S.alive;S.order(0,-30);for(let t=0;t<30*60;t++){S.step(1/30);S.events.forEach(e=>{if(e[0]===24)tiros++;if(e[0]===10)caidos++;if(e[0]===5)acertos++});S.events.length=0}
  mortos+=S.lost;}
console.log("tiros",tiros,"| acertos",acertos,'| mortos na hora ou depois',mortos,'| caídos (feridos ou mortos)',caidos,'| por tiro: '+(caidos/tiros*100).toFixed(0)+'% acertam');
