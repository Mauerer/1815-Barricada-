// ================= CORPO A CORPO: BLOQUEIO, GOLPES DO PORTA-BANDEIRA, AGARRÃO E DEVORADO =================
// Cenas com o soldado e até três infectados. Uma cena tem a linha do tempo do soldado (uma para quem luta com arma de
// duas mãos: mosquete, espontão, machado; outra para quem luta de espada: capitão, cirurgião, tambor, porta-bandeira) e a
// de cada infectado (onde está em relação ao soldado, a pose do corpo e, quando agarra, onde ficam as mãos).
// As mãos mandam: a arma de duas mãos passa pelas duas mãos (a de trás na empunhadura, a da frente corre por ela); a
// espada vai na mão direita, apontada para onde a linha do tempo diz. O que um faz no outro é sempre medido no corpo do
// outro naquele instante: as mãos do infectado ficam nos ombros do soldado para onde quer que ele vá, e as do soldado
// empurram o peito do infectado. Vale para qualquer figura: o que muda é a arma.
const CQT=[0,1,2,3,4,5,6,7,8,9,10,11].map(function(){return new THREE.Vector3()});
function cqRig(){const b=rig(LowPoly.BONES);return {bones:b,root:b[0],torso:b[1],head:b[3],LA:{sh:b[4],el:b[5]},RA:{sh:b[6],el:b[7]},LL:{hip:b[8],knee:b[9]},RL:{hip:b[10],knee:b[11]}}}
let CQ_S=null,CQ_Z=null;
const CQZK=ZSK.concat(['rx']);
function ZP(o,base){return Object.assign({},base||ZS_IDLE,o)}
function cqBodyAt(K,t,np){const v=herm(K,t,function(i){const b=K[i].b;return BKEYS.map(function(k){return b[k]!==undefined?b[k]:(k==='ry'?RY:0)})}),b={};BKEYS.forEach(function(k,i){b[k]=v[i]});b.hx=0;b.hy=0;b.hz=0;if(np&&b.rp<0)b.ry-=.11*Math.min(1,-b.rp/1.3);return b}
function cqZAt(K,t){const v=herm(K,t,function(i){return CQZK.map(function(k){return K[i].v[k]||0})}),o={};CQZK.forEach(function(k,i){o[k]=v[i]});return o}
function cqZPlace(Z,t){return herm(Z.place,t,function(i){return Z.place[i].v})}
// ponto do tronco (ou da cintura, se rt) do soldado, no espaço da figura dele
function cqSoldPt(SC,cls,t,p,rt,out,np){if(!CQ_S)CQ_S=cqRig();const L=SC.sold[cls];setBody(CQ_S,cqBodyAt(L.body,t,np));if(L.gc)groundClamp(CQ_S,np?CQ_GCN:L.gc[0],L.gc[1]);CQ_S.root.updateMatrix();CQ_S.torso.updateMatrix();
  out.set(p[0],p[1],p[2]);if(!rt)out.applyMatrix4(CQ_S.torso.matrix);return out.applyMatrix4(CQ_S.root.matrix)}
// ponto do tronco do infectado zi, no espaço da figura do soldado
function cqZombPt(SC,zi,t,p,out){if(!CQ_Z)CQ_Z=cqRig();const Z=SC.z[zi],A=Z.die||Z.hit;
  if(A&&t>A.t){const pu=FC.u;zdPoseZ(CQ_Z,Z.die?ZDEATH[A.k]:ZHIT[A.k],t-A.t);if(pu)fBegin(pu);t=A.t}else setZ(CQ_Z,cqZAt(Z.body,t));CQ_Z.root.updateMatrix();CQ_Z.torso.updateMatrix();
  out.set(p[0],p[1],p[2]);if(p[3]!=='r')out.applyMatrix4(CQ_Z.torso.matrix);out.applyMatrix4(CQ_Z.root.matrix);const q=cqZPlace(Z,t),c=Math.cos(q[2]),s=Math.sin(q[2]),x=out.x,z=out.z;out.x=x*c+z*s+q[0];out.z=-x*s+z*c+q[1];return out}
const CQ_GCN=[[[.1,.1,-.1],[-.1,.1,-.1],[.1,.42,-.11],[-.1,.42,-.11]]];
function cqNoPack(u){return !!(u.officer||u.ensign||u.fk==='cirurgiao')}
const CQP={peito:[0,.27,.1],pescoco:[0,.42,.07],rosto:[0,.56,.1],cabeca:[0,.57,.02],ombroD:[-.19,.37,.03],ombroE:[.19,.37,.03],barriga:[0,.1,.11],nuca:[0,.47,-.05],costas:[0,.28,-.11],joelhoE:[.095,-.44,.03,'r'],joelhoD:[-.095,-.44,.03,'r']};
// âncora de uma chave do soldado: {a} comum, ou {z:[infectado, parte, dx,dy,dz]} = parte do corpo do infectado agora
function cqAnc(k,S){if(k.z){const p=cqZombPt(S.SC,k.z[0],k.at!==undefined?k.at:S.t,CQP[k.z[1]],CQT[9]);return ['f',p.x+(k.z[2]||0),p.y+(k.z[3]||0),p.z+(k.z[4]||0)]}return k.a||k.look}
// ---- a arma de cada figura. Todas têm o eixo y ao longo do comprimento, a partir da empunhadura (ou do pé da haste)
function cqWeapon(u){const I=u.items||{};
  if(u.fk==='sargento')return {o:I.lanca,two:1,ga:[0,.95,0],gs:.5,fist:1,up:[0,0,1],cls:'bar',wk:'lanca'};
  if(u.fk==='pioneiro')return {o:I.machado,two:1,ga:[0,.1,0],gs:.5,fist:1,up:[0,.5,1],cls:'bar',wk:'machado'};
  if(u.fk==='tambor')return {o:I.espada,cls:'sw',scab:LowPoly.SCAB.espada};
  if(u.fk==='cirurgiao')return {o:I.sabre,cls:'sw',scab:LowPoly.SCAB.sabre};
  if(u.officer)return {o:u.sabre,cls:'sw',scab:u.scabLen||LowPoly.SCAB.sabre};
  if(u.ensign)return {o:u.sword,cls:'sw',staff:1};
  return {o:u.musket,two:1,mus:1,ga:[.02,.3,-.01],gs:.3,up:[0,1,0],cls:'bar',wk:'mus'}}
