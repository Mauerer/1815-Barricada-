// v98 (no Node): OS APERTOS. A companhia em forma passando por lugares estreitos, e o que acontece: quanto demora para todos
// chegarem às vagas, quanto tempo há gente encostada (empurrão), quantas vezes alguém empacou e deu o passo de lado, quanto
// tempo o mais demorado ficou parado longe da vaga, e por qual portão cada um passou (quando há dois).
// Cenários: um portão de 1,8 m num muro; dois portões; um beco de 2,2 m entre duas casas (coluna); dois pelotões em sentidos
// opostos no mesmo beco; campo aberto (para ver se o andar em fila não atrasa onde não há aperto).
// Uso: node rel/taperto98.js [cenários separados por vírgula]; NSEC=8 DIV=2 para a companhia de verdade (87 homens em 2 pelotões);
// SEEDS=11,12,13 para várias sementes (média); SIM=caminho de outro camp_sim.js para comparar
const C=require(process.env.SIM||"../boneco/camp_sim.js"),ST=C.ST;
const muro=(x0,x1,z,h)=>({x:(x0+x1)/2,z:z,hx:(x1-x0)/2,hz:.25,ry:0,h:h||3});
// um muro fino de meio-comprimento L, girado a (radianos) em volta do meio do portão (0, 0); u: o centro dele ao longo do muro
const torto=(u,z0,L,a)=>({x:u*Math.cos(a),z:z0-u*Math.sin(a),hx:L,hz:.25,ry:a,h:3});
const CEN={
  portao:{obst:[muro(-40,-.9,0),muro(.9,40,0)],ini:[0,14,Math.PI],form:'linha',sec:2,ordem:[0,-18,Math.PI]},
  portao_coluna:{obst:[muro(-40,-.9,0),muro(.9,40,0)],ini:[0,16,Math.PI],form:'coluna',sec:2,ordem:[0,-22,Math.PI]},
  dois_portoes:{obst:[muro(-40,-6.9,0),muro(-5.1,7.1,0),muro(8.9,40,0)],ini:[1,14,Math.PI],form:'linha',sec:2,ordem:[1,-18,Math.PI],portoes:[-6,8]},
  beco:{obst:[{x:-4.6,z:0,hx:3.5,hz:7,ry:0,h:5},{x:4.6,z:0,hx:3.5,hz:7,ry:0,h:5},muro(-40,-8.1,7),muro(8.1,40,7)],ini:[0,22,Math.PI],form:'coluna',sec:2,ordem:[0,-24,Math.PI]},
  contramao:{obst:[{x:-4.6,z:0,hx:3.5,hz:7,ry:0,h:5},{x:4.6,z:0,hx:3.5,hz:7,ry:0,h:5},muro(-40,-8.1,7),muro(8.1,40,7),muro(-40,-8.1,-7),muro(8.1,40,-7)],ini:[0,0,0],form:'coluna',sec:2,contramao:true},
  aberto:{obst:[],ini:[0,14,Math.PI],form:'linha',sec:2,ordem:[0,-24,Math.PI]},
  // v100: o portão de 1,8 m no caminho direto e o muro acabando 10 m ao lado (uma passagem larga): a formação larga deve dar a volta
  largo:{obst:[muro(-60,-.9,0),muro(.9,10,0)],ini:[0,14,Math.PI],form:'linha',sec:2,ordem:[0,-18,Math.PI],portoes:[0,14]},
  // v100: o portão de 1,8 m 4 m à esquerda e uma abertura de 20 m 4 m à direita: a linha deve ir pela abertura
  dois_vaos:{obst:[muro(-60,-4.9,0),muro(-3.1,4,0),muro(24,60,0)],ini:[0,14,Math.PI],form:'linha',sec:2,ordem:[0,-18,Math.PI],portoes:[-4,14]},
  // v100: a coluna com um portão de 1,8 m 2 m à esquerda e um de 5 m 5 m à direita: deve ir pelo largo, sem estreitar
  dois_vaos_coluna:{obst:[muro(-60,-2.9,0),muro(-1.1,2.5,0),muro(7.5,60,0)],ini:[0,16,Math.PI],form:'coluna',sec:2,ordem:[0,-22,Math.PI],portoes:[-2,5]},
  // v101: a linha passa ao lado de uma casa (8 x 8 m) que pega a ponta direita dela: quem dá a volta por fora (x > 14) e quem
  // passa por dentro (x < 6)
  casa:{obst:[{x:10,z:0,hx:4,hz:4,ry:0,h:5}],ini:[0,14,Math.PI],form:'linha',sec:2,ordem:[0,-18,Math.PI],portoes:[2,18]},
  // v101: a linha ao longo de um muro comprido (como no cercado do tsim86): o muro passa no meio da linha, ninguém deve ir para o
  // outro lado
  ao_muro:{obst:[muro(4,60,6)],ini:[0,20,Math.PI],form:'linha',sec:2,ordem:[0,-14,Math.PI],portoes:[0,30]},
  // o mesmo portão de 1,8 m num muro fino girado 28 graus (como o de Hougoumont): a grade não o vê pelas corridas retas
  portao_torto:{obst:[torto(-20.45,0,19.55,.28),torto(20.45,0,19.55,.28)],ini:[0,14,Math.PI],form:'linha',sec:2,ordem:[0,-18,Math.PI]},
  portao_torto_coluna:{obst:[torto(-20.45,0,19.55,.28),torto(20.45,0,19.55,.28)],ini:[0,16,Math.PI],form:'coluna',sec:2,ordem:[0,-22,Math.PI]},
};
function roda(nome,c,seed){const S=C({half:80,seed:seed||11,obst:c.obst,casas:[],ammo:900});C.company(S,c.ini[0],c.ini[1],c.ini[2],+(process.env.NSEC||c.sec));if(process.env.DIV)S.setDiv(+process.env.DIV);S.setForm(c.form);S.reslot();
  if(c.contramao){// o pelotão I ao norte do beco, olhando para o sul; o II ao sul, olhando para o norte (o estado-maior longe, a leste);
    // cada um atravessa para o outro lado
    S.ax=S.gx=24;S.az=S.gz=20;S.sel=0;S.order(0,15,Math.PI);S.sax[0]=0;S.saz[0]=15;S.sel=1;S.order(0,-15,0);S.sax[1]=0;S.saz[1]=-15;S.sel=-1;S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}
    for(let k=0;k<10;k++)S.step(.05);S.sel=0;S.order(0,-17,Math.PI);S.sel=1;S.order(0,17,0);S.sel=-1}
  else{for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}for(let k=0;k<10;k++)S.step(.05);S.order(c.ordem[0],c.ordem[1],c.ordem[2])}
  const n=S.nS,dt=.05,M={todos:-1,t90:-1,encostado:0,empacou:0,paradoMax:0,porta:{},tras:0},par=new Float32Array(n),sdt0=new Float32Array(n);let t=0;
  for(let k=0;k<120/dt;k++){const X=Float32Array.from(S.sx),Z=Float32Array.from(S.sz);for(let i=0;i<n;i++)sdt0[i]=S.sdt[i];S.step(dt);t+=dt;S.events.length=0;
    let ok=0;for(let i=0;i<n;i++){const d=Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i]);if(d<1)ok++;
      // andar para trás: a âncora dele (a do pelotão com ordem própria ou a da companhia) andando, o passo contra o rumo dela
      {const k=S.sec[i],ow=k>=0&&S.secOwn[k],mv=ow?S.samv[k]:S.amv,hd=ow?S.shd[k]:S.ahd;if(mv&&isFinite(hd)){const a=(S.sx[i]-X[i])*Math.sin(hd)+(S.sz[i]-Z[i])*Math.cos(hd);if(a<0)M.tras-=a}}
      const v=Math.hypot(S.sx[i]-X[i],S.sz[i]-Z[i])/dt;if(d>1.5&&v<.15){par[i]+=dt;if(par[i]>M.paradoMax)M.paradoMax=par[i]}else par[i]=0;
      if(S.sdt[i]>1.35&&S.sdt[i]<=1.4&&sdt0[i]<=0)M.empacou++;
      if(c.portoes&&(Z[i]>0)!==(S.sz[i]>0)){const g=c.portoes.reduce((a,b)=>Math.abs(S.sx[i]-b)<Math.abs(S.sx[i]-a)?b:a);M.porta[g]=(M.porta[g]||0)+1}}
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const dx=S.sx[j]-S.sx[i];if(dx>.42||dx<-.42)continue;const dz=S.sz[j]-S.sz[i];if(dx*dx+dz*dz<.42*.42)M.encostado+=dt}
    // a âncora (ou as dos pelotões, na contramão) chegou ao destino da ordem
    const anc=c.contramao?[0,1].every(k=>Math.hypot(S.sax[k]-S.secx[k],S.saz[k]-S.secz[k])<.5):Math.hypot(S.ax-S.gx,S.az-S.gz)<.5;
    if(anc&&M.t90<0&&ok>=Math.ceil(n*.9))M.t90=+t.toFixed(1);if(anc&&ok===n){M.todos=+t.toFixed(1);break}}
  if(process.env.DBG&&S._pass)console.log(nome,JSON.stringify(S._pass));M.tras=+(M.tras/n).toFixed(2);M.encostado=+M.encostado.toFixed(1);M.paradoMax=+M.paradoMax.toFixed(1);if(M.todos<0)M.todos='>120 ('+(()=>{let ok=0;for(let i=0;i<n;i++)if(Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])<1)ok++;return ok})()+'/'+n+')';
  return M}
