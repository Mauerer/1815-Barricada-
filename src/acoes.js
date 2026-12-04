// ================= AÇÕES DAS FIGURAS NOVAS =================
// Usam o sequenciador do capitão (trechos em fila, modos com entrada e laço, troca de ação só quando o movimento em
// curso acaba). Cada trecho ou é do capitão (runOff: sacar, golpes, pistola — o tambor e o cirurgião usam o sabre/a
// espada; o sargento, a pistola) ou é uma linha do tempo das figuras (runAct), que além do corpo, cabeça, mãos e
// cotovelos tem: it = trilhas das peças (pose por chave: HP em qualquer espaço; {tool,h} = ferramenta da mochila do
// pioneiro; {fn} = pose calculada; {id} = nas costas), vis = quando uma peça aparece, straps = alças da mochila à
// mostra, post = depois do IK (baquetas), ev = eventos (pó, tiro), gc = chão firme. S.out guarda o estado da figura
// (o que ela tem na mão, se a mochila está no chão…), e cada modo monta a entrada a partir dele.
// pioneiro: partes da malha que viram peças (mochila, ferramentas), malha à parte (alças) ou pano (avental)
const PIO_PARTS=['alca','mochila','pa','picareta','maco','avental'];let PIO_XC=null;
function PIO_X(){if(!PIO_XC){const x=LowPoly.build('pioneiro',{only:['avental']}).x,t=LowPoly.BONES[1].at,T={};
    Object.keys(x.tools).forEach(function(k){const f=x.tools[k];T[k]={o:[f.o[0]-t[0],f.o[1]-t[1],f.o[2]-t[2]],y:f.y,z:f.z}});PIO_XC={apron:x.apron,tools:T}}return PIO_XC}
const ID9=[0,0,0,0,1,0,0,0,1];
// para testes fora da página (cena.js): toca um modo de uma figura no tempo t (passos em ordem)
function demoSeq(u,modes,mode,t,rest){if(!u._dsq){u._dsq=capSeq();if(!rest)u._dsq.q=[figRest()];u._lt=0}if(u._sm!==mode){u._sm=mode;seqPlay(u._dsq,modes[mode])}
  const dt=Math.max(0,t-u._lt);u._lt=t;const r=seqStep(u._dsq,u,dt,t);u._ev=r.ev;return r.ph}

const fv=function(a){const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]},fx3=function(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]};
// peça com eixo dir e o "fio"/a cabeça virada para onde ela anda girando em volta de ax (golpes)
function SWG(b,dir,ax,sp){const d=fv(dir);return HP(b,d,fx3(fv(ax),d),sp)}
// ---- ferramentas da mochila do pioneiro: a geometria está no espaço do tronco em repouso; cada uma tem um quadro
// (o = ponta do cabo, y = para a cabeça, z = para onde a cabeça bate). Pôr a ferramenta numa pose = levar o quadro até lá.
const TLX=new THREE.Vector3(),TLY=new THREE.Vector3(),TLZ=new THREE.Vector3(),TLM=new THREE.Matrix4(),TLR={};
function basisAt(M,x,y,z,p){const e=M.elements;e[0]=x.x;e[1]=x.y;e[2]=x.z;e[3]=0;e[4]=y.x;e[5]=y.y;e[6]=y.z;e[7]=0;e[8]=z.x;e[9]=z.y;e[10]=z.z;e[11]=0;e[12]=p[0];e[13]=p[1];e[14]=p[2];e[15]=1;return M}
function toolRest(n){if(!TLR[n]){const f=PIO_X().tools[n],y=new THREE.Vector3(f.y[0],f.y[1],f.y[2]).normalize(),z=new THREE.Vector3(f.z[0],f.z[1],f.z[2]);z.addScaledVector(y,-z.dot(y)).normalize();
    const x=new THREE.Vector3().crossVectors(y,z);TLR[n]=basisAt(new THREE.Matrix4(),x,y,z,f.o).invert()}return TLR[n]}
function toolRes(n,v){TLY.set(v[3],v[4],v[5]).normalize();TLZ.set(v[6],v[7],v[8]);TLZ.addScaledVector(TLY,-TLZ.dot(TLY)).normalize();TLX.crossVectors(TLY,TLZ);
  basisAt(TLM,TLX,TLY,TLZ,v).multiply(toolRest(n));const e=TLM.elements;return [e[12],e[13],e[14],e[4],e[5],e[6],e[8],e[9],e[10]]}
// ponto de uma ferramenta: s ao longo do cabo (a partir da ponta), dx/dz para o lado (no espaço da peça)
function toolPt(n,s,dx,dz){const f=PIO_X().tools[n],x=fx3(f.y,f.z);dx=dx||0;dz=dz||0;return [f.o[0]+f.y[0]*s+x[0]*dx+f.z[0]*dz,f.o[1]+f.y[1]*s+x[1]*dx+f.z[1]*dz,f.o[2]+f.y[2]*s+x[2]*dx+f.z[2]*dz]}
function itemVal(u,k){return k.id?ID9:k.fn?k.fn(u):k.tool?toolRes(k.tool,hpRes(k.h)):hpRes(k.h)}
// ---- peças paradas de cada figura no estado st (o que a linha do tempo não mexe)
const AXE_G=HP([-.52,.03,.92],[.36,0,-.93],[-.93,0,-.36],'f');            // machado deitado no chão, à direita (acertado mais adiante)
const PK_G=HP([.34,-.11,.4],[0,0,1],[0,-1,0],'f');                       // mochila deitada no chão, à esquerda, aberta para cima
const PICK_G=HP([-.5,.03,.1],[.25,0,.97],[0,1,0],'f');                     // picareta deitada à direita
const ST_HOLD=[HP([-.17,.1,.148],[.42,.9,.08],[0,0,1]),HP([-.14,.085,.15],[.45,.89,.06],[0,0,1])];   // baquetas no porta-baquetas (cinto do peito)
const STAKE_G=HP([.32,.035,.62],[-.2,0,-1],[0,1,0],'f'),STAKE_P=HP([0,-.12,.62],[0,1,0],[0,0,1],'f');  // estaca deitada / cravada na frente
function fgPassive(u,st){const I=u.items;if(!I)return;
  if(u.fk==='pioneiro'){const down=st==='chao'||st==='cav'||st==='cavP'||st==='con';
    ['mochila','pa','picareta','maco'].forEach(function(g){if(I[g])setHeld(I[g],down?hpRes(PK_G):ID9)});if(u.straps)u.straps.visible=!down;
    if(down||st==='ax')setHeld(I.machado,hpRes(AXE_G));I.estaca.visible=false}
  else if(u.fk==='cirurgiao'){I.atadura.visible=false;I.frasco.visible=false}
  else if(u.fk==='tambor'){setHeld(I.tambor,hpRes(FG_DRUM0));if(st==='espada'){setHeld(I.bqD,hpRes(ST_HOLD[0]));setHeld(I.bqE,hpRes(ST_HOLD[1]))}}
  else if(u.fk==='sargento'){if(st!=='carga')fgHold(u,'lanca',FG_SGP.b,FG_SGP.a,FG_SGP.u,'f')}}
// ---- executor das linhas do tempo das figuras
function runAct(u,L,t,now,S){FC.now=now;const SP=standParams(now),IB=SP.body,idleArr=BKEYS.map(function(k){return IB[k]!==undefined?IB[k]:(k==='ry'?RY:0)});
  const bv=herm(L.body,t,function(i){const b=L.body[i].b;return b==='idle'?idleArr:BKEYS.map(function(k){return b[k]!==undefined?b[k]:(k==='ry'?RY:0)})}),b={};BKEYS.forEach(function(k,i){b[k]=bv[i]});
  if(L.fx)L.fx(b,t);b.hx=0;b.hy=0;b.hz=0;setBody(u,b);if(L.gc)groundClamp(u,L.gc[0],L.gc[1]);
  u.LA.sh.position.y+=SP.shL[0];u.LA.sh.position.z+=SP.shL[1];u.RA.sh.position.y+=SP.shR[0];u.RA.sh.position.z+=SP.shR[1];
  if(u.shako)u.shako.matrix.identity();fBegin(u);
  fgPassive(u,L.st!==undefined?L.st:(S?S.out:null));
  const I=u.items||{},has=function(n){return L.it&&L.it[n]};
  if(u.fk==='cirurgiao'&&!has('sabre')){setHeld(I.sabre,hpRes(S_SHEATH));scabSet(u,S_SHEATH,LowPoly.SCAB.sabre,I.sabre)}
  if(u.fk==='tambor'&&!has('espada')){setHeld(I.espada,hpRes(S_SHEATH));scabSet(u,S_SHEATH,LowPoly.SCAB.espada,I.espada);if(!has('tambor'))setHeld(I.tambor,hpRes(FG_DRUM0))}
  if(u.fk==='sargento'&&!has('pistola'))setHeld(I.pistola,hpRes(P_TUCK));
  if(L.it)for(const n in L.it){const K=L.it[n],o=u.items[n];if(o)setHeld(o,herm(K,t,function(i){return itemVal(u,K[i])}))}
  if(L.vis)for(const n in L.vis){const o=u.items[n];if(o)o.visible=L.vis[n].some(function(r){return t>=r[0]&&t<r[1]})}
  if(L.straps&&u.straps)u.straps.visible=L.straps(t);
  if(L.pre)L.pre(u,t,now);
  const rh=herm(L.rh,t,function(i){const p=anchor(L.rh[i].a,FV[3]);return [p.x,p.y,p.z]});H1.set(rh[0],rh[1],rh[2]);
  const lh=herm(L.lh,t,function(i){const p=anchor(L.lh[i].a,FV[3]);return [p.x,p.y,p.z]});H2.set(lh[0],lh[1],lh[2]);
  const er=herm(L.er,t,function(i){return L.er[i].v}),el=herm(L.el,t,function(i){return L.el[i].v});
  const erp=L.erP?herm(L.erP,t,function(i){return L.erP[i].v}):null,elp=L.elP?herm(L.elP,t,function(i){return L.elP[i].v}):null;
  ikN(u.RA,H1,-1,er,Math.max(0,er[3]),erp?FV[0].set(erp[0],erp[1],erp[2]):null,erp?Math.max(0,Math.min(1,erp[3])):0);
  ikN(u.LA,H2,1,el,Math.max(0,el[3]),elp?FV[1].set(elp[0],elp[1],elp[2]):null,elp?Math.max(0,Math.min(1,elp[3])):0);
  if(L.tf)toolFollow(u,L,t);if(L.gf)gripFix(u,L,t);
  if(L.post)L.post(u,t,now);
  const h=herm(L.head,t,function(i){const k=L.head[i];return k.ang==='idle'?[IB.hx||0,IB.hy||0,IB.hz||0]:headAngles(k)});u.head.rotation.set(h[0],h[1],h[2])}
// ferramenta na mão (L.gf = [[peça, t0, t1, 'rl' | 'r' | 'l'], ...]): se o braço não alcançou o alvo, a peça vai para onde a
// mão ficou (com as duas mãos, gira e desloca para que as duas pegadas caiam nas duas mãos): nunca mão solta no ar
const GFQ=new THREE.Quaternion(),GFV=[0,1,2,3,4,5].map(function(){return new THREE.Vector3()});
function gripFix(u,L,t){for(const g of L.gf){if(t<g[1]||t>g[2])continue;const o=u.items[g[0]];if(!o)continue;
    const fd=g[4]||0,w=fd>0?Math.min(1,(t-g[1])/fd+(g[1]<=0?1:0),(g[2]-t)/fd+(g[2]>=L.T?1:0)):1;if(w<=0)continue;
    const Ar=fgHand(u.RA,GFV[0]),Al=fgHand(u.LA,GFV[1]);
    if(g[3]==='rl'){const v0=GFV[2].subVectors(H2,H1),v1=GFV[3].subVectors(Al,Ar);if(v0.lengthSq()<1e-8||v1.lengthSq()<1e-8)continue;
      GFQ.setFromUnitVectors(v0.normalize(),v1.normalize());GFQ.slerp(GFV.q0||(GFV.q0=new THREE.Quaternion()),1-w);
      const P0=GFV[4].copy(H1).lerp(Ar,w);o.position.sub(H1).applyQuaternion(GFQ).add(P0);o.quaternion.premultiply(GFQ)}
    else{const A=g[3]==='r'?Ar:Al,T=g[3]==='r'?H1:H2;o.position.addScaledVector(GFV[4].subVectors(A,T),w)}
    o.updateMatrix()}}
// trecho de figura: L tocada de 0 a T (rev = de trás para a frente, para desfazer o que a entrada fez)
function aSeg(L,o){o=o||{};const T=L.T,seg=cSeg(L,o.rev?T/(o.slow||1):T,Object.assign({run:runAct,ph:L.ph||''},o));if(o.rev){const k=o.slow||1;seg.map=function(s){return Math.max(0,T-s*k)};
    if(L.ev&&!o.ev)seg.ev=[]}else if(L.ev&&!o.ev)seg.ev=L.ev;return seg}
