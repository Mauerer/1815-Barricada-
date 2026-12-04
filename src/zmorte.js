// ================= MORTES DOS INFECTADOS =================
// Dezesseis quedas: nove por tiro e sete por golpe (três delas com um pedaço decepado), e quatro reações a dano que não
// mata (ZHIT). O infectado não sente dor: nada de mãos no ferimento; o corpo só é deslocado pelo golpe e apaga. Cada uma é uma linha do tempo de
// poses do corpo inteiro: as chaves do setBody (raiz, tronco, cabeça, pernas), os ombros e cotovelos girados à mão e
// 'gs' = quanto o corpo já está entregue ao chão. O chão é resolvido depois da pose: o ponto mais baixo do corpo (tronco,
// cabeça, bacia, pernas) encosta na terra. Mãos que se agarram ao chão (o que se arrasta) têm alvo fixo no terreno:
// LH/RH = [x, y, z, peso] no espaço da figura; mãos que se agarram ao próprio corpo (o ferimento), no espaço do tronco:
// LT/RT. Cada chave herda a anterior e só escreve o que muda.
// O corpo morre mole: aL, aR, hd (ou 'lw' = os três) dizem quanto o braço esquerdo, o direito e o pescoço já estão
// largados; daí em diante quem os leva é o peso (mole.js), não as chaves: ficam para trás, balançam, batem no chão e param.
// cut = {t, bone, v, r, ...}: nesse instante o osso é decepado (encolhe no corpo) e a peça solta voa (zPropPose).
const ZDK=['ry','rz','px','yaw','rp','rr','tx','ty','tz','hx','hy','hz','lhx','lkx','rhx','rkx','lsx','lsy','lsz','lex','rsx','rsy','rsz','rex','gs','ag','aL','aR','hd'];
// de onde todas partem: o passo arrastado, braços estendidos para a presa
const ZD0={ry:RY-.03,rz:0,px:0,yaw:0,rp:0,rr:0,tx:.32,ty:0,tz:0,hx:-.15,hy:0,hz:.15,lhx:-.12,lkx:.22,rhx:.12,rkx:.2,lsx:-1.3,lsy:0,lsz:-.08,lex:-.28,rsx:-1.25,rsy:0,rsz:.08,rex:-.3,gs:1,ag:0,aL:0,aR:0,hd:0,LH:[0,0,0,0],RH:[0,0,0,0],LT:[0,0,0,0],RT:[0,0,0,0]};
function zdSeq(list){let cur=ZD0;const K=list.map(function(q){const c=Object.assign({},q[1]);if(c.lw!==undefined){c.aL=c.aR=c.hd=c.lw;delete c.lw}cur=Object.assign({},cur,c);const k={t:q[0],v:cur};if(q[2]!==undefined)k.f=q[2];return k});
  // mão sem alvo (peso 0) guarda o alvo da chave vizinha, para o alvo não viajar pelo ar enquanto o peso sobe
  ['LH','RH','LT','RT'].forEach(function(n){let last=null;const fill=function(k){const h=k.v[n];if(h[3]>0)last=h;else if(last){k.v=Object.assign({},k.v);k.v[n]=[last[0],last[1],last[2],0]}};K.forEach(fill);last=null;K.slice().reverse().forEach(fill)});
  K.forEach(function(k){k.a=ZDK.map(function(n){return k.v[n]}).concat(k.v.LH,k.v.RH,k.v.LT,k.v.RT)});return K}
// a mesma linha do tempo espelhada (esquerda <-> direita)
function zdMirror(K){return K.map(function(k){const v=k.v,m=Object.assign({},v,{px:-v.px,yaw:-v.yaw,rr:-v.rr,ty:-v.ty,tz:-v.tz,hy:-v.hy,hz:-v.hz,lhx:v.rhx,lkx:v.rkx,rhx:v.lhx,rkx:v.lkx,
    lsx:v.rsx,lsy:-v.rsy,lsz:-v.rsz,lex:v.rex,rsx:v.lsx,rsy:-v.lsy,rsz:-v.lsz,rex:v.lex,aL:v.aR,aR:v.aL,LH:[-v.RH[0],v.RH[1],v.RH[2],v.RH[3]],RH:[-v.LH[0],v.LH[1],v.LH[2],v.LH[3]],LT:[-v.RT[0],v.RT[1],v.RT[2],v.RT[3]],RT:[-v.LT[0],v.LT[1],v.LT[2],v.LT[3]]}),o={t:k.t,v:m};
  if(k.f!==undefined)o.f=k.f;o.a=ZDK.map(function(n){return m[n]}).concat(m.LH,m.RH,m.LT,m.RT);return o})}
// pontos da pele que podem tocar o chão (tronco, bacia e cabeça; as pernas usam os do FG_GP)
const ZGP_T=[[.12,.32,.118],[-.12,.32,.118],[0,.14,.125],[.13,.3,-.115],[-.13,.3,-.115],[0,.1,-.105],[.215,.38,0],[-.215,.38,0],[.16,.12,0],[-.16,.12,0]],
  ZGP_R=[[.09,-.03,-.115],[-.09,-.03,-.115],[0,-.02,.115],[.175,-.02,0],[-.175,-.02,0]],ZGP_H=[[0,.09,.125],[0,.11,-.1],[0,.215,.01],[.095,.1,.01],[-.095,.1,.01]];
const ZDM=[new THREE.Matrix4(),new THREE.Matrix4()],ZDV=[0,1,2,3,4,5].map(function(){return new THREE.Vector3()}),ZDQ=[new THREE.Quaternion(),new THREE.Quaternion(),new THREE.Quaternion()],ZDE=new THREE.Euler();
// ---------- decepar: o osso cortado encolhe até sumir (a malha fecha no coto); a peça solta é outra figura igual em que
// só esse osso tem tamanho
const ZCUT_E=1e-4,ZCUT_B=[3,4,5,6,7,9,11];
function zUncut(u){if(u.root.scale.x!==1)u.root.scale.set(1,1,1);ZCUT_B.forEach(function(i){const b=u.bones[i];if(b.scale.x!==1)b.scale.set(1,1,1)})}
function zArmReset(u){[u.LA,u.RA].forEach(function(a){if(a._g&&a._g.lengthSq()>0){a.sh.position.sub(a._g);a._g.set(0,0,0)}});zUncut(u);if(u.prop)u.prop.fig.visible=false}
function zBoneFig(u,b,out){b.updateMatrix();out.copy(b.matrix);while(b!==u.root){b=b.parent;b.updateMatrix();out.premultiply(b.matrix)}return out}
function zPropGet(u){if(u.prop)return u.prop;if(typeof unit!=='function'||!u.mk)return null;
  const p=unit(true,u.fig.parent,u.mk.h,{zvar:u.zvar||undefined,zcor:u.zcor,kind:u.mk.kind,hair:u.hair?u.hair.st:undefined,hairColor:u.hair?u.hair.c:undefined,zShako:!!u.zShako});p.isProp=true;p.fig.visible=false;u.prop=p;return p}
