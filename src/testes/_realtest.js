// teste do mundo real em Node: gera janelas ao longo da rota, mede o tempo e confere erros e a repetição entre janelas
const C=require('./cenario.js'),fs=require('fs'),crypto=require('crypto');
const W=JSON.parse(fs.readFileSync(__dirname+'/../mapa/mundo.json','utf8'));
let t=Date.now();const WP=C.mundoPrep(W);console.log('prep',Date.now()-t,'ms; vias',WP.roads.length,'bosques',WP.woods.length,'marcos',WP.marcos.length,'nucleos',WP.nuc.length,'rota',Math.round(WP.total),'camp',WP.camp.x|0,WP.camp.z|0,'s',WP.camp.s);
const cnt={};WP.marcos.forEach(m=>cnt[m.t]=(cnt[m.t]||0)+1);console.log(cnt);
if(process.env.FIC){t=Date.now();const M=C.mapaCampanha();const h=crypto.createHash('md5');M.chunks.forEach(c=>h.update(Buffer.from(new Float32Array(c.P).buffer)));console.log('ficticio',Date.now()-t,'ms',M.chunks.length,M.obst.length,M.casas.length,M.erros.length,h.digest('hex'))}
const snap=v=>Math.round(v/50)*50;
const S=(process.env.S||'0,400,1500,3100,4200,5700,7400,9700').split(',').map(Number);
for(const s of S){const q=WP.rotaEm(s),cx=snap(q[0]),cz=snap(q[1]);t=Date.now();const M=C.mapaCampanha({real:{wp:WP,cx,cz}});const t1=Date.now()-t;t=Date.now();const D=process.env.PINTA?M.pinta(2048):null;const t2=Date.now()-t;
  let tri=0;M.chunks.forEach(c=>tri+=c.P.length/9);M.casas.forEach(c=>tri+=c.roof.P.length/9);
  console.log('s',s,'centro',cx,cz,'| gera',t1,'ms pinta',t2,'ms | pedaços',M.chunks.length,'tri',Math.round(tri/1000)+'k','obst',M.obst.length,'casas',M.casas.length,'campos',M.fields.length,'bandos',M.hordes.length,M.hordes.reduce((a,h)=>a+h[2],0),'banq',M.feasts.length,'lug',M.lugares.map(l=>l[0]).join('; ').slice(0,90),'| erros',M.erros.length,M.erros.slice(0,4).join(' / '))}
// repetição: duas janelas deslocadas 50 m devem ter as mesmas casas e obstáculos na zona comum
{const q=WP.rotaEm(Number(process.env.SR||3100)),cx=snap(q[0]),cz=snap(q[1]),A=C.mapaCampanha({real:{wp:WP,cx,cz}}),B=C.mapaCampanha({real:{wp:WP,cx:cx+50,cz:cz-50}});
  const kc=(M,ox,oz)=>new Set(M.casas.map(c=>c.key)),ka=kc(A),kb=kc(B);let both=0;ka.forEach(k=>{if(kb.has(k))both++});
  const inC=(x,z)=>Math.abs(x-cx)<120&&Math.abs(z-cz)<120&&Math.abs(x-cx-50)<120&&Math.abs(z-cz+50)<120;
  const ko=(M,ox,oz)=>{const s=new Set();M.obst.forEach(o=>{const x=o.x+ox,z=o.z+oz;if(inC(x,z))s.add(Math.round(x*10)+'_'+Math.round(z*10))});return s},oa=ko(A,cx,cz),ob=ko(B,cx+50,cz-50);let so=0;oa.forEach(k=>{if(ob.has(k))so++});
  const hc=(M,ox,oz)=>{const s=new Set();M.casas.forEach(c=>{if(inC(c.x+ox,c.z+oz))s.add(c.key)});return s},ha=hc(A,cx,cz),hb=hc(B,cx+50,cz-50);let sh=0;ha.forEach(k=>{if(hb.has(k))sh++});
  console.log('repetição: casas na zona comum',ha.size,hb.size,'iguais',sh,'| obstáculos',oa.size,ob.size,'iguais',so)}
