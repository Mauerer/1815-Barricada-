// ================= OUTRAS FIGURAS: SARGENTO, CIRURGIÃO, TAMBOR E PIONEIRO =================
// Cada uma tem as suas peças rígidas (u.items: espontão, pistola, sabre, tambor, baquetas, espada, machado), presas ao
// tronco (ou à mão, as baquetas) e postas a cada quadro, e três jeitos: parado (respira e olha em volta), marcha e corrida.
//  sargento: espontão à ordem (pé no chão, mão direita no alto); andando, em pé ao lado do ombro com a mão embaixo; pistola na faixa
//  cirurgião: bicorne, sabre no cinto; a mão esquerda firma o punho do sabre, a direita balança
//  tambor: tambor na coxa esquerda; parado, as baquetas descansam na pele; marchando, toca (as mãos alternam, o pulso estala)
//  pioneiro: machado de duas mãos: parado, a cabeça no chão e a mão no cabo; marchando, no ombro direito; correndo, na mão
const FIGS={sargento:{items:{lanca:'buildSpontoon',pistola:'pistola'},frame:[[1.25,1.42],[1.62,1.86]]},
  cirurgiao:{items:{sabre:'buildSabre:prata',bainha:'buildScabSabre:prata',atadura:'buildBandage',frasco:'buildFlask'}},
  tambor:{items:{tambor:'buildDrum',espada:'buildSword:prata',bainha:'buildScabSword:prata,sabre',bqD:'buildStick',bqE:'buildStick'}},
  pioneiro:{items:{machado:'buildAxe',estaca:'buildStake'}}};
const FG_Q=new THREE.Quaternion(),FG_V=new THREE.Vector3(),FG_Y=new THREE.Vector3(0,1,0);
// bainha rígida (peça à parte, posta como a arma embainhada P): pendurada no quadril; se a ponta entra no chão (caído,
// ajoelhado), gira em volta do bocal até a ponta só encostar no chão, levando junto a arma se ela estiver dentro
const SB_M=new THREE.Vector3(),SB_T=new THREE.Vector3(),SB_D=new THREE.Vector3(),SB_N=new THREE.Vector3(),SB_Q=new THREE.Quaternion(),SB_R=new THREE.Quaternion(),SB_MT=new THREE.Vector3();
function scabSet(u,P,len,weapon){const o=u.scab;if(!o)return;if(u.scabLen)len=u.scabLen;setHeld(o,hpRes(P));
  SB_M.set(0,.06,0).applyMatrix4(o.matrix).applyMatrix4(FTA);SB_T.set(0,len,0).applyMatrix4(o.matrix).applyMatrix4(FTA);
  const r=.013;if(SB_T.y>=r||SB_M.y<r)return;
  SB_D.subVectors(SB_T,SB_M);const L=SB_D.length();SB_D.multiplyScalar(1/L);let hx=SB_D.x,hz=SB_D.z,hl=Math.hypot(hx,hz);if(hl<1e-4){hx=0;hz=-1;hl=1}
  const ny=Math.max(-1,Math.min(1,(r-SB_M.y)/L)),k=Math.sqrt(1-ny*ny)/hl;SB_N.set(hx*k,ny,hz*k);
  SB_Q.setFromUnitVectors(SB_D,SB_N);SB_R.setFromRotationMatrix(FTB);SB_Q.premultiply(SB_R);SB_R.invert();SB_Q.multiply(SB_R);   // giro no espaço do tronco
  SB_MT.set(0,.06,0).applyMatrix4(o.matrix);const sheathed=weapon&&weapon.position.distanceTo(o.position)<.01;
  [o,sheathed?weapon:null].forEach(function(q){if(!q)return;q.quaternion.premultiply(SB_Q);q.position.sub(SB_MT).applyQuaternion(SB_Q).add(SB_MT);q.updateMatrix()})}
