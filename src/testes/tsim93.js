// v93 (no Node): as mecânicas novas do simulador. Cada cenário numa companhia nova, num campo aberto.
// 1) mordido: febre e depois vira infectado (sem corpo, um infectado de pé no lugar dele)
// 2) mordido tratado antes da febre: deita, o cirurgião vem, cauteriza; quantos curam em 40 tentativas (esperado ~75%)
// 3) dar fim: o sargento atira, ele morre (causa 5) e o tiro faz barulho
// 4) a bandeira: o porta-bandeira cai, a bandeira fica no chão, um fuzileiro vai buscá-la e vira o porta-bandeira
// 5) o berrador: um infectado a 22 m se prepara, berra, e os parados a 60 m acordam; outro, com a companhia atirando, morre antes
// 6) cartuchos: um corpo de soldado com cartuchos; o homem mandado vai, fica abaixado 2,6 s, e a munição sobe
const CampSim=require('../boneco/camp_sim.js'),ST=CampSim.ST,K=CampSim.K;
function cia(o){const S=CampSim(Object.assign({half:80,seed:11+(o&&o.seed||0),obst:[],casas:[],ammo:400},o||{}));CampSim.company(S,0,0,Math.PI,1);S.ax=S.gx=0;S.az=S.gz=0;S.gf=Math.PI;S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i]}S.iaOn=1;return S}
const roda=(S,T,f)=>{const ev={};for(let k=0;k<T*20;k++){S.over=false;S.step(.05);S.events.forEach(e=>{ev[e[0]]=(ev[e[0]]||0)+1;if(f&&f.ev)f.ev(e)});S.events.length=0;if(f&&f.ate&&f.ate(k/20))break}return ev};
const fuz=S=>{for(let i=0;i<S.nS;i++)if(S.kind[i]===K.FUZ&&S.sec8[i]>=0&&!S.sdrv[i])return i;return -1};
// 1
{const S=cia();S.fire=false;const i=fuz(S);S.morde(i);S.sinN[i]=5;S.sinD[i]=12;let febre=-1,virou=-1,zi=-1;
  const ev=roda(S,20,{ev:e=>{if(e[0]===66&&e[3]===i)febre=S.time;if(e[0]===67&&e[3]===i){virou=S.time;zi=e[4]}}});
  let corpo=0;for(let c=0;c<S.nC;c++)if(S.csrc[c]===i+1)corpo++;
  console.log('1) mordido: febre aos',febre.toFixed(1),'s; virou aos',virou.toFixed(1),'s; estado',S.ss[i]===ST.S_DEAD?'morto':S.ss[i],'causa',S.smc[i],'| infectado novo:',zi>=0?('tipo '+S.ztype[zi]+', estado '+S.zs[zi]+', passo '+S.zsp[zi].toFixed(1)):'nenhum','| corpo:',corpo,'| mortos',S.lost)}
// 2
{let cura=0,falha=0,tempo=0;for(let r=0;r<40;r++){const S=cia({seed:r});S.fire=false;const i=fuz(S);S.morde(i);S.trata(i);let t=-1,ok=-1;roda(S,60,{ev:e=>{if(e[0]===68&&e[3]===i){ok=e[4];t=S.time}},ate:()=>ok>=0});if(ok===1)cura++;else if(ok===0)falha++;tempo+=t}
  console.log('2) tratados antes da febre: curados',cura,'| não curados',falha,'| sem resposta',40-cura-falha,'| tempo médio até o cirurgião terminar',(tempo/40).toFixed(1),'s')}
// 3
{const S=cia();S.fire=false;const i=fuz(S);S.morde(i);let tiro=0,quem=-2;const z0=S.addZombie(40,0,0,ST.Z_IDLE,0,0);quem=S.darFim(i);const ev=roda(S,5,{ev:e=>{if(e[0]===1||e[0]===9)tiro++}});
  console.log('3) dar fim: atirou o homem',quem,'(classe',quem>=0?S.kind[quem]:'-',') | tiros',tiro,'| ele:',S.ss[i]===ST.S_DEAD?'morto':S.ss[i],'causa',S.smc[i],'| o infectado parado a 40 m acordou:',S.zs[z0]!==ST.Z_IDLE)}
