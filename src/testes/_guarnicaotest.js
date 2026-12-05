// v66: ocupar uma casa de dois andares no mundo real: entram, sobem, fecham a porta, atiram pelas janelas; o bando arromba a porta
const C=require('./cenario.js'),CampSim=require('./camp_sim.js'),ST=CampSim.ST,fs=require('fs');
const W=JSON.parse(fs.readFileSync(__dirname+'/../mapa/mundo.json','utf8')),WP=C.mundoPrep(W),snap=v=>Math.round(v/50)*50;let ok=true;const ver=(c,m)=>{console.log((c?'ok   ':'FALHA ')+m);if(!c)ok=false};
const q=WP.rotaEm(5700),ox=snap(q[0]),oz=snap(q[1]),M=C.mapaCampanha({real:{wp:WP,cx:ox,cz:oz},half:100});
const S=CampSim({half:100,seed:3,obst:M.obst,casas:M.casas});
// a casa de dois andares mais perto do centro, sem infectados dentro
let hi=-1,bd=1e9;M.casas.forEach((c,k)=>{if(!c.andar||c.zumbis||!c.esc)return;const d=Math.hypot(c.x,c.z);if(d<bd){bd=d;hi=k}});const h=S.H[hi];
console.log('casa',M.casas[hi].nome,'a',bd.toFixed(0),'m do centro; postos',h.posts.length,'(em cima',h.posts.filter(p=>p.alto).length+') portas',h.d.length);
const d0=h.d[0];CampSim.company(S,d0.x+d0.nx*14,d0.z+d0.nz*14,Math.atan2(-d0.nx,-d0.nz),3);S.step(.05);
const n=S.garrison(hi);ver(n>=6,'ocupar: '+n+' homens mandados para a casa');
const ev={};let t=0;const run=(sec,f)=>{for(let k=0;k<sec*30;k++){S.step(1/30);t+=1/30;S.events.forEach(e=>{ev[e[0]]=(ev[e[0]]||0)+1;if(f)f(e)});S.events.length=0}};
run(25);const G=[];for(let i=0;i<S.nS;i++)if(S.sgar[i])G.push(i);
G.forEach(i=>{const P=h.posts[S.spost[i]];if(S.sst[i]!==2)console.log('   fora do posto: homem',i,'estágio',S.sst[i],'estado',S.ss[i],'dentro',S.sin[i],'subiu',S.sup[i].toFixed(2),'alto',P.alto,'dist',Math.hypot(P.x-S.sx[i],P.z-S.sz[i]).toFixed(2),'esc',Math.hypot(h.esc[0]-S.sx[i],h.esc[1]-S.sz[i]).toFixed(2))});
const nos=G.filter(i=>S.sst[i]===2).length,cima=G.filter(i=>S.sup[i]>=1).length,altos=G.filter(i=>h.posts[S.spost[i]].alto).length;
ver(nos===G.length,'nos postos em 25 s: '+nos+'/'+G.length);ver(cima===altos&&cima>0,'no andar de cima: '+cima+' (postos de cima '+altos+')');
ver(h.d.every(d=>!d.open),'a porta fechou depois de entrarem ('+(ev[33]||0)+' evento)');
// a companhia se afasta 55 m (sem atirar no bando) e um bando de 30 vem para a casa
{const dx=S.ax-h.x,dz=S.az-h.z,L=Math.hypot(dx,dz);S.order(h.x+dx/L*58,h.z+dz/L*58);run(20)}
for(let k=0;k<30;k++){const a=k/30*6.283,r=26+(k%5);S.addZombie(h.x+Math.cos(a)*r,h.z+Math.sin(a)*r,k%7,ST.Z_CHASE,.4,0)}
const tiros0=S.shots,mort0=S.kills;let arromb=-1;run(80,e=>{if(e[0]===12&&e[3]===2&&arromb<0)arromb=t});
const cima2=G.filter(i=>S.sup[i]>=1&&S.ss[i]<ST.S_DOWN).length;
console.log('  pancadas na porta',ev[34]||0,'| arrombada aos',arromb<0?'—':(arromb-25).toFixed(0)+' s','| abates',S.kills-mort0,'| guarnição de pé',G.filter(i=>S.ss[i]<ST.S_DOWN).length+'/'+G.length,'(em cima '+cima2+')','| perdidos',S.lost);
ver((ev[34]||0)>0,'os infectados bateram na porta');ver(S.kills-mort0>=10,'a guarnição e a companhia mataram '+(S.kills-mort0));
// Reunir: descem, abrem a porta e saem
S.rejoin();run(30);const dentro=G.filter(i=>S.sin[i]&&S.ss[i]<ST.S_DOWN).length,gar=G.filter(i=>S.sgar[i]).length;
ver(dentro===0&&gar===0,'Reunir: todos fora da casa em 30 s (dentro '+dentro+', ainda na guarnição '+gar+')');
console.log(ok?'tudo certo':'HÁ FALHAS');