// a peça decepada, d segundos depois do começo da morte k: sai da junta onde estava no instante do corte, voa, quica uma
// vez, escorrega e fica deitada
function zPropPose(p,k,d){const Z=ZDEATH[k],C=Z&&Z.cut;if(!C)return false;
  if(!p._cj||p._cj.k!==k){zUncut(p);zdPoseZ(p,Z,C.t);const M=zBoneFig(p,p.bones[C.bone],ZDM[0]);p._cj={k:k,J:new THREE.Vector3().setFromMatrixPosition(M),Q:new THREE.Quaternion().setFromRotationMatrix(M)}}
  const t=Math.max(0,d-C.t),J=p._cj.J,r=C.r,g=9.8,v=C.v,tf=(v[1]+Math.sqrt(v[1]*v[1]+2*g*Math.max(0,J.y-r)))/g,vy1=(g*tf-v[1])*.3,t2=2*vy1/g;
  let x=J.x,y=J.y,z=J.z,ang;
  if(t<tf){x+=v[0]*t;z+=v[2]*t;y+=v[1]*t-.5*g*t*t;ang=t}
  else{const u2=Math.min(t-tf,t2),sq=Math.min(1,(t-tf)/(t2+.25)),sl=.42*(t2+.25)*(1-(1-sq)*(1-sq));x+=v[0]*(tf+sl);z+=v[2]*(tf+sl);y=r+Math.max(0,vy1*u2-.5*g*u2*u2);ang=tf+.5*u2}
  for(let i=1;i<p.bones.length;i++)p.bones[i].quaternion.set(0,0,0,1);zUncut(p);
  const w=sm(tf*.55,tf+t2,t),ax=C.ax||[1,0,0];ZDQ[0].setFromAxisAngle(ZDV[0].set(ax[0],ax[1],ax[2]).normalize(),(C.w||9)*ang).multiply(p._cj.Q);
  ZDE.set(C.rest[0],C.rest[1],C.rest[2]);ZDQ[1].setFromEuler(ZDE);p.root.quaternion.copy(ZDQ[0]).slerp(ZDQ[1],w);p.root.position.set(x,y,z);
  p.root.scale.set(ZCUT_E,ZCUT_E,ZCUT_E);p.bones[C.bone].scale.set(1/ZCUT_E,1/ZCUT_E,1/ZCUT_E);
  if(C.kid){const b=p.bones[C.kid[0]];b.rotation.set(C.kid[1]*(1-.5*w)+.25*Math.sin(ang*14)*(1-w),0,0)}
  return true}
// a pose com força (as chaves, o chão, as mãos presas) no instante d
function zdPose(u,k,d){const n=ZDEATH.length;return zdPoseZ(u,ZDEATH[((k|0)%n+n)%n],d)}
function zdPoseZ(u,Z,d){const K=Z.K,t=Math.min(Math.max(d,0),Z.T),v=herm(K,t,function(i){return K[i].a}),o={},nk=ZDK.length;
  ZDK.forEach(function(q,i){o[q]=v[i]});
  setBody(u,o);u.LA.sh.rotation.set(o.lsx,o.lsy,o.lsz);u.LA.el.rotation.set(o.lex,0,0);u.RA.sh.rotation.set(o.rsx,o.rsy,o.rsz);u.RA.el.rotation.set(o.rex,0,0);
  // o chão (a perna decepada não apoia mais)
  const R=u.root,nb=u.bones[2],cb=Z.cut&&t>=Z.cut.t?Z.cut.bone:-1;R.updateMatrix();u.torso.updateMatrix();let mn=1e9;
  const chk=function(M,P){for(let i=0;i<P.length;i++){ZDV[0].set(P[i][0],P[i][1],P[i][2]).applyMatrix4(M);if(ZDV[0].y<mn)mn=ZDV[0].y}};
  chk(R.matrix,ZGP_R);
  [[u.LL,9],[u.RL,11]].forEach(function(A){const G=A[0];G.hip.updateMatrix();ZDM[0].multiplyMatrices(R.matrix,G.hip.matrix);chk(ZDM[0],FG_GP.hip);
    if(cb===A[1]){chk(ZDM[0],[[0,-.4,.03]]);return}const sx=G.knee.scale.x;if(sx!==1)G.knee.scale.set(1,1,1);G.knee.updateMatrix();ZDM[1].multiplyMatrices(ZDM[0],G.knee.matrix);chk(ZDM[1],FG_GP.knee);if(sx!==1){G.knee.scale.set(sx,sx,sx);G.knee.updateMatrix()}});
  ZDM[0].multiplyMatrices(R.matrix,u.torso.matrix);chk(ZDM[0],ZGP_T);
  if(cb!==3){nb.updateMatrix();u.head.updateMatrix();ZDM[1].multiplyMatrices(ZDM[0],nb.matrix);ZDM[0].multiplyMatrices(ZDM[1],u.head.matrix);chk(ZDM[0],ZGP_H)}
  R.position.y-=mn<0?mn:mn*Math.max(0,Math.min(1,o.gs));R.updateMatrix();
  // os braços com força: mão presa no corpo ou no chão; nunca afundam
  fBegin(u);
  [[u.LA,1,nk],[u.RA,-1,nk+4]].forEach(function(A){const arm=A[0],w=v[A[2]+3],j=A[2]+8,wt=v[j+3];
    if(wt>.001){fgHand(arm,ZDV[1]).lerp(ZDV[2].set(v[j],v[j+1],v[j+2]),Math.min(1,wt));ikN(arm,ZDV[1],A[1],[A[1]*.36,.02,-.04],.5*Math.min(1,wt))}
    const W=fgHand(arm,ZDV[1]).applyMatrix4(FTA);
    const E=ZDV[3].copy(arm.el.position).applyQuaternion(arm.sh.quaternion).add(arm.sh.position).applyMatrix4(FTA);
    if(w>.001)W.lerp(ZDV[2].set(v[A[2]],v[A[2]+1],v[A[2]+2]),Math.min(1,w));else if(W.y>=.04&&E.y>=.05)return;
    W.y=Math.max(W.y,.04);E.y=Math.max(E.y,.055);W.applyMatrix4(FTB);E.applyMatrix4(FTB).sub(arm.sh.position);ikN(arm,W,A[1],null,0,E,1)});
  return o}
