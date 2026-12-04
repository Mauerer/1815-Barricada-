// ================= FIGURAS NOVAS: FERIMENTOS, MORTES E AGONIA =================
// Os mesmos dois ferimentos e três mortes do capitão (corpo e mãos livres) e, depois de cair, as três agonias do fuzileiro.
// Cada figura parte do seu repouso e, nos ferimentos, volta a ele. As peças:
//  sargento e pioneiro: a haste (espontão, machado) fica fincada no chão; ferido, ele não larga a haste; morrendo, larga,
//   e ela tomba girando no pé até deitar no chão, com um quique
//  tambor: ferido, as baquetas ficam soltas na mão; morrendo, elas caem no chão; o tambor fica pendurado nele
//  cirurgião: o sabre fica na bainha
const FG_HB={pack:hurtBodies(B_CST,false),nopack:HC},FG_KEY={dano1:'d1',dano2:'d2',morte1:'k1',morte2:'k2',morte3:'k3'};
const fgV=function(a){const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]},fgX=function(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]};
// ponto p (espaço da peça) de uma peça posta em b com eixo a e cima up (como HP/setHeld: y = a, z = up, x = y × z)
function fgLoc(b,a,up,p){const y=fgV(a),d=up[0]*y[0]+up[1]*y[1]+up[2]*y[2],z=fgV([up[0]-d*y[0],up[1]-d*y[1],up[2]-d*y[2]]),x=fgX(y,z);
  return [b[0]+x[0]*p[0]+y[0]*p[1]+z[0]*p[2],b[1]+x[1]*p[0]+y[1]*p[1]+z[1]*p[2],b[2]+x[2]*p[0]+y[2]*p[1]+z[2]*p[2]]}
// hastes no repouso (espaço da figura): o espontão com o pé no chão; o machado com a cabeça no chão e a mão no alto do cabo
const FG_SGP={b:[-.245,0,.11],a:[-.02,1,.01],u:[0,0,1]},FG_PIP={b:[-.235,1.0,.11],a:[0,-1,0],u:[0,0,1]};
// mãos e cotovelos do repouso de cada figura (início e fim dos ferimentos)
const FG_REST={
  sargento:{rh:['f'].concat(fgLoc(FG_SGP.b,FG_SGP.a,FG_SGP.u,[.012,1.12,.012])),lh:['t',.215,-.205,.035],er:[-.3,-.02,-.06,.45],el:[.3,.1,0,0]},
  cirurgiao:{rh:RH_IDLE,lh:LH_IDLE,er:[-.3,.1,0,0],el:EL_IDLE},
  tambor:{rh:['t',-.24,-.0036,.2797],lh:['t',.25,.0464,.1997],er:[-.3,0,.05,.45],el:[.32,0,.02,.45]},
  pioneiro:{rh:['f'].concat(fgLoc(FG_PIP.b,FG_PIP.a,FG_PIP.u,[0,.035,0])),lh:['t',.215,-.205,.035],er:[-.3,0,-.05,.4],el:[.3,.1,0,0]}};
// para onde a haste tomba em cada morte (para longe de onde o corpo cai) e onde as baquetas param no chão [ponto, direção]
// (direções escolhidas medindo a folga entre a haste deitada e o corpo caído no fim de cada morte)
const FG_FALL={k1:[-.866,0,.5],k2:[-.996,0,-.087],k3:[.906,0,.423]};
const FG_STK={k1:[[[-.45,.009,.5],[.3,0,1]],[[.45,.009,.45],[-.45,0,1]]],k2:[[[-.5,.009,.35],[.15,0,1]],[[.52,.009,.08],[-.1,0,1]]],k3:[[[.05,.009,.48],[.6,0,.8]],[[.36,.009,.3],[-.3,0,1]]]};
// o tambor, quando ele bate no chão, escorrega para o chão ao lado dele, deitado de lado (não fica em pé em cima dele nem
// embaixo dele): de costas, ao lado da coxa esquerda; de bruços, ao lado do quadril esquerdo; de lado, na frente da barriga
const FG_DRUM0=HP([.105,-.27,.3],[-.45,1,.25],[.15,-.2,1],'r'),
  FG_DRUMG={k1:[HP([.45,.215,-.18],[1,0,-.1],[0,1,0],'f'),.85,1.2],k2:[HP([.43,.215,.6],[1,0,.12],[0,1,0],'f'),1.3,1.9],k3:[HP([-.66,.215,-.3],[.2,0,1],[0,1,0],'f'),.75,1.05]};