// a cena de um nome para esta figura (os golpes têm uma por arma) e a chave da linha do tempo do soldado nela
function cqScene(name,wk){const S=CQ_SC[name];if(!S||!S.by)return S;return S.by[wk]||S.by[wk==='sw'?'sw':'bar']||null}
function cqKey(SC,W){const wk=typeof W==='string'?W:(W.wk||W.cls);return SC.sold[wk]?wk:(wk==='sw'?'sw':'bar')}
function cqPassive(u,W){const I=u.items||{};
  if(W.mus){if(u.ramrod)u.ramrod.visible=false;if(u.cart)u.cart.visible=false}
  else if(u.fk==='sargento'){fgPassive(u,'carga');setHeld(I.pistola,hpRes(P_TUCK))}
  else if(u.fk==='pioneiro')fgPassive(u,null);
  else if(u.fk==='tambor')fgPassive(u,'espada');
  else if(u.fk==='cirurgiao')fgPassive(u,null);
  else if(u.officer&&u.pistol){setHeld(u.pistol,hpRes(P_TUCK));if(u.pCock){u.pCock.rotation.x=PISC.cockHalf;u.pFriz.rotation.x=0}if(u.cart)u.cart.visible=false}}
// pose de uma peça: o ponto local ga fica em A, o eixo y em d, o z o mais perto possível de up (tudo no espaço do tronco)
function cqPose(ga,A,d,up){const y=CQT[10].copy(d).normalize(),z=CQT[11].set(up[0],up[1],up[2]);z.addScaledVector(y,-z.dot(y));if(z.lengthSq()<1e-6)z.set(0,0,1).addScaledVector(y,-y.z);z.normalize();
  const xx=y.y*z.z-y.z*z.y,xy=y.z*z.x-y.x*z.z,xz=y.x*z.y-y.y*z.x;
  return [A.x-xx*ga[0]-y.x*ga[1]-z.x*ga[2],A.y-xy*ga[0]-y.y*ga[1]-z.y*ga[2],A.z-xz*ga[0]-y.z*ga[1]-z.z*ga[2],y.x,y.y,y.z,z.x,z.y,z.z]}
function cqDir(v,sp,out){if(sp!=='f')return out.set(v[0],v[1],v[2]);const o=anchor(['f',0,0,0],CQT[8]).clone();return out.copy(anchor(['f',v[0],v[1],v[2]],CQT[8])).sub(o)}
const CQ_ER=[-.3,.05,-.05,.4],CQ_EL=[.3,.05,-.05,.4],CQ_STAFF=['c',.012,.3,.012];
const CQ_DROP={bar:HP([-.5,.03,.2],[.93,0,.36],[0,1,0],'f'),sw:HP([-.42,.02,.28],[.35,0,.94],[1,0,0],'f'),staff:HP([.42,.035,.25],[.25,.03,-.97],[0,1,0],'f')};
// roda o soldado (qualquer figura) na linha do tempo L da cena, no instante t. S = {SC, cls, t}
function runCQ(u,L,t,now,S){const W=cqWeapon(u);FC.now=now;
  const np=cqNoPack(u);setBody(u,cqBodyAt(L.body,t,np));if(L.gc)groundClamp(u,np?CQ_GCN:L.gc[0],L.gc[1]);if(u.shako)u.shako.matrix.identity();fBegin(u);cqPassive(u,W);
  const P=function(K){return herm(K,t,function(i){const p=anchor(cqAnc(K[i],S),FV[3]);return [p.x,p.y,p.z]})};
  const rh=P(L.rh),lh=P(L.lh),er=L.er?herm(L.er,t,function(i){return L.er[i].v}):CQ_ER,el=L.el?herm(L.el,t,function(i){return L.el[i].v}):CQ_EL;
  H1.set(rh[0],rh[1],rh[2]);H2.set(lh[0],lh[1],lh[2]);ikN(u.RA,H1,-1,er,Math.max(0,er[3]));ikN(u.LA,H2,1,el,Math.max(0,el[3]));
  const dw=L.drop?sm(L.drop[0],L.drop[1],t):0;let pose;
  // porta-bandeira: a bandeira na mão esquerda, o pé da haste no bocal da correia
  if(W.staff){const sv=hpRes(HP([EN_SOCK[0],EN_SOCK[1],EN_SOCK[2]],[EN_AX[0]+.02*Math.sin(now*.8),EN_AX[1],EN_AX[2]+.015*Math.sin(now*1.3)],[0,0,1],'r'));
    if(dw>0){const g=hpRes(CQ_DROP.staff),k=sm(.05,1,dw);for(let i=0;i<9;i++)sv[i]+=(g[i]-sv[i])*k}
    setHeld(u.colour,sv);if(dw<.05){anchor(CQ_STAFF,H2);ikN(u.LA,H2,1,[.3,0,0],.4)}if(u.flag){u.flag.adv=0;flagUpdate(u,now)}}
  if(W.two){const A=fgHand(u.RA,CQT[0]),B=fgHand(u.LA,CQT[1]),d=CQT[2].subVectors(B,A);if(d.lengthSq()<1e-6)d.set(0,1,0);d.normalize();
    if(W.fist){sgFist(u.RA,A,d,.04,CQT[3]);sgFist(u.LA,B,d,.03,CQT[4]);CQT[5].subVectors(B,CQT[4]);A.copy(CQT[3]);d.subVectors(CQT[4],A).normalize()}else CQT[5].set(0,0,0);
    W.gl=CQT[7].subVectors(B,A).length();
    // mira: a arma aponta da mão de trás para o alvo (a estocada acerta onde o outro está); as mãos seguem a arma
    if(L.aim){const K=L.aim,v=herm(K,t,function(i){const q=anchor(cqAnc(K[i],S),FV[3]);return [q.x,q.y,q.z,K[i].w===undefined?1:K[i].w]});
      if(v[3]>.001){CQT[6].set(v[0],v[1],v[2]).sub(A).normalize();d.lerp(CQT[6],Math.min(1,v[3])).normalize()}}
    let up=W.up;if(L.wu){const K=L.wu;up=herm(K,t,function(i){const q=cqDir(K[i].v,K[i].sp,CQT[6]);return [q.x,q.y,q.z]})}
    pose=cqPose(W.ga,A,d,up);
    if(dw<=0&&!W.mus){const gs=L.gs?herm(L.gs,t,function(i){return [L.gs[i].v]})[0]:W.gs;H2.copy(A).addScaledVector(d,gs).add(CQT[5]);ikN(u.LA,H2,1,el,Math.max(0,el[3]))}}
  else{const A=fgHand(u.RA,CQT[0]),K=L.wd,v=herm(K,t,function(i){const k=K[i],d=cqDir(k.v,k.sp,CQT[6]).clone(),q=cqDir(k.u||[0,.3,1],k.sp,CQT[6]);return [d.x,d.y,d.z,q.x,q.y,q.z]});
    pose=cqPose([0,0,0],A,CQT[2].set(v[0],v[1],v[2]),[v[3],v[4],v[5]])}
  if(dw>0){const g=hpRes(CQ_DROP[W.cls]);for(let i=0;i<9;i++)pose[i]+=(g[i]-pose[i])*dw;pose[1]+=Math.sin(Math.PI*dw)*.06}
  // mosquete: a pose acima é a da origem da peça (a soleira); setMusket quer o ponto de equilíbrio (PIV adiante). A mão esquerda
  // vai para o fuste, à distância em que as mãos já estavam (nunca antes da bandoleira nem depois da segunda braçadeira)
  if(W.mus){const gl=W.gl||0;pose[0]+=pose[3]*PIV;pose[1]+=pose[4]*PIV;pose[2]+=pose[5]*PIV;setMusket(u,pose);
    if(dw<=0){H2.copy(anchor(['m',0,Math.max(L.lmin||.58,Math.min(.86,W.ga[1]+gl)),-.036],CQT[6]));ikN(u.LA,H2,1,el,Math.max(0,el[3]))}}else setHeld(W.o,pose);
  if(W.scab)scabSet(u,S_SHEATH,W.scab,W.o);
  const h=herm(L.head,t,function(i){const k=L.head[i];return k.ang?k.ang:headAngles({look:cqAnc(k,S)})});u.head.rotation.set(Math.min(h[0],.8),h[1],h[2])}   // olhar para o chão aos pés: o pescoço dobra até uns 45 graus, não mais