function fgHold(u,n,b,a,up,sp){setHeld(u.items[n],hpRes(HP(b,a,up,sp)))}
function fgPt(u,n,x,y,z,out){return out.set(x,y,z).applyMatrix4(u.items[n].matrix)}
// baquetas: peças do tronco postas a cada quadro a partir da mão (o IK já feito); o cabo passa 7 cm para trás da mão
const FG_Q2=new THREE.Quaternion(),FG_P=new THREE.Vector3(),FG_D=new THREE.Vector3(),FG_T=[new THREE.Vector3(),new THREE.Vector3()],FG_E=new THREE.Vector3();
function fgHand(arm,out){return out.set(0,-.322,.004).applyQuaternion(arm.el.quaternion).add(arm.el.position).applyQuaternion(arm.sh.quaternion).add(arm.sh.position)}
function fgStickSet(o,P,D){if(!o)return;o.quaternion.setFromUnitVectors(FG_Y,D);o.position.copy(P).addScaledVector(D,-.07);o.updateMatrix()}
// direção da baqueta segura solta na mão: beta = quanto a ponta cai (pulso), roll = giro em volta do antebraço
function fgStickLoose(arm,beta,roll,out){out.set(Math.sin(roll||0)*Math.cos(beta),-Math.sin(beta),Math.cos(roll||0)*Math.cos(beta)).normalize();return out.applyQuaternion(FG_Q.copy(arm.sh.quaternion).multiply(arm.el.quaternion))}
// baqueta na mão: apontada para 'tip' (espaço do tronco), ou solta (tip nulo)
function fgStickAim(o,arm,tip){if(!o)return;fgHand(arm,FG_P);FG_D.copy(tip).sub(FG_P).normalize();fgStickSet(o,FG_P,FG_D)}
function fgStick(o,arm,beta,roll){if(!o)return;fgHand(arm,FG_P);fgStickSet(o,FG_P,fgStickLoose(arm,beta,roll,FG_D))}
// corpo de cada jeito: parado = de pé respirando; marcha/corrida = passo. Devolve o que as poses precisam
function fgBody(u,time,mode){const T2=2*Math.PI;
  if(mode==='idle'){const SP=standParams(time),b=Object.assign({},SP.body),hd=[b.hx||0,b.hy||0,b.hz||0];b.hx=b.hy=b.hz=0;setBody(u,b);
    u.LA.sh.position.y+=SP.shL[0];u.LA.sh.position.z+=SP.shL[1];u.RA.sh.position.y+=SP.shR[0];u.RA.sh.position.z+=SP.shR[1];
    if(u.shako)u.shako.matrix.identity();fBegin(u);return {hd:hd,b:b,sR:0,p:0,run:false,SP:SP}}
  const run=mode==='run',T=run?RUN_T:MARCH_T,p=((time/T)%1+1)%1,b=gaitBody(p,run);b.hx=b.hy=b.hz=0;setBody(u,b);if(u.shako)u.shako.matrix.identity();fBegin(u);
  return {hd:[-b.tx*.7+(run?.04:0)+.015*Math.cos(T2*2*p),-b.ty*.6-b.yaw*.6,0],b:b,sR:Math.cos(T2*(p-.04)),p:p,run:run}}