// 4
{const S=cia();S.fire=false;let b=-1;for(let i=0;i<S.nS;i++)if(S.kind[i]===K.BAN){b=i;break}S.soltaBand(b);const B=S.band[0];B.x+=6;B.z+=4;let ergueu=-1,quem=-1;
  roda(S,40,{ev:e=>{if(e[0]===62){ergueu=S.time;quem=e[3]}},ate:()=>ergueu>=0});
  console.log('4) bandeira no chão a ~7 m: erguida aos',ergueu.toFixed(1),'s por',quem>=0?('o homem '+quem+' (agora classe '+S.kind[quem]+', figura '+S.sset[quem]+', seção '+S.sec[quem]+')'):'ninguém','| no chão:',S.band.length,'| o antigo porta-bandeira agora classe',S.kind[b],'figura',S.sset[b])}
// 4c) com um infectado em cima dela, ninguém vai buscá-la
{const S=cia();S.fire=false;let b=-1;for(let i=0;i<S.nS;i++)if(S.kind[i]===K.BAN){b=i;break}S.soltaBand(b);const B=S.band[0];B.x+=10;const z=S.addZombie(B.x+1,B.z,0,ST.Z_EAT,0,0);roda(S,4);console.log('4c) com infectado a 1 m da bandeira: alguém foi buscar?',B.by>=0)}
// 4b) a companhia se afasta: perdida
{const S=cia();S.fire=false;let b=-1;for(let i=0;i<S.nS;i++)if(S.kind[i]===K.BN2){b=i;break}S.soltaBand(b);S.band[0].x+=500;let perdida=0;roda(S,3,{ev:e=>{if(e[0]===70)perdida++}});console.log('4b) longe: perdida',perdida,'| perdidas',S.bperd,'| no chão',S.band.length)}
// 5
{const S=cia();S.fire=false;const zg=S.addZombie(0,22,0,ST.Z_IDLE,0,0);S.zgr[zg]=1;const L=[];for(let k=0;k<8;k++)L.push(S.addZombie(-30+k*8,62,1,ST.Z_IDLE,0,0));let prep=-1,berro=-1;
  roda(S,6,{ev:e=>{if(e[0]===61&&e[3]===zg)prep=S.time;if(e[0]===60&&e[3]===zg)berro=S.time},ate:()=>berro>=0});const acord=L.filter(z=>S.zs[z]!==ST.Z_IDLE).length;
  console.log('5) berrador: preparou aos',prep.toFixed(1),'s; berrou aos',berro.toFixed(1),'s | parados a ~60 m que acordaram:',acord,'de 8')}
{let morreu=0,berrou=0;for(let r=0;r<10;r++){const S=cia({seed:100+r});S.fire=true;const zg=S.addZombie(0,-30,0,ST.Z_WALK,0,0);S.zix[zg]=0;S.ziz[zg]=0;S.zit[zg]=30;S.zgr[zg]=1;let b=0;roda(S,16,{ev:e=>{if(e[0]===60)b=1}});if(b)berrou++;if(S.zs[zg]>=ST.Z_DYING)morreu++}
  console.log('5b) berrador vindo de 30 m na direção da companhia, que atira (10 vezes): derrubado',morreu,'| chegou a berrar',berrou)}
// 6
{const S=cia();S.fire=false;const ci=S.addCorpse(6,3,0,0,1,60,22);S.camm[ci]=5;const a0=S.ammo,i=fuz(S),ok=S.saquear(i,ci);let t=-1,n=0;roda(S,20,{ev:e=>{if(e[0]===64&&e[3]===i){t=S.time;n=e[4]}},ate:()=>t>=0});
  console.log('6) cartuchos: mandado',ok,'| recolheu',n,'aos',t.toFixed(1),'s | munição',a0,'->',S.ammo,'| ele voltou à fila:',!S.sown[i])}