// roda o infectado zi da cena: lugar (devolvido: [x, z, giro] no espaço da figura do soldado), corpo e mãos
function cqZomb(z,SC,zi,cls,t,np){const Z=SC.z[zi];z.cqDie=null;
  // morto pelo golpe: a queda (zmorte.js) começa da pose em que ele estava no instante do golpe, no lugar em que estava
  if(Z.die&&t>=Z.die.t){const q=cqZombKey(z,SC,zi,cls,Z.die.t,np),d=t-Z.die.t;z._cqs=poseSnap(z,z._cqs);zDeathShow(z,Z.die.k,d);if(d<ZD_BL)poseMix(z,z._cqs,sm(0,ZD_BL,d));z.cqDie={k:Z.die.k,d:d};return q}
  // dano que não mata: a reação (o corpo deslocado) e depois fica onde parou
  if(Z.hit&&t>=Z.hit.t){const q=cqZombKey(z,SC,zi,cls,Z.hit.t,np),d=t-Z.hit.t,H=ZHIT[Z.hit.k];z._cqs=poseSnap(z,z._cqs);zUncut(z);zAnim(z,H,'zh'+Z.hit.k,Math.min(d,H.T));if(d<ZD_BL)poseMix(z,z._cqs,sm(0,ZD_BL,d));
    if(d>H.T){const f=Math.sin((d-H.T)*2.2);z.torso.rotation.x+=.03*f;z.head.rotation.z+=.05*f}return q}
  zUncut(z);return cqZombKey(z,SC,zi,cls,t,np)}
function cqZombKey(z,SC,zi,cls,t,np){const Z=SC.z[zi];[z.LA,z.RA].forEach(function(a){if(a._g){a.sh.position.sub(a._g);a._g.set(0,0,0)}});
  const o=cqZAt(Z.body,t);(Z.bite||[]).forEach(function(b){const w=sm(b[0],b[0]+.3,t)*(1-sm(b[1]-.3,b[1],t));o.hx+=w*b[3]*Math.sin(b[2]*t);o.tx+=w*b[3]*.25*Math.sin(b[2]*t+.6)});
  if(Z.walk){const w=1-sm(Z.walk[1]-.35,Z.walk[1],t),ph=t*7.5+zi*1.7,sw=Math.sin(ph);if(w>0){o.lhx+=w*sw*.45;o.rhx-=w*sw*.45;o.lkx+=w*Math.max(0,-sw)*.8;o.rkx+=w*Math.max(0,sw)*.8;o.ry-=w*Math.abs(Math.cos(ph))*.03;o.rrz+=w*sw*.06;o.lsx+=w*sw*.15;o.rsx-=w*sw*.15}}
  if(Z.claw){const f=Math.sin(t*9+zi);o.lsx+=f*.5;o.rsx-=f*.5}
  setZ(z,o);fBegin(z);const q=cqZPlace(Z,t),c=Math.cos(q[2]),s=Math.sin(q[2]);
  [['rh',z.RA,-1],['lh',z.LA,1]].forEach(function(A){const K=Z[A[0]];if(!K)return;
    const v=herm(K,t,function(i){const k=K[i];if(!k.w){const p=fgHand(A[1],CQT[6]);return [p.x,p.y,p.z,0]}
      const p=k.p?CQT[7].set(k.p[0],k.p[1],k.p[2]):cqSoldPt(SC,cls,t,k.st||k.sr,!!k.sr,CQT[7],np);if(k.o){p.x+=k.o[0];p.y+=k.o[1];p.z+=k.o[2]}
      const dx=p.x-q[0],dz=p.z-q[1],a=anchor(['f',dx*c-dz*s,p.y,dx*s+dz*c],CQT[8]);return [a.x,a.y,a.z,1]});
    if(v[3]>.002){CQT[6].set(v[0],v[1],v[2]);ikN(A[1],CQT[6],A[2],[A[2]*.32,-.08,.0],.45)}});
  return q}
// para o banco de testes: role < 0 = o soldado; senão o infectado desse número (devolve onde ele fica)
function cqDemo(u,name,role,t,cls,np){if(role<0){const W=cqWeapon(u),SC=cqScene(name,W.wk||W.cls),k=cqKey(SC,W);runCQ(u,SC.sold[k],t,t,{SC:SC,cls:k,t:t});return SC.ph(t)}
  const SC=cqScene(name,cls||'bar');if(role>=50){const Z=SC.z[role-50],q=cqZPlace(Z,Math.min(t,Z.die?Z.die.t:t));if(Z.die)zPropShow(u,Z.die.k,t-Z.die.t);else{zUncut(u);u.root.position.set(0,-60,0)}return q}
  return cqZomb(u,SC,role,cqKey(SC,cls||'bar'),t,!!np)}

// ---------- guardas de onde tudo parte
// duas mãos: arma atravessada na frente do peito, a ponta alta à esquerda (pé esquerdo à frente)
const CQG_B=B_GUARD,CQG_RH=['t',-.2,-.03,.2],CQG_LH=['t',.13,.3,.34],CQG_ER=[-.34,.06,-.08,.5],CQG_EL=[.2,.04,.2,.4];
// espada: a guarda do capitão (pé direito à frente), a mão esquerda na cintura
const CQS_B=B_OG,CQS_RH=['t',-.22,.2,.36],CQS_WD=[-.12,.55,.83],CQS_ER=[-.3,.1,.1,.3];
const fZ=function(x,y,z){return ['f',x,y,z]};