// a morte k há d segundos: a pose com força e, por cima, os braços e a cabeça largados
function zDeath(u,k,d){const n=ZDEATH.length;k=((k|0)%n+n)%n;zAnim(u,ZDEATH[k],'zd'+k,d)}
function zAnim(u,Z,key,d){const K=Z.K,ia=ZDK.indexOf('aL');
  limpRun(u,key,Math.min(Math.max(d,0),Z.T+3),function(t){zdPoseZ(u,Z,t)},function(t){const v=herm(K,Math.min(t,Z.T),function(i){return K[i].a});return [v[ia],v[ia+1],v[ia+2]]})}
// ---------- dano que não mata: o corpo é deslocado pelo golpe (não há dor: ele só perde o passo) e volta a andar.
// zHit põe a reação k há t segundos; começa da pose em que estava (snap) e, no fim, funde com a pose de andar (walk()),
// já no lugar novo. Devolve true quando acabou: quem chama soma ZHIT[k].end ao lugar da figura
function zHit(u,k,t,walk){const Z=ZHIT[k],T=Z.T;if(u._lh===undefined||t<u._lh-1e-6){zUncut(u);u.snap=poseSnap(u,u.snap)}u._lh=t;
  if(t>=T){u._lh=undefined;return true}
  const out=sm(T-.3,T,t);if(out>0&&walk){walk();u.snap2=poseSnap(u,u.snap2);u.snap2.p[0].x+=Z.end[0];u.snap2.p[0].z+=Z.end[1]}
  zAnim(u,Z,'zh'+k,t);if(t<ZD_BL&&u.snap)poseMix(u,u.snap,sm(0,ZD_BL,t));if(out>0&&walk)poseMix(u,u.snap2,1-out);return false}
// qual queda: nunca a mesma duas vezes seguidas no mesmo infectado; tipo = 'tiro' ou 'golpe'; ban = as que não cabem ali
// (perto da barricada, as que caem ou se arrastam para a frente atravessariam a linha)
function zPick(u,ban,tipo){const L=[];for(let k=0;k<ZDEATH.length;k++)if(k!==u.dk&&!ZDEATH[k].fim&&!(ban&&ban.indexOf(k)>=0)&&(!tipo||ZDEATH[k].tipo===tipo))L.push(k);return L[Math.floor(Math.random()*L.length)]}
// a morte em andamento há d segundos. Começa da pose em que ele estava (andando, atacando), sem salto.
// dkOnce = a queda desta vez (o golpe que o matou; 'golpe' = sorteia uma das de golpe); dkNext = sempre essa (a vitrine)
const ZD_BL=.14,ZD_NEAR=[1,6];
function zDead(u,d){if(u._ld===undefined||d<u._ld-1e-6){const near=u.state==='dead'&&u.fig.position.z>-1.8,once=u.dkOnce;
    u.dk=u.dkNext!==undefined&&u.dkNext!==null?u.dkNext:typeof once==='number'?once:zPick(u,near?ZD_NEAR:null,once==='golpe'?'golpe':'tiro');u.dkOnce=null;zUncut(u);u.snap=poseSnap(u,u.snap)}
  const prev=u._ld===undefined||d<u._ld?-1:u._ld;u._ld=d;
  zDeath(u,u.dk,d);if(d<ZD_BL&&u.snap)poseMix(u,u.snap,sm(0,ZD_BL,d));
  zCutStep(u,u.dk,d,prev)}
// o pedaço decepado (a peça solta acompanha a figura) e o sangue do coto; prev = o instante do quadro anterior
function zCutStep(u,k,d,prev){const C=ZDEATH[k].cut;
  if(C&&d>=C.t){const b=u.bones[C.bone];if(b.scale.x!==ZCUT_E)b.scale.set(ZCUT_E,ZCUT_E,ZCUT_E);const p=zPropGet(u);
    if(p){p.fig.visible=u.fig.visible;p.fig.position.copy(u.fig.position);p.fig.rotation.y=u.fig.rotation.y;zPropPose(p,k,d)}
    if(u.fx&&d<C.t+1.5&&(prev<C.t||Math.floor(d/.13)!==Math.floor(prev/.13))){u.fig.updateMatrixWorld(true);const at=b.getWorldPosition(new THREE.Vector3());u.fx.puff(at,0x8a1414,prev<C.t?12:3,prev<C.t?1.5:.8,prev<C.t?1.8:1.3,.03,9)}}
  else{zUncut(u);if(u.prop)u.prop.fig.visible=false}}