// ---- interromper um trecho longo (o socorro dura 11 s): em vez de esperar o fim, mistura a pose de onde parou com a do fim
// do trecho em d segundos (rotações em slerp); as peças na mão somem no meio do caminho (voltam para a bolsa)
function poseSnap(u,A){A=A||{q:[],p:[],o:[],v:[]};const O=u.bones.concat(Object.keys(u.items||{}).map(function(k){return u.items[k]}),u.musket?[u.musket]:[]);
  O.forEach(function(o,i){(A.q[i]=A.q[i]||new THREE.Quaternion()).copy(o.quaternion);(A.p[i]=A.p[i]||new THREE.Vector3()).copy(o.position);A.o[i]=o;A.v[i]=o.visible});A.o.length=O.length;return A}
function poseMix(u,A,s){A.o.forEach(function(o,i){o.quaternion.slerp(A.q[i],1-s);o.position.lerp(A.p[i],1-s);if(s<.45)o.visible=A.v[i];o.updateMatrix()})}
function cutSeg(L,t0,d,out){const A={q:[],p:[],o:[],v:[]},ph=typeof L.ph==='function'?L.ph(t0):L.ph||'';
  return cSeg({T:d,pat:L.pat},d,{out:out,ph:ph,run:function(u,Lx,t,now,S){runAct(u,L,t0,now,S);poseSnap(u,A);runAct(u,L,L.T,now,S);poseMix(u,A,sm(0,d,t))},
    pb:function(s){return [t0,L.T,sm(0,d,s)]}})}
// repouso de cada figura (o de pé de sempre) e um trecho parado de duração d
function figRest(){return cSeg(null,1e9,{run:function(u,L,t,now){poseFig(u,now,'idle')},map:function(){return 0},hold:true,rest:true,out:null})}
function figHold(L,d,ph,out){return cSeg(L,d,{run:runAct,map:function(){return L.T},hold:true,out:out,ph:ph||''})}
function csx(seg,out){seg.out=out;return seg}
// ================= SARGENTO =================
// Pistola: ele não larga o espontão: passa-o para a mão esquerda (o pé no chão, ao lado do pé esquerdo) e com a direita
// faz o tiro do capitão (saca da faixa, engatilha, aponta, fogo). Para recarregar a mão esquerda segura a pistola: o
// espontão fica encostado no ombro, preso na dobra do braço esquerdo; no fim a mão esquerda volta para a haste.
// Espontão: cruza o corpo e abaixa para a carga (guarda como a de baioneta, com o pé esquerdo à frente) e estoca como
// um pique: recua a haste, avança o corpo num passo e a mão de trás empurra a haste, que corre pela mão da frente até as
// duas quase se encontrarem; depois puxa de volta (uma vez no peito, outra mais alta, no rosto).
const SGV=[0,1,2,3,4,5,6].map(function(){return new THREE.Vector3()});
const SGR=FG_REST.sargento,SG_DIR=fv([.097,.138,.986]),SG_B=[-.3,.98,-.7];
function SGP(dz,up,dx){const d=fv([SG_DIR[0]+(dx||0),SG_DIR[1]+(up||0),SG_DIR[2]]);return HP([SG_B[0]+SG_DIR[0]*dz,SG_B[1]+SG_DIR[1]*dz,SG_B[2]+SG_DIR[2]*dz],d,[0,1,0],'f')}
const SG_ORD={h:HP(FG_SGP.b,FG_SGP.a,FG_SGP.u,'f')},SG_RHO=['o','lanca',.012,1.12,.012];
// carga: as mãos mandam e a haste passa pelas duas (a de trás a .55 m do pé da haste). Na guarda a direita fica na frente do
// quadril direito e a esquerda 45 cm à frente na haste, apontada ao peito do inimigo; o braço de trás dobra para trás e
// para baixo, o da frente estica para a frente; nada de mão perto do ombro nem de cotovelo para cima.
const SG_GR=.55,SGd=fv([.17,.3,1.82]),SGd2=fv([.17,.66,1.82]),SG_R0=[-.17,.95,.08];
const vadd=function(a,d,k){return [a[0]+d[0]*k,a[1]+d[1]*k,a[2]+d[2]*k]},fA=function(p){return ['f',p[0],p[1],p[2]]};
const SG_L0=vadd(SG_R0,SGd,.45),SG_RH=fA(SG_R0),SG_LH=fA(SG_L0);
const SG_GER=[-.38,.1,-.06,.7],SG_GEL=[.16,.1,.2,.35];
// a haste passa pelo punho do lado oposto ao cotovelo (o punho fecha em volta dela e o antebraço chega de lado), nunca
// pelo eixo do antebraço
function sgFist(arm,H,d,k,out){const E=SGV[3].copy(arm.el.position).applyQuaternion(arm.sh.quaternion).add(arm.sh.position).sub(H);
  E.addScaledVector(d,-E.dot(d));const l=E.length();return out.copy(H).addScaledVector(E,l>1e-4?-k/l:0)}
function sgShaft(u){const R0=fgHand(u.RA,SGV[0]),L0=fgHand(u.LA,SGV[1]),d=SGV[2].subVectors(L0,R0).normalize(),
    R=sgFist(u.RA,R0,d,.045,SGV[5]),L=sgFist(u.LA,L0,d,.03,SGV[6]);d.subVectors(L,R).normalize();R.addScaledVector(d,-SG_GR);
  fgHold(u,'lanca',[R.x,R.y,R.z],[d.x,d.y,d.z],[0,1,0],'t')}
const SG_CHARGE={T:1.1,ph:'Espontão: em guarda',
  body:[{t:0,b:'idle',f:0},{t:.35,b:BP({tx:.02,ty:-.05},B_CST)},{t:.72,b:BP({yaw:-.15,ty:-.1,tx:.05,lhx:-.18,lkx:.16,rhx:.1,rkx:.12})},{t:1.1,b:B_GUARD,f:0}],
  it:{lanca:[{t:0,h:SG_ORD.h,f:0},{t:.35,h:HP([-.245,.12,.11],[-.02,1,.01],[0,0,1],'f')},{t:.72,h:HP([-.28,.72,-.12],[.25,.75,.6],[0,1,0],'f')},{t:1.1,h:HP(vadd(SG_R0,SGd,-SG_GR),SGd,[0,1,0],'f'),f:0}]},
  rh:[{t:0,a:SG_RHO,f:0},{t:.35,a:SG_RHO},{t:.72,a:['o','lanca',.01,.45,.016]},{t:1.1,a:SG_RH,f:0}],
  lh:[{t:0,a:SGR.lh,f:0},{t:.4,a:['t',.2,-.1,.12]},{t:.72,a:['o','lanca',-.01,.85,.016]},{t:1.1,a:SG_LH,f:0}],
  er:[{t:0,v:SGR.er,f:0},{t:.72,v:[-.32,.0,-.15,.55]},{t:1.1,v:SG_GER,f:0}],
  el:[{t:0,v:[.3,.1,0,0],f:0},{t:.5,v:[.25,-.2,.1,.4]},{t:1.1,v:SG_GEL,f:0}],
  head:[{t:0,ang:'idle',f:0},{t:.5,look:['f',.1,1.2,1.2]},{t:1.1,look:FOE,f:0}],
  post:function(u,t){if(t<=.8)return;const o=u.items.lanca,q=o.quaternion.clone(),p=o.position.clone();sgShaft(u);const w=sm(.8,1.1,t);o.quaternion.copy(q).slerp(o.quaternion.clone(),w);o.position.copy(p).lerp(o.position.clone(),w);o.updateMatrix()}};
const SG_GUARD={T:.01,body:[{t:0,b:B_GUARD}],rh:[{t:0,a:SG_RH}],lh:[{t:0,a:SG_LH}],er:[{t:0,v:SG_GER}],el:[{t:0,v:SG_GEL}],head:[{t:0,look:FOE}],post:sgShaft};
// estocada de pique: recua a mão de trás pela haste (a da frente segura e guia), avança o corpo num passo e a mão de trás
// empurra: a haste corre pela mão da frente, que também estica; as mãos terminam quase juntas, depois volta à guarda
function sgThrust(d,ph){const Lg=vadd(SG_R0,d,.45),Ra=vadd(Lg,d,-.55),Lt=vadd(Lg,d,.3),Rt=vadd(Lt,d,-.16),Lh=vadd(Lg,d,.27),Rh=vadd(Lh,d,-.19);return {T:1.3,ph:ph,post:sgShaft,
  body:[{t:0,b:B_GUARD,f:0},{t:.26,b:B_ANTIC,f:0},{t:.43,b:B_THRUST,f:0},{t:.6,b:B_THRUST,f:0},{t:.97,b:B_GUARD,f:.3},{t:1.3,b:B_GUARD,f:0}],
  rh:[{t:0,a:SG_RH,f:0},{t:.26,a:fA(Ra),f:0},{t:.43,a:fA(Rt),f:0},{t:.6,a:fA(Rh),f:0},{t:.97,a:fA(vadd(SG_R0,[0,0,0],0))},{t:1.3,a:SG_RH,f:0}],
  lh:[{t:0,a:SG_LH,f:0},{t:.26,a:fA(Lg),f:0},{t:.43,a:fA(Lt),f:0},{t:.6,a:fA(Lh),f:0},{t:.97,a:fA(vadd(SG_R0,d,.45))},{t:1.3,a:SG_LH,f:0}],
  er:[{t:0,v:SG_GER,f:0},{t:.26,v:[-.38,.08,-.14,.7]},{t:.43,v:[-.42,.08,.05,.75],f:0},{t:.6,v:[-.42,.08,.05,.75],f:0},{t:1.3,v:SG_GER,f:0}],
  el:[{t:0,v:SG_GEL,f:0},{t:.43,v:[.14,.12,.3,.3]},{t:.6,v:[.14,.12,.3,.3]},{t:1.3,v:SG_GEL,f:0}],
  head:[{t:0,look:FOE,f:0},{t:.43,look:['f',0,d===SGd?1.3:1.6,2.2]},{t:1.3,look:FOE,f:0}]}}
const SG_THRUST=sgThrust(SGd,'Estocada no peito'),SG_THRUST2=sgThrust(SGd2,'Estocada no rosto');
// passar o espontão para a mão esquerda: a direita o levanta um palmo, cruza na frente do corpo, a esquerda pega e
// pousa o pé da haste no chão ao lado do pé esquerdo; a direita fica livre (o repouso do capitão)
const SG_S0=1.0,SG_NK=.032;
const SG_BUTT=[.31,0,.27],SG_LHS=['f',.275,1.0,.2],SG_LHD=fv([SG_LHS[1]-SG_BUTT[0],SG_LHS[2]-SG_BUTT[1],SG_LHS[3]-SG_BUTT[2]]);
const SG_TAKEL={T:1.25,ph:'Espontão para a mão esquerda',
  body:[{t:0,b:'idle',f:0},{t:.4,b:BP({tx:.04,ty:.08},B_CST)},{t:.85,b:BP({tx:.03,ty:.12})},{t:1.25,b:'idle',f:0}],
  it:{lanca:[{t:0,h:SG_ORD.h,f:0},{t:.3,h:HP([-.22,.1,.14],[-.02,1,.01],[0,0,1],'f')},{t:.62,h:HP([.05,.13,.3],[.04,1,-.05],[0,0,1],'f')},{t:.85,h:HP([.25,.07,.28],[0,1,-.07],[0,0,1],'f')},{t:1.05,h:HP(SG_BUTT,SG_LHD,[0,0,1],'f'),f:0},{t:1.25,h:HP(SG_BUTT,SG_LHD,[0,0,1],'f'),f:0}]},
  rh:[{t:0,a:SG_RHO,f:0},{t:.85,a:SG_RHO},{t:1.25,a:RH_IDLE,f:0,arc:[.02,.03,.06]}],
  lh:[{t:0,a:SGR.lh,f:0},{t:.45,a:['t',.2,-.05,.2]},{t:.68,a:['o','lanca',-.012,1.0,.012]},{t:1.05,a:['f',SG_LHS[1],SG_LHS[2],SG_LHS[3]-SG_NK],f:0},{t:1.25,a:['f',SG_LHS[1],SG_LHS[2],SG_LHS[3]-SG_NK],f:0}],
  er:[{t:0,v:SGR.er,f:0},{t:.62,v:[-.3,-.1,.15,.5]},{t:1.25,v:[-.3,.1,0,0],f:0}],el:[{t:0,v:[.3,.1,0,0],f:0},{t:.6,v:[.3,-.1,.1,.4]},{t:1.25,v:[.3,.05,-.05,.4],f:0}],
  head:[{t:0,ang:'idle',f:0},{t:.4,look:['f',0,1.0,.8]},{t:1.25,ang:'idle',f:0}]};
// o tiro do capitão com a mão esquerda no espontão; na recarga (a esquerda segura a pistola) a haste deita na dobra do braço
const SG_PISTOL=Object.assign({},OF_PISTOL,{
  lh:[{t:0,a:LHP,f:0},{t:PIST_T,a:LHP,f:0}],
  el:[{t:0,v:[.34,0,.08,.5],f:0},{t:PIST_T,v:[.34,0,.08,.5],f:0}]});