// tombo de uma haste apoiada no pé: ângulo com a vertical ao longo do tempo (barra girando no pé; tabela feita uma vez)
const FG_TOP={};
function fgTopple(Lp,tau){let T=FG_TOP[Lp];if(!T){T=[];let th=.03,w=.6,nb=0;const dt=1/240;
    for(let i=0;i<240*4;i++){T.push(th);w+=1.5*9.8/Lp*Math.sin(th)*dt;th+=w*dt;if(th>=Math.PI/2){th=Math.PI/2;if(nb<2&&w>.5){w=-w*.25;nb++}else w=0}}FG_TOP[Lp]=T}
  const i=Math.max(0,Math.min(T.length-1.001,tau*240)),i0=Math.floor(i);return T[i0]+(T[i0+1]-T[i0])*(i-i0)}
// sem mochila (capitão, cirurgião) o tronco deitado fica mais baixo e as mãos da morte 1 (pontos do tronco, feitos para quem
// tem mochila) entravam no chão: depois que ele assenta, as mãos ficam no chão, embaixo do mesmo ponto
function fgHandsDown(K,t0,h){return K.map(function(q){return q.t>=t0-1e-6&&q.a[0]==='t'?Object.assign({},q,{a:['tg',q.a[1],q.a[2],q.a[3],h]}):q})}
CK1.rh=fgHandsDown(CK1.rh,1.15,.05);CK1.lh=fgHandsDown(CK1.lh,1.15,.05);
// e os cotovelos dobram para fora e para cima (a frente dele, deitado de costas), não para dentro do chão
CK1.er=CK1.er.map(function(q){return q.t>=1.15-1e-6?{t:q.t,v:[-.5,.05,.2,.75],f:q.f}:q});CK1.el=CK1.el.map(function(q){return q.t>=.42-1e-6?{t:q.t,v:[.5,.05,.2,.75],f:q.f}:q});
function fgFillW(L){[L.er,L.el].forEach(function(K){K.forEach(function(k,i){if(!k.v[3]){const n=K.slice(i).find(function(q){return q.v[3]})||K.slice(0,i).reverse().find(function(q){return q.v[3]});if(n)k.v=[n.v[0],n.v[1],n.v[2],0]}})})}
const FG_HL={};
function fgHurt(fk,which){const ck=fk+'|'+which;if(FG_HL[ck])return FG_HL[ck];
  const C=HURT_C[which][0],T=HURT_C[which][1],key=FG_KEY[which],die=key[0]==='k',R=FG_REST[fk],hold=fk==='sargento'||fk==='pioneiro',n=C.er.length;
  const sw=function(K,from,to){return K.map(function(q){return q.a===from?{t:q.t,a:to,f:q.f,arc:q.arc}:q})};
  let rh=sw(C.rh,RH_IDLE,R.rh),lh=sw(C.lh,LH_IDLE,R.lh),er=C.er.map(function(q,i){return i===0||(!die&&i===n-1)?{t:q.t,v:R.er,f:0}:q}),
    el=C.el.map(function(q,i){return q.v===EL_IDLE||i===0||(!die&&i===C.el.length-1)?{t:q.t,v:R.el,f:q.f}:q});
  if(hold&&!die){rh=[{t:0,a:R.rh,f:0},{t:T,a:R.rh,f:0}];er=[{t:0,v:R.er,f:0},{t:T,v:R.er,f:0}]}   // ferido, não larga a haste
  const L=capHurt(FG_HB[fk==='cirurgiao'?'nopack':'pack'][key],T,HEADS[key],{rh:rh,lh:lh,er:er,el:el});
  L.mus=[{t:0,m:GUARD_M,f:0}];L.fk=fk;L.which=which;L.T=T;L.die=die;L.rel=die?C.rh[1].t:1e9;L.fall=FG_FALL[key]||[-1,0,0];L.sticks=FG_STK[key]||FG_STK.k1;fgFillW(L);
  return FG_HL[ck]=L}
