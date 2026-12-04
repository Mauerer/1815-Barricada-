// ================= PORTA-BANDEIRA =================
// A bandeira é um pano de verdade: uma grade de partículas (verlet) presa pela tralha na haste. A gravidade puxa, o vento
// com rajadas empurra cada quadradinho pela normal (o pano enche, panda e tremula sozinho), o ar freia, e o pano não
// atravessa o corpo nem o chão. Passos fixos de 1/60 s; se o relógio pula (troca de modo, aba escondida), ele recomeça
// pendurado e assenta antes de aparecer. O vento é dado no espaço do boneco (para a direita e para trás dele, para o pano
// sair do corpo) e, na marcha e na corrida, soma-se o vento do próprio avanço.
const FLC=LowPoly.COLOUR,FL_NC=15,FL_NR=13,FL_DX=FLC.fly/(FL_NC-1),FL_DY=FLC.hoist/(FL_NR-1),FL_DT=1/60;
const FL_CON=(function(){const C=[],id=function(c,r){return r*FL_NC+c},dd=Math.hypot(FL_DX,FL_DY);
  for(let r=0;r<FL_NR;r++)for(let c=0;c<FL_NC;c++){
    if(c<FL_NC-1)C.push(id(c,r),id(c+1,r),FL_DX,1);
    if(r<FL_NR-1)C.push(id(c,r),id(c,r+1),FL_DY,1);
    if(c<FL_NC-1&&r<FL_NR-1)C.push(id(c,r),id(c+1,r+1),dd,.5,id(c+1,r),id(c,r+1),dd,.5);
    if(c<FL_NC-2)C.push(id(c,r),id(c+2,r),2*FL_DX,.12);
    if(r<FL_NR-2)C.push(id(c,r),id(c,r+2),2*FL_DY,.2)}
  return C})();
function flagNew(kind){const n=FL_NC*FL_NR;return {kind:kind||'regimental',P:new Float32Array(n*3),O:new Float32Array(n*3),A:new Float32Array(n*3),pin:new Float32Array(FL_NR*3),
  t:null,acc:0,ok:false,T:0,wl:[-2.3,0,-2.6],adv:0,wind:[0,0,0],cap:[0,0,0,0,1,0,.24],space:null,mesh:null}}
const FLM=new THREE.Matrix4(),FLM2=new THREE.Matrix4(),FLV=new THREE.Vector3(),FLV2=new THREE.Vector3();
function flagPinAll(F){const P=F.P,O=F.O;for(let r=0;r<FL_NR;r++){const i=r*FL_NC*3;P[i]=O[i]=F.pin[r*3];P[i+1]=O[i+1]=F.pin[r*3+1];P[i+2]=O[i+2]=F.pin[r*3+2]}}
// recomeça: pano estendido na direção do vento, um pouco caído, parado
function flagReset(F){const w=F.wind,l=Math.hypot(w[0],w[2])||1,dx=w[0]/l,dz=w[2]/l;
  for(let r=0;r<FL_NR;r++)for(let c=0;c<FL_NC;c++){const i=(r*FL_NC+c)*3,s=c*FL_DX;F.P[i]=F.O[i]=F.pin[r*3]+dx*s*.8;F.P[i+1]=F.O[i+1]=F.pin[r*3+1]-s*.55;F.P[i+2]=F.O[i+2]=F.pin[r*3+2]+dz*s*.8}}
