// ===================== v97: SANGUE (Blood & Gore) =====================
// Gotas de verdade: um InstancedMesh só (uma chamada de desenho) com até K_GMAX gotas no ar; cada uma cai com a gravidade e, ao
// tocar o chão, vira uma mancha comprida na direção em que vinha. Manchas e poças vão para outro InstancedMesh (kG.sm), com a cor
// de cada uma (o sangue fresco é mais vivo, o que escorre do corpo mais escuro), que guarda K_GSPMAX e recicla as mais antigas.
// De onde sai: (1) as finalizações: cada golpe da cena (golpes.js) que tem sangue ('sg') jorra no instante e no ponto do corpo em
// que o golpe pega, para longe de quem bate; o golpe no chão das finalizações de dois golpes (rasteira e finalização, perna e
// nuca, crava e arranca) é o maior e deixa uma poça; o pó ('po') do chute e da coronhada também sai; (2) os cotos (cabeça, braço
// ou perna decepados): o jato quando o pedaço sai e depois golfadas por um segundo e meio (a perna, enquanto ele se arrasta);
// (3) as outras mortes: para longe de quem matou (o tiro sai pelas costas); (4) os homens feridos; (5) quem é arrastado deixa um
// rastro; (6) debaixo de cada corpo uma poça cresce devagar; (7) os infectados comendo pingam.
const K_GMAX=420,K_GSPMAX=1500;let kG=null;
function kGoreInit(){if(kG||typeof kScene==='undefined'||!kScene)return;
  const gm=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xffffff}),K_GMAX);gm.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  gm.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(K_GMAX*3),3);gm.instanceColor.setUsage(THREE.DynamicDrawUsage);gm.count=0;gm.frustumCulled=false;kScene.add(gm);
  const sg=new THREE.CircleGeometry(1,9);sg.rotateX(-Math.PI/2);
  const sm=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false}),K_GSPMAX);sm.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  sm.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(K_GSPMAX*3),3);sm.instanceColor.setUsage(THREE.DynamicDrawUsage);sm.count=0;sm.frustumCulled=false;sm.renderOrder=1;kScene.add(sm);
  kG={m:gm,A:gm.instanceMatrix.array,C:gm.instanceColor.array,n:0,P:new Float32Array(K_GMAX*3),V:new Float32Array(K_GMAX*3),T:new Float32Array(K_GMAX),R:new Float32Array(K_GMAX),
    sm:sm,SA:sm.instanceMatrix.array,SC:sm.instanceColor.array,sn:0,pool:[],fe:{},fin:new Float32Array(512).fill(-1),zd:new Float32Array(2048).fill(-1),dg:new Map(),rig:null,
    v:new THREE.Vector3(),w:new THREE.Vector3(),d:new THREE.Vector3(),cor:false}}
function kGoreReset(){const G=kG;if(!G)return;G.n=0;G.sn=0;G.m.count=0;G.sm.count=0;G.pool.length=0;G.fin.fill(-1);G.zd.fill(-1);G.dg.clear()}
// o mundo recua (a janela da simulação andou): gotas, manchas e poças vão junto
function kGoreShift(dx,dz){const G=kG;if(!G)return;for(let i=0;i<G.n;i++){G.P[i*3]-=dx;G.P[i*3+2]-=dz}const A=G.SA;for(let k=0;k<K_GSPMAX;k++){A[k*16+12]-=dx;A[k*16+14]-=dz}
  G.sm.instanceMatrix.needsUpdate=true;G.pool.forEach(function(p){p.x-=dx;p.z-=dz});G.dg.forEach(function(q){q[0]-=dx;q[1]-=dz})}
// uma mancha no chão em (x, z): comprimento l e largura w (m), o comprimento na direção a (rad, no plano: a=atan2(-dz,dx)),
// fresca de 0 (escura, do corpo) a 1 (viva, do jato). Devolve o índice (as poças crescem mexendo nele)
function kGsp(x,z,l,w,a,fr){const G=kG;if(!G)return -1;const i=G.sn%K_GSPMAX,o=i*16,A=G.SA,c=Math.cos(a),s=Math.sin(a);
  A[o]=c*l;A[o+1]=0;A[o+2]=-s*l;A[o+3]=0;A[o+4]=0;A[o+5]=1;A[o+6]=0;A[o+7]=0;A[o+8]=s*w;A[o+9]=0;A[o+10]=c*w;A[o+11]=0;A[o+15]=1;kOnGnd(A,o,x,z,.036+(i%17)*.0004);
  const C=G.SC,k=i*3,r=.26+.2*fr+Math.random()*.05;C[k]=r;C[k+1]=r*(.07+.04*fr);C[k+2]=r*.07;G.sn++;G.sm.count=Math.min(K_GSPMAX,G.sn);G.sm.instanceMatrix.needsUpdate=true;G.cor=true;return i}