const SGC=[0,1,2,3,4,5,6,7].map(function(){return new THREE.Vector3()});
// A haste manda e a mão esquerda a acompanha (nunca o contrário: era a mão puxando a haste que a fazia tremer e atravessar
// o braço). Duas posições da haste, sempre com o pé no mesmo lugar do chão: "na mão" (em pé ao lado do pé esquerdo) e
// "no ombro" (inclinada para trás, encostada na frente do ombro esquerdo, por fora do braço e do antebraço).
// Para recarregar: a mão deita a haste no ombro (vai junto com ela), solta e vai para a pistola; no fim volta a pegar a
// haste ainda encostada e só então a põe em pé de novo.
function sgPistRun(u,L,t,now,S){runOff(u,L,t,now);
  const B=SGV[0].copy(anchor(['f',SG_BUTT[0],SG_BUTT[1],SG_BUTT[2]],SGC[0])),A=u.LA,Sh=A.sh.position;
  const dA=SGV[1].copy(anchor(['f',SG_BUTT[0]+SG_LHD[0],SG_BUTT[1]+SG_LHD[1],SG_BUTT[2]+SG_LHD[2]],SGC[0])).sub(B).normalize();
  const dS=SGV[2].set(Sh.x+.06,Sh.y-.01,Sh.z+.12).sub(B).normalize();
  const w=sm(2.5,2.85,t)*(1-sm(11.0,11.35,t)),d=SGV[3].copy(dA).lerp(dS,w).normalize();
  fgHold(u,'lanca',[B.x,B.y,B.z],[d.x,d.y,d.z],[0,0,1],'t');
  // a mão na haste: o punho fica atrás dela (o lado do cotovelo), a SG_S0 do pé
  const g=1-sm(2.85,3.25,t)*(1-sm(10.6,11.0,t));if(g<=0)return;
  const n=SGV[4].set(0,0,-1);n.addScaledVector(d,-n.dot(d)).normalize();const G=SGV[5].copy(B).addScaledVector(d,SG_S0).addScaledVector(n,SG_NK);
  if(g<1){const P=anchor(LHP,SGC[1]),k=Math.sin(Math.PI*g)*.05;G.multiplyScalar(g).addScaledVector(P,1-g);G.z+=k}
  ikN(A,G,1,[.3,.02,-.02],.45)}
const SG_PS={pist:function(){return cSeg(SG_PISTOL,PIST_T,{ev:[[PIST_FIRE-.06,'pan'],[PIST_FIRE,'fire']],ph:pistPhase,run:sgPistRun,out:'pist'})},
  idle:function(d){return cSeg(SG_PISTOL,d,{map:function(){return 0},hold:true,run:sgPistRun,out:'pist'})}};
const SG_MODES={
  repouso:function(o){return [o==='pist'?[SG_PS.idle(.3),aSeg(SG_TAKEL,{rev:true,out:null,ph:'Espontão para a mão direita'})]:o==='carga'?[aSeg(SG_CHARGE,{rev:true,slow:.9,out:null,ph:'Espontão à ordem'})]:[],[figRest()]]},
  pistola:function(o){return [(o==='carga'?[aSeg(SG_CHARGE,{rev:true,out:null,ph:'Espontão à ordem'})]:[]).concat(o==='pist'?[]:[aSeg(SG_TAKEL,{out:'pist'})]),[SG_PS.idle(1.2),SG_PS.pist(),SG_PS.idle(.8)]]},
  espontao:function(o){return [(o==='pist'?[SG_PS.idle(.2),aSeg(SG_TAKEL,{rev:true,out:null,ph:'Espontão para a mão direita'})]:[]).concat(o==='carga'?[]:[aSeg(SG_CHARGE,{out:'carga'})]),
    [figHold(SG_GUARD,.5,'Em guarda','carga'),aSeg(SG_THRUST,{out:'carga'}),figHold(SG_GUARD,.45,'Em guarda','carga'),aSeg(SG_THRUST2,{out:'carga'})]]}};
// ================= TAMBOR =================
// Tocar: parado, um toque de marcha com acentos, rufos curtos e a batida dobrada no fim de cada frase; a cabeça marca
// o compasso. Espada: enfia as baquetas no porta-baquetas do cinto do peito, leva a mão esquerda ao punho, e daí é o
// saque e os golpes do capitão (a espada dele fica onde o capitão leva o sabre); para voltar, embainha e pega as baquetas.
const TBR=FG_REST.tambor;
// golpes de baqueta: [tempo, mão (0 direita, 1 esquerda), força]; a frase tem DR_T segundos e se repete
const DR_T=4.2,DR_HITS=[[0,0,1],[.3,1,.55],[.6,0,1],[.9,1,.55],[1.2,0,1],[1.35,1,.35],[1.45,0,.3],[1.55,1,.3],[1.65,0,.3],[1.8,1,1],[2.1,0,.55],[2.4,1,1],
  [2.55,0,.4],[2.7,1,.4],[2.85,0,.4],[2.95,1,.3],[3.05,0,.3],[3.15,1,.3],[3.25,0,.3],[3.35,1,.3],[3.6,0,1.1],[3.62,1,.5],[3.9,1,.6]];
function drumLift(t,hand){const H=DR_HITS.filter(function(h){return h[1]===hand}),n=H.length,x=((t%DR_T)+DR_T)%DR_T;let i=0;while(i<n&&H[i][0]<=x)i++;
  const nx=i<n?H[i]:[H[0][0]+DR_T,hand,H[0][2]],pv=i>0?H[i-1]:[H[n-1][0]-DR_T,hand,H[n-1][2]],gap=nx[0]-pv[0],s=(x-pv[0])/gap;
  return nx[2]*Math.min(1,gap/.45)*Math.pow(Math.sin(Math.PI*s),.9)}
// mãos nos alvos (subindo hR/hL) e baquetas apontadas para a pele, como no repouso
function drumBeat(u,hR,hL){const D=u.items.tambor.matrix.elements,ny=[D[4],D[5],D[6]];
  H1.set(-.24,-.005+.07*hR,.28-.015*hR);H2.set(.25,.045+.07*hL,.2-.015*hL);ikN(u.RA,H1,-1,[-.3,0,.05],.45);ikN(u.LA,H2,1,[.32,0,.02],.45);
  fgPt(u,'tambor',-.035,.19,.01,FG_T[0]);fgPt(u,'tambor',.045,.19,-.02,FG_T[1]);
  FG_T[0].x+=ny[0]*.3*hR;FG_T[0].y+=ny[1]*.3*hR;FG_T[0].z+=ny[2]*.3*hR;FG_T[1].x+=ny[0]*.3*hL;FG_T[1].y+=ny[1]*.3*hL;FG_T[1].z+=ny[2]*.3*hL;
  fgStickAim(u.items.bqD,u.RA,FG_T[0]);fgStickAim(u.items.bqE,u.LA,FG_T[1])}
function drumPlayRun(u,L,t,now){const B=fgBody(u,now,'idle');fgPassive(u,null);setHeld(u.items.espada,hpRes(S_SHEATH));scabSet(u,S_SHEATH,LowPoly.SCAB.espada,u.items.espada);
  fgHold(u,'tambor',[.105,-.27,.3],[-.45,1,.25],[.15,-.2,1],'r');const hR=drumLift(t,0),hL=drumLift(t,1);drumBeat(u,.02+hR,.02+hL);
  const acc=Math.max(drumLift(t-.05,0),0);u.head.rotation.set(B.hd[0]*.5+.06+.035*Math.sin(2*Math.PI*t/.6),B.hd[1]*.4,0)}
function stickRest(side){return {fn:function(u){const g=anchor(side?TBR.lh:TBR.rh,FV[3]).clone(),tp=fgPt(u,'tambor',side?.045:-.035,.19,side?-.02:.01,new THREE.Vector3()),d=tp.sub(g).normalize();
  const up=Math.abs(d.y)<.9?new THREE.Vector3(0,1,0):new THREE.Vector3(0,0,1);up.addScaledVector(d,-up.dot(d)).normalize();return [g.x-d.x*.07,g.y-d.y*.07,g.z-d.z*.07,d.x,d.y,d.z,up.x,up.y,up.z]}}}
function lift(h,dx,dy,dz){return HP([h.b.x+dx,h.b.y+dy,h.b.z+dz],[h.a.x,h.a.y,h.a.z],[h.u.x,h.u.y,h.u.z],h.sp)}
const TB_STOW={T:1.35,ph:'Guardar as baquetas',
  body:[{t:0,b:'idle',f:0},{t:.6,b:BP({tx:.03,ty:-.04},B_CST)},{t:1.35,b:'idle',f:0}],
  it:{bqD:[{t:0,h:null,f:0},{t:.45,h:lift(ST_HOLD[0],.04,.06,.07)},{t:.78,h:ST_HOLD[0],f:0},{t:1.35,h:ST_HOLD[0],f:0}],
      bqE:[{t:0,h:null,f:0},{t:.45,h:lift(ST_HOLD[1],.06,.05,.08)},{t:.78,h:ST_HOLD[1],f:0},{t:1.35,h:ST_HOLD[1],f:0}]},
  rh:[{t:0,a:TBR.rh,f:0},{t:.45,a:['o','bqD',0,.07,0]},{t:.78,a:['o','bqD',0,.09,0],f:0},{t:1.35,a:RH_IDLE,f:0,arc:[-.02,.02,.05]}],
  lh:[{t:0,a:TBR.lh,f:0},{t:.45,a:['o','bqE',0,.07,0]},{t:.78,a:['o','bqE',0,.09,0],f:0},{t:1.35,a:LH_IDLE,f:0,arc:[.03,.02,.04]}],
  er:[{t:0,v:TBR.er,f:0},{t:.78,v:[-.3,.0,-.05,.5]},{t:1.35,v:[-.3,.1,0,0],f:0}],el:[{t:0,v:TBR.el,f:0},{t:.78,v:[.3,-.05,-.05,.5]},{t:1.35,v:EL_IDLE,f:0}],
  head:[{t:0,ang:'idle',f:0},{t:.5,ang:[.35,-.1,0]},{t:1.0,ang:[.2,0,0]},{t:1.35,ang:'idle',f:0}]};
TB_STOW.it.bqD[0]=Object.assign({t:0,f:0},stickRest(0));TB_STOW.it.bqE[0]=Object.assign({t:0,f:0},stickRest(1));
const TB_MODES={
  repouso:function(o){return [o==='espada'?[csx(CS.guard(.3),'espada'),csx(CS.sheathe(),'espada'),aSeg(TB_STOW,{rev:true,slow:.9,out:null,ph:'Pegar as baquetas'})]:[],[figRest()]]},
  tocar:function(o){return [o==='espada'?[csx(CS.guard(.3),'espada'),csx(CS.sheathe(),'espada'),aSeg(TB_STOW,{rev:true,slow:.9,out:null,ph:'Pegar as baquetas'})]:[],[cSeg(null,DR_T,{run:drumPlayRun,out:null,ph:'Tocando',hold:true})]]},
  espada:function(o){return [o==='espada'?[]:[aSeg(TB_STOW,{out:'espada'}),csx(CS.idle(.3),'espada'),Object.assign(csx(CS.draw(),'espada'),{ph:'Sacar a espada'})],
    [csx(CS.guard(.7),'espada'),csx(CS.cut1(),'espada'),csx(CS.guard(.55),'espada'),csx(CS.cut2(),'espada'),csx(CS.guard(.55),'espada'),csx(CS.thrust(),'espada')]]}};
// ================= PIONEIRO: GOLPES DE MACHADO =================
// Da posição de descanso (cabeça do machado no chão, a mão direita no alto do cabo) ele levanta o machado, gira a cabeça
// para a frente e o pega com as duas mãos atravessado no corpo (a esquerda no pé do cabo, a direita no meio). Golpes:
// por cima do ombro direito em diagonal (a mão direita escorrega até a esquerda para dar força) e de lado, horizontal,
// girando o tronco da direita para a esquerda; volta à guarda entre um e outro.
const PIR=FG_REST.pioneiro,AX_RH=function(s){return ['o','machado',0,s,0]};
const PIO_RDY_H=HP([.13,-.12,.28],[-.36,.88,.3],[0,.2,1]),B_PRDY=BP({ry:RY-.04,ty:-.06,tx:.08,lhx:-.22,lkx:.16,rhx:.12,rkx:.12});
const PIO_READY={T:.01,body:[{t:0,b:B_PRDY}],it:{machado:[{t:0,h:PIO_RDY_H}]},rh:[{t:0,a:['t',-.047,.313,.428]}],lh:[{t:0,a:['t',.105,-.06,.3]}],
  er:[{t:0,v:[-.32,-.1,-.05,.5]}],el:[{t:0,v:[.3,-.2,0,.5]}],head:[{t:0,look:FOE2}]};