const ZDEATH=[
  // ===== POR TIRO =====
  // 1. Tiro no peito: o tronco é jogado para trás, os braços ficam para trás do corpo e sobem, ele cai de costas, as
  // pernas saltam e assentam uma de cada vez
  {nome:'Tiro no peito',desc:'cai de costas',tipo:'tiro',T:2.0,K:zdSeq([[0,{},0],
    [.08,{tx:-.22,ty:.22,hx:.3,rz:-.05,lsx:-1.7,rsx:-1.5,lex:-.15,rex:-.2,lw:.9}],
    [.28,{rz:-.2,ry:.88,tx:-.36,ty:.1,hx:-.25,lhx:.28,lkx:.3,rhx:-.3,rkx:.5,lw:1}],
    [.5,{rp:-.6,rz:-.42,ry:.7,tx:-.24,ty:0,lhx:-.45,lkx:.95,rhx:-.2,rkx:.7}],
    [.79,{rp:-1.47,rz:-.78,ry:.2,tx:-.1,hx:-.25,lhx:-.95,lkx:1.1,rhx:-.65,rkx:.6},0],
    [.93,{rp:-1.53,tx:.12,hx:.18,lhx:-.75,lkx:1.05,rhx:-.4,rkx:.5}],
    [1.15,{rp:-1.55,tx:-.03,lhx:-.55,lkx:.95,rhx:-.12,rkx:.2}],
    [1.5,{tx:.0,hx:-.08,hz:.45,lhx:-.5,lkx:.9,rhx:-.05,rkx:.12,rr:.05},0],
    [1.8,{lhx:-.2,lkx:.42,rr:.08}],[2.0,{},0]])},
  // 2. Tiro na cabeça: a cabeça estala para trás, o corpo apaga de uma vez, os joelhos dobram, ele cai de joelhos, pende e
  // tomba de bruços; um último espasmo na perna
  {nome:'Tiro na cabeça',desc:'de joelhos e de bruços',tipo:'tiro',T:3.1,K:zdSeq([[0,{},0],
    [.06,{hx:-.8,tx:.12,lsx:-.95,rsx:-.85,lw:1}],
    [.3,{ry:.8,tx:.16,hx:-.5,hz:.3,lhx:-.5,lkx:.95,rhx:-.42,rkx:.9,lw:1}],
    [.58,{ry:.52,rz:.1,tx:.3,ty:.08,hx:.15,lhx:-.05,lkx:1.6,rhx:0,rkx:1.62},0],
    [.74,{tx:.4,ty:.1}],
    [1.0,{tx:.12,ty:-.05,hx:.4,hz:.1,tz:.06}],
    [1.35,{rp:.75,rz:.3,tx:.4,ry:.42,lkx:1.5,rkx:1.5,tz:.1}],
    [1.6,{rp:1.5,rz:.62,tx:.1,tz:0,hx:-.3,hz:.6,lhx:-.15,lkx:.8,rhx:-.1,rkx:.65},0],
    [1.74,{rp:1.44,lkx:.5,rkx:.55,hx:-.15}],
    [2.05,{rp:1.53,lkx:.12,rkx:.3,hx:-.25,rr:-.06},0],[2.55,{},0],
    [2.65,{rkx:.75,rhx:-.12}],[2.86,{rkx:.22,rhx:-.04},0],[3.1,{},0]])},
  // 3. Tiro no ombro: o ombro esquerdo é arrancado para trás (o braço vai atrás, solto), ele gira sobre si e cai de lado
  {nome:'Tiro no ombro',desc:'gira e cai de lado',tipo:'tiro',T:2.1,K:zdSeq([[0,{},0],
    [.07,{ty:.55,tz:.1,hy:-.3,lsx:.2,lsz:.4,lex:-.1,rsx:-1.4,aL:1,aR:.3,hd:.3}],
    [.3,{yaw:.65,px:.03,rz:-.07,ry:.88,ty:.3,tx:.16,lhx:.12,lkx:.3,rhx:-.22,rkx:.45,lw:1}],
    [.55,{yaw:1.1,px:.08,rz:-.2,ry:.8,rr:-.22,tx:.24,ty:.1,lhx:-.4,lkx:.75,rhx:-.15,rkx:.9}],
    [.8,{yaw:1.3,px:.1,rz:-.36,ry:.5,rr:-.65,lhx:-.7,lkx:1.4,rhx:-.5,rkx:1.5}],
    [1.0,{yaw:1.4,px:.1,rz:-.52,ry:.2,rr:-1.42,tx:.32,hz:-.25,lhx:-.75,lkx:1.2,rhx:-.5,rkx:1.15},0],
    [1.13,{rr:-1.34,tx:.22,hz:-.05,rhx:-.7}],
    [1.5,{rr:-1.5,tx:.28,hz:-.3,lhx:-.62,lkx:.98,rhx:-.3,rkx:.7},0],
    [1.85,{rr:-1.62,rp:.12,rhx:-.15,rkx:.5}],[2.1,{},0]])},
  // 4. Tomba para trás: dois passos para trás levado pelo tiro, os braços soltos, senta no chão, o tronco pende e tomba de costas
  {nome:'Tomba para trás',desc:'recua sem força, senta e tomba',tipo:'tiro',T:3.1,K:zdSeq([[0,{},0],
    [.1,{tx:-.08,rz:-.05,hx:.2,lsx:-1.6,rsx:-1.5,lw:1}],
    [.4,{rz:-.2,ry:.89,lhx:.32,lkx:.2,rhx:-.3,rkx:.5,tx:.05,ty:.12,lsx:-1.8,lsz:.3,rsx:-1.5,rsz:-.4}],
    [.7,{rz:-.42,ry:.85,lhx:-.38,lkx:.6,rhx:.28,rkx:.22,tx:.24,ty:-.12,lsx:-1.2,lsz:.6,rsx:-1.9,rsz:-.5}],
    [1.0,{rz:-.68,ry:.3,rp:-.22,lhx:-1.3,lkx:1.3,rhx:-1.2,rkx:1.1,tx:.5,ty:0,hx:.1,lsx:-.35,lsz:.35,lex:-.2,rsx:-.35,rsz:-.35,rex:-.2},0],
    [1.15,{tx:.76,hx:.35,lw:1}],
    [1.7,{tx:.48,hx:.42,hz:-.1,tz:.08,lhx:-1.36,lkx:.6,rhx:-1.3,rkx:.85},0],
    [2.05,{tx:.3,hx:.2,tz:-.05}],
    [2.45,{rp:-1.0,rr:.22,rz:-.8,tx:.1,tz:0,hx:-.2,lhx:-.9,lkx:.5,rhx:-.8,rkx:.7}],
    [2.7,{rp:-1.52,rr:.14,rz:-.9,tx:-.06,hx:-.15,hz:-.4,lhx:-.35,lkx:.35,rhx:-.2,rkx:.5},0],
    [2.84,{tx:.06,lhx:-.22,rkx:.42}],[3.1,{tx:0,lhx:-.12,lkx:.2,rhx:-.1,rkx:.38},0]])},
  // 5. Arremessado: o tiro à queima-roupa tira os pés do chão; voa dobrado com os braços e a cabeça ficando para trás,
  // bate de costas, as pernas passam por cima e caem
  {nome:'Arremessado',desc:'voa para trás',tipo:'tiro',T:1.9,K:zdSeq([[0,{},0],
    [.06,{tx:-.2,hx:.4,ry:.95,lsx:-1.6,rsx:-1.6,lex:-.1,rex:-.1,gs:.5,lw:.7}],
    [.22,{ry:1.0,rz:-.35,rp:-.5,tx:.3,hx:.3,lhx:-.7,lkx:.3,rhx:-.6,rkx:.4,gs:0,lw:1}],
    [.42,{ry:.62,rz:-.85,rp:-1.0,tx:.2,lhx:-.9,lkx:.2,rhx:-.8,rkx:.3}],
    [.61,{ry:.2,rz:-1.15,rp:-1.45,tx:-.05,hx:-.3,lhx:-1.3,lkx:.3,rhx:-1.2,rkx:.4,gs:1},0],
    [.77,{rz:-1.3,rp:-1.62,lhx:-1.75,lkx:.25,rhx:-1.6,rkx:.35,tx:.1,hx:.15}],
    [1.03,{rz:-1.38,rp:-1.55,tx:0,lhx:-.6,lkx:.5,rhx:-.4,rkx:.6,hx:-.1}],
    [1.3,{lhx:-.1,lkx:.14,rhx:-.24,rkx:.42,hz:-.3,rr:-.05},0],
    [1.48,{lhx:-.16,lkx:.24}],[1.9,{lhx:-.08,lkx:.12,rhx:-.2,rkx:.36},0]])},
  // 6. De joelhos: afunda de joelhos com os braços caídos, balança para a frente e para trás e tomba de costas por cima
  // dos calcanhares; uma perna escorrega e estica
  {nome:'De joelhos',desc:'tomba para trás',tipo:'tiro',T:3.2,K:zdSeq([[0,{},0],
    [.08,{tx:-.12,hx:-.4,lsx:-.7,rsx:-.6,lw:.6}],
    [.45,{ry:.5,rz:.06,lhx:-.05,lkx:1.62,rhx:0,rkx:1.62,tx:.1,hx:-.3,lw:1},0],
    [.62,{tx:.2}],
    [.95,{tx:.34,hx:.25,tz:.06}],
    [1.45,{tx:-.2,hx:-.5,rp:-.15,tz:-.04}],
    [1.7,{rp:-.3,tx:-.25,lhx:-.5,lkx:2.2,rhx:-.5,rkx:2.2,hx:-.4}],
    [2.0,{rp:-.9,tx:-.3,lhx:.3,lkx:2.3,rhx:.25,rkx:2.3,rz:-.05,tz:0}],
    [2.23,{rp:-1.2,tx:-.38,hx:-.35,lhx:.85,lkx:2.35,rhx:.8,rkx:2.35,rz:-.14},0],
    [2.37,{tx:-.28,hx:-.1}],
    [2.85,{rp:-1.45,tx:-.1,hx:-.2,hz:.35,lhx:.1,lkx:.5,rhx:.55,rkx:2.2,rz:-.3},0],[3.2,{lkx:.3,rr:.05},0]])},
  // 7. Não morre de uma vez: a perna cede, cai de bruços e ainda se arrasta, uma mão depois da outra, até apagar
  {nome:'Arrasta-se',desc:'cai e ainda se arrasta',tipo:'tiro',T:4.6,K:zdSeq([[0,{},0],
    [.08,{rkx:.9,rhx:-.3,ry:.85,tx:.45,rr:.1}],
    [.35,{rp:.6,ry:.6,rz:.25,rr:0,tx:.4,lsx:-1.9,rsx:-1.8,lex:-.4,rex:-.4,lhx:-.2,lkx:.9,rhx:-.4,rkx:1.3}],
    [.6,{rp:1.42,ry:.2,rz:.6,tx:-.18,hx:-.6,hz:0,lsx:-2.2,lsz:.5,lex:-1.2,rsx:-2.2,rsz:-.5,rex:-1.2,lhx:-.1,lkx:.3,rhx:0,rkx:.2,LH:[.22,.04,1.2,1],RH:[-.22,.04,1.15,1]},0],
    [.85,{tx:-.22,ty:.12,hx:-.65}],
    [1.15,{LH:[.2,.12,1.5,1],ty:.2},.3],[1.3,{LH:[.2,.04,1.62,1]},0],
    [1.8,{rz:.92,ty:-.1,lkx:.15,rkx:.55,rhx:-.2,tx:-.15},0],
    [2.1,{RH:[-.2,.12,1.75,1],ty:-.2},.3],[2.25,{RH:[-.2,.04,1.9,1]},0],
    [2.75,{rz:1.18,ty:.08,rkx:.2,rhx:0,lkx:.5,lhx:-.15,tx:-.12},0],
    [3.05,{LH:[.2,.1,1.95,1],ty:.14,hx:-.5,hd:.2},.3],[3.2,{LH:[.2,.04,2.02,1]},0],
    [3.6,{rz:1.26,ty:.05,tx:-.02,hx:-.3,lkx:.2,hd:.6}],
    [3.95,{tx:.06,hx:-.1,hz:.5,ty:0,rp:1.52,lw:1},0],[4.6,{},0]])},
  // 8. Dois tiros: o primeiro sacode o ombro esquerdo, o segundo o peito do outro lado; estremece, os joelhos cedem, senta
  // nos calcanhares, dobra-se sobre as próprias pernas e escorrega de lado num monte
  {nome:'Dois tiros',desc:'estremece e desaba num monte',tipo:'tiro',T:3.2,K:zdSeq([[0,{},0],
    [.07,{ty:.42,tx:.08,hx:.2,rz:-.03,lsx:-.7,lsz:.4,aL:1,hd:.3}],
    [.22,{ty:.25,tx:.22,ry:.9,lhx:.2,lkx:.3,aR:.5}],
    [.36,{ty:-.48,tz:-.12,tx:-.12,hx:-.35,rz:-.1,rhx:.25,rkx:.35,rsx:-.4,lw:1}],
    [.62,{ty:-.2,tz:0,tx:.16,ry:.82,lhx:-.45,lkx:.9,rhx:-.3,rkx:.85,rz:-.12}],
    [.95,{ry:.5,lhx:-.1,lkx:1.75,rhx:-.05,rkx:1.8,tx:.5,ty:0,hx:.5},0],
    [1.3,{lhx:-.95,lkx:2.3,rhx:-.9,rkx:2.3,tx:1.05,rp:.22}],
    [1.62,{tx:1.25,rp:.38,hx:.3},0],
    [1.8,{tx:1.18}],[2.15,{rr:.3,tx:1.15}],
    [2.6,{rr:1.25,px:-.3,tx:.9,rp:.2,lhx:-1.15,lkx:1.7,rhx:-.85,rkx:1.6}],
    [2.9,{rr:1.5,px:-.38,tx:.8,lhx:-1.0,lkx:1.45,rhx:-.7,rkx:1.4},0],[3.2,{},0]])},
  // 9. Tiro no pescoço: a cabeça despenca para o lado, ele gira devagar ainda de pé, os joelhos cedem e desaba para trás
  {nome:'Tiro no pescoço',desc:'a cabeça pende, gira e desaba',tipo:'tiro',T:3.2,K:zdSeq([[0,{},0],
    [.06,{hx:-.5,tx:.05,lsx:-1.0,rsx:-1.0,hd:1,aL:.6,aR:.6}],
    [.3,{tx:.12,hx:.2,rz:-.08,lhx:.25,lkx:.2,rhx:-.2,rkx:.4,lw:1}],
    [.7,{yaw:.5,rz:-.2,px:.04,tx:.24,ry:.86,lhx:-.3,lkx:.5,rhx:.2,rkx:.3,tz:.08}],
    [1.1,{yaw:1.3,rz:-.28,px:.1,ry:.8,tx:.32,lhx:.15,lkx:.35,rhx:-.4,rkx:.7,tz:-.08,hx:.35}],
    [1.5,{yaw:2.0,ry:.5,lhx:-.3,lkx:1.6,rhx:-.1,rkx:1.5,tx:.22,tz:0},0],
    [1.75,{tx:.3,hx:.4}],
    [2.05,{rp:-.6,tx:-.1,lhx:.2,lkx:2.0,rhx:.15,rkx:1.9,px:-.08,rz:-.2}],
    [2.35,{rp:-1.45,tx:-.16,hx:-.3,lhx:-.5,lkx:1.4,rhx:-.2,rkx:1.0,px:-.32,rz:-.1},0],
    [2.5,{tx:-.04,hx:0}],
    [2.9,{rp:-1.53,lhx:-.3,lkx:.7,rhx:-.1,rkx:.25,tx:0,hz:.4},0],[3.2,{lkx:.5},0]])},
  // ===== POR GOLPE =====
  // 10. Estocada (baioneta, espontão, espada): o corpo dobra sobre a arma, os braços caem, os joelhos cedem e ele tomba de
  // lado, sem reação
  {nome:'Estocada',desc:'dobra-se sobre a arma e tomba',tipo:'golpe',T:3.0,K:zdSeq([[0,{},0],
    [.1,{tx:.62,ry:.9,rz:-.04,hx:.3,lw:1}],
    [.5,{tx:.85,ry:.86,rz:-.08,lhx:-.3,lkx:.5,rhx:-.15,rkx:.45,hx:.2,ty:.08}],
    [.9,{tx:.95,ry:.76,rz:-.1,px:.03,lhx:-.5,lkx:.9,rhx:-.3,rkx:.85,ty:-.06}],
    [1.25,{ry:.5,rz:-.05,lhx:-.3,lkx:1.7,rhx:-.2,rkx:1.7,tx:1.1,ty:0,hx:.4},0],
    [1.45,{tx:1.2}],
    [1.8,{rr:.9,ry:.3,px:-.25,tx:1.0,lhx:-1.0,lkx:1.6,rhx:-.9,rkx:1.7}],
    [2.05,{rr:1.5,px:-.42,tx:.9,hx:.3,hz:.2,lhx:-1.2,lkx:1.5,rhx:-1.0,rkx:1.6},0],
    [2.2,{rr:1.42,tx:.84}],
    [2.6,{rr:1.52,tx:.7,lhx:-.9,lkx:1.2,rhx:-.7,rkx:1.3},0],[3.0,{rhx:-.5,rkx:1.05},0]])},
  // 11. Pancada de lado (coronhada, haste, lâmina de través): a cabeça e o tronco são arrancados para a direita dele, os
  // braços abrem soltos, ele rodopia e cai de bruços, de través
  {nome:'Pancada de lado',desc:'rodopia e cai de bruços',tipo:'golpe',T:2.1,K:zdSeq([[0,{},0],
    [.07,{ty:-.6,tz:-.15,hx:.1,hy:-.4,lsx:-1.4,lsz:-.5,rsx:.2,rsz:-.6,lw:.6}],
    [.3,{yaw:-1.0,ry:.9,ty:-.4,tx:.3,rr:.12,px:-.06,lhx:-.35,lkx:.6,rhx:.2,rkx:.4,hx:.2,lw:1}],
    [.55,{yaw:-2.2,ry:.84,ty:-.2,tx:.48,rr:.2,px:-.08,rz:-.08,lhx:.2,lkx:.7,rhx:-.45,rkx:.9,hx:.3}],
    [.8,{yaw:-3.0,ry:.6,rp:.55,rr:.1,tx:.4,ty:0,tz:0,rz:-.2,lhx:-.5,lkx:1.1,rhx:-.2,rkx:1.0}],
    [1.08,{yaw:-3.2,rp:1.46,ry:.2,px:-.04,rz:-.62,tx:.1,hz:.5,hy:0,lhx:-.1,lkx:.6,rhx:0,rkx:.4,rr:0},0],
    [1.21,{rp:1.4,lkx:.38,rkx:.55}],
    [1.55,{rp:1.53,lkx:.15,rkx:.12},0],[1.8,{rr:.07,lkx:.3}],[2.1,{lkx:.18},0]])},
  // 12. Degolado (sabre, de través): a cabeça voa para a direita dele; o corpo ainda fica um instante de pé, os braços
  // caem, os joelhos cedem, ajoelha, pende e tomba de lado
  {nome:'Degolado',desc:'a cabeça voa, o corpo ajoelha e tomba',tipo:'golpe',T:3.0,cut:{t:.05,bone:3,v:[-2.3,2.3,-.25],r:.1,w:11,ax:[.2,.3,1],rest:[.3,1.1,1.5]},K:zdSeq([[0,{},0],
    [.05,{ty:-.25,tz:-.1,tx:.2,lw:.5}],
    [.2,{tx:.1,ty:-.1,tz:0,ry:.93,lw:1}],
    [.55,{tx:-.06,rz:-.05,ty:.06,lhx:.1,lkx:.15,rhx:-.05,rkx:.2}],
    [.9,{tx:.16,ry:.8,ty:0,lhx:-.45,lkx:.95,rhx:-.4,rkx:.9}],
    [1.2,{ry:.52,lhx:-.05,lkx:1.65,rhx:0,rkx:1.65,tx:.22,rz:.05},0],
    [1.36,{tx:.32}],
    [1.6,{tx:.06,rr:-.15,tz:-.08}],
    [2.0,{rr:-.9,px:.25,tx:.25,tz:0,lhx:-.5,lkx:1.5,rhx:-.3,rkx:1.6}],
    [2.25,{rr:-1.5,px:.42,tx:.2,lhx:-.6,lkx:1.1,rhx:-.2,rkx:1.2},0],
    [2.38,{rr:-1.42}],[2.7,{rr:-1.55,lhx:-.45,lkx:.8,rhx:-.1,rkx:.9,tx:.1},0],[3.0,{},0]])},
  // 13. Braço decepado (sabre ou machado, de cima): o golpe leva o braço esquerdo no ombro e entra no peito; o ombro afunda,
  // ele é levado de lado pelo golpe, cai num joelho, pende e desaba de costas
  {nome:'Braço decepado',desc:'perde o braço, cai num joelho e desaba',tipo:'golpe',T:3.0,cut:{t:.05,bone:4,v:[.5,.7,.5],r:.05,w:7,ax:[1,0,.4],rest:[0,.6,1.02],kid:[5,-.55]},K:zdSeq([[0,{},0],
    [.06,{tz:-.3,ty:.35,tx:.42,ry:.9,hx:.2,rr:-.08,lw:1}],
    [.3,{tz:-.2,ty:.5,tx:.3,yaw:.3,px:.05,rz:-.08,lhx:.2,lkx:.3,rhx:-.25,rkx:.4}],
    [.7,{yaw:.7,px:.12,rz:-.2,ry:.85,tx:.36,tz:-.1,lhx:-.35,lkx:.6,rhx:.2,rkx:.3}],
    [1.1,{yaw:.9,px:.16,rz:-.3,ry:.62,lhx:-.9,lkx:1.5,rhx:.1,rkx:1.4,tx:.3,tz:0},0],
    [1.3,{tx:.42}],
    [1.6,{tx:.12,hx:.3}],
    [1.95,{rp:-.5,rr:.3,tx:0,px:.0,rz:-.42}],
    [2.28,{rp:-1.45,rr:.2,px:-.19,rz:-.58,tx:-.12,lhx:-.6,lkx:1.3,rhx:-.2,rkx:.9},0],
    [2.42,{tx:.04}],
    [2.8,{rp:-1.53,rr:.1,lhx:-.3,lkx:.6,rhx:-.05,rkx:.3,tx:0,hz:-.4},0],[3.0,{},0]])},
  // 14. Perna decepada (machado, rasteiro, vindo da direita dele): a perna direita vai embora no joelho (a linha do tempo
  // foi escrita para a esquerda e é espelhada); ele cai para esse lado sobre as mãos e,
  // sem dar pelo que perdeu, ergue-se nos braços e continua vindo de rastos; a machadada nas costas (fim) o apaga de vez
  {nome:'Perna decepada',desc:'perde a perna, rasteja e é finalizado',tipo:'golpe',T:3.0,fim:2.25,cut:{t:.05,bone:11,v:[1.4,.5,.2],r:.055,w:-6,ax:[0,.3,1],rest:[-1.5708,-1.9,0]},K:zdMirror(zdSeq([[0,{},0],
    [.06,{rr:-.12,tx:.36,lhx:-.3,lkx:.4}],
    [.3,{rr:-.5,px:.12,ry:.75,tx:.45,rhx:-.3,rkx:.7,lhx:-.5,lkx:.3,lsx:-1.5,lsz:.5,rsx:-1.6}],
    [.55,{rr:-.95,rp:.5,px:.3,rz:.15,ry:.3,tx:.3,rhx:-.5,rkx:1.0,lhx:-.3,LH:[.6,.04,.5,1],RH:[.12,.04,.72,1]},0],
    [.85,{rr:-.5,rp:1.15,tx:.1,hx:-.4,rz:.2}],
    [1.25,{rp:1.36,rr:-.15,tx:-.3,hx:-.6,rz:.22,rhx:-.2,rkx:.5},0],
    [1.55,{RH:[.14,.1,.95,1],ty:-.12},.3],[1.7,{RH:[.14,.04,1.02,1]},0],
    [2.2,{tx:-.26,rz:.36,rkx:.3,rhx:-.05,ty:.06,hx:-.65},0],
    [2.25,{},0],
    [2.33,{tx:.1,hx:.05,hz:.4,ty:0,rp:1.5,rr:-.04,LH:[.6,.04,.5,0],RH:[.14,.04,1.02,0],lw:1},0],
    [2.6,{rkx:.12},0],[3.0,{},0]]))},
  // 15. Perna furada (baioneta, espontão): a ponta entra na coxa esquerda, a perna cede e ele cai de bruços; continua
  // vindo de rastos, uma mão depois da outra, até a ponta entrar na nuca (fim)
  {nome:'Perna furada',desc:'cai, rasteja e é finalizado na nuca',tipo:'golpe',T:3.0,fim:2.3,K:zdSeq([[0,{},0],
    [.08,{lkx:.9,lhx:-.3,ry:.85,tx:.45,rr:-.1}],
    [.38,{rp:.6,ry:.6,rz:.25,rr:0,tx:.4,lsx:-1.9,rsx:-1.8,lex:-.4,rex:-.4,lhx:-.4,lkx:1.3,rhx:-.2,rkx:.9}],
    [.65,{rp:1.42,ry:.2,rz:.6,tx:-.18,hx:-.6,hz:0,lhx:0,lkx:.2,rhx:-.1,rkx:.3,lsx:-2.2,lsz:.5,lex:-1.2,rsx:-2.2,rsz:-.5,rex:-1.2,LH:[.22,.04,1.2,1],RH:[-.22,.04,1.15,1]},0],
    [.9,{tx:-.22,ty:.12,hx:-.65}],
    [1.2,{LH:[.2,.12,1.5,1],ty:.2},.3],[1.35,{LH:[.2,.04,1.6,1]},0],
    [1.85,{rz:.74,ty:-.1,tx:-.16,rkx:.5},0],
    [2.1,{RH:[-.2,.1,1.6,1],ty:-.15},.3],[2.3,{RH:[-.2,.04,1.68,1]},0],
    [2.38,{tx:.08,hx:.05,hz:.3,ty:0,rp:1.5,LH:[.2,.04,1.6,0],RH:[-.2,.04,1.68,0],lw:1},0],
    [2.6,{rkx:.15},0],[3.0,{},0]])},
  // 16. Machado no peito: o machado crava e fica; o corpo pende nele, de joelhos frouxos e braços caídos, até o chute (fim)
  // que o arranca do ferro: voa para trás e cai de costas
  {nome:'Machado no peito',desc:'preso no ferro, sai com um chute',tipo:'golpe',T:2.6,fim:.95,K:zdSeq([[0,{},0],
    [.06,{tx:-.15,ty:.2,rz:-.04,hx:.25,lw:1}],
    [.3,{tx:.1,ty:.1,ry:.9,lhx:-.2,lkx:.4,rhx:.05,rkx:.35,rz:-.02}],
    [.95,{tx:.14,ry:.88,ty:.06},0],
    [1.03,{tx:.5,rz:-.15,ry:.9,hx:.3,ty:0}],
    [1.26,{rz:-.5,rp:-.35,tx:.25,lhx:-.5,lkx:.6,rhx:-.3,rkx:.5,ry:.8}],
    [1.56,{rz:-.95,rp:-1.45,tx:-.05,ry:.2,lhx:-1.0,lkx:.9,rhx:-.7,rkx:.6},0],
    [1.7,{rp:-1.53,tx:.1,lhx:-.75,lkx:.9,rhx:-.4,rkx:.5}],
    [2.1,{tx:0,lhx:-.3,lkx:.5,rhx:-.1,rkx:.2,hz:.4},0],[2.6,{lhx:-.15,lkx:.3},0]])}];