const FL_KW=.62,FL_DAMP=.992;
function flagSim(F){const P=F.P,O=F.O,A=F.A,n=FL_NC*FL_NR,dt=FL_DT,t=F.T;F.T+=dt;
  // rajadas e giro lento do vento
  const gu=1+.32*Math.sin(t*.83)+.2*Math.sin(t*2.1+1.3)+.1*Math.sin(t*5.3+.4),wa=.2*Math.sin(t*.41)+.07*Math.sin(t*1.7),ca=Math.cos(wa),sa=Math.sin(wa);
  const w0=F.wind,wx=(w0[0]*ca-w0[2]*sa)*gu,wz=(w0[0]*sa+w0[2]*ca)*gu,wy=w0[1]*gu,wl=Math.hypot(wx,wy,wz);
  for(let i=0;i<n;i++){A[i*3]=0;A[i*3+1]=-9.8;A[i*3+2]=0}
  for(let r=0;r<FL_NR-1;r++)for(let c=0;c<FL_NC-1;c++){const a=r*FL_NC+c,b=a+FL_NC,d=a+1,e=b+1;
    const ux=P[e*3]-P[a*3],uy=P[e*3+1]-P[a*3+1],uz=P[e*3+2]-P[a*3+2],vx=P[b*3]-P[d*3],vy=P[b*3+1]-P[d*3+1],vz=P[b*3+2]-P[d*3+2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const nl=Math.hypot(nx,ny,nz)||1e-6;nx/=nl;ny/=nl;nz/=nl;
    const iv=.25/dt,vxa=(P[a*3]-O[a*3]+P[b*3]-O[b*3]+P[d*3]-O[d*3]+P[e*3]-O[e*3])*iv,vya=(P[a*3+1]-O[a*3+1]+P[b*3+1]-O[b*3+1]+P[d*3+1]-O[d*3+1]+P[e*3+1]-O[e*3+1])*iv,vza=(P[a*3+2]-O[a*3+2]+P[b*3+2]-O[b*3+2]+P[d*3+2]-O[d*3+2]+P[e*3+2]-O[e*3+2])*iv;
    const rx=wx-vxa,ry=wy-vya,rz=wz-vza,rl=Math.hypot(rx,ry,rz);
    // tremulação: ondas que correm do mastro para a ponta, mais fortes longe da haste
    const ph=t*8.2-c*.95+r*.3,tb=(.16+.5*c/(FL_NC-1))*(Math.sin(ph)+.45*Math.sin(ph*1.9+r*.7))*wl;
    const dn=rx*nx+ry*ny+rz*nz,f=FL_KW*(dn*rl+tb*Math.abs(tb)*.12*Math.sign(dn||1));
    for(const k of [a,b,d,e]){A[k*3]+=f*nx;A[k*3+1]+=f*ny;A[k*3+2]+=f*nz}}
  const dt2=dt*dt;
  for(let i=0;i<n;i++){if(i%FL_NC===0)continue;const j=i*3;for(let q=0;q<3;q++){const p=P[j+q],v=(p-O[j+q])*FL_DAMP;O[j+q]=p;P[j+q]=p+v+A[j+q]*dt2}}
  flagPinAll(F);
  const C=FL_CON,cp=F.cap;
  for(let it=0;it<10;it++){
    for(let k=0;k<C.length;k+=4){const i=C[k],j=C[k+1],L=C[k+2],s=C[k+3],pi=i%FL_NC===0,pj=j%FL_NC===0;if(pi&&pj)continue;
      const dx=P[j*3]-P[i*3],dy=P[j*3+1]-P[i*3+1],dz=P[j*3+2]-P[i*3+2],l=Math.hypot(dx,dy,dz)||1e-6,df=(l-L)/l*s;
      const wi=pi?0:pj?1:.5,wj=pi?1:pj?0:.5;
      P[i*3]+=dx*df*wi;P[i*3+1]+=dy*df*wi;P[i*3+2]+=dz*df*wi;P[j*3]-=dx*df*wj;P[j*3+1]-=dy*df*wj;P[j*3+2]-=dz*df*wj}
    // corpo (cápsula do quadril à cabeça) e chão
    if(it%3===2||it===9)for(let i=0;i<n;i++){if(i%FL_NC===0)continue;const j=i*3;
      const ax=cp[0],ay=cp[1],az=cp[2],bx=cp[3]-ax,by=cp[4]-ay,bz=cp[5]-az,bb=bx*bx+by*by+bz*bz||1;
      let tt=((P[j]-ax)*bx+(P[j+1]-ay)*by+(P[j+2]-az)*bz)/bb;tt=Math.max(0,Math.min(1,tt));
      const qx=P[j]-ax-bx*tt,qy=P[j+1]-ay-by*tt,qz=P[j+2]-az-bz*tt,ql=Math.hypot(qx,qy,qz);
      if(ql<cp[6]&&ql>1e-6){const k=cp[6]/ql;P[j]=ax+bx*tt+qx*k;P[j+1]=ay+by*tt+qy*k;P[j+2]=az+bz*tt+qz*k}
      if(P[j+1]<.015)P[j+1]=.015}}}
// chama depois de pôr o corpo e a haste no quadro: lê a haste e o corpo, avança a simulação até "now" e atualiza a malha
function flagUpdate(u,now){const F=u.flag;if(!F||!u.colour)return;
  const top=u.fig||u.root;top.updateMatrixWorld(true);
  if(F.space){FLM2.copy(F.space.matrixWorld).invert()}else FLM2.identity();
  FLM.multiplyMatrices(FLM2,u.colour.matrixWorld);
  for(let r=0;r<FL_NR;r++){FLV.set(0,FLC.top-r*FL_DY,0).applyMatrix4(FLM);F.pin[r*3]=FLV.x;F.pin[r*3+1]=FLV.y;F.pin[r*3+2]=FLV.z}
  FLV.setFromMatrixPosition(u.root.matrixWorld).applyMatrix4(FLM2);FLV2.setFromMatrixPosition(u.head.matrixWorld).applyMatrix4(FLM2);
  F.cap[0]=FLV.x;F.cap[1]=FLV.y-.05;F.cap[2]=FLV.z;F.cap[3]=FLV2.x;F.cap[4]=FLV2.y+.12;F.cap[5]=FLV2.z;
  // vento do boneco → espaço da simulação (só a rotação)
  FLM.multiplyMatrices(FLM2,u.fig?u.fig.matrixWorld:new THREE.Matrix4());
  FLV.set(0,0,0).applyMatrix4(FLM);FLV2.set(F.wl[0],F.wl[1],F.wl[2]-F.adv).applyMatrix4(FLM);F.wind[0]=FLV2.x-FLV.x;F.wind[1]=FLV2.y-FLV.y;F.wind[2]=FLV2.z-FLV.z;
  let dt=F.t===null?1e9:now-F.t;F.t=now;
  if(!F.ok||dt<0||dt>.5){flagReset(F);F.acc=0;for(let i=0;i<150;i++)flagSim(F);F.ok=true;dt=0}
  F.acc+=dt;let k=0;while(F.acc>=FL_DT&&k<10){flagSim(F);F.acc-=FL_DT;k++}if(k>=10)F.acc=0;
  if(F.mesh)flagMeshSync(F)}
// ---- poses
const SWD_F=LowPoly.SWORD_SHEATH,SWO=rl(SWD_F.o),SW_SHEATH=HP(SWO,SWD_F.y,SWD_F.z,'r');
const LH_SWD=['r',SWO[0]-.035*SWD_F.y[0]+.004,SWO[1]-.035*SWD_F.y[1]+.006,SWO[2]-.035*SWD_F.y[2]+.006];   // mão esquerda no punho da espada
const EN_SOCK=rl(LowPoly.ENSIGN.socket),EN_AX=LowPoly.ENSIGN.axis,EN_BUTT=rl([-.207,.775,.088]);
const RH_COL=['c',.012,.085,.014],EL_COL=[-.27,-.1,-.1,.5];
function enStaff(u,b,a,sp){setHeld(u.colour,hpRes(HP(b,a,[0,0,1],sp)))}
// repouso (como na gravura): a haste em pé ao lado do ombro direito, encostada na frente dele, e a mão direita, com o braço
// quase solto, segura perto do pé, na altura do quadril; a bandeira fica bem acima da cabeça. A esquerda descansa no punho da
// espada. Ele só respira e olha em volta; a haste balança um tiquinho com o vento.
function poseEnsign(u,now){const SP=standParams(now),b=Object.assign({},SP.body),hd=[b.hx||0,b.hy||0,b.hz||0];b.hx=b.hy=b.hz=0;setBody(u,b);
  u.LA.sh.position.y+=SP.shL[0];u.LA.sh.position.z+=SP.shL[1];u.RA.sh.position.y+=SP.shR[0];u.RA.sh.position.z+=SP.shR[1];
  if(u.shako)u.shako.matrix.identity();fBegin(u);if(u.sword)setHeld(u.sword,hpRes(SW_SHEATH));
  const sw=.008*Math.sin(now*.9)+.004*Math.sin(now*2.3+1);enStaff(u,EN_BUTT,[-.012+sw,1,-.03+.005*Math.sin(now*.7)],'r');
  anchor(RH_COL,H1);anchor(LH_SWD,H2);
  ikN(u.RA,H1,-1,EL_COL,EL_COL[3]);ikN(u.LA,H2,1,EL_IDLE,EL_IDLE[3]);
  u.head.rotation.set(hd[0],hd[1]*.8,hd[2]);if(u.flag)u.flag.adv=0;flagUpdate(u,now)}
// marcha: pé da haste no balde da correia, a mão direita segura na altura da barriga e a esquerda firma a espada;
// corrida: a haste inclina para a frente, firme no balde e na mão direita, e o braço esquerdo bombeia solto. A haste balança com o passo.
function poseMarchEn(u,time,run){const T=run?RUN_T:MARCH_T,p=((time/T)%1+1)%1,b=gaitBody(p,run),T2=2*Math.PI;
  b.hx=0;b.hy=0;b.hz=0;setBody(u,b);if(u.shako)u.shako.matrix.identity();fBegin(u);if(u.sword)setHeld(u.sword,hpRes(SW_SHEATH));
  const ax=run?[-.14,1,.18]:[EN_AX[0],EN_AX[1],EN_AX[2]];ax[0]+=(run?.03:.02)*Math.sin(T2*p);ax[2]+=(run?.04:.018)*Math.cos(T2*2*p);
  const al=Math.hypot(ax[0],ax[1],ax[2]);ax[0]/=al;ax[1]/=al;ax[2]/=al;
  enStaff(u,[EN_SOCK[0]-ax[0]*.012,EN_SOCK[1]-ax[1]*.012,EN_SOCK[2]-ax[2]*.012],ax,'r');
  anchor(['c',.012,run?.27:.3,.012],H1);ikN(u.RA,H1,-1,run?[-.3,-.05,.02]:[-.3,0,.0],.4);
  if(run)swingArm(u.LA,1,-Math.cos(T2*(p-.04)),true);else{anchor(LH_SWD,H2);ikN(u.LA,H2,1,EL_IDLE,EL_IDLE[3])}
  u.head.rotation.set(-b.tx*.7+(run?.04:0)+.015*Math.cos(T2*2*p),-b.ty*.6-b.yaw*.6,0);
  if(u.flag)u.flag.adv=run?3.6:1.4;flagUpdate(u,time)}