// ---------- BLOQUEIO: o infectado arma a garra direita e rasga; o soldado ergue a arma e apara o antebraço dele no alto,
// à esquerda; cede um pouco com o choque, empurra de volta (o infectado cambaleia para trás) e volta à guarda
const BK_T=2.4,BK_H=.62,BK_C=[.1,1.6,.42];
const CQ_BLOCK={T:BK_T,n:1,
  ph:function(t){return t<.3?'Em guarda':t<BK_H?'Erguer a arma':t<BK_H+.22?'Aparar a garra':t<1.45?'Empurrar':'Em guarda'},
  ev:[[BK_H,'choque']],
  sold:{
    bar:{T:BK_T,
      body:[{t:0,b:CQG_B,f:0},{t:.3,b:CQG_B,f:0},{t:BK_H-.06,b:BP({ry:RY-.06,yaw:-.2,ty:-.05,tx:.0,lhx:-.4,lkx:.34,rhx:.3,rkx:.24}),f:0},{t:BK_H+.1,b:BP({ry:RY-.09,rz:-.03,yaw:-.2,ty:-.04,tx:-.07,lhx:-.4,lkx:.42,rhx:.3,rkx:.34}),f:0},
        {t:1.0,b:BP({ry:RY-.07,rz:.1,yaw:-.22,ty:-.1,tx:.2,lhx:-.62,lkx:.5,rhx:.42,rkx:.1}),f:0},{t:1.25,b:BP({ry:RY-.07,rz:.1,yaw:-.22,ty:-.1,tx:.18,lhx:-.62,lkx:.5,rhx:.42,rkx:.1}),f:0},{t:1.9,b:CQG_B,f:0},{t:BK_T,b:CQG_B,f:0}],
      rh:[{t:0,a:CQG_RH,f:0},{t:.3,a:CQG_RH,f:0},{t:BK_H-.06,a:fZ(-.22,1.44,.3),f:0},{t:BK_H+.1,a:fZ(-.22,1.4,.23),f:0},{t:1.0,a:fZ(-.2,1.4,.52),f:0},{t:1.25,a:fZ(-.2,1.4,.5),f:0},{t:1.9,a:CQG_RH,f:0},{t:BK_T,a:CQG_RH,f:0}],
      lh:[{t:0,a:CQG_LH,f:0},{t:.3,a:CQG_LH,f:0},{t:BK_H-.06,a:fZ(.3,1.67,.38),f:0},{t:BK_H+.1,a:fZ(.3,1.62,.31),f:0},{t:1.0,a:fZ(.3,1.6,.62),f:0},{t:1.25,a:fZ(.3,1.6,.6),f:0},{t:1.9,a:CQG_LH,f:0},{t:BK_T,a:CQG_LH,f:0}],
      er:[{t:0,v:CQG_ER,f:0},{t:BK_H,v:[-.42,.1,.0,.6]},{t:1.9,v:CQG_ER,f:0}],el:[{t:0,v:CQG_EL,f:0},{t:BK_H,v:[.42,.22,.08,.6]},{t:1.9,v:CQG_EL,f:0}],
      head:[{t:0,look:FOE,f:0},{t:BK_H-.1,look:fZ(.1,1.7,.9)},{t:1.0,z:[0,'rosto']},{t:BK_T,look:FOE,f:0}]},
    sw:{T:BK_T,
      body:[{t:0,b:CQS_B,f:0},{t:.3,b:CQS_B,f:0},{t:BK_H-.06,b:BP({ry:RY-.06,yaw:.2,ty:.3,tx:.0,rhx:-.36,rkx:.34,lhx:.25,lkx:.2}),f:0},{t:BK_H+.1,b:BP({ry:RY-.09,rz:-.03,yaw:.2,ty:.3,tx:-.07,rhx:-.36,rkx:.42,lhx:.25,lkx:.3}),f:0},
        {t:1.0,b:BP({ry:RY-.07,rz:.08,yaw:.3,ty:.5,tx:.16,rhx:-.55,rkx:.46,lhx:.34,lkx:.12}),f:0},{t:1.25,b:BP({ry:RY-.07,rz:.08,yaw:.3,ty:.5,tx:.15,rhx:-.55,rkx:.46,lhx:.34,lkx:.12}),f:0},{t:1.9,b:CQS_B,f:0},{t:BK_T,b:CQS_B,f:0}],
      rh:[{t:0,a:CQS_RH,f:0},{t:.3,a:CQS_RH,f:0},{t:BK_H-.06,a:fZ(-.12,1.5,.36),f:0},{t:BK_H+.1,a:fZ(-.12,1.46,.3),f:0},{t:1.0,a:fZ(.02,1.36,.52),f:0},{t:1.25,a:fZ(.02,1.36,.5),f:0},{t:1.9,a:CQS_RH,f:0},{t:BK_T,a:CQS_RH,f:0}],
      wd:[{t:0,v:CQS_WD,f:0},{t:.3,v:CQS_WD,f:0},{t:BK_H-.06,v:[.86,.48,.16],u:[0,.4,1],sp:'f',f:0},{t:BK_H+.1,v:[.84,.52,.1],u:[0,.4,1],sp:'f',f:0},{t:1.0,v:[.9,.05,.42],u:[0,.4,1],sp:'f',f:0},{t:1.25,v:[.9,.05,.42],u:[0,.4,1],sp:'f',f:0},{t:1.9,v:CQS_WD,f:0},{t:BK_T,v:CQS_WD,f:0}],
      lh:[{t:0,a:LH_HIP,f:0},{t:BK_H,a:['r',.25,.06,-.06]},{t:1.9,a:LH_HIP,f:0},{t:BK_T,a:LH_HIP,f:0}],
      er:[{t:0,v:CQS_ER,f:0},{t:BK_H,v:[-.42,.12,.0,.6]},{t:1.9,v:CQS_ER,f:0}],el:[{t:0,v:EL_HIP,f:0},{t:BK_T,v:EL_HIP,f:0}],
      head:[{t:0,look:FOE2,f:0},{t:BK_H-.1,look:fZ(.1,1.7,.9)},{t:1.0,z:[0,'rosto']},{t:BK_T,look:FOE2,f:0}]}},
  z:[{place:[{t:0,v:[0,1.3,Math.PI],f:0},{t:BK_H-.1,v:[0,.84,Math.PI]},{t:BK_H+.1,v:[0,.84,Math.PI],f:0},{t:1.25,v:[.03,1.2,Math.PI]},{t:1.9,v:[0,1.28,Math.PI]},{t:BK_T,v:[0,1.3,Math.PI],f:0}],
    body:[{t:0,v:ZS_IDLE,f:0},{t:BK_H-ZS_HIT,v:ZS_IDLE,f:0},{t:BK_H-.1,v:ZP({ry:RY-.04,rz:-.05,tx:.12,hx:-.3,hz:.1,lsx:-.6,lsz:.2,lex:-.5,rsx:-2.7,rsz:-.55,rex:-.7,lhx:-.15,lkx:.2,rhx:.15,rkx:.25,rrz:.08}),f:0},
      {t:BK_H,v:ZP({ry:RY-.06,rz:.08,tx:.4,hx:-.15,hz:0,lsx:-.8,lsz:.1,lex:-.4,rsx:-2.0,rsz:.2,rex:-.5,lhx:-.4,lkx:.4,rhx:.2,rkx:.2,rrz:-.04}),f:0},
      {t:BK_H+.12,v:ZP({ry:RY-.05,rz:.04,tx:.3,hx:-.25,hz:.05,lsx:-.7,lsz:.15,lex:-.5,rsx:-2.1,rsz:.15,rex:-.7,lhx:-.3,lkx:.35,rhx:.2,rkx:.2}),f:0},
      {t:1.12,v:ZP({ry:RY-.05,rz:-.06,tx:-.16,hx:-.35,hz:.15,lsx:-1.2,lsz:-.5,lex:-.5,rsx:-1.9,rsz:.6,rex:-.6,lhx:.3,lkx:.35,rhx:-.35,rkx:.5,rrz:.07}),f:0},
      {t:1.5,v:ZP({ry:RY-.04,rz:-.03,tx:.1,hx:-.25,hz:.1,lsx:-.6,lsz:-.2,lex:-.5,rsx:-.8,rsz:.3,rex:-.5,lhx:.1,lkx:.3,rhx:-.1,rkx:.3})},{t:2.0,v:ZS_IDLE,f:0},{t:BK_T,v:ZS_IDLE,f:0}],
    rh:[{t:0,w:0},{t:BK_H-.09,w:0},{t:BK_H,p:BK_C,w:1,f:0},{t:BK_H+.1,p:[BK_C[0],BK_C[1]-.04,BK_C[2]-.06],w:1,f:0},{t:1.0,p:[.14,1.62,.75],w:1},{t:1.2,w:0},{t:BK_T,w:0}]}]};
