// ================= AVENTAL DE COURO DO PIONEIRO (couro pesado simulado) =================
// O avental é um pano de couro grosso: uma grade de pontos (10 linhas x 9 colunas) presa no cinto pela linha de cima,
// com peso e inércia, ligada por varetas que não esticam (vizinhos), não deixam o quadrado torcer (diagonais) e resistem a
// dobrar (pontos a dois de distância): por isso ele dobra devagar e largo, como couro, e nunca amarrota como pano fino.
// Bate nas pernas (coxas e canelas são cápsulas que seguem os ossos), na frente da bacia e no chão; quem encosta nele
// sempre o empurra para a frente do corpo (ele nunca passa para trás da perna). Ajoelhado, deita sobre a coxa da frente e
// cai depois do joelho; em pé, balança com o passo. Tudo no espaço da figura (a malha é filha do grupo da figura).
const AP_NR=10,AP_NC=9,AP_ZMIN=.045,AP_YMAX=.1;
function apronNew(G){const n=AP_NR*AP_NC,r0=LowPoly.BONES[0].at,A={n:n,P:new Float32Array(n*3),Q:new Float32Array(n*3),rest:new Float32Array(n*3),pin:new Float32Array(AP_NC*3),init:false,C:[]};
  for(let r=0;r<AP_NR;r++)for(let c=0;c<AP_NC;c++){const i=r*AP_NC+c,p=G[r][c];A.rest[i*3]=p[0]-r0[0];A.rest[i*3+1]=p[1]-r0[1];A.rest[i*3+2]=p[2]-r0[2]}
  // varetas: [i, j, comprimento, rigidez]
  const R=A.rest,add=function(i,j,k){A.C.push([i,j,Math.hypot(R[i*3]-R[j*3],R[i*3+1]-R[j*3+1],R[i*3+2]-R[j*3+2]),k])},id=function(r,c){return r*AP_NC+c};
  for(let r=0;r<AP_NR;r++)for(let c=0;c<AP_NC;c++){
    if(c+1<AP_NC)add(id(r,c),id(r,c+1),1);if(r+1<AP_NR)add(id(r,c),id(r+1,c),1);
    if(r+1<AP_NR&&c+1<AP_NC){add(id(r,c),id(r+1,c+1),.8);add(id(r,c+1),id(r+1,c),.8)}
    if(c+2<AP_NC)add(id(r,c),id(r,c+2),.8);if(r+2<AP_NR)add(id(r,c),id(r+2,c),.75);if(r+3<AP_NR)add(id(r,c),id(r+3,c),.35);
    if(r+1<AP_NR&&c+2<AP_NC){add(id(r,c),id(r+1,c+2),.4);add(id(r,c+2),id(r+1,c),.4)}}
  return A}
const APM=[new THREE.Matrix4(),new THREE.Matrix4(),new THREE.Matrix4()],APV=new THREE.Vector3(),APF=new THREE.Vector3(),APC=[];
// cápsulas no espaço da figura: [ax,ay,az,bx,by,bz,ra,rb]: coxas, canelas e a frente da bacia (de um quadril ao outro)
function apronCaps(u){APC.length=0;const H=[];
  [u.LL,u.RL].forEach(function(G){G.hip.updateMatrix();G.knee.updateMatrix();APM[1].multiplyMatrices(u.root.matrix,G.hip.matrix);APM[2].multiplyMatrices(APM[1],G.knee.matrix);
    const h=APV.setFromMatrixPosition(APM[1]).toArray(),k=APV.setFromMatrixPosition(APM[2]).toArray(),a=APV.set(0,-.4,.02).applyMatrix4(APM[2]).toArray();
    H.push(h);APC.push(h.concat(k,[.1,.075]));APC.push(k.concat(a,[.072,.058]))});
  const f=APV.set(0,0,.05).applyMatrix4(u.root.matrix).sub(APF.setFromMatrixPosition(u.root.matrix));   // um pouco à frente das juntas
  APC.push([H[0][0]+f.x,H[0][1]+f.y,H[0][2]+f.z,H[1][0]+f.x,H[1][1]+f.y,H[1][2]+f.z,.1,.1]);
  // a barriga e o peito (o tronco dobra por cima do avental)
  u.torso.updateMatrix();APM[1].multiplyMatrices(u.root.matrix,u.torso.matrix);const t0=APV.set(0,.06,.0).applyMatrix4(APM[1]).toArray(),t1=APV.set(0,.36,.0).applyMatrix4(APM[1]).toArray();APC.push(t0.concat(t1,[.125,.13]))}