// n gotas saindo de (x, y, z) na direção (dx, dy, dz), com a velocidade v (m/s), espalhadas por sp (0 a 1); r, o tamanho
function kGotas(x,y,z,dx,dy,dz,n,v,sp,r){const G=kG;if(!G)return;r=r||.03;for(let q=0;q<n;q++){let i=G.n;if(i>=K_GMAX)i=Math.floor(Math.random()*K_GMAX);else G.n++;
    const p=i*3,u=v*(.45+Math.random()*.75);G.P[p]=x+(Math.random()-.5)*.06;G.P[p+1]=y+(Math.random()-.5)*.06;G.P[p+2]=z+(Math.random()-.5)*.06;
    G.V[p]=(dx+(Math.random()-.5)*2*sp)*u;G.V[p+1]=(dy+(Math.random()-.2)*sp)*u+.5;G.V[p+2]=(dz+(Math.random()-.5)*2*sp)*u;G.T[i]=2.6;G.R[i]=r*(.5+Math.random()*.9);
    const C=G.C,c=i*3,k=.36+Math.random()*.2;C[c]=k;C[c+1]=k*.05;C[c+2]=k*.045}
  G.m.count=G.n;G.m.instanceColor.needsUpdate=true}
function kGotaTira(i){const G=kG,j=--G.n;if(i===j)return;const P=G.P,V=G.V,C=G.C;for(let q=0;q<3;q++){P[i*3+q]=P[j*3+q];V[i*3+q]=V[j*3+q];C[i*3+q]=C[j*3+q]}G.T[i]=G.T[j];G.R[i]=G.R[j]}
// uma poça que cresce: até o raio r em T segundos (de jogo), depois de 'at' segundos
function kPoca(x,z,r,T,at){const G=kG;if(!G)return;if(G.pool.length>=48)G.pool.shift();G.pool.push({x:x,z:z,r:r,T:T||7,t:-(at||0),i:-1,a:Math.random()*6.283,e:.7+Math.random()*.4})}
// onde está, no mundo, o osso b do infectado z na morte k, d segundos depois de começar (o boneco de pose, sem desenho); dir, o
// sentido do osso (do pai para ele: o coto aponta para lá)
function kGoreOsso(S,z,k,d,b,out,dir){const G=kG;if(!G.rig)G.rig=cqRig();const R=G.rig,pu=FC.u;zdPoseZ(R,ZDEATH[k],d);if(pu)fBegin(pu);R.root.updateMatrixWorld(true);
  const B=R.bones[b];B.getWorldPosition(out);if(dir){B.parent.getWorldPosition(G.w);dir.subVectors(out,G.w);const l=dir.length()||1;dir.multiplyScalar(1/l)}
  const f=S.zf[z],c=Math.cos(f),s=Math.sin(f),x=out.x,zz=out.z,zin=S.zin[z]?kHin(S.zin[z]):undefined;out.x=S.zx[z]+x*c+zz*s;out.z=S.zz[z]-x*s+zz*c;out.y+=zin===undefined?kHgt(S.zx[z],S.zz[z]):zin;
  if(dir){const a=dir.x,e=dir.z;dir.x=a*c+e*s;dir.z=-a*s+e*c}return out}
function kGoreVe(x,y,z){return kInView(x,y,z)&&kFogVis(x,z)>.05}
// a tabela dos eventos de sangue e pó de cada finalização (classe K, golpe f da tabela CampSim.FIN), com o ponto do corpo no espaço
// de quem bate: [instante, 1 sangue / 0 pó, x, y, z, 1 se é o golpe no chão (o maior)]
function kGoreFinEv(K,f){const G=kG,key=K+'_'+f;let L=G.fe[key];if(L!==undefined)return L;L=[];
  try{const F=CampSim.FIN[K][f],u=kUnit(K,false).u,SC=kFinScene(u,F[0]),v=new THREE.Vector3();
    SC.ev.forEach(function(e){if((e[1]!=='sg'&&e[1]!=='po')||!CQP[e[2]])return;cqZombPt(SC,0,e[0],CQP[e[2]],v);L.push([e[0],e[1]==='sg'?1:0,v.x,v.y,v.z,e[1]==='sg'&&e[0]>F[2]+.3?1:0])})}catch(er){L=[]}
  G.fe[key]=L;return L}
