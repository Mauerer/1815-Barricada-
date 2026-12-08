// v90 (no Node): AUDITORIA DA IA DOS SOLDADOS. Cinco cenários de combate (horda pela frente, pelo flanco, por trás, emboscada na
// coluna em marcha, cerco) e métricas de comportamento: quem fica parado carregado com infectado perto, quem recarrega com o
// infectado em cima, quanto demora a primeira reação, baixas e abates
const CampSim=require('../boneco/camp_sim.js'),ST=CampSim.ST;
function cia(form,o){const S=CampSim(Object.assign({half:120,seed:7,obst:[],casas:[],ammo:900},o||{}));CampSim.company(S,0,20,Math.PI,2);S.setForm(form||'linha');S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}S.fire=true;return S}
function horda(S,n,fn){let r=1234;const R=()=>{r=(r*16807)%2147483647;return r/2147483647};for(let k=0;k<n;k++){const p=fn(R);const z=S.addZombie(p[0],p[1],k%6,ST.Z_CHASE,0,0);if(z>=0){S.ztg[z]=-1;S.zth[z]=0}}}
function roda(S,T,marcha){const M={ociosoCarregado:0,ociosoVirado:0,recargaColada:0,guardaSemAlvo:0,primeiroTiro:-1,primeiraAmeaca:-1,tiros:0,golpes:0,abates:0,caidos:0,mortos:0,fugas:0,ultimas:0,corridas:0};const n0=S.nS;let t=0;
  const W=new Map();
  for(let k=0;k<T*20;k++){S.over=false;if(marcha)marcha(S,t);S.step(.05);t+=.05;
    S.events.forEach(e=>{const c=e[0];if(c===1||c===9){M.tiros++;if(M.primeiroTiro<0)M.primeiroTiro=+t.toFixed(1)}if(c===2)M.abates++;if(c===10)M.caidos++;if(c===57&&e[4]===1)M.fugas++;if(c===57&&e[4]===2)M.ultimas++});S.events.length=0;
    for(let i=0;i<S.nS;i++){const st=S.ss[i];if(st>=ST.S_PIN||S.kind[i]===1||S.kind[i]===5||S.kind[i]===6||S.kind[i]===7)continue;
      // o infectado mais perto que vem (em perseguição ou atacando)
      let dm=1e9,ang=0;for(let q=0;q<S.nZ;q++){const zs=S.zs[q];if(zs!==ST.Z_CHASE&&zs!==ST.Z_ATK)continue;const dx=S.zx[q]-S.sx[i],dz=S.zz[q]-S.sz[i],d2=dx*dx+dz*dz;if(d2<dm){dm=d2;ang=Math.atan2(dx,dz)}}dm=Math.sqrt(dm);
      if(dm<21&&M.primeiraAmeaca<0)M.primeiraAmeaca=+t.toFixed(1);
      const parado=!S.smv[i];
      if(dm<14&&st===ST.S_FORM&&S.sld[i]&&parado){M.ociosoCarregado+=.05;let df=Math.abs(((ang-S.sf[i])%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);if(df>1.2)M.ociosoVirado+=.05}
      if(dm<3&&st===ST.S_LOAD)M.recargaColada+=.05;
      if(st===ST.S_GUARD&&dm>8)M.guardaSemAlvo+=.05}
    let vivos=0;for(let i=0;i<S.nS;i++)if(S.ss[i]<ST.S_DOWN)vivos++;let zv=0;for(let q=0;q<S.nZ;q++)if(S.zs[q]<ST.Z_DYING)zv++;if(!zv)break}
  let mortos=0,chao=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DYING)mortos++;else if(S.ss[i]===ST.S_DOWN)chao++}let zv=0;for(let q=0;q<S.nZ;q++)if(S.zs[q]<ST.Z_DYING)zv++;
  M.mortos=mortos;M.noChao=chao;M.infectadosVivos=zv;M.t=+t.toFixed(1);for(const k in M)if(typeof M[k]==='number'&&!Number.isInteger(M[k]))M[k]=+M[k].toFixed(1);return M}
const casos={
  frente:()=>{const S=cia('linha');horda(S,40,R=>[(R()-.5)*50,-5-R()*15]);return [S]},
  flanco:()=>{const S=cia('linha');horda(S,40,R=>[35+R()*20,20+(R()-.5)*20]);return [S]},
  tras:()=>{const S=cia('linha');horda(S,40,R=>[(R()-.5)*40,55+R()*20]);return [S]},
  coluna:()=>{const S=cia('coluna');S.gx=0;S.gz=-300;S._og=0;horda(S,40,R=>[18+R()*8,25-R()*45]);return [S,(S,t)=>{}]},
  cerco:()=>{const S=cia('linha');horda(S,60,R=>{const a=R()*Math.PI*2,r=35+R()*15;return [Math.cos(a)*r,20+Math.sin(a)*r]});return [S]}};
const so=process.argv[2];
for(const nm in casos){if(so&&nm!==so)continue;const [S,m]=casos[nm]();const M=roda(S,70,m);console.log(nm.padEnd(7),JSON.stringify(M))}
