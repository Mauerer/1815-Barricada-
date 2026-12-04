// ================= CAMPANHA: a simulação (sem three.js; roda igual no navegador e no Node) =================
// Uma companhia (o capitão, o porta-bandeira, o tamborista, o cirurgião, os pioneiros e as seções, cada uma com o seu sargento)
// atravessa um mapa grande cheio de infectados. Tudo em arrays numéricos, sem objetos por unidade, para aguentar milhares de
// infectados no celular.
//   - o jogador manda na companhia, numa seção ou num homem só: toca no chão e eles vão;
//   - cada soldado faz sozinho o que sabe: aponta, atira (o tiro que acerta mata), recarrega se der tempo antes de o infectado
//     chegar (senão fica em guarda), defende-se e golpeia de perto;
//   - quem apanha golpes demais cai e fica agonizando: um companheiro arrasta-o para o cirurgião, que o põe de pé; se os
//     infectados o alcançam antes, devoram-no (até quatro no mesmo ferido);
//   - o tamborista dá o ritmo (marcha, recarga e golpes um pouco mais rápidos para quem o ouve); o pioneiro mata de um golpe,
//     aguenta o dobro e constrói barricadas e trincheiras;
//   - os infectados têm passos diferentes (lentos, comuns, rápidos), abrem-se em leque em vez de fazer fila e, quando são
//     muitos, atacam com os golpes rápidos; os tiros atraem os que ouvem;
//   - quem morre vira corpo e fica no chão para sempre.
(function(root){
'use strict';
const PI=Math.PI,TAU=2*PI,MAXS=128,MAXZ=6000,MAXC=9000,CELL=3,OC=10;
// estados do soldado: até S_BUILD está de pé; S_DOWN é o ferido no chão
const S_FORM=0,S_AIM=1,S_FIRE=2,S_LOAD=3,S_MELEE=4,S_GRAB=5,S_GUARD=6,S_DRAG=7,S_HEAL=8,S_RISE=9,S_BUILD=10,S_DOWN=11,S_DYING=12,S_DEAD=13;
const Z_IDLE=0,Z_WALK=1,Z_CHASE=2,Z_ATK=3,Z_HIT=4,Z_EAT=5,Z_EATW=6,Z_DYING=7,Z_DEAD=8;
// classes: 0 fuzileiro, 1 capitão, 2 sargento, 3 pioneiro, 4 tamborista, 5 cirurgião, 6 porta-bandeira
const K_FUZ=0,K_CAP=1,K_SGT=2,K_PIO=3,K_TAM=4,K_CIR=5,K_BAN=6;
// por classe: vida, acerto do golpe (mata), alcance, duração do golpe, defesa em guarda, arma de fogo (1 mosquete, 2 pistola)
const CLS=[{hp:3,kill:.32,reach:1.9,sw:1.0,blk:.5,gun:1},{hp:6,kill:.55,reach:1.9,sw:.9,blk:.65,gun:2},{hp:3,kill:.5,reach:2.5,sw:1.0,blk:.6,gun:2},
  {hp:6,kill:1,reach:1.9,sw:1.3,blk:.45,gun:0},{hp:3,kill:.35,reach:1.8,sw:1.0,blk:.45,gun:0},{hp:3,kill:.3,reach:1.8,sw:1.0,blk:.4,gun:0},{hp:3,kill:.25,reach:1.8,sw:1.1,blk:.4,gun:0}];
const FILE=.75,RANK=1.0,SECW=5*FILE+.45,RELOAD=8,BUILD_T=9,HEAL_T=7,BLEED=80;
function CampSim(o){o=o||{};let seed=(o.seed||7)>>>0;const rnd=function(){seed^=seed<<13;seed>>>=0;seed^=seed>>17;seed^=seed<<5;seed>>>=0;return seed/4294967296};
  const HALF=o.half||150,GN=Math.ceil(2*(HALF+12)/CELL),G0=-(HALF+12),head=new Int32Array(GN*GN),next=new Int32Array(MAXZ),obst=(o.obst||[]).slice();
  const F32=function(n){return new Float32Array(n)},I32=function(n,v){const a=new Int32Array(n);if(v)a.fill(v);return a},U8=function(n,v){const a=new Uint8Array(n);if(v)a.fill(v);return a};
  const S={time:0,HALF,rnd,obst,
    // soldados
    nS:0,sx:F32(MAXS),sz:F32(MAXS),sf:F32(MAXS),ss:U8(MAXS,S_DEAD),st:F32(MAXS),sec:new Int8Array(MAXS),kind:U8(MAXS),shp:new Int8Array(MAXS),
    slx:F32(MAXS),slz:F32(MAXS),slf:F32(MAXS),stg:I32(MAXS,-1),sph:F32(MAXS),smv:U8(MAXS),sld:U8(MAXS),sth:F32(MAXS),slt:F32(MAXS),sgz:I32(MAXS,-1),
    sown:U8(MAXS),srs:I32(MAXS,-1),sby:I32(MAXS,-1),snat:U8(MAXS),snea:U8(MAXS),sdx:F32(MAXS),sdz:F32(MAXS),sdt:F32(MAXS),shu:F32(MAXS),sbx:F32(MAXS),sbz:F32(MAXS),sbf:F32(MAXS),sbk:new Int8Array(MAXS),sdrum:U8(MAXS),ssafe:U8(MAXS),seat:F32(MAXS),
    // infectados
    nZ:0,zx:F32(MAXZ),zz:F32(MAXZ),zf:F32(MAXZ),zs:U8(MAXZ,Z_DEAD),zt:F32(MAXZ),ztype:U8(MAXZ),ztg:new Int16Array(MAXZ).fill(-1),
    zsp:F32(MAXZ),zph:F32(MAXZ),zix:F32(MAXZ),ziz:F32(MAXZ),zit:F32(MAXZ),zth:F32(MAXZ),zc:I32(MAXZ,-1),zq:U8(MAXZ),zdx:F32(MAXZ),zdz:F32(MAXZ),zdt:F32(MAXZ),zfree:[],
    // corpos (ficam para sempre): conjunto de figuras, pose (12 ou 16), quem era (0 infectado, 1 soldado, 2 de antes), carne que resta
    nC:0,cx:F32(MAXC),cz:F32(MAXC),cf:F32(MAXC),cset:U8(MAXC),cpose:U8(MAXC),ckind:U8(MAXC),cmeat:F32(MAXC),
    // a companhia
    nSec:0,form:'linha',fire:true,run:false,sel:-1,man:-1,gx:0,gz:0,gf:PI,secx:F32(16),secz:F32(16),secf:F32(16),secOwn:U8(16),
    kills:0,lost:0,shots:0,events:[],cap:-1,alive:0,down:0,zAlive:0,won:false,over:false,goal:o.goal||null,works:[],slow:[]};
  const fwd=function(f){return [Math.sin(f),Math.cos(f)]},wrap=function(a){a%=TAU;return a>PI?a-TAU:a<-PI?a+TAU:a};
  // ---------- obstáculos: retângulos girados {x,z,hx,hz,ry} e círculos {x,z,r}, numa grade de 10 m para não testar todos
  const ON=Math.ceil(2*(HALF+60)/OC),O0=-(HALF+60),ogrid=[];for(let i=0;i<ON*ON;i++)ogrid.push(null);
  function oAdd(k){const b=obst[k];if(b.r===undefined){b.c=Math.cos(b.ry||0);b.s=Math.sin(b.ry||0);b.R=Math.hypot(b.hx,b.hz)+1.2}else b.R=b.r+1.2;
    const a0=Math.max(0,Math.floor((b.x-b.R-O0)/OC)),a1=Math.min(ON-1,Math.floor((b.x+b.R-O0)/OC)),b0=Math.max(0,Math.floor((b.z-b.R-O0)/OC)),b1=Math.min(ON-1,Math.floor((b.z+b.R-O0)/OC));
    for(let j=b0;j<=b1;j++)for(let i=a0;i<=a1;i++){const c=j*ON+i;(ogrid[c]||(ogrid[c]=[])).push(k)}}
  for(let k=0;k<obst.length;k++)oAdd(k);
  // empurra o ponto i para fora do que estiver a ocupar; devolve o retângulo que o barrou (ou -1)
  function pushOut(X,Z,i,rad){const gx=Math.floor((X[i]-O0)/OC),gz=Math.floor((Z[i]-O0)/OC);if(gx<0||gz<0||gx>=ON||gz>=ON)return -1;const L=ogrid[gz*ON+gx];if(!L)return -1;let hitB=-1;
    for(let q=0;q<L.length;q++){const b=obst[L[q]],dx=X[i]-b.x,dz=Z[i]-b.z;
      if(b.r!==undefined){const rr=b.r+rad,d2=dx*dx+dz*dz;if(d2<rr*rr&&d2>1e-6){const d=Math.sqrt(d2);X[i]=b.x+dx/d*rr-dz/d*.02;Z[i]=b.z+dz/d*rr+dx/d*.02}continue}
      if(Math.abs(dx)>b.R||Math.abs(dz)>b.R)continue;const lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c,ox=b.hx+rad-Math.abs(lx),oz=b.hz+rad-Math.abs(lz);if(ox<=0||oz<=0)continue;
      let nx=lx,nz=lz;if(ox<oz)nx=(lx<0?-1:1)*(b.hx+rad);else nz=(lz<0?-1:1)*(b.hz+rad);X[i]=b.x+nx*b.c+nz*b.s;Z[i]=b.z-nx*b.s+nz*b.c;hitB=L[q]}return hitB}
  // desvio: barrado pelo retângulo k a caminho de (tx, tz), escolhe a quina (um pouco afastada) por onde a volta é mais curta
  function detour(k,x,z,tx,tz,rad,out){const b=obst[k],e=rad+.5,dx=x-b.x,dz=z-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c,onX=b.hx+rad-Math.abs(lx)<b.hz+rad-Math.abs(lz);let best=1e9;
    for(let q=0;q<2;q++){const cx=onX?(lx<0?-1:1)*(b.hx+e):(q?1:-1)*(b.hx+e),cz=onX?(q?1:-1)*(b.hz+e):(lz<0?-1:1)*(b.hz+e),wx=b.x+cx*b.c+cz*b.s,wz=b.z-cx*b.s+cz*b.c,c=Math.hypot(wx-x,wz-z)+Math.hypot(tx-wx,tz-wz);if(c<best){best=c;out[0]=wx;out[1]=wz}}}
  const DT=[0,0];
  // ---------- criar
  S.addSoldier=function(x,z,sec,kind){const i=S.nS++;kind=kind||0;S.sx[i]=S.slx[i]=x;S.sz[i]=S.slz[i]=z;S.sf[i]=S.slf[i]=PI;S.ss[i]=S_FORM;S.sec[i]=sec;S.kind[i]=kind;S.shp[i]=CLS[kind].hp;S.sld[i]=CLS[kind].gun?1:0;S.sth[i]=rnd();S.stg[i]=-1;S.sgz[i]=-1;S.srs[i]=-1;S.sby[i]=-1;S.sbk[i]=-1;
    if(kind===K_CAP)S.cap=i;if(sec>=S.nSec)S.nSec=sec+1;return i};
  // passo do infectado: lento, comum ou rápido (fast = quanto dos rápidos há no bando, de 0 a 1)
  S.addZombie=function(x,z,type,state,fast){const i=S.zfree.length?S.zfree.pop():(S.nZ<MAXZ?S.nZ++:-1);if(i<0)return -1;S.zx[i]=x;S.zz[i]=z;S.zf[i]=rnd()*TAU;S.zs[i]=state||Z_IDLE;S.zt[i]=rnd()*4;S.ztype[i]=type|0;S.ztg[i]=-1;
    const r=rnd(),pf=fast?.55:.14;S.zsp[i]=r<pf?2.2+rnd()*.8:r<pf+.3?.55+rnd()*.25:.95+rnd()*.5;S.zph[i]=rnd()*TAU;S.zit[i]=0;S.zth[i]=rnd()*1.5;S.zc[i]=-1;S.zq[i]=0;S.zdt[i]=0;return i};
  S.addCorpse=function(x,z,f,set,kind,meat,pose){if(S.nC>=MAXC)return -1;const i=S.nC++;S.cx[i]=x;S.cz[i]=z;S.cf[i]=f;S.cset[i]=set;S.ckind[i]=kind;S.cmeat[i]=meat||0;S.cpose[i]=pose||12;return i};
  const up=function(i){return S.ss[i]<S_DOWN};
  // ---------- formação: as vagas de quem está de pé e não tem ordem própria. O sargento fica atrás da sua seção
  function secSlots(s,x,z,f,col){const F=fwd(f),Rx=F[1],Rz=-F[0];let m=0,sg=-1;for(let i=0;i<S.nS;i++){if(S.sec[i]!==s||!up(i)||S.sown[i])continue;if(S.kind[i]===K_SGT){sg=i;continue}const w=col?3:5,file=m%w,rank=Math.floor(m/w);
      S.slx[i]=x+Rx*(file-(w-1)/2)*FILE-F[0]*rank*RANK;S.slz[i]=z+Rz*(file-(w-1)/2)*FILE-F[1]*rank*RANK;S.slf[i]=f;m++}
    if(sg>=0){const rank=Math.ceil(m/(col?3:5))+.3;S.slx[sg]=x-F[0]*rank*RANK;S.slz[sg]=z-F[1]*rank*RANK;S.slf[sg]=f}S.secx[s]=x;S.secz[s]=z;S.secf[s]=f}
  S.reslot=function(){const n=S.nSec,f=S.gf,F=fwd(f),Rx=F[1],Rz=-F[0],x=S.gx,z=S.gz;const own=[];for(let s=0;s<n;s++)if(S.secOwn[s])secSlots(s,S.secx[s],S.secz[s],S.secf[s],S.form==='coluna');else own.push(s);
    const m=own.length;let back=3.4;own.forEach(function(s,i){if(S.form==='linha'){const o=(i-(m-1)/2)*SECW;secSlots(s,x+Rx*o,z+Rz*o,f,false)}
      else if(S.form==='coluna'){secSlots(s,x-F[0]*i*5.6,z-F[1]*i*5.6,f,true);back=m*5.6+.5}
      else{const per=Math.ceil(m/4),k=i%4,q=Math.floor(i/4),a=per*SECW/2+1.6,ff=f+k*PI/2,O=fwd(ff),o=(q-(per-1)/2)*SECW;secSlots(s,x+O[0]*a+O[1]*o,z+O[1]*a-O[0]*o,ff,false);back=0}});
    // o estado-maior: o capitão logo atrás do meio da linha, com a bandeira e o tambor; os pioneiros nas pontas e o cirurgião
    // mais atrás (na coluna, o capitão vai ao lado da cabeça e os outros na cauda; no quadrado, todos dentro)
    const fm=S.form,P=fm==='quadrado'?[[0,.9],[-.9,-.3],[.9,-.3],[0,-1.7],[-2.2,0],[2.2,0]]:fm==='coluna'?[[2.1,-.6],[-.9,-back],[.9,-back],[0,-back-2.6],[-1.2,-back-1.3],[1.2,-back-1.3]]:[[0,-3.5],[-1,-4.6],[1,-4.6],[0,-8.5],[-4.5,-3.8],[4.5,-3.8]],KO=[K_CAP,K_BAN,K_TAM,K_CIR,K_PIO,K_PIO];let pk=0;
    for(let i=0;i<S.nS;i++){if(S.sec[i]>=0||!up(i)||S.sown[i])continue;let q=KO.indexOf(S.kind[i]);if(S.kind[i]===K_PIO){q=4+(pk++%2)}if(q<0)q=3;S.slx[i]=x+Rx*P[q][0]+F[0]*P[q][1];S.slz[i]=z+Rz*P[q][0]+F[1]*P[q][1];S.slf[i]=f}};
  // ordem de marcha: a companhia, a seção ou o homem escolhido vai para (x, z); a frente fica virada para onde vai (ou para f)
  S.order=function(x,z,f){x=Math.max(-HALF,Math.min(HALF,x));z=Math.max(-HALF,Math.min(HALF,z));
    if(S.man>=0&&up(S.man)){const i=S.man;if(f===undefined){const dx=x-S.sx[i],dz=z-S.sz[i];f=dx*dx+dz*dz>.5?Math.atan2(dx,dz):S.sf[i]}S.sown[i]=1;S.slx[i]=x;S.slz[i]=z;S.slf[i]=f;S.sbk[i]=-1;if(S.ss[i]===S_BUILD)S.ss[i]=S_FORM}
    else if(S.sel<0){if(f===undefined){const dx=x-S.gx,dz=z-S.gz;f=dx*dx+dz*dz>9?Math.atan2(dx,dz):S.gf}S.gx=x;S.gz=z;S.gf=f}
    else{const s=S.sel;if(f===undefined){const dx=x-S.secx[s],dz=z-S.secz[s];f=dx*dx+dz*dz>4?Math.atan2(dx,dz):S.secf[s]}S.secOwn[s]=1;S.secx[s]=x;S.secz[s]=z;S.secf[s]=f}S.reslot();S.events.push([4,x,z,f])};
  S.turn=function(d){if(S.man>=0){S.slf[S.man]=wrap(S.slf[S.man]+d);return}if(S.sel<0)S.gf=wrap(S.gf+d);else{S.secOwn[S.sel]=1;S.secf[S.sel]=wrap(S.secf[S.sel]+d)}S.reslot()};
  S.rejoin=function(){for(let s=0;s<16;s++)S.secOwn[s]=0;for(let i=0;i<S.nS;i++){S.sown[i]=0;S.sbk[i]=-1}S.man=-1;S.reslot()};
  S.setForm=function(n){S.form=n;S.reslot()};
  S.release=function(i){if(i>=0){S.sown[i]=0;S.sbk[i]=-1;if(S.ss[i]===S_BUILD)S.ss[i]=S_FORM}S.reslot()};
  // o homem de pé mais perto de (x, z), até r metros (para escolher com o dedo)
  S.pick=function(x,z,r){let b=-1,bd=r*r;for(let i=0;i<S.nS;i++){if(!up(i))continue;const dx=S.sx[i]-x,dz=S.sz[i]-z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=i}}return b};
  // obra do pioneiro i em (x, z), de frente para f: tipo 0 barricada, 1 trincheira. Ele vai até lá e trabalha BUILD_T segundos
  S.build=function(i,x,z,f,tipo){if(i<0||!up(i)||S.kind[i]!==K_PIO)return false;const F=fwd(f);S.sown[i]=1;S.slx[i]=x-F[0]*.9;S.slz[i]=z-F[1]*.9;S.slf[i]=f;S.sbx[i]=x;S.sbz[i]=z;S.sbf[i]=f;S.sbk[i]=tipo|0;S.slt[i]=0;if(S.ss[i]===S_BUILD)S.ss[i]=S_FORM;S.reslot();return true};
  function finishWork(i){const x=S.sbx[i],z=S.sbz[i],f=S.sbf[i],t=S.sbk[i];S.sbk[i]=-1;S.works.push([x,z,f,t]);
    if(t===0){obst.push({x:x,z:z,hx:1.55,hz:.5,ry:f});oAdd(obst.length-1)}else{const F=fwd(f);S.slow.push({x:x+F[0]*.5,z:z+F[1]*.5,c:Math.cos(f),s:Math.sin(f),hx:1.6,hz:.7})}S.events.push([7,x,z,f,t])}
  // ---------- grade dos infectados (refeita a cada passo)
  function gridBuild(){head.fill(-1);for(let i=0;i<S.nZ;i++){if(S.zs[i]>=Z_DYING)continue;const gx=((S.zx[i]-G0)/CELL)|0,gz=((S.zz[i]-G0)/CELL)|0;if(gx<0||gz<0||gx>=GN||gz>=GN)continue;const c=gz*GN+gx;next[i]=head[c];head[c]=i}}
  // o infectado mais perto de (x, z) dentro de 'range', no cone 'cone' em volta da direção f (cone >= PI: qualquer lado)
  function nearestZ(x,z,range,f,cone){const r=Math.ceil(range/CELL),gx=((x-G0)/CELL)|0,gz=((z-G0)/CELL)|0;let best=-1,bd=range*range;
    for(let a=Math.max(0,gz-r);a<=Math.min(GN-1,gz+r);a++)for(let b=Math.max(0,gx-r);b<=Math.min(GN-1,gx+r);b++)for(let i=head[a*GN+b];i>=0;i=next[i]){if(S.zs[i]>=Z_DYING)continue;
        const dx=S.zx[i]-x,dz=S.zz[i]-z,d2=dx*dx+dz*dz;if(d2>=bd)continue;if(cone<PI&&Math.abs(wrap(Math.atan2(dx,dz)-f))>cone)continue;bd=d2;best=i}return best}
  S.nearestZ=nearestZ;
  // quanto tempo falta para o primeiro infectado que vem atrás de alguém chegar a (x, z): olha até 18 m
  function arrival(x,z){const r=6,gx=((x-G0)/CELL)|0,gz=((z-G0)/CELL)|0;let best=99,bi=-1;
    for(let a=Math.max(0,gz-r);a<=Math.min(GN-1,gz+r);a++)for(let b=Math.max(0,gx-r);b<=Math.min(GN-1,gx+r);b++)for(let i=head[a*GN+b];i>=0;i=next[i]){const st=S.zs[i];if(st!==Z_CHASE&&st!==Z_ATK)continue;
        const dx=S.zx[i]-x,dz=S.zz[i]-z,d=Math.sqrt(dx*dx+dz*dz),t=Math.max(0,d-1.4)/(S.zsp[i]*1.25);if(t<best){best=t;bi=i}}ARR[0]=best;ARR[1]=bi;return best}
  const ARR=[99,-1];
  function crowd(i){const gx=((S.zx[i]-G0)/CELL)|0,gz=((S.zz[i]-G0)/CELL)|0;let n=0;if(gx<0||gz<0||gx>=GN||gz>=GN)return 0;for(let j=head[gz*GN+gx];j>=0&&n<6;j=next[j])n++;return n}
  function killZ(i,how){if(S.zs[i]>=Z_DYING)return;const g=S.ztg[i],st=S.zs[i];if(st===Z_ATK&&g>=0){if(S.snat[g])S.snat[g]--;if(S.sgz[g]===i){S.sgz[g]=-1;if(S.ss[g]===S_GRAB){S.ss[g]=S_GUARD;S.st[g]=0}}}
    if(st===Z_EATW&&g>=0&&S.snea[g])S.snea[g]--;S.zq[i]=crowd(i)>=3?1:0;S.zs[i]=Z_DYING;S.zt[i]=0;S.kills++;S.events.push([2,S.zx[i],S.zz[i],how|0])}
  function noise(x,z,r){const r2=r*r;for(let i=0;i<S.nZ;i++){const s=S.zs[i];if(s!==Z_IDLE&&s!==Z_WALK&&s!==Z_EAT)continue;const dx=S.zx[i]-x,dz=S.zz[i]-z,d2=dx*dx+dz*dz;if(d2>r2)continue;if(s===Z_EAT&&d2>900)continue;
      S.zix[i]=x+(rnd()-.5)*8;S.ziz[i]=z+(rnd()-.5)*8;S.zit[i]=12+rnd()*8;S.zs[i]=Z_WALK;S.zc[i]=-1}}
  S.noise=noise;
  // o soldado i leva um golpe: defende-se se estiver em guarda; sem vida, cai e fica agonizando
  function hurt(i,zi){const C=CLS[S.kind[i]],st=S.ss[i],ready=st===S_GUARD||st===S_MELEE||(st===S_FORM&&!S.smv[i]);if(rnd()<(ready?C.blk:.12)){S.events.push([8,S.sx[i],S.sz[i],0]);return false}
    S.shp[i]--;S.shu[i]=.35;S.events.push([5,S.sx[i],S.sz[i],0]);if(S.shp[i]<=0){fall(i);return true}
    if(st===S_LOAD||st===S_AIM||st===S_FORM||st===S_HEAL||st===S_BUILD||st===S_DRAG){if(st===S_LOAD||st===S_BUILD)S.slt[i]=S.st[i];if(st===S_HEAL){const w=S.srs[i];S.srs[i]=-1;if(w>=0&&S.sby[w]===i)S.sby[w]=-1}if(st===S_DRAG){dropCarry(i);S.sth[i]=0}S.ss[i]=S_GUARD;S.st[i]=0;if(zi>=0)S.stg[i]=zi}return true}
  function dropCarry(i){const w=S.srs[i];if(w>=0){S.srs[i]=-1;if(S.sby[w]===i)S.sby[w]=-1}}
  function fall(i){dropCarry(i);const zi=S.sgz[i];S.sgz[i]=-1;S.ss[i]=S_DOWN;S.st[i]=0;S.seat[i]=0;S.smv[i]=0;S.sown[i]=0;S.sbk[i]=-1;S.ssafe[i]=0;S.sby[i]=-1;S.down++;S.events.push([10,S.sx[i],S.sz[i],0]);if(i===S.man)S.man=-1;S._re=1}
  function die(i){if(S.sby[i]>=0){const r=S.sby[i];S.srs[r]=-1;if(S.ss[r]===S_DRAG||S.ss[r]===S_HEAL){S.ss[r]=S_FORM;S.st[r]=0}}S.sby[i]=-1;if(S.ss[i]===S_DOWN)S.down--;S.ss[i]=S_DYING;S.st[i]=0}
  // ---------- um passo
  S.step=function(dt){if(S.over)return;S.time+=dt;gridBuild();let cx=0,cz=0,al=0;S._rt=(S._rt||0)-dt;if(S._rt<=0||S._re){S._rt=4;if(S._re||S.lost!==S._l){S._l=S.lost;S._re=0;S.reslot()}}
    // o tambor: quem está a menos de 32 m de um tamborista de pé ouve o ritmo
    let dx0=1e9,dz0=1e9,cir=-1;for(let i=0;i<S.nS;i++){if(!up(i))continue;if(S.kind[i]===K_TAM){dx0=S.sx[i];dz0=S.sz[i]}else if(S.kind[i]===K_CIR)cir=i}
    const GF=fwd(S.gf);S.snat.fill(0);S.snea.fill(0);for(let i=0;i<S.nZ;i++){const zs=S.zs[i],j=S.ztg[i];if(j<0)continue;if(zs===Z_ATK)S.snat[j]++;else if(zs===Z_EATW)S.snea[j]++}
    // ----- soldados
    for(let i=0;i<S.nS;i++){const st=S.ss[i];if(st===S_DEAD)continue;const K=S.kind[i],C=CLS[K];
      if(st===S_DYING){S.st[i]+=dt;if(S.st[i]>1.6){S.ss[i]=S_DEAD;S.addCorpse(S.sx[i],S.sz[i],S.sf[i],K,1,60);S.lost++;S.events.push([3,S.sx[i],S.sz[i],0])}continue}
      if(st===S_DOWN){// agonizando: sangra; se o estão devorando, morre depressa; arrastado, segue quem o leva
        S.st[i]+=dt;S.seat[i]+=dt*S.snea[i];const r=S.sby[i];if(r>=0&&S.ss[r]===S_DRAG&&S.srs[r]===i&&S.sth[r]>50){const F=fwd(S.sf[r]);S.sx[i]=S.sx[r]-F[0]*.85;S.sz[i]=S.sz[r]-F[1]*.85;S.sf[i]=S.sf[r]}
        if(S.st[i]>BLEED||S.seat[i]>10)die(i);continue}
      al++;cx+=S.sx[i];cz+=S.sz[i];if(S.shu[i]>0)S.shu[i]-=dt;
      const ddx=S.sx[i]-dx0,ddz=S.sz[i]-dz0,drum=ddx*ddx+ddz*ddz<1024;S.sdrum[i]=drum?1:0;const bm=drum?1.12:1;
      if(st===S_RISE){S.st[i]+=dt;S.smv[i]=0;if(S.st[i]>1.8){S.ss[i]=S_FORM;S.st[i]=0;S._re=1}continue}
      if(st===S_GRAB){S.st[i]+=dt;S.smv[i]=0;const zi=S.sgz[i];if(zi<0||S.zs[zi]!==Z_ATK){S.ss[i]=S_GUARD;S.st[i]=0;S.sgz[i]=-1;continue}
        // um só agarrado a ele: solta-se; dois ou mais em cima: não consegue, e vai levando
        if(S.snat[i]<=1){if(S.st[i]>1.1+S.sth[i]%1){if(rnd()<C.kill+.2)killZ(zi,1);else{S.zs[zi]=Z_HIT;S.zt[zi]=0;if(S.snat[i])S.snat[i]--;S.sgz[i]=-1}S.ss[i]=S_GUARD;S.st[i]=0}}
        else if(S.st[i]>1.2){S.st[i]=0;S.shp[i]--;S.shu[i]=.35;S.events.push([5,S.sx[i],S.sz[i],0]);if(S.shp[i]<=0)fall(i)}continue}
      if(st===S_HEAL){S.st[i]+=dt;S.smv[i]=0;const w=S.srs[i];if(w<0||S.ss[w]!==S_DOWN){S.ss[i]=S_FORM;S.st[i]=0;S.srs[i]=-1;continue}
        if(S.st[i]>HEAL_T){S.down--;S.ss[w]=S_RISE;S.st[w]=0;S.shp[w]=2;S.sby[w]=-1;S.srs[i]=-1;S.ss[i]=S_FORM;S.st[i]=0;S.events.push([11,S.sx[w],S.sz[w],0])}continue}
      // para onde vai: a vaga; quem arrasta um ferido vai buscá-lo e depois leva-o ao cirurgião (ou para trás da companhia)
      let tx=S.slx[i],tz=S.slz[i],sp=(S.run?2.7:S.form==='coluna'?1.55:1.25)*bm,carry=false;
      if(st===S_DRAG){const w=S.srs[i];if(w<0||S.ss[w]!==S_DOWN){S.ss[i]=S_FORM;S.st[i]=0;S.srs[i]=-1;S.sth[i]=0;continue}
        if(S.sth[i]<50){if(S.snea[w]){S.ss[i]=S_FORM;S.st[i]=0;S.srs[i]=-1;S.sby[w]=-1;S.sth[i]=0;continue}tx=S.sx[w];tz=S.sz[w];sp=2.6*bm;const ex=tx-S.sx[i],ez=tz-S.sz[i];if(ex*ex+ez*ez<.9){S.sth[i]=99}}
        else{carry=true;sp=.95*bm;if(cir>=0&&cir!==i){tx=S.sx[cir];tz=S.sz[cir]}else{tx=S.gx-GF[0]*7;tz=S.gz-GF[1]*7}const ex=tx-S.sx[i],ez=tz-S.sz[i];
          if(ex*ex+ez*ez<4){S.ssafe[w]=1;S.sby[w]=-1;S.srs[i]=-1;S.ss[i]=S_FORM;S.st[i]=0;S.sth[i]=0;continue}}}
      // o cirurgião procura o ferido mais perto (primeiro os já postos a salvo) e trata dele
      else if(K===K_CIR&&st===S_FORM&&S.down>0){let b=-1,bd=1e9;for(let j=0;j<S.nS;j++){if(S.ss[j]!==S_DOWN||S.snea[j])continue;const ex=S.sx[j]-S.sx[i],ez=S.sz[j]-S.sz[i],d2=(ex*ex+ez*ez)*(S.ssafe[j]?.25:1);if(d2<bd){bd=d2;b=j}}
        if(b>=0&&bd<900){tx=S.sx[b];tz=S.sz[b];sp=2.4*bm;const ex=tx-S.sx[i],ez=tz-S.sz[i];if(ex*ex+ez*ez<1.1&&(S.sby[b]<0||S.ss[S.sby[b]]!==S_DRAG)){S.ss[i]=S_HEAL;S.st[i]=0;S.srs[i]=b;S.sby[b]=i;S.sf[i]=Math.atan2(ex,ez);continue}}}
      // andar (com desvio em volta das casas e muros)
      const fx=tx,fz=tz;if(S.sdt[i]>0){S.sdt[i]-=dt;const ex=S.sdx[i]-S.sx[i],ez=S.sdz[i]-S.sz[i];if(ex*ex+ez*ez<.12)S.sdt[i]=0;else{tx=S.sdx[i];tz=S.sdz[i]}}
      const dx=tx-S.sx[i],dz=tz-S.sz[i],d=Math.sqrt(dx*dx+dz*dz),busy=st===S_MELEE||st===S_FIRE||st===S_BUILD;let mv=0;
      if(d>.12&&!busy){const v=sp*(d>3&&!carry?1.25:1),stp=Math.min(d,v*dt),ox=S.sx[i],oz=S.sz[i];S.sx[i]+=dx/d*stp;S.sz[i]+=dz/d*stp;S.sph[i]+=stp;mv=d>.5?1:0;
        if(mv){S.sf[i]+=wrap(Math.atan2(dx,dz)-S.sf[i])*Math.min(1,dt*8);if(st===S_AIM||st===S_GUARD){S.ss[i]=S_FORM}}
        const hb=pushOut(S.sx,S.sz,i,.3);if(hb>=0&&S.sdt[i]<=0){const px=S.sx[i]-ox,pz=S.sz[i]-oz;if(px*dx+pz*dz<stp*d*.45){detour(hb,S.sx[i],S.sz[i],fx,fz,.3,DT);S.sdx[i]=DT[0];S.sdz[i]=DT[1];S.sdt[i]=7}}}
      if(!mv&&st!==S_DRAG&&!busy&&st!==S_GUARD&&st!==S_AIM)S.sf[i]+=wrap(S.slf[i]-S.sf[i])*Math.min(1,dt*6);S.smv[i]=mv;
      // obra do pioneiro: chegou ao lugar, trabalha
      if(S.sbk[i]>=0&&st===S_FORM&&!mv&&d<.4){S.ss[i]=S_BUILD;S.st[i]=S.slt[i];S.sf[i]=S.sbf[i];continue}
      if(st===S_BUILD){S.st[i]+=dt*bm;S.smv[i]=0;if(S.sbk[i]<0){S.ss[i]=S_FORM;continue}if(S.st[i]>BUILD_T){finishWork(i);S.ss[i]=S_FORM;S.st[i]=0;S.slt[i]=0}
        else{S.sth[i]-=dt;if(S.sth[i]<=0){S.sth[i]=.4;if(nearestZ(S.sx[i],S.sz[i],2.2,0,PI)>=0){S.slt[i]=S.st[i];S.ss[i]=S_GUARD;S.st[i]=0}}}continue}
      // golpe em curso
      if(st===S_MELEE){const t0=S.st[i];S.st[i]+=dt*bm;if(t0<.45&&S.st[i]>=.45){const zi=S.stg[i];if(zi>=0&&S.zs[zi]<Z_DYING){const ex=S.zx[zi]-S.sx[i],ez=S.zz[zi]-S.sz[i];if(ex*ex+ez*ez<(C.reach+.4)*(C.reach+.4)){if(rnd()<C.kill)killZ(zi,1);else{unAtk(zi);S.zs[zi]=Z_HIT;S.zt[zi]=0}}}}
        if(S.st[i]>C.sw){S.ss[i]=S_GUARD;S.st[i]=0;S.sth[i]=0}continue}
      if(st===S_FIRE){S.st[i]+=dt;if(S.st[i]>.25){S.ss[i]=S_FORM;S.st[i]=0;S.sth[i]=0}continue}
      if(st===S_DRAG)continue;
      // pensar (de vez em quando): golpe em quem está em cima; senão tiro; senão recarregar ou ficar em guarda
      S.sth[i]-=dt;
      if(S.sth[i]<=0){S.sth[i]=.28+rnd()*.22;const zi=nearestZ(S.sx[i],S.sz[i],C.reach,S.sf[i],PI);
        if(zi>=0){if(st===S_LOAD)S.slt[i]=S.st[i];S.ss[i]=S_MELEE;S.st[i]=0;S.stg[i]=zi;S.sf[i]=Math.atan2(S.zx[zi]-S.sx[i],S.zz[zi]-S.sz[i]);continue}
        if(C.gun&&!mv){const range=C.gun===1?30:13;
          if(S.sld[i]){if((st===S_FORM||st===S_GUARD||st===S_LOAD)&&S.fire){let t=-1;
              // proteger a retirada dos feridos: primeiro o infectado que vai em cima de quem arrasta um companheiro
              for(let j=0;j<S.nS&&t<0;j++)if((S.ss[j]===S_DRAG&&S.sth[j]>50)||(S.ss[j]===S_DOWN&&S.snea[j])){const q=nearestZ(S.sx[j],S.sz[j],S.ss[j]===S_DOWN?1.6:9,0,PI);if(q>=0){const ex=S.zx[q]-S.sx[i],ez=S.zz[q]-S.sz[i];if(ex*ex+ez*ez<range*range)t=q}}
              if(t<0)t=nearestZ(S.sx[i],S.sz[i],range,S.sown[i]||K!==K_FUZ?S.sf[i]:S.slf[i],S.sown[i]||K!==K_FUZ?PI:1.05);if(t>=0){S.stg[i]=t;S.ss[i]=S_AIM;S.st[i]=0}else if(st===S_GUARD&&arrival(S.sx[i],S.sz[i])>6){S.ss[i]=S_FORM;S.st[i]=0}}}
          else{// descarregado: só recarrega se der tempo antes de o primeiro infectado chegar; senão, em guarda, de frente para ele
            const left=RELOAD/bm-(st===S_LOAD?S.st[i]:S.slt[i]),ta=arrival(S.sx[i],S.sz[i]);
            if(ta<left+.6){if(st!==S_GUARD){if(st===S_LOAD)S.slt[i]=S.st[i];S.ss[i]=S_GUARD;S.st[i]=0}if(ARR[1]>=0)S.stg[i]=ARR[1]}
            else if(st!==S_LOAD){S.ss[i]=S_LOAD;S.st[i]=S.slt[i]}}}
        else if(!C.gun&&!mv){const ta=arrival(S.sx[i],S.sz[i]);if(ta<5){if(st!==S_GUARD){S.ss[i]=S_GUARD;S.st[i]=0}if(ARR[1]>=0)S.stg[i]=ARR[1]}else if(st===S_GUARD){S.ss[i]=S_FORM;S.st[i]=0}}}
      const s2=S.ss[i];
      if(s2===S_GUARD){S.st[i]+=dt;const zi=S.stg[i];if(zi>=0&&S.zs[zi]<Z_DYING){const ex=S.zx[zi]-S.sx[i],ez=S.zz[zi]-S.sz[i];S.sf[i]+=wrap(Math.atan2(ex,ez)-S.sf[i])*Math.min(1,dt*7)}}
      else if(s2===S_AIM){S.st[i]+=dt;const zi=S.stg[i];if(zi<0||S.zs[zi]>=Z_DYING){S.ss[i]=S_FORM;S.sth[i]=0;continue}const ex=S.zx[zi]-S.sx[i],ez=S.zz[zi]-S.sz[i];S.sf[i]+=wrap(Math.atan2(ex,ez)-S.sf[i])*Math.min(1,dt*7);
        if(S.st[i]>(C.gun===2?.6:.85)+S.sph[i]%.3){const dist=Math.sqrt(ex*ex+ez*ez),p=C.gun===2?Math.max(.3,Math.min(.9,1-dist/16)):Math.max(.2,Math.min(.85,.95-dist/42));S.ss[i]=S_FIRE;S.st[i]=0;S.sld[i]=0;S.slt[i]=0;S.shots++;S.events.push([C.gun===2?9:1,S.sx[i],S.sz[i],S.sf[i]]);
          if(rnd()<p)killZ(zi,0);noise(S.sx[i],S.sz[i],C.gun===2?55:75)}}
      else if(s2===S_LOAD){if(!mv)S.st[i]+=dt*bm;if(S.st[i]>RELOAD){S.sld[i]=1;S.slt[i]=0;S.ss[i]=S_FORM;S.st[i]=0}}}
    S.alive=al;if(al){S.ccx=cx/al;S.ccz=cz/al}
    // feridos sem ninguém: o homem livre mais perto (fuzileiro de preferência) larga a fila e vai buscá-lo
    S._wt=(S._wt||0)-dt;if(S._wt<=0&&S.down>0){S._wt=.5;for(let w=0;w<S.nS;w++){if(S.ss[w]!==S_DOWN||S.sby[w]>=0||S.ssafe[w]||S.snea[w])continue;let b=-1,bd=18*18;
        for(let j=0;j<S.nS;j++){const sj=S.ss[j],kj=S.kind[j];if(kj===K_CAP||kj===K_CIR||kj===K_BAN||S.sown[j]||(sj!==S_FORM&&sj!==S_LOAD&&sj!==S_GUARD))continue;const ex=S.sx[j]-S.sx[w],ez=S.sz[j]-S.sz[w],d2=(ex*ex+ez*ez)*(kj===K_FUZ?1:2.5);if(d2>=bd)continue;
          if(sj===S_GUARD&&nearestZ(S.sx[j],S.sz[j],3,0,PI)>=0)continue;bd=d2;b=j}
        if(b>=0){if(S.ss[b]===S_LOAD)S.slt[b]=S.st[b];S.ss[b]=S_DRAG;S.st[b]=0;S.sth[b]=0;S.srs[b]=w;S.sby[w]=b;S.sdt[b]=0}}}
    // ----- infectados
    let za=0;const frame=(S.frame=(S.frame|0)+1),ccx=S.ccx||0,ccz=S.ccz||0;
    for(let i=0;i<S.nZ;i++){const st=S.zs[i];if(st===Z_DEAD)continue;
      if(st===Z_DYING){S.zt[i]+=dt;if(S.zt[i]>(S.zq[i]?.8:1.5)){S.zs[i]=Z_DEAD;S.addCorpse(S.zx[i],S.zz[i],S.zf[i],7+S.ztype[i],0,0,S.zq[i]?16:12);S.zfree.push(i)}continue}
      za++;
      if(st===Z_HIT){S.zt[i]+=dt;const F=fwd(S.zf[i]);S.zx[i]-=F[0]*dt*.5;S.zz[i]-=F[1]*dt*.5;if(S.zt[i]>.7){S.zs[i]=Z_CHASE;S.zth[i]=0}continue}
      const dcx=S.zx[i]-ccx,dcz=S.zz[i]-ccz,far=dcx*dcx+dcz*dcz>70*70;
      // parado ou comendo, longe da companhia: só pensa de oito em oito quadros
      if(far&&(st===Z_IDLE||st===Z_EAT)&&((i+frame)&7))continue;const k=far&&(st===Z_IDLE||st===Z_EAT)?8:1,h=dt*k;
      // pensar: um homem à vista (de pé, ou caído com lugar à mesa); senão, um corpo para comer. Prefere quem tem menos em cima
      S.zth[i]-=h;if(S.zth[i]<=0&&st!==Z_ATK&&st!==Z_EATW){S.zth[i]=.6+rnd()*.5;const sight=st===Z_EAT?11:st===Z_CHASE?34:24;let best=-1,bd=sight*sight;
        if(!far||st===Z_CHASE)for(let j=0;j<S.nS;j++){const sj=S.ss[j];if(sj>=S_DYING)continue;if(sj===S_DOWN&&S.snea[j]>=4)continue;const dx=S.sx[j]-S.zx[i],dz=S.sz[j]-S.zz[i],d2=(dx*dx+dz*dz)*(sj===S_DOWN?.8:1+S.snat[j]*.9);if(d2<bd){bd=d2;best=j}}
        if(best>=0){S.ztg[i]=best;S.zs[i]=Z_CHASE;S.zc[i]=-1}
        else if(st===Z_CHASE){S.zs[i]=Z_IDLE;S.ztg[i]=-1}
        else if(st===Z_IDLE&&S.zit[i]<=0&&rnd()<.5){let bc=-1,bd2=16*16;for(let c=Math.max(0,S.nC-220);c<S.nC;c++){if(S.ckind[c]<1||S.cmeat[c]<=0)continue;const dx=S.cx[c]-S.zx[i],dz=S.cz[c]-S.zz[i],d2=dx*dx+dz*dz;if(d2<bd2){bd2=d2;bc=c}}
          if(bc>=0){S.zc[i]=bc;S.zix[i]=S.cx[bc]+(rnd()-.5)*1.4;S.ziz[i]=S.cz[bc]+(rnd()-.5)*1.4;S.zit[i]=30;S.zs[i]=Z_WALK}
          else if(rnd()<.25){S.zix[i]=S.zx[i]+(rnd()-.5)*14;S.ziz[i]=S.zz[i]+(rnd()-.5)*14;S.zit[i]=8;S.zs[i]=Z_WALK}}}
      const s2=S.zs[i];
      if(s2===Z_EAT){S.zt[i]+=h;const c=S.zc[i];if(c<0||S.cmeat[c]<=0){S.zs[i]=Z_IDLE;S.zc[i]=-1}else S.cmeat[c]-=h*.25;continue}
      if(s2===Z_EATW){// devorando um ferido: fica até ele morrer (aí passa a comer o corpo) ou ser levado
        S.zt[i]+=dt;const j=S.ztg[i];if(j<0||S.ss[j]!==S_DOWN){S.zs[i]=Z_IDLE;S.zth[i]=.3+rnd();S.ztg[i]=-1;continue}const dx=S.sx[j]-S.zx[i],dz=S.sz[j]-S.zz[i];if(dx*dx+dz*dz>2.2){if(S.snea[j])S.snea[j]--;S.zs[i]=Z_CHASE}continue}
      if(s2===Z_ATK){const j=S.ztg[i];if(j<0||!up(j)){if(j>=0&&S.snat[j])S.snat[j]--;S.zs[i]=j>=0&&S.ss[j]===S_DOWN?Z_CHASE:Z_IDLE;S.zth[i]=.4+rnd()*.6;if(S.zs[i]===Z_IDLE)S.ztg[i]=-1;continue}
        const dx=S.sx[j]-S.zx[i],dz=S.sz[j]-S.zz[i];if(dx*dx+dz*dz>2.0){unAtk(i);S.zs[i]=Z_CHASE;continue}S.zf[i]=Math.atan2(dx,dz);
        // o golpe: devagar quando está sozinho, depressa quando são muitos em volta
        const T=S.zq[i]?.75:1.5,t0=S.zt[i];S.zt[i]+=dt;if(S.sgz[j]===i)continue;if(t0<T*.55&&S.zt[i]>=T*.55){const got=hurt(j,i);if(got&&up(j)&&S.sgz[j]<0&&rnd()<(S.ss[j]===S_MELEE?.12:.25)){S.ss[j]=S_GRAB;S.st[j]=0;S.sgz[j]=i;S.events.push([6,S.sx[j],S.sz[j],0])}}
        if(S.zt[i]>=T){S.zt[i]=0;S.zq[i]=crowd(i)>=3?1:0}continue}
      let tx,tz,sp=S.zsp[i],tgt=false;
      if(s2===Z_CHASE){const j=S.ztg[i];if(j<0||S.ss[j]>=S_DYING){S.zs[i]=Z_IDLE;S.zth[i]=0;continue}tx=S.sx[j];tz=S.sz[j];const dx=tx-S.zx[i],dz=tz-S.zz[i],d2=dx*dx+dz*dz;
        if(d2<1.0){S.zf[i]=Math.atan2(dx,dz);if(S.ss[j]===S_DOWN){if(S.snea[j]<4&&(S.sby[j]<0||S.ss[S.sby[j]]!==S_DRAG||S.sth[S.sby[j]]<50)){S.snea[j]++;S.zs[i]=Z_EATW;S.zt[i]=0;const r=S.sby[j];if(r>=0&&S.ss[r]===S_HEAL){S.ss[r]=S_GUARD;S.st[r]=0;S.srs[r]=-1;S.sby[j]=-1}}else S.zth[i]=0;continue}
          if(S.snat[j]<3){S.snat[j]++;S.zs[i]=Z_ATK;S.zt[i]=rnd()*.3;S.zq[i]=crowd(i)>=3?1:0}else S.zth[i]=0;continue}
        // em leque: cada um aponta um pouco para o lado (a sua vez), cada vez menos conforme chega perto
        const d=Math.sqrt(d2),off=((i*0.6180339)%1-.5)*2*Math.min(4.5,d*.4);tx+=-dz/d*off;tz+=dx/d*off;sp*=1.25;tgt=true}
      else if(s2===Z_WALK){tx=S.zix[i];tz=S.ziz[i];S.zit[i]-=dt;const dx=tx-S.zx[i],dz=tz-S.zz[i];if(dx*dx+dz*dz<.5||S.zit[i]<=0){const c=S.zc[i];S.zit[i]=0;if(c>=0&&S.cmeat[c]>0&&dx*dx+dz*dz<4){S.zs[i]=Z_EAT;S.zt[i]=0;S.zf[i]=Math.atan2(S.cx[c]-S.zx[i],S.cz[c]-S.zz[i])}else{S.zs[i]=Z_IDLE;S.zc[i]=-1}continue}sp*=.7}
      else continue;
      // trincheiras: atravessa devagar
      for(let q=0;q<S.slow.length;q++){const b=S.slow[q],ex=S.zx[i]-b.x,ez=S.zz[i]-b.z;if(Math.abs(ex)>2.5||Math.abs(ez)>2.5)continue;if(Math.abs(ex*b.c-ez*b.s)<b.hx&&Math.abs(ex*b.s+ez*b.c)<b.hz){sp*=.22;break}}
      if(S.zdt[i]>0){S.zdt[i]-=dt;const ex=S.zdx[i]-S.zx[i],ez=S.zdz[i]-S.zz[i];if(ex*ex+ez*ez<.15)S.zdt[i]=0;else{tx=S.zdx[i];tz=S.zdz[i]}}
      // andar: para o alvo, afastando-se dos vizinhos (mais forte de lado, para não fazerem fila)
      let dx=tx-S.zx[i],dz=tz-S.zz[i];const d=Math.sqrt(dx*dx+dz*dz)||1;dx/=d;dz/=d;let px=0,pz=0,n=0;const gx=((S.zx[i]-G0)/CELL)|0,gz=((S.zz[i]-G0)/CELL)|0;
      for(let a=gz-1;a<=gz+1&&n<10;a++){if(a<0||a>=GN)continue;for(let b=gx-1;b<=gx+1&&n<10;b++){if(b<0||b>=GN)continue;for(let j=head[a*GN+b];j>=0&&n<10;j=next[j]){if(j===i)continue;const ex=S.zx[i]-S.zx[j],ez=S.zz[i]-S.zz[j],e2=ex*ex+ez*ez;if(e2<.72&&e2>1e-5){const e=Math.sqrt(e2);px+=ex/e*(.85-e);pz+=ez/e*(.85-e);n++}}}}
      if(tgt){const lat=px*-dz+pz*dx;px+=-dz*lat*.8;pz+=dx*lat*.8}
      const ox=S.zx[i],oz=S.zz[i],vx=(dx*sp+px*3)*dt,vz=(dz*sp+pz*3)*dt;S.zx[i]+=vx;S.zz[i]+=vz;S.zf[i]+=wrap(Math.atan2(dx,dz)-S.zf[i])*Math.min(1,dt*5);S.zph[i]+=sp*dt*3.2;
      const hb=pushOut(S.zx,S.zz,i,.3);if(hb>=0&&S.zdt[i]<=0){const qx=S.zx[i]-ox,qz=S.zz[i]-oz;if(qx*dx+qz*dz<sp*dt*.45){detour(hb,S.zx[i],S.zz[i],tx,tz,.3,DT);S.zdx[i]=DT[0];S.zdz[i]=DT[1];S.zdt[i]=6}}}
    S.zAlive=za;
    if(S.goal&&S.cap>=0&&up(S.cap)){const dx=S.sx[S.cap]-S.goal[0],dz=S.sz[S.cap]-S.goal[1];if(dx*dx+dz*dz<S.goal[2]*S.goal[2]){S.won=true;S.over=true}}
    if(!al||(S.cap>=0&&S.ss[S.cap]>=S_DYING)){S.over=true}};
  function unAtk(i){const j=S.ztg[i];if(S.zs[i]===Z_ATK&&j>=0){if(S.snat[j])S.snat[j]--;if(S.sgz[j]===i){S.sgz[j]=-1;if(S.ss[j]===S_GRAB){S.ss[j]=S_GUARD;S.st[j]=0}}}}
  return S}
// monta a companhia em (x, z), de frente para f: nSec seções (um sargento e nove fuzileiros cada) e o estado-maior
// (capitão, porta-bandeira, tamborista, cirurgião e dois pioneiros)
CampSim.company=function(S,x,z,f,nSec){for(let s=0;s<nSec;s++){for(let m=0;m<9;m++)S.addSoldier(x,z,s,0);S.addSoldier(x,z,s,2)}
  [1,6,4,5,3,3].forEach(function(k){S.addSoldier(x,z,-1,k)});S.gx=x;S.gz=z;S.gf=f;S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}};