// um golpe da finalização pegou: o soldado i, o evento e da tabela
function kGoreGolpe(S,i,e){const f=S.sf[i],c=Math.cos(f),s=Math.sin(f),gy=S.sin[i]?kHin(S.sin[i]):kHgt(S.sx[i],S.sz[i]),x=S.sx[i]+e[2]*c+e[4]*s,z=S.sz[i]-e[2]*s+e[4]*c,y=gy+e[3];
  let dx=x-S.sx[i],dz=z-S.sz[i];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const ve=kGoreVe(x,y,z);
  if(!e[1]){if(ve)kFx.puff(new THREE.Vector3(x,e[3],z),0xb8b0a0,5,.6,.6,.022,0);return}
  const big=e[5];
  if(ve){kGotas(x,y,z,dx*.75,big?.15:.35,dz*.75,big?24:12,big?3.0:2.5,big?.55:.42,big?.036:.03);if(big)kGotas(x,y,z,dx*.35,1,dz*.35,6,2.1,.3,.03);
    kFx.puff(new THREE.Vector3(x,e[3],z),0x7a1010,big?5:3,.5,.35,.045,0)}
  // no chão, logo à frente do golpe
  for(let q=0;q<(big?3:2);q++){const r=.15+Math.random()*.55;kGsp(x+dx*r+(Math.random()-.5)*.25,z+dz*r+(Math.random()-.5)*.25,.12+Math.random()*.16,.06+Math.random()*.06,Math.atan2(-dz,dx),1)}
  // a poça do golpe no chão fica debaixo do corpo, onde ele termina de cair (no 'crava e arranca' o chute o joga para trás)
  if(big){const zi=S.stg[i];let px=x,pz=z;if(zi>=0&&zi<S.nZ&&S.zs[zi]===CampSim.ST.Z_DYING){try{kGoreOsso(S,zi,S.zdk[zi],ZDEATH[S.zdk[zi]].T,1,kG.v,null);px=kG.v.x;pz=kG.v.z}catch(er){}}kPoca(px,pz,.55+Math.random()*.2,6,.4);if(ve){SND.play('corte',kVol(x,z)*.85,0,.07);SND.play('ossos'+(1+Math.floor(Math.random()*2)),kVol(x,z)*.7,0,.12)}}}
// a morte de um infectado (evento 2: [2, x, z, como, quem]); nas finalizações quem cuida do sangue é a cena
function kGoreMorte(S,e){const G=kG;if(!G)return false;const ST=CampSim.ST,by=e[4],x=e[1],z=e[2];
  const fin=by>=0&&by<S.nS&&S.ss[by]===ST.S_MELEE&&S.sfin[by]>0;
  // o infectado que acabou de morrer ali (a poça debaixo do corpo, quando ele estiver no chão)
  let zi=-1;for(let q=0;q<S.nZ;q++)if(S.zs[q]===ST.Z_DYING&&S.zt[q]<.2&&Math.abs(S.zx[q]-x)<.02&&Math.abs(S.zz[q]-z)<.02){zi=q;break}
  if(zi>=0){const dk=S.zdk[zi],D=ZDEATH[dk];if(D){try{kGoreOsso(S,zi,dk,D.T,1,G.v,null);kPoca(G.v.x,G.v.z,(D.cut?.62:.45)+Math.random()*.25,8,CampSim.ZDT[dk]*(S.zq[zi]?.55:.9)*.7)}catch(er){}}}
  if(fin)return true;
  let dx=0,dz=0;if(by>=0&&by<S.nS){dx=x-S.sx[by];dz=z-S.sz[by];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l}
  const gy=kHgt(x,z),ve=kGoreVe(x,gy+1,z),tiro=e[3]!==1;
  kSplat(x,z,.35+Math.random()*.3);for(let q=0;q<3;q++)kSplat(x+(Math.random()-.5)*1.4,z+(Math.random()-.5)*1.4,.07+Math.random()*.14);
  if(ve){kFx.puff(new THREE.Vector3(x,1.1,z),0x8a1414,3,1.0,.5,.045,0);
    if(dx||dz)kGotas(x+dx*.12,gy+1.15,z+dz*.12,dx*.9,tiro?.12:.3,dz*.9,tiro?10:12,tiro?3.4:2.6,.4,.03);else kGotas(x,gy+1.1,z,0,.6,0,9,2,.8,.03)}
  // o tiro sai pelas costas: um risco comprido no chão atrás dele
  if(dx||dz)for(let q=0;q<(tiro?3:2);q++){const r=.5+Math.random()*(tiro?1.6:.9);kGsp(x+dx*r,z+dz*r,.14+Math.random()*.22,.05+Math.random()*.05,Math.atan2(-dz,dx),1)}
  return true}