const CQ_SC={bloqueio:CQ_BLOCK};

// ---------- GOLPES DE ESPADA (porta-bandeira; servem a quem luta de espada): os três golpes do capitão, com a bandeira
// firme na mão esquerda. As linhas do tempo do capitão (sabre + mão) viram mão + direção da lâmina.
function cqFromCap(parts){const L={body:[],rh:[],wd:[],er:[],head:[],lh:[{t:0,a:LH_HIP}],el:[{t:0,v:EL_HIP}]};let t0=0;const lab=[];
  parts.forEach(function(p){if(typeof p[0]==='number'){t0+=p[0];return}const O=p[0],T=p[1];lab.push([t0,p[2]]);
    O.body.forEach(function(k){L.body.push({t:t0+k.t,b:k.b,f:k.f})});
    O.sab.forEach(function(k){L.rh.push({t:t0+k.t,a:['t',k.h.b.x,k.h.b.y,k.h.b.z],f:k.f});L.wd.push({t:t0+k.t,v:[k.h.a.x,k.h.a.y,k.h.a.z],u:[k.h.u.x,k.h.u.y,k.h.u.z],f:k.f});L.er.push({t:t0+k.t,v:k.h.e||[-.3,.1,.1,0],f:k.f})});
    O.head.forEach(function(k){L.head.push(Object.assign({},k,{t:t0+k.t}))});t0+=T;lab.push([t0,'Em guarda'])});
  L.T=t0;L.lab=lab;return L}
const CQ_STRIKE=(function(){const L=cqFromCap([[.5],[OF_CUT1,CUT_T,'Corte descendente'],[.4],[OF_CUT2,CUT_T,'Corte de revés'],[.4],[OF_THRUST,THR_T,'Estocada'],[.3]]);
  L.rh.unshift({t:0,a:CQS_RH,f:0});L.wd.unshift({t:0,v:CQS_WD,f:0});L.body.unshift({t:0,b:CQS_B,f:0});L.head.unshift({t:0,look:FOE2,f:0});L.er.unshift({t:0,v:CQS_ER,f:0});
  return {T:L.T,n:1,ev:[],ph:function(t){let n='Em guarda';L.lab.forEach(function(p){if(t>=p[0])n=p[1]});return n},sold:{sw:L,bar:L},
    z:[{place:[{t:0,v:[.05,1.2,Math.PI]}],claw:[0,L.T],
      body:[{t:0,v:ZP({ry:RY-.02,tx:.4,hx:-.1,hz:.1,lsx:-1.9,lsz:-.1,lex:-.3,rsx:-1.9,rsz:.1,rex:-.3,lhx:-.22,lkx:.25,rhx:.2,rkx:.15})}]}]}})();


