// v83 (no Node): janelas do térreo — os infectados quebram a mais próxima e entram por ela; com tábuas aguenta muito mais
const CampSim=require('../boneco/camp_sim.js'),ST=CampSim.ST;
function mundo(tab){const L=8,D=5,E=.28,casa={key:'c',x:0,z:0,ry:0,L:L,D:D,E:E,ob:0,portas:[{x:1,z:D/2-E/2,nx:0,nz:1,w:.95}],
    janelas:[{x:-2,z:D/2-E/2,nx:0,nz:1},{x:0,z:-D/2+E/2,nx:0,nz:-1},{x:L/2-E/2,z:0,nx:1,nz:0},{x:-L/2+E/2,z:0,nx:-1,nz:0}],nome:'casa'};
  const S=CampSim({half:60,seed:5,obst:[{x:0,z:0,hx:L/2,hz:D/2,ry:0}],casas:[casa],ammo:0});for(let k=0;k<5;k++)S.addSoldier(-2+k,5,0,0);S.nSec=1;S.ax=S.gx=0;S.az=S.gz=6;S.gf=0;S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i]}S.cap=-1;S.fire=false;S.food=tab?10:0;
  const n=S.garrison(0);let t=0;for(;t<40;t+=.05){S.step(.05);S.events.length=0;let d=0;for(let i=0;i<S.nS;i++)if(S.sin[i]===1&&S.sst[i]===2)d++;if(d===n)break}
  console.log(' guarnição',n,'dentro em',t.toFixed(1),'s | portas abertas',S.H[0].d.filter(d=>d.open).length,'| janelas',S.H[0].jw.length);
  if(tab)console.log(' tábuas:',S.tabuas(0),'| suprimentos',S.food,'| hp',S.H[0].jw.map(w=>w.hp).join(','));
  for(let k=0;k<10;k++)S.addZombie((Math.random()-.5)*3,-9-Math.random()*4,0,ST.Z_IDLE,0,0);return S}
function roda(S,nome){let quebra=-1,entra=-1,ev={};for(let f=0;f<120*20;f++){for(let i=0;i<S.nS;i++){S.shp[i]=3;if(S.ss[i]>=ST.S_DOWN)S.ss[i]=ST.S_FORM}S.over=false;S.step(.05);
    S.events.forEach(e=>{ev[e[0]]=(ev[e[0]]||0)+1;if(e[0]===54&&quebra<0)quebra=f/20;});S.events.length=0;if(entra<0){for(let i=0;i<S.nZ;i++)if(S.zin[i]&&S.zs[i]<ST.Z_DYING){entra=f/20;break}}}
  let den=0,viv=0;for(let i=0;i<S.nZ;i++)if(S.zs[i]<ST.Z_DYING){viv++;if(S.zin[i])den++}let sd=0,fora=0;for(let i=0;i<S.nS;i++){if(S.sin[i])sd++;else fora++}
  console.log(nome,'| 1ª janela quebrada aos',quebra,'s | 1º infectado dentro aos',entra,'s | infectados vivos',viv,'dentro',den,'| soldados dentro',sd,'fora',fora,'| janelas',S.H[0].jw.map(w=>(w.open?'Q':w.tab?'T':'f')+w.hp).join(' '),'| portas',S.H[0].d.map(d=>(d.open?'A':'f')+d.hp).join(' '),'| ev',JSON.stringify(ev))}
console.log('sem tábuas');roda(mundo(0),' resultado');console.log('com tábuas');roda(mundo(1),' resultado');
