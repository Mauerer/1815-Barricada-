// v86 (no Node): a navegação. Um cercado de muros de 3 m (30 x 30 m) com um vão de 3 m a norte; soldados, pioneiro e infectados
const CampSim=require('../boneco/camp_sim.js'),ST=CampSim.ST;
function cerca(rot,vao,h){const c=Math.cos(rot||0),s=Math.sin(rot||0),P=(u,v)=>[u*c+v*s,-u*s+v*c],O=[],W=(u,v,hx,hz)=>{const q=P(u,v);O.push({x:q[0],z:q[1],hx:hx,hz:hz,ry:rot||0,h:h||3})},g=(vao||3)/2;
  W(0,15,15.3,.3);W(-15,0,.3,15.3);W(15,0,.3,15.3);W(-(15+g)/2-.15,-15,(15-g)/2+.15,.3);W((15+g)/2+.15,-15,(15-g)/2+.15,.3);return {O:O,P:P}}
function cia(obst,n,o,x,z){const S=CampSim(Object.assign({half:80,seed:11,obst:obst,casas:[],ammo:400},o||{}));CampSim.company(S,x||0,z||0,Math.PI,n||1);S.ax=S.gx=x||0;S.az=S.gz=z||0;S.gf=Math.PI;S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i]}return S}
const roda=(S,T,f)=>{const ev={};for(let k=0;k<T*20;k++){S.over=false;S.step(.05);S.events.forEach(e=>{ev[e[0]]=(ev[e[0]]||0)+1});S.events.length=0;if(f&&f(k/20))break}return ev};
const manda=(S,i,x,z)=>{S.satk[i]=-1;S.sown[i]=1;S.sbk[i]=-1;S.slx[i]=x;S.slz[i]=z;S.reslot()};
const dentro=(C,x,z,rot)=>{const c=Math.cos(rot||0),s=Math.sin(rot||0),u=x*c-z*s,v=x*s+z*c;return Math.abs(u)<15&&Math.abs(v)<15};
for(const nav of [0,1])for(const rot of [0,.35]){const C=cerca(rot);
  // 1) um homem lá dentro mandado para fora, do lado oposto ao vão (o vão está em v = -15; ele vai para v = +25)
  {const S=cia(C.O,1,{nav:nav});S.fire=false;const i=3,q=C.P(2,25);manda(S,i,q[0],q[1]);let t=-1;roda(S,90,t0=>{if(Math.hypot(S.sx[i]-q[0],S.sz[i]-q[1])<1){t=t0;return true}});
    console.log('nav',nav,'rot',rot,'| homem sai pelo vão e dá a volta:',t<0?'NÃO chegou em 90 s (ficou a '+Math.hypot(S.sx[i]-q[0],S.sz[i]-q[1]).toFixed(0)+' m)':t.toFixed(1)+' s')}
  // 2) a companhia inteira (3 pelotões) mandada para fora pelo mesmo caminho
  {const S=cia(C.O,3,{nav:nav});S.fire=false;const q=C.P(0,32);S.order(q[0],q[1],Math.PI);let t=-1;roda(S,240,t0=>{let n=0,ok=0;for(let i=0;i<S.nS;i++){n++;if(!dentro(C,S.sx[i],S.sz[i],rot)&&Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])<1.5)ok++}if(ok>=n-1&&Math.hypot(S.ax-q[0],S.az-q[1])<1){t=t0;return true}});
    let fora=0;for(let i=0;i<S.nS;i++)if(!dentro(C,S.sx[i],S.sz[i],rot))fora++;console.log('nav',nav,'rot',rot,'| companhia sai:',t<0?'NÃO em 240 s':t.toFixed(0)+' s','| fora',fora+'/'+S.nS,'| âncora a',Math.hypot(S.ax-q[0],S.az-q[1]).toFixed(0),'m do destino')}
  // 3) 30 infectados do lado de fora oposto ao vão; a companhia parada lá dentro (sem atirar): quantos entram em 90 s
  {const S=cia(C.O,2,{nav:nav});S.fire=false;for(let i=0;i<S.nS;i++)S.shp[i]=999;for(let k=0;k<30;k++){const q=C.P((k%10-4.5)*2,22+(k/10|0)*2);S.addZombie(q[0],q[1],0,ST.Z_IDLE,0,0)}let t1=-1;const ev=roda(S,90,t0=>{let n=0;for(let z=0;z<S.nZ;z++)if(S.zs[z]<ST.Z_DYING&&dentro(C,S.zx[z],S.zz[z],rot))n++;if(n&&t1<0)t1=t0});
    let n=0;for(let z=0;z<S.nZ;z++)if(S.zs[z]<ST.Z_DYING&&dentro(C,S.zx[z],S.zz[z],rot))n++;console.log('nav',nav,'rot',rot,'| infectados: o primeiro entra aos',t1<0?'—':t1.toFixed(0)+' s','| dentro aos 90 s:',n+'/30','| subiram o muro',ev[51]||0)}}
// 4) o vão fechado com uma barricada: os infectados vão forçá-la (zpr) e ela cede
{const C=cerca(0),S=cia(C.O,2,{nav:1});S.fire=false;for(let i=0;i<S.nS;i++)S.shp[i]=999;S.addWork(0,-15,0,0);for(let k=0;k<30;k++)S.addZombie((k%10-4.5)*1.5,-24-(k/10|0)*2,0,ST.Z_IDLE,0,0);let pr=0,t47=-1;const ev=roda(S,120,t0=>{let n=0;for(let z=0;z<S.nZ;z++)if(S.zpr[z])n++;if(n>pr)pr=n});
  console.log('barricada no vão | a forçar ao mesmo tempo (máx):',pr,'| cedeu:',ev[47]||0,'| subiram o muro',ev[51]||0,'| classe da célula da obra',S.navEm(0,-15))}
// 5) o pioneiro lá fora (do lado oposto) mandado fazer a barricada no vão
{const C=cerca(0),S=cia(C.O,1,{nav:1},0,30);S.fire=false;let p=-1;for(let i=0;i<S.nS;i++)if(S.kind[i]===CampSim.K.PIO)p=i;if(p<0)p=2;S.sx[p]=0;S.sz[p]=5;const ok=S.build(p,0,-15,0,0);let t=-1;const ev=roda(S,120,t0=>{if(S.ss[p]===ST.S_BUILD&&t<0)t=t0});
  console.log('pioneiro de dentro do cercado | build',ok,'| começou a obra aos',t<0?'—':t.toFixed(1)+' s','| obra feita:',ev[7]||0)}
// 6) o custo: 128 homens e 400 infectados, 20 s
{const C=cerca(.35),S=cia(C.O,3,{nav:1});for(let k=0;k<400;k++){const a=k*.7,r=45+(k%9)*3;S.addZombie(Math.cos(a)*r,Math.sin(a)*r,0,ST.Z_IDLE,0,0)}for(let i=0;i<S.nS;i++)S.shp[i]=999;const t0=Date.now();roda(S,20);const dtn=(Date.now()-t0)/400;
  const S2=cia(C.O,3,{nav:0});for(let k=0;k<400;k++){const a=k*.7,r=45+(k%9)*3;S2.addZombie(Math.cos(a)*r,Math.sin(a)*r,0,ST.Z_IDLE,0,0)}for(let i=0;i<S2.nS;i++)S2.shp[i]=999;const t1=Date.now();roda(S2,20);
  console.log('custo por passo: com navegação',dtn.toFixed(2),'ms | sem',((Date.now()-t1)/400).toFixed(2),'ms')}
