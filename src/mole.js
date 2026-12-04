// ================= CORPO LARGADO: braços e cabeça sem força =================
// Quem morre não segura mais os braços nem o pescoço. A pose do corpo continua vindo das chaves (tronco, bacia, pernas),
// mas cotovelos, pulsos e cabeça passam a ser pesos presos por varetas: têm inércia (ficam para trás quando o corpo é
// jogado, passam do ponto e voltam), caem com a gravidade, batem no chão e no tronco e param onde o corpo os deixa.
// O peso w de cada braço e da cabeça vai de 0 (com força: segue a pose das chaves) a 1 (largado). Entre os dois, um resto
// de tônus puxa de leve para a pose. Tudo no espaço da figura. Depois dos pesos, os ossos são postos por IK.
const LM_HD=.11,LM_F=.0015,LM_FH=.006;
function limpNew(){const v=function(){return new THREE.Vector3()};return {on:false,P:[v(),v(),v(),v(),v()],Q:[v(),v(),v(),v(),v()],T:[v(),v(),v(),v(),v()],S:[v(),v()],N:v(),A:v(),B:v(),U:v()}}
const LMV=[0,1,2,3,4,5].map(function(){return new THREE.Vector3()}),LMM=[new THREE.Matrix4(),new THREE.Matrix4()],LMQ=[new THREE.Quaternion(),new THREE.Quaternion()],LMY=new THREE.Vector3(0,1,0);
// a pose com força: ombros, cotovelos, pulsos, pescoço e centro da cabeça (espaço da figura), e o eixo do tronco (cápsula)
function limpTargets(L,u){fBegin(u);const nb=u.bones[2];
  [u.LA,u.RA].forEach(function(arm,i){L.S[i].copy(arm.sh.position).applyMatrix4(FTA);
    L.T[i*2].copy(arm.el.position).applyQuaternion(arm.sh.quaternion).add(arm.sh.position).applyMatrix4(FTA);fgHand(arm,L.T[i*2+1]).applyMatrix4(FTA)});
  L.N.copy(u.head.position).applyQuaternion(nb.quaternion).add(nb.position).applyMatrix4(FTA);
  L.T[4].set(0,LM_HD,0).applyQuaternion(u.head.quaternion).add(u.head.position).applyQuaternion(nb.quaternion).add(nb.position).applyMatrix4(FTA);
  L.A.set(0,-.02,0).applyMatrix4(u.root.matrix);L.B.set(0,.33,0).applyMatrix4(FTA);L.U.set(0,.5,0).applyMatrix4(FTA).sub(LMV[5].set(0,0,0).applyMatrix4(FTA)).normalize()}
function limpReset(L){L.on=false}
// um passo: dt segundos; wl, wr, wh = quanto o braço esquerdo, o direito e a cabeça estão largados
function limpStep(L,u,dt,wl,wr,wh){limpTargets(L,u);const P=L.P,Q=L.Q,T=L.T,W=[wl,wl,wr,wr,wh];
  if(!L.on){for(let i=0;i<5;i++){P[i].copy(T[i]);Q[i].copy(T[i])}L.on=true}
  const k60=dt*60,damp=Math.pow(.94,k60),g=9.8*dt*dt;
  for(let i=0;i<5;i++){const w=Math.max(0,Math.min(1,W[i]));
    if(w<=.001||dt<=0){Q[i].copy(P[i]);P[i].copy(T[i]);continue}
    const F=i===4?LM_FH:LM_F,f=(1-w)*(1-w)*(1-F)+F,kf=1-Math.pow(1-f,k60);
    LMV[0].subVectors(P[i],Q[i]).multiplyScalar(damp);Q[i].copy(P[i]);P[i].add(LMV[0]);P[i].y-=g*w;P[i].lerp(T[i],kf)}
  for(let it=0;it<6;it++){
    for(let a=0;a<2;a++){const E=P[a*2],Wr=P[a*2+1],S=L.S[a];
      if(W[a*2]>.001){
        // antebraço: do cotovelo ao pulso
        LMV[0].subVectors(Wr,E);const d=LMV[0].length()||1e-6,e=(d-L2)/d;Wr.addScaledVector(LMV[0],-e*.7);E.addScaledVector(LMV[0],e*.3);
        // braço: do ombro ao cotovelo
        LMV[0].subVectors(E,S);const d1=LMV[0].length()||1e-6;E.copy(S).addScaledVector(LMV[0],L1/d1);
        // a mão nunca cola no ombro (o cotovelo não fecha além do natural)
        LMV[0].subVectors(Wr,S);const d2=LMV[0].length()||1e-6;if(d2<.2)Wr.addScaledVector(LMV[0],(.2-d2)/d2);
        limpBody(L,E,.165);limpBody(L,Wr,.15);limpFloor(E,Q[a*2],.05);limpFloor(Wr,Q[a*2+1],.04)}}
    if(W[4]>.001){const H=P[4];LMV[0].subVectors(H,L.N);const d=LMV[0].length()||1e-6;LMV[0].multiplyScalar(1/d);
      // o pescoço dobra até uns 50 graus do eixo do tronco, não mais
      const c=LMV[0].dot(L.U),lim=.62;if(c<lim){LMV[1].copy(LMV[0]).addScaledVector(L.U,-c);const s=LMV[1].length();if(s<1e-5)LMV[1].set(0,0,1);else LMV[1].multiplyScalar(1/s);LMV[0].copy(L.U).multiplyScalar(lim).addScaledVector(LMV[1],Math.sqrt(1-lim*lim))}
      H.copy(L.N).addScaledVector(LMV[0],LM_HD);if(H.y<.105){H.y=.105;LMV[0].subVectors(H,L.N).normalize();H.copy(L.N).addScaledVector(LMV[0],LM_HD)}}}
  limpApply(L,u,wl,wr,wh)}
