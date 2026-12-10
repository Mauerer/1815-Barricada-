// v103 (Node): O FOGO POR FILEIRAS e A RETAGUARDA. A companhia de verdade (87 homens, duas fileiras) parada em linha contra hordas
// grandes pela frente (50, 120, 200 infectados) e uma de 80 por trás; mede baixas, abates, infectados que sobram, o primeiro tiro,
// as salvas (eventos 74), quanto tempo houve gente recarregando de joelho e quanto tempo a linha passou com a fileira da vez sem
// ninguém carregado. Uso: SIM=caminho node rel/tfileiras103.js [caso]
const C=require(process.env.SIM||'../boneco/camp_sim.js'),ST=C.ST;
function cia(seed){const S=C({half:160,seed:seed||7,obst:[],casas:[],ammo:4000});C.company(S,0,20,Math.PI,8);S.setDiv(2);S.setForm('linha');S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}S.fire=true;if(process.env.FFP&&S.ffp)Object.assign(S.ffp,JSON.parse(process.env.FFP));return S}
// uma horda que vem andando até a companhia (como as ondas de Hougoumont): cada um para um ponto da linha; quem vê um homem ataca
function carga(S,n,W,z0,P){let r=9871;const R=()=>{r=(r*16807)%2147483647;return r/2147483647};for(let k=0;k<n;k++){const x=(R()-.5)*W,z=-z0-R()*P,zi=S.addZombie(x,z,k%6,ST.Z_WALK,0,0);if(zi>=0){S.zix[zi]=(R()-.5)*30;S.ziz[zi]=19;S.zit[zi]=120;S.zsur[zi]=1;S.ztg[zi]=-1;S.zth[zi]=1+R()*2;S.zf[zi]=Math.atan2(S.zix[zi]-x,19-z)}}}
function horda(S,n,fn){let r=4321;const R=()=>{r=(r*16807)%2147483647;return r/2147483647};for(let k=0;k<n;k++){const p=fn(R);const z=S.addZombie(p[0],p[1],k%6,ST.Z_CHASE,0,0);if(z>=0){S.ztg[z]=-1;S.zth[z]=0}}}
function roda(S,T){const M={primeiroTiro:-1,tiros:0,salvas:0,abates:0,caidos:0,mortos:0,fugas:0,joelhoS:0,ffS:0,infectadosVivos:0,t:0};let t=0;
  for(let k=0;k<T*20;k++){S.over=false;S.step(.05);t+=.05;
    S.events.forEach(e=>{const c=e[0];if(c===1||c===9){M.tiros++;if(M.primeiroTiro<0)M.primeiroTiro=+t.toFixed(1)}if(c===2)M.abates++;if(c===10)M.caidos++;if(c===57&&e[4]===1)M.fugas++;if(c===74)M.salvas++});S.events.length=0;
    if(S.sajo)for(let i=0;i<S.nS;i++)if(S.sajo[i])M.joelhoS+=.05;if(S.ffon&&S.ffon[16])M.ffS+=.05;
    let zv=0;for(let q=0;q<S.nZ;q++)if(S.zs[q]<ST.Z_DYING)zv++;if(!zv)break}
  let mortos=0;for(let i=0;i<S.nS;i++)if(S.ss[i]>=ST.S_DYING)mortos++;let zv=0;for(let q=0;q<S.nZ;q++)if(S.zs[q]<ST.Z_DYING)zv++;M.mortos=mortos;M.infectadosVivos=zv;M.t=+t.toFixed(1);M.joelhoS=+M.joelhoS.toFixed(0);M.ffS=+M.ffS.toFixed(0);return M}
const casos={
  frente50:S=>horda(S,50,R=>[(R()-.5)*60,-10-R()*25]),
  frente120:S=>horda(S,120,R=>[(R()-.5)*70,-10-R()*35]),
  frente200:S=>horda(S,200,R=>[(R()-.5)*80,-10-R()*45]),
  tras80:S=>horda(S,80,R=>[(R()-.5)*50,50+R()*25]),
  carga80:S=>carga(S,80,70,30,40),carga150:S=>carga(S,150,80,30,50),carga250:S=>carga(S,250,90,30,60)};
const so=process.argv[2],SEEDS=(process.env.SEEDS||'7').split(',').map(Number);
for(const nm in casos){if(so&&nm!==so)continue;const A=[];for(const sd of SEEDS){const S=cia(sd);casos[nm](S);A.push(roda(S,+(process.env.T||90)))}
  const m={};for(const k in A[0])m[k]=+(A.reduce((s,M)=>s+M[k],0)/A.length).toFixed(1);console.log(nm.padEnd(10),JSON.stringify(m))}