// ---------- DANO QUE NÃO MATA. end = [x, z]: quanto a figura foi deslocada no fim
const ZHIT=[
  // pancada na cabeça (coronhada, haste): a cabeça e o tronco são levados para a direita dele, dá dois passos tortos e volta
  {nome:'Pancada na cabeça',desc:'perde o passo e volta',T:1.7,end:[-.36,-.18],K:zdSeq([[0,{},0],
    [.06,{hy:-.7,hz:-.3,ty:-.35,tz:-.12,aL:.6,aR:.6,hd:.6}],
    [.3,{px:-.12,rz:-.08,yaw:-.3,ry:.9,rr:.1,lhx:-.3,lkx:.5,rhx:.15,rkx:.3,tx:.3}],
    [.65,{px:-.3,rz:-.15,yaw:-.45,rr:.05,lhx:.2,lkx:.3,rhx:-.3,rkx:.5,tx:.4,hy:-.2}],
    [1.1,{px:-.36,rz:-.18,yaw:-.2,rr:0,tx:.34,ty:0,tz:0,hy:0,hz:.15,lhx:-.12,lkx:.22,rhx:.12,rkx:.2,ry:RY-.03,aL:.2,aR:.2,hd:.1}],
    [1.7,{yaw:0,lw:0},0]])},
  // golpe ou tiro no tronco que não derruba: o tronco é jogado para trás, um passo, e segue
  {nome:'Golpe no tronco',desc:'um passo para trás e segue',T:1.0,end:[0,-.28],K:zdSeq([[0,{},0],
    [.06,{tx:-.05,ty:.25,rz:-.04,hx:.2,aL:.5,aR:.5,hd:.4}],
    [.3,{rz:-.2,lhx:.3,lkx:.2,rhx:-.2,rkx:.4,tx:.15,ty:.1}],
    [.6,{rz:-.28,tx:.34,ty:0,lhx:-.12,lkx:.22,rhx:.12,rkx:.2,lw:.2}],
    [1.0,{lw:0},0]])},
  // chute no peito: dobra no pé do soldado e é jogado para trás; recua quatro passos quase caindo, braços soltos, e para
  {nome:'Chute no peito',desc:'jogado para trás, recua aos tropeços',T:2.1,end:[0,-1.25],K:zdSeq([[0,{},0],
    [.06,{tx:.55,rz:-.1,hx:.3,ry:.9,lw:.8}],
    [.3,{rz:-.45,tx:.5,lhx:.35,lkx:.3,rhx:-.5,rkx:.7,ry:.86}],
    [.55,{rz:-.8,tx:.3,lhx:-.5,lkx:.7,rhx:.35,rkx:.3}],
    [.8,{rz:-1.05,tx:.1,lhx:.3,lkx:.35,rhx:-.4,rkx:.6,ry:.84}],
    [1.1,{rz:-1.2,tx:-.1,ry:.88,lhx:-.2,lkx:.4,rhx:.15,rkx:.3}],
    [1.55,{rz:-1.25,tx:.25,ry:RY-.03,lhx:-.12,lkx:.22,rhx:.12,rkx:.2,lw:.3}],
    [2.1,{tx:.32,lw:0},0]])},
  // chute no joelho: a perna direita foge para trás e leva o corpo; ele cai nesse joelho e nas mãos, um passo mais longe,
  // fica um instante de quatro e se levanta sem pressa
  {nome:'Chute no joelho',desc:'cai num joelho e nas mãos, e se levanta',T:2.6,end:[0,-.3],K:zdSeq([[0,{},0],
    [.07,{rkx:.15,rhx:.55,ry:.84,rz:-.06,tx:.5,rr:.1,yaw:-.12,aL:.4,aR:.4,hd:.4}],
    [.42,{ry:.48,rz:-.3,rr:0,yaw:-.25,rhx:.1,rkx:1.55,lhx:-1.5,lkx:1.5,tx:1.2,hx:-.3,LH:[.24,.04,.2,1],RH:[-.28,.04,.1,1],aL:0,aR:0,hd:.2},0],
    [.9,{tx:1.26,hx:-.7,hd:0}],
    [1.45,{tx:.6,ry:.56,yaw:-.1,LH:[.24,.04,.2,0],RH:[-.28,.04,.1,0],lsx:-1.0,rsx:-1.0}],
    [2.1,{ry:RY-.03,yaw:0,lhx:-.12,lkx:.22,rhx:.12,rkx:.2,tx:.34,hx:-.15,lsx:-1.3,rsx:-1.25}],
    [2.6,{},0]])}];
const ZH_IDX={cabeca:0,tronco:1,chutePeito:2,chuteJoelho:3};
// as que avançam para a frente (não cabem junto da barricada) e as de golpe que servem a um golpe qualquer
const ZD_FWD=[1,6,13,14],ZD_IDX={peito:0,cabeca:1,ombro:2,cambaleia:3,arremessado:4,joelhos:5,arrasta:6,dois:7,pescoco:8,ventre:9,lado:10,degola:11,braco:12,perna:13,pernaFurada:14,machadoPeito:15};
// para o banco de testes: a morte com o osso já encolhido (sem a peça solta), e a peça solta sozinha
function zDeathShow(u,k,d){zUncut(u);zDeath(u,k,d);const C=ZDEATH[k].cut;if(C&&d>=C.t)u.bones[C.bone].scale.set(ZCUT_E,ZCUT_E,ZCUT_E)}
function zPropShow(u,k,d){const C=ZDEATH[k].cut;if(!C||d<C.t){zUncut(u);u.root.position.set(0,-60,0);return}zPropPose(u,k,d)}
