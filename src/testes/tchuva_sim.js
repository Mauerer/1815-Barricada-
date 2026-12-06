// v70: as regras da chuva e da dificuldade na simulação, sem navegador. Compara a mesma situação com e sem chuva:
// a velocidade da marcha (lama), o tempo de recarga, a parte dos tiros que falha, e o número de infectados e o saque
// por dificuldade. node rel/tchuva_sim.js
const CampSim=(function(){try{return require('../boneco/camp_sim.js')}catch(e){return require('../camp_sim.js')}})(),ST=CampSim.ST;
function nova(o){const S=CampSim(Object.assign({half:400,seed:11},o||{}));CampSim.company(S,0,0,0,2);return S}
function passo(S,t){for(let k=0;k<Math.round(t*30);k++)S.step(1/30)}
// 1) marcha: 10 s andando em linha reta, sem infectados
const mar=[0,1].map(function(c){const S=nova();S.chuva=c;passo(S,2);const x0=S.ax,z0=S.az;S.order(0,200);passo(S,10);return Math.hypot(S.ax-x0,S.az-z0)});
console.log('marcha em 10 s: seca',mar[0].toFixed(1),'m · chuva',mar[1].toFixed(1),'m · razão',(mar[1]/mar[0]).toFixed(2),'(esperado 0,82)');
// 2) recarga de um fuzileiro parado, sem infectados
const rec=[0,1].map(function(c){const S=nova();S.chuva=c;passo(S,2);let i=0;while(S.kind[i]!==0)i++;S.ss[i]=ST.S_LOAD;S.st[i]=0;S.sld[i]=0;let t=0;while(S.ss[i]===ST.S_LOAD&&t<40){S.step(1/30);t+=1/30}return t});
console.log('recarga: seca',rec[0].toFixed(1),'s · chuva',rec[1].toFixed(1),'s (esperado 8 e 10,7)');
// 3) fogo contra um bando grande que avança: a parte dos tiros que falha
function combate(c,pf){const S=nova({seed:5});S.chuva=c;S.pfalha=pf;passo(S,1);CampSim.horde(S,0,30,160,6,4,false,0);for(let i=0;i<S.nZ;i++){S.zs[i]=2;S.ztg[i]=-1}S.fire=true;passo(S,90);return {tiros:S.shots,falhas:S.falhas,mortos:S.kills}}
for(const [c,pf] of [[0,.2],[1,.2],[1,.32],[.5,.2]]){const r=combate(c,pf);console.log('chuva',c,'chance',pf,': tiros',r.tiros,'falhas',r.falhas,'('+(100*r.falhas/Math.max(1,r.tiros)).toFixed(0)+'%; esperado '+(100*c*pf).toFixed(0)+'%) infectados mortos',r.mortos)}
// 4) dificuldade: o mesmo bando de 60 com 30% de virais, e um saque de 100 cartuchos
for(const [n,D] of [['Recruta',{zK:.65,vK:.5,lootK:1.4}],['Veterano',{}],['Desesperado',{zK:1.35,vK:1.6,lootK:.7}]]){const S=nova(D);const z0=S.nZ;CampSim.horde(S,0,80,60,6,4,false,.3);let v=0;for(let i=z0;i<S.nZ;i++)if(S.zv[i])v++;
  console.log(n+': bando de 60 vira',S.nZ-z0,'infectados,',v,'virais · saque de 100 cartuchos vira',Math.max(1,Math.round(100*S.lootK)))}