const PIO_TAKE={T:1.05,ph:'Machado: em guarda',
  body:[{t:0,b:'idle',f:0},{t:.3,b:BP({tx:.05},B_CST)},{t:.65,b:BP({ry:RY-.02,ty:-.04,tx:.06,lhx:-.1,lkx:.08})},{t:1.05,b:B_PRDY,f:0}],
  it:{machado:[{t:0,h:HP(FG_PIP.b,FG_PIP.a,FG_PIP.u,'f'),f:0},{t:.3,h:HP([-.235,1.17,.11],[0,-1,0],[0,0,1],'f')},{t:.65,h:HP([-.2,1.06,.22],[.05,.12,1],[0,1,0],'f')},{t:1.05,h:PIO_RDY_H,f:0}]},
  rh:[{t:0,a:AX_RH(.035),f:0},{t:.3,a:AX_RH(.035)},{t:.65,a:AX_RH(.06)},{t:1.05,a:AX_RH(.5),f:0}],
  lh:[{t:0,a:PIR.lh,f:0},{t:.45,a:['t',.08,-.08,.25]},{t:.75,a:AX_RH(.12)},{t:1.05,a:AX_RH(.07),f:0}],
  er:[{t:0,v:PIR.er,f:0},{t:.65,v:[-.32,-.15,-.05,.5]},{t:1.05,v:[-.32,-.1,-.05,.5],f:0}],el:[{t:0,v:[.3,.1,0,0],f:0},{t:.6,v:[.3,-.2,.05,.4]},{t:1.05,v:[.3,-.2,0,.5],f:0}],
  head:[{t:0,ang:'idle',f:0},{t:.4,look:['f',-.15,.5,.6]},{t:1.05,look:FOE2,f:0}]};
// nos golpes as mãos mandam e o machado passa pelas duas (a esquerda no pé do cabo, a direita corre por ele); au = para onde
// aponta o gume (ele vai na frente do golpe)
const AXV=[0,1,2,3].map(function(){return new THREE.Vector3()});
function axPost(AU){return function(u,t){const R=fgHand(u.RA,AXV[0]),L=fgHand(u.LA,AXV[1]),d=AXV[2].subVectors(R,L);if(d.lengthSq()<1e-8)return;d.normalize();
  const a=herm(AU,t,function(i){return AU[i].v});L.addScaledVector(d,-.07);fgHold(u,'machado',[L.x,L.y,L.z],[d.x,d.y,d.z],a,'t')}}
const AX_R0=['t',-.047,.313,.428],AX_L0=['t',.105,-.06,.3];
const PIO_CHOP1={T:1.2,ph:'Golpe por cima',
  body:[{t:0,b:B_PRDY,f:0},{t:.36,b:BP({ry:RY-.02,ty:-.32,tx:-.06,tz:.05,lhx:-.12,lkx:.1,rhx:.06,rkx:.08})},{t:.58,b:BP({ry:RY-.1,rz:.07,ty:.24,tx:.4,lhx:-.48,lkx:.42,rhx:.26,rkx:.24}),f:0},
    {t:.74,b:BP({ry:RY-.11,rz:.07,ty:.3,tx:.45,lhx:-.5,lkx:.45,rhx:.26,rkx:.26}),f:0},{t:1.2,b:B_PRDY,f:0}],
  rh:[{t:0,a:AX_R0,f:0},{t:.36,a:['t',-.2,.62,.02]},{t:.58,a:['t',0,.1,.47],f:0},{t:.74,a:['t',.05,-.04,.45],f:0},{t:1.2,a:AX_R0,f:0}],
  lh:[{t:0,a:AX_L0,f:0},{t:.36,a:['t',-.08,.42,.22]},{t:.58,a:['t',.03,.12,.36],f:0},{t:.74,a:['t',.06,.02,.36],f:0},{t:1.2,a:AX_L0,f:0}],
  er:[{t:0,v:[-.32,-.1,-.05,.5],f:0},{t:.36,v:[-.46,.45,-.05,.6]},{t:.58,v:[-.3,-.1,.1,.4]},{t:1.2,v:[-.32,-.1,-.05,.5],f:0}],
  el:[{t:0,v:[.3,-.2,0,.5],f:0},{t:.36,v:[.22,.1,.2,.5]},{t:.58,v:[.3,-.1,.1,.4]},{t:1.2,v:[.3,-.2,0,.5],f:0}],
  post:axPost([{t:0,v:[0,.2,1],f:0},{t:.36,v:[0,.8,.6]},{t:.58,v:[0,-1,.1],f:0},{t:.74,v:[0,-1,-.2],f:0},{t:1.2,v:[0,.2,1],f:0}]),
  head:[{t:0,look:FOE2,f:0},{t:1.2,look:FOE2,f:0}]};
const PIO_CHOP2={T:1.1,ph:'Golpe de lado',
  body:[{t:0,b:B_PRDY,f:0},{t:.32,b:BP({ry:RY-.04,ty:-.55,tx:.02,lhx:-.15,lkx:.12,rhx:.15,rkx:.15})},{t:.52,b:BP({ry:RY-.07,rz:.05,ty:.15,tx:.15,lhx:-.4,lkx:.35,rhx:.25,rkx:.2}),f:0},
    {t:.66,b:BP({ry:RY-.07,rz:.05,ty:.45,tx:.15,lhx:-.4,lkx:.35,rhx:.25,rkx:.2}),f:0},{t:1.1,b:B_PRDY,f:0}],
  rh:[{t:0,a:AX_R0,f:0},{t:.32,a:['t',-.32,.24,.16]},{t:.52,a:['t',-.06,.2,.5],f:0},{t:.66,a:['t',.14,.18,.42],f:0},{t:1.1,a:AX_R0,f:0}],
  lh:[{t:0,a:AX_L0,f:0},{t:.32,a:['t',-.1,.2,.3]},{t:.52,a:['t',0,.18,.36],f:0},{t:.66,a:['t',.06,.17,.33],f:0},{t:1.1,a:AX_L0,f:0}],
  er:[{t:0,v:[-.32,-.1,-.05,.5],f:0},{t:.32,v:[-.45,.1,-.2,.6]},{t:.52,v:[-.35,-.05,.1,.5]},{t:.66,v:[-.2,-.1,.3,.5]},{t:1.1,v:[-.32,-.1,-.05,.5],f:0}],
  el:[{t:0,v:[.3,-.2,0,.5],f:0},{t:.32,v:[.1,-.1,.35,.6]},{t:.52,v:[.3,-.1,.15,.5]},{t:.66,v:[.4,0,0,.5]},{t:1.1,v:[.3,-.2,0,.5],f:0}],
  post:axPost([{t:0,v:[0,.2,1],f:0},{t:.32,v:[.3,0,1]},{t:.52,v:[1,0,0],f:0},{t:.66,v:[.7,0,-.7],f:0},{t:1.1,v:[0,.2,1],f:0}]),
  head:[{t:0,look:FOE2,f:0},{t:1.1,look:FOE2,f:0}]};
const PIO_MODES_AX={
  repouso:function(o){return [o==='mch'?[aSeg(PIO_TAKE,{rev:true,out:null,ph:'Descansar o machado'})]:[],[figRest()]]},
  machado:function(o){return [o==='mch'?[]:[aSeg(PIO_TAKE,{out:'mch'})],[figHold(PIO_READY,.5,'Em guarda','mch'),aSeg(PIO_CHOP1,{out:'mch'}),figHold(PIO_READY,.4,'Em guarda','mch'),aSeg(PIO_CHOP2,{out:'mch'})]]}};
// ================= PIONEIRO: CAVAR E CONSTRUIR =================
// Para trabalhar ele deita o machado no chão (abaixa o cabo girando na cabeça, a mão escorregando), tira a mochila
// (puxa as alças dos ombros, ela escorrega pelas costas e ele a traz para o lado esquerdo pela alça de cima) e a deita
// no chão, agachado ao lado dela. As ferramentas da mochila são curtas (de sapador): para cavar ele se ajoelha (joelho
// direito no chão) e trabalha na frente dele: golpes curtos de picareta (de cima do ombro direito ao chão, e alavanca
// para soltar a terra) e, trocando a picareta pela pá, crava a pá, alavanca, levanta a terra e joga para a direita.
// Construir: pega o maço, levanta e dá marteladas no ar na altura da cintura (onde vai a barricada); de tempos em tempos
// abaixa o maço e enxuga a testa. Para voltar faz tudo ao contrário. Estados: 'ax' machado no chão; 'chao' mochila também
// (ele agachado ao lado dela); 'cav' ajoelhado com a picareta; 'cavP' com a pá; 'con' de pé com o maço.
function TK(n,b,dir,ax,sp){return {tool:n,h:SWG(b,dir,ax,sp)}}
function TH(n,b,a,up,sp){return {tool:n,h:HP(b,a,up,sp)}}
const PKG={h:PK_G},AXP=[-.235,.08,.11],AXH=fv([-.45,0,.89]);
function axeTop(th,piv){const c=Math.cos(th),sn=Math.sin(th),d=[sn*AXH[0],c,sn*AXH[2]],q=sm(.3,1.4,th),up=fv([-.89*q,0,1-1.45*q]);
  return HP([piv[0]+d[0]*.92,piv[1]+d[1]*.92,piv[2]+d[2]*.92],[-d[0],-d[1],-d[2]],up,'f')}
const AXG_H=axeTop(Math.PI/2,[-.33,.05,.12]);
AXE_G.b.copy(AXG_H.b);AXE_G.a.copy(AXG_H.a);AXE_G.u.copy(AXG_H.u);
const B_CROUCH=function(o){return BP(Object.assign({ry:RY-.3,tx:.5,lhx:-.75,lkx:1.0,rhx:-.7,rkx:1.05},o||{}))};
const PIO_AXDOWN={T:1.7,ph:'Deitar o machado',st:null,gf:[['machado',0,1.15,'r',.2]],
  body:[{t:0,b:'idle',f:0},{t:.45,b:BP({tx:.15,ry:RY-.04,lkx:.15,rkx:.15})},{t:.95,b:B_CROUCH({ty:-.15,yaw:-.25})},{t:1.3,b:B_CROUCH({ry:RY-.36,tx:.58,ty:-.2,yaw:-.3}),f:0},{t:1.7,b:'idle',f:0}],
  it:{machado:[{t:0,h:axeTop(0,AXP),f:0},{t:.45,h:axeTop(.45,AXP)},{t:.95,h:axeTop(1.1,[-.28,.065,.115])},{t:1.3,h:AXG_H,f:0},{t:1.7,h:AXG_H,f:0}]},
  rh:[{t:0,a:AX_RH(.035),f:0},{t:.45,a:AX_RH(.18)},{t:.95,a:AX_RH(.36)},{t:1.3,a:['t',-.2,-.18,.22],f:0},{t:1.7,a:PIR.lh.map(function(v,i){return i===1?-v:v}),f:0,arc:[0,.06,.04]}],
  lh:[{t:0,a:PIR.lh,f:0},{t:.95,a:['t',.2,-.15,.15]},{t:1.3,a:['t',.18,-.1,.2]},{t:1.7,a:PIR.lh,f:0}],
  er:[{t:0,v:PIR.er,f:0},{t:1.3,v:[-.35,-.1,-.05,.4]},{t:1.7,v:[-.3,.1,0,0],f:0}],el:[{t:0,v:[.3,.1,0,0],f:0},{t:1.7,v:[.3,.1,0,0],f:0}],
  head:[{t:0,ang:'idle',f:0},{t:.5,look:['f',-.4,.2,.5]},{t:1.3,look:['f',-.5,0,.7]},{t:1.7,ang:'idle',f:0}]};