const FG_HANG_L=[.215,-.205,.035],FG_HANG_R=[-.215,-.205,.035];
function fgHang(u,side,bb){const h=side>0?FG_HANG_L:FG_HANG_R,b=bb?bb.b:.0;(side>0?H2:H1).set(h[0],h[1]+.004*(b||0),h[2]);ikN(side>0?u.LA:u.RA,side>0?H2:H1,side,null,0)}
function poseFig(u,time,mode){const fk=u.fk,B=fgBody(u,time,mode),T2=2*Math.PI;
  if(fk==='sargento'){setHeld(u.items.pistola,hpRes(P_TUCK));
    if(mode==='idle'){const sw=.006*Math.sin(time*.8);fgHold(u,'lanca',[-.245,0,.11],[-.02+sw,1,.01],[0,0,1],'f');fgPt(u,'lanca',.012,1.12,.012,H1);ikN(u.RA,H1,-1,[-.3,-.02,-.06],.45);fgHang(u,1,B.SP)}
    // andando: segura a haste pelo meio, com o pé a um palmo do chão, fora da perna, e a ponta um pouco para dentro (correndo, inclinada para a frente)
    else{const ax=B.run?[.02,1,.28]:[.045,1,.01];ax[0]+=.015*Math.sin(T2*B.p);ax[2]+=(B.run?.03:.015)*Math.cos(T2*2*B.p);
      fgHold(u,'lanca',B.run?[-.28,-.72,-.1]:[-.275,-.8,.1],ax,[0,0,1],'r');fgPt(u,'lanca',.012,B.run?.8:.83,.014,H1);ikN(u.RA,H1,-1,[-.3,-.05,-.1],.5);swingArm(u.LA,1,-B.sR,B.run)}}
  else if(fk==='cirurgiao'){setHeld(u.items.sabre,hpRes(S_SHEATH));scabSet(u,S_SHEATH,LowPoly.SCAB.sabre,u.items.sabre);
    if(mode==='idle'){anchor(LH_IDLE,H2);ikN(u.LA,H2,1,EL_IDLE,EL_IDLE[3]);fgHang(u,-1,B.SP)}
    else{anchor(B.run?LH_SCAB:LH_IDLE,H2);ikN(u.LA,H2,1,B.run?[.36,.1,-.1]:EL_IDLE,.7);swingArm(u.RA,-1,B.sR,B.run)}}
  else if(fk==='tambor'){setHeld(u.items.espada,hpRes(S_SHEATH));scabSet(u,S_SHEATH,LowPoly.SCAB.espada,u.items.espada);
    // o tambor pende do talim na frente da coxa esquerda, com a pele de cima virada para a direita; balança com o passo
    const lsw=mode==='idle'?.006*Math.sin(time*1.1):(B.run?.06:.035)*Math.sin(T2*B.p);
    fgHold(u,'tambor',[.105,-.27,.3],[-.45+lsw,1,.25+lsw*.6],[.15,-.2,1],'r');
    // as pontas batem na pele (perto do meio); a mão sobe um pouco e o pulso levanta a ponta bem mais (h = 0 batendo, 1 no alto)
    const beat=function(hR,hL){const D=u.items.tambor.matrix.elements,ny=[D[4],D[5],D[6]];
      H1.set(-.24,-.005+.07*hR,.28-.015*hR);H2.set(.25,.045+.07*hL,.2-.015*hL);ikN(u.RA,H1,-1,[-.3,0,.05],.45);ikN(u.LA,H2,1,[.32,0,.02],.45);
      fgPt(u,'tambor',-.035,.19,.01,FG_T[0]);fgPt(u,'tambor',.045,.19,-.02,FG_T[1]);
      FG_T[0].x+=ny[0]*.3*hR;FG_T[0].y+=ny[1]*.3*hR;FG_T[0].z+=ny[2]*.3*hR;FG_T[1].x+=ny[0]*.3*hL;FG_T[1].y+=ny[1]*.3*hL;FG_T[1].z+=ny[2]*.3*hL;
      fgStickAim(u.items.bqD,u.RA,FG_T[0]);fgStickAim(u.items.bqE,u.LA,FG_T[1])};
    if(mode==='idle')beat(.02,.02);
    else if(!B.run){// toque de marcha: as mãos alternam, quatro batidas por passada
      const hit=function(ph){const x=((ph%1)+1)%1;return Math.pow(Math.sin(Math.PI*x),1.4)};beat(hit(B.p*2),hit(B.p*2+.5))}
    else{fgPt(u,'tambor',.04,.21,.19,H2);ikN(u.LA,H2,1,[.34,.02,.06],.5);swingArm(u.RA,-1,B.sR,true);fgStick(u.items.bqD,u.RA,.5,-.2);fgStick(u.items.bqE,u.LA,.6,.3)}}
  else if(fk==='pioneiro'){
    if(mode==='idle'){fgHold(u,'machado',[-.235,1.0,.11],[.005*Math.sin(time*.7),-1,0],[0,0,1],'f');fgPt(u,'machado',0,.035,0,H1);ikN(u.RA,H1,-1,[-.3,0,-.05],.4);fgHang(u,1,B.SP)}
    else if(!B.run){fgHold(u,'machado',[-.16,.0,.36],[0,.786,-.618],[-1,0,0],'t');fgPt(u,'machado',0,.055,-.012,H1);ikN(u.RA,H1,-1,ER_SHO,ER_SHO[3]);swingArm(u.LA,1,-B.sR,false)}
    else{const h=swingCalc(u.RA,-1,.42*B.sR,false);ik(u.RA,SW_H,SW_N);TRAIL_A.set(-.07,.12+.08*B.sR,.99).normalize();TRAIL_U.set(0,1,0).addScaledVector(TRAIL_A,-TRAIL_A.y).normalize();
      fgHold(u,'machado',[h.x-TRAIL_A.x*.6,h.y+.02-TRAIL_A.y*.6,h.z-TRAIL_A.z*.6],[TRAIL_A.x,TRAIL_A.y,TRAIL_A.z],[TRAIL_U.x,TRAIL_U.y,TRAIL_U.z],'t');swingArm(u.LA,1,-B.sR,true)}}
  u.head.rotation.set(B.hd[0],B.hd[1]*(mode==='idle'?.8:1),B.hd[2]);
  return mode==='idle'?'':mode==='run'?'Correndo':fk==='tambor'?'Marchando e tocando':'Marchando'}