// agonia: a do fuzileiro, começando na última pose da morte da figura
const FG_AL={};
// a agonia 2 do fuzileiro usa pontos do chão (mãos) e deslocamentos do corpo medidos com ele caído virado 0,35 rad para a
// direita (ele parte da guarda de baioneta); as figuras caem de frente: gira tudo isso em volta da raiz caída
function fgAgO(o,phi,cx,cz){const c=Math.cos(phi),sn=Math.sin(phi),R=function(x,z){return [cx+(x-cx)*c+(z-cz)*sn,cz-(x-cx)*sn+(z-cz)*c]};
  const mapA=function(K){return K.map(function(q){if(q.a[0]!=='f')return q;const p=R(q.a[1],q.a[3]);return Object.assign({},q,{a:['f',p[0],q.a[2],p[1]]})})};
  return Object.assign({},o,{rh:mapA(o.rh),lh:mapA(o.lh),body:o.body.map(function(q){if(!q.d||(q.d.px===undefined&&q.d.rz===undefined))return q;
    const x=q.d.px||0,z=q.d.rz||0;return Object.assign({},q,{d:Object.assign({},q.d,{px:x*c+z*sn,rz:-x*sn+z*c})})})})}
function fgAgony(fk,which){const ck=fk+'|'+which;if(FG_AL[ck])return FG_AL[ck];const K=fgHurt(fk,which),A=AGONY[which],L=agony(K,which==='morte2'?fgAgO(A.L.o,.35,0,.64):A.L.o);
  L.fk=fk;L.which=which;L.T=AG_T;L.die=true;L.ag=true;L.rel=0;L.fall=K.fall;L.sticks=K.sticks;
  // sem mochila, deitado de costas: os cotovelos apontam para fora e um pouco para cima (os polos do fuzileiro os punham no chão)
  if(fk==='cirurgiao'&&which==='morte1'){L.erP=[{t:0,v:[-.5,.05,.2,1],f:0},{t:2.2,v:[-1,-.45,.15,1]},{t:AG_T,v:[-1,-.45,.15,1],f:0}];L.elP=[{t:0,v:[.5,.05,.2,1],f:0},{t:2.2,v:[1,-.45,.15,1]},{t:AG_T,v:[1,-.45,.15,1],f:0}]}
  return FG_AL[ck]={ph:A.ph,L:L}}