// mochila: nas costas (identidade) → solta das alças → ao lado esquerdo, em pé, segura pela alça de cima → deitada no chão
const PK_SIDE=HP([.17,-.3,0],[0,1,0],[-1,0,0],'r'),PK_LOW=HP([.4,.1,.2],[0,.6,-.8],[-.3,-.8,-.5],'f');
const KN=function(o){return BP(Object.assign({ry:.53,tx:.22,lhx:-1.45,lkx:1.5,rhx:.06,rkx:1.62},o||{}))};
// para alcançar a mochila e o que está nela no chão ele senta no calcanhar e se dobra bem
const KNL=function(o){return BP(Object.assign({ry:.42,tx:.22,lhx:-1.7,lkx:1.95,rhx:-.25,rkx:2.25},o||{}))};
const CH_B=KNL({yaw:.45,ty:.3,tx:1.25,px:.1,rz:.03}),CH_RH=['o','mochila',-.1,-.12,-.27],CH_LH=['o','mochila',.1,-.02,-.27];
const PIO_PACKOFF={T:1.95,ph:'Tirar a mochila',st:'ax',gc:[null],gf:[['mochila',1.4,1.95,'l',.15]],
  body:[{t:0,b:'idle',f:0},{t:.5,b:BP({tx:.03},B_CST)},{t:.85,b:BP({tx:-.04,ty:.05})},{t:1.3,b:BP({ty:.25,yaw:.15,tx:.08})},{t:1.6,b:KN({yaw:.3,ty:.2,tx:.25,ry:.62})},{t:1.95,b:CH_B,f:0}],
  it:{mochila:[{t:0,id:1,f:0},{t:.8,id:1,f:0},{t:.98,h:HP([0,-.06,-.07],[0,1,0],[0,0,1],'t')},{t:1.15,h:HP([.1,-.16,-.05],[0,1,0],[-.6,0,.8],'t')},{t:1.38,h:PK_SIDE},{t:1.95,h:PK_G,f:0}]},
  straps:function(t){return t<.85},
  rh:[{t:0,a:PIR.lh.map(function(v,i){return i===1?-v:v}),f:0},{t:.5,a:['t',-.11,.24,.135]},{t:.85,a:['t',-.15,.3,.08]},{t:1.25,a:['t',-.2,-.06,.27]},{t:1.55,a:['t',-.1,-.04,.3]},{t:1.85,a:CH_RH},{t:1.95,a:CH_RH,f:0}],
  lh:[{t:0,a:PIR.lh,f:0},{t:.5,a:['t',.12,.24,.15]},{t:.85,a:['t',.18,.3,.13]},{t:1.15,a:['t',.24,.22,.1]},{t:1.4,a:['o','mochila',.04,.45,-.2]},{t:1.6,a:['o','mochila',.04,.45,-.2]},{t:1.95,a:CH_LH,f:0}],
  er:[{t:0,v:[-.3,.1,0,0],f:0},{t:.5,v:[-.3,-.3,.1,.5]},{t:.85,v:[-.4,0,-.2,.6]},{t:1.4,v:[-.3,-.2,0,.4]},{t:1.95,v:[-.3,-.2,0,.4],f:0}],
  el:[{t:0,v:[.3,.1,0,0],f:0},{t:.5,v:[.3,-.3,.1,.5]},{t:.85,v:[.4,0,-.2,.6]},{t:1.4,v:[.35,0,-.1,.5]},{t:1.95,v:[.35,0,-.1,.5],f:0}],
  head:[{t:0,ang:'idle',f:0},{t:.5,ang:[.3,0,0]},{t:1.3,look:['f',.5,.6,.2]},{t:1.95,look:['f',.6,0,.2],f:0}]};
// ---- ajoelhado (joelho direito no chão, pé esquerdo à frente) e as ferramentas curtas
// ---- ferramenta seguindo as mãos (L.tf = [[peça, t0, t1, s da mão direita, s da mão esquerda, 'sag'|'lat', giro, entrada/saída]])
// As mãos mandam (alvos no espaço do tronco, sempre ao alcance, com o cotovelo dobrado), e o cabo passa pelas duas: a mão de
// s menor fica nessa altura do cabo e a outra corre por ele. 'sag': a cabeça da ferramenta fica no plano do golpe (picareta,
// maço); 'lat': a lâmina fica de través, larga para os lados (pá). giro = [{t, v}] gira a ferramenta em volta do cabo.
const TFV=[0,1,2,3,4,5,6].map(function(){return new THREE.Vector3()}),TFQ=new THREE.Quaternion();
function toolFollow(u,L,t){for(const g of L.tf){if(t<g[1]||t>g[2])continue;const o=u.items[g[0]];if(!o)continue;
    const fd=g[7]||0,w=fd>0?Math.max(0,Math.min(1,g[1]<=0?1:(t-g[1])/fd,g[2]>=L.T?1:(g[2]-t)/fd)):1;if(w<=0)continue;
    const Ar=fgHand(u.RA,TFV[0]),Al=fgHand(u.LA,TFV[1]),lo=g[3]<g[4]?Ar:Al,hi=g[3]<g[4]?Al:Ar,slo=Math.min(g[3],g[4]);
    const a=TFV[2].subVectors(hi,lo);if(a.lengthSq()<1e-8)continue;a.normalize();const O=TFV[3].copy(lo).addScaledVector(a,-slo);
    const z=TFV[4];if(g[5]==='lat'){z.set(1,0,0).addScaledVector(a,-a.x)}else{z.crossVectors(a,TFV[5].set(1,0,0))}if(z.lengthSq()<1e-6)z.set(0,0,1);z.normalize();
    if(g[6]){const r=herm(g[6],t,function(i){return [g[6][i].v]})[0];TFQ.setFromAxisAngle(a,r);z.applyQuaternion(TFQ)}
    const F=toolRes(g[0],[O.x,O.y,O.z,a.x,a.y,a.z,z.x,z.y,z.z]);
    if(w<1){const y0=TFV[5].set(0,1,0).applyQuaternion(o.quaternion),z0=TFV[6].set(0,0,1).applyQuaternion(o.quaternion),K=[o.position.x,o.position.y,o.position.z,y0.x,y0.y,y0.z,z0.x,z0.y,z0.z];
      for(let i=0;i<9;i++)F[i]=K[i]+(F[i]-K[i])*w}
    setHeld(o,F)}}
const HT=function(x,y,z){return ['t',x,y,z]};
// picareta (mão esquerda no pé do cabo, s=.03; a direita corre perto de s=.17): ajoelhado, golpes curtos na frente do
// joelho esquerdo; para a ponta chegar ao chão ele se curva bem (a ferramenta é curta)
const PK_RG=['ot','picareta',.17,0,0],PK_LG=['ot','picareta',.03,0,0];
const PKH={r0:[HT(-.04,.0,.44),HT(.0,.06,.31)],up:[HT(-.28,.72,.12),HT(-.19,.66,.22)],hit:[HT(-.04,-.0,.47),HT(.0,.06,.33)],pry:[HT(-.05,-.06,.4),HT(.0,.0,.28)]};
const PICK_GR=TH('picareta',[-.46,.035,.12],[.1,0,1],[0,1,0],'f'),PICK_GRUP=TH('picareta',[-.44,.16,.1],[.1,-.25,1],[0,1,0],'f');
const B_KP=KN({tx:.55});
const PIO_PICKUP={T:1.5,ph:'Pegar a picareta',st:'chao',gc:[null],tf:[['picareta',.42,1.5,.17,.03,'sag',null,.25]],
  body:[{t:0,b:CH_B,f:0},{t:.42,b:BP({tx:1.4,px:.15,rz:.05},CH_B),f:0},{t:.95,b:KN({yaw:.22,ty:.18,tx:.45})},{t:1.5,b:B_KP,f:0}],
  it:{picareta:[{t:0,h:PK_G,f:0},{t:1.5,h:PK_G,f:0}]},
  rh:[{t:0,a:CH_RH,f:0},{t:.42,a:PK_RG,f:0},{t:.95,a:HT(.06,.12,.36)},{t:1.5,a:PKH.r0[0],f:0}],lh:[{t:0,a:CH_LH,f:0},{t:.34,a:PK_LG,f:0},{t:.95,a:HT(.12,.1,.26)},{t:1.5,a:PKH.r0[1],f:0}],
  er:[{t:0,v:[-.3,-.2,0,.4],f:0},{t:.5,v:[-.3,-.2,.1,.4]},{t:1.5,v:[-.32,.05,.1,.5],f:0}],el:[{t:0,v:[.35,0,-.1,.5],f:0},{t:.5,v:[.3,-.2,.1,.4]},{t:1.5,v:[.3,.05,.1,.5],f:0}],
  head:[{t:0,look:['f',.4,0,.4],f:0},{t:.5,look:['f',.35,0,.4]},{t:1.5,look:['f',-.05,0,.55],f:0}]};
const PIO_PICK1={T:1.2,ph:'Picareta',ev:[[.62,'poeira']],gc:[null],tf:[['picareta',0,1.2,.17,.03,'sag',null,0]],
  body:[{t:0,b:B_KP,f:0},{t:.42,b:KN({tx:-.05,ty:-.25,tz:-.04}),f:0},{t:.62,b:KN({tx:.88,ty:.04}),f:0},{t:.86,b:KN({tx:.82,ty:.02})},{t:1.2,b:B_KP,f:0}],
  rh:[{t:0,a:PKH.r0[0],f:0},{t:.42,a:PKH.up[0],f:0},{t:.62,a:PKH.hit[0],f:0},{t:.86,a:PKH.pry[0]},{t:1.2,a:PKH.r0[0],f:0}],
  lh:[{t:0,a:PKH.r0[1],f:0},{t:.42,a:PKH.up[1],f:0},{t:.62,a:PKH.hit[1],f:0},{t:.86,a:PKH.pry[1]},{t:1.2,a:PKH.r0[1],f:0}],
  er:[{t:0,v:[-.32,.05,.1,.5],f:0},{t:.42,v:[-.42,.5,.02,.55]},{t:.62,v:[-.33,.05,.12,.5]},{t:1.2,v:[-.32,.05,.1,.5],f:0}],
  el:[{t:0,v:[.3,.05,.1,.5],f:0},{t:.42,v:[.15,.42,.2,.5]},{t:.62,v:[.3,.05,.12,.5]},{t:1.2,v:[.3,.05,.1,.5],f:0}],
  head:[{t:0,look:['f',-.05,0,.55],f:0},{t:.4,look:['f',-.05,.05,.65]},{t:1.2,look:['f',-.05,0,.55],f:0}]};
// pá (mão direita na ponta do cabo, s=0; a esquerda corre perto de s=.3; lâmina larga de través)
const SH_RG=['ot','pa',0,0,0],SH_LG=['ot','pa',.3,0,0];
const SHH={r0:[HT(-.15,.04,.26),HT(-.04,-.0,.41)],stab:[HT(-.13,-.0,.33),HT(-.03,-.04,.44)],lev:[HT(-.16,-.06,.22),HT(-.04,-.02,.39)],lift:[HT(-.17,.06,.29),HT(-.06,.08,.44)],toss:[HT(-.3,.1,.2),HT(-.24,.13,.42)]};
const B_KS=KN({tx:.72});
const PIO_SWAP={T:2.3,ph:'Trocar a picareta pela pá',gc:[null],tf:[['picareta',0,.55,.17,.03,'sag',null,.2],['pa',1.55,2.3,0,.3,'lat',null,.25]],
  body:[{t:0,b:B_KP,f:0},{t:.55,b:KN({yaw:-.32,ty:-.22,tx:.9,tz:.08}),f:0},{t:1.0,b:KN({tx:.3})},{t:1.55,b:KNL({yaw:.75,ty:.4,tx:1.38,tz:-.12,px:.2,rz:.08}),f:0},{t:1.9,b:KN({yaw:.15,tx:.5})},{t:2.3,b:B_KS,f:0}],
  it:{picareta:[Object.assign({t:0,f:0},PICK_GRUP),Object.assign({t:.55,f:0},PICK_GRUP),Object.assign({t:.7},PICK_GR),Object.assign({t:2.3,f:0},PICK_GR)],
      pa:[{t:0,h:PK_G,f:0},{t:2.3,h:PK_G,f:0}]},
  rh:[{t:0,a:PKH.r0[0],f:0},{t:.55,a:HT(-.2,-.06,.34),f:0},{t:1.0,a:HT(-.16,-.1,.25)},{t:1.55,a:SH_RG,f:0},{t:1.9,a:HT(-.06,.12,.26)},{t:2.3,a:SHH.r0[0],f:0}],
  lh:[{t:0,a:PKH.r0[1],f:0},{t:.55,a:HT(-.12,.0,.26),f:0},{t:1.0,a:HT(.15,-.1,.25)},{t:1.48,a:['ot','pa',.12,0,0],f:0},{t:1.9,a:HT(.0,.08,.36)},{t:2.3,a:SHH.r0[1],f:0}],
  er:[{t:0,v:[-.32,.05,.1,.5],f:0},{t:.55,v:[-.35,0,.05,.5]},{t:1.55,v:[-.3,-.1,.1,.4]},{t:2.3,v:[-.32,.0,.0,.5],f:0}],
  el:[{t:0,v:[.3,.05,.1,.5],f:0},{t:.55,v:[.25,0,.15,.4]},{t:1.55,v:[.32,-.1,.1,.4]},{t:2.3,v:[.3,.0,.05,.5],f:0}],
  head:[{t:0,look:['f',-.05,0,.55],f:0},{t:.5,look:['f',-.45,0,.2]},{t:1.4,look:['f',.4,0,.4]},{t:2.3,look:['f',-.05,0,.6],f:0}]};