function apronStep(A,u,dt){if(!A)return;u.root.updateMatrix();apronCaps(u);
  const M=u.root.matrix,R=A.rest,P=A.P,Q=A.Q,pin=A.pin,n=A.n;
  const e=M.elements,I=APM[0].copy(M).invert().elements;
  // frente do corpo (para onde quem encosta empurra o couro)
  APF.set(0,0,1).applyMatrix4(M).sub(APV.setFromMatrixPosition(M));APF.y=0;APF.normalize();const fx=APF.x,fz=APF.z;
  const reset=!A.init||dt<0||dt>.6;
  // presos no cinto: onde estavam (pin) e onde estão agora
  const p1=new Float32Array(AP_NC*3);for(let c=0;c<AP_NC;c++){APV.set(R[c*3],R[c*3+1],R[c*3+2]).applyMatrix4(M);p1[c*3]=APV.x;p1[c*3+1]=APV.y;p1[c*3+2]=APV.z}
  if(reset){for(let i=0;i<n;i++){APV.set(R[i*3],R[i*3+1],R[i*3+2]).applyMatrix4(M);P[i*3]=Q[i*3]=APV.x;P[i*3+1]=Q[i*3+1]=APV.y;P[i*3+2]=Q[i*3+2]=APV.z}pin.set(p1);A.init=true}
  const steps=reset?70:Math.max(1,Math.min(60,Math.ceil(dt/.006))),h=reset?.006:dt/steps,gs=reset?.004:9.8*h*h;
  for(let s=1;s<=steps;s++){const w=s/steps;
    // inércia e peso (amortecido: couro pesado não sacode)
    for(let i=AP_NC;i<n;i++){const k=i*3,vx=(P[k]-Q[k])*.982,vy=(P[k+1]-Q[k+1])*.982,vz=(P[k+2]-Q[k+2])*.982;Q[k]=P[k];Q[k+1]=P[k+1];Q[k+2]=P[k+2];
      P[k]+=reset?0:vx;P[k+1]+=(reset?0:vy)-gs;P[k+2]+=reset?0:vz}
    for(let c=0;c<AP_NC;c++){const k=c*3;for(let j=0;j<3;j++){Q[k+j]=P[k+j];P[k+j]=pin[k+j]+(p1[k+j]-pin[k+j])*w}}
    for(let it=0;it<9;it++){
      for(const C of A.C){const i=C[0]*3,j=C[1]*3,dx=P[j]-P[i],dy=P[j+1]-P[i+1],dz=P[j+2]-P[i+2],L=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,e=(L-C[2])/L*C[3];
        const pi=C[0]<AP_NC,pj=C[1]<AP_NC,ai=pi?0:pj?1:.5,aj=pj?0:pi?1:.5;
        P[i]+=dx*e*ai;P[i+1]+=dy*e*ai;P[i+2]+=dz*e*ai;P[j]-=dx*e*aj;P[j+1]-=dy*e*aj;P[j+2]-=dz*e*aj}
      for(let i=AP_NC*2;i<n;i++){const k=i*3;let x=P[k],y=P[k+1],z=P[k+2];
        for(const C of APC){const ex=C[3]-C[0],ey=C[4]-C[1],ez=C[5]-C[2],ll=ex*ex+ey*ey+ez*ez;let t=((x-C[0])*ex+(y-C[1])*ey+(z-C[2])*ez)/ll;t=Math.max(0,Math.min(1,t));
          const cx=C[0]+ex*t,cy=C[1]+ey*t,cz=C[2]+ez*t,rr=C[6]+(C[7]-C[6])*t+.022;let nx=x-cx,ny=y-cy,nz=z-cz;const d=Math.sqrt(nx*nx+ny*ny+nz*nz);
          if(d<rr){if(d<1e-5){nx=fx;ny=0;nz=fz}else{nx/=d;ny/=d;nz/=d}
            // por trás do osso nunca: a normal vira para a frente do corpo
            const fd=nx*fx+nz*fz;if(fd<.15){nx+=(.15-fd)*fx*1.6;nz+=(.15-fd)*fz*1.6;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l}
            x=cx+nx*rr;y=cy+ny*rr;z=cz+nz*rr}}
        // nunca para trás da bacia: no espaço da cintura o couro fica sempre à frente (z >= AP_ZMIN)
        {const lz=I[2]*x+I[6]*y+I[10]*z+I[14];if(lz<AP_ZMIN){const dz=AP_ZMIN-lz;x+=e[8]*dz;y+=e[9]*dz;z+=e[10]*dz}}
        // nem acima do cinto (dobrado para a frente, o tronco não deixa o couro subir pelo peito)
        {const ly=I[1]*x+I[5]*y+I[9]*z+I[13];if(ly>AP_YMAX){const dy=AP_YMAX-ly;x+=e[4]*dy;y+=e[5]*dy;z+=e[6]*dy}}
        if(y<.012){y=.012;Q[k]+=(x-Q[k])*.6;Q[k+2]+=(z-Q[k+2])*.6}
        P[k]=x;P[k+1]=y;P[k+2]=z}}}
  pin.set(p1);if(A.mesh)A.mesh.pos.needsUpdate=true}
// malha do avental: frente (couro claro) e verso (avesso escuro), a mesma posição
function apronMeshes(u,A){const idx=[];for(let r=0;r<AP_NR-1;r++)for(let c=0;c<AP_NC-1;c++){const a=r*AP_NC+c,b=a+AP_NC,d=a+1,e=b+1;idx.push(a,b,d,d,b,e)}
  const pos=new THREE.BufferAttribute(A.P,3),nr=new Float32Array(A.n*3);for(let i=0;i<A.n;i++)nr[i*3+2]=1;const ix=new THREE.Uint16BufferAttribute(idx,1),nrm=new THREE.BufferAttribute(nr,3);
  const g=new THREE.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('normal',nrm);g.setIndex(ix);
  const M=apronMat(),m1=new THREE.Mesh(g,M[0]),m2=new THREE.Mesh(g,M[1]);[m1,m2].forEach(function(m){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;u.fig.add(m)});
  A.mesh={pos:pos,front:m1,back:m2};A.idx=idx;
  // até a primeira passada da física, o avental já aparece caído no lugar (e não num ponto)
  u.root.updateMatrix();for(let i=0;i<A.n;i++){APV.set(A.rest[i*3],A.rest[i*3+1],A.rest[i*3+2]).applyMatrix4(u.root.matrix);A.P[i*3]=APV.x;A.P[i*3+1]=APV.y;A.P[i*3+2]=APV.z}
  return A}
let APMAT=null;function apronMat(){if(!APMAT)APMAT=[new THREE.MeshStandardMaterial({color:0xb48654,roughness:.8,metalness:0,flatShading:true,side:THREE.FrontSide}),new THREE.MeshStandardMaterial({color:0x7a5432,roughness:.9,metalness:0,flatShading:true,side:THREE.BackSide})];return APMAT}