const FG_TV=new THREE.Vector3(),FG_TV2=new THREE.Vector3(),FG_TA=new THREE.Vector3(),FG_TB=new THREE.Vector3();
function fgPoint(p,out){return anchor(['f',p[0],p[1],p[2]],out)}
function fgHurtItems(u,L,t,post){const fk=L.fk;
  if(fk==='sargento'||fk==='pioneiro'){if(post)return;if(fk==='sargento')setHeld(u.items.pistola,hpRes(P_TUCK));
    const P=fk==='sargento'?FG_SGP:FG_PIP,len=fk==="sargento"?LowPoly.SPONT.len:LowPoly.AXE.len,h=L.fall,tau=L.ag?9:L.die?t-L.rel:-1,th=tau<0?0:fgTopple(len,tau),c=Math.cos(th),sn=Math.sin(th);
    const k=fgV(fgX([0,1,0],h)),q=sm(0,.6,th),up=fgV([P.u[0]*(1-q)+k[0]*q,P.u[1]*(1-q)+k[1]*q,P.u[2]*(1-q)+k[2]*q]),s0=fgV(P.a);
    if(fk==='sargento'){const d=fgV([c*s0[0]+sn*h[0],c*s0[1],c*s0[2]+sn*h[2]]);fgHold(u,'lanca',[P.b[0],P.b[1]+.018*sn,P.b[2]],d,up,'f')}
    else{const pv=[P.b[0]+s0[0]*len,P.b[1]+s0[1]*len-.05*sn,P.b[2]+s0[2]*len],d=fgV([-c*s0[0]+sn*h[0],-c*s0[1],-c*s0[2]+sn*h[2]]);
      fgHold(u,'machado',[pv[0]+d[0]*len,pv[1]+d[1]*len,pv[2]+d[2]*len],[-d[0],-d[1],-d[2]],up,'f')}
    return}
  if(fk==='cirurgiao'){if(!post){setHeld(u.items.sabre,hpRes(S_SHEATH));scabSet(u,S_SHEATH,LowPoly.SCAB.sabre,u.items.sabre)}return}
  if(fk!=='tambor')return;
  if(!post){setHeld(u.items.espada,hpRes(S_SHEATH));scabSet(u,S_SHEATH,LowPoly.SCAB.espada,u.items.espada);const G=FG_DRUMG[FG_KEY[L.which]],w=G?(L.ag?1:sm(G[1],G[2],t)):0;
    if(w<=0)setHeld(u.items.tambor,hpRes(FG_DRUM0));else{const a=hpRes(FG_DRUM0).slice(),b=hpRes(G[0]);setHeld(u.items.tambor,a.map(function(v,i){return v+(b[i]-v)*w}))}
    return}
  // baquetas: apontadas para a pele (como no repouso); feridas, soltas na mão; morrendo, caem no chão
  const D=u.items.tambor.matrix.elements,tip=function(i,out){return fgPt(u,'tambor',i?.045:-.035,.19,i?-.02:.01,out)};
  [[u.items.bqD,u.RA,-.35,.5],[u.items.bqE,u.LA,.25,.6]].forEach(function(q,i){const o=q[0],arm=q[1];if(!o)return;fgHand(arm,FG_P);
    tip(i,FG_TV).sub(FG_P).normalize();fgStickLoose(arm,q[3],q[2],FG_TV2);
    if(!L.die){const wl=sm(0,.15,t)*(1-sm(L.T-.4,L.T,t));FG_D.copy(FG_TV).multiplyScalar(1-wl).addScaledVector(FG_TV2,wl).normalize();fgStickSet(o,FG_P,FG_D);return}
    const s=L.ag?1:Math.max(0,Math.min(1,(t-L.rel)/.45)),g=L.sticks[i],w=sm(0,.12,t-L.rel+.12);
    FG_D.copy(FG_TV).multiplyScalar(1-w).addScaledVector(FG_TV2,w).normalize();
    if(s<=0){fgStickSet(o,FG_P,FG_D);return}
    fgPoint(g[0],FG_TA);fgPoint([g[0][0]+g[1][0],g[0][1]+g[1][1],g[0][2]+g[1][2]],FG_TB).sub(FG_TA).normalize();
    const s2=s*s;FG_P.lerp(FG_TA,s2);FG_D.multiplyScalar(1-s).addScaledVector(FG_TB,s).normalize();fgStickSet(o,FG_P,FG_D)})}
// chão: pés, canelas, joelhos e coxas (e as costas da mochila, com as ferramentas do pioneiro) não afundam mais que 1,5 cm:
// se afundam, a raiz sobe. Pontos no espaço de cada osso (relativos à posição de repouso dele)
const FG_GP={knee:[[0,0,.075],[0,-.2,.065],[0,-.38,.06],[0,-.15,-.065],[0,-.35,-.055],[0,-.49,-.073],[0,-.49,.05],[.045,-.49,.05],[-.045,-.49,.05],[0,-.49,.176]],
  hip:[[0,-.2,-.085],[0,-.35,-.07],[0,-.3,.08]],pack:[[.15,.1,-.289],[-.15,.1,-.289],[.15,.45,-.289],[-.15,.45,-.289]],
  apron:[[0,-.18,.12],[.06,-.3,.125],[-.06,-.3,.125],[0,-.44,.13]],   // avental do pioneiro (na frente da coxa)
  pio:[[0,-.191,-.332],[0,.027,-.322],[-.064,.26,-.329],[.064,.26,-.329],[-.124,.363,-.284],[.172,.363,-.284],[.19,.561,-.295],[-.251,.209,-.299],[.251,.209,-.299]]};