// ---------- AGARRÃO. Um infectado: ele avança, agarra os ombros e tenta morder; o soldado recua o tronco, segura-o longe
// (a arma atravessada no peito dele, ou o antebraço na garganta e a espada recolhida), é sacudido de um lado para o outro,
// junta força e se solta com um empurrão (ou um golpe com o punho da espada): o infectado cambaleia e ele volta à guarda.
// Dois ou três: enquanto ele segura o primeiro, chegam os outros pelos lados e agarram os braços; o empurrão falha, a arma
// é arrancada, ele é puxado para o chão, de costas, e os infectados se ajoelham em volta e o devoram.
const GB_TG=.8,GB_TS=3.2,GB_TF=5.6,GB_TD=10.6;
function cqGrab(n){const dev=n>1,T=dev?GB_TD:GB_TF,PI=Math.PI;
  const sold=function(cls){const sw=cls==='sw',G=sw?CQS_B:CQG_B,sg=sw?-1:1;
    // corpo: o escrito vale para quem tem o pé esquerdo à frente (duas mãos); de espada troca as pernas e o lado do giro
    const B=function(o,base){const r=Object.assign({},base||G,o);if(o.dy!==undefined){r.yaw=G.yaw+sg*o.dy;delete r.dy}
      if(sw&&(o.lhx!==undefined||o.rhx!==undefined)){r.lhx=o.rhx!==undefined?o.rhx:G.lhx;r.lkx=o.rkx!==undefined?o.rkx:G.lkx;r.rhx=o.lhx!==undefined?o.lhx:G.rhx;r.rkx=o.lkx!==undefined?o.lkx:G.rkx}return r};
    const R1=B({ry:RY-.07,rz:-.05,tx:-.1,lhx:-.38,lkx:.4,rhx:.2,rkx:.3});
    const body=[{t:0,b:G,f:0},{t:.5,b:G,f:0},{t:GB_TG+.1,b:R1,f:0},{t:1.3,b:B({px:.04,dy:.1,tz:.05,tx:-.14,rz:-.07},R1)},{t:1.8,b:B({px:-.05,dy:-.12,tz:-.06,tx:-.1,rz:-.05},R1)},
      {t:2.3,b:B({px:.04,dy:.08,tz:.05,tx:-.18,rz:-.08},R1)},{t:2.8,b:B({px:-.02,dy:-.05,tz:-.03,tx:-.2,rz:-.09},R1)},{t:GB_TS,b:B({ry:RY-.14,rz:-.08,tx:.02,lhx:-.5,lkx:.6,rhx:.25,rkx:.5}),f:0}];
    const press={r:{z:[0,'peito',-.2,-.03,-.05]},l:{z:[0,'peito',.2,.07,-.05]}};
    let rh,lh,er,el,wd,head,drop;
    if(!sw){rh=[{t:0,a:CQG_RH,f:0},{t:.5,a:CQG_RH,f:0},Object.assign({t:1.05,f:0},press.r),Object.assign({t:GB_TS,f:0},press.r)];
      lh=[{t:0,a:CQG_LH,f:0},{t:.5,a:CQG_LH,f:0},Object.assign({t:1.05,f:0},press.l),Object.assign({t:GB_TS,f:0},press.l)];
      er=[{t:0,v:CQG_ER,f:0},{t:1.05,v:[-.45,-.05,.0,.6],f:0},{t:GB_TS,v:[-.45,-.05,.0,.6],f:0}];el=[{t:0,v:CQG_EL,f:0},{t:1.05,v:[.45,-.02,.0,.6],f:0},{t:GB_TS,v:[.45,-.02,.0,.6],f:0}]}
    else{rh=[{t:0,a:CQS_RH,f:0},{t:.5,a:CQS_RH,f:0},{t:1.05,a:['t',-.3,-.02,.08],f:0},{t:2.8,a:['t',-.3,-.02,.08],f:0},{t:GB_TS,a:['t',-.27,.16,.02],f:0}];
      wd=[{t:0,v:CQS_WD,f:0},{t:.5,v:CQS_WD,f:0},{t:1.05,v:[-.2,-.1,.97],u:[0,1,0],f:0},{t:2.8,v:[-.2,-.1,.97],u:[0,1,0],f:0},{t:GB_TS,v:[-.3,.75,-.6],u:[0,.5,1],f:0}];
      lh=[{t:0,a:LH_HIP,f:0},{t:.55,a:LH_HIP,f:0},{t:1.05,z:[0,'pescoco',.07,-.04,-.07],f:0},{t:GB_TS,z:[0,'pescoco',.07,-.04,-.07],f:0}];
      er=[{t:0,v:CQS_ER,f:0},{t:1.05,v:[-.4,.0,-.2,.6],f:0},{t:GB_TS,v:[-.4,.1,-.2,.6],f:0}];el=[{t:0,v:EL_HIP,f:0},{t:1.05,v:[.42,.0,.1,.6],f:0},{t:GB_TS,v:[.42,.0,.1,.6],f:0}]}
    head=[{t:0,look:sw?FOE2:FOE,f:0},{t:.5,z:[0,'rosto']},{t:1.2,ang:[-.25,-.3,.1]},{t:1.8,ang:[-.2,.3,-.1]},{t:2.5,ang:[-.3,-.25,.08]},{t:GB_TS,z:[0,'rosto']}];
    if(!dev){body.push({t:3.45,b:B({ry:RY-.07,rz:.12,tx:.26,lhx:-.66,lkx:.5,rhx:.46,rkx:.08}),f:0},{t:3.75,b:B({ry:RY-.07,rz:.11,tx:.22,lhx:-.64,lkx:.48,rhx:.45,rkx:.08}),f:0},{t:4.6,b:G,f:0},{t:T,b:G,f:0});
      if(!sw){rh.push(Object.assign({t:3.45,f:0},press.r),{t:3.75,a:fZ(-.2,1.3,.56),f:0},{t:4.6,a:CQG_RH,f:0},{t:T,a:CQG_RH,f:0});lh.push(Object.assign({t:3.45,f:0},press.l),{t:3.75,a:fZ(.2,1.38,.6),f:0},{t:4.6,a:CQG_LH,f:0},{t:T,a:CQG_LH,f:0});
        er.push({t:3.45,v:[-.4,-.1,.1,.4]},{t:4.6,v:CQG_ER,f:0});el.push({t:3.45,v:[.4,-.1,.1,.4]},{t:4.6,v:CQG_EL,f:0})}
      else{rh.push({t:3.42,z:[0,'rosto',-.06,-.04,-.1],f:0},{t:3.75,a:fZ(-.15,1.45,.45),f:0},{t:4.6,a:CQS_RH,f:0},{t:T,a:CQS_RH,f:0});
        wd.push({t:3.42,v:[-.25,.85,-.45],u:[0,.5,1],f:0},{t:3.75,v:[-.2,.9,.1],u:[0,0,1]},{t:4.6,v:CQS_WD,f:0},{t:T,v:CQS_WD,f:0});
        lh.push({t:3.45,z:[0,'peito',.1,.06,-.04],f:0},{t:3.75,a:fZ(.2,1.3,.5),f:0},{t:4.6,a:LH_HIP,f:0},{t:T,a:LH_HIP,f:0});er.push({t:3.42,v:[-.42,.2,.0,.5]},{t:4.6,v:CQS_ER,f:0});el.push({t:3.45,v:[.4,-.05,.1,.4]},{t:4.6,v:EL_HIP,f:0})}
      head.push({t:3.45,z:[0,'rosto']},{t:4.6,look:sw?FOE2:FOE},{t:T,look:sw?FOE2:FOE,f:0})}
    else{// o empurrão não sai; a arma cai; os joelhos dobram e ele vai ao chão de costas (a queda da morte 1), chutando até parar
      const F=function(o){return B(Object.assign({yaw:G.yaw,ty:G.ty},o))},LY={ry:.25,rz:-.39,tx:.03,ty:sg*-.12,tz:.04,lhx:-.5,lkx:1.05,rhx:-.25,rkx:.55,px:.14,rp:-1.38};
      body.push({t:3.45,b:B({ry:RY-.1,rz:-.02,tx:.06},R1),f:0},{t:3.9,b:F({ry:.66,rz:-.06,tx:.2,lhx:-.75,lkx:1.25,rhx:-.6,rkx:1.15,px:.02})},{t:4.15,b:F({ry:.36,rz:-.15,tx:.16,lhx:-1.25,lkx:2,rhx:-1.1,rkx:1.9,px:.05,rp:-.15})},
        {t:4.35,b:F({ry:.18,rz:-.28,tx:.02,lhx:-1.35,lkx:1.4,rhx:-1.25,rkx:1.3,px:.1,rp:-.38})},{t:4.6,b:F({ry:.2,rz:-.38,tx:-.05,lhx:-.78,lkx:1.25,rhx:-.6,rkx:1,px:.14,rp:-1.1})},{t:4.85,b:F(LY),f:0},
        {t:5.4,b:F(Object.assign({},LY,{lhx:-.2,lkx:.5,rhx:-.7,rkx:1.3,tz:-.05}))},{t:5.95,b:F(Object.assign({},LY,{lhx:-.78,lkx:1.3,rhx:-.2,rkx:.4,tz:.07}))},{t:6.6,b:F(Object.assign({},LY,{lhx:-.3,lkx:.7,rhx:-.55,rkx:1.0,tz:-.03}))},
        {t:7.4,b:F(Object.assign({},LY,{lhx:-.15,lkx:.3,rhx:-.25,rkx:.5,tx:0})),f:0},{t:8.6,b:F(Object.assign({},LY,{lhx:-.08,lkx:.15,rhx:-.12,rkx:.25,tx:0})),f:0},{t:T,b:F(Object.assign({},LY,{lhx:-.08,lkx:.15,rhx:-.12,rkx:.25,tx:0})),f:0});
      drop=[3.35,3.95];const zr=n>2?2:0;
      rh.push({t:3.45,a:['t',-.3,.1,.3],f:0},{t:3.95,a:['t',-.42,.2,.1]},{t:4.85,z:[0,'rosto',.0,-.06,-.1],f:0},{t:6.2,z:[0,'pescoco',.0,-.04,-.1],f:0},{t:7.3,a:['tg',-.4,.0,.05,.07]},{t:T,a:['tg',-.4,.0,.05,.07],f:0});
      lh.push({t:3.45,a:['t',.34,.12,.28],f:0},{t:3.95,a:['t',.46,.16,.08]},{t:4.85,a:['tg',.44,.2,.04,.09],f:0},{t:T,a:['tg',.44,.2,.04,.09],f:0});
      if(sw)wd.push({t:3.45,v:[-.3,.3,.9],u:[0,1,0]},{t:T,v:[-.3,.3,.9],u:[0,1,0]});
      er.push({t:3.95,v:[-.45,.0,-.1,.5]},{t:4.85,v:[-.45,-.1,.2,.5]},{t:7.3,v:[-.4,-.2,0,.4],f:0});el.push({t:3.95,v:[.45,.0,-.1,.5]},{t:4.85,v:[.45,-.2,.0,.5],f:0});
      head.push({t:3.5,ang:[-.2,.45,0]},{t:4.2,ang:[-.35,.1,0]},{t:5.0,ang:[-.25,.45,.1]},{t:5.9,ang:[-.3,-.4,-.1]},{t:6.8,ang:[-.15,.3,.1]},{t:7.8,ang:[.05,.55,.12],f:0},{t:T,ang:[.05,.55,.12],f:0})}
    const L={T:T,body:body,rh:rh,lh:lh,er:er,el:el,head:head,gc:dev?[[FG_GP.pack]]:null,lie:dev};if(wd)L.wd=wd;if(drop)L.drop=drop;return L};
  // infectados
  const W0=ZP({tx:.32,hx:-.15,hz:.15,lsx:-1.3,lsz:-.08,lex:-.3,rsx:-1.25,rsz:.08,rex:-.3,lhx:0,lkx:.15,rhx:0,rkx:.15}),
    LG=ZP({ry:RY-.05,tx:.45,hx:-.3,lsx:-1.6,lsz:-.1,lex:-.2,rsx:-1.6,rsz:.1,rex:-.2,lhx:-.4,lkx:.4,rhx:.25,rkx:.2}),
    GR=ZP({ry:RY-.05,tx:.5,hx:-.35,hz:.1,lsx:-1.5,lsz:-.1,lex:-.5,rsx:-1.5,rsz:.1,rex:-.5,lhx:-.3,lkx:.35,rhx:.25,rkx:.25}),
    DN=ZP({ry:RY-.26,tx:.75,hx:-.4,hz:0,lhx:-.75,lkx:1.05,rhx:-.3,rkx:1.0},GR),
    KN=ZP({ry:.5,rz:0,tx:1.05,hx:-.55,hz:0,lsx:-1.3,lsz:0,lex:-.5,rsx:-1.3,rsz:0,rex:-.5,lhx:-.25,lkx:1.75,rhx:-.4,rkx:1.8,rrz:0});
  const kn=function(t0){return [{t:t0,v:KN,f:0},{t:t0+1.3,v:ZP({tx:1.12,rrz:.04},KN)},{t:t0+2.7,v:ZP({tx:1.0,rrz:-.04},KN)},{t:t0+4.0,v:ZP({tx:1.1},KN)},{t:T,v:KN,f:0}].filter(function(k,i,a){return k.t<T||i===a.length-1})};
  const SL=[.21,.34,.07],SR=[-.23,.3,.06];
  const z1={place:[{t:0,v:[0,1.75,PI],f:0},{t:.5,v:[0,.95,PI]},{t:GB_TG,v:[0,.56,PI],f:0},{t:1.3,v:[.035,.52,PI+.05]},{t:1.8,v:[-.04,.5,PI-.06]},{t:2.3,v:[.03,.48,PI+.04]},{t:2.8,v:[-.02,.47,PI]},{t:GB_TS,v:[0,.47,PI],f:0}],
    body:[{t:0,v:W0,f:0},{t:.5,v:LG},{t:GB_TG,v:GR,f:0},{t:1.3,v:ZP({rrz:.06,tx:.55},GR)},{t:1.8,v:ZP({rrz:-.07,tx:.5},GR)},{t:2.3,v:ZP({rrz:.05,tx:.56},GR)},{t:2.8,v:ZP({rrz:-.04,tx:.54},GR)},{t:GB_TS,v:ZP({tx:.58},GR),f:0}],
    rh:[{t:0,w:0},{t:.6,w:0},{t:GB_TG,st:SL,w:1,f:0}],lh:[{t:0,w:0},{t:.6,w:0},{t:GB_TG,st:SR,w:1,f:0}],walk:[0,.55],bite:[[.9,dev?4.0:3.2,11,.1]]};
  const zs=[z1];
  if(!dev){z1.place.push({t:3.45,v:[0,.64,PI]},{t:3.9,v:[.06,1.25,PI+.1]},{t:4.4,v:[.04,1.42,PI]},{t:5.0,v:[0,1.55,PI]},{t:T,v:[0,1.75,PI],f:0});
    z1.body.push({t:3.45,v:ZP({ry:RY-.04,tx:.1,hx:-.4,lsx:-1.9,lsz:-.4,lex:-.6,rsx:-1.9,rsz:.4,rex:-.6,lhx:.2,lkx:.3,rhx:-.2,rkx:.4}),f:0},
      {t:3.9,v:ZP({ry:RY-.08,tx:-.28,hx:-.5,lsx:-1.5,lsz:-.9,lex:-.4,rsx:-1.2,rsz:.9,rex:-.4,lhx:.45,lkx:.5,rhx:-.45,rkx:.7,rrz:.1})},
      {t:4.4,v:ZP({ry:RY-.06,tx:0,hx:-.2,lsx:-.6,lsz:-.5,lex:-.5,rsx:-.7,rsz:.5,rex:-.5,lhx:-.2,lkx:.4,rhx:.2,rkx:.3,rrz:-.05})},{t:5.0,v:ZS_IDLE},{t:T,v:W0,f:0});
    z1.rh.push({t:3.38,st:SL,w:1,f:0},{t:3.5,w:0},{t:T,w:0});z1.lh.push({t:3.38,st:SR,w:1,f:0},{t:3.5,w:0},{t:T,w:0})}
  else{z1.place.push({t:3.45,v:[0,.5,PI]},{t:4.2,v:[-.1,.3,PI-.2]},{t:4.85,v:[-.34,-.12,2.5],f:0},{t:T,v:[-.34,-.12,2.5],f:0});
    z1.body.push({t:3.45,v:ZP({tx:.6},GR)},{t:4.2,v:DN});kn(4.85).forEach(function(k){z1.body.push(k)});
    z1.rh.push({t:4.2,st:SL,w:1,f:0},{t:4.85,st:[.1,.22,.11],w:1,f:0},{t:T,st:[.1,.22,.11],w:1,f:0});z1.lh.push({t:4.2,st:SR,w:1,f:0},{t:4.85,st:[-.12,.12,.11],w:1,f:0},{t:T,st:[-.12,.12,.11],w:1,f:0});
    z1.bite.push([5.0,T+1,7,.16]);
    const z2={place:[{t:0,v:[1.9,.6,-2.0],f:0},{t:1.2,v:[1.45,.44,-1.95]},{t:2.1,v:[.52,.14,-1.75],f:0},{t:3.3,v:[.5,.12,-1.75],f:0},{t:4.2,v:[.56,-.2,-1.7]},{t:4.95,v:[.64,-.62,-1.65],f:0},{t:T,v:[.64,-.62,-1.65],f:0}],
      body:[{t:0,v:W0,f:0},{t:1.7,v:W0},{t:2.1,v:GR,f:0},{t:3.4,v:ZP({tx:.32,rz:-.08},GR)},{t:4.2,v:DN}].concat(kn(4.95)),
      rh:[{t:0,w:0},{t:1.85,w:0},{t:2.1,st:[.26,.2,-.04],w:1,f:0},{t:4.3,st:[.26,.2,-.04],w:1,f:0},{t:4.95,st:[.3,.15,.07],w:1,f:0},{t:T,st:[.3,.15,.07],w:1,f:0}],
      lh:[{t:0,w:0},{t:1.85,w:0},{t:2.1,st:[.14,.4,-.1],w:1,f:0},{t:4.3,st:[.14,.4,-.1],w:1,f:0},{t:4.95,st:[.2,.36,.09],w:1,f:0},{t:T,st:[.2,.36,.09],w:1,f:0}],
      walk:[0,2.0],bite:[[2.4,3.4,11,.1],[5.1,T+1,7.6,.16]]};
    zs.push(z2);
    if(n>2)zs.push({place:[{t:0,v:[-2.3,-1.0,1.15],f:0},{t:1.8,v:[-1.5,-.62,1.15]},{t:2.8,v:[-.5,-.2,1.1],f:0},{t:3.4,v:[-.5,-.2,1.1],f:0},{t:4.3,v:[-.52,-.55,1.1]},{t:5.15,v:[-.4,-.98,1.12],f:0},{t:T,v:[-.4,-.98,1.12],f:0}],
      body:[{t:0,v:W0,f:0},{t:2.4,v:W0},{t:2.8,v:GR,f:0},{t:3.5,v:ZP({tx:.32,rz:-.08},GR)},{t:4.3,v:DN}].concat(kn(5.15)),
      rh:[{t:0,w:0},{t:2.55,w:0},{t:2.8,st:[-.14,.4,-.1],w:1,f:0},{t:4.4,st:[-.14,.4,-.1],w:1,f:0},{t:5.15,st:[-.2,.36,.09],w:1,f:0},{t:T,st:[-.2,.36,.09],w:1,f:0}],
      lh:[{t:0,w:0},{t:2.55,w:0},{t:2.8,st:[-.27,.2,-.03],w:1,f:0},{t:4.4,st:[-.27,.2,-.03],w:1,f:0},{t:5.15,st:[-.08,.5,.06],w:1,f:0},{t:T,st:[-.08,.5,.06],w:1,f:0}],
      walk:[0,2.7],bite:[[3.0,3.4,11,.1],[5.3,T+1,8,.16]]})}
  const ev=[[GB_TG,'agarra']];if(dev){ev.push([2.1,'agarra']);if(n>2)ev.push([2.8,'agarra']);[5.0,5.7,6.5,7.4,8.4,9.5].forEach(function(t){ev.push([t,'sangue'])})}else ev.push([3.45,'empurra']);
  return {T:T,n:n,ev:ev,sold:{bar:sold('bar'),sw:sold('sw')},z:zs,
    ph:dev?function(t){return t<.5?'Em guarda':t<GB_TG?'O infectado avança':t<2.0?'Agarrado: segura o infectado longe':t<3.35?(n>2?'Chegam mais dois':'Chega o segundo')+': não consegue se soltar':t<4.85?'Derrubado':t<T-1?'Devorado':''}
      :function(t){return t<.5?'Em guarda':t<GB_TG?'O infectado avança':t<GB_TS?'Agarrado: segura o infectado longe':t<3.9?'Solta-se com um empurrão':'Em guarda'}}}
CQ_SC.agarrao1=cqGrab(1);CQ_SC.agarrao2=cqGrab(2);CQ_SC.agarrao3=cqGrab(3);

