// v65: a gente da estrada na simulação, sem página: civis fugindo de um bando, a tocaia da milícia e o francês ferido
const CampSim=require(process.env.SIM||'./camp_sim.js'),ST=CampSim.ST;let ok=true;const ver=(c,m)=>{console.log((c?'ok   ':'FALHA ')+m);if(!c)ok=false};
// 1) civis: quatro a correr para a companhia com onze infectados atrás (os rápidos apanham alguns)
{let salvos=0,mortos=0;for(const sd of [3,5,8,11]){const S=CampSim({half:100,seed:sd});CampSim.company(S,0,0,Math.PI,8);S.step(.05);const P=[];for(let k=0;k<4;k++)P.push(S.addPerson(k,-80,0,ST.P_CIV,17,{tx:0,tz:20}));
  for(let k=0;k<11;k++){const zi=S.addZombie((k%5)-2,-89-(k/5|0),k%7,ST.Z_CHASE,.6,0);S.ztg[zi]=-100-P[k%4];S.zth[zi]=.8}
  for(let t=0;t<30*30;t++){S.step(1/30);S.events.forEach(e=>{if(e[0]===28)salvos++;if(e[0]===27)mortos++});S.events.length=0}}
  ver(salvos>=8&&mortos>=1,'civis: '+salvos+' salvos e '+mortos+' mortos em 16 (os rápidos apanham alguns, a companhia salva a maioria)')}
// 2) a tocaia: escondida até a companhia chegar; atira, fere, e morre ou foge
{const S=CampSim({half:100,seed:7});CampSim.company(S,0,0,Math.PI,8);S.step(.05);for(let k=0;k<5;k++)S.addPerson(-5+k*2.5,-48,0,ST.P_MIL,18,{g:1,cob:1});
  let ev={},escondidos=0;for(let t=0;t<30*3;t++){S.step(1/30);S.events.length=0}for(let p=0;p<S.nP;p++)if(S.ps[p]===ST.P_HIDE)escondidos++;ver(escondidos===5,'tocaia escondida longe da companhia: '+escondidos+'/5');
  S.order(0,-30);for(let t=0;t<30*60;t++){S.step(1/30);S.events.forEach(e=>{ev[e[0]]=(ev[e[0]]||0)+1});S.events.length=0}
  let vivos=0;for(let p=0;p<S.nP;p++)if(S.pk[p]===ST.P_MIL&&S.ps[p]<ST.P_DYING)vivos++;ver(ev[29]===1&&(ev[24]||0)>=1,'tocaia se mostrou ('+(ev[29]||0)+' aviso) e atirou '+(ev[24]||0)+' vezes');ver(vivos===0,'em um minuto a tocaia acabou (vivos '+vivos+', mortos '+(ev[27]||0)+')')}
// 3) o francês ferido fala quando um homem chega a 10 m, e morre pouco depois
{const S=CampSim({half:100,seed:9});CampSim.company(S,0,0,Math.PI,8);S.step(.05);const f=S.addPerson(0,-40,0,ST.P_FRA,19);let falou=-1,morreu=-1;S.order(0,-36);
  for(let t=0;t<30*60;t++){S.step(1/30);S.events.forEach(e=>{if(e[0]===25&&falou<0)falou=t/30;if(e[0]===27&&e[3]===f&&morreu<0)morreu=t/30});S.events.length=0}
  ver(falou>0&&morreu>falou,'o francês falou aos '+falou.toFixed(1)+' s e morreu aos '+morreu.toFixed(1)+' s')}
// 4) conserto de roda: só pioneiro (ou fuzileiro), dá o evento 26 e não deixa obra no chão
{const S=CampSim({half:100,seed:4});CampSim.company(S,0,0,Math.PI,8);S.step(.05);let pio=-1;for(let i=0;i<S.nS;i++)if(S.kind[i]===3){pio=i;break}const ok1=S.build(pio,S.sx[pio]+3,S.sz[pio],0,2);let fim=-1;
  for(let t=0;t<30*40;t++){S.step(1/30);S.events.forEach(e=>{if(e[0]===26&&fim<0)fim=t/30});S.events.length=0}ver(ok1&&fim>0&&S.works.length===0,'conserto da roda pelo pioneiro em '+fim.toFixed(1)+' s, sem obra no chão')}
console.log(ok?'tudo certo':'HÁ FALHAS');