const FGM=new THREE.Matrix4(),FGM2=new THREE.Matrix4(),FGP=new THREE.Vector3();
function groundClamp(u,extra,hipEx){u.root.updateMatrix();let mn=1e9;
  const chk=function(M,pts){for(let i=0;i<pts.length;i++){FGP.set(pts[i][0],pts[i][1],pts[i][2]).applyMatrix4(M);if(FGP.y<mn)mn=FGP.y}};
  [u.LL,u.RL].forEach(function(G){G.hip.updateMatrix();G.knee.updateMatrix();FGM.multiplyMatrices(u.root.matrix,G.hip.matrix);chk(FGM,FG_GP.hip);if(hipEx)chk(FGM,hipEx);FGM2.multiplyMatrices(FGM,G.knee.matrix);chk(FGM2,FG_GP.knee)});
  if(extra){u.torso.updateMatrix();FGM.multiplyMatrices(u.root.matrix,u.torso.matrix);extra.forEach(function(e){chk(FGM,e)})}
  if(mn<-.015){u.root.position.y+=-.015-mn;u.root.updateMatrix()}}
// os ferimentos, as mortes e as agonias do fuzileiro e do capitão também usam o chão firme (na morte 1 os pés afundavam)
[HD1,HD2,HK1,HK2,HK3].forEach(function(L){L.gc=[FG_GP.pack]});['morte1','morte2','morte3'].forEach(function(k){AGONY[k].L.gc=[FG_GP.pack]});[CD1,CD2,CK1,CK2,CK3].forEach(function(L){L.gc=[]});
function runFig(u,L,t,now){const SP=standParams(now),IB=SP.body,idleArr=BKEYS.map(function(k){return IB[k]!==undefined?IB[k]:(k==='ry'?RY:0)});
  const bv=herm(L.body,t,function(i){const b=L.body[i].b;return b==='idle'?idleArr:BKEYS.map(function(k){return b[k]!==undefined?b[k]:(k==='ry'?RY:0)})}),b={};BKEYS.forEach(function(k,i){b[k]=bv[i]});
  if(L.fx)L.fx(b,t);b.hx=0;b.hy=0;b.hz=0;setBody(u,b);
  groundClamp(u,L.fk==='cirurgiao'?null:L.fk==='pioneiro'?[FG_GP.pack,FG_GP.pio]:[FG_GP.pack],L.fk==='pioneiro'?FG_GP.apron:null);
  if(!L.ag){u.LA.sh.position.y+=SP.shL[0];u.LA.sh.position.z+=SP.shL[1];u.RA.sh.position.y+=SP.shR[0];u.RA.sh.position.z+=SP.shR[1]}
  if(u.shako)u.shako.matrix.identity();fBegin(u);
  fgHurtItems(u,L,t,false);
  const rh=herm(L.rh,t,function(i){const p=anchor(L.rh[i].a,FV[3]);return [p.x,p.y,p.z]});H1.set(rh[0],rh[1],rh[2]);
  const lh=herm(L.lh,t,function(i){const p=anchor(L.lh[i].a,FV[3]);return [p.x,p.y,p.z]});H2.set(lh[0],lh[1],lh[2]);
  const er=herm(L.er,t,function(i){return L.er[i].v}),el=herm(L.el,t,function(i){return L.el[i].v});
  const erp=L.erP?herm(L.erP,t,function(i){return L.erP[i].v}):null,elp=L.elP?herm(L.elP,t,function(i){return L.elP[i].v}):null;
  ikN(u.RA,H1,-1,er,Math.max(0,er[3]),erp?FV[0].set(erp[0],erp[1],erp[2]):null,erp?Math.max(0,Math.min(1,erp[3])):0);
  ikN(u.LA,H2,1,el,Math.max(0,el[3]),elp?FV[1].set(elp[0],elp[1],elp[2]):null,elp?Math.max(0,Math.min(1,elp[3])):0);
  fgHurtItems(u,L,t,true);
  const h=herm(L.head,t,function(i){const k=L.head[i];return k.ang==='idle'?[IB.hx||0,IB.hy||0,IB.hz||0]:headAngles(k)});u.head.rotation.set(h[0],h[1],h[2])}
// um ciclo de ferimento/morte (+ agonia) no tempo lt depois do golpe; devolve o rótulo
function poseFigHurt(u,which,lt,now){const L=fgHurt(u.fk,which);
  if(L.die&&lt>L.T){const A=fgAgony(u.fk,which),a=lt-L.T;runFig(u,A.L,Math.min(a,AG_T),now);return a<AG_T-1.2?A.ph:''}
  runFig(u,L,lt,now);return HURT_PH[which]}