const PIO_SHOVEL={T:1.75,ph:'Pá',ev:[[1.28,'terra']],gc:[null],tf:[['pa',0,1.75,0,.3,'lat',[{t:0,v:0,f:0},{t:.95,v:0},{t:1.22,v:-1.1},{t:1.36,v:-1.25,f:0},{t:1.75,v:0,f:0}],0]],
  body:[{t:0,b:B_KS,f:0},{t:.32,b:KN({tx:.9,ty:.04}),f:0},{t:.6,b:KN({tx:.84,ty:.02,tz:.03})},{t:.95,b:KN({tx:.35,ty:-.12})},{t:1.28,b:KN({tx:.32,ty:-.55,yaw:-.2}),f:0},{t:1.75,b:B_KS,f:0}],
  it:{picareta:[Object.assign({t:0},PICK_GR)]},
  rh:[{t:0,a:SHH.r0[0],f:0},{t:.32,a:SHH.stab[0],f:0},{t:.6,a:SHH.lev[0]},{t:.95,a:SHH.lift[0]},{t:1.28,a:SHH.toss[0],f:0},{t:1.75,a:SHH.r0[0],f:0}],
  lh:[{t:0,a:SHH.r0[1],f:0},{t:.32,a:SHH.stab[1],f:0},{t:.6,a:SHH.lev[1]},{t:.95,a:SHH.lift[1]},{t:1.28,a:SHH.toss[1],f:0},{t:1.75,a:SHH.r0[1],f:0}],
  er:[{t:0,v:[-.32,.0,.0,.5],f:0},{t:.6,v:[-.35,-.05,-.02,.5]},{t:1.28,v:[-.38,0,-.1,.5]},{t:1.75,v:[-.32,.0,.0,.5],f:0}],
  el:[{t:0,v:[.3,.0,.05,.5],f:0},{t:.6,v:[.3,-.05,.08,.5]},{t:1.28,v:[.2,-.1,.2,.5]},{t:1.75,v:[.3,.0,.05,.5],f:0}],
  head:[{t:0,look:['f',-.05,0,.6],f:0},{t:.95,look:['f',-.1,.3,.65]},{t:1.28,look:['f',-.75,.2,.5]},{t:1.75,look:['f',-.05,0,.6],f:0}]};
// maço (de pé; esquerda no pé do cabo, s=.03, direita perto de s=.16): marteladas no ar na altura da cintura, na frente
const MA_RG=['ot','maco',.16,0,0],MA_LG=['ot','maco',.03,0,0];
const MAS=function(b,d){return TK('maco',b,d,[1,0,0],'f')};
const MAH={r0:[HT(-.04,.24,.28),HT(.0,.1,.29)],up:[HT(-.27,.7,.0),HT(-.19,.64,.1)],hit:[HT(-.05,.13,.5),HT(-.02,.12,.38)],bnc:[HT(-.05,.17,.48),HT(-.02,.15,.36)]};
const MA_RDY=MAS([-.02,.9,.28],[-.2,.92,.33]);
const B_PHM=BP({ry:RY-.035,tx:.1,lhx:-.24,lkx:.16,rhx:.1,rkx:.1});
const PIO_MALLETUP={T:1.7,ph:'Pegar o maço',st:'chao',gc:[null],tf:[['maco',.42,1.7,.16,.03,'sag',null,.25]],
  body:[{t:0,b:CH_B,f:0},{t:.42,b:BP({tx:1.4,yaw:.2,ty:.15,px:.18,rz:.05},CH_B),f:0},{t:1.05,b:BP({ry:RY-.1,tx:.25,yaw:.15,ty:.1})},{t:1.7,b:B_PHM,f:0}],
  it:{maco:[{t:0,h:PK_G,f:0},{t:1.7,h:PK_G,f:0}]},
  rh:[{t:0,a:CH_RH,f:0},{t:.42,a:['ot','maco',.1,0,0],f:0},{t:1.05,a:HT(.02,.22,.3)},{t:1.7,a:MAH.r0[0],f:0}],lh:[{t:0,a:CH_LH,f:0},{t:.34,a:MA_LG,f:0},{t:1.05,a:HT(.06,.08,.3)},{t:1.7,a:MAH.r0[1],f:0}],
  er:[{t:0,v:[-.3,-.2,0,.4],f:0},{t:.5,v:[-.3,-.2,.1,.4]},{t:1.7,v:[-.32,-.05,0,.5],f:0}],el:[{t:0,v:[.35,0,-.1,.5],f:0},{t:.5,v:[.3,-.2,.1,.4]},{t:1.7,v:[.3,-.1,0,.5],f:0}],
  head:[{t:0,look:['f',.4,0,.4],f:0},{t:.5,look:['f',.4,0,.4]},{t:1.7,look:['f',-.03,.9,.9],f:0}]};
const PIO_HAMMER={T:1.1,ph:'Martelar',ev:[[.55,'batida']],tf:[['maco',0,1.1,.16,.03,'sag',null,0]],
  body:[{t:0,b:B_PHM,f:0},{t:.36,b:BP({ry:RY-.02,tx:-.06,ty:-.18,lhx:-.2,lkx:.12,rhx:.08,rkx:.08}),f:0},{t:.55,b:BP({ry:RY-.06,tx:.26,ty:.06,lhx:-.3,lkx:.3,rhx:.08,rkx:.18}),f:0},{t:.7,b:BP({ry:RY-.05,tx:.22,ty:.04,lhx:-.28,lkx:.26,rhx:.08,rkx:.15})},{t:1.1,b:B_PHM,f:0}],
  rh:[{t:0,a:MAH.r0[0],f:0},{t:.36,a:MAH.up[0],f:0},{t:.55,a:MAH.hit[0],f:0},{t:.66,a:MAH.bnc[0]},{t:1.1,a:MAH.r0[0],f:0}],
  lh:[{t:0,a:MAH.r0[1],f:0},{t:.36,a:MAH.up[1],f:0},{t:.55,a:MAH.hit[1],f:0},{t:.66,a:MAH.bnc[1]},{t:1.1,a:MAH.r0[1],f:0}],
  er:[{t:0,v:[-.32,-.05,0,.5],f:0},{t:.36,v:[-.42,.5,.0,.55]},{t:.55,v:[-.3,-.05,.08,.45]},{t:1.1,v:[-.32,-.05,0,.5],f:0}],
  el:[{t:0,v:[.3,-.1,0,.5],f:0},{t:.36,v:[.15,.42,.2,.5]},{t:.55,v:[.3,-.1,.08,.45]},{t:1.1,v:[.3,-.1,0,.5],f:0}],
  head:[{t:0,look:['f',-.03,.9,.9],f:0},{t:1.1,look:['f',-.03,.9,.9],f:0}]};
// descanso: abaixa o maço com a cabeça no chão, ao lado do pé direito, põe a mão esquerda na cintura e respira
const MA_DN=TH('maco',[-.25,.75,.16],[.02,-1,.06],[0,0,1],'f'),MA_RG0=['ot','maco',.03,0,0];
const PIO_WIPE={T:2.4,ph:'Descansar',gf:[['maco',.3,2.1,'r',.25]],tf:[['maco',0,.3,.16,.03,'sag',null,.3],['maco',2.1,2.4,.16,.03,'sag',null,.3]],
  body:[{t:0,b:B_PHM,f:0},{t:.55,b:BP({ry:RY-.075,tx:.08,ty:-.1,lhx:-.26,lkx:.3,rhx:-.02,rkx:.26}),f:0},{t:1.2,b:BP({ry:RY-.07,tx:.02,ty:-.08,lhx:-.26,lkx:.28,rhx:-.02,rkx:.24})},{t:1.8,b:BP({ry:RY-.075,tx:.08,ty:-.1,lhx:-.26,lkx:.3,rhx:-.02,rkx:.26}),f:0},{t:2.4,b:B_PHM,f:0}],
  it:{maco:[Object.assign({t:0,f:0},MA_RDY),Object.assign({t:.55,f:0},MA_DN),Object.assign({t:1.85,f:0},MA_DN),Object.assign({t:2.4,f:0},MA_RDY)]},
  rh:[{t:0,a:MAH.r0[0],f:0},{t:.55,a:MA_RG0,f:0},{t:1.85,a:MA_RG0,f:0},{t:2.4,a:MAH.r0[0],f:0}],
  lh:[{t:0,a:MAH.r0[1],f:0},{t:.5,a:['t',.2,-.1,.14]},{t:.8,a:['t',.215,-.06,.02],f:0},{t:1.6,a:['t',.215,-.06,.02],f:0},{t:1.85,a:['t',.2,-.1,.14]},{t:2.4,a:MA_LG,f:0}],
  er:[{t:0,v:[-.32,-.15,-.05,.5],f:0},{t:.55,v:[-.3,.1,0,.3]},{t:1.85,v:[-.3,.1,0,.3]},{t:2.4,v:[-.32,-.15,-.05,.5],f:0}],
  el:[{t:0,v:[.3,-.2,0,.5],f:0},{t:.5,v:[.35,.05,0,.4]},{t:.8,v:[.48,.1,-.1,.8]},{t:1.6,v:[.48,.1,-.1,.8]},{t:1.85,v:[.35,.05,0,.4]},{t:2.4,v:[.3,-.2,0,.5],f:0}],
  head:[{t:0,look:['f',-.03,.9,.9],f:0},{t:.7,look:['f',-.03,.85,.9]},{t:1.2,ang:[-.1,.35,0]},{t:1.7,look:['f',-.03,.9,.9]},{t:2.4,look:['f',-.03,.9,.9],f:0}]};
// caminhos entre estados (cada um devolve a lista de trechos e o estado ao fim)
const PIO_REVPH=new Map([[PIO_TAKE,'Descansar o machado'],[PIO_AXDOWN,'Pegar o machado'],[PIO_PACKOFF,'Pôr a mochila'],[PIO_PICKUP,'Guardar a picareta'],[PIO_MALLETUP,'Guardar o maço'],[PIO_SWAP,'Trocar a pá pela picareta']]);
function pioTo(o,goal){const R=[],rev=function(L,out,k){R.push(aSeg(L,{rev:true,slow:k||1,out:out,ph:PIO_REVPH.get(L)}))},fw=function(L,out){R.push(aSeg(L,{out:out}))};
  // primeiro desce até 'chao' ou sobe até o repouso
  const work=goal==='cav'||goal==='con'||goal==='chao';
  if(o==='cavP'){rev(PIO_SWAP,'cav');o='cav'}
  if(o===goal)return R;
  if(o==='cav'){rev(PIO_PICKUP,'chao');o='chao'}else if(o==='con'){rev(PIO_MALLETUP,'chao');o='chao'}
  if(o==='mch'&&goal!=='mch'){rev(PIO_TAKE,null);o=null}
  if(work){if(o===null||o===undefined||o===false){fw(PIO_AXDOWN,'ax');o='ax'}if(o==='ax'){fw(PIO_PACKOFF,'chao');o='chao'}
    if(goal==='cav')fw(PIO_PICKUP,'cav');else if(goal==='con')fw(PIO_MALLETUP,'con')}
  else{if(o==='chao'){rev(PIO_PACKOFF,'ax',.9);o='ax'}if(o==='ax'){rev(PIO_AXDOWN,null);o=null}if(goal==='mch')fw(PIO_TAKE,'mch')}
  return R}
const PIO_MODES={
  repouso:function(o){return [pioTo(o,null),[figRest()]]},
  machado:function(o){return [pioTo(o,'mch'),[figHold(PIO_READY,.5,'Em guarda','mch'),aSeg(PIO_CHOP1,{out:'mch'}),figHold(PIO_READY,.4,'Em guarda','mch'),aSeg(PIO_CHOP2,{out:'mch'})]]},
  cavar:function(o){return [pioTo(o,'cav'),[aSeg(PIO_PICK1,{out:'cav'}),aSeg(PIO_PICK1,{out:'cav'}),aSeg(PIO_SWAP,{out:'cavP'}),aSeg(PIO_SHOVEL,{out:'cavP'}),aSeg(PIO_SHOVEL,{out:'cavP'}),aSeg(PIO_SWAP,{rev:true,out:'cav',ph:'Trocar a pá pela picareta'})]]},
  construir:function(o){return [pioTo(o,'con'),[aSeg(PIO_HAMMER,{out:'con'}),aSeg(PIO_HAMMER,{out:'con'}),aSeg(PIO_HAMMER,{out:'con'}),aSeg(PIO_HAMMER,{out:'con'}),aSeg(PIO_WIPE,{out:'con'})]]}};