const IDS=(process.argv[2]||Object.keys(CEN).join(',')).split(','),SEEDS=(process.env.SEEDS||'11').split(',').map(Number);
for(const id of IDS){const T=[],P={};let E=0,Pm=0,Em=0,falha=0,Tr=0;for(const sd of SEEDS){const M=roda(id,CEN[id],sd);T.push(typeof M.todos==='number'?M.todos:120);if(typeof M.todos!=='number')falha++;E+=M.encostado;Em+=M.empacou;Tr+=M.tras;Pm=Math.max(Pm,M.paradoMax);for(const g in M.porta)P[g]=(P[g]||0)+M.porta[g]}
  const n=SEEDS.length,med=T.reduce((a,b)=>a+b,0)/n;
  console.log(id.padEnd(14),'| todos nas vagas (s):',med.toFixed(1).padStart(5),SEEDS.length>1?'('+T.map(x=>x.toFixed(1)).join(' ')+')':'','| encostados (s·par):',(E/n).toFixed(1),'| para trás (m/homem):',(Tr/n).toFixed(2),'| empacou:',Em,'| parado mais tempo:',Pm.toFixed(1)+'s',Object.keys(P).length?'| portões: '+JSON.stringify(P):'',falha?'| NÃO CHEGARAM EM 120 s: '+falha:'')}