// o chão: o ponto não afunda e, encostado, arrasta (perde a velocidade de lado)
function limpFloor(p,q,r){if(p.y<r){p.y=r;q.x+=(p.x-q.x)*.35;q.z+=(p.z-q.z)*.35;if(q.y<r)q.y=r}}
// o tronco: cápsula da bacia ao peito; quem entra é empurrado para fora
function limpBody(L,p,r){LMV[2].subVectors(L.B,L.A);const ll=LMV[2].lengthSq()||1e-6;let t=LMV[3].subVectors(p,L.A).dot(LMV[2])/ll;t=Math.max(0,Math.min(1,t));
  LMV[3].copy(L.A).addScaledVector(LMV[2],t);LMV[4].subVectors(p,LMV[3]);const d=LMV[4].length();if(d<r){if(d<1e-5)LMV[4].set(p.x>=0?1:-1,0,0);else LMV[4].multiplyScalar(1/d);p.copy(LMV[3]).addScaledVector(LMV[4],r)}}
// põe os ossos nos pesos (só o que está largado)
function limpApply(L,u,wl,wr,wh){const P=L.P,nb=u.bones[2];
  [[u.LA,wl],[u.RA,wr]].forEach(function(A,i){if(A[1]<=.001)return;const arm=A[0];
    LMV[0].copy(P[i*2+1]).applyMatrix4(FTB);LMV[1].copy(P[i*2]).applyMatrix4(FTB).sub(arm.sh.position);ik(arm,LMV[0],LMV[1])});
  if(wh>.001){nb.updateMatrix();LMM[0].multiplyMatrices(FTA,nb.matrix);LMM[1].copy(LMM[0]).invert();
    LMV[0].copy(P[4]).applyMatrix4(LMM[1]).sub(u.head.position);if(LMV[0].lengthSq()>1e-8){LMV[0].normalize();
      const q=u.head.quaternion;LMQ[1].set(0,q.y,0,q.w);if(LMQ[1].y*LMQ[1].y+LMQ[1].w*LMQ[1].w<1e-8)LMQ[1].set(0,0,0,1);LMQ[1].normalize();
      LMQ[0].setFromUnitVectors(LMY,LMV[0]);q.copy(LMQ[0]).multiply(LMQ[1])}}}
// roda uma pose no tempo com os pesos largados. É uma simulação (tem estado), mas quem chama só dá o instante t: se o
// tempo volta, salta ou a animação troca, refaz do começo em passos de 1/60 s. pose(t) põe o corpo com força; wf(t) = [wl, wr, wh]
function limpRun(u,key,t,pose,wf){const S=u._lr||(u._lr={key:null,t:0,L:limpNew()});t=Math.max(0,t);
  if(S.key!==key||t<S.t-1e-9||t-S.t>.25){S.key=key;S.t=0;pose(0);limpReset(S.L);const w=wf(0);limpStep(S.L,u,0,w[0],w[1],w[2])}
  let n=0;while(S.t<t-1e-9&&n++<900){const h=Math.min(1/60,t-S.t);S.t+=h;pose(S.t);const w=wf(S.t);limpStep(S.L,u,h,w[0],w[1],w[2])}
  if(!n){pose(t);const w=wf(t);limpTargets(S.L,u);limpApply(S.L,u,w[0],w[1],w[2])}}
// ---------- o soldado que morre: braços e cabeça largam quando a arma já saiu das mãos (na morte de joelhos, depois de
// soltar o peito); se depois ele agoniza no chão, a força volta devagar
const LIMP_S={morte1:[.2,.45],morte2:[1.35,1.6],morte3:[.2,.45]};
function limpSoldW(which,lt,T){const R=LIMP_S[which];return R?sm(R[0],R[1],lt)*(1-sm(T+.05,T+.75,lt)):0}
function limpSold(u,which,lt,T,dt){const S=u._ls||(u._ls={L:limpNew(),t:-1}),w=limpSoldW(which,lt,T);
  if(lt<S.t-1e-6||lt-S.t>.3)limpReset(S.L);S.t=lt;limpStep(S.L,u,Math.min(Math.max(dt,0),.05),w,w,w*.9)}
// para o banco de testes: a morte 'which' do soldado (qualquer figura) no instante t, já com o corpo largado
function soldDeathDemo(u,which,t){const fk=u.fk,cap=!!u.officer,H=fk?null:(cap?HURT_C:HURT_S)[which],L=fk?fgHurt(fk,which):H[0],T=fk?L.T:H[1];
  limpRun(u,'sd'+which,Math.min(t,T+.04),function(x){if(fk)poseFigHurt(u,which,x,x);else if(cap)runOff(u,L,x,x);else runTL(u,L,x)},function(x){const w=limpSoldW(which,x,T+9);return [w,w,w*.9]});return T}