PIO_PACKOFF.it.pa=PIO_PACKOFF.it.picareta=PIO_PACKOFF.it.maco=PIO_PACKOFF.it.mochila;
// ================= CIRURGIÃO: SOCORRO AO FERIDO =================
// Um fuzileiro ferido está deitado de costas (como na morte 1) na frente dele, atravessado. O cirurgião se ajoelha
// (joelho direito no chão, segurando o sabre), abre a bolsa no quadril direito, tira a atadura, aperta o ferimento e
// passa a atadura em volta da barriga; guarda o resto, tira o frasco, levanta a cabeça do ferido com a mão esquerda e dá
// de beber; guarda o frasco, apalpa o peito do ferido e recomeça. O ferido tira as mãos da barriga quando ele aperta,
// levanta a cabeça para beber e respira mais calmo. Os pontos do ferido no espaço do cirurgião: barriga, peito, cabeça.
const PAT_POS=[-.61,0,.34],PAT_ROT=-Math.PI/2;   // onde fica o ferido em relação ao cirurgião (posição e giro)
const SBL=[-.21,.49,.46],SHD=[.31,.33,.62],SMO=[.36,.5,.71],SCH=[.04,.52,.55];
const fP=function(p,dx,dy,dz){return ['f',p[0]+(dx||0),p[1]+(dy||0),p[2]+(dz||0)]};
const B_SKN=BP({ry:.52,tx:.42,lhx:-.12,lkx:1.6,rhx:-.04,rkx:1.62}),B_SKN2=BP({ry:.52,tx:.5,ty:.12,lhx:-.12,lkx:1.6,rhx:-.04,rkx:1.62}),B_SKN3=BP({ry:.53,tx:.5,ty:.35,tz:-.06,lhx:-.12,lkx:1.6,rhx:-.04,rkx:1.62});
const SU_RH0=['t',-.13,-.3,.27],SU_LH0=['t',.16,-.28,.3],SU_BAG=['r',-.22,.03,-.03];
const SU_KNEEL={T:1.6,ph:'Ajoelhar ao lado do ferido',gc:[null],
  body:[{t:0,b:'idle',f:0},{t:.5,b:BP({ry:RY-.16,tx:.2,lhx:-.55,lkx:.8,rhx:-.3,rkx:.8})},{t:1.05,b:BP({ry:.6,tx:.28,lhx:-.3,lkx:1.4,rhx:-.15,rkx:1.5})},{t:1.6,b:B_SKN,f:0}],
  rh:[{t:0,a:RH_IDLE,f:0},{t:1.0,a:['t',-.18,-.25,.2]},{t:1.6,a:SU_RH0,f:0}],lh:[{t:0,a:LH_IDLE,f:0},{t:1.0,a:LH_IDLE},{t:1.6,a:SU_LH0,f:0}],
  er:[{t:0,v:[-.3,.1,0,0],f:0},{t:1.6,v:[-.3,0,-.1,.4],f:0}],el:[{t:0,v:EL_IDLE,f:0},{t:1.0,v:EL_IDLE},{t:1.6,v:[.3,0,-.1,.4],f:0}],
  head:[{t:0,ang:'idle',f:0},{t:.6,look:fP(SBL)},{t:1.6,look:fP(SBL),f:0}]};
const SU_T=11.4;
const SU_CARE={T:SU_T,gc:[null],vis:{atadura:[[1.3,4.75]],frasco:[[5.5,8.55]]},
  ph:function(t){return t<1.9?'Tirar a atadura':t<4.7?'Atar o ferimento':t<6.1?'Tirar o frasco':t<8.5?'Dar de beber':t<10.6?'Ver a respiração':''},
  body:[{t:0,b:B_SKN,f:0},{t:.9,b:BP({ty:-.2,tx:.36},B_SKN)},{t:1.9,b:B_SKN2,f:0},{t:4.6,b:B_SKN2,f:0},{t:5.4,b:BP({ty:-.2,tx:.36},B_SKN)},{t:6.3,b:B_SKN3,f:0},{t:8.2,b:B_SKN3,f:0},{t:9.0,b:B_SKN2,f:0},{t:10.6,b:B_SKN2,f:0},{t:SU_T,b:B_SKN,f:0}],
  rh:[{t:0,a:SU_RH0,f:0},{t:.7,a:SU_BAG,arc:[-.04,.08,0]},{t:1.2,a:SU_BAG,f:0},{t:1.9,a:fP(SBL,.14,.08,-.02),arc:[0,.1,.05]},{t:2.5,a:fP(SBL,.18,.02,.05)},{t:2.9,a:fP(SBL,.0,.0,.14)},{t:3.3,a:fP(SBL,-.16,.02,.05)},
    {t:3.7,a:fP(SBL,.16,.03,.02)},{t:4.1,a:fP(SBL,.0,.0,.13)},{t:4.5,a:fP(SBL,-.12,.03,.04),f:0},{t:5.0,a:SU_BAG,arc:[0,.1,0]},{t:5.5,a:SU_BAG,f:0},
    {t:6.3,a:fP(SMO,-.12,.08,-.08),arc:[0,.1,0]},{t:6.9,a:fP(SMO,-.08,.06,-.06),f:0},{t:7.8,a:fP(SMO,-.08,.06,-.06),f:0},{t:8.1,a:fP(SMO,-.14,.1,-.1)},{t:8.6,a:SU_BAG,f:0,arc:[0,.08,0]},
    {t:9.3,a:fP(SCH,0,.03,0),arc:[0,.06,0]},{t:10.4,a:fP(SCH,-.02,.03,.02)},{t:SU_T,a:SU_RH0,f:0}],
  lh:[{t:0,a:SU_LH0,f:0},{t:1.6,a:SU_LH0,f:0},{t:2.1,a:fP(SBL,.02,.02,.0),f:0},{t:4.5,a:fP(SBL,.04,.02,.0),f:0},{t:5.3,a:SU_LH0},{t:6.0,a:fP(SHD,0,-.05,.03),f:0},{t:8.3,a:fP(SHD,0,-.05,.03),f:0},
    {t:8.9,a:fP(SHD,-.05,-.03,0)},{t:9.3,a:SU_LH0},{t:SU_T,a:SU_LH0,f:0}],
  er:[{t:0,v:[-.3,0,-.1,.4],f:0},{t:1.0,v:[-.35,.1,-.2,.6]},{t:2.0,v:[-.35,-.1,0,.5]},{t:5.2,v:[-.35,.1,-.2,.6]},{t:6.5,v:[-.2,-.2,-.1,.5]},{t:8.6,v:[-.35,.1,-.2,.6]},{t:SU_T,v:[-.3,0,-.1,.4],f:0}],
  el:[{t:0,v:[.3,0,-.1,.4],f:0},{t:2.1,v:[.35,-.1,0,.5]},{t:6.0,v:[.4,-.2,-.1,.5]},{t:SU_T,v:[.3,0,-.1,.4],f:0}],
  head:[{t:0,look:fP(SBL),f:0},{t:.8,look:['r',-.3,-.05,.0]},{t:1.6,look:fP(SBL)},{t:5.0,look:['r',-.3,-.05,.0]},{t:5.8,look:fP(SMO)},{t:8.3,look:fP(SMO)},{t:9.2,look:fP(SCH)},{t:10.6,look:fP(SMO)},{t:SU_T,look:fP(SBL),f:0}],
  // atadura e frasco na mão direita (depois do IK); o frasco inclina para dar de beber
  post:function(u,t){const I=u.items;fgHand(u.RA,FG_P);
    if(I.atadura.visible){const d=fgStickLoose(u.RA,.3,-.2,FG_D),up=FV[2].set(0,1,0);up.addScaledVector(d,-up.dot(d)).normalize();setHeld(I.atadura,[FG_P.x+d.x*.02,FG_P.y+d.y*.02,FG_P.z+d.z*.02,d.x,d.y,d.z,up.x,up.y,up.z])}
    if(I.frasco.visible){const tilt=sm(6.6,7.0,t)*(1-sm(7.7,8.0,t)),d=fgStickLoose(u.RA,-1.2+1.0*tilt,.2,FG_D),up=FV[2].set(0,0,1);up.addScaledVector(d,-up.dot(d)).normalize();
      setHeld(I.frasco,[FG_P.x-d.x*.04,FG_P.y-d.y*.04,FG_P.z-d.z*.04,d.x,d.y,d.z,up.x,up.y,up.z])}}};
// o ferido: a pose final da morte 1 (deitado de costas), respirando; as mãos na barriga, depois de lado, no peito
// cotovelos do ferido deitado de costas: sempre para fora, para os pés e para o chão (sem o polo, a dica do cotovelo o
// dobrava para trás quando as mãos iam da barriga para o chão)
const PAT_EP=function(T){return {erP:[{t:0,v:[-1,-.45,-.8,1],f:0},{t:T,v:[-1,-.45,-.8,1],f:0}],elP:[{t:0,v:[1,-.45,-.8,1],f:0},{t:T,v:[1,-.45,-.8,1],f:0}]}};
const PAT_RB=['t',-.06,-.02,.215],PAT_LB=['t',.06,.0,.225],PAT_RS=['tg',-.3,-.04,.02,.05],PAT_LS=['tg',.3,-.04,.02,.05];
const PAT_LIE_O=Object.assign({still:99,body:[{t:.3,d:{}},{t:AG_T,d:{}}],head:[{t:.6,ang:[.15,-.45,0],f:0},{t:AG_T,ang:[.15,-.45,0],f:0}],
  rh:[{t:.6,a:PAT_RB,f:0},{t:AG_T,a:PAT_RB,f:0}],lh:[{t:.6,a:PAT_LB,f:0},{t:AG_T,a:PAT_LB,f:0}],
  er:[{t:.6,v:[-.3,.12,.02,.4],f:0},{t:AG_T,v:[-.3,.12,.02,.4],f:0}],el:[{t:.6,v:[.3,.12,.02,.4],f:0},{t:AG_T,v:[.3,.12,.02,.4],f:0}]},PAT_EP(AG_T));
// no socorro: as mãos saem da barriga e descansam no chão ao lado do quadril quando ele aperta o ferimento; a cada volta
// da atadura ele se contrai (a cabeça sobe um pouco); depois as mãos voltam para a barriga atada; levantado pela nuca, bebe
const PAT_CARE_O=Object.assign({still:99,body:[{t:.3,d:{}},{t:2.4,d:{}},{t:2.75,d:{tx:.05}},{t:3.1,d:{}},{t:3.55,d:{tx:.05}},{t:3.9,d:{}},{t:6.0,d:{},f:0},{t:6.7,d:{tx:.26},f:0},{t:8.1,d:{tx:.26},f:0},{t:8.8,d:{},f:0},{t:SU_T,d:{},f:0}],
  head:[{t:.6,ang:[.15,-.45,0],f:0},{t:1.8,ang:[.2,-.35,0]},{t:2.2,ang:[.32,-.2,0]},{t:2.75,ang:[.4,-.15,0]},{t:3.2,ang:[.3,-.25,0]},{t:3.6,ang:[.38,-.18,0]},{t:4.6,ang:[.22,-.35,0]},
    {t:5.8,ang:[.18,-.4,0]},{t:6.7,ang:[-.2,-.25,0],f:0},{t:8.1,ang:[-.2,-.25,0],f:0},{t:8.9,ang:[.12,-.4,0]},{t:10.4,ang:[.2,-.3,0]},{t:SU_T,ang:[.15,-.45,0],f:0}],
  rh:[{t:.6,a:PAT_RB,f:0},{t:1.6,a:PAT_RB,f:0},{t:2.15,a:PAT_RS,arc:[-.04,0,.06],f:0},{t:4.8,a:PAT_RS,f:0},{t:5.5,a:PAT_RB,arc:[-.03,0,.06],f:0},{t:SU_T,a:PAT_RB,f:0}],
  lh:[{t:.6,a:PAT_LB,f:0},{t:1.7,a:PAT_LB,f:0},{t:2.25,a:PAT_LS,arc:[.04,0,.06],f:0},{t:4.9,a:PAT_LS,f:0},{t:5.6,a:PAT_LB,arc:[.03,0,.06],f:0},{t:SU_T,a:PAT_LB,f:0}],
  er:[{t:.6,v:[-.3,.12,.02,.4],f:0},{t:SU_T,v:[-.3,.12,.02,.4],f:0}],el:[{t:.6,v:[.3,.12,.02,.4],f:0},{t:SU_T,v:[.3,.12,.02,.4],f:0}]},PAT_EP(SU_T));
const PAT_LIE=agony(HK1,PAT_LIE_O),PAT_CARE=agony(HK1,PAT_CARE_O);
// tempo do ferido: deitado, só respira (a partir de .6 s, quando as mãos já estão na barriga); no socorro, o tempo do trecho
SU_KNEEL.pat='lie';SU_CARE.pat='care';
// ---- o ferido: fuzileiro, sargento, tambor ou pioneiro, caído de costas, de bruços ou de lado (morte 1, 2 ou 3).
// De bruços ou de lado, enquanto o cirurgião se ajoelha ele fica na pose em que a agonia o deixou, respirando; depois
// vira de costas (o cirurgião segura o ombro que sobe e o deita devagar) e o socorro é o mesmo. As peças que caíram no
// chão (mosquete, espontão, machado, tambor e baquetas) ficam onde caíram.
const PATK={kind:'soldado',which:'morte1'};
const PAT_HK={morte1:HK1,morte2:HK2,morte3:HK3},PAT_FRZ={soldado:['musket'],sargento:['lanca'],tambor:['tambor','bqD','bqE'],pioneiro:['machado']};
function patHoldO(o){const H={still:99};['body','head','rh','lh','er','el','erP','elP'].forEach(function(k){if(!o[k])return;const q=Object.assign({},o[k][o[k].length-1]);delete q.arc;delete q.t;delete q.f;
    H[k]=[Object.assign({t:.3,f:0},q),Object.assign({t:AG_T,f:0},q)]});return H}
const PAT_LC={};
function patL(kind,tag,which){const ck=kind+'|'+tag+'|'+(tag==='hold'?which:'');if(PAT_LC[ck])return PAT_LC[ck];
  const fig=kind!=='soldado',w=tag==='hold'?which:'morte1',K=fig?fgHurt(kind,w):PAT_HK[w];
  const o=tag==='care'?PAT_CARE_O:tag==='lie'?PAT_LIE_O:patHoldO(fig&&w==='morte2'?fgAgO(AGONY[w].L.o,.35,0,.64):AGONY[w].L.o);
  const L=agony(K,o);if(fig){L.fk=kind;L.which=w;L.T=AG_T;L.die=true;L.ag=true;L.rel=0;L.fall=K.fall;L.sticks=K.sticks}else L.gc=[FG_GP.pack];
  return PAT_LC[ck]=L}