// um homem ferido (evento 5: [5, x, z, 0, i]) ou morto (3) ou caído (10)
function kGoreHomem(S,e){const k=e[0],x=e[1],z=e[2],gy=kHgt(x,z);if(k===5){if(kGoreVe(x,gy+1.2,z)){const a=Math.random()*6.283;kGotas(x,gy+1.2,z,Math.cos(a)*.6,.3,Math.sin(a)*.6,7,2.2,.6,.028)}
    kGsp(x+(Math.random()-.5)*.6,z+(Math.random()-.5)*.6,.1+Math.random()*.1,.07+Math.random()*.05,Math.random()*6.283,.9)}
  else if(k===3)kPoca(x+(Math.random()-.5)*.3,z+(Math.random()-.5)*.3,.6+Math.random()*.2,9,1.2);else if(k===10)kPoca(x+(Math.random()-.5)*.3,z+(Math.random()-.5)*.3,.34+Math.random()*.12,12,.8)}
// a cada quadro: as gotas no ar, as poças crescendo, os golpes das finalizações, os cotos, os arrastados e os que comem
function kGoreStep(sim,dt,S){const G=kG;if(!G||!S)return;const ST=CampSim.ST;
  if(sim>0){
    // as finalizações: cada evento da cena na hora certa (o tempo da cena é o S.st do soldado)
    if(G.fin.length<S.nS){const f=new Float32Array(S.nS+256).fill(-1);f.set(G.fin);G.fin=f}
    for(let i=0;i<S.nS;i++){if(S.ss[i]!==ST.S_MELEE||!S.sfin[i]||!CampSim.FIN){G.fin[i]=-1;continue}const t=S.st[i],p=G.fin[i];G.fin[i]=t;if(p<0&&t>.5)continue;
      const L=kGoreFinEv(S.sfc[i],S.sfin[i]-1);for(let q=0;q<L.length;q++){const e=L[q];if(p<e[0]&&t>=e[0])kGoreGolpe(S,i,e)}}
    // os cotos: o jato quando o pedaço sai, depois golfadas
    if(G.zd.length<S.nZ){const f=new Float32Array(S.nZ+512).fill(-1);f.set(G.zd);G.zd=f}
    for(let z=0;z<S.nZ;z++){const st=S.zs[z];
      if(st===ST.Z_EAT||st===ST.Z_EATW){if(Math.random()<sim*.7){const x=S.zx[z]+Math.sin(S.zf[z])*.45,zz=S.zz[z]+Math.cos(S.zf[z])*.45,gy=kHgt(x,zz);if(kGoreVe(x,gy+.4,zz)){kGotas(x,gy+.45,zz,0,.2,0,3,.9,.7,.025);if(Math.random()<.5)kGsp(x+(Math.random()-.5)*.4,zz+(Math.random()-.5)*.4,.12+Math.random()*.1,.08+Math.random()*.06,Math.random()*6.283,.6)}}continue}
      if(st!==ST.Z_DYING){continue}const dk=S.zdk[z],D=ZDEATH[dk],C=D&&D.cut;if(!C)continue;const d=S.zt[z]/(S.zq[z]?.55:.9);let p=G.zd[z];if(d<p)p=-1;G.zd[z]=d;
      const fim=Math.max(C.t+1.5,(D.fim||0)+.2);if(d<C.t||p>=fim)continue;const pri=p<C.t,bate=pri||Math.floor(d/.13)!==Math.floor(p/.13);if(!bate)continue;
      const x0=S.zx[z],z0=S.zz[z];if(!kGoreVe(x0,kHgt(x0,z0)+.8,z0))continue;
      try{kGoreOsso(S,z,dk,d,C.bone,G.v,G.d)}catch(er){continue}const P=G.v,Dd=G.d,pu=.65+.35*Math.abs(Math.sin(d*7.5));
      if(pri){kGotas(P.x,P.y,P.z,Dd.x,Dd.y+.25,Dd.z,18,3.1,.32,.034);kGsp(P.x,P.z,.2+Math.random()*.1,.14,Math.atan2(-Dd.z,Dd.x),1)}
      else{kGotas(P.x,P.y,P.z,Dd.x,Dd.y+.15,Dd.z,3,2.1*pu,.25,.026);if(Math.random()<.45)kGsp(P.x+Dd.x*.3,P.z+Dd.z*.3,.08+Math.random()*.08,.05+Math.random()*.04,Math.random()*6.283,.85)}}
    // quem é arrastado deixa um rastro
    for(let i=0;i<S.nS;i++){if(S.ss[i]!==ST.S_DRAG)continue;const w=S.srs[i];if(w<0||w>=S.nS)continue;const x=S.sx[w],z=S.sz[w];let q=G.dg.get(w);if(!q){G.dg.set(w,[x,z]);continue}
      const dx=x-q[0],dz=z-q[1],l=Math.hypot(dx,dz);if(l<.42)continue;kGsp(x-dx*.5,z-dz*.5,l*.55,.07+Math.random()*.05,Math.atan2(-dz,dx),.7);q[0]=x;q[1]=z}
    if(G.dg.size>24)G.dg.clear()}
  // as gotas no ar
  if(G.n){const A=G.A,P=G.P,V=G.V,T=G.T,R=G.R,h=sim>0?Math.min(sim,.05):0;
    if(h>0)for(let i=G.n-1;i>=0;i--){const p=i*3;T[i]-=h;V[p+1]-=9.8*h;P[p]+=V[p]*h;P[p+1]+=V[p+1]*h;P[p+2]+=V[p+2]*h;const gy=kHgt(P[p],P[p+2]);
      if(P[p+1]<=gy+.015){const sp=Math.hypot(V[p],V[p+2]),r=R[i];kGsp(P[p],P[p+2],r*(1.3+Math.min(3.2,sp*.9)),r*1.25,Math.atan2(-V[p+2],V[p]),.95);kGotaTira(i);continue}
      if(T[i]<=0)kGotaTira(i)}
    for(let i=0;i<G.n;i++){const o=i*16,p=i*3,r=R[i];A[o]=r;A[o+1]=0;A[o+2]=0;A[o+3]=0;A[o+4]=0;A[o+5]=r*1.25;A[o+6]=0;A[o+7]=0;A[o+8]=0;A[o+9]=0;A[o+10]=r;A[o+11]=0;A[o+12]=P[p];A[o+13]=P[p+1];A[o+14]=P[p+2];A[o+15]=1}
    G.m.count=G.n;G.m.instanceMatrix.needsUpdate=true;G.m.instanceColor.needsUpdate=true}else if(G.m.count){G.m.count=0}
  // as poças crescendo
  if(sim>0&&G.pool.length){const A=G.SA;for(let k=G.pool.length-1;k>=0;k--){const q=G.pool[k];q.t+=sim;if(q.t<0)continue;
      if(q.i<0){q.i=kGsp(q.x,q.z,.05,.05,q.a,.15);if(q.i<0){G.pool.splice(k,1);continue}}
      const u=Math.min(1,q.t/q.T),s=q.r*(1-Math.pow(1-u,2.2))+.05,o=q.i*16,c=Math.cos(q.a),sn=Math.sin(q.a);A[o]=c*s*q.e;A[o+2]=-sn*s*q.e;A[o+8]=sn*s;A[o+10]=c*s;kOnGnd(A,o,q.x,q.z,.034+(q.i%17)*.0004);
      G.sm.instanceMatrix.needsUpdate=true;if(u>=1)G.pool.splice(k,1)}}
  if(G.cor){G.cor=false;G.sm.instanceColor.needsUpdate=true}}
