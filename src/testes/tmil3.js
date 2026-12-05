// v67: a tocaia do começo ao fim: quando se mostra, quantas salvas dá, quanto dura, quem cai de cada lado
const CampSim=require('../boneco/camp_sim.js'),ST=CampSim.ST;const R=[];
for(let sd=1;sd<=10;sd++){const S=CampSim({half:100,seed:sd});CampSim.company(S,0,0,Math.PI,8);S.step(.05);const n=5+(sd%4);for(let k=0;k<n;k++)S.addPerson(-7+k*2.2,-40,0,ST.P_MIL,18,{g:1,cob:1});
  S.order(0,-60);let rev=-1,fim=-1,tiros=0,fugiu=0,t=0;const L0=S.alive;
  for(let f=0;f<30*90;f++){S.step(1/30);t+=1/30;S.events.forEach(e=>{if(e[0]===29&&rev<0){rev=t;S.halt()}if(e[0]===24)tiros++});S.events.length=0;
    let v=0;for(let p=0;p<S.nP;p++)if(S.pk[p]===ST.P_MIL&&S.ps[p]<ST.P_DYING)v++;if(rev>=0&&!v&&fim<0)fim=t;if(fim>=0)break}
  let dead=0;for(let p=0;p<S.nP;p++)if(S.ps[p]>=ST.P_DYING&&S.ps[p]!==ST.P_DEAD||S.ps[p]===ST.P_DEAD)dead++;
  R.push(n+' homens: tiros '+tiros+' em '+(fim<0?'—':(fim-rev).toFixed(0)+'s')+', companhia perdeu '+(L0-S.alive)+' (caídos '+S.down+')')}
console.log(R.join('\n'));