function patRun(u,L,t,now){if(L.fk)runFig(u,L,t,now);else runTL(u,L,t)}
// o tronco do fuzileiro deitado de costas no começo do socorro (espaço da figura do ferido): todos são postos aí
const PAT_REF={p:[.1676,.272,-.4591],yaw:2.8322},PAT_SUR=(function(){const c=Math.cos(-PAT_ROT),s=Math.sin(-PAT_ROT),x=-PAT_POS[0],z=-PAT_POS[2];return [x*c+z*s,-x*s+z*c]})();
const PQ=[new THREE.Quaternion(),new THREE.Quaternion(),new THREE.Quaternion()],PVv=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
function patTorso(u){const q=new THREE.Quaternion().multiplyQuaternions(u.root.quaternion,u.torso.quaternion),p=u.torso.position.clone().applyQuaternion(u.root.quaternion).add(u.root.position);
  return {q:q,p:p,y:new THREE.Vector3(0,1,0).applyQuaternion(q),z:new THREE.Vector3(0,0,1).applyQuaternion(q)}}
// giro em volta do eixo vertical (th) e deslocamento (dx, dz) de toda a figura, aplicado na raiz
function patMove(u,a){PQ[0].setFromAxisAngle(PVv[0].set(0,1,0),a.th);u.root.quaternion.premultiply(PQ[0]);u.root.position.applyQuaternion(PQ[0]);u.root.position.x+=a.dx;u.root.position.z+=a.dz;u.root.updateMatrix()}
function patFit(T,tp,off){const yaw=Math.atan2(T.y.x,T.y.z),th=tp.yaw-yaw,c=Math.cos(th),s=Math.sin(th),x=T.p.x*c+T.p.z*s,z=-T.p.x*s+T.p.z*c;return {th:th,dx:tp.p[0]+off[0]-x,dz:tp.p[2]+off[1]-z}}
// mundo (espaço da figura) das peças que caíram, para congelá-las
function patItemsW(u){const T=patTorso(u),R={};(PAT_FRZ[u.fk||'soldado']||[]).forEach(function(n){const o=n==='musket'?u.musket:u.items&&u.items[n];if(!o)return;
    R[n]={q:new THREE.Quaternion().multiplyQuaternions(T.q,o.quaternion),p:o.position.clone().applyQuaternion(T.q).add(T.p),v:o.visible}});return R}
function patFreeze(u){const W=u._al&&u._al.items;if(!W)return;const T=patTorso(u),qi=T.q.clone().invert();
  for(const n in W){const o=n==='musket'?u.musket:u.items[n];if(!o)continue;o.quaternion.multiplyQuaternions(qi,W[n].q);o.position.copy(W[n].p).sub(T.p).applyQuaternion(qi);o.visible=W[n].v;o.updateMatrix()}}
// alinhamentos (calculados uma vez para cada tipo e queda): B = de costas no lugar do socorro; A = caído como a agonia deixou
function patCalc(u,now){const P={kind:u.fk||'soldado',which:PATK.which},al={k:P.kind+'|'+P.which};
  patRun(u,patL(P.kind,'care'),.6,now);al.B=patFit(patTorso(u),PAT_REF,[0,0]);
  if(P.which!=='morte1'){patMove(u,al.B);al.sB=poseSnap(u);al.TB=patTorso(u);
    const away=[PAT_REF.p[0]-PAT_SUR[0],PAT_REF.p[2]-PAT_SUR[1]],la=Math.hypot(away[0],away[1]);
    patRun(u,patL(P.kind,'hold',P.which),.6,now);let TA=patTorso(u);
    // de bruços: começa 16 cm mais longe (rola para o lado do cirurgião); de lado: 12 cm para o lado do peito
    let off=[away[0]/la*.16,away[1]/la*.16];
    if(P.which==='morte3'){const a0=patFit(TA,PAT_REF,[0,0]),c=Math.cos(a0.th),s=Math.sin(a0.th),zx=TA.z.x*c+TA.z.z*s,zz=-TA.z.x*s+TA.z.z*c,l=Math.hypot(zx,zz)||1;off=[zx/l*.12,zz/l*.12]}
    al.A=patFit(TA,PAT_REF,off);patMove(u,al.A);al.sA=poseSnap(u);al.TA=patTorso(u);al.items=patItemsW(u);
    // de bruços: no meio do giro ele está de lado, com o peito para o cirurgião
    if(P.which==='morte2'){const qB=al.sB.q[0],L=new THREE.Vector3(0,1,0).applyQuaternion(al.sA.q[0]).add(new THREE.Vector3(0,1,0).applyQuaternion(qB)).normalize(),best={d:-9,q:null};
      [1,-1].forEach(function(sg){const q=new THREE.Quaternion().setFromAxisAngle(L,sg*Math.PI/2).multiply(qB),ch=new THREE.Vector3(0,0,1).applyQuaternion(new THREE.Quaternion().multiplyQuaternions(q,al.sB.q[1])),
        d=ch.x*(PAT_SUR[0]-PAT_REF.p[0])+ch.z*(PAT_SUR[1]-PAT_REF.p[2]);if(d>best.d){best.d=d;best.q=q}});
      al.qM=best.q;al.pM=al.sA.p[0].clone().add(al.sB.p[0]).multiplyScalar(.5);al.pM.y+=.1}}
  u._al=al;u._alk=al.k}
// virando de costas (s de 0 a 1): os ossos vão da pose caída para a de costas; a raiz gira em volta do eixo do corpo
function patRoll(u,s,now){const al=u._al,A=al.sA,B=al.sB;
  const legs=[u.LL.hip,u.LL.knee,u.RL.hip,u.RL.knee];
  for(let i=0;i<A.o.length&&i<B.o.length;i++){const o=A.o[i];if(i===0)continue;
    // as pernas passam esticadas no meio do giro (rolar com elas dobradas as levantava do chão)
    if(legs.indexOf(o)>=0){if(s<.5)o.quaternion.copy(A.q[i]).slerp(PQ[2].set(0,0,0,1),2*s);else o.quaternion.copy(PQ[2].set(0,0,0,1)).slerp(B.q[i],2*s-1)}
    else o.quaternion.copy(A.q[i]).slerp(B.q[i],s);o.position.copy(A.p[i]).lerp(B.p[i],s);o.updateMatrix()}
  const r=u.root;if(al.qM){if(s<.5)r.quaternion.copy(A.q[0]).slerp(al.qM,2*s);else r.quaternion.copy(al.qM).slerp(B.q[0],2*s-1);
      const C=PVv[1].copy(al.pM).multiplyScalar(2).sub(PVv[2].copy(A.p[0]).add(B.p[0]).multiplyScalar(.5));
      r.position.copy(A.p[0]).multiplyScalar((1-s)*(1-s)).addScaledVector(C,2*s*(1-s)).addScaledVector(B.p[0],s*s)}
  else{r.quaternion.copy(A.q[0]).slerp(B.q[0],s);r.position.copy(A.p[0]).lerp(B.p[0],s);r.position.y+=.05*Math.sin(Math.PI*s)}
  r.updateMatrix();if(u.shako)u.shako.matrix.identity();groundClamp(u,u.fk==='pioneiro'?[FG_GP.pack,FG_GP.pio]:u.fk==='cirurgiao'?null:[FG_GP.pack])}
// pose do ferido para o trecho do cirurgião: 'lie' (esperando), 'roll' (virando), 'care' (sendo tratado); pb = a mistura do corte
const PB_A2={q:[],p:[],o:[],v:[]};
function patPose(u,seg,t,now){const P={kind:u.fk||'soldado',which:PATK.which},tag=seg.L&&seg.L.pat,alt=P.which!=='morte1';
  if(u._alk!==P.kind+'|'+P.which)patCalc(u,now);const al=u._al;
  if(tag==='care'||seg.pb)u._rolled=true;
  if(seg.pb){const q=seg.pb(t),L=patL(P.kind,'care');patRun(u,L,Math.max(.6,q[0]),now);patMove(u,al.B);poseSnap(u,PB_A2);patRun(u,L,q[1],now);patMove(u,al.B);poseMix(u,PB_A2,q[2])}
  else if(tag==='care'){patRun(u,patL(P.kind,'care'),Math.max(.6,seg.map(t)),now);patMove(u,al.B)}
  else if(tag==='roll'&&alt){patRoll(u,sm(.5,2.3,seg.map(t)),now)}
  else if(!alt||u._rolled){patRun(u,patL(P.kind,'lie'),.6+now%8,now);patMove(u,al.B)}
  else{patRun(u,patL(P.kind,'hold',P.which),.6+now%8,now);patMove(u,al.A)}
  if(alt&&(u._rolled||tag==='roll'))patFreeze(u)}

// modos do cirurgião: os do capitão (sabre) e o socorro; ajoelhado ('joelho'), qualquer outro modo antes levanta
const SUR_MODES={};
Object.keys(CAP_MODES).forEach(function(k){SUR_MODES[k]=function(o){const r=CAP_MODES[k](o==='joelho'?false:o);if(o==='joelho')r[0]=[aSeg(SU_KNEEL,{rev:true,out:false,ph:'Levantar'})].concat(r[0]);return r}});
const suCare=function(){return aSeg(SU_CARE,{out:'joelho',cut:function(t){return cutSeg(SU_CARE,t,.9,'joelho')}})};
// virar o ferido de costas: a mão esquerda pega o ombro de perto quando ele começa a subir e acompanha até deitá-lo,
// a direita no quadril (pontos medidos no giro do ferido, no espaço do cirurgião)
function suRoll(sh,hp){return {T:2.8,ph:'Virar o ferido de costas',gc:[null],pat:'roll',
  body:[{t:0,b:B_SKN,f:0},{t:.8,b:BP({ry:.52,tx:.7,ty:.08,lhx:-.12,lkx:1.6,rhx:-.04,rkx:1.62})},{t:1.6,b:BP({ry:.52,tx:.66,ty:.12,lhx:-.12,lkx:1.6,rhx:-.04,rkx:1.62})},{t:2.2,b:BP({ry:.52,tx:.58,lhx:-.12,lkx:1.6,rhx:-.04,rkx:1.62})},{t:2.8,b:B_SKN,f:0}],
  lh:[{t:0,a:SU_LH0,f:0},{t:.85,a:fP(sh[0],0,.03,-.07)}].concat(sh.slice(1).map(function(p,i){return {t:[1.4,1.75,2.15][i],a:fP(p,0,.03,-.07)}}),[{t:2.8,a:SU_LH0,f:0}]),
  rh:[{t:0,a:SU_RH0,f:0},{t:.85,a:fP(hp[0],0,.03,-.07)}].concat(hp.slice(1).map(function(p,i){return {t:[1.4,1.75,2.15][i],a:fP(p,0,.03,-.07)}}),[{t:2.8,a:SU_RH0,f:0}]),
  er:[{t:0,v:[-.3,0,-.1,.4],f:0},{t:1.4,v:[-.35,.05,-.05,.5]},{t:2.8,v:[-.3,0,-.1,.4],f:0}],el:[{t:0,v:[.3,0,-.1,.4],f:0},{t:1.4,v:[.4,.05,0,.5]},{t:2.8,v:[.3,0,-.1,.4],f:0}],
  head:[{t:0,look:fP(SBL),f:0},{t:.8,look:fP(SCH)},{t:2.2,look:fP(SHD)},{t:2.8,look:fP(SBL),f:0}]}}
const SU_ROLL2=suRoll([[.2,.36,.62],[.19,.55,.63],[.16,.56,.73],[.14,.4,.79]],[[-.27,.33,.6],[-.25,.38,.53],[-.23,.36,.47],[-.22,.31,.42]]),
  SU_ROLL3=suRoll([[.19,.58,.47],[.13,.58,.68],[.12,.5,.74],[.14,.4,.78]],[[-.17,.4,.36],[-.19,.42,.43],[-.2,.38,.46],[-.22,.32,.44]]);
SUR_MODES.socorrer=function(o){if(o==='joelho')return [[],[suCare()]];const R=PATK.which==='morte2'?[aSeg(SU_ROLL2,{out:'joelho'})]:PATK.which==='morte3'?[aSeg(SU_ROLL3,{out:'joelho'})]:[];
  return [(o?[CS.guard(.3),CS.sheathe()]:[]).concat([aSeg(SU_KNEEL,{out:'joelho'})],R),[suCare()]]};
const FIG_MODES={sargento:SG_MODES,tambor:TB_MODES,pioneiro:PIO_MODES,cirurgiao:SUR_MODES};
const FIG_ACTS={sargento:[['repouso','Repouso'],['pistola','Pistola'],['espontao','Espontão']],tambor:[['repouso','Repouso'],['tocar','Tocar'],['espada','Espada']],
  pioneiro:[['repouso','Repouso'],['machado','Machado'],['cavar','Cavar'],['construir','Construir']]};
