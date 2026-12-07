// v84 (no Node): pular cercas e muros; o monte conforme a altura do muro e as quedas; fôlego; medo, fuga para os colegas e luta até o fim
const CampSim=require('../boneco/camp_sim.js'),ST=CampSim.ST;
function cia(obst,n,o){const S=CampSim(Object.assign({half:80,seed:11,obst:obst,casas:[],ammo:400},o||{}));CampSim.company(S,0,20,Math.PI,n||1);S.ax=S.gx=0;S.az=S.gz=20;S.gf=Math.PI;S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i]}return S}
const roda=(S,T,f)=>{const ev={};for(let k=0;k<T*20;k++){S.over=false;S.step(.05);S.events.forEach(e=>{ev[e[0]+(e[0]===57||e[0]===56?'.'+e[4]:'')]=(ev[e[0]+(e[0]===57||e[0]===56?'.'+e[4]:'')]||0)+1});S.events.length=0;if(f&&f(k/20))break}return ev};
const manda=(S,i,x,z)=>{S.satk[i]=-1;S.sown[i]=1;S.sbk[i]=-1;S.slx[i]=x;S.slz[i]=z;S.reslot()};
// 1) pular: cerca (h 1,1), muro de 2 m, muro de 3 m; um homem mandado 8 m para lá
for(const [nome,hz,h] of [['cerca 1,1 m',.12,1.1],['muro 2,0 m',.3,2.0],['muro 3,0 m',.3,3.0]]){const S=cia([{x:0,z:10,hx:40,hz:hz,ry:0,h:h}]);S.fire=false;const i=3;manda(S,i,S.sx[i],2);let t=-1;const ev=roda(S,40,t0=>{if(S.sz[i]<9){t=t0;return true}});
  console.log('pular',nome,'| passou aos',t<0?'— (não passou em 40 s)':t.toFixed(1)+' s','| eventos',JSON.stringify(ev))}
// 2) o monte e a altura: 4, 6 e 9 infectados contra muros de 1, 2 e 3 m (60 s)
for(const h of [1,2,3])for(const nz of [4,8,14]){const S=cia([{x:0,z:10,hx:70,hz:.3,ry:0,h:h}]);S.fire=false;for(let k=0;k<nz;k++)S.addZombie((Math.random()-.5)*2,-2-Math.random()*4,0,ST.Z_IDLE,0,0);for(let i=0;i<S.nS;i++)S.shp[i]=99;const ev=roda(S,60);
  console.log('muro',h,'m,',nz,'infectados | passaram',ev[51]||0,'| caíram',ev[55]||0)}
// 3) fôlego: a companhia (3 pelotões) corre 90 s em linha reta
{const S=cia([],3);S.fire=false;S.run=true;S.gx=0;S.gz=-400;S.goalSet&&0;const L=[];roda(S,150,t=>{S.gx=S.ax;S.gz=S.az-30;if(Math.abs(t%15)<.03){let w=0,f=0,n=0;for(let i=0;i<S.nS;i++)if(S.ss[i]<ST.S_PIN){n++;f+=S.sfo[i];if(S.swd[i])w++}L.push(Math.round(t)+'s: sem fôlego '+w+'/'+n+', média '+(f/n).toFixed(2)+', coesão '+(S.coh||0).toFixed(2)+', z '+S.az.toFixed(0))}});console.log('fôlego:',L.join(' | '))}
// 4) medo: um homem sozinho a 45 m da companhia, 6 infectados chegam nele; o mais medroso e o mais firme
{const S=cia([],2);S.fire=false;let co=-1,br=-1;for(let i=0;i<S.nS;i++){if(S.kind[i]!==0)continue;const t=S.traco(i)[2];if(co<0||t<S.traco(co)[2])co=i;if(br<0||t>S.traco(br)[2])br=i}
  for(const [nome,i] of [['medroso',co],['firme',br]]){const S2=cia([],2);S2.fire=false;manda(S2,i,0,-30);roda(S2,45);for(let k=0;k<6;k++)S2.addZombie(-3+k*1.2,-44-Math.random()*3,0,ST.Z_IDLE,0,0);let fugiu=-1,fim=-1;const ev=roda(S2,40,t=>{if(fugiu<0&&S2.sfg[i])fugiu=t;if(S2.ss[i]>=ST.S_DOWN&&fim<0)fim=t});
    console.log('medo', nome,'(nervo',S2.traco(i)[2].toFixed(2)+') | fugiu aos',fugiu<0?'—':fugiu.toFixed(1)+' s','| caiu aos',fim<0?'—':fim.toFixed(1)+' s','| medo',S2.sme[i].toFixed(2),'| z',S2.sz[i].toFixed(0),'| eventos',JSON.stringify(ev))}}
// 5) traços: a distribuição na companhia
{const S=cia([],3);let a=[0,0,0],mn=[9,9,9],mx=[-9,-9,-9],n=0;for(let i=0;i<S.nS;i++){const t=S.traco(i);n++;for(let k=0;k<3;k++){a[k]+=t[k];mn[k]=Math.min(mn[k],t[k]);mx[k]=Math.max(mx[k],t[k])}}console.log('traços (fôlego, mira, nervo): média',a.map(v=>(v/n).toFixed(2)).join(' '),'| mín',mn.map(v=>v.toFixed(2)).join(' '),'| máx',mx.map(v=>v.toFixed(2)).join(' '))}