// espalha um bando de n infectados em volta de (x, z); banquete: corpos de antes no chão e infectados comendo
CampSim.horde=function(S,x,z,n,r,types,fast){for(let i=0;i<n;i++){const a=S.rnd()*TAU,d=Math.sqrt(S.rnd())*r;S.addZombie(x+Math.cos(a)*d,z+Math.sin(a)*d,Math.floor(S.rnd()*types),Z_IDLE,fast)}};
CampSim.feast=function(S,x,z,nc,nz,types,sets){for(let c=0;c<nc;c++){const a=S.rnd()*TAU,d=S.rnd()*3.5,ci=S.addCorpse(x+Math.cos(a)*d,z+Math.sin(a)*d,S.rnd()*TAU,sets[Math.floor(S.rnd()*sets.length)],2,400);
    for(let k=0;k<nz/nc;k++){const b=S.rnd()*TAU,i=S.addZombie(S.cx[ci]+Math.cos(b)*.75,S.cz[ci]+Math.sin(b)*.75,Math.floor(S.rnd()*types),Z_EAT);if(i>=0){S.zc[i]=ci;S.zf[i]=Math.atan2(-Math.cos(b),-Math.sin(b))}}}};
CampSim.ST={S_FORM,S_AIM,S_FIRE,S_LOAD,S_MELEE,S_GRAB,S_GUARD,S_DRAG,S_HEAL,S_RISE,S_BUILD,S_DOWN,S_DYING,S_DEAD,Z_IDLE,Z_WALK,Z_CHASE,Z_ATK,Z_HIT,Z_EAT,Z_EATW,Z_DYING,Z_DEAD};
CampSim.K={FUZ:K_FUZ,CAP:K_CAP,SGT:K_SGT,PIO:K_PIO,TAM:K_TAM,CIR:K_CIR,BAN:K_BAN};CampSim.CLS=CLS;CampSim.NAMES=['Fuzileiro','Capitão','Sargento','Pioneiro','Tamborista','Cirurgião','Porta-bandeira'];
CampSim.MAXS=MAXS;CampSim.MAXZ=MAXZ;CampSim.MAXC=MAXC;
if(typeof module!=='undefined'&&module.exports)module.exports=CampSim;else root.CampSim=CampSim;
})(typeof window!=='undefined'?window:this);
