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
const PI=Math.PI,TAU=2*PI,MAXS=144,MAXZ=6000,MAXC=9000,CELL=3,OC=10;
// estados do soldado: até S_BUILD está de pé; S_DOWN é o ferido no chão
const S_FORM=0,S_AIM=1,S_FIRE=2,S_LOAD=3,S_MELEE=4,S_GRAB=5,S_GUARD=6,S_DRAG=7,S_HEAL=8,S_RISE=9,S_BUILD=10,S_OPEN=11,S_PIN=12,S_DOWN=13,S_DYING=14,S_DEAD=15;
const Z_IDLE=0,Z_WALK=1,Z_CHASE=2,Z_ATK=3,Z_HIT=4,Z_EAT=5,Z_EATW=6,Z_LEAP=7,Z_MOUNT=8,Z_FIN=9,Z_DYING=10,Z_DEAD=11,PIN_T=10;
// v65: gente da estrada (nem da companhia, nem infectado): estados; tipos (civil armado que foge, miliciano de tocaia, francês ferido)
const P_STAND=0,P_RUN=1,P_AIM=2,P_FIRE=3,P_LOAD=4,P_MELEE=5,P_HIDE=6,P_DOWN=7,P_DYING=8,P_DEAD=9,P_CIV=1,P_MIL=2,P_FRA=3,P_ALI=4,MAXP=64,REP_T=12;   // v66: P_ALI = soldado aliado (francês ou prussiano) que ainda não se juntou
// classes: 0 fuzileiro, 1 capitão, 2 sargento, 3 pioneiro, 4 tamborista, 5 cirurgião, 6 porta-bandeira
const K_FUZ=0,K_CAP=1,K_SGT=2,K_PIO=3,K_TAM=4,K_CIR=5,K_BAN=6,K_BN2=7;   // BAN = a bandeira do regimento; BN2 = a bandeira do rei
// por classe: vida, acerto do golpe (mata), alcance, duração do golpe, defesa em guarda, arma de fogo (1 mosquete, 2 pistola)
const CLS=[{hp:3,kill:.2,reach:1.9,sw:1.1,blk:.32,gun:1},{hp:6,kill:.42,reach:1.9,sw:.9,blk:.55,gun:2},{hp:3,kill:.36,reach:2.5,sw:1.0,blk:.45,gun:2},
  {hp:6,kill:1,reach:1.9,sw:1.3,blk:.4,gun:0},{hp:3,kill:.24,reach:1.8,sw:1.0,blk:.32,gun:0},{hp:3,kill:.2,reach:1.8,sw:1.0,blk:.28,gun:0},{hp:3,kill:.18,reach:1.8,sw:1.1,blk:.28,gun:0},{hp:3,kill:.18,reach:1.8,sw:1.1,blk:.28,gun:0}];
const FILE=.75,RANK=1.0,SECW=5*FILE+.45,RELOAD=8,BUILD_T=9,HEAL_T=7,BLEED=80,EST_HP=90,JAN_HP=14,TAB_HP=40;
function CampSim(o){o=o||{};let seed=(o.seed||7)>>>0;const rnd=function(){seed^=seed<<13;seed>>>=0;seed^=seed>>17;seed^=seed<<5;seed>>>=0;return seed/4294967296};
  let HALF=o.half||150;const HM=Math.max(HALF,o.halfMax||0),GN=Math.ceil(2*(HM+12)/CELL),G0=-(HM+12),head=new Int32Array(GN*GN),next=new Int32Array(MAXZ),obst=(o.obst||[]).slice();
  let navSujo=1;   // v86: a grade de navegação tem de ser refeita (mudou um obstáculo)
  const F32=function(n){return new Float32Array(n)},I32=function(n,v){const a=new Int32Array(n);if(v)a.fill(v);return a},U8=function(n,v){const a=new Uint8Array(n);if(v)a.fill(v);return a};
  const S={time:0,HALF,rnd,obst,
    // soldados
    // v66: sset = a figura de quem veio de fora (o francês, o prussiano), 0 = a da classe; snac = 0 britânico, 1 francês, 2 prussiano
    sset:U8(MAXS),snac:U8(MAXS),
    // v66: guarnição de casa: sgar = ocupa a casa shs (não sai com a revista), spost = a janela dele, sup = quanto subiu (0 em baixo,
    // 1 no andar de cima); zdr = a porta ou janela que o infectado arromba (casa*32 + vão + 1; vão 0..7 porta, 8.. janela)
    sgar:U8(MAXS),spost:U8(MAXS),sup:F32(MAXS),zdr:new Int16Array(MAXZ),
    nS:0,sx:F32(MAXS),sz:F32(MAXS),sf:F32(MAXS),ss:U8(MAXS,S_DEAD),st:F32(MAXS),sec:new Int8Array(MAXS),sec8:new Int8Array(MAXS),sqm:U8(MAXS),srt:F32(MAXS),div:8,kind:U8(MAXS),shp:new Int8Array(MAXS),
    slx:F32(MAXS),slz:F32(MAXS),slf:F32(MAXS),svl:F32(MAXS),sdrv:U8(MAXS),sbrd:U8(MAXS),spr:U8(MAXS),sres:U8(MAXS),sdk:U8(MAXS),sdw:U8(MAXS),zv:U8(MAXZ),zly:F32(MAXZ),zdk:U8(MAXZ),zsur:U8(MAXZ),sfin:U8(MAXS),sfc:U8(MAXS),W:[],mov:[],wagOk:true,stg:I32(MAXS,-1),sph:F32(MAXS),smv:U8(MAXS),sld:U8(MAXS),sth:F32(MAXS),slt:F32(MAXS),sgz:I32(MAXS,-1),
    sown:U8(MAXS),srs:I32(MAXS,-1),sby:I32(MAXS,-1),snat:U8(MAXS),snea:U8(MAXS),sdx:F32(MAXS),sdz:F32(MAXS),sdt:F32(MAXS),shu:F32(MAXS),sbx:F32(MAXS),sbz:F32(MAXS),sbf:F32(MAXS),sbk:new Int8Array(MAXS),sdrum:U8(MAXS),ssafe:U8(MAXS),seat:F32(MAXS),sin:new Int16Array(MAXS),shs:new Int16Array(MAXS).fill(-1),sst:U8(MAXS),sdr:U8(MAXS),zin:new Int16Array(MAXZ),
    // infectados
    nZ:0,zx:F32(MAXZ),zz:F32(MAXZ),zf:F32(MAXZ),zs:U8(MAXZ,Z_DEAD),zt:F32(MAXZ),ztype:U8(MAXZ),ztg:new Int16Array(MAXZ).fill(-1),
    zsp:F32(MAXZ),zph:F32(MAXZ),zix:F32(MAXZ),ziz:F32(MAXZ),zit:F32(MAXZ),zth:F32(MAXZ),zc:I32(MAXZ,-1),zq:U8(MAXZ),zdx:F32(MAXZ),zdz:F32(MAXZ),zdt:F32(MAXZ),zfree:[],
    // corpos (ficam para sempre): conjunto de figuras, pose (12 ou 16), quem era (0 infectado, 1 soldado, 2 de antes), carne que resta
    nC:0,cx:F32(MAXC),cz:F32(MAXC),cf:F32(MAXC),cset:U8(MAXC),cpose:U8(MAXC),cin:new Uint16Array(MAXC),cup:F32(MAXC),ckind:U8(MAXC),cmeat:F32(MAXC),csrc:new Uint16Array(MAXC),
    // v65: gente da estrada (pk: 1 civil, 2 miliciano, 3 francês ferido; pset: a figura; pgrp: o bando de tocaia; pinfo: já salvo / já falou)
    nP:0,px:F32(MAXP),pz:F32(MAXP),pf:F32(MAXP),ps:U8(MAXP,P_DEAD),pt:F32(MAXP),pk:U8(MAXP),pset:U8(MAXP),php:new Int8Array(MAXP),ptg:I32(MAXP,-1),pld:U8(MAXP),pph:F32(MAXP),pmv:U8(MAXP),pvl:F32(MAXP),
    ptx:F32(MAXP),ptz:F32(MAXP),pth:F32(MAXP),pnat:U8(MAXP),pdk:U8(MAXP),pinfo:U8(MAXP),pcob:U8(MAXP),pgrp:I32(MAXP,-1),pnac:U8(MAXP),prk:U8(MAXP),pdin:U8(MAXP),pwin:F32(MAXP),pdx:F32(MAXP),pdz:F32(MAXP),pdt:F32(MAXP),pfir:U8(MAXP),grpN:{},
    // a companhia
    nSec:0,form:'linha',fire:true,run:false,sel:-1,man:-1,gx:0,gz:0,gf:PI,secx:F32(16),secz:F32(16),secf:F32(16),secOwn:U8(16),secSolto:U8(16),sform:U8(16),sfil:U8(16),
    garRes:o.garRes?1:0,garMax:o.garMax||0,kills:0,lost:0,shots:0,chuva:0,pfalha:.2,falhas:0,zspK:o.zspK||1,zK:o.zK||1,vK:o.vK||1,lootK:o.lootK||1,ammo:o.ammo===undefined?450:o.ammo,food:0,H:[],events:[],cap:-1,alive:0,down:0,zAlive:0,won:false,over:false,goal:o.goal||null,works:[],slow:[],cover:[],barHp:0};
  const fwd=function(f){return [Math.sin(f),Math.cos(f)]},wrap=function(a){a%=TAU;return a>PI?a-TAU:a<-PI?a+TAU:a};
  // ---------- obstáculos: retângulos girados {x,z,hx,hz,ry} e círculos {x,z,r}, numa grade de 10 m para não testar todos
  const ON=Math.ceil(2*(HM+60)/OC),O0=-(HM+60),ogrid=[];for(let i=0;i<ON*ON;i++)ogrid.push(null);
  function oAdd(k){navSujo=1;const b=obst[k];if(b.r===undefined){b.c=Math.cos(b.ry||0);b.s=Math.sin(b.ry||0);b.R=Math.hypot(b.hx,b.hz)+1.2}else b.R=b.r+1.2;
    const a0=Math.max(0,Math.floor((b.x-b.R-O0)/OC)),a1=Math.min(ON-1,Math.floor((b.x+b.R-O0)/OC)),b0=Math.max(0,Math.floor((b.z-b.R-O0)/OC)),b1=Math.min(ON-1,Math.floor((b.z+b.R-O0)/OC));
    for(let j=b0;j<=b1;j++)for(let i=a0;i<=a1;i++){const c=j*ON+i;(ogrid[c]||(ogrid[c]=[])).push(k)}}
  for(let k=0;k<obst.length;k++)oAdd(k);
  // empurra o ponto i para fora do que estiver a ocupar; devolve o retângulo que o barrou (ou -1)
  let MOVH=-1;
  function pushMov(X,Z,i,rad){MOVH=-1;for(let q=0;q<S.mov.length;q++){const b=S.mov[q],dx=X[i]-b.x,dz=Z[i]-b.z;if(Math.abs(dx)>b.R||Math.abs(dz)>b.R)continue;const lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c,ox=b.hx+rad-Math.abs(lx),oz=b.hz+rad-Math.abs(lz);if(ox<=0||oz<=0)continue;
    let nx=lx,nz=lz;if(ox<oz)nx=(lx<0?-1:1)*(b.hx+rad);else nz=(lz<0?-1:1)*(b.hz+rad);X[i]=b.x+nx*b.c+nz*b.s;Z[i]=b.z-nx*b.s+nz*b.c;MOVH=q}}
  // v91: a quina (afastada) da carroça ou da parelha q por onde a volta de (x, z) a (tx, tz) é mais curta, sem atravessar por cima
  function desvCarro(q,x,z,tx,tz,out){const b=S.mov[q],m=.9;let best=1e9;out[0]=x;out[1]=z;
    for(let a=-1;a<=1;a+=2)for(let e=-1;e<=1;e+=2){const lx=a*(b.hx+m),lz=e*(b.hz+m),cx=b.x+lx*b.c+lz*b.s,cz=b.z-lx*b.s+lz*b.c,mx=(x+cx)/2-b.x,mz=(z+cz)/2-b.z;
      if(Math.abs(mx*b.c-mz*b.s)<b.hx&&Math.abs(mx*b.s+mz*b.c)<b.hz)continue;const c=Math.hypot(cx-x,cz-z)+Math.hypot(tx-cx,tz-cz);if(c<best){best=c;out[0]=cx;out[1]=cz}}}
  function pushOut(X,Z,i,rad,skip){if(S.mov.length)pushMov(X,Z,i,rad);const gx=Math.floor((X[i]-O0)/OC),gz=Math.floor((Z[i]-O0)/OC);if(gx<0||gz<0||gx>=ON||gz>=ON)return -1;const L=ogrid[gz*ON+gx];if(!L)return -1;let hitB=-1;
    for(let q=0;q<L.length;q++){if(L[q]===skip)continue;const b=obst[L[q]],dx=X[i]-b.x,dz=Z[i]-b.z;
      if(b.r!==undefined){const rr=b.r+rad,d2=dx*dx+dz*dz;if(d2<rr*rr&&d2>1e-6){const d=Math.sqrt(d2);X[i]=b.x+dx/d*rr-dz/d*.02;Z[i]=b.z+dz/d*rr+dx/d*.02}continue}
      if(Math.abs(dx)>b.R||Math.abs(dz)>b.R)continue;const lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c,ox=b.hx+rad-Math.abs(lx),oz=b.hz+rad-Math.abs(lz);if(ox<=0||oz<=0)continue;
      let nx=lx,nz=lz;if(ox<oz)nx=(lx<0?-1:1)*(b.hx+rad);else nz=(lz<0?-1:1)*(b.hz+rad);X[i]=b.x+nx*b.c+nz*b.s;Z[i]=b.z-nx*b.s+nz*b.c;hitB=L[q]}return hitB}
  // desvio: barrado pelo retângulo k a caminho de (tx, tz), escolhe a quina (um pouco afastada) por onde a volta é mais curta
  // v63: a quina de um retângulo (um pouco afastada), do lado q, para quem está em (x, z); em out[2..3] fica a ponta do
  // retângulo na linha dele (sem o afastamento para o lado), por onde se vê se a cerca continua noutro pedaço; fs: sempre pela
  // face comprida, do lado em que (x, z) está (para seguir a cerca)
  function corner(b,x,z,q,rad,out,fs){const e=rad+.5,dx=x-b.x,dz=z-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c,onX=!fs&&b.hx+rad-Math.abs(lx)<b.hz+rad-Math.abs(lz);
    const cx=onX?(lx<0?-1:1)*(b.hx+e):(q?1:-1)*(b.hx+e),cz=onX?(q?1:-1)*(b.hz+e):(lz<0?-1:1)*(b.hz+e),px=onX?cx:cx,pz=onX?cz:0;
    out[0]=b.x+cx*b.c+cz*b.s;out[1]=b.z-cx*b.s+cz*b.c;out[2]=b.x+px*b.c+pz*b.s;out[3]=b.z-px*b.s+pz*b.c}
  // o retângulo (fora o skip) em que o ponto (x, z), com folga rad, cai; -1 se nenhum
  function hitAt(x,z,rad,skip){const gx=Math.floor((x-O0)/OC),gz=Math.floor((z-O0)/OC);if(gx<0||gz<0||gx>=ON||gz>=ON)return -1;const L=ogrid[gz*ON+gx];if(!L)return -1;
    for(let q=0;q<L.length;q++){const k=L[q];if(k===skip)continue;const b=obst[k];if(b.r!==undefined)continue;const dx=x-b.x,dz=z-b.z;if(Math.abs(dx)>b.R+rad||Math.abs(dz)>b.R+rad)continue;
      const lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;if(Math.abs(lx)<b.hx+rad&&Math.abs(lz)<b.hz+rad)return k}return -1}
  // desvio: barrado pelo retângulo k a caminho de (tx, tz), escolhe a quina (um pouco afastada) por onde a volta é mais curta.
  // v63: muros, cercas e sebes são feitos de vários retângulos seguidos: se a ponta de um cai noutro, segue a cerca até ao fim
  // dela (até dez pedaços, mesmo virando esquinas) e conta a volta toda
  const DW=[0,0,0,0];
  function detour(k,x,z,tx,tz,rad,out){let best=1e9;
    const fino=function(b){return b.r===undefined&&Math.min(b.hx,b.hz)<=.6},A=obst[k],lado=function(px,pz){return (px-A.x)*A.s+(pz-A.z)*A.c},cruza=fino(A)&&lado(x,z)*lado(tx,tz)<0;
    for(let q=0;q<2;q++){corner(A,x,z,q,rad,DW);let kb=k,px=x,pz=z,wx=DW[0],wz=DW[1],ex=DW[2],ez=DW[3],len=0,livre=true;
      for(let it=0;it<10&&fino(obst[kb]);it++){const nk=hitAt(ex,ez,rad,kb);if(nk<0)break;if(!fino(obst[nk])){livre=false;break}const b2=obst[nk];let fx=wx,fz=wz,fd=-1,f2=0,f3=0;
        for(let q2=0;q2<2;q2++){corner(b2,wx,wz,q2,rad,DW,1);const dd=(DW[0]-wx)*(DW[0]-wx)+(DW[1]-wz)*(DW[1]-wz);if(dd>fd){fd=dd;fx=DW[0];fz=DW[1];f2=DW[2];f3=DW[3]}}
        len+=Math.hypot(wx-px,wz-pz);px=wx;pz=wz;wx=fx;wz=fz;ex=f2;ez=f3;kb=nk}
      // para atravessar a cerca, a volta passa pela ponta dela, na linha (da quina afastada, a reta até o outro lado raspava na ponta)
      if(cruza&&livre){wx=ex;wz=ez}
      const c=len+Math.hypot(wx-px,wz-pz)+Math.hypot(tx-wx,tz-wz);if(c<best){best=c;out[0]=wx;out[1]=wz}}}
  const DT=[0,0];
  // ---------- v86: NAVEGAÇÃO. Uma grade (células de NC metros) sobre a janela do mundo, com a classe de cada célula:
  //   0 livre · 1 cerca baixa · 4 muro baixo · 5 muro até 2,45 m (o soldado pula os três, com custo; o infectado não passa)
  //   2 parede ou construção (ninguém passa) · 3 obra da companhia (o soldado não passa; o infectado só à força)
  // O soldado sem linha livre até o destino pede um caminho (A*, esticado em poucos pontos); a âncora da companhia e a de cada
  // pelotão destacado também. Os infectados seguem um campo de distâncias até o soldado mais perto pelos caminhos (refeito aos
  // poucos, a cada segundo e pouco): é assim que acham os portões e as brechas
  const NE=o.navExt===undefined?.2:o.navExt,NT=o.navT||.9,NC=o.navCel||.5,NN=Math.ceil(2*(HM+12)/NC),N0=-(HM+12),NQ=NN*NN,nav=new Uint8Array(NQ),nG=new Float32Array(NQ),nPa=new Int32Array(NQ),nSt=new Uint32Array(NQ),nCl=new Uint32Array(NQ);let nStamp=0,navOrc=0,navCusto=0,navIt=0;
  const NS=[0,2,-1,-1,3,5],NRK=[0,1,5,4,2,3],HPM=262144,HPi=new Int32Array(HPM),HPf=new Float32Array(HPM);let HPn=0;
  const hPush=function(q,f){let i=HPn++;if(i>=HPM){HPn--;return}while(i>0){const pp=(i-1)>>1;if(HPf[pp]<=f)break;HPi[i]=HPi[pp];HPf[i]=HPf[pp];i=pp}HPi[i]=q;HPf[i]=f},
    hPop=function(){const q=HPi[0],n=--HPn;if(n>0){const li=HPi[n],lf=HPf[n];let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&HPf[c+1]<HPf[c])c++;if(HPf[c]>=lf)break;HPi[i]=HPi[c];HPf[i]=HPf[c];i=c}HPi[i]=li;HPf[i]=lf}return q},
    ncx=function(q){return N0+((q%NN)+.5)*NC},ncz=function(q){return N0+(((q/NN)|0)+.5)*NC},navQ=function(x,z){const gx=Math.floor((x-N0)/NC),gz=Math.floor((z-N0)/NC);return gx<0||gz<0||gx>=NN||gz>=NN?-1:gz*NN+gx};
  function navFaz(){nav.fill(0);const cel=function(v){return Math.max(0,Math.min(NN-1,Math.floor((v-N0)/NC)))};for(let k=0;k<obst.length;k++){const b=obst[k];if(Math.abs(b.x)>1e6)continue;
      if(b.r!==undefined){if(b.r<.7)continue;const r=b.r+.15,g0x=cel(b.x-r),g1x=cel(b.x+r),g0z=cel(b.z-r),g1z=cel(b.z+r);
        for(let gz=g0z;gz<=g1z;gz++)for(let gx=g0x;gx<=g1x;gx++){const cx=N0+(gx+.5)*NC-b.x,cz=N0+(gz+.5)*NC-b.z;if(cx*cx+cz*cz<r*r)nav[gz*NN+gx]=2}continue}
      const m=Math.min(b.hx,b.hz),L=Math.max(b.hx,b.hz);if(L<.6)continue;const obra=!!b.gate||(b.hx===1.55&&(b.hz===.5||b.hz===.45)),h=b.h||1.6,t=obra?3:(m>.5||L<1.2)?2:(m<=.16&&h<=1.5)?1:h<=1.45?4:h<=2.45?5:2;
      // a parede fina engorda até fechar a fileira de células e as quinas (nada vaza); ao comprido cresce um palmo, para o vão estreito continuar aberto
      const fino=m<.5,hx=fino&&b.hx<b.hz?Math.max(b.hx+.2,NT*NC):b.hx+(fino?NE:.2),hz=fino&&b.hz<=b.hx?Math.max(b.hz+.2,NT*NC):b.hz+(fino?NE:.2),R=Math.hypot(hx,hz),g0x=cel(b.x-R),g1x=cel(b.x+R),g0z=cel(b.z-R),g1z=cel(b.z+R);
      for(let gz=g0z;gz<=g1z;gz++)for(let gx=g0x;gx<=g1x;gx++){const cx=N0+(gx+.5)*NC-b.x,cz=N0+(gz+.5)*NC-b.z;if(Math.abs(cx*b.c-cz*b.s)<hx&&Math.abs(cx*b.s+cz*b.c)<hz){const q=gz*NN+gx;if(NRK[t]>NRK[nav[q]])nav[q]=t}}}
    navLargura();navSujo=0;S.navV=(S.navV|0)+1}
  // v98: OS GARGALOS. Para cada célula livre, os trechos livres seguidos que a atravessam (de leste a oeste, de norte a sul e
  // nas duas diagonais): onde um deles tem até 3 m é gargalo (portão, porta, beco, o vão entre duas carroças); a beira de um
  // muro comprido não é (ao longo dele o trecho é longo)
  const nEst=new Uint8Array(NQ),nTr=new Uint8Array(NQ),nRes=new Uint8Array(NQ),nResS=new Uint16Array(NQ),nTrL=new Int32Array(MAXS*2+8),nResL=[];let nTrN=0,navTrf=0,nResT=0,nResK=0;const TRW=.35;
  // a conta é feita aos pedaços (umas linhas da grade por passo), para não engasgar quando uma obra muda o mapa; na primeira vez,
  // inteira. Em cada um dos 4 sentidos: na ida, quantas células livres seguidas até aqui (nGA, até 255); na volta, as de depois, e
  // marca em nGF o bit d (o trecho todo tem até 3 m) e o bit 4+d (há ao menos 1,5 m livres para cada lado); no fim, o gargalo
  const GDX=[1,0,1,1],GDZ=[0,1,1,-1],GDL=[1,1,1.4142,1.4142],GPP=[1,0,3,2],nGA=new Uint8Array(NQ),nGF=new Uint8Array(NQ),nGF3=new Uint8Array(NQ),nGB0=new Uint8Array(NN),nGB1=new Uint8Array(NN);let nEJ=-1,nEZ=0,nE1=1,nGB=nGB0,nGC=nGB1;
  function navLargura(){nEJ=0;nEZ=0;nGF.fill(0);nGF3.fill(0);if(nE1){nE1=0;navGargAnda(1e12)}}
  function navGargAnda(orc){while(nEJ>=0&&orc>0){
      if(nEJ<8){const d=nEJ>>1,dx=GDX[d],dz=GDZ[d];
        if(!(nEJ&1)){const z=dz>=0?nEZ:NN-1-nEZ,pz=z-dz,okz=pz>=0&&pz<NN;for(let x=0;x<NN;x++){const q=z*NN+x;if(nav[q]!==0){nGA[q]=0;continue}const px=x-dx,a=okz&&px>=0&&px<NN?nGA[pz*NN+px]+1:1;nGA[q]=a>255?255:a}}
        else{const z=dz>=0?NN-1-nEZ:nEZ,okz=nEZ>0||dz===0,L=GDL[d]*NC,bn=1<<d,bo=16<<d;let run=0;
          for(let x=NN-1;x>=0;x--){const q=z*NN+x;let b=0;if(nav[q]===0){if(dz===0)b=run+1;else{const nx=x+dx;b=okz&&nx>=0&&nx<NN?nGB[nx]+1:1}if(b>255)b=255;const a=nGA[q];
              if(a<255&&b<255){const w=(a+b-1)*L;if(w<=6.01)nGF[q]|=bn;if(w<=3.01)nGF3[q]|=bn}if(Math.min(a,b)*L>=1.5)nGF[q]|=bo}nGC[x]=b;run=b}
          const t=nGB;nGB=nGC;nGC=t}
        orc-=NN;if(++nEZ>=NN){nEZ=0;nEJ++;nGB.fill(0)}}
      else{// gargalo: num dos sentidos o vão tem até 3 m e, no sentido de través, há chão livre dos dois lados (ao menos 1,5 m): é
        // uma passagem entre dois lugares, não o canto entre um muro e uma casa
        const z=nEZ;for(let x=0;x<NN;x++){const q=z*NN+x,f=nGF[q];let g=0;const f3=nGF3[q];for(let d=0;d<4;d++)if(f&(16<<GPP[d])){if(f&(1<<d))g|=2;if(f3&(1<<d))g|=1}nEst[q]=g}
        orc-=NN;if(++nEZ>=NN)nEJ=-1}}}
  // o trânsito de agora: quantos soldados de pé em cada célula de gargalo (refeito a cada passo) e a fila: quantos têm um caminho
  // que ainda vai passar por ela (refeita a cada meio segundo; quem acaba de pedir um caminho entra nela na hora)
  function navTrafego(dt){for(let k=0;k<nTrN;k++)nTr[nTrL[k]]=0;nTrN=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=S_PIN||S.sin[i]||S.sdrv[i]||S.sbrd[i])continue;const q=navQ(S.sx[i],S.sz[i]);if(q<0||!(nEst[q]&1))continue;if(!nTr[q]&&nTrN<nTrL.length)nTrL[nTrN++]=q;if(nTr[q]<250)nTr[q]++}
    nResT-=dt;if(nResT<=0){nResT=.5;for(let k=0;k<nResL.length;k++)nRes[nResL[k]]=0;nResL.length=0;
      for(let i=0;i<S.nS;i++){if(!S.spn[i]||S.ss[i]>=S_PIN||S.sin[i]||S.sdrv[i]||S.sbrd[i])continue;const P=SPa[i];if(!P)continue;if(++nResK>65535){nResS.fill(0);nResK=1}let px=S.sx[i],pz=S.sz[i],L=0;
        for(let k=S.spi[i];k<S.spn[i]&&L<25;k++){const qx=P[k*2],qz=P[k*2+1],d=Math.hypot(qx-px,qz-pz),m=Math.max(1,Math.ceil(d/(NC*.9)));
          for(let j=1;j<=m;j++){const q=navQ(px+(qx-px)*j/m,pz+(qz-pz)*j/m);if(q<0||!(nEst[q]&1)||nResS[q]===nResK)continue;nResS[q]=nResK;if(!nRes[q])nResL.push(q);if(nRes[q]<250)nRes[q]++}L+=d;px=qx;pz=qz}}}}
  // quanto o caminho P (do ponto k0 até n, a partir de x, z) passa por gargalos com gente ou reservados (até uns 25 m)
  function navAperto(x,z,P,k0,n){let s=0,L=0,px=x,pz=z;for(let k=k0;k<n&&L<25;k++){const qx=P[k*2],qz=P[k*2+1],d=Math.hypot(qx-px,qz-pz),m=Math.max(1,Math.ceil(d/(NC*.9)));
      for(let j=1;j<=m;j++){const q=navQ(px+(qx-px)*j/m,pz+(qz-pz)*j/m);if(q>=0&&(nEst[q]&1))s+=nTr[q]+nRes[q]}L+=d;px=qx;pz=qz}return s}
  // reserva a passagem: os gargalos do último caminho achado (o PT, do destino até a saída)
  function navReserva(n){for(let k=0;k<n;k++){const q=PT[k];if(!(nEst[q]&1))continue;if(!nRes[q])nResL.push(q);if(nRes[q]<250)nRes[q]++}}
  // a célula por onde se pode andar mais perto de q (até 5 m): para o soldado (sold) ou para o infectado
  function navPerto(q,sold){if(q<0)return -1;const ok=function(v){return sold?NS[v]>=0:(v===0||v===3)};if(ok(nav[q]))return q;const gx=q%NN,gz=(q/NN)|0,RM=Math.round(5/NC);
    for(let r=1;r<=RM;r++)for(let a=-r;a<=r;a++)for(let sd=0;sd<4;sd++){const x=gx+(sd<2?a:sd===2?-r:r),z=gz+(sd===0?-r:sd===1?r:a);if(x<0||z<0||x>=NN||z>=NN)continue;const pp=z*NN+x;if(ok(nav[pp]))return pp}return -1}
  // linha livre na grade entre dois pontos. md 0: o infectado (só pelo livre); 1: o soldado, que pula cerca e muro; 2: o soldado,
  // mas o muro alto barra (para ele pesar se dá a volta ou se pula)
  function navLos(x0,z0,x1,z1,md){const dx=x1-x0,dz=z1-z0,d=Math.sqrt(dx*dx+dz*dz),n=Math.ceil(d/(.5*NC));for(let k=1;k<n;k++){const q=navQ(x0+dx*k/n,z0+dz*k/n);if(q<0)continue;const v=nav[q];if(v===0)continue;if(md===0||v===2||v===3||(md===2&&v===5))return false}return true}
  const NVX=[1,-1,0,0,1,1,-1,-1],NVZ=[0,0,1,-1,1,-1,1,-1],PT=new Int32Array(8192);let navPTn=0;
  // o caminho do soldado de (x0, z0) a (x1, z1): devolve em out até max pontos (x, z) e quantos são (0 = não há, ou é perto demais)
  function navPath(x0,z0,x1,z1,out,max){const s0=navPerto(navQ(x0,z0),1),g0=navQ(x1,z1),g=navPerto(g0,1);navCusto=1e9;navIt=0;if(s0<0||g<0||s0===g)return 0;
    const gxG=g%NN,gzG=(g/NN)|0,st=++nStamp,LIM=Math.round(30000/(NC*NC));HPn=0;nG[s0]=0;nSt[s0]=st;nPa[s0]=-1;hPush(s0,0);let it=0,ok=false;
    while(HPn>0&&it++<LIM){const q=hPop();if(nCl[q]===st)continue;nCl[q]=st;if(q===g){ok=true;break}const qx=q%NN,qz=(q/NN)|0,gq=nG[q];
      for(let k=0;k<8;k++){const x=qx+NVX[k],z=qz+NVZ[k];if(x<0||z<0||x>=NN||z>=NN)continue;const pp=z*NN+x,c0=NS[nav[pp]];if(c0<0||nCl[pp]===st)continue;if(k>=4&&(NS[nav[qz*NN+x]]<0||NS[nav[z*NN+qx]]<0))continue;
        const c=gq+(k<4?NC:1.4142*NC)+c0+(navTrf&&(nEst[pp]&1)?(nTr[pp]+nRes[pp])*TRW:0);if(nSt[pp]!==st||c<nG[pp]){nG[pp]=c;nSt[pp]=st;nPa[pp]=q;const ex=Math.abs(x-gxG),ez=Math.abs(z-gzG);hPush(pp,c+(ex>ez?ex+.4142*ez:ez+.4142*ex)*NC)}}}
    navIt=it;if(!ok)return 0;navCusto=nG[g];let n=0;for(let q=g;q>=0&&n<8192;q=nPa[q])PT[n++]=q;navPTn=n;
    // estica: de cada ponto, a célula livre mais adiante que se vê; onde o caminho pula um muro, o ponto seguinte é a primeira livre do outro lado
    let m=0,cx=x0,cz=z0,i=n-1;const lim=max||10,LK=Math.round(36/NC);while(i>0&&m<lim){let j=Math.max(0,i-LK),f=-1;for(;j<i;j++){const q=PT[j];if(nav[q]===0&&navLos(cx,cz,ncx(q),ncz(q),2)){f=j;break}}
      if(f<0){f=i-1;while(f>0&&nav[PT[f]]!==0)f--}const q=PT[f];cx=ncx(q);cz=ncz(q);out[m*2]=cx;out[m*2+1]=cz;m++;i=f}
    if(g===g0&&m>0&&i===0){out[(m-1)*2]=x1;out[(m-1)*2+1]=z1}return m}
  S.navPath=function(x0,z0,x1,z1){if(navSujo)navFaz();const o=new Float32Array(40),n=navPath(x0,z0,x1,z1,o,20);return {n:n,custo:navCusto,it:navIt,p:Array.prototype.slice.call(o,0,n*2)}};S.navLos=function(a,b,c,d,md){if(navSujo)navFaz();return navLos(a,b,c,d,md===undefined?2:md)};S.navEm=function(x,z){if(navSujo)navFaz();const q=navQ(x,z);return q<0?-1:nav[q]};S.navDump=function(){if(navSujo)navFaz();return {NN:NN,N0:N0,NC:NC,nav:nav,zF:zF,est:nEst}};
  // a âncora k (0 a 15, a de cada pelotão destacado; 16, a da companhia) a caminho de (gx, gz): devolve em AW o ponto para onde anda agora
  const AP=[],APn=new Uint8Array(17),APi=new Uint8Array(17),APgx=new Float32Array(17),APgz=new Float32Array(17),APt=new Float32Array(17),AW=[0,0];
  function ancVia(k,ax,az,gx,gz,dt){AW[0]=gx;AW[1]=gz;const e2=(gx-ax)*(gx-ax)+(gz-az)*(gz-az);APt[k]-=dt;if(APn[k]&&(e2<1||(gx-APgx[k])*(gx-APgx[k])+(gz-APgz[k])*(gz-APgz[k])>2.25))APn[k]=0;if(!APn[k])APfix[k]=0;
    if(APt[k]<=0){APt[k]=.5;const los=e2<1||navLos(ax,az,gx,gz,2);if(APn[k]){if(los&&!APfix[k])APn[k]=0}else if(!los){if(!AP[k])AP[k]=new Float32Array(32);const n=navPath(ax,az,gx,gz,AP[k],16);if(n){APn[k]=n;APi[k]=0;APgx[k]=gx;APgz[k]=gz}else APt[k]=3}}
    if(APn[k]){let i=APi[k];const P=AP[k];if((P[i*2]-ax)*(P[i*2]-ax)+(P[i*2+1]-az)*(P[i*2+1]-az)<.3){if(++APi[k]>=APn[k]){APn[k]=0;return AW}i=APi[k]}AW[0]=P[i*2];AW[1]=P[i*2+1]}return AW}
  // o campo dos infectados: passos de célula até o soldado mais perto, pelos caminhos; atravessar uma obra da companhia custa 25 m
  const zF=new Uint16Array(NQ).fill(65535),zFn=new Uint16Array(NQ),zQ=new Int32Array(NQ+4096),zQ2=new Int32Array(NQ),zD2=new Uint16Array(NQ),ZW=Math.round(25/NC);let zJob=0,zH=0,zT=0,zH2=0,zT2=0,zEsp=0;S.zFv=0;
  // a célula livre mais perto de (x, z), do lado dele: para quem está encostado num muro (a célula dele é a do muro)
  function navLado(x,z,F){let q=navQ(x,z);if(q<0)return -1;if(F?F[q]<65535:nav[q]===0)return q;let b=-1,bd=1e9;const gx=q%NN,gz=(q/NN)|0;for(let k=0;k<8;k++){const xx=gx+NVX[k],zz=gz+NVZ[k];if(xx<0||zz<0||xx>=NN||zz>=NN)continue;const pp=zz*NN+xx;if(F?F[pp]>=65535:nav[pp]!==0)continue;
      const ex=ncx(pp)-x,ez=ncz(pp)-z,e=ex*ex+ez*ez;if(e<bd){bd=e;b=pp}}return b}
  const zX=new Uint16Array(NQ),zXL=[];
  function zCampoIni(){zFn.fill(65535);zH=zT=zH2=zT2=0;const PEND=[],poe=function(x,z,off){const q=navLado(x,z,null);if(q<0)return;if(off>0){PEND.push([off,q]);return}if(zFn[q]!==0&&zT<NQ+4096){zFn[q]=0;zQ[zT++]=q}},
      cheio=function(d){const fx=d.x+d.nx*1.15,fz=d.z+d.nz*1.15;let n=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=Z_DYING||S.zin[i])continue;const ex=S.zx[i]-fx,ez=S.zz[i]-fz;if(ex*ex+ez*ez<25)n++}return n<5?0:Math.min(400,20*(n-4))};
    // as fontes: cada soldado de pé; os que estão dentro de uma casa contam pelas portas dela
    for(let i=0;i<S.nS;i++){if(S.ss[i]>=S_PIN)continue;if(S.sin[i]){const h=S.H[S.sin[i]-1];if(h&&h._zv!==S.time){h._zv=S.time;for(let k=0;k<h.d.length;k++){const d=h.d[k];poe(d.x+d.nx*1.15,d.z+d.nz*1.15,S.zvolta?cheio(d):0)}}continue}poe(S.sx[i],S.sz[i],0)}
    for(let k=0;k<zXL.length;k++)zX[zXL[k]]=0;zXL.length=0;
    if(S.zvolta){const conta=function(x,z){let n=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=Z_DYING||S.zin[i])continue;const ex=S.zx[i]-x,ez=S.zz[i]-z;if(ex*ex+ez*ez<49)n++}return n},
        marca=function(x,z,r,n){if(n<=8)return;const ext=Math.min(600,Math.round(6*(n-8)/NC));for(let a=-r;a<=r;a+=NC*.5)for(let b=-r;b<=r;b+=NC*.5){const q=navQ(x+a,z+b);if(q>=0&&nav[q]===3&&!zX[q]){zX[q]=ext;zXL.push(q)}}};
      for(let k=0;k<S.portoes.length;k++){const g=S.portoes[k];if(g.hp>0)marca(g.x,g.z,g.hx+1,conta(g.x,g.z))}
      for(let k=0;k<S.works.length;k++){const w=S.works[k];if((w[3]===0||w[3]===3)&&w[4]>0)marca(w[0],w[1],2.6,conta(w[0],w[1]))}}
    PEND.sort(function(a,b){return a[0]-b[0]});for(let k=0;k<PEND.length&&zT2<NQ;k++){zQ2[zT2]=PEND[k][1];zD2[zT2]=PEND[k][0];zT2++}
    zJob=(zT||zT2)?1:0;if(!zJob){zF.fill(65535);S.zFv++}}
  function zCampoAnda(lim){let it=0;while(it++<lim){let q,d;if(zH<zT&&(zH2>=zT2||zFn[zQ[zH]]<=zD2[zH2])){q=zQ[zH++];d=zFn[q]}else if(zH2<zT2){q=zQ2[zH2];d=zD2[zH2];zH2++;if(zFn[q]<=d)continue;zFn[q]=d}else{zF.set(zFn);zJob=0;S.zFv++;return}
      if(d>=60000)continue;const qx=q%NN,qz=(q/NN)|0;for(let k=0;k<8;k++){const x=qx+NVX[k],z=qz+NVZ[k];if(x<0||z<0||x>=NN||z>=NN)continue;const pp=z*NN+x,v=nav[pp];if(v!==0&&v!==3)continue;if(k>=4){const a=nav[qz*NN+x],b=nav[z*NN+qx];if((a!==0&&a!==3)||(b!==0&&b!==3))continue}
        if(v===3){const nd=Math.min(64000,d+ZW+zX[pp]);if(zFn[pp]>nd&&zT2<NQ){zQ2[zT2]=pp;zD2[zT2]=nd;zT2++}}else if(zFn[pp]>d+1&&zT<NQ+4096){zFn[pp]=d+1;zQ[zT++]=pp}}}}
  // o infectado em q desce o campo uns três metros (para onde andar); devolve a célula, ou -1 se não há por onde
  const ZDS=Math.max(2,Math.round(3/NC));
  function zDesce(q){let c=q,cf=zF[q];for(let st=0;st<ZDS;st++){let b=-1,bf=cf;const cx=c%NN,cz=(c/NN)|0;for(let k=0;k<8;k++){const x=cx+NVX[k],z=cz+NVZ[k];if(x<0||z<0||x>=NN||z>=NN)continue;const pp=z*NN+x,v=nav[pp];if(v!==0&&v!==3)continue;
        if(k>=4){const a=nav[cz*NN+x],b2=nav[z*NN+cx];if((a!==0&&a!==3)||(b2!==0&&b2!==3))continue}if(zF[pp]<bf){bf=zF[pp];b=pp}}if(b<0)break;c=b;cf=bf}return c===q?-1:c}
  function zDesceV(q,x,z){let c=q,cf=zF[q],v=-1;for(let st=0;st<ZDS+2;st++){let b=-1,bf=cf;const cx=c%NN,cz=(c/NN)|0;for(let k=0;k<8;k++){const xx=cx+NVX[k],zz=cz+NVZ[k];if(xx<0||zz<0||xx>=NN||zz>=NN)continue;const pp=zz*NN+xx,w=nav[pp];if(w!==0&&w!==3)continue;
        if(k>=4){const a=nav[cz*NN+xx],b2=nav[zz*NN+cx];if((a!==0&&a!==3)||(b2!==0&&b2!==3))continue}if(zF[pp]<bf){bf=zF[pp];b=pp}}if(b<0)break;c=b;cf=bf;if(navLos(x,z,ncx(c),ncz(c),0))v=c;else if(v>=0)break}return v>=0?v:zDesce(q)}
  S.zCampo=function(x,z){const q=navLado(x,z,zF);return q<0?-1:zF[q]*NC};
  // um colega ao lado, a caminho do mesmo lugar, já tem o caminho: o soldado i aproveita-o (uma companhia inteira não pede 100 caminhos iguais)
  const SPa=[];for(let i=0;i<MAXS;i++)SPa.push(null);S.spa=SPa;
  function navCola(i,sx,sz,tx,tz){for(let j=0;j<S.nS;j++){if(j===i||!S.spn[j]||S.spi[j]>=S.spn[j])continue;const ax=S.sx[j]-sx,az=S.sz[j]-sz;if(ax*ax+az*az>20)continue;const bx=S.spgx[j]-tx,bz=S.spgz[j]-tz;if(bx*bx+bz*bz>30)continue;
      const k0=S.spi[j],A=SPa[j],ke=(S.spn[j]-1)*2;if(!navLos(sx,sz,A[k0*2],A[k0*2+1],2))continue;if(!navLos(A[ke],A[ke+1],tx,tz,2))continue;if(navAperto(sx,sz,A,k0,S.spn[j])>=24)continue;if(!SPa[i])SPa[i]=new Float32Array(24);const B=SPa[i];let n=0;for(let k=k0;k<S.spn[j];k++){B[n*2]=A[k*2];B[n*2+1]=A[k*2+1];n++}S.spn[i]=n;S.spi[i]=0;S.spgx[i]=tx;S.spgz[i]=tz;return true}return false}
  // ---------- casas onde se pode entrar: por fora valem como um bloco (o obstáculo 'ob'); quem tem a marca da casa (sin, zin)
  // passa pela porta aberta e, lá dentro, esbarra nas paredes (retângulos no quadro da casa, com os vãos das portas)
  function mkHouse(c,id){const h={id:id,key:c.key,x:c.x,z:c.z,c:Math.cos(c.ry),s:Math.sin(c.ry),hx:c.L/2,hz:c.D/2,E:c.E||.28,ob:c.ob,open:c.ruina?1:0,looted:0,lt:0,loot:c.loot,nome:c.nome,d:[],jw:[],walls:[],slots:[]};
    const e=h.E/2;c.portas.forEach(function(q){const lx=(q.x-h.x)*h.c-(q.z-h.z)*h.s,lz=(q.x-h.x)*h.s+(q.z-h.z)*h.c,nlx=q.nx*h.c-q.nz*h.s,nlz=q.nx*h.s+q.nz*h.c;h.d.push({x:q.x,z:q.z,nx:q.nx,nz:q.nz,w:q.w,lx:lx,lz:lz,ax:Math.abs(nlx)>.5?1:0,sg:(Math.abs(nlx)>.5?nlx:nlz)>0?1:-1,open:c.ruina||q.sem?1:0,busy:-1})});
    // v83: as JANELAS do térreo: vãos fechados (portadas) que os infectados quebram à pancada (aí entram por eles) e que quem
    // está dentro reforça com tábuas (S.tabuas, um suprimento cada); os soldados não passam por elas
    if(!c.ruina&&c.portas.length)(c.janelas||[]).forEach(function(q){if(q.alto||q.set||h.jw.length>=20)return;const lx=(q.x-h.x)*h.c-(q.z-h.z)*h.s,lz=(q.x-h.x)*h.s+(q.z-h.z)*h.c,nlx=q.nx*h.c-q.nz*h.s,nlz=q.nx*h.s+q.nz*h.c,ax=Math.abs(nlx)>.5?1:0,sg=(ax?nlx:nlz)>0?1:-1,u=ax?lz:lx;
      if(h.d.concat(h.jw).some(function(d){return d.ax===ax&&d.sg===sg&&Math.abs((ax?d.lz:d.lx)-u)<(d.w+.8)/2+.25}))return;
      h.jw.push({x:q.x,z:q.z,nx:q.nx,nz:q.nz,w:.8,lx:lx,lz:lz,ax:ax,sg:sg,open:0,busy:-1,jan:1,hp:JAN_HP,tab:0,que:0})});
    // as quatro paredes: eixo (0 = ao longo de x, na frente e atrás; 1 = ao longo de z, nas pontas), lado e os pedaços entre as portas
    [[0,1],[0,-1],[1,1],[1,-1]].forEach(function(w){const len=w[0]?h.hz:h.hx,pos=w[1]*((w[0]?h.hx:h.hz)-e),cuts=[-len];h.d.concat(h.jw).forEach(function(d,k){if(d.ax===(w[0]?1:0)&&d.sg===w[1]){const u=w[0]?d.lz:d.lx;cuts.push(u-d.w/2,u+d.w/2);d.wall={a:w[0],p:pos,u0:u-d.w/2,u1:u+d.w/2}}});cuts.push(len);cuts.sort(function(a,b){return a-b});
      for(let k=0;k<cuts.length;k+=2)if(cuts[k+1]-cuts[k]>.02)h.walls.push({a:w[0],p:pos,u0:cuts[k],u1:cuts[k+1]})});
    [[-.22,.14],[.22,.14],[-.22,-.18],[.22,-.18]].forEach(function(q){const lx=q[0]*c.L,lz=q[1]*c.D;h.slots.push([h.x+h.c*lx+h.s*lz,h.z-h.s*lx+h.c*lz])});
    // v66: os postos de quem ocupa a casa: um por janela, meio metro para dentro da parede, de frente para fora (os de cima só com
    // escada); as portas aguentam 30 pancadas antes de ceder
    h.andar=c.andar&&c.esc?1:0;h.esc=c.esc||null;h.posts=[];(c.janelas||[]).forEach(function(j){if(j.alto&&!h.andar)return;const k=e+.42;h.posts.push({x:j.x-j.nx*k,z:j.z-j.nz*k,f:Math.atan2(j.nx,j.nz),alto:j.alto?1:0})});
    h.d.forEach(function(d){d.hp=30;d.que=0});h.nJan=h.posts.length;
    // v105.1: os CORREDORES (celeiros e estábulos com recheio): quem revista fica no vão da porta principal, junto das paredes
    if(c.corr&&h.d.length){h.corr=1;const d0=h.d[0],zf=h.hz-1.1;h.slots=[[d0.lx-.9,zf],[d0.lx+.9,zf],[d0.lx-.9,-zf],[d0.lx+.9,-zf]].map(function(q){return [h.x+h.c*q[0]+h.s*q[1],h.z-h.s*q[0]+h.c*q[1]]})}
    if(S.garRes&&h.posts.length&&h.d.length){const d0=h.d[0],nR=Math.min(4,Math.floor(h.hx*h.hz*4/12));h.slots.forEach(function(q,k){if(k<nR)h.posts.push({x:q[0],z:q[1],f:Math.atan2(d0.x-q[0],d0.z-q[1]),alto:0,res:1})})}
    return h}
  const hmem=new Map();(o.casas||[]).forEach(function(c,id){S.H.push(mkHouse(c,id))});
  // v58: a janela do mundo andou (dx, dz): tudo o que tem posição recua isso, entram os obstáculos e as casas da janela nova
  // (já nas coordenadas novas). As casas já vistas guardam o estado (portas abertas, revistada); as obras da companhia ficam;
  // os infectados que ficaram para trás saem de cena. Devolve os números das casas que aparecem pela primeira vez.
  S.janela=function(dx,dz,ob,casas,half){if(half&&half<=HM){HALF=half;S.HALF=half}const sh=function(A,d){for(let i=0;i<A.length;i++)A[i]-=d};
    [[S.sx,S.sz],[S.slx,S.slz],[S.trx,S.trz],[S.eox,S.eoz],[S.sbx,S.sbz],[S.zx,S.zz],[S.zix,S.ziz],[S.cx,S.cz],[S.secx,S.secz],[S.sax,S.saz],[S.px,S.pz],[S.ptx,S.ptz]].forEach(function(p){if(p[0]){sh(p[0],dx);sh(p[1],dz)}});S.sdt.fill(0);S.zdt.fill(0);S.pdt.fill(0);
    S.gx-=dx;S.gz-=dz;S.ax-=dx;S.az-=dz;if(S.ccx!==undefined){S.ccx-=dx;S.ccz-=dz}if(S.goal){S.goal[0]-=dx;S.goal[1]-=dz}S.works.forEach(function(w){w[0]-=dx;w[1]-=dz});S.band.forEach(function(b){b.x-=dx;b.z-=dz});S.slow.forEach(function(b){b.x-=dx;b.z-=dz});if(S.guns)S.guns.forEach(function(g){g.x-=dx;g.z-=dz});
    obst.length=0;for(let k=0;k<ob.length;k++)obst.push(ob[k]);for(let k=0;k<S.works.length;k++){const w=S.works[k];if(w[3]===0)obst.push({x:w[0],z:w[1],hx:1.55,hz:.5,ry:w[2]});else if(w[3]===3)obst.push({x:w[0],z:w[1],hx:1.55,hz:.45,ry:w[2]})}
    portoesIni(dx,dz);for(let i=0;i<ogrid.length;i++)ogrid[i]=null;for(let k=0;k<obst.length;k++)oAdd(k);setFaz();S.spn.fill(0);APn.fill(0);zF.fill(65535);zJob=0;zEsp=0;
    const old=S.H,aqui=new Map(),map=new Int16Array(old.length+1),novas=[];old.forEach(function(h,i){if(!h.key)return;aqui.set(h.key,i);hmem.set(h.key,{open:h.open,looted:h.looted,lt:h.lt,d:h.d.map(function(d){return [d.open,d.busy,d.hp,d.que]}),jw:h.jw.map(function(d){return [d.open,d.hp,d.tab]})})});S.H=[];
    casas.forEach(function(c,id){const h=mkHouse(c,id),m=c.key?hmem.get(c.key):null,fica=m&&aqui.has(c.key);if(m){h.open=m.open;h.looted=m.looted;h.lt=m.lt;h.d.forEach(function(d,k){if(m.d[k]){d.open=m.d[k][0];d.busy=fica?m.d[k][1]:-1;if(m.d[k][2]!==undefined){d.hp=m.d[k][2];d.que=m.d[k][3]}}});if(m.jw)h.jw.forEach(function(d,k){if(m.jw[k]){d.open=m.jw[k][0];d.hp=m.jw[k][1];d.tab=m.jw[k][2]}});if(fica)map[aqui.get(c.key)+1]=id+1}else novas.push(id);S.H.push(h)});
    for(let i=0;i<S.nC;i++)if(S.cin[i]){S.cin[i]=map[S.cin[i]];if(!S.cin[i])S.cup[i]=0}
    for(let i=0;i<S.nS;i++){if(S.sin[i])S.sin[i]=map[S.sin[i]];if(S.shs[i]>=0){const k=map[S.shs[i]+1]-1;S.shs[i]=k;if(k<0){S.sown[i]=0;S.sgar[i]=0;S.sup[i]=0}}}
    for(let i=0;i<S.nZ;i++)if(S.zdr[i]){const q=S.zdr[i]-1,k=map[(q>>5)+1];S.zdr[i]=k?((k-1)*32+(q&31)+1):0;if(!k&&S.zs[i]===Z_ATK&&S.ztg[i]===-1000){S.zs[i]=Z_CHASE;S.ztg[i]=-1;S.zth[i]=0}}
    const lim=HALF+72;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=Z_DEAD)continue;let out=Math.abs(S.zx[i])>lim||Math.abs(S.zz[i])>lim;if(S.zin[i]){const k=map[S.zin[i]];if(k)S.zin[i]=k;else out=true}
      if(out){S.zs[i]=Z_DEAD;S.zin[i]=0;S.zfree.push(i)}}
    for(let p=0;p<S.nP;p++)if(S.ps[p]!==P_DEAD&&(Math.abs(S.px[p])>lim||Math.abs(S.pz[p])>lim)){S.ps[p]=P_DEAD;S.pk[p]=0}
    for(let i=0;i<S.nS;i++){if(S.stg[i]>=0&&S.zs[S.stg[i]]>=Z_DEAD)S.stg[i]=-1;if(S.sgz[i]>=0&&S.zs[S.sgz[i]]>=Z_DEAD)S.sgz[i]=-1}
    return novas};
  let LX=0,LZ=0;const loc=function(h,x,z){LX=(x-h.x)*h.c-(z-h.z)*h.s;LZ=(x-h.x)*h.s+(z-h.z)*h.c};
  const inside=function(h,x,z){loc(h,x,z);return Math.abs(LX)<h.hx-h.E-.02&&Math.abs(LZ)<h.hz-h.E-.02};
  function pushWalls(h,X,Z,i,rad){loc(h,X[i],Z[i]);let lx=LX,lz=LZ,hit=false;const e=h.E/2;const one=function(w){const cu=(w.u0+w.u1)/2,hu=(w.u1-w.u0)/2,du=(w.a?lz:lx)-cu,dp=(w.a?lx:lz)-w.p,ou=hu+rad-Math.abs(du),op=e+rad-Math.abs(dp);if(ou<=0||op<=0)return;hit=true;
      if(op<ou){const v=w.p+(dp<0?-1:1)*(e+rad);if(w.a)lx=v;else lz=v}else{const v=cu+(du<0?-1:1)*(hu+rad);if(w.a)lz=v;else lx=v}};
    for(let k=0;k<h.walls.length;k++)one(h.walls[k]);for(let k=0;k<h.d.length;k++)if(!h.d[k].open&&h.d[k].wall)one(h.d[k].wall);for(let k=0;k<h.jw.length;k++){const w=h.jw[k];if(w.wall&&(!w.open||X!==S.zx))one(w.wall)}
    if(hit){X[i]=h.x+h.c*lx+h.s*lz;Z[i]=h.z-h.s*lx+h.c*lz}}
  function corrWp(h,x,z,px,pz,out){loc(h,px,pz);const plx=LX,plz=LZ;loc(h,x,z);const lx=LX,lz=LZ;if(Math.abs(lz-plz)<.35){out[0]=px;out[1]=pz;return}
    let xc=lx,bd=1e9;for(let k=0;k<h.d.length;k++){const d=h.d[k];if(d.ax)continue;const e=Math.abs(d.lx-lx);if(e<bd){bd=e;xc=d.lx}}if(bd>1.3)xc=lx;
    out[0]=h.x+h.c*xc+h.s*plz;out[1]=h.z-h.s*xc+h.c*plz}
  function doorOf(h,x,z,zw){let b=null,bd=1e9;for(let k=0;k<h.d.length;k++){const d=h.d[k];if(!d.open)continue;const e=(d.x-x)*(d.x-x)+(d.z-z)*(d.z-z);if(e<bd){bd=e;b=d}}
    if(zw)for(let k=0;k<h.jw.length;k++){const d=h.jw[k];if(!d.open)continue;const e=(d.x-x)*(d.x-x)+(d.z-z)*(d.z-z);if(e<bd){bd=e;b=d}}return b}
  // entrar: de fora, vai ao ponto diante da porta; alinhado com ela, ganha a marca e atravessa; dentro, segue para (tx, tz)
  function goIn(h,x,z,tx,tz,FL,i,out){if(inside(h,x,z)){FL[i]=h.id+1;out[0]=tx;out[1]=tz;return true}const d=doorOf(h,x,z,FL===S.zin);if(!d)return false;const ex=x-d.x,ez=z-d.z,sd=ex*d.nx+ez*d.nz,lat=Math.abs(-ex*d.nz+ez*d.nx);
    if(lat<.26&&sd<1.5&&sd>-1.6){FL[i]=h.id+1;out[0]=d.x-d.nx*1.0;out[1]=d.z-d.nz*1.0}else{FL[i]=0;out[0]=d.x+d.nx*1.15;out[1]=d.z+d.nz*1.15}return true}
  // sair: vai ao ponto de dentro da porta, atravessa e, um metro fora, perde a marca (devolve falso quando já saiu)
  function goOut(h,x,z,FL,i,out){const d=doorOf(h,x,z,FL===S.zin);if(!d)return false;if(h.corr&&!d.ax&&inside(h,x,z)&&Math.abs(LX-d.lx)>.6){out[0]=h.x+h.c*d.lx+h.s*LZ;out[1]=h.z-h.s*d.lx+h.c*LZ;return true}const ex=x-d.x,ez=z-d.z,sd=ex*d.nx+ez*d.nz,lat=Math.abs(-ex*d.nz+ez*d.nx);if(sd>1.0&&!inside(h,x,z)){FL[i]=0;return false}
    if(lat<.26&&sd>-1.3){out[0]=d.x+d.nx*1.5;out[1]=d.z+d.nz*1.5}else{out[0]=d.x-d.nx*1.0;out[1]=d.z-d.nz*1.0}return true}
  // ordem de revistar a casa h: o homem escolhido, ou até quatro dos mais próximos da porta (da seção escolhida ou da companhia)
  S.search=function(hi){const h=S.H[hi];if(!h||h.looted)return 0;let n=0;const take=function(i,k){S.shs[i]=hi;S.sst[i]=0;S.sdr[i]=k;S.sown[i]=1;S.sbk[i]=-1;S.sdt[i]=0;n++};
    const near=function(i){let b=0,bd=1e9;for(let k=0;k<h.d.length;k++){const d=h.d[k],e=Math.hypot(d.x-S.sx[i],d.z-S.sz[i]);if(e<bd){bd=e;b=k}}return [b,bd]};
    if(S.man>=0&&up(S.man)&&!S.sdrv[S.man]&&!S.sbrd[S.man]){take(S.man,near(S.man)[0]);return 1}
    const C=[];for(let i=0;i<S.nS;i++){const k=S.kind[i],st=S.ss[i];if(!up(i)||S.sown[i]||S.sdrv[i]||S.sbrd[i]||S.shs[i]>=0||(k!==K_FUZ&&k!==K_SGT&&k!==K_PIO)||(st!==S_FORM&&st!==S_LOAD&&st!==S_GUARD&&st!==S_AIM))continue;if(S.sel>=0&&S.sec[i]!==S.sel)continue;const q=near(i);C.push([q[1]-(k===K_PIO?6:0),i,q[0]])}
    C.sort(function(a,b){return a[0]-b[0]});for(let q=0;q<Math.min(4,C.length);q++)take(C[q][1],C[q][2]);if(n)S.reslot();return n};
  // a casa em cujo chão (ou parede) está o ponto (x, z), ou -1
  S.houseAt=function(x,z){for(let k=0;k<S.H.length;k++){const h=S.H[k];loc(h,x,z);if(Math.abs(LX)<h.hx+.2&&Math.abs(LZ)<h.hz+.2)return k}return -1};
  function leaveParty(i){S.shs[i]=-1;S.sst[i]=0;S.sown[i]=0;S.sgar[i]=0;S.sup[i]=0;S._re=1}
  // v66: OCUPAR A CASA hi: o homem escolhido, ou os mais perto dela (da seção escolhida ou da companhia), um por janela livre, até
  // dez; os do andar de cima primeiro. Entram pela porta (arrombando-a, se for preciso), cada um vai para a sua janela e fica
  S.garrison=function(hi){const h=S.H[hi];if(!h||!h.posts.length||h.d.length===0)return 0;const usado=new Uint8Array(h.posts.length);
    for(let i=0;i<S.nS;i++)if(S.sgar[i]&&S.shs[i]===hi&&up(i))usado[S.spost[i]]=1;
    const livres=[];h.posts.forEach(function(p,k){if(!usado[k])livres.push(k)});livres.sort(function(a,b){return (h.posts[a].res?1:0)-(h.posts[b].res?1:0)||h.posts[b].alto-h.posts[a].alto||a-b});
    const N=Math.min(S.garMax||10,livres.length);if(!N)return 0;let n=0;
    const near=function(i){let b=0,bd=1e9;for(let k=0;k<h.d.length;k++){const d=h.d[k],e=Math.hypot(d.x-S.sx[i],d.z-S.sz[i]);if(e<bd){bd=e;b=k}}return b};
    const take=function(i){S.shs[i]=hi;S.sst[i]=0;S.sdr[i]=near(i);S.sown[i]=1;S.sbk[i]=-1;S.sdt[i]=0;S.satk[i]=-1;S.sgar[i]=1;S.spost[i]=livres[n];S.sup[i]=0;n++};
    if(S.man>=0&&up(S.man)&&!S.sdrv[S.man]&&!S.sbrd[S.man]&&S.shs[S.man]<0){take(S.man);S.reslot();return 1}
    const C=[];for(let i=0;i<S.nS;i++){const k=S.kind[i],st=S.ss[i];if(!up(i)||S.sown[i]||S.sdrv[i]||S.sbrd[i]||S.shs[i]>=0||(k!==K_FUZ&&k!==K_SGT)||(st!==S_FORM&&st!==S_LOAD&&st!==S_GUARD&&st!==S_AIM))continue;if(S.sel>=0&&S.sec[i]!==S.sel)continue;C.push([Math.hypot(h.x-S.sx[i],h.z-S.sz[i]),i])}
    C.sort(function(a,b){return a[0]-b[0]});for(let q=0;q<C.length&&n<N;q++)take(C[q][1]);if(n)S.reslot();return n};
  // a guarnição da casa hi (ou de todas, hi = -1) sai: quem está dentro desce, abre a porta e volta à fila
  S.garrisonSec=function(hi,sec){let n=0;for(let i=0;i<S.nS;i++)if(S.sgar[i]&&S.shs[i]===hi&&up(i)&&(sec<0||S.sec[i]===sec))n++;return n};
  S.garrisonLivres=function(hi){const h=S.H[hi];if(!h)return 0;let n=h.posts.length;for(let i=0;i<S.nS;i++)if(S.sgar[i]&&S.shs[i]===hi&&up(i))n--;return Math.max(0,n)};
  function reservaSobe(){for(let hi=0;hi<S.H.length;hi++){const h=S.H[hi];if(!h.nJan||h.posts.length===h.nJan)continue;let usado=null,r=-1;for(let i=0;i<S.nS;i++){if(!S.sgar[i]||S.shs[i]!==hi||!up(i))continue;if(!usado)usado=new Uint8Array(h.posts.length);usado[S.spost[i]]=1;const p=h.posts[S.spost[i]];if(p&&p.res&&S.sin[i]&&r<0)r=i}
      if(r<0)continue;for(let k=0;k<h.nJan;k++)if(!usado[k]){S.spost[r]=k;if(S.sst[r]===2)S.sst[r]=1;break}}}
  S.ungarrison=function(hi,sec){let n=0;for(let i=0;i<S.nS;i++){if(!S.sgar[i]||S.shs[i]<0||(hi>=0&&S.shs[i]!==hi)||(sec>=0&&S.sec[i]!==sec))continue;n++;if(S.sin[i]){S.sst[i]=3;abrePorta(S.H[S.shs[i]],i)}else leaveParty(i)}if(n)S.reslot();return n};
  // quantos guardam a casa hi
  S.garrisonN=function(hi){let n=0;for(let i=0;i<S.nS;i++)if(S.sgar[i]&&S.shs[i]===hi&&up(i))n++;return n};
  // v83: TÁBUAS NAS JANELAS da casa hi: cada janela do térreo ainda sem tábuas gasta um suprimento e ganha TAB_HP pancadas (a
  // quebrada volta a fechar). É preciso ter alguém dentro. so = só contar. Devolve quantas (−1 sem janelas, −2 ninguém dentro)
  S.tabuas=function(hi,so,forca){const h=S.H[hi];if(!h||!h.jw.length)return -1;let gente=forca?1:0;for(let i=0;i<S.nS;i++)if(S.sin[i]===hi+1&&up(i)){gente=1;break}if(!gente&&!so)return -2;let n=0;
    for(let k=0;k<h.jw.length;k++){const w=h.jw[k];if(w.tab)continue;if(so){n++;continue}if(S.food<=0)break;S.food--;w.tab=1;w.hp=(w.open?0:w.hp)+TAB_HP;w.open=0;w.que=0;S.events.push([53,w.x,w.z,hi,k]);n++}return n};
  // a porta por onde se sai: se estão todas fechadas, quem sai abre a mais perto dele
  function abrePorta(h,i){if(!h||h.d.some(function(d){return d.open}))return;let b=-1,bd=1e9;for(let k=0;k<h.d.length;k++){const d=h.d[k],e=Math.hypot(d.x-S.sx[i],d.z-S.sz[i]);if(e<bd){bd=e;b=k}}if(b<0)return;h.d[b].open=1;h.open=1;S.events.push([12,h.id,b,1])}
  // ---------- criar
  S.board=function(i,w){if(i<0||!up(i)||S.sdrv[i])return false;S.sbrd[i]=w+1;S.sown[i]=1;S.satk[i]=-1;return true};
  S.addSoldier=function(x,z,sec,kind){const i=S.nS++;kind=kind||0;S.sx[i]=S.slx[i]=x;S.sz[i]=S.slz[i]=z;S.sf[i]=S.slf[i]=PI;S.ss[i]=S_FORM;S.sec[i]=sec;S.kind[i]=kind;S.shp[i]=CLS[kind].hp;S.sld[i]=CLS[kind].gun?1:0;S.sth[i]=rnd();S.stg[i]=-1;S.sgz[i]=-1;S.srs[i]=-1;S.sby[i]=-1;S.sbk[i]=-1;S.shs[i]=-1;S.sin[i]=0;S.sfo[i]=1;S.swd[i]=0;S.sme[i]=0;S.sal[i]=0;S.sfg[i]=0;S.sls[i]=0;S.svt[i]=0;S.sjy[i]=0;S.smw[i]=0;S.sia[i]=rnd()*.5;S.tky[i]=0;S.sph[i]=rnd()*6;
    if(kind===K_CAP)S.cap=i;S.sfc[i]=kind;S.sec8[i]=sec;if(sec>=S.nSec)S.nSec=sec+1;
    // nome e sobrenome sem repetir a dupla; idade conforme o posto; o primeiro fuzileiro de cada seção é o cabo
    let a,b,t=0;do{a=Math.floor(rnd()*NOMES.length);b=Math.floor(rnd()*SOBRENOMES.length);t++}while(t<40&&(S._nm[a*256+b]||b===CAP_SN));if(kind===K_CAP){a=CAP_N;b=CAP_SN}S._nm[a*256+b]=1;S.snm[i]=a;S.ssn[i]=b;S.sor[i]=kind===K_CAP?CAP_T:Math.floor(rnd()*TERRAS.length);
    const cabo=kind===K_FUZ&&sec>=0&&!S._cb[sec];if(cabo)S._cb[sec]=1;S.srk[i]=kind===K_CAP?4:kind===K_BAN||kind===K_BN2?3:kind===K_SGT?2:cabo?1:kind===K_TAM?5:kind===K_CIR?6:0;
    const A=kind===K_CAP?[26,40]:kind===K_BAN||kind===K_BN2?[17,21]:kind===K_SGT?[27,44]:kind===K_TAM?[16,22]:kind===K_CIR?[25,46]:kind===K_PIO?[25,41]:cabo?[23,36]:[18,37];S.sage[i]=A[0]+Math.floor(rnd()*rnd()*(A[1]-A[0]+1)*1.6)%(A[1]-A[0]+1);S.syr[i]=Math.max(kind===K_BAN?0:1,Math.min(S.sage[i]-(kind===K_TAM?13:16),Math.floor(rnd()*(S.srk[i]===2||S.srk[i]===4?14:9))+(S.srk[i]?3:0)));if(kind===K_CAP){S.sage[i]=34;S.syr[i]=16}return i};
  S._nm={};S._cb={};
  // v66: um soldado de outro exército entra na companhia (fuzileiro para o jogo, com a figura e o nome da terra dele): francês
  // (nac 1) ou prussiano (nac 2); rk 2 = sargento (ou Unteroffizier). Vai para o último pelotão (sec8 depois das oito seções)
  S.recruit=function(x,z,f,set,nac,rk,o){if(S.nS>=MAXS)return -1;o=o||{};const i=S.addSoldier(x,z,o.sec8||7+nac,o.kind||K_FUZ),NM=nac===1?NOMES_FR:nac===2?NOMES_PR:NOMES,SN=nac===1?SOBRENOMES_FR:nac===2?SOBRENOMES_PR:SOBRENOMES,TR=nac===1?TERRAS_FR:nac===2?TERRAS_PR:TERRAS;S.srif[i]=o.rif?1:0;if(o.fc!==undefined)S.sfc[i]=o.fc;   // v81: fc = de que classe são os golpes dele (1 = sabre de oficial)
    let a,b,t=0;do{a=Math.floor(rnd()*NM.length);b=Math.floor(rnd()*SN.length);t++}while(t<40&&S._nm[nac*65536+a*256+b]);S._nm[nac*65536+a*256+b]=1;
    S.snm[i]=a;S.ssn[i]=b;S.sor[i]=Math.floor(rnd()*TR.length);S.sset[i]=set;S.snac[i]=nac;S.srk[i]=rk||0;S.sf[i]=S.slf[i]=f||0;S.sage[i]=(rk?26:19)+Math.floor(rnd()*rnd()*16);S.syr[i]=Math.max(1,Math.min(S.sage[i]-17,(rk?5:1)+Math.floor(rnd()*6)));
    if(S.nSec<1)S.nSec=1;S.setDiv(S.div||2);S._re=1;return i};
  // passo do infectado: lento, comum ou rápido (fast = quanto dos rápidos há no bando, de 0 a 1)
  S.addZombie=function(x,z,type,state,fast,viral){const i=S.addZombie0(x,z,type,state,fast,viral);if(i>=0)ZUP[i]=0;return i};
  S.addZombie0=function(x,z,type,state,fast,viral){const i=S.zfree.length?S.zfree.pop():(S.nZ<MAXZ?S.nZ++:-1);if(i<0)return -1;S.zx[i]=x;S.zz[i]=z;S.zf[i]=rnd()*TAU;S.zs[i]=state||Z_IDLE;S.zt[i]=rnd()*4;S.ztype[i]=type|0;S.ztg[i]=-1;
    const r=rnd(),pf=fast?.6:.24;S.zsp[i]=r<pf?2.2+rnd()*.8:r<pf+.3?.55+rnd()*.25:.95+rnd()*.5;S.zph[i]=rnd()*TAU;S.zit[i]=0;S.zth[i]=rnd()*1.5;S.zc[i]=-1;S.zq[i]=0;S.zdt[i]=0;S.zin[i]=0;S.zv[i]=viral?1:0;S.zly[i]=0;S.zsur[i]=0;if(S.zmb){S.zmb[i]=-1;S.zpl[i]=0;S.zrt[i]=0;S.zpt[i]=0;S.zpn[i]=0}if(viral)S.zsp[i]=3.6+rnd()*.6;S.zgT[i]=0;S.zgD[i]=0;if(S.zsb){S.zsb[i]=0;S.zass[i]=0}S.zgr[i]=(S.pgr>0&&!viral&&state!==Z_EAT&&S.ngr<(S.ngrMax||3)&&rnd()<S.pgr)?1:0;if(S.zgr[i]){S.ngr++;S.zsp[i]=Math.min(S.zsp[i],1.3)}return i};
  S.addCorpse=function(x,z,f,set,kind,meat,pose){if(S.nC>=MAXC)return -1;const i=S.nC++;S.csrc[i]=0;S.cin[i]=0;S.cup[i]=0;S.cx[i]=x;S.cz[i]=z;S.cf[i]=f;S.cset[i]=set;S.ckind[i]=kind;S.cmeat[i]=meat||0;S.cpose[i]=pose||12;S.camm[i]=(S.setMus&&S.setMus[set]&&kind)?2+Math.floor(rnd()*4):0;return i};
  // v84: A IA DE CADA SOLDADO. Traços de nascença (saem do nome, da idade e dos anos de serviço: os mesmos a cada jogo): tfo fôlego,
  // tmi mira (-1..1), tne nervo (0..1), tpa passo, tre demora em reagir, tdr falta de treino de fileira. Estado: sfo fôlego agora
  // (1 cheio), swd sem fôlego, sme medo (0..1), sal alerta (s), sfg corre para os colegas, sls luta até o fim. E o pulo de cercas
  // e muros: svt tempo que falta, sjy altura do corpo no ar (para o desenho)
  Object.assign(S,{tfo:F32(MAXS),tmi:F32(MAXS),tne:F32(MAXS),tpa:F32(MAXS),tre:F32(MAXS),tdr:F32(MAXS),tky:I32(MAXS),sfo:F32(MAXS),swd:U8(MAXS),sme:F32(MAXS),sal:F32(MAXS),sfg:U8(MAXS),sls:U8(MAXS),slsT:F32(MAXS),sia:F32(MAXS),
    spn:U8(MAXS),spi:U8(MAXS),spgx:F32(MAXS),spgz:F32(MAXS),spt:F32(MAXS),znt:F32(MAXZ),zpr:U8(MAXZ),navOn:o.nav===undefined?1:o.nav,
    smt:F32(MAXS),sfm0:U8(MAXS),smw:F32(MAXS),svt:F32(MAXS),svd:F32(MAXS),svx0:F32(MAXS),svz0:F32(MAXS),svx:F32(MAXS),svz:F32(MAXS),svh:F32(MAXS),sjy:F32(MAXS),iaOn:o.ia===undefined?1:o.ia});
  const hsh=function(a,b){const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
  function tr(i){const K=S.kind[i],key=(S.snm[i]*131+S.ssn[i])*101+S.sage[i]+1+K*7919;if(S.tky[i]===key)return;S.tky[i]=key;const a=S.snm[i]*7+S.ssn[i]*13+1,yr=Math.min(8,S.syr[i]||0),age=S.sage[i]||24;
    S.tfo[i]=Math.max(.72,Math.min(1.3,1.12-(age-22)*.011+(hsh(a,1)-.5)*.3));S.tmi[i]=Math.max(-1,Math.min(1,(hsh(a,2)-.5)*1.7+yr*.05-.12));
    S.tne[i]=K===K_CAP?.95:Math.max(.15,Math.min(.95,.3+yr*.045+(hsh(a,3)-.5)*.45+(K===K_SGT?.25:K===K_BAN||K===K_BN2?.15:0)));
    S.tpa[i]=(hsh(a,4)-.5)*.08;S.tre[i]=hsh(a,5)*.42;S.tdr[i]=Math.max(.55,Math.min(1.25,1.25-yr*.09))}
  S.traco=function(i){tr(i);return [S.tfo[i],S.tmi[i],S.tne[i]]};
  const up=function(i){return S.ss[i]<S_PIN};
  // quanto a mira dele vale agora: o jeito de nascença, o medo (a mão treme) e a falta de fôlego
  const mira=function(i){return S.iaOn?(1+.2*S.tmi[i])*(1-.3*S.sme[i])*(S.swd[i]?.85:1)*(1+.08*S.svet[i])*(S.sinf[i]===2?.85:1):1};
  // um companheiro caiu: quem está a menos de 7 m leva o susto (os de nervo firme, pouco)
  function choque(i){if(!S.iaOn)return;const x=S.sx[i],z=S.sz[i];for(let j=0;j<S.nS;j++){if(j===i||S.ss[j]>=S_PIN)continue;const dx=S.sx[j]-x,dz=S.sz[j]-z;if(dx*dx+dz*dz<49)S.sme[j]=Math.min(1,S.sme[j]+.16*(1.2-S.tne[j]))}}
  // PENSAR (duas vezes por segundo, cada um na sua vez): conta os infectados e os colegas em volta, acerta o medo, avisa os
  // vizinhos, e decide: encurralado, luta até o fim; isolado e em perigo, larga a ordem e corre para os colegas
  function pensa(i,K){const x=S.sx[i],z=S.sz[i],st=S.ss[i];let n3=0,n9=0,dm=1e9;
    {const r=Math.ceil(9/CELL),gx=((x-G0)/CELL)|0,gz=((z-G0)/CELL)|0,hi=S.sin[i];for(let a=Math.max(0,gz-r);a<=Math.min(GN-1,gz+r);a++)for(let b=Math.max(0,gx-r);b<=Math.min(GN-1,gx+r);b++)for(let q=head[a*GN+b];q>=0;q=next[q]){if(S.zs[q]>=Z_DYING||(S.zin[q]&&S.zin[q]!==hi))continue;
        const dx=S.zx[q]-x,dz=S.zz[q]-z,d2=dx*dx+dz*dz;if(d2<81){n9++;if(d2<9)n3++;if(d2<dm)dm=d2}}}
    let c5=0,lead=0,sm=0,bnd=0;for(let j=0;j<S.nS;j++){if(j===i||S.ss[j]>=S_PIN)continue;const dx=S.sx[j]-x,dz=S.sz[j]-z,d2=dx*dx+dz*dz;if(d2>196)continue;const kj=S.kind[j];if(kj===K_CAP||(kj===K_SGT&&d2<81)||((kj===K_BAN||kj===K_BN2)&&d2<144))lead=1;if(kj===K_BAN||kj===K_BN2)bnd=1;
      if(d2<25){c5++;sm+=S.sme[j];if(dm<36&&d2<16&&S.sal[j]<2)S.sal[j]=2}}
    if(dm<36)S.sal[i]=2.5;
    const hpM=CLS[K].hp;let raw=Math.min(1,n3*.2+(n9-n3)*.045)+(hpM-S.shp[i])/hpM*.25+(c5===0?.22:c5===1?.1:c5>=4?-.12:0)-(lead?.15:0)-(bnd?.06:0)+(S.band.length?.1*Math.min(2,S.band.length):0)+.04*Math.min(3,S.bperd)+(S.sinf[i]===2?.08:0)-(S.sdrum[i]?.05:0)-(S.sin[i]?(S.sup[i]>=1?.3:.2):0);
    raw=Math.max(0,Math.min(1,raw))*(1.35-Math.min(.95,S.tne[i]+.1*S.svet[i]));if(c5)raw=raw*.8+.2*sm/c5;const m=S.sme[i];S.sme[i]=Math.max(0,Math.min(1,m+(raw-m)*(raw>m?.5:.12)));
    const enc=c5<=1&&(n3>=3||st===S_GRAB);if(enc){if(!S.sls[i]){S.sls[i]=1;S.events.push([57,x,z,i,2])}S.slsT[i]=3}else if(S.sls[i]){S.slsT[i]-=.45;if(S.slsT[i]<=0)S.sls[i]=0}
    if(!enc&&!S.sfg[i]&&K!==K_CAP&&c5<=1&&(n3>=1||n9>=3)&&(S.sme[i]>.3+.35*S.tne[i]||(n9>=3&&apertado(i,x,z)))&&!S.sin[i]&&S.shs[i]<0&&!S.sdrv[i]&&!S.sbrd[i]&&st<S_PIN&&st!==S_GRAB&&st!==S_DRAG&&st!==S_HEAL&&S.svt[i]<=0){const ex=S.ax-x,ez=S.az-z;
      if(ex*ex+ez*ez>144&&S.alive>3){S.sfg[i]=1;S.satk[i]=-1;if(S.sown[i]){S.sown[i]=0;S.sbk[i]=-1;if(st===S_BUILD)S.ss[i]=S_FORM;S._re=1}S.events.push([57,x,z,i,1])}}
    if(S.sfg[i]){const ex=S.slx[i]-x,ez=S.slz[i]-z;if(c5>=3||ex*ex+ez*ez<9)S.sfg[i]=0}}
  // v90: em menor número de verdade? Conta os infectados a até 9 m que chegam nele (sem muro, sebe ou casa no meio)
  function apertado(i,x,z){let n=0;const r=Math.ceil(9/CELL),gx=((x-G0)/CELL)|0,gz=((z-G0)/CELL)|0,hi=S.sin[i];
    for(let a=Math.max(0,gz-r);a<=Math.min(GN-1,gz+r);a++)for(let b=Math.max(0,gx-r);b<=Math.min(GN-1,gx+r);b++)for(let q=head[a*GN+b];q>=0;q=next[q]){if(S.zs[q]>=Z_DYING||(S.zin[q]&&S.zin[q]!==hi))continue;
      const dx=S.zx[q]-x,dz=S.zz[q]-z;if(dx*dx+dz*dz<81&&!muroEntre(x,z,S.zx[q],S.zz[q]))n++}return n>=4||(n>=3&&!S.sld[i])}
  // PULAR a cerca (fácil) ou o muro (difícil) que barra o caminho, quando o destino está do outro lado e a volta é longa.
  // Sebes altas, muros de mais de 2,4 m, casas e as obras da companhia não se pulam
  function pula(i,hb,fx,fz){const b=obst[hb];if(!b||b.r!==undefined)return false;const lg=b.hz<=b.hx,m=lg?b.hz:b.hx,L=lg?b.hx:b.hz,h=b.h||1.6;if(L<1.2||m>.5||(b.hx===1.55&&(b.hz===.5||b.hz===.45)))return false;
    const tipo=m<=.16&&h<=1.5?1:h<=1.45?2:h<=2.45?3:0;if(!tipo)return false;const ex=S.sx[i]-b.x,ez=S.sz[i]-b.z,la=lg?ex*b.c-ez*b.s:ex*b.s+ez*b.c,lt=lg?ex*b.s+ez*b.c:ex*b.c-ez*b.s,gx=fx-b.x,gz=fz-b.z,gt=lg?gx*b.s+gz*b.c:gx*b.c-gz*b.s;
    if(lt*gt>=0||Math.abs(gt)<m+.2||Math.abs(la)>L-.25||2*(L-Math.abs(la))<(tipo===1?2.5:tipo===2?5:10))return false;const nt=(lt<0?1:-1)*(m+.45);let X,Z;if(lg){X=b.x+la*b.c+nt*b.s;Z=b.z-la*b.s+nt*b.c}else{X=b.x+nt*b.c+la*b.s;Z=b.z-nt*b.s+la*b.c}
    if(hitAt(X,Z,.3,hb)>=0)return false;const T=tipo===1?.7:tipo===2?1.3:2.3+rnd()+(rnd()<.25?1.4:0);S.svt[i]=T;S.svd[i]=T;S.svx0[i]=S.sx[i];S.svz0[i]=S.sz[i];S.svx[i]=X;S.svz[i]=Z;S.svh[i]=tipo===1?Math.min(1,h*.8):h+.05;S.sdt[i]=0;S.events.push([56,S.sx[i],S.sz[i],i,tipo]);return true}
  // ---------- formação (v54). Três coisas separadas, para a companhia não se embolar:
  //  1) arranjo: o lugar de cada seção em relação à âncora (spu, spv, srot) e de cada homem em relação à seção (sou, sov);
  //  2) atribuição: quem vai para qual vaga, sempre pela posição em que cada um já está — quem está à frente fica na
  //     primeira fileira, quem está à esquerda fica à esquerda — para ninguém cruzar a frente de ninguém;
  //  3) âncora: o centro da formação anda em passo de marcha até o destino e espera quando os homens ficam para trás;
  //     as vagas andam com ele, e a companhia marcha como um corpo só.
  S.amv=0;S.samv=U8(16);S.ahd=0;S.atr=0;S.shd=F32(16);S.str=U8(16);S.sflf=U8(MAXS);S.sfh=F32(MAXS);S.sfz=F32(MAXS).fill(9);S.eon=U8(MAXS);S.eox=F32(MAXS);S.eoz=F32(MAXS);S.eof=F32(MAXS);S.sstk=F32(MAXS);S.sside=U8(MAXS);S.srif=U8(MAXS);S.rifSec=-1;S.guns=[];S.satk=I32(MAXS,-1);S.skl=new Uint16Array(MAXS);S.sinf=U8(MAXS);S.sinT=F32(MAXS);S.sinN=F32(MAXS);S.sinD=F32(MAXS);S.scau=U8(MAXS);S.svira=U8(MAXS);S.smc=U8(MAXS);S.smcN=U8(MAXS);S.svet=U8(MAXS);S.saq=I32(MAXS,-1);S.saqT=F32(MAXS);S.ssaq=U8(MAXS);S.sbnd=U8(MAXS);S.band=[];S.bperd=0;S.pmord=.2;S.pmordP=.55;S.pcau1=.75;S.pcau2=.2;S.setMus=null;S.camm=U8(MAXC);S.zgr=U8(MAXZ);S.zgT=F32(MAXZ);S.zgD=U8(MAXZ);S.ngr=0;S.pgr=0;S.grR=90;S.sage=U8(MAXS);S.snm=U8(MAXS);S.ssn=U8(MAXS);S.sor=U8(MAXS);S.syr=U8(MAXS);S.srk=U8(MAXS);
  const SOU=S.sou=F32(MAXS),SOV=S.sov=F32(MAXS),SCX=F32(16),SCZ=F32(16),SFX=F32(16),SFZ=F32(16),SFF=F32(16);S.ranks=2;S.ax=0;S.az=0;S.sax=F32(16);S.saz=F32(16);S.spu=F32(16);S.spv=F32(16);S.srot=F32(16);
  function secN(){const c=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];let mx=1;for(let i=0;i<S.nS;i++)if(S.sec[i]>=0&&up(i)&&!S.sown[i]&&S.kind[i]!==K_SGT)c[S.sec[i]]++;for(let k=0;k<S.nSec;k++)if(c[k]>mx)mx=c[k];return mx}
  function secNk(k){let n=0;for(let i=0;i<S.nS;i++)if(S.sec[i]===k&&up(i)&&!S.sown[i]&&S.kind[i]!==K_SGT)n++;return n}
function files(col,s){const mx=secN(),rk=(s!==undefined&&s>=0&&S.sfil[s])||(col?S.ranks:Math.max(S.ranks,S.rkFit||0));return col?Math.min(mx,rk+1):Math.max(1,Math.ceil((s!==undefined&&s>=0?secNk(s):mx)/rk))}
  S.secW=function(s){if(s!==undefined&&s>=0)return files(false,s)*FILE+.45;let m=0,t=0;for(let k=0;k<S.nSec;k++)if(!S.secOwn[k]){m++;t+=files(false,k)*FILE+.45}return m?t/m:files(false)*FILE+.45};
  function secAssign(s,f,col){const F=fwd(f),Rx=F[1],Rz=-F[0],w=files(col,s),L=[],SG=[];
    for(let i=0;i<S.nS;i++){if(S.sec[i]!==s||!up(i)||S.sown[i])continue;S.sqm[i]=0;if(S.kind[i]===K_SGT){SG.push([i,S.sx[i]*Rx+S.sz[i]*Rz]);continue}L.push([i,S.sx[i]*Rx+S.sz[i]*Rz,S.sx[i]*F[0]+S.sz[i]*F[1]])}
    L.sort(function(a,b){return b[2]-a[2]||a[0]-b[0]});const n=L.length,nr=Math.ceil(n/w);
    for(let r=0;r<nr;r++){const row=L.slice(r*w,Math.min(n,(r+1)*w));row.sort(function(a,b){return a[1]-b[1]||a[0]-b[0]});const c=row.length;for(let k=0;k<c;k++){const i=row[k][0];SOU[i]=(k-(c-1)/2)*FILE;SOV[i]=-r*RANK}}
    SG.sort(function(a,b){return a[1]-b[1]||a[0]-b[0]});const ns=SG.length;
    // na linha, espalhados atrás da largura toda; na coluna (estreita), em grade logo atrás
    if(w*FILE>=ns*1.1){const sp=Math.min(3.2,w*FILE/Math.max(1,ns));for(let k=0;k<ns;k++){const g=SG[k][0];SOU[g]=(k-(ns-1)/2)*sp;SOV[g]=-(nr+.3)*RANK}}
    else{const cs=Math.max(1,Math.min(ns,w));for(let k=0;k<ns;k++){const g=SG[k][0],cc=Math.min(cs,ns-Math.floor(k/cs)*cs);SOU[g]=(k%cs-(cc-1)/2)*FILE;SOV[g]=-(nr+.3+Math.floor(k/cs))*RANK}}}
  // v77: o quadrado de um pelotão só: os homens dele em quatro faces em volta da âncora do pelotão, cada face para fora
  function secSquare(s){const L=[],c=secCen(s,[0,0]),Fw=fwd(S.secf[s]),Rw=[Fw[1],-Fw[0]];
    for(let i=0;i<S.nS;i++){if(S.sec[i]!==s||!up(i)||S.sown[i])continue;const dx=S.sx[i]-c[0],dz=S.sz[i]-c[1];L.push([i,Math.atan2(dx*Rw[0]+dz*Rw[1],dx*Fw[0]+dz*Fw[1])])}
    L.sort(function(a,b){return ((a[1]+PI*2.25)%(PI*2))-((b[1]+PI*2.25)%(PI*2))||a[0]-b[0]});
    const M=L.length,rk=S.sfil[s]||S.ranks,per=Math.ceil(M/4),fw=Math.max(1,Math.ceil(per/rk)),a=Math.max(fw*FILE/2+.9,rk*RANK+1.4);let j=0;
    for(let q=0;q<4&&j<M;q++){const rot=-q*PI/2,cnt=Math.min(per,M-j),cs=Math.cos(rot),sn=Math.sin(rot);
      for(let k=0;k<cnt;k++,j++){const i=L[j][0],r=Math.floor(k/fw),cc=Math.min(fw,cnt-r*fw),u=(k%fw-(cc-1)/2)*FILE*(q===1||q===2?-1:1),v=a-r*RANK;SOU[i]=v*sn+u*cs;SOV[i]=v*cs-u*sn;S.srt[i]=rot;S.sqm[i]=0}}}
  function secCen(s,o){let x=0,z=0,n=0;for(let i=0;i<S.nS;i++){if(S.sec[i]!==s||!up(i)||S.sown[i])continue;x+=S.sx[i];z+=S.sz[i];n++}o[0]=n?x/n:S.ax;o[1]=n?z/n:S.az;return o}
  function ownSec(s){if(S.secOwn[s])return;const c=secCen(s,[0,0]);S.sax[s]=S.secx[s]=c[0];S.saz[s]=S.secz[s]=c[1];S.secf[s]=wrap(S.gf+S.srot[s]);S.secOwn[s]=1}
  // v91: o rasto de cada âncora (0..15 os pelotões, 16 a companhia): pontos a cada 0,5 m, o mais novo em TRH; trAt dá o ponto (e o
  // rumo, para a frente) à distância s atrás da âncora, seguindo o rasto (para lá do fim, em linha reta)
  const TN=256,TRX=S.trx=F32(34*TN),TRZ=S.trz=F32(34*TN),TRH=new Int32Array(34),TRL=new Int32Array(34),TQ=new Float32Array(4),TCC=new Uint8Array(17),TRR=new Uint8Array(17);S.cobra=o.cobra===undefined?1:o.cobra;S.ctr=1;
  function trReset(a,x,z,f){const F=fwd(f),b=a*TN;TRH[a]=0;TRL[a]=TN;for(let k=0;k<TN;k++){TRX[b+k]=x-F[0]*.5*k;TRZ[b+k]=z-F[1]*.5*k}}
  function trAnda(a,x,z,f){if(!TRL[a]){trReset(a,x,z,f);return}const b=a*TN;let h=TRH[a],px=TRX[b+h],pz=TRZ[b+h],d=Math.hypot(x-px,z-pz);if(d>3){trReset(a,x,z,f);return}
    while(d>=.5){const nx=px+(x-px)/d*.5,nz=pz+(z-pz)/d*.5;h=(h+TN-1)%TN;TRX[b+h]=nx;TRZ[b+h]=nz;px=nx;pz=nz;d=Math.hypot(x-px,z-pz)}TRH[a]=h}
  function trAt(a,ax,az,s,out){const b=a*TN,h=TRH[a],L=TRL[a],px=TRX[b+h],pz=TRZ[b+h],d0=Math.hypot(ax-px,az-pz);
    if(d0>=.05&&s<=d0){const ux=(ax-px)/d0,uz=(az-pz)/d0;out[0]=ax-ux*s;out[1]=az-uz*s;out[2]=ux;out[3]=uz;return out}
    const e=d0<.05?0:d0,r=(s-e)/.5,k=Math.max(0,Math.min(L-2,Math.floor(r))),t=r-k,i0=b+(h+k)%TN,i1=b+(h+k+1)%TN;let dx=TRX[i0]-TRX[i1],dz=TRZ[i0]-TRZ[i1];const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
    out[0]=TRX[i0]-dx*t*.5;out[1]=TRZ[i0]-dz*t*.5;out[2]=dx;out[3]=dz;return out}
  // v101: O GIRO. GFW: a companhia está girando; GFC: a frente dela agora (a do desenho das vagas; S.gf é a frente pedida); GFR: o
  // raio do giro (meia frente). SFW, SFC, SFR: o mesmo para cada pelotão com ordem própria. PJT: a fração da reta da âncora à vaga
  // que fica deste lado do muro (1: a vaga inteira); pjK: o passo (para refazer a conta de 4 em 4 passos)
  let GFW=0,GFC=0,GFR=10,pjK=0;const SFW=new Uint8Array(16),SFC=new Float32Array(16),SFR=new Float32Array(16).fill(5),PJT=new Float32Array(MAXS).fill(1),PJF=new Uint8Array(MAXS);
  S.giro=function(){return {gfw:GFW,gfc:GFC,gf:S.gf}};
  function secLinha(k){const sf=S.sform[k];return sf===1||(sf===0&&S.form==='linha')}
  // a vaga de i vem do rastro (a coluna que segue a cabeça, como cobra)
  function rastroDe(i){const ks=S.sec[i];return ks<0?!!TCC[16]&&!S.eon[i]:!!(S.secOwn[ks]?TCC[ks]:TCC[16])&&!(S.sqm[i]&&!S.secOwn[ks])}
  // gira a frente atual para a pedida. Andando, no máximo no passo da âncora (a ponta de dentro nunca anda para trás: o giro é
  // pelo meio, e a âncora vai para a frente pelo menos tão depressa quanto a ponta de dentro voltaria); parada (ou quase chegando),
  // a ponta de fora a 0,95 m/s
  function giroW(R,a,gx,gz,ax,az){const v=Math.hypot(AVX[a],AVZ[a]),anda=Math.hypot(gx-ax,gz-az)>1.2&&v>.15;return Math.min(1.2,(anda?Math.min(.95,v):.95)/R)}
  function giro(dt){if(GFW){if(S.form!=='linha'){GFW=0}else{const d=wrap(S.gf-GFC),w=giroW(GFR,16,S.gx,S.gz,S.ax,S.az)*dt;if(Math.abs(d)<=w){GFC=S.gf;GFW=0}else GFC=wrap(GFC+(d>0?w:-w))}}
    for(let k=0;k<S.nSec;k++)if(SFW[k]){if(!S.secOwn[k]||!secLinha(k)){SFW[k]=0;continue}const d=wrap(S.secf[k]-SFC[k]),w=giroW(SFR[k],k,S.secx[k],S.secz[k],S.sax[k],S.saz[k])*dt;if(Math.abs(d)<=w)SFW[k]=0;else SFC[k]=wrap(SFC[k]+(d>0?w:-w))}}
  // a vaga de i (já posta em S.slx, S.slz) vista da referência (rx, rz) da formação. Se o caminho que ele segue até ela é muito
  // mais comprido que a reta (a vaga caiu do outro lado de um muro comprido, dentro de um cercado: ele ia dar a volta toda), PJF
  // liga: enquanto a reta da âncora à vaga passar por parede, a vaga vem para o lado da âncora, encostada no que estiver no meio.
  // Atrás de uma casa pequena, não (dar a volta nela é o natural: a linha se abre em volta e se fecha do outro lado)
  function vagaLado(i,rx,rz){if(SDA[i]||S.sown[i]||S.shs[i]>=0){PJF[i]=0;return}const q0=navQ(rx,rz);if(q0<0||nav[q0]!==0){PJF[i]=0;return}const sx=S.slx[i],sz=S.slz[i],dx=sx-rx,dz=sz-rz,L=Math.sqrt(dx*dx+dz*dz);if(L<1){PJF[i]=0;return}
    if(((i+pjK)&3)===0){if(!PJF[i]&&S.spn[i]&&SPa[i]){const P=SPa[i];let px=S.sx[i],pz=S.sz[i],Lc=0;for(let k=S.spi[i];k<S.spn[i];k++){Lc+=Math.hypot(P[k*2]-px,P[k*2+1]-pz);px=P[k*2];pz=P[k*2+1]}Lc+=Math.hypot(S.spgx[i]-px,S.spgz[i]-pz);
        if(Lc>1.6*Math.hypot(S.spgx[i]-S.sx[i],S.spgz[i]-S.sz[i])+6)PJF[i]=1}
      if(PJF[i]){if(navLos(rx,rz,sx,sz,2))PJF[i]=0;else{let a=0,b=1;for(let it=0;it<7;it++){const m=(a+b)/2;if(navLos(rx,rz,rx+dx*m,rz+dz*m,2))a=m;else b=m}PJT[i]=Math.max(0,a-.35/L)}}}
    if(PJF[i]){const t=PJT[i];S.slx[i]=rx+dx*t;S.slz[i]=rz+dz*t;if(S.spn[i]){S.spn[i]=0;S.spt[i]=0}}}
  function place(){pjK++;const GC=GFW?GFC:S.gf,F=fwd(GC),Rx=F[1],Rz=-F[0],cc=TCC[16];for(let k=0;k<S.nSec;k++){let f;if(S.secOwn[k]){SCX[k]=S.sax[k];SCZ[k]=S.saz[k];f=SFW[k]?SFC[k]:S.secf[k]}else if(cc){trAt(16,S.ax,S.az,-S.spv[k],TQ);SCX[k]=TQ[0]+TQ[3]*S.spu[k];SCZ[k]=TQ[1]-TQ[2]*S.spu[k];f=Math.atan2(TQ[2],TQ[3])+S.srot[k]}else{SCX[k]=S.ax+Rx*S.spu[k]+F[0]*S.spv[k];SCZ[k]=S.az+Rz*S.spu[k]+F[1]*S.spv[k];f=GC+S.srot[k]}SFF[k]=f;SFX[k]=Math.sin(f);SFZ[k]=Math.cos(f)}
    for(let i=0;i<S.nS;i++){if(!up(i)||S.sown[i])continue;const k=S.sec[i];if(k<0&&S.eon[i]){S.slx[i]=S.eox[i];S.slz[i]=S.eoz[i];S.slf[i]=S.eof[i]}else if(cc&&k<0){trAt(16,S.ax,S.az,-SOV[i],TQ);S.slx[i]=TQ[0]+TQ[3]*SOU[i];S.slz[i]=TQ[1]-TQ[2]*SOU[i];S.slf[i]=Math.atan2(TQ[2],TQ[3])}
      else if((S.secOwn[k]?TCC[k]:cc)&&!(S.sqm[i]&&!S.secOwn[k])){const so=S.secOwn[k];trAt(so?k:16,so?S.sax[k]:S.ax,so?S.saz[k]:S.az,so?-SOV[i]:-(S.spv[k]+SOV[i]),TQ);const u=SOU[i]+(so?0:S.spu[k]);S.slx[i]=TQ[0]+TQ[3]*u;S.slz[i]=TQ[1]-TQ[2]*u;S.slf[i]=Math.atan2(TQ[2],TQ[3])}
      else if(k<0||(S.sqm[i]&&!S.secOwn[k])){S.slx[i]=S.ax+Rx*SOU[i]+F[0]*SOV[i];S.slz[i]=S.az+Rz*SOU[i]+F[1]*SOV[i];S.slf[i]=GC+(k<0?0:S.srt[i]);vagaLado(i,S.ax,S.az)}
      else{S.slx[i]=SCX[k]+SFZ[k]*SOU[i]+SFX[k]*SOV[i];S.slz[i]=SCZ[k]-SFX[k]*SOU[i]+SFZ[k]*SOV[i];S.slf[i]=SFF[k]+(S.secOwn[k]&&S.sform[k]===3?S.srt[i]:0);if(S.secOwn[k])vagaLado(i,S.sax[k],S.saz[k]);else vagaLado(i,S.ax,S.az)}
      {const po=S.shs[i]<0&&pushOut(S.slx,S.slz,i,.3,-2)>=0;SPU[i]=po||PJF[i]?1:0}}}
  S.reslot=function(){const n=S.nSec,f=GFW?GFC:S.gf,F=fwd(f),Rx=F[1],Rz=-F[0],col=S.form==='coluna',W=S.secW(),own=[],c=[0,0];
    for(let k=0;k<n;k++)if(S.secOwn[k]){const sf=S.sform[k];if(sf===3)secSquare(k);else secAssign(k,SFW[k]?SFC[k]:S.secf[k],sf?sf===2:col)}else{secCen(k,c);own.push([k,(c[0]-S.ax)*Rx+(c[1]-S.az)*Rz,(c[0]-S.ax)*F[0]+(c[1]-S.az)*F[1]])}
    const m=own.length,P=[];let back=Math.max(S.ranks,S.form==='linha'?S.rkFit||0:0)*RANK+1.5;
    if(S.form==='linha'){own.sort(function(a,b){return a[1]-b[1]||a[0]-b[0]});let tot=0;const ws=[];for(let k=0;k<m;k++){const w=files(false,own[k][0])*FILE+.45;ws.push(w);tot+=w}let acc=-tot/2;for(let k=0;k<m;k++){P.push([acc+ws[k]/2,0,0]);acc+=ws[k]}}
    else if(col){const dp=(Math.ceil(secN()/files(true))+1.6)*RANK;for(let k=0;k<m;k++)P.push([0,-k*dp,0]);back=m*dp+.5;own.sort(function(a,b){return b[2]-a[2]||a[0]-b[0]})}
    else{// v64: quadrado oco com todos os homens das seções presas, repartido em quatro faces; cada pelotão num arco seguido
      const L=[],Fw=fwd(f),Rw=[Fw[1],-Fw[0]];for(let i=0;i<S.nS;i++){const sk=S.sec[i];if(sk<0||!up(i)||S.sown[i]||S.secOwn[sk])continue;const dx=S.sx[i]-S.ax,dz=S.sz[i]-S.az;
        L.push([i,sk,Math.atan2(dx*Rw[0]+dz*Rw[1],dx*Fw[0]+dz*Fw[1])])}
      // em volta, no sentido do relógio a partir da frente: cada pelotão começa onde o anterior parou; dentro dele, pelo ângulo
      L.sort(function(a,b){return a[1]-b[1]||((a[2]+PI*2.25)%(PI*2))-((b[2]+PI*2.25)%(PI*2))||a[0]-b[0]});
      const M=L.length,per=Math.ceil(M/4),fw=Math.max(1,Math.ceil(per/S.ranks)),a=Math.max(fw*FILE/2+1.4,S.ranks*RANK+3.4);let j=0;
      for(let q=0;q<4&&j<M;q++){const rot=-q*PI/2,c=Math.min(per,M-j),cs=Math.cos(rot),sn=Math.sin(rot),nr=Math.ceil(c/fw);
        for(let k=0;k<c;k++,j++){const i=L[j][0],r=Math.floor(k/fw),cc=Math.min(fw,c-r*fw),u=(k%fw-(cc-1)/2)*FILE*(q===1||q===2?-1:1),v=a-r*RANK;
          SOU[i]=v*sn+u*cs;SOV[i]=v*cs-u*sn;S.srt[i]=rot;S.sqm[i]=1}}
      back=0;for(let k=0;k<m;k++)P.push([0,0,0])}
    for(let k=0;k<m;k++){const q=own[k][0];S.spu[q]=P[k][0];S.spv[q]=P[k][1];S.srot[q]=P[k][2];if(S.form!=='quadrado')secAssign(q,f+P[k][2],col)}
    // o estado-maior: o capitão logo atrás do meio da linha, com a bandeira e o tambor; os pioneiros nas pontas e o cirurgião
    // mais atrás (na coluna, o capitão vai ao lado da cabeça e os outros na cauda; no quadrado, todos dentro)
    const fm=S.form,b=back,T=fm==='quadrado'?[[0,.9],[-.7,-.3],[1.5,-.5],[0,-1.7],[-2.2,0],[2.2,0],[.7,-.3]]:fm==='coluna'?[[2.1,-.6],[-.7,-b],[1.9,-b-.4],[0,-b-2.6],[-1.2,-b-1.3],[1.2,-b-1.3],[.7,-b]]:[[0,-b],[-.7,-b-1.1],[2,-b-1.3],[0,-b-5],[-4.5,-b-.3],[4.5,-b-.3],[.7,-b-1.1]],KO=[K_CAP,K_BAN,K_TAM,K_CIR,K_PIO,K_PIO,K_BN2];let pk=0;
    for(let i=0;i<S.nS;i++){if(S.sec[i]>=0||!up(i)||S.sown[i])continue;let q=KO.indexOf(S.kind[i]);if(S.kind[i]===K_PIO){q=4+(pk++%2)}if(q<0)q=3;SOU[i]=T[q][0];SOV[i]=T[q][1]}
    place()};
  // a âncora anda para o destino; a fração de homens formados que já está na vaga dita o passo (com três quartos no lugar,
  // marcha cheia; com a companhia desfeita, quase parada, à espera)

  // v99: O DESFILE (veja o rel/p99_sim.py). DFon: o desfile da âncora a (0 a 15, o pelotão; 16, a companhia) está ligado; DFk:
  // quantas filas; DFc: quanto o meio do vão fica para o lado do caminho da âncora; DFsd: o desvio para a direita (dois sentidos no
  // mesmo vão); DFex, DFez: um metro depois do vão; DFdx, DFdz: o sentido da passagem; DFmx, DFmz: o meio do vão; DFsh: quanto a
  // coluna já andou sozinha (âncora parada depois do vão); DFr: o espaço entre as fileiras; DFxx, DFxz: a saída do vão; DFgx,
  // DFgz: o destino quando ligou (outra ordem desliga); SDA: o desfile de que o soldado faz parte (a+1; 0, nenhum); SDR, SDF: a
  // fileira e a fila dele na coluna
  const DFT=17,DFon=new Uint8Array(17),DFk=new Uint8Array(17),DFc=new Float32Array(17),DFsd=new Float32Array(17),DFex=new Float32Array(17),DFez=new Float32Array(17),DFdx=new Float32Array(17),DFdz=new Float32Array(17),
    DFmx=new Float32Array(17),DFmz=new Float32Array(17),DFxx=new Float32Array(17),DFxz=new Float32Array(17),DFsh=new Float32Array(17),DFr=new Float32Array(17).fill(.64),DFt=new Float32Array(17),DFgx=new Float32Array(17),DFgz=new Float32Array(17),DFlx=new Float32Array(17),DFlz=new Float32Array(17),
    SDA=new Uint8Array(MAXS),SDR=new Uint16Array(MAXS),SDF=new Uint8Array(MAXS),DFQ=new Float32Array(10),DFA=new Float32Array(6),DFL=[],DFE=.55,DFRW=.64;let dfT=0;S.dfon=DFon;S.sda=SDA;S.dfk=DFk;
  // a âncora a: [x, z, destino x, destino z, rumo, anda para longe (1/0)]
  function dfAnc(a){if(a===16){DFA[0]=S.ax;DFA[1]=S.az;DFA[2]=S.gx;DFA[3]=S.gz;DFA[4]=isFinite(S.ahd)?S.ahd:S.gf;DFA[5]=S.amv&&S.atr?1:0}
    else{DFA[0]=S.sax[a];DFA[1]=S.saz[a];DFA[2]=S.secx[a];DFA[3]=S.secz[a];DFA[4]=isFinite(S.shd[a])?S.shd[a]:S.secf[a];DFA[5]=S.secOwn[a]===1&&S.samv[a]&&S.str[a]?1:0}return DFA}
  // o soldado i anda com a âncora a e pode entrar na coluna (de pé, sem ordem própria, fora de casas e carroças, sem tratar,
  // arrastar, construir ou abrir porta)
  function dfPode(i,a){if(!up(i)||S.sown[i]||S.shs[i]>=0||S.sdrv[i]||S.sbrd[i]||S.sin[i])return false;const st=S.ss[i];if(st===S_DRAG||st===S_HEAL||st===S_BUILD||st===S_OPEN)return false;const k=S.sec[i];
    return a===16?(k>=0?!S.secOwn[k]:!S.eon[i]):(k===a&&S.secOwn[a]===1)}
  // O GARGALO EM QUALQUER ÂNGULO. As corridas de célula em célula (leste-oeste, norte-sul e as diagonais) não acham o portão num
  // muro fino torto (o de Hougoumont está a 28 graus): a reta escapa pelo lado. Aqui, na hora, para a célula de (x, z): em 8 sentidos
  // (de 22,5 em 22,5 graus), a soma das distâncias até a parede para um lado e para o outro; algum sentido com até 6 m e, de
  // través, chão livre dos dois lados (1,5 m) é gargalo. A resposta fica guardada por célula até o mapa mudar
  const GMm=new Uint8Array(NQ);let GMv=-1;
  function raio(x,z,dx,dz,mx){for(let t=.25;t<=mx;t+=.25){const q=navQ(x+dx*t,z+dz*t);if(q<0||nav[q]!==0)return t-.25}return mx}
  function garg(q){if(q<0||nav[q]!==0)return false;if(GMv!==S.navV){GMm.fill(0);GMv=S.navV}if(GMm[q])return GMm[q]===2;const x=N0+(q%NN+.5)*NC,z=N0+(((q/NN)|0)+.5)*NC;let g=false;
    for(let d=0;d<8&&!g;d++){const a=d*PI/8,cx=Math.sin(a),cz=Math.cos(a);if(raio(x,z,cx,cz,6.5)+raio(x,z,-cx,-cz,6.5)>6)continue;if(raio(x,z,cz,-cx,1.5)>=1.5&&raio(x,z,-cz,cx,1.5)>=1.5)g=true}
    GMm[q]=g?2:1;return g}
  // o primeiro gargalo no caminho da âncora a (de x, z até gx, gz, pelos pontos do caminho dela, se houver) a menos de 12 m: em DFQ
  // [distância, x, z da entrada, x, z de um metro depois da saída, sentido x, z na entrada, -, x, z da saída]
  function dfBusca(a,ax,az,gx,gz){let px=ax,pz=az,L=0,ini=-1,ix=0,iz=0,dx=0,dz=0;const P=AP[a],n=APn[a]||0;
    for(let k=n?APi[a]:0;k<=n;k++){const qx=k<n?P[k*2]:gx,qz=k<n?P[k*2+1]:gz,d=Math.hypot(qx-px,qz-pz);if(d<1e-3)continue;const ux=(qx-px)/d,uz=(qz-pz)/d,m=Math.ceil(d/.25);
      for(let j=1;j<=m;j++){const t=Math.min(d,j*.25),x=px+ux*t,z=pz+uz*t,g=garg(navQ(x,z));
        if(ini<0){if(g){ini=L+t;ix=x;iz=z;dx=ux;dz=uz}else if(L+t>12)return false}
        else if(!g){DFQ[0]=ini;DFQ[1]=ix;DFQ[2]=iz;DFQ[3]=x+ux;DFQ[4]=z+uz;DFQ[5]=dx;DFQ[6]=dz;DFQ[8]=x;DFQ[9]=z;return true}}
      L+=d;px=qx;pz=qz}
    if(ini<0)return false;DFQ[0]=ini;DFQ[1]=ix;DFQ[2]=iz;DFQ[3]=px;DFQ[4]=pz;DFQ[5]=dx;DFQ[6]=dz;DFQ[8]=px;DFQ[9]=pz;return true}
  // a largura útil do vão em (x, z) de través ao sentido (dx, dz): onde cabe o centro de um corpo (a 0,3 m das paredes); em DFQ[7],
  // quanto o meio dele fica para a direita do ponto. Mais de 6 m de través ao caminho: não é passagem (o canto de dois muros)
  function dfLarg(x,z,dx,dz){const px=dz,pz=-dx;let l=0,r=0;while(l<3.5&&hitAt(x-px*(l+.05),z-pz*(l+.05),.3,-2)<0)l+=.05;while(r<3.5&&hitAt(x+px*(r+.05),z+pz*(r+.05),.3,-2)<0)r+=.05;DFQ[7]=(r-l)/2;return l+r}
  // a ordem na coluna (v100): primeiro os do meio (em faixas de 1,5 m para cada lado) e, na mesma faixa, os da frente (o estado-maior
  // e os sargentos, que ficam atrás da linha, por último: esperam e vão no fim da coluna); de K em K,
  // uma fileira, e na fileira cada um na fila do seu lado (os da esquerda à esquerda). Os do meio já estão no caminho do vão e entram
  // logo; os dos lados esperam e vão caindo atrás, até as pontas; numa coluna, que é toda uma faixa só, a ordem é a da própria
  // coluna. de=1: só muda o número de filas (na ordem que tinham)
  function dfArruma(a,ax,az,hd,de){const F=fwd(hd),Rx=F[1],Rz=-F[0],K=DFk[a];DFL.length=0;let r0=0;
    for(let i=0;i<S.nS;i++){const era=SDA[i]===a+1;if(!de&&era)SDA[i]=0;if(!de&&SG2[i]===a+1)SG2[i]=0;if(de?!era:!dfPode(i,a))continue;if(!de&&dfG2&&Math.hypot(S.sx[i]-dfG2x,S.sz[i]-dfG2z)+2<Math.hypot(S.sx[i]-dfG1x,S.sz[i]-dfG1z)){SG2[i]=a+1;continue}
      if(de){DFL.push([i,0,-(SDR[i]*8+SDF[i])]);if(SDR[i]+1>r0)r0=SDR[i]+1}else{const ex=S.slx[i]-ax,ez=S.slz[i]-az;DFL.push([i,ex*Rx+ez*Rz,ex*F[0]+ez*F[1],S.sec[i]<0||S.kind[i]===K_SGT?1:0])}}
    const n=DFL.length;if(n<2)return 0;if(de&&r0)DFr[a]=Math.max(DFRW,Math.min(1.2,DFr[a]*r0/Math.ceil(n/K)));
    // o espaço entre as fileiras: a coluna do desfile tem o comprimento da formação (uma coluna que estreita fica onde estava, cada
    // um só dá um passo de lado); a linha, que é rasa, vira uma coluna cerrada (0,64 m)
    // (numa formação mais funda que larga, uma coluna, as faixas de lado não contam: a ordem é só a da frente para trás)
    let fx=1.5;if(!de){let v0=1e9,v1=-1e9,u0=1e9,u1=-1e9;for(let k=0;k<n;k++){const u=DFL[k][1],v=DFL[k][2];if(v<v0)v0=v;if(v>v1)v1=v;if(u<u0)u0=u;if(u>u1)u1=u}DFr[a]=Math.max(DFRW,Math.min(1.2,(v1-v0)/Math.ceil(n/K)));if(v1-v0>u1-u0)fx=1e9}
    DFL.sort(function(p,q){return (fx<1e9?p[3]-q[3]:0)||(Math.floor(Math.abs(p[1])/fx)-Math.floor(Math.abs(q[1])/fx))||(q[2]-p[2])});
    for(let r=0;r*K<n;r++){const G=DFL.slice(r*K,Math.min(n,(r+1)*K));G.sort(function(p,q){return p[1]-q[1]});const o=(K-G.length)>>1;
      for(let f=0;f<G.length;f++){const i=G[f][0];SDA[i]=a+1;SDR[i]=r;SDF[i]=f+(de?0:o)}}
    if(!de&&fx<1e9)dfTroca(a);
    return n}
  function dfDesliga(a){DFon[a]=0;for(let i=0;i<S.nS;i++){if(SDA[i]===a+1)SDA[i]=0;if(SG2[i]===a+1)SG2[i]=0}}
  // OUTRO VÃO PERTO: com as células do primeiro gargalo fechadas por um instante, a âncora acharia caminho até o destino por outro,
  // não mais de 15 m mais longo? Então quem está mais perto da entrada do outro (2 m ou mais) não entra na coluna: vai pelo outro
  // vão, pelo seu caminho (com dois portões, cada ponta da linha passa pelo seu)
  const DFP=new Float32Array(40),DFB=[];let dfG2=0,dfG2x=0,dfG2z=0,dfG1x=0,dfG1z=0;
  function dfOutro(ax,az,gx,gz,mx,mz,ix,iz){dfG2=0;let q0=navQ(mx,mz);if(!garg(q0))q0=navQ(ix,iz);if(!garg(q0))return;
    if(!navPath(ax,az,gx,gz,DFP,20))return;const L1=navCusto;DFB.length=0;DFB.push(q0);const vis=new Set([q0]);
    for(let k=0;k<DFB.length&&DFB.length<900;k++){const q=DFB[k],qx=q%NN,qz=(q/NN)|0;for(let d=0;d<8;d++){const x=qx+NVX[d],z=qz+NVZ[d];if(x<0||z<0||x>=NN||z>=NN)continue;const pp=z*NN+x;if(!vis.has(pp)&&garg(pp)){vis.add(pp);DFB.push(pp)}}}
    for(let k=0;k<DFB.length;k++)nav[DFB[k]]=2;const n=navPath(ax,az,gx,gz,DFP,20),L2=navCusto;for(let k=0;k<DFB.length;k++)nav[DFB[k]]=0;if(!n||L2>L1+15)return;
    let px=ax,pz=az;for(let k=0;k<n;k++){const qx=DFP[k*2],qz=DFP[k*2+1],d=Math.hypot(qx-px,qz-pz),m=Math.max(1,Math.ceil(d/.25));
      for(let j=1;j<=m;j++){const x=px+(qx-px)*j/m,z=pz+(qz-pz)*j/m;if(garg(navQ(x,z))){dfG2=1;dfG2x=x;dfG2z=z;dfG1x=ix;dfG1z=iz;dfG2fim(ax,az,gx,gz,n);return}}px=qx;pz=qz}}

  // v100: A VELOCIDADE DE CADA ÂNCORA (AVX, AVZ; alisada em 0,25 s), para quem espera a vaga saber se ela vem e em quanto tempo
  // chega; DFv: a coluna do desfile andando sozinha; ESP: o soldado está esperando a vaga (conta como formado, a marcha não para por ele)
  const AVX=new Float32Array(17),AVZ=new Float32Array(17),AVP=new Float32Array(34).fill(NaN),DFv=new Float32Array(17),ESP=new Uint8Array(MAXS);S.esp=ESP;
  function ancVel(dt){ESP.fill(0);if(dt>0){fileiras(dt);avT-=dt}if(!(dt>0))return;for(let a=0;a<17;a++){if(a<16&&a>=S.nSec)continue;const x=a===16?S.ax:S.sax[a],z=a===16?S.az:S.saz[a],px=AVP[a*2],pz=AVP[a*2+1];AVP[a*2]=x;AVP[a*2+1]=z;if(px!==px)continue;
      const vx=(x-px)/dt,vz=(z-pz)/dt,f=Math.min(1,dt/.25);if(vx*vx+vz*vz>36){AVX[a]=0;AVZ[a]=0;continue}AVX[a]+=(vx-AVX[a])*f;AVZ[a]+=(vz-AVZ[a])*f}}
  // v100: DO OUTRO LADO DO VÃO, QUEM SAI PRIMEIRO VAI MAIS LONGE. Os do meio entram primeiro na coluna (e saem primeiro); se fossem
  // para as vagas de sempre (no meio da linha), as pontas sairiam por último e ainda teriam a linha inteira para atravessar. Então,
  // entre os do mesmo pelotão e do mesmo lado, as vagas da linha (fileira por fileira, a da frente primeiro; na fileira, de fora
  // para dentro) vão na ordem da coluna: quem sai primeiro abre para a ponta da frente, os seguintes ficam cada vez mais perto do
  // meio, depois a fileira de trás se enche do mesmo jeito; ninguém atravessa quem já está no lugar e o último a passar tem o
  // caminho mais curto. Os sargentos (atrás da linha) e o estado-maior ficam com as suas. Só na formação rasa (a linha); a coluna
  // refaz a coluna na mesma ordem
  function dfTroca(a){for(let k=0;k<S.nSec;k++){if(a<16?k!==a:S.secOwn[k])continue;const off=a===16?S.spu[k]:0;
      for(let lado=-1;lado<=1;lado+=2){const M=[],V=[];for(let i=0;i<S.nS;i++){if(SDA[i]!==a+1||S.sec[i]!==k||S.kind[i]===K_SGT)continue;const u=off+SOU[i];if((u<0?-1:1)!==lado)continue;M.push(i);V.push([SOU[i],SOV[i],u])}
        if(M.length<2)continue;M.sort(function(p,q){return SDR[p]-SDR[q]||(SDF[q]-SDF[p])*lado});V.sort(function(p,q){return (q[1]-p[1])||Math.abs(q[2])-Math.abs(p[2])});
        for(let j=0;j<M.length;j++){SOU[M[j]]=V[j][0];SOV[M[j]]=V[j][1]}}}}
  // v100: OS DOIS PORTÕES. SG2: o desfile (a+1) de que o soldado ficou de fora por estar mais perto do outro vão; DG2 (6 por
  // âncora): a entrada, a saída e o sentido da passagem pelo outro vão. Enquanto não passa da saída, o alvo dele é logo depois
  // dela (o caminho dele vai pelo outro vão)
  const SG2=new Uint8Array(MAXS),DG2=new Float32Array(17*6);let dfG2ox=0,dfG2oz=0,dfG2dx=0,dfG2dz=0;S.sg2=SG2;
  function dfG2fim(ax,az,gx,gz,n){let ent=0,sai=0;dfG2ox=dfG2x;dfG2oz=dfG2z;dfG2dx=0;dfG2dz=0;
    rotaAnda(DFP,n,0,ax,az,gx,gz,200,function(x,z,dx,dz){const g=garg(navQ(x,z));if(!ent){if(g){ent=1;dfG2dx=dx;dfG2dz=dz}}else if(!g){dfG2ox=x;dfG2oz=z;dfG2dx=dx;dfG2dz=dz;sai=1;return true}return false});
    if(!sai){dfG2ox=dfG2x+dfG2dx*2;dfG2oz=dfG2z+dfG2dz*2}}
  function dfG2Anda(a){const b=a*6,ox=DG2[b+2],oz=DG2[b+3],dx=DG2[b+4],dz=DG2[b+5];let m=0;
    for(let i=0;i<S.nS;i++){if(SG2[i]!==a+1)continue;if(!up(i)||S.sown[i]||S.shs[i]>=0||S.sin[i]||(dx===0&&dz===0)){SG2[i]=0;continue}
      if((S.sx[i]-ox)*dx+(S.sz[i]-oz)*dz>.3){SG2[i]=0;continue}S.slx[i]=ox+dx*1.2;S.slz[i]=oz+dz*1.2;S.slf[i]=Math.atan2(dx,dz);SPU[i]=0;m++}
    return m}
  // v100: O CAMINHO MAIS LARGO (veja o rel/p100_sim.py). APfix: a âncora segue o caminho escolhido mesmo vendo o destino em linha reta
  // (a reta passaria pelo vão apertado); APevx, APevz: o destino da última conta (uma por ordem); APQ: [x, z do meio, x, z da
  // entrada] do vão mais estreito achado
  const APfix=new Uint8Array(17),APevx=new Float32Array(17).fill(1e9),APevz=new Float32Array(17).fill(1e9),APP=new Float32Array(48),APQ=new Float32Array(6);
  // anda pelo caminho (P, n pontos, do k0 em diante; sem pontos, a reta) de (x0, z0) até (gx, gz), até lim metros: chama f(x, z, dx,
  // dz) a cada 0,25 m (f devolve true para parar); devolve os metros andados
  function rotaAnda(P,n,k0,x0,z0,gx,gz,lim,f){let px=x0,pz=z0,L=0;for(let k=n?k0:0;k<=n;k++){const qx=k<n?P[k*2]:gx,qz=k<n?P[k*2+1]:gz,d=Math.hypot(qx-px,qz-pz);if(d<1e-3)continue;const ux=(qx-px)/d,uz=(qz-pz)/d,m=Math.ceil(d/.25);
      for(let j=1;j<=m;j++){const t=Math.min(d,j*.25);if(L+t>lim)return L+t;if(f&&f(px+ux*t,pz+uz*t,ux,uz))return L+t}L+=d;px=qx;pz=qz}return L}
  // o eixo do vão em (x, z): de 16 sentidos, o de parede a parede mais curto; em VE [meio x, z, sentido da passagem x, z (de través
  // ao eixo, para o lado de (ux, uz))]
  const VE=new Float32Array(4);
  function vaoEixo(x,z,ux,uz){let b=1e9,bx=0,bz=1,o=0;for(let d=0;d<16;d++){const an=d*PI/16,cx=Math.sin(an),cz=Math.cos(an),r1=raio(x,z,cx,cz,6.5),r2=raio(x,z,-cx,-cz,6.5);if(r1+r2<b){b=r1+r2;bx=cx;bz=cz;o=(r1-r2)/2}}
    VE[0]=x+bx*o;VE[1]=z+bz*o;let px=bz,pz=-bx;if(px*ux+pz*uz<0){px=-px;pz=-pz}VE[2]=px;VE[3]=pz}
  // a largura do vão mais estreito ao longo do caminho (nos primeiros 60 m; os de mais de 6 m de través não contam, como no desfile);
  // 99, sem vão. Em APQ [x, z do meio dele, x, z da entrada, sentido da passagem x, z]
  function rotaVao(P,n,k0,x0,z0,gx,gz){let w=99,dentro=0,ix=0,iz=0,ux=0,uz=0,lx=x0,lz=z0;const fecha=function(x,z){dentro=0;const mx=(ix+x)/2,mz=(iz+z)/2,l=dfLarg(mx,mz,ux,uz);if(l<=6&&l<w){w=l;vaoEixo(mx,mz,ux,uz);APQ[0]=VE[0];APQ[1]=VE[1];APQ[2]=ix;APQ[3]=iz;APQ[4]=VE[2];APQ[5]=VE[3]}};
    rotaAnda(P,n,k0,x0,z0,gx,gz,60,function(x,z,dx,dz){lx=x;lz=z;const g=garg(navQ(x,z));if(g&&!dentro){dentro=1;ix=x;iz=z;ux=dx;uz=dz}else if(!g&&dentro)fecha(x,z);return false});
    if(dentro)fecha(lx,lz);return w}
  // afasta das quinas os pontos do caminho P (n pontos): cada um vai para longe dos muros que tem a menos de c metros, até ficar a c
  // deles, enquanto ainda se vê dele o ponto de antes e o de depois (o último, se é o destino, fica). Devolve a largura livre (duas
  // vezes a folga) no ponto mais apertado
  function rotaFolga(P,n,x0,z0,gx,gz,c){const folga=function(x,z){let m=c;for(let d=0;d<16;d++){const an=d*PI/8,r=raio(x,z,Math.sin(an),Math.cos(an),c);if(r<m)m=r}return m};let wa=99;
    for(let k=0;k<n;k++){const ult=k===n-1;if(ult&&Math.hypot(P[k*2]-gx,P[k*2+1]-gz)<.6)break;const x=P[k*2],z=P[k*2+1];let rx=0,rz=0;
      for(let d=0;d<16;d++){const an=d*PI/8,cx=Math.sin(an),cz=Math.cos(an),r=raio(x,z,cx,cz,c);rx-=cx*(c-r);rz-=cz*(c-r)}
      const rl=Math.hypot(rx,rz);if(rl>=.5){rx/=rl;rz/=rl;const px=k?P[k*2-2]:x0,pz=k?P[k*2-1]:z0,nx=ult?gx:P[k*2+2],nz=ult?gz:P[k*2+3];
        for(let t=.5;t<=c+.01;t+=.5){const qx=x+rx*t,qz=z+rz*t,q=navQ(qx,qz);if(q<0||nav[q]!==0||!navLos(px,pz,qx,qz,2)||!navLos(qx,qz,nx,nz,2))break;P[k*2]=qx;P[k*2+1]=qz;if(folga(qx,qz)>=c-.3)break}}
      const f2=2*folga(P[k*2],P[k*2+1]);if(f2<wa)wa=f2}
    return wa}
  // põe no caminho P (n pontos) o vão de APQ: 2 m antes do meio, o meio e 2 m depois, no sentido da passagem, no trecho que passa
  // mais perto dele (se de cada ponto se vê o seguinte); devolve quantos pontos ficaram
  function rotaMeio(P,n,ax,az,gx,gz){if(n+3>24)return n;const cx=APQ[0],cz=APQ[1],ux=APQ[4],uz=APQ[5];let bk=-1,bd=1e9;
    for(let k=0;k<=n;k++){const x0=k?P[k*2-2]:ax,z0=k?P[k*2-1]:az,x1=k<n?P[k*2]:gx,z1=k<n?P[k*2+1]:gz,vx=x1-x0,vz=z1-z0,L2=vx*vx+vz*vz,t=L2>1e-6?Math.max(0,Math.min(1,((cx-x0)*vx+(cz-z0)*vz)/L2)):0,d=Math.hypot(x0+vx*t-cx,z0+vz*t-cz);if(d<bd){bd=d;bk=k}}
    if(bk<0||bd>4)return n;const Q=[cx-ux*2,cz-uz*2,cx,cz,cx+ux*2,cz+uz*2],x0=bk?P[bk*2-2]:ax,z0=bk?P[bk*2-1]:az,x1=bk<n?P[bk*2]:gx,z1=bk<n?P[bk*2+1]:gz;
    if(!navLos(x0,z0,Q[0],Q[1],2)||!navLos(Q[0],Q[1],Q[2],Q[3],2)||!navLos(Q[2],Q[3],Q[4],Q[5],2)||!navLos(Q[4],Q[5],x1,z1,2))return n;
    for(let k=n-1;k>=bk;k--){P[(k+3)*2]=P[k*2];P[(k+3)*2+1]=P[k*2+1]}for(let j=0;j<6;j++)P[bk*2+j]=Q[j];return n+3}
  // a frente e o fundo da formação da âncora a pelo desenho dela (as vagas de cada um em relação à âncora, sem as curvas do rastro):
  // em FR [largura, fundo, quantos]
  const FR=new Float32Array(3);
  function frente(a){let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9,n=0;for(let i=0;i<S.nS;i++){if(!dfPode(i,a))continue;const k=S.sec[i],so=a<16||k<0,u=SOU[i]+(so?0:S.spu[k]),v=SOV[i]+(so?0:S.spv[k]);n++;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v}
    FR[0]=n?u1-u0:0;FR[1]=n?v1-v0:0;FR[2]=n;return FR}
  function ancPassagem(a,ax,az,gx,gz){const n1=APn[a]||0;if(!n1&&!navLos(ax,az,gx,gz,2))return;APevx[a]=gx;APevz[a]=gz;
    // a frente da formação (de través à frente dela) e quantos andam com ela
    frente(a);const n=FR[2],sp=FR[0],fu=FR[1];if(n<6||sp<1.7)return;
    // quanto tempo leva por um caminho de L metros cujo vão mais estreito tem w metros (um vão em que a formação cabe, como no
    // desfile, não conta) e cuja largura livre é wa: cabendo, na marcha da formação, mais o aperto das pontas, se ela for mais larga
    // que wa; senão, em coluna pelo vão, na marcha da coluna (mais o que a coluna tiver de mais comprida que a formação) e o tempo
    // de as pontas virem para o meio
    const Kw=function(w){return Math.max(1,Math.min(8,Math.floor((w+.06)/DFE)+1))},cabe=function(w){return w>6||sp<=(Kw(w)-1)*DFE+.25},
      Vl=a===16?(S.form==='coluna'?1.55:1.25)*.94:1.4,Vc=a===16?1.55*.94:1.4,
      T=function(L,w,wa){return cabe(w)?L/Vl+2+Math.max(0,sp-wa)/2.4:(L+Math.max(0,Math.ceil(n/Kw(w))*DFRW-fu))/Vc+2+Math.max(0,sp-(Kw(w)-1)*DFE)/3};
    const P1=n1?AP[a]:null,k1=n1?APi[a]:0,w1=rotaVao(P1,n1,k1,ax,az,gx,gz);if(cabe(w1))return;
    const L1=rotaAnda(P1,n1,k1,ax,az,gx,gz,1e9,null),T1=T(L1,w1,99);
    // o outro caminho: com as células do vão mais estreito fechadas por um instante; e longe das quinas
    let q0=navQ(APQ[0],APQ[1]);if(!garg(q0))q0=navQ(APQ[2],APQ[3]);if(!garg(q0))return;DFB.length=0;DFB.push(q0);const vis=new Set([q0]);
    for(let k=0;k<DFB.length&&DFB.length<900;k++){const q=DFB[k],qx=q%NN,qz=(q/NN)|0;for(let d=0;d<8;d++){const x=qx+NVX[d],z=qz+NVZ[d];if(x<0||z<0||x>=NN||z>=NN)continue;const pp=z*NN+x;if(!vis.has(pp)&&garg(pp)){vis.add(pp);DFB.push(pp)}}}
    for(let k=0;k<DFB.length;k++)nav[DFB[k]]=2;const n2=navPath(ax,az,gx,gz,APP,16);for(let k=0;k<DFB.length;k++)nav[DFB[k]]=0;if(!n2)return;
    const wa=rotaFolga(APP,n2,ax,az,gx,gz,sp/2+.6),w2=rotaVao(APP,n2,0,ax,az,gx,gz),n3=w2<99?rotaMeio(APP,n2,ax,az,gx,gz):n2,L2=rotaAnda(APP,n3,0,ax,az,gx,gz,1e9,null),T2=T(L2,w2,wa);
    let vai=T2<T1-1||(w2>w1+.5&&T2<T1+1.5);if(S._passa!==undefined)vai=!!S._passa;
    S._pass={a:a,w1:+w1.toFixed(2),L1:+L1.toFixed(1),T1:+T1.toFixed(1),w2:+w2.toFixed(2),wa:+wa.toFixed(1),L2:+L2.toFixed(1),T2:+T2.toFixed(1),frente:+sp.toFixed(1),fundo:+fu.toFixed(1),n:n,vai:vai,P:Array.prototype.slice.call(APP,0,n3*2).map(function(v){return +v.toFixed(1)})};
    if(vai){if(!AP[a]||AP[a].length<n3*2)AP[a]=new Float32Array(48);AP[a].set(APP.subarray(0,n3*2));APn[a]=n3;APi[a]=0;APgx[a]=gx;APgz[a]=gz;APfix[a]=1;APt[a]=.5}}

  // v103: O FOGO POR FILEIRAS (veja o rel/p103_sim.py). SFI: a fileira de cada um (0 = a da frente); SFU: está na última (ou atrás da
  // linha); FFon: a unidade (0 a 15, o pelotão com ordem própria; 16, a companhia) atira por fileiras; FFg: a vez (0, as fileiras
  // pares; 1, as ímpares); FFw: a salva em curso (segundos que faltam); FFesp: desde a última salva; FFlow: há quanto tempo há poucos
  // infectados; FFn: quantos vêm pela frente a menos de 35 m; FFm: a menos de 60 m; FFd: a que distância da fileira da frente está o
  // mais perto (dentro da largura da linha); FFsus: os infectados chegaram na linha, cada um atira à vontade. S.sajo: recarrega de joelho
  const SFI=new Uint8Array(MAXS),SFU=new Uint8Array(MAXS),FFon=new Uint8Array(17),FFg=new Uint8Array(17),FFw=new Float32Array(17),FFesp=new Float32Array(17),FFlow=new Float32Array(17),FFn=new Uint16Array(17),FFm=new Uint16Array(17),FFd=new Float32Array(17).fill(99),FFtem=new Uint8Array(17),FFfz=new Uint16Array(17),FFsus=new Uint8Array(17),SAV=new Float32Array(MAXS);let ffT=0,avT=0;
  const FFP={ati:1.25,min:50,dv:14,jan:1.4,sus:4,eu:5,car:.5,esp:2.5,joelho:1,eta:1.5};
  S.sajo=new Uint8Array(MAXS);S.ffon=FFon;S.ffg=FFg;S.ffw=FFw;S.ffsus=FFsus;S.ffm=FFm;S.sfi=SFI;S.sfu=SFU;S.ffp=FFP;
  function ffUnid(i){const k=S.sec[i];return k<0?-1:(S.secOwn[k]?k:16)}
  // recarrega confiando na outra fileira: fuzileiro na linha de uma unidade que atira por fileiras
  function ffRecarga(i,K){if(K!==K_FUZ||!ffNaLinha(i))return false;const u=ffUnid(i);return u>=0&&FFon[u]===1}
  // segura o fogo: fuzileiro de uma unidade que atira por fileiras, fora da vez da fileira dele, sem infectado perto e sem alvo próprio
  function ffNaLinha(i){return up(i)&&!S.sown[i]&&S.shs[i]<0&&!S.sdrv[i]&&!S.sbrd[i]}
  function ffSegura(i,K){if(K!==K_FUZ||!ffNaLinha(i))return false;const u=ffUnid(i);if(u<0||!FFon[u]||FFsus[u]||S.satk[i]>=0)return false;if((SFI[i]&1)===FFg[u]&&FFw[u]>0)return false;return nearestZ(S.sx[i],S.sz[i],FFP.eu,0,PI)<0}
  function fileiras(dt){ffT-=dt;const conta=ffT<=0;if(conta)ffT=.25;for(let i=0;i<S.nS;i++)if(SAV[i]>0)SAV[i]-=dt;
    if(conta){const rm=new Int8Array(16).fill(-1);FFtem.fill(0);FFfz.fill(0);
      for(let i=0;i<S.nS;i++){const k=S.sec[i];if(k<0||!up(i))continue;const r=Math.max(0,Math.min(15,Math.round(-SOV[i]/RANK)));SFI[i]=r;if(S.kind[i]!==K_SGT&&r>rm[k])rm[k]=r}
      for(let i=0;i<S.nS;i++){const k=S.sec[i];SFU[i]=k<0||S.kind[i]===K_SGT||SFI[i]>=rm[k]?1:0;if(k>=0&&S.kind[i]===K_FUZ&&ffNaLinha(i)){const u=S.secOwn[k]?k:16;FFfz[u]++;if(SFI[i]>=1)FFtem[u]=1}}}
    for(let u=0;u<17;u++){let ax,az,f,mov,linha;
      if(u===16){ax=S.ax;az=S.az;f=GFW?GFC:S.gf;mov=S.amv&&S.atr;linha=S.form==='linha'}
      else{if(u>=S.nSec||!S.secOwn[u]){FFon[u]=0;continue}ax=S.sax[u];az=S.saz[u];f=SFW[u]?SFC[u]:S.secf[u];mov=S.samv[u]&&S.str[u];linha=secLinha(u)}
      if(conta){FB_IGN=-1;FB_H=1.45;const F=fwd(f);let lo=1e9,hi=-1e9,n=0,m=0,dm=99;
        for(let i=0;i<S.nS;i++){if(!ffNaLinha(i)||ffUnid(i)!==u)continue;const l=(S.sx[i]-ax)*F[1]-(S.sz[i]-az)*F[0];if(l<lo)lo=l;if(l>hi)hi=l}
        if(lo<=hi)for(let q=0;q<S.nZ;q++){const zs=S.zs[q];if(zs>=Z_DYING||zs===Z_FIN||S.zin[q])continue;const dx=S.zx[q]-ax,dz=S.zz[q]-az,fw=dx*F[0]+dz*F[1],l=dx*F[1]-dz*F[0];
          if(fw<-3||fw>60||l<lo-15||l>hi+15||(S.fogoLos&&fogoBarrado(ax,az,S.zx[q],S.zz[q])))continue;m++;if(fw<=35&&l>=lo-10&&l<=hi+10)n++;if(l>=lo-3&&l<=hi+3&&fw<dm)dm=Math.max(0,fw)}
        FFn[u]=n;FFm[u]=m;FFd[u]=dm}
      if(!FFon[u]){if(conta&&linha&&!mov&&FFtem[u]&&FFfz[u]>=6&&FFm[u]>=Math.max(FFP.min,FFfz[u]*FFP.ati)&&FFd[u]>8){FFon[u]=1;FFg[u]=0;FFw[u]=0;FFesp[u]=0;FFlow[u]=0;FFsus[u]=0;S.events.push([73,ax,az,u,1])}continue}
      if(FFn[u]<8)FFlow[u]+=dt;else FFlow[u]=0;
      if(FFlow[u]>3||mov||!linha||!FFtem[u]){FFon[u]=0;FFsus[u]=0;S.events.push([73,ax,az,u,0]);continue}
      if(conta)FFsus[u]=FFd[u]<FFP.sus?1:FFd[u]>FFP.sus+3?0:FFsus[u];
      if(FFw[u]>0){FFw[u]-=dt;if(FFw[u]<=0){FFg[u]^=1;FFesp[u]=0}continue}
      FFesp[u]+=dt;let tot=0,car=0;
      for(let i=0;i<S.nS;i++){if(S.kind[i]!==K_FUZ||!ffNaLinha(i)||ffUnid(i)!==u||(SFI[i]&1)!==FFg[u])continue;const st=S.ss[i];if(st!==S_FORM&&st!==S_AIM&&st!==S_LOAD&&st!==S_GUARD&&st!==S_FIRE)continue;tot++;if(S.sld[i])car++}
      if(!tot){FFg[u]^=1;FFesp[u]=0;continue}
      if(FFd[u]<FFP.dv&&(car>=tot*FFP.car||(FFesp[u]>FFP.esp&&car>0))){FFw[u]=FFP.jan;S.events.push([74,ax,az,u,FFg[u]]);
        for(let i=0;i<S.nS;i++)if(S.kind[i]===K_FUZ&&S.sld[i]&&(S.ss[i]===S_FORM||S.ss[i]===S_GUARD)&&ffUnid(i)===u&&(SFI[i]&1)===FFg[u])S.sth[i]=Math.min(S.sth[i],rnd()*.12)}}}
  // v103: quem mira num infectado pelas costas avisa os vizinhos (a menos de 2,6 m): por 3 s eles procuram em volta, até 14 m (SAV)
  function avisaTras(i){const x=S.sx[i],z=S.sz[i];for(let j=0;j<S.nS;j++){if(j===i||S.ss[j]>=S_PIN)continue;const dx=S.sx[j]-x,dz=S.sz[j]-z;if(dx*dx+dz*dz<6.76)SAV[j]=3}
    if(avT<=0){avT=4;S.events.push([75,x,z,i])}}
  // liga o desfile da âncora a, se houver gargalo à frente e a formação não couber nele
  function dfLiga(a,ax,az,gx,gz,hd){if(!dfBusca(a,ax,az,gx,gz))return;const ex=DFQ[3],ez=DFQ[4];let dx=ex-DFQ[1],dz=ez-DFQ[2];const L=Math.hypot(dx,dz);if(L<.5){dx=DFQ[5];dz=DFQ[6]}else{dx/=L;dz/=L}
    const mx=(DFQ[1]+DFQ[8])/2,mz=(DFQ[2]+DFQ[9])/2,w=dfLarg(mx,mz,dx,dz),cen=DFQ[7];if(w>6)return;let K=Math.max(1,Math.min(8,Math.floor((w+.06)/DFE)+1)),sd=0;
    {const px=dz,pz=-dx;let u0=1e9,u1=-1e9,n=0;for(let i=0;i<S.nS;i++){if(!dfPode(i,a))continue;const u=(S.slx[i]-mx)*px+(S.slz[i]-mz)*pz;if(u<u0)u0=u;if(u>u1)u1=u;n++}frente(a);if(n<2||(FR[1]>FR[0]?FR[0]:u1-u0)<=(K-1)*DFE+.25)return}
    // outro desfile no mesmo vão, no sentido contrário: cada um com a metade, pela sua direita
    for(let b=0;b<17;b++){if(b===a||!DFon[b]||Math.hypot(DFmx[b]-mx,DFmz[b]-mz)>4||DFdx[b]*dx+DFdz[b]*dz>-.5)continue;const kh=Math.max(1,Math.floor(K/2)),off=Math.min(w/4,DFE);K=kh;sd=off;
      if(DFk[b]!==kh||Math.abs(DFsd[b]-off)>.01){DFk[b]=kh;DFsd[b]=off;const B=dfAnc(b);dfArruma(b,B[0],B[1],B[4],1)}}
    DFon[a]=1;DFk[a]=K;DFc[a]=cen;DFsd[a]=sd;DFex[a]=ex;DFez[a]=ez;DFxx[a]=DFQ[8];DFxz[a]=DFQ[9];DFdx[a]=dx;DFdz[a]=dz;DFmx[a]=mx;DFmz[a]=mz;DFsh[a]=0;DFt[a]=0;DFgx[a]=gx;DFgz[a]=gz;DFlx[a]=ax;DFlz[a]=az;
    trReset(DFT+a,ax,az,hd);dfOutro(ax,az,gx,gz,mx,mz,DFQ[1],DFQ[2]);if(dfG2){const b=a*6;DG2[b]=dfG2x;DG2[b+1]=dfG2z;DG2[b+2]=dfG2ox;DG2[b+3]=dfG2oz;DG2[b+4]=dfG2dx;DG2[b+5]=dfG2dz}if(!dfArruma(a,ax,az,hd))dfDesliga(a);dfG2=0}
  // a cada passo, depois das vagas de sempre: liga, acompanha e desliga os desfiles e põe cada um da coluna na sua vaga nela
  function desfile(dt){dfT-=dt;const busca=dfT<=0;if(busca)dfT=.3;
    for(let a=0;a<17;a++){const A=dfAnc(a),ax=A[0],az=A[1],gx=A[2],gz=A[3],hd=A[4],vai=A[5];
      if(!DFon[a]){if(vai&&(Math.abs(gx-APevx[a])>1||Math.abs(gz-APevz[a])>1)&&!(a===16&&S.form==='quadrado')&&!(a<16&&S.sform[a]===3))ancPassagem(a,ax,az,gx,gz);
        if(busca&&vai&&!(a===16&&S.form==='quadrado')&&!(a<16&&S.sform[a]===3))dfLiga(a,ax,az,gx,gz,hd);continue}
      // outra ordem desfaz a coluna (e procura de novo); parar onde está (o tiroteio) não: a coluna termina de passar
      DFt[a]+=dt;const g2=Math.hypot(gx-DFgx[a],gz-DFgz[a]),alto=g2>2&&Math.hypot(gx-ax,gz-az)<.6,nova=g2>2&&!alto;if(alto){DFgx[a]=gx;DFgz[a]=gz}
      if(nova||(DFt[a]>150&&vai)||(a===16&&S.form==='quadrado')||(a<16&&(S.secOwn[a]!==1||S.sform[a]===3))){dfDesliga(a);if(nova&&vai)dfLiga(a,ax,az,gx,gz,hd);continue}
      trAnda(DFT+a,ax,az,hd);
      // a âncora já passou do vão e quase não anda (chegou): a coluna segue sozinha, um passo de homem por segundo
      const mv=Math.hypot(ax-DFlx[a],az-DFlz[a]);DFlx[a]=ax;DFlz[a]=az;DFv[a]=mv<.6*dt&&(ax-DFex[a])*DFdx[a]+(az-DFez[a])*DFdz[a]>0?1.2:0;DFsh[a]+=DFv[a]*dt;
      // quem passou do vão, se a vaga de sempre dele também já está do outro lado, volta a ela (quem não pode mais andar com a coluna
      // também); com a âncora parada, também quem tem a vaga de sempre no vão ou antes dele (o fim de uma coluna comprida): vai direto
      // para ela, sem atravessar e voltar; os outros, a vaga na coluna
      const K=DFk[a],u0=(K-1)/2;let n=0;
      for(let i=0;i<S.nS;i++){if(SDA[i]!==a+1)continue;if(!dfPode(i,a)){SDA[i]=0;continue}const alem=(S.slx[i]-DFxx[a])*DFdx[a]+(S.slz[i]-DFxz[a])*DFdz[a]>.35;
        if((alem&&(S.sx[i]-DFex[a])*DFdx[a]+(S.sz[i]-DFez[a])*DFdz[a]>0)||(!vai&&!alem)){SDA[i]=0;continue}n++;SPU[i]=0;
        trAt(DFT+a,ax,az,Math.max(.35,(SDR[i]+1)*DFr[a]-DFsh[a]),TQ);const u=(SDF[i]-u0)*DFE+DFc[a]+DFsd[a];S.slx[i]=TQ[0]+TQ[3]*u;S.slz[i]=TQ[1]-TQ[2]*u;S.slf[i]=Math.atan2(TQ[2],TQ[3])}
      n+=dfG2Anda(a);if(!n)DFon[a]=0}
    vagasLivres(dt)}
  // v99: AS VAGAS QUE CAEM NO MURO. A vaga que fica dentro de um muro, de uma casa ou de uma cerca é empurrada para a beira, muitas
  // vezes por cima da de outro (o fim de uma coluna parada num portão, a linha encostada num muro): os dois nunca chegavam e ficavam
  // esperando. Com a âncora dele parada, quem tem a vaga empurrada e encavalada com outra vai para o lugar livre mais perto que não é
  // a vaga de ninguém (procura em anéis de 0,55 m, começando do lado da formação); a conta é refeita a cada meio segundo
  const SPU=new Uint8Array(MAXS),SRX=new Float32Array(MAXS),SRZ=new Float32Array(MAXS),SVP=new Float32Array(MAXS*2),SRK=new Uint8Array(MAXS),VLI=new Int16Array(MAXS);let vlT=0;
  // a reta de (x0, z0) para (x1, z1), nos primeiros 3 m, passa a menos de um corpo de um muro alto ou de uma casa?
  function quina(x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,d=Math.sqrt(dx*dx+dz*dz);if(d<.3)return false;const L=Math.min(d,3),m=Math.ceil(L/.25);for(let k=1;k<=m;k++){const t=k*L/m/d,b=hitAt(x0+dx*t,z0+dz*t,.27,-2);if(b>=0&&(obst[b].h||1.6)>2.45)return true}return false}
  function vlParado(i){const k=S.sec[i];return k>=0&&S.secOwn[k]?!S.samv[k]:!S.amv}
  function vlLivre(x,z,i,n){if(hitAt(x,z,.26,-2)>=0)return false;const q=navQ(x,z);if(q<0||nav[q]!==0)return false;for(let k=0;k<n;k++){const j=VLI[k];if(j===i)continue;const dx=S.slx[j]-x;if(dx>.5||dx<-.5)continue;const dz=S.slz[j]-z;if(dx*dx+dz*dz<.25)return false}return true}
  function vagasLivres(dt){vlT-=dt;const refaz=vlT<=0;if(refaz)vlT=.5;let n=0;
    for(let i=0;i<S.nS;i++){if(!up(i)||S.sown[i]||S.shs[i]>=0||S.sdrv[i]||S.sbrd[i]){SRK[i]=0;continue}VLI[n++]=i}
    for(let k=0;k<n;k++){const i=VLI[k];if(!SPU[i]||!vlParado(i)){SRK[i]=0;continue}
      // a vaga de sempre (empurrada) mudou desde a conta: refaz na próxima
      if(SRK[i]&&(Math.abs(SVP[i*2]-S.slx[i])>.05||Math.abs(SVP[i*2+1]-S.slz[i])>.05))SRK[i]=0;
      if(!refaz){if(SRK[i]===2){S.slx[i]=SRX[i];S.slz[i]=SRZ[i]}continue}
      SVP[i*2]=S.slx[i];SVP[i*2+1]=S.slz[i];SRK[i]=1;if(vlLivre(S.slx[i],S.slz[i],i,n))continue;
      const cx=S.sec[i]>=0&&S.secOwn[S.sec[i]]?S.sax[S.sec[i]]:S.ax,cz=S.sec[i]>=0&&S.secOwn[S.sec[i]]?S.saz[S.sec[i]]:S.az,a0=Math.atan2(cx-S.slx[i],cz-S.slz[i]);let ok=false;
      for(let r=1;r<=6&&!ok;r++){const m=6+r*4;for(let q=0;q<m&&!ok;q++){const da=(q+1>>1)*(q&1?1:-1)*TAU/m,x=S.slx[i]+Math.sin(a0+da)*r*.55,z=S.slz[i]+Math.cos(a0+da)*r*.55;
        if(vlLivre(x,z,i,n)){SRX[i]=x;SRZ[i]=z;SRK[i]=2;S.slx[i]=x;S.slz[i]=z;ok=true}}}}}
  function anchors(dt){giro(dt);let n=0,ok=0;for(let i=0;i<S.nS;i++){if(S.ss[i]!==S_FORM||S.sown[i]||S.shs[i]>=0)continue;const ex=S.slx[i]-S.sx[i],ez=S.slz[i]-S.sz[i];n++;if(SDA[i]||ESP[i]||SG2[i]||ex*ex+ez*ez<2.6)ok++}
    const k=n?Math.max(.2,Math.min(1,(ok/n-.3)/.42)):1,stp=(S.run?2.7:(S.form==='coluna'||DFon[16])?1.55:1.25)*.94*k*dt*(1-.18*S.chuva);S.coh=n?ok/n:1;
    S._og=(S._og||0)-dt;S._ah=(S._ah||0)-dt;if(S._ah<=0){S._ah=.5;if(S.fire&&!S.run&&S._og<=0&&S.ammo>0&&S.ccx!==undefined&&Math.hypot(S.gx-S.ax,S.gz-S.az)>.5&&nearestZ(S.ccx,S.ccz,17,0,PI)>=0){S.gx=S.ax;S.gz=S.az;S.events.push([15,S.ax,S.az,0])}}
    let dx=S.gx-S.ax,dz=S.gz-S.az,d=Math.sqrt(dx*dx+dz*dz);S.amv=d>.02?1:0;if(S.navOn&&d>1){const w=ancVia(16,S.ax,S.az,S.gx,S.gz,dt);dx=w[0]-S.ax;dz=w[1]-S.az;d=Math.sqrt(dx*dx+dz*dz)}if(d>1e-3){const q=Math.min(1,stp/d);S.ax+=dx*q;S.az+=dz*q;if(q*d>stp*.3)S.ahd=Math.atan2(dx,dz)}{const dg=Math.hypot(S.gx-S.ax,S.gz-S.az);if(S.amv&&dg>1.2)S.atr=1;else if(!S.amv||dg<.5)S.atr=0}
    {if(TRR[16]){TRR[16]=0;TCC[16]=0}const cc=S.cobra&&S.form==='coluna'&&S.ctr?1:0;if(cc&&!TCC[16])trReset(16,S.ax,S.az,S.gf);TCC[16]=cc;if(cc)trAnda(16,S.ax,S.az,S.gf)}
    for(let s=0;s<S.nSec;s++){S.samv[s]=0;if(!S.secOwn[s]){TCC[s]=0;continue}dx=S.secx[s]-S.sax[s];dz=S.secz[s]-S.saz[s];d=Math.sqrt(dx*dx+dz*dz);S.samv[s]=d>.02?1:0;if(S.navOn&&d>1){const w=ancVia(s,S.sax[s],S.saz[s],S.secx[s],S.secz[s],dt);dx=w[0]-S.sax[s];dz=w[1]-S.saz[s];d=Math.sqrt(dx*dx+dz*dz)}if(S.secOwn[s]===2&&d>.005)S.samv[s]=1;if(d>1e-3){const vq=(S.secOwn[s]===2?(S.run?2.95:1.8):(S.run?2.7:1.4))*dt*(1-.18*S.chuva),q=Math.min(1,vq/d);S.sax[s]+=dx*q;S.saz[s]+=dz*q;if(q*d>vq*.3)S.shd[s]=Math.atan2(dx,dz)}{const dg=Math.hypot(S.secx[s]-S.sax[s],S.secz[s]-S.saz[s]);if(S.samv[s]&&dg>1.2)S.str[s]=1;else if(!S.samv[s]||dg<.5)S.str[s]=0}
      {if(TRR[s]){TRR[s]=0;TCC[s]=0}const sc=S.cobra&&(S.sform[s]===2||(S.sform[s]===0&&S.form==='coluna'))&&!(S.str[s]&&Math.abs(wrap(S.shd[s]-S.secf[s]))>.9)?1:0;if(sc&&!TCC[s])trReset(s,S.sax[s],S.saz[s],S.secf[s]);TCC[s]=sc;if(sc)trAnda(s,S.sax[s],S.saz[s],S.secf[s])}}
    place();desfile(dt);ancVel(dt)}
  // v89d: a frente de uma formação virada para f: a ponta dela mais adiante nessa direção, no meio de lado (no quadrado, o centro).
  // sec<0: a companhia (as seções que andam com ela); senão, essa seção. Devolve [x, z da frente, x, z do centro] ou null
  // v89d: com o destino (tx, tz), a frente vai adiante o fundo da formação (o comprimento da coluna), sem passar do destino: a
  // formação se refaz toda do lado de lá e ninguém anda para longe dele (só o que a própria vaga final pedir)
  function frenteEm(f,sec,tx,tz){const ok=function(i){if(!up(i)||S.sown[i]||S.shs[i]>=0||S.sdrv[i]||S.sbrd[i])return false;const k=S.sec[i];return sec>=0?k===sec:(k>=0&&!S.secOwn[k])};let cx=0,cz=0,n=0;
    for(let i=0;i<S.nS;i++)if(ok(i)){cx+=S.sx[i];cz+=S.sz[i];n++}if(!n)return null;cx/=n;cz/=n;const F=fwd(f);let vm=-1e9;for(let i=0;i<S.nS;i++)if(ok(i)){const v=(S.sx[i]-cx)*F[0]+(S.sz[i]-cz)*F[1];if(v>vm)vm=v}
    if(sec>=0?S.sform[sec]===3:S.form==='quadrado')vm=0;
    if(tx!==undefined){let D=0;if(sec>=0){for(let i=0;i<S.nS;i++)if(ok(i)){const v=(S.slx[i]-SCX[sec])*SFX[sec]+(S.slz[i]-SCZ[sec])*SFZ[sec];if(-v>D)D=-v}}else{const Fo=fwd(S.gf);for(let i=0;i<S.nS;i++)if(ok(i)){const v=(S.slx[i]-S.ax)*Fo[0]+(S.slz[i]-S.az)*Fo[1];if(-v>D)D=-v}}
      const pt=(tx-cx)*F[0]+(tz-cz)*F[1];vm=Math.min(vm+Math.min(D,60),Math.max(vm,pt))}
    return [cx+F[0]*vm,cz+F[1]*vm,cx,cz]}
  // ordem de marcha: a companhia, a seção ou o homem escolhido vai para (x, z); a frente fica virada para onde vai (ou para f)
  // v102: O LUGAR LIVRE no destino (x, z) da frente de uma formação virada para f, com fundo D: em cada palmo de fundo (de 0,5 em 0,5 m),
  // quanto chão livre há para cada lado (até 45 m). Devolve [o meio possível mais perto do ponto pedido (de lado, + = direita), a meia
  // largura que cabe ali], ou null se nenhuma largura cabe
  const LUG=[0,0];
  // o chão livre de (x, z) no sentido (dx, dz), até mx metros, passando por cima das coisas pequenas (um poste, um poço, um toco: o que
  // tem menos de 3 m no sentido do raio e chão livre a 2 m dos dois lados de través); um muro (fino ou grosso) ou um prédio param o raio
  function livreQ(x,z){const q=navQ(x,z);return q>=0&&nav[q]===0}
  function raioLongo(x,z,dx,dz,mx){let t=.25;while(t<=mx){if(livreQ(x+dx*t,z+dz*t)){t+=.25;continue}let t2=t;while(t2<=mx&&!livreQ(x+dx*t2,z+dz*t2))t2+=.25;if(t2-t>3)return t-.25;
      const tm=(t+t2)/2,px=x+dx*tm,pz=z+dz*tm;if(!(livreQ(px+dz*2,pz-dx*2)&&livreQ(px-dz*2,pz+dx*2)))return t-.25;t=t2}return mx}
  function lugarLivre(x,z,f,D,h){const F=fwd(f),Rx=F[1],Rz=-F[0];let lo=-1e9,hi=1e9;
    for(let v=0;v<=D+.01;v+=.5){const px=x-F[0]*v,pz=z-F[1]*v,q=navQ(px,pz);if(q<0||nav[q]!==0)continue;const r=raioLongo(px,pz,Rx,Rz,45),l=raioLongo(px,pz,-Rx,-Rz,45);
      if(-l+h>lo)lo=-l+h;if(r-h<hi)hi=r-h}
    if(lo>hi+1e-6)return null;LUG[0]=lo>0?lo:hi<0?hi:0;return LUG}
  // a companhia em linha mandada para (x, z), virada para f: se não cabe, desloca de lado ou engrossa. Devolve o ponto (talvez
  // deslocado)
  function cabeNoLugar(x,z,f){S.rkFit=0;if(S.form!=='linha')return [x,z];let m=0;for(let k=0;k<S.nSec;k++)if(!S.secOwn[k])m++;if(!m)return [x,z];
    const F=fwd(f),Rx=F[1],Rz=-F[0],NK=[];for(let k=0;k<S.nSec;k++)NK.push(S.secOwn[k]?-1:secNk(k));
    for(let R=S.ranks;R<=8;R++){let W=.8;for(let k=0;k<S.nSec;k++)if(NK[k]>=0)W+=Math.max(1,Math.ceil(NK[k]/R))*FILE+.45;const Dp=R*RANK+2.2,L=lugarLivre(x,z,f,Dp,W/2);
      if(L){if(R>S.ranks)S.rkFit=R;return [x+Rx*L[0],z+Rz*L[0]]}}
    S.rkFit=8;return [x,z]}
  S.order=function(x,z,f){x=Math.max(-HALF,Math.min(HALF,x));z=Math.max(-HALF,Math.min(HALF,z));
    if(S.man>=0&&up(S.man)){const i=S.man;S.satk[i]=-1;S.sspt[i]=-1;if(f===undefined){const dx=x-S.sx[i],dz=z-S.sz[i];f=dx*dx+dz*dz>.5?Math.atan2(dx,dz):S.sf[i]}S.sown[i]=1;S.slx[i]=x;S.slz[i]=z;S.slf[i]=f;S.sbk[i]=-1;if(S.shs[i]>=0){S.shs[i]=-1;S.sst[i]=0}if(S.ss[i]===S_BUILD)S.ss[i]=S_FORM}
    else if(S.sel<0){const c0=frenteEm(S.gf,-1);if(f===undefined){const ox=c0?c0[2]:S.ax,oz=c0?c0[3]:S.az,dx=x-ox,dz=z-oz;f=dx*dx+dz*dz>9?Math.atan2(dx,dz):S.gf}
      {const cn=cabeNoLugar(x,z,f);x=cn[0];z=cn[1]}
      {const dg=Math.abs(wrap(f-(GFW?GFC:S.gf))),tv=Math.atan2(x-S.ax,z-S.az),ct=Math.hypot(x-S.ax,z-S.az)<2||Math.abs(wrap(tv-f))<.75;
        if(S.form==='linha'&&dg>.05&&dg<=2.6){if(!GFW){GFW=1;GFC=S.gf}frente(16);GFR=Math.max(3,FR[0]/2)}
        else{if(GFW){GFW=0;S.gf=GFC}if(!(S.form==='coluna'&&S.cobra&&ct&&TCC[16]&&dg<=2.6)&&Math.abs(wrap(f-S.gf))>.7){const q=frenteEm(f,-1,x,z);if(q){S.ax=q[0];S.az=q[1];APn[16]=0;TRR[16]=1}}}}S.gx=x;S.gz=z;S.gf=f;S._og=7;{const tv=Math.atan2(x-S.ax,z-S.az);S.ctr=Math.hypot(x-S.ax,z-S.az)<2||Math.abs(wrap(tv-f))<.75?1:0}}
    else{const s=S.sel,era=S.secOwn[s];for(let i=0;i<S.nS;i++)if(S.sspt[i]>=0&&S.sec[i]===s){S.sspt[i]=-1;S.sown[i]=0}ownSec(s);S.secOwn[s]=1;S.secSolto[s]=1;const f0=S.secf[s];if(f===undefined){const c0=frenteEm(f0,s),ox=c0?c0[2]:S.sax[s],oz=c0?c0[3]:S.saz[s],dx=x-ox,dz=z-oz;f=dx*dx+dz*dz>4?Math.atan2(dx,dz):f0}
      {const dg=Math.abs(wrap(f-(SFW[s]?SFC[s]:f0))),tv=Math.atan2(x-S.sax[s],z-S.saz[s]),ct=Math.hypot(x-S.sax[s],z-S.saz[s])<2||Math.abs(wrap(tv-f))<.75,col=S.sform[s]===2||(S.sform[s]===0&&S.form==='coluna');
        if(era&&secLinha(s)&&dg>.05&&dg<=2.6){if(!SFW[s]){SFW[s]=1;SFC[s]=f0}frente(s);SFR[s]=Math.max(3,FR[0]/2)}
        else{if(SFW[s]){SFW[s]=0}if(!era||!(col&&S.cobra&&ct&&TCC[s]&&dg<=2.6)&&Math.abs(wrap(f-f0))>.7){const q=frenteEm(f,s,x,z);if(q){S.sax[s]=q[0];S.saz[s]=q[1];APn[s]=0;TRR[s]=1}}}}S.secx[s]=x;S.secz[s]=z;S.secf[s]=f}S.reslot();S.events.push([4,x,z,f])};
  S.turn=function(d){if(S.man>=0){S.slf[S.man]=wrap(S.slf[S.man]+d);return}if(S.sel<0){if(S.form==='linha'&&Math.abs(d)<=2.6){if(!GFW){GFW=1;GFC=S.gf}frente(16);GFR=Math.max(3,FR[0]/2)}else if(GFW){GFW=0;S.gf=GFC}S.gf=wrap(S.gf+d)}
    else{const s=S.sel,era=S.secOwn[s];ownSec(s);if(era&&secLinha(s)&&Math.abs(d)<=2.6){if(!SFW[s]){SFW[s]=1;SFC[s]=S.secf[s]}frente(s);SFR[s]=Math.max(3,FR[0]/2)}else SFW[s]=0;S.secf[s]=wrap(S.secf[s]+d)}S.reslot()};
  S.face=function(f){if(S.man>=0){S.slf[S.man]=f;return}if(S.sel<0)S.gf=f;else{ownSec(S.sel);S.secf[S.sel]=f}S.reslot()};
  S.rejoin=function(){for(let s=0;s<16;s++){S.secOwn[s]=0;S.secSolto[s]=0;S.sform[s]=0;S.sfil[s]=0}for(let i=0;i<S.nS;i++){if(S.shs[i]>=0){if(S.sgar[i]){if(S.sin[i]){S.sst[i]=3;abrePorta(S.H[S.shs[i]],i)}else leaveParty(i)}else if(S.sin[i])S.sst[i]=3;continue}S.sown[i]=0;S.sbk[i]=-1}S.man=-1;S.reslot()};
  S.junta=function(){let n=0;for(let s=0;s<16;s++)if(S.secOwn[s]===1){S.secOwn[s]=0;S.secSolto[s]=0;S.sform[s]=0;S.sfil[s]=0;n++}
    for(let i=0;i<S.nS;i++){if(!up(i)||!S.sown[i]||S.shs[i]>=0||S.sdrv[i]||S.sbrd[i]||S.ss[i]===S_BUILD||S.ss[i]===S_DRAG||S.ss[i]===S_HEAL)continue;S.sown[i]=0;S.sbk[i]=-1;S.satk[i]=-1;n++}S.man=-1;S.reslot();return n};
  S.setForm=function(n){S.form=n;S.rkFit=0;S.sform.fill(0);TRR.fill(1);S.ctr=1;S.reslot()};
  // v76: a formação de marcha (a página diz onde cada pelotão deve estar): prende a seção a um destino próprio, como uma ordem
  // de pelotão, sem a marcar como solta; devolve true se ela acabou de ser presa (então a página refaz as vagas)
  S.secPrende=function(k,x,z,f){const nov=!S.secOwn[k];if(nov){S.sax[k]=SCX[k];S.saz[k]=SCZ[k];S.secf[k]=SFF[k];S.secOwn[k]=1;
      if(TCC[16]&&S.cobra){const b=k*TN;for(let j=0;j<TN;j++){trAt(16,S.ax,S.az,-S.spv[k]+.5*j,TQ);TRX[b+j]=TQ[0]+TQ[3]*S.spu[k];TRZ[b+j]=TQ[1]-TQ[2]*S.spu[k]}TRH[k]=0;TRL[k]=TN;TCC[k]=1}}S.secOwn[k]=2;S.secx[k]=x;S.secz[k]=z;S.secf[k]=f;return nov};
  S.secFace=function(k){return SFF[k]};
  // v91: as vagas do estado-maior na formação de marcha (a página põe cada um onde estava quando se salvou); soltas com a formação
  S.estVaga=function(i,x,z,f){S.eon[i]=1;S.eox[i]=x;S.eoz[i]=z;S.eof[i]=f};S.estSolta=function(){S.eon.fill(0)};
  S.secAnc=function(k){return S.secOwn[k]?[S.secx[k],S.secz[k]]:[SCX[k],SCZ[k]]};
  S.secSolta=function(){for(let k=0;k<16;k++){S.secOwn[k]=0;S.secSolto[k]=0;S.sform[k]=0;S.sfil[k]=0}S.eon.fill(0);S.reslot()};
  // v77: a formação de um pelotão só (linha, coluna ou quadrado) e as fileiras dele; um pelotão que estava na formação da
  // companhia sai dela ali onde está (e volta quando se toca na companhia)
  S.setSecForm=function(k,n){if(k<0||k>=S.nSec)return;const m=n==='linha'?1:n==='coluna'?2:n==='quadrado'?3:0;if(!S.secOwn[k]){ownSec(k);S.secOwn[k]=1;S.secSolto[k]=1}S.sform[k]=m;S.reslot()};
  S.setSecRanks=function(k,n){if(k<0||k>=S.nSec)return;if(!S.secOwn[k]){ownSec(k);S.secOwn[k]=1;S.secSolto[k]=1}S.sfil[k]=Math.max(1,Math.min(3,n|0));S.reslot()};
  S.secForm=function(k){const m=S.sform[k];return m===1?'linha':m===2?'coluna':m===3?'quadrado':S.form};
  S.setRanks=function(n){S.rkFit=0;S.ranks=Math.max(1,Math.min(3,n|0));S.sfil.fill(0);S.reslot()};
  // v64: a companhia em 1, 2 ou 3 pelotões. Os homens das oito seções de origem são repartidos por igual, na ordem das seções
  // (o 1º pelotão fica com as primeiras); cada pelotão passa a ser uma "seção" grande, com flâmula, ordens e formação própria
  // v72: os aliados que se juntam (franceses e prussianos, seções de origem 8 e 9) formam um pelotão à parte, o misto, depois
  // dos da companhia; ele existe enquanto houver um deles vivo
  S.mixSec=-1;
  S.setDiv=function(n){n=Math.max(1,Math.min(3,n|0));const L=[],A=[],RF=[];for(let i=0;i<S.nS;i++){if(S.sec8[i]<0)continue;if(S.sec8[i]===10)RF.push(i);else if(S.sec8[i]>=8)A.push(i);else L.push(i)}L.sort(function(a,b){return S.sec8[a]-S.sec8[b]||a-b});
    const N=L.length;for(let j=0;j<N;j++)S.sec[L[j]]=Math.min(n-1,Math.floor(j*n/N));const mix=A.some(function(i){return S.ss[i]<S_DYING});let rs=n;S.fraSec=-1;S.pruSec=-1;
    if(S.sepNac){// v80: em Hougoumont sozinho, franceses e prussianos em pelotões separados (cada um com o seu cartão)
      const FR=A.filter(function(i){return S.sec8[i]===8}),PR=A.filter(function(i){return S.sec8[i]!==8});
      if(FR.some(function(i){return S.ss[i]<S_DYING})){FR.forEach(function(i){S.sec[i]=rs});S.fraSec=rs++}else FR.forEach(function(i){S.sec[i]=n-1});
      if(PR.some(function(i){return S.ss[i]<S_DYING})){PR.forEach(function(i){S.sec[i]=rs});S.pruSec=rs++}else PR.forEach(function(i){S.sec[i]=n-1})}
    else{A.forEach(function(i){S.sec[i]=mix?n:n-1});if(mix)rs++}
    const rif=RF.some(function(i){return S.ss[i]<S_DYING});RF.forEach(function(i){S.sec[i]=rif?rs:n-1});
    S.nSec=rs+(rif?1:0);S.mixSec=mix&&!S.sepNac?n:-1;S.rifSec=rif?rs:-1;S.div=n;for(let k=0;k<16;k++){S.secOwn[k]=0;S.secSolto[k]=0;S.sform[k]=0;S.sfil[k]=0}if(S.sel>=S.nSec)S.sel=-1;S.reslot()};
  // v72: um homem cai ferido (o francês que já vem ferido entra assim na companhia: alguém o leva ao cirurgião)
  S.wound=function(i){if(i>=0&&i<S.nS&&S.ss[i]<S_DOWN)fall(i)};
  S.halt=function(){if(S.sel<0){S.gx=S.ax;S.gz=S.az}else if(S.secOwn[S.sel]){S.secx[S.sel]=S.sax[S.sel];S.secz[S.sel]=S.saz[S.sel]}};
  S.attack=function(i,zi){if(i<0||!up(i)||zi<0||S.zs[zi]>=Z_DYING)return false;if(S.shs[i]>=0){S.shs[i]=-1;S.sst[i]=0}S.sown[i]=1;S.sbk[i]=-1;S.satk[i]=zi;if(S.ss[i]===S_BUILD)S.ss[i]=S_FORM;return true};
  S.rescue=function(i,w){if(i<0||!up(i)||w<0||S.ss[w]!==S_DOWN||i===w||S.ss[i]===S_MELEE||S.ss[i]===S_GRAB)return false;const o=S.sby[w];if(o>=0&&o!==i){S.srs[o]=-1;if(S.ss[o]===S_DRAG||S.ss[o]===S_HEAL){S.ss[o]=S_FORM;S.st[o]=0}}
    if(S.ss[i]===S_LOAD)S.slt[i]=S.st[i];S.satk[i]=-1;S.ss[i]=S_DRAG;S.st[i]=0;S.sth[i]=0;S.srs[i]=w;S.sby[w]=i;S.sdt[i]=0;return true};
  S.pickZ=function(x,z,r){let b=-1,bd=r*r;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=Z_DYING||(S.zin[i]&&!S.H[S.zin[i]-1].open))continue;const dx=S.zx[i]-x,dz=S.zz[i]-z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=i}}return b};
  S.pickDown=function(x,z,r){let b=-1,bd=r*r;for(let i=0;i<S.nS;i++){if(S.ss[i]!==S_DOWN)continue;const dx=S.sx[i]-x,dz=S.sz[i]-z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=i}}return b};
  S.release=function(i){if(i>=0)S.satk[i]=-1;if(i>=0&&S.shs[i]>=0){if(S.sin[i]){S.sst[i]=3;if(S.sgar[i])abrePorta(S.H[S.shs[i]],i)}else leaveParty(i);return}if(i>=0){S.sown[i]=0;S.sbk[i]=-1;if(S.ss[i]===S_BUILD)S.ss[i]=S_FORM}S.reslot()};
  // o homem de pé mais perto de (x, z), até r metros (para escolher com o dedo)
  S.pick=function(x,z,r){let b=-1,bd=r*r;for(let i=0;i<S.nS;i++){if(!up(i))continue;const dx=S.sx[i]-x,dz=S.sz[i]-z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=i}}return b};
  // obra do pioneiro i em (x, z), de frente para f: tipo 0 barricada, 1 trincheira. Ele vai até lá e trabalha BUILD_T segundos
  // v65: tipo 2 + w = consertar a roda da carroça w (o pioneiro, ou, sem ele, um fuzileiro ou sargento, mais devagar)
  S.build=function(i,x,z,f,tipo){if(i<0||!up(i)||(S.kind[i]!==K_PIO&&!((tipo|0)>=2&&(tipo|0)<9&&(S.kind[i]===K_FUZ||S.kind[i]===K_SGT)))||S.sdrv[i])return false;const F=fwd(f);S.sown[i]=1;S.slx[i]=x-F[0]*.9;S.slz[i]=z-F[1]*.9;S.slf[i]=f;
    if(S.navOn){if(navSujo)navFaz();const O=new Float32Array(8),ax=x-F[0]*.9,az=z-F[1]*.9,bx=x+F[0]*.9,bz=z+F[1]*.9,qa=navQ(ax,az),qb=navQ(bx,bz),la=qa>=0&&NS[nav[qa]]>=0,lb=qb>=0&&NS[nav[qb]]>=0;let ca=1e9,cb=1e9;
      if(la){ca=Math.hypot(ax-S.sx[i],az-S.sz[i]);if(!navLos(S.sx[i],S.sz[i],ax,az,2)){navPath(S.sx[i],S.sz[i],ax,az,O,2);ca=navCusto}}if(lb){cb=Math.hypot(bx-S.sx[i],bz-S.sz[i]);if(!navLos(S.sx[i],S.sz[i],bx,bz,2)){navPath(S.sx[i],S.sz[i],bx,bz,O,2);cb=navCusto}}
      if(cb<ca-1.5){S.slx[i]=bx;S.slz[i]=bz}else if(ca>=1e9&&cb>=1e9){const pq=navPerto(navQ(x,z),1);if(pq>=0){S.slx[i]=ncx(pq);S.slz[i]=ncz(pq)}}}
    S.sbx[i]=x;S.sbz[i]=z;S.sbf[i]=f;S.sbk[i]=tipo|0;S.slt[i]=0;if(S.ss[i]===S_BUILD)S.ss[i]=S_FORM;S.reslot();return true};
  function finishWork(i){const x=S.sbx[i],z=S.sbz[i],f=S.sbf[i];let t=S.sbk[i];S.sbk[i]=-1;if(t>=2&&t<9){S.sown[i]=0;S._re=1;S.events.push([26,x,z,t-2]);return}if(t===9){S.works.push([x,z,f,3,EST_HP,EST_HP]);obst.push({x:x,z:z,hx:1.55,hz:.45,ry:f});oAdd(obst.length-1);S.events.push([7,x,z,f,3]);return}S.works.push(t===0&&S.barHp>0?[x,z,f,t,S.barHp,S.barHp]:[x,z,f,t]);
    if(t===0){obst.push({x:x,z:z,hx:1.55,hz:.5,ry:f});oAdd(obst.length-1)}else{const F=fwd(f);S.slow.push({x:x+F[0]*.6,z:z+F[1]*.6,c:Math.cos(f),s:Math.sin(f),hx:1.85,hz:.85,k:.14});S.cover.push({x:x-F[0]*.85,z:z-F[1]*.85,c:Math.cos(f),s:Math.sin(f),hx:1.9,hz:.6})}S.events.push([7,x,z,f,t])}
  // v79: OS CANHÕES de Hougoumont. Cada peça tem uma guarnição (pessoas aliadas); com metade dela de pé, carrega em 11 s (mais
  // devagar com menos gente) e, carregada, dispara metralha no leque de 50 graus à frente quando há 3 ou mais infectados a até
  // 55 m dele (ou um a menos de 16 m): cada um no leque cai com chance que diminui com a distância (até 12 de uma vez)
  S.addGun=function(x,z,f,crew){S.guns.push({x:x,z:z,f:f,crew:crew||[],t:4+rnd()*3,arc:.44,rng:55,tiros:0,mortos:0});return S.guns.length-1};
  function gunsStep(dt){FB_IGN=-1;FB_H=1.45;for(let g=0;g<S.guns.length;g++){const G=S.guns[g];let vivos=0;for(const p of G.crew)if(p<S.nP&&S.ps[p]<P_DYING&&S.pk[p]===P_ALI)vivos++;G.vivos=vivos;if(!vivos)continue;
      if(G.mun!==undefined&&G.mun<=0)continue;G.t-=dt*Math.min(1,vivos/4+.25);if(G.t>0)continue;const L=[];let perto=false;const r2=G.rng*G.rng;
      for(let i=0;i<S.nZ;i++){if(S.zs[i]>=Z_DYING||S.zin[i])continue;const dx=S.zx[i]-G.x,dz=S.zz[i]-G.z,d2=dx*dx+dz*dz;if(d2>r2||d2<1)continue;if(Math.abs(wrap(Math.atan2(dx,dz)-G.f))>G.arc)continue;if(S.fogoLos&&fogoBarrado(G.x,G.z,S.zx[i],S.zz[i]))continue;const d=Math.sqrt(d2);L.push([d,i]);if(d<(G.mun!==undefined?12:16))perto=true}
      if(G.mun!==undefined?(L.length<6&&!(perto&&L.length>=3)):(L.length<3&&!perto)){G.t=.5;continue}L.sort(function(a,b){return a[0]-b[0]});let k=0;
      for(const q of L){if(k>=12)break;const ch=q[0]<8?.95:Math.max(.25,.95-(q[0]-8)/62);if(rnd()<ch){killZ(q[1],0,-1);k++}}
      G.tiros++;G.mortos+=k;G.t=11;S.events.push([45,G.x,G.z,G.f,k]);noise(G.x,G.z,160);if(G.mun!==undefined&&--G.mun<=0)S.events.push([49,G.x,G.z,g])}}
  S.gunsStep=gunsStep;
  // v78: uma barricada pronta, posta pela página (o acampamento cercado dos franceses): igual à que o pioneiro termina
  // v82: tira do mapa os infectados que fn(i) apontar (sem corpo, sem evento): a fazenda vazia antes da batalha
  S.zLimpa=function(fn){let n=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=Z_DEAD||(fn&&!fn(i)))continue;S.zs[i]=Z_DEAD;S.zin[i]=0;S.zfree.push(i);n++}
    if(n)for(let i=0;i<S.nS;i++){if(S.stg[i]>=0&&S.zs[S.stg[i]]>=Z_DEAD)S.stg[i]=-1;if(S.sgz[i]>=0&&S.zs[S.sgz[i]]>=Z_DEAD)S.sgz[i]=-1;if(S.satk[i]>=0&&S.zs[S.satk[i]]>=Z_DEAD)S.satk[i]=-1}return n};
  // v82: as barricadas cedem (só onde S.barHp > 0: Hougoumont). Cada infectado de pé encostado nela (até seis) gasta um ponto por
  // segundo. A cada quarto perdido, o evento 48 (a madeira estala); no fim, o 47: a barricada sai das obras e dos obstáculos
  S.portoes=[];
  function portoesIni(dx,dz){const old=S.portoes;S.portoes=[];for(let k=0;k<obst.length;k++){const b=obst[k];if(!b.gate||Math.abs(b.x)>1e6)continue;let hp=b.gate;for(let q=0;q<old.length;q++){const p=old[q];if(Math.abs(p.x-(dx||0)-b.x)<.5&&Math.abs(p.z-(dz||0)-b.z)<.5)hp=p.hp}
      if(hp<=0){S.portoes.push({x:b.x,z:b.z,ry:b.ry||0,hx:b.hx,hz:b.hz,hp:0,hp0:b.gate,o:b});b.x=1e7;b.z=1e7;continue}S.portoes.push({x:b.x,z:b.z,ry:b.ry||0,hx:b.hx,hz:b.hz,hp:hp,hp0:b.gate,o:b})}}
  portoesIni(0,0);
  // o portão k cede (ou já vem cedido de um jogo guardado)
  S.portaoAbre=function(k,quieto){const g=S.portoes[k];if(!g||!(g.hp>0))return;g.hp=0;g.o.x=1e7;g.o.z=1e7;navSujo=1;if(!quieto){S.events.push([47,g.x,g.z,g.ry,5,k]);noise(g.x,g.z,60)}};
  function portDano(dt){for(let k=0;k<S.portoes.length;k++){const g=S.portoes[k];if(!(g.hp>0))continue;const c=Math.cos(g.ry),sn=Math.sin(g.ry),R2=(g.hx+.7)*(g.hx+.7)+(g.hz+1.1)*(g.hz+1.1);let n=0;
      for(let i=0;i<S.nZ&&n<8;i++){const st=S.zs[i];if(st>=Z_DYING||st===Z_EAT||st===Z_EATW||S.zin[i])continue;const ex=S.zx[i]-g.x,ez=S.zz[i]-g.z;if(ex*ex+ez*ez>R2)continue;if(Math.abs(ex*c-ez*sn)<g.hx+.5&&Math.abs(ex*sn+ez*c)<g.hz+.95)n++}
      g.n=n;if(!n)continue;const q0=Math.ceil(g.hp/g.hp0*4);g.hp-=Math.min(n,5)*dt;S.events.push([34,g.x,g.z,-1-k]);
      if(g.hp<=0){g.hp=1;S.portaoAbre(k)}else if(Math.ceil(g.hp/g.hp0*4)<q0)S.events.push([48,g.x,g.z,Math.ceil(g.hp/g.hp0*4),5])}}
  function barDano(dt){for(let k=S.works.length-1;k>=0;k--){const w=S.works[k],est=w[3]===3;if((w[3]!==0&&!est)||!(w[4]>0))continue;const c=Math.cos(w[2]),sn=Math.sin(w[2]);let n=0;
      for(let i=0;i<S.nZ&&n<6;i++){const st=S.zs[i];if(st>=Z_DYING||st===Z_EAT||st===Z_EATW||S.zin[i])continue;const ex=S.zx[i]-w[0],ez=S.zz[i]-w[1];if(ex*ex+ez*ez>7.3)continue;
        if(Math.abs(ex*c-ez*sn)<2.1&&Math.abs(ex*sn+ez*c)<1.35){n++;
          // v83: as estacas ferem quem as empurra: a cada meio segundo, um em doze fica espetado
          if(est&&rnd()<.085){killZ(i,1,-1);S.events.push([52,S.zx[i],S.zz[i],i])}}}
      if(!n)continue;const h0=w[4],q0=Math.ceil(h0/w[5]*4);w[4]=h0-Math.min(n,4)*dt;
      if(!est){w[6]=(w[6]||0)+dt;if(w[6]>=2){w[6]=0;for(let i=0;i<S.nZ;i++){const st=S.zs[i];if((st!==Z_WALK&&st!==Z_CHASE&&st!==Z_IDLE)||S.zin[i])continue;const ex=S.zx[i]-w[0],ez=S.zz[i]-w[1];if(ex*ex+ez*ez>7.3)continue;const lx=ex*c-ez*sn,lz=ex*sn+ez*c;if(Math.abs(lx)>1.7||Math.abs(lz)>1.35)continue;
          const nz=(lz<0?1:-1)*1.0;S.zx[i]=w[0]+lx*c+nz*sn;S.zz[i]=w[1]-lx*sn+nz*c;S.events.push([50,w[0],w[1],i]);break}}}
      if(w[4]<=0){S.works.splice(k,1);const hz=est?.45:.5;for(let j=obst.length-1;j>=0;j--){const o=obst[j];if(o.hx===1.55&&o.hz===hz&&Math.abs(o.x-w[0])<.02&&Math.abs(o.z-w[1])<.02){o.x=1e7;o.z=1e7;navSujo=1;break}}S.events.push([47,w[0],w[1],w[2],w[3]])}
      else if(Math.ceil(w[4]/w[5]*4)<q0)S.events.push([48,w[0],w[1],Math.ceil(w[4]/w[5]*4)])}}
  // v83: OS INFECTADOS ESCALAM MUROS AMONTOANDO-SE. Quem empurra um muro ou uma sebe (o retângulo fino que o barrou) conta para o
  // monte daquele trecho (de 5 em 5 metros); com cinco ou mais, o monte sobe (os de trás ficam por cima) e, a cada dois segundos e
  // meio, o de cima passa para o outro lado. Com menos de cinco não há monte e ninguém passa
  const ZUP=S.zup=F32(MAXZ);let NZM=0,sobeF=0;
  const ZAS=S.zass=new Uint8Array(MAXZ),ZAX=S.zax=F32(MAXZ),ZAZ=S.zaz=F32(MAXZ),pNeed=function(h){return Math.max(3,Math.min(8,Math.round(h*1.75+.3)))},ZSB=S.zsb=F32(MAXZ);S.obstArr=obst;
  const ZMB=S.zmb=new Int32Array(MAXZ).fill(-1),ZPL=S.zpl=F32(MAXZ),PIL=new Map(),ZPN=S.zpn=new Uint8Array(MAXZ),ZRT=S.zrt=F32(MAXZ),ZPT=S.zpt=F32(MAXZ);
  function pilha(dt){const M=new Map();for(let i=0;i<S.nZ;i++){ZPL[i]=0;ZPN[i]=0;const hb=ZMB[i];if(hb<0||(S.zvolta&&!ZAS[i]))continue;const st=S.zs[i];if((st!==Z_CHASE&&st!==Z_WALK)||S.zin[i])continue;const b=obst[hb];if(!b||b.r!==undefined)continue;
      const fz=b.hz<=b.hx,m=fz?b.hz:b.hx,L=fz?b.hx:b.hz;if(m<.28||m>=.8||L<2||b.gate||(b.hx===1.55&&(b.hz===.5||b.hz===.45)))continue;const ex=S.zx[i]-b.x,ez=S.zz[i]-b.z,la=fz?ex*b.c-ez*b.s:ex*b.s+ez*b.c,lt=fz?ex*b.s+ez*b.c:ex*b.c-ez*b.s;
      if(Math.abs(lt)>m+1.6)continue;const key=hb*64+Math.floor((la+L)/5)*2+(lt<0?0:1);let q=M.get(key);if(!q){q=[];M.set(key,q)}q.push(i,Math.abs(lt))}
    PIL.forEach(function(v,k){if(!M.has(k))PIL.delete(k)});
    {const B=new Map();M.forEach(function(q,key){const k2=Math.floor(key/64)*2+(key&1),n=q.length/2,o=B.get(k2);const bn=(key%64)>>1;if(!o||n>o[1]||(n===o[1]&&bn<o[0]))B.set(k2,[bn,n])});
      M.forEach(function(q,key){const hb=Math.floor(key/64),sd=key&1,bin=(key%64)>>1,n=q.length/2,o=B.get(hb*2+sd);if(!o||o[0]===bin||o[1]<Math.max(2,n)||(o[1]===n&&o[0]>bin)||Math.abs(o[0]-bin)>3)return;{const b0=obst[hb];if(n>=pNeed((b0&&b0.h)||1.9))return}
        const b=obst[hb],fz=b.hz<=b.hx,m=fz?b.hz:b.hx,L=fz?b.hx:b.hz,la=o[0]*5+2.5-L,lt=(sd?1:-1)*(m+.5);let gx,gz;if(fz){gx=b.x+la*b.c+lt*b.s;gz=b.z-la*b.s+lt*b.c}else{gx=b.x+lt*b.c+la*b.s;gz=b.z-lt*b.s+la*b.c}
        const mv=function(X,Z,i){const ex=X[i]-b.x,ez=Z[i]-b.z;let lx=ex*b.c-ez*b.s,lz=ex*b.s+ez*b.c;if(fz)lx=la;else lz=la;X[i]=b.x+lx*b.c+lz*b.s;Z[i]=b.z-lx*b.s+lz*b.c};
        for(let k=0;k<n;k++){const i=q[k*2];if(S.fogoLos&&ZRT[i]>0)continue;S.zdx[i]=gx+(rnd()-.5)*1.6;S.zdz[i]=gz+(rnd()-.5)*1.6;S.zdt[i]=1.1;if(ZAS[i]===2){mv(ZAX,ZAZ,i);mv(S.zix,S.ziz,i)}}})}
    M.forEach(function(q,key){const n=q.length/2,b0=obst[Math.floor(key/64)],h=(b0&&b0.h)||1.9,need=pNeed(h),deg=(h-.35)/Math.max(1,need-2);for(let k=0;k<n;k++)ZPN[q[k*2]]=Math.min(255,n);if(n<3){PIL.delete(key);return}
      // o monte: uma rampa de corpos que sobe para o muro (os mais encostados nele ficam no alto, por cima dos de trás)
      const ord=[];for(let k=0;k<n;k++)ord.push([q[k*2+1],q[k*2]]);ord.sort(function(a,b){return a[0]-b[0]});for(let k=0;k<n;k++)ZPL[ord[k][1]]=Math.min(h-.3,deg*Math.max(0,n-2-k));
      // v84: o muro alto pede mais corpos (3 no murinho de 1 m, 5 no de 2 m, 7 no de 3 m) e demora mais; e nem todo o que tenta passa
      if(n<need){PIL.delete(key);return}const t=(PIL.get(key)||0)+dt;if(t<(1.6+h*.25)*Math.max(.4,Math.min(1,need/n))){PIL.set(key,t);return}PIL.set(key,0);
      const i=ord[Math.floor(rnd()*2)][1],hb=Math.floor(key/64),b=obst[hb],fz=b.hz<=b.hx,m=fz?b.hz:b.hx,ex=S.zx[i]-b.x,ez=S.zz[i]-b.z,la=fz?ex*b.c-ez*b.s:ex*b.s+ez*b.c,lt=fz?ex*b.s+ez*b.c:ex*b.c-ez*b.s,nt=(lt<0?1:-1)*(m+.75);
      if(rnd()<Math.min(.3,.05+.075*h)){// escorrega e cai para trás: fica um instante tonto (um em oito quebra o pescoço)
        const nq=(lt<0?-1:1)*(m+1.3+rnd()*.8);if(fz){S.zx[i]=b.x+la*b.c+nq*b.s;S.zz[i]=b.z-la*b.s+nq*b.c}else{S.zx[i]=b.x+nq*b.c+la*b.s;S.zz[i]=b.z-nq*b.s+la*b.c}ZPL[i]=0;ZMB[i]=-1;S.events.push([55,S.zx[i],S.zz[i],i]);if(h>1.6&&rnd()<.08)killZ(i,1);else{S.zs[i]=Z_HIT;S.zt[i]=-.8}return}
      if(fz){S.zx[i]=b.x+la*b.c+nt*b.s;S.zz[i]=b.z-la*b.s+nt*b.c}else{S.zx[i]=b.x+nt*b.c+la*b.s;S.zz[i]=b.z-nt*b.s+la*b.c}{const h0=ZPL[i],sx=ex+b.x,sz=ez+b.z,du=.9+h*.25;ZPL[i]=0;ZMB[i]=-1;S.zdt[i]=0;S.zf[i]=Math.atan2(S.zx[i]-sx,S.zz[i]-sz);ZSB[i]=du;S.events.push([51,S.zx[i],S.zz[i],i,sx,sz,h0,+h.toFixed(2),+du.toFixed(2),+S.zf[i].toFixed(3)])}})}
  // v105: o par de pontos de um assalto: do ponto de fora (x, z) ao de dentro (ix, iz), os muros e sebes escaláveis que o caminho
  // cruza; desliza o par de lado (até 6 m, de meio em meio metro) para que caia longe das divisas dos trechos de 5 m de cada um deles
  // e das pontas. Devolve [fora x, fora z, dentro x, dentro z, quantos cruza] ou null
  S.assalto=function(x,z,ix,iz){const dx=ix-x,dz=iz-z,d=Math.hypot(dx,dz)||1,px=-dz/d,pz=dx/d,C=[];
    for(let k=0;k<obst.length;k++){const o=obst[k];if(o.r!==undefined)continue;const fz=o.hz<=o.hx,m=fz?o.hz:o.hx,L=fz?o.hx:o.hz;if(m<.28||m>=.8||L<2||o.gate||(o.hx===1.55&&(o.hz===.5||o.hz===.45)))continue;const R=o.hx+o.hz+d+7;if(Math.abs(o.x-x)<R&&Math.abs(o.z-z)<R)C.push(k)}
    let best=null,bs=-1e9;for(let s=0;s<=24;s++){const sh=(s&1?1:-1)*Math.ceil(s/2)*.5,ax=x+px*sh,az=z+pz*sh,vis=new Set();let mg=1e9;
      for(let t=0;t<=1.0001;t+=.1/d){const qx=ax+dx*t,qz=az+dz*t;for(const k of C){if(vis.has(k))continue;const o=obst[k],ex=qx-o.x,ez=qz-o.z,lx=ex*o.c-ez*o.s,lz=ex*o.s+ez*o.c;
          if(Math.abs(lx)<o.hx&&Math.abs(lz)<o.hz){vis.add(k);const fz=o.hz<=o.hx,L=fz?o.hx:o.hz,la=fz?lx:lz,f=((la+L)/5)%1;mg=Math.min(mg,Math.min(f,1-f)*5,L-Math.abs(la))}}}
      if(!vis.size)continue;const sc=Math.min(mg,1.6)-Math.abs(sh)*.05;if(sc>bs){bs=sc;best=[ax,az,ix+px*sh,iz+pz*sh,vis.size]}}
    return best};
  S.addWork=function(x,z,f,t){t=t|0;if(t===3){S.works.push([x,z,f,3,EST_HP,EST_HP]);obst.push({x:x,z:z,hx:1.55,hz:.45,ry:f});oAdd(obst.length-1);S.events.push([7,x,z,f,3]);return}S.works.push(t===0&&S.barHp>0?[x,z,f,t,S.barHp,S.barHp]:[x,z,f,t]);if(t===0){obst.push({x:x,z:z,hx:1.55,hz:.5,ry:f});oAdd(obst.length-1)}else{const F=fwd(f);S.slow.push({x:x+F[0]*.6,z:z+F[1]*.6,c:Math.cos(f),s:Math.sin(f),hx:1.85,hz:.85,k:.14});S.cover.push({x:x-F[0]*.85,z:z-F[1]*.85,c:Math.cos(f),s:Math.sin(f),hx:1.9,hz:.6})}S.events.push([7,x,z,f,t])};
  // v78: o cirurgião só vai a um ferido se for seguro: nenhum infectado a 7 m dele, ou pelo menos três homens armados a 6 m
  // dele, de cobertura. Sem isso espera (e um companheiro arrasta o ferido para trás primeiro)
  function cirSeguro(w){if(nearestZ(S.sx[w],S.sz[w],7,0,PI)<0)return true;let n=0;for(let j=0;j<S.nS&&n<3;j++){if(j===w||!up(j)||S.sin[j])continue;const kj=S.kind[j],sj=S.ss[j];
      if(kj===K_CIR||kj===K_CAP||kj===K_BAN||kj===K_BN2||kj===K_TAM)continue;if(sj!==S_FORM&&sj!==S_AIM&&sj!==S_FIRE&&sj!==S_LOAD&&sj!==S_GUARD)continue;const ex=S.sx[j]-S.sx[w],ez=S.sz[j]-S.sz[w];if(ex*ex+ez*ez<36)n++}return n>=3}
  S.cirSeguro=cirSeguro;
  // ---------- grade dos infectados (refeita a cada passo)
  function gridBuild(){head.fill(-1);for(let i=0;i<S.nZ;i++){if(S.zs[i]>=Z_DYING)continue;if(S.zin[i]&&!S.H[S.zin[i]-1].open)continue;const gx=((S.zx[i]-G0)/CELL)|0,gz=((S.zz[i]-G0)/CELL)|0;if(gx<0||gz<0||gx>=GN||gz>=GN)continue;const c=gz*GN+gx;next[i]=head[c];head[c]=i}}
  // o infectado mais perto de (x, z) dentro de 'range', no cone 'cone' em volta da direção f (cone >= PI: qualquer lado)
  function nearestZ(x,z,range,f,cone){const r=Math.ceil(range/CELL),gx=((x-G0)/CELL)|0,gz=((z-G0)/CELL)|0;let best=-1,bd=range*range;
    for(let a=Math.max(0,gz-r);a<=Math.min(GN-1,gz+r);a++)for(let b=Math.max(0,gx-r);b<=Math.min(GN-1,gx+r);b++)for(let i=head[a*GN+b];i>=0;i=next[i]){if(S.zs[i]>=Z_DYING)continue;if(NZM===2?ZUP[i]<.5:(NZM===0&&ZUP[i]>=.5))continue;
        const dx=S.zx[i]-x,dz=S.zz[i]-z,d2=dx*dx+dz*dz;if(d2>=bd)continue;if(cone<PI&&Math.abs(wrap(Math.atan2(dx,dz)-f))>cone)continue;bd=d2;best=i}return best}
  S.nearestZ=nearestZ;
  // v77: DISCIPLINA DE FOGO. Cada infectado recebe no máximo três mosquetes apontados (dois, já perto); os outros escolhem o
  // seguinte. Com poucos infectados à vista (até três a 32 m da companhia), só se atira a 13 m ou menos, onde o tiro acerta
  const ZAIM=new Uint8Array(MAXZ);S._zth=0;
  function zAimCount(){ZAIM.fill(0,0,S.nZ);for(let i=0;i<S.nS;i++)if(S.ss[i]===S_AIM&&S.stg[i]>=0)ZAIM[S.stg[i]]++;
    let n=0;const x=S.ccx===undefined?S.ax:S.ccx,z=S.ccz===undefined?S.az:S.ccz,R=32,r=Math.ceil(R/CELL),gx=((x-G0)/CELL)|0,gz=((z-G0)/CELL)|0;
    for(let a=Math.max(0,gz-r);a<=Math.min(GN-1,gz+r)&&n<9;a++)for(let b=Math.max(0,gx-r);b<=Math.min(GN-1,gx+r);b++)for(let i=head[a*GN+b];i>=0;i=next[i]){if(S.zs[i]>=Z_DYING||S.zin[i])continue;const dx=S.zx[i]-x,dz=S.zz[i]-z;if(dx*dx+dz*dz<R*R)n++}
    S._zth=n}
  function nearestZA(x,z,range,f,cone){const r=Math.ceil(range/CELL),gx=((x-G0)/CELL)|0,gz=((z-G0)/CELL)|0;let best=-1,bd=range*range;
    for(let a=Math.max(0,gz-r);a<=Math.min(GN-1,gz+r);a++)for(let b=Math.max(0,gx-r);b<=Math.min(GN-1,gx+r);b++)for(let i=head[a*GN+b];i>=0;i=next[i]){if(S.zs[i]>=Z_DYING)continue;if(NZM===2?ZUP[i]<.5:(NZM===0&&ZUP[i]>=.5))continue;
        const dx=S.zx[i]-x,dz=S.zz[i]-z,d2=dx*dx+dz*dz;if(d2>=bd)continue;if(ZAIM[i]>=(d2<49?2:3))continue;if(cone<PI&&Math.abs(wrap(Math.atan2(dx,dz)-f))>cone)continue;if(S.fogoLos&&fogoBarrado(x,z,S.zx[i],S.zz[i]))continue;bd=d2;best=i}return best}
  // quanto tempo falta para o primeiro infectado que vem atrás de alguém chegar a (x, z): olha até 18 m. v66: o que corre atrás
  // de gente da estrada (civis, aliados numa casa) não conta, a não ser já em cima: senão a linha fica em guarda e não recarrega
  function arrival(x,z){const r=6,gx=((x-G0)/CELL)|0,gz=((z-G0)/CELL)|0;let best=99,bi=-1;
    for(let a=Math.max(0,gz-r);a<=Math.min(GN-1,gz+r);a++)for(let b=Math.max(0,gx-r);b<=Math.min(GN-1,gx+r);b++)for(let i=head[a*GN+b];i>=0;i=next[i]){const st=S.zs[i];if(st!==Z_CHASE&&st!==Z_ATK)continue;
        const dx=S.zx[i]-x,dz=S.zz[i]-z,d=Math.sqrt(dx*dx+dz*dz);if(S.ztg[i]<=-100&&d>4)continue;if(d>6){const tg=S.ztg[i];if(tg>=0){const ex=S.sx[tg]-x,ez=S.sz[tg]-z;if(ex*ex+ez*ez>16)continue}else continue}const t=Math.max(0,d-1.4)/(S.zsp[i]*S.zspK*(1-.18*S.chuva)*1.25);if(t<best){if(S.fogoLos&&d>1.6&&muroEntre(x,z,S.zx[i],S.zz[i]))continue;best=t;bi=i}}ARR[0]=best;ARR[1]=bi;return best}
  // v82: há um muro (ou sebe, casa, barricada) entre (x0,z0) e (x1,z1)? Amostra a reta de meio em meio metro na grade dos obstáculos.
  // O infectado do outro lado do muro não chega: quem está atrás do muro continua a recarregar e a atirar, em vez de ficar em guarda
  function muroEntre(x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,d=Math.sqrt(dx*dx+dz*dz);if(d<1.2)return false;const n=Math.ceil(d/.5);
    for(let k=1;k<n;k++){const x=x0+dx*k/n,z=z0+dz*k/n,gx=Math.floor((x-O0)/OC),gz=Math.floor((z-O0)/OC);if(gx<0||gz<0||gx>=ON||gz>=ON)continue;const L=ogrid[gz*ON+gx];if(!L)continue;
      for(let q=0;q<L.length;q++){const b=obst[L[q]];if(b.r!==undefined)continue;const ex=x-b.x,ez=z-b.z;if(Math.abs(ex)>b.R||Math.abs(ez)>b.R)continue;if(Math.abs(ex*b.c-ez*b.s)<b.hx+.05&&Math.abs(ex*b.s+ez*b.c)<b.hz+.05)return true}}return false}
  S.muroEntre=muroEntre;
  // v82: em Hougoumont (S.fogoLos) não se atira através das casas e dos celeiros. v104: nem por cima de muro ou sebe de 1,5 m ou
  // mais (só pelas frestas das janelas); por cima de cerca, mureta, balaustrada e barricada, sim. FB_IGN: o obstáculo da casa de
  // quem atira (de uma janela, a parede da própria casa não conta)
  let FB_IGN=-1,FB_H=1.45;
  function fogoBarrado(x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,d=Math.sqrt(dx*dx+dz*dz);if(d<2)return false;const n=Math.ceil(d/.5);
    for(let k=1;k<n;k++){const t=k/n,x=x0+dx*t,z=z0+dz*t,gx=Math.floor((x-O0)/OC),gz=Math.floor((z-O0)/OC);if(gx<0||gz<0||gx>=ON||gz>=ON)continue;const L=ogrid[gz*ON+gx];if(!L)continue;
      for(let q=0;q<L.length;q++){const b=obst[L[q]];if(b.r!==undefined||L[q]===FB_IGN)continue;const m=b.hx<b.hz?b.hx:b.hz;
        if(b.sebe&&t*d<4.5)continue;if(b.set&&naSeteira(b,x0,z0,dx/d,dz/d))continue;
        if(m<1){const M=b.hx<b.hz?b.hz:b.hx,bh=b.h>0?b.h:1.6;if(M<.6||(b.hx===1.55&&(b.hz===.5||b.hz===.45))||bh<1.5||(FB_H>2&&bh<FB_H+(1.2-FB_H)*t))continue}
        const ex=x-b.x,ez=z-b.z;if(Math.abs(ex)>b.R||Math.abs(ez)>b.R)continue;if(Math.abs(ex*b.c-ez*b.s)<b.hx+.05&&Math.abs(ex*b.s+ez*b.c)<b.hz+.05)return true}}return false}
  S.fogoBarrado=fogoBarrado;
  function muroPerto(x0,z0,x1,z1){for(let k=1;k<6;k++){const x=x0+(x1-x0)*k/6,z=z0+(z1-z0)*k/6,gx=Math.floor((x-O0)/OC),gz=Math.floor((z-O0)/OC);if(gx<0||gz<0||gx>=ON||gz>=ON)continue;const L=ogrid[gz*ON+gx];if(!L)continue;
      for(let q=0;q<L.length;q++){const b=obst[L[q]];if(b.r!==undefined||L[q]===FB_IGN)continue;const M=b.hx<b.hz?b.hz:b.hx;if(M<.6||(b.hx===1.55&&(b.hz===.5||b.hz===.45))||(b.h>0?b.h:1.6)<1.2)continue;
        const ex=x-b.x,ez=z-b.z;if(Math.abs(ex)>b.R||Math.abs(ez)>b.R)continue;if(Math.abs(ex*b.c-ez*b.s)<b.hx&&Math.abs(ex*b.s+ez*b.c)<b.hz)return true}}return false}
  S.muroPerto=muroPerto;
  function muroPerto0(x0,z0,x1,z1){const o=FB_IGN;FB_IGN=-1;const r=muroPerto(x0,z0,x1,z1);FB_IGN=o;return r}
  function vaoEntre(i,zi){const a=S.sin[i],b=S.zin[zi];if(a&&b)return false;if(S.sup[i]>=.5)return false;const h=S.H[(a||b)-1];if(!h)return false;
    const sx=S.sx[i],sz=S.sz[i],zx=S.zx[zi],zz=S.zz[zi],um=function(d){if(!d.open)return false;const ax=d.x-sx,az=d.z-sz,bx=d.x-zx,bz=d.z-zz;return ax*ax+az*az<2.25&&bx*bx+bz*bz<2.25};
    for(let k=0;k<h.d.length;k++)if(um(h.d[k]))return true;for(let k=0;k<h.jw.length;k++)if(um(h.jw[k]))return true;return false}
  function naSeteira(b,x0,z0,ux,uz){const ex=x0-b.x,ez=z0-b.z,lz=ex*b.s+ez*b.c;if(Math.abs(lz)>b.hz+.85||Math.abs(lz)<b.hz)return false;const dn=ux*b.s+uz*b.c;if(dn*lz>=0||Math.abs(dn)<.64)return false;
    const lx=ex*b.c-ez*b.s;for(let j=0;j<b.set.length;j++)if(Math.abs(lx-b.set[j][0])<.5)return true;return false}
  const SPX=[],SPZ=[],SPF=[],SPB=[],SPL=[];S.sspt=new Int16Array(MAXS).fill(-1);
  function setFaz(){SPX.length=SPZ.length=SPF.length=SPB.length=SPL.length=0;for(let k=0;k<obst.length;k++){const b=obst[k];if(!b.set||Math.abs(b.x)>1e6)continue;const c=Math.cos(b.ry||0),s=Math.sin(b.ry||0);
      for(let j=0;j<b.set.length;j++){const lx=b.set[j][0];if(Math.abs(lx)>b.hx-.35)continue;for(const sd of [-1,1]){const lz=sd*(b.hz+.36);SPX.push(b.x+c*lx+s*lz);SPZ.push(b.z-s*lx+c*lz);SPF.push(Math.atan2(-sd*s,-sd*c));SPB.push(k);SPL.push(sd)}}}S.nSet=SPX.length}
  setFaz();S.setPostos=function(){const R=[];for(let k=0;k<SPX.length;k++)R.push([SPX[k],SPZ[k],SPF[k],SPB[k],SPL[k]]);return R};
  S.seteiraPerto=function(x,z,r){let b=-1,bd=(r||3)*(r||3);for(let k=0;k<SPX.length;k++){const e=(SPX[k]-x)*(SPX[k]-x)+(SPZ[k]-z)*(SPZ[k]-z);if(e<bd){bd=e;b=k}}return b};
  // os postos do mesmo muro (pedaços na mesma linha) do lado lado, a até r metros de (x, z)
  function setLinha(k0,lado,x,z,r){const b0=obst[SPB[k0]],L=[];for(let k=0;k<SPX.length;k++){const b=obst[SPB[k]];if(Math.abs(wrap((b.ry||0)-(b0.ry||0)))>.05||Math.abs((b.x-b0.x)*b0.s+(b.z-b0.z)*b0.c)>.3||SPL[k]!==lado)continue;const e=Math.hypot(SPX[k]-x,SPZ[k]-z);if(e<r)L.push([e,k])}L.sort(function(a,b){return a[0]-b[0]});return L}
  const nasSet=function(i){return S.sspt[i]>=0&&up(i)&&S.sown[i]&&Math.abs(S.slx[i]-SPX[S.sspt[i]])<.05&&Math.abs(S.slz[i]-SPZ[S.sspt[i]])<.05};
  S.seteiraN=function(x,z){const k0=S.seteiraPerto(x,z,4);if(k0<0)return 0;let n=0;for(let i=0;i<S.nS;i++){if(!nasSet(i))continue;if(S.sel>=0&&S.man<0&&S.sec[i]!==S.sel)continue;if(S.man>=0&&i!==S.man)continue;if(Math.hypot(SPX[S.sspt[i]]-x,SPZ[S.sspt[i]]-z)<20)n++}return n};
  S.seteiraSai=function(x,z){let n=0;for(let i=0;i<S.nS;i++){if(!nasSet(i))continue;if(S.sel>=0&&S.man<0&&S.sec[i]!==S.sel)continue;if(S.man>=0&&i!==S.man)continue;if(Math.hypot(SPX[S.sspt[i]]-x,SPZ[S.sspt[i]]-z)>=20)continue;S.sspt[i]=-1;S.sown[i]=0;n++}if(n)S.reslot();return n};
  S.seteiraOcupa=function(x,z,fil){const k0=S.seteiraPerto(x,z,4);if(k0<0)return 0;const L=[];
    if(S.man>=0){const i=S.man;if(up(i)&&!S.sdrv[i]&&!S.sbrd[i]&&S.shs[i]<0&&S.ss[i]<S_PIN)L.push(i)}
    else for(let i=0;i<S.nS;i++){const k=S.kind[i];if(!up(i)||S.sdrv[i]||S.sbrd[i]||S.shs[i]>=0||S.ss[i]>=S_PIN||(k!==K_FUZ&&k!==K_SGT)||nasSet(i)||(fil&&!fil(i)))continue;if(S.sel>=0?S.sec[i]!==S.sel:S.sown[i])continue;L.push(i)}
    if(!L.length)return 0;const b0=obst[SPB[k0]];let sd=0;for(const i of L)sd+=((S.sx[i]-b0.x)*b0.s+(S.sz[i]-b0.z)*b0.c)<0?-1:1;const lado=sd<0?-1:1;
    const usado=new Uint8Array(SPX.length);for(let i=0;i<S.nS;i++)if(nasSet(i))usado[S.sspt[i]]=1;
    const P=setLinha(k0,lado,x,z,16).filter(function(q){return !usado[q[1]]}),toma=new Uint8Array(L.length);let n=0;
    for(const q of P){const k=q[1];let bi=-1,bd=1e9;for(let a=0;a<L.length;a++){if(toma[a])continue;const i=L[a],e=(S.sx[i]-SPX[k])*(S.sx[i]-SPX[k])+(S.sz[i]-SPZ[k])*(S.sz[i]-SPZ[k]);if(e<bd){bd=e;bi=a}}if(bi<0)break;toma[bi]=1;const i=L[bi];
      S.sown[i]=1;S.slx[i]=SPX[k];S.slz[i]=SPZ[k];S.slf[i]=SPF[k];S.sspt[i]=k;S.satk[i]=-1;S.sbk[i]=-1;if(S.ss[i]===S_BUILD)S.ss[i]=S_FORM;n++}
    if(n)S.reslot();return n};
  const ARR=[99,-1];
  function crowd(i){const gx=((S.zx[i]-G0)/CELL)|0,gz=((S.zz[i]-G0)/CELL)|0;let n=0;if(gx<0||gz<0||gx>=GN||gz>=GN)return 0;for(let j=head[gz*GN+gx];j>=0&&n<6;j=next[j])n++;return n}
  function deathOf(i,how,by){const q=crowd(i)>=3,R=function(a){return a[Math.floor(rnd()*a.length)]};
    if(!how)return q?R([0,2,4]):R(rnd()<.12?[6]:[0,1,2,3,4,5,7,8]);const k=by>=0?S.kind[by]:-1;
    if(q)return R([9,10]);return k===K_FUZ?R([9,14]):k===K_SGT?R([9,10,14]):k===K_PIO?R([12,13,15]):k>=0?R([11,12,9,10]):R([9,10])}
  function killZ(i,how,by,dk){if(S.zs[i]>=Z_DYING)return;S.zdk[i]=dk===undefined?deathOf(i,how,by===undefined?-1:by):dk;if(by>=0)S.skl[by]++;const g=S.ztg[i],st=S.zs[i];if(st===Z_ATK&&g>=0){if(S.snat[g])S.snat[g]--;if(S.sgz[g]===i){S.sgz[g]=-1;if(S.ss[g]===S_GRAB){S.ss[g]=S_GUARD;S.st[g]=0}}}
    if(st===Z_EATW&&g>=0&&S.snea[g])S.snea[g]--;if(st===Z_MOUNT&&g>=0&&S.ss[g]===S_PIN){S.ss[g]=S_RISE;S.st[g]=0;S.spr[g]=1;S.sgz[g]=-1;S.shp[g]=Math.max(1,S.shp[g]-1);S.events.push([20,S.sx[g],S.sz[g],g]);if(!S.sinf[g]&&rnd()<S.pmordP)morde(g)}
    for(let j=0;j<S.nS;j++)if(S.sres[j]&&S.satk[j]===i){S.satk[j]=-1;S.sown[j]=0;S.sres[j]=0;S._re=1}
    S.zq[i]=crowd(i)>=3?1:0;S.zs[i]=Z_DYING;S.zt[i]=0;S.kills++;S.events.push([2,S.zx[i],S.zz[i],how|0,by===undefined?-1:by])}
  // v70: pólvora molhada. Com chuva, a chance de falhar sobe com a força dela; a falha dá o clarão na caçoleta (evento 40),
  // sem tiro e sem acerto, e quase não faz barulho
  function misfire(i){if(S.chuva<=.05||rnd()>=S.pfalha*S.chuva)return false;S.falhas++;S.stg[i]=-1;S.events.push([40,S.sx[i],S.sz[i],S.sf[i],i]);noise(S.sx[i],S.sz[i],18);return true}
  function noise(x,z,r){const r2=r*r;for(let i=0;i<S.nZ;i++){const s=S.zs[i];if(s!==Z_IDLE&&s!==Z_WALK&&s!==Z_EAT||S.zsur[i])continue;const dx=S.zx[i]-x,dz=S.zz[i]-z,d2=dx*dx+dz*dz;if(d2>r2)continue;if(s===Z_EAT&&d2>900)continue;
      S.zix[i]=x+(rnd()-.5)*8;S.ziz[i]=z+(rnd()-.5)*8;S.zit[i]=12+rnd()*8;S.zs[i]=Z_WALK;S.zc[i]=-1}}
  S.noise=noise;
  // v83: o SINO da igreja: num raio r, quem está à toa, andando ou comendo vai para o sino e lá fica um bom tempo; dos que
  // perseguem, larga a presa quem a tem a mais de 9 m (os que já estão em cima dos homens não largam). Devolve quantos foram
  S.sino=function(x,z,r){const r2=r*r;let n=0;for(let i=0;i<S.nZ;i++){const s=S.zs[i];if(s>=Z_DYING||S.zin[i])continue;const dx=S.zx[i]-x,dz=S.zz[i]-z;if(dx*dx+dz*dz>r2)continue;
      if(s===Z_CHASE){const j=S.ztg[i];if(j>=0){const ex=S.sx[j]-S.zx[i],ez=S.sz[j]-S.zz[i];if(ex*ex+ez*ez<81)continue}else if(j<=-10)continue;if(rnd()<.2)continue;S.ztg[i]=-1}else if(s!==Z_IDLE&&s!==Z_WALK&&s!==Z_EAT)continue;
      S.zix[i]=x+(rnd()-.5)*12;S.ziz[i]=z+(rnd()-.5)*12;S.zit[i]=32+rnd()*14;S.zs[i]=Z_WALK;S.zc[i]=-1;S.zsur[i]=0;S.zdt[i]=0;n++}return n};
  // o soldado i leva um golpe: defende-se se estiver em guarda; sem vida, cai e fica agonizando
  function covered(i){for(let q=0;q<S.cover.length;q++){const b=S.cover[q],ex=S.sx[i]-b.x,ez=S.sz[i]-b.z;if(Math.abs(ex*b.c-ez*b.s)<b.hx&&Math.abs(ex*b.s+ez*b.c)<b.hz)return true}return false}
  function hurt(i,zi){if(S.dbgM)S.dbgM.push([1,S.zx[zi],S.zz[zi],S.sx[i],S.sz[i],S.zin[zi],S.sin[i],S.sup[i],ZUP[zi]]);const C=CLS[S.kind[i]],st=S.ss[i],ready=st===S_GUARD||st===S_MELEE||(st===S_FORM&&!S.smv[i]);if(rnd()<(ready?C.blk:.12)+(S.cover.length&&covered(i)?.3:0)){S.events.push([8,S.sx[i],S.sz[i],0]);return false}
    S.shp[i]--;S.shu[i]=.35;S.events.push([5,S.sx[i],S.sz[i],0,i]);if(!S.sinf[i]&&rnd()<S.pmord)morde(i);if(S.shp[i]<=0){fall(i);return true}
    if(st===S_LOAD||st===S_AIM||st===S_FORM||st===S_HEAL||st===S_BUILD||st===S_DRAG){if(st===S_LOAD||st===S_BUILD)S.slt[i]=S.st[i];if(st===S_HEAL){const w=S.srs[i];S.srs[i]=-1;if(w>=0&&S.sby[w]===i)S.sby[w]=-1}if(st===S_DRAG){dropCarry(i);S.sth[i]=0}S.ss[i]=S_GUARD;S.st[i]=0;if(zi>=0)S.stg[i]=zi}return true}
  function dropCarry(i){const w=S.srs[i];if(w>=0){S.srs[i]=-1;if(S.sby[w]===i)S.sby[w]=-1}}
  function fall(i){soltaBand(i);choque(i);dropCarry(i);S.sdrv[i]=0;S.sbrd[i]=0;S.sdk[i]=1+Math.floor(rnd()*3);S.sdw[i]=0;const zi=S.sgz[i];S.sgz[i]=-1;S.ss[i]=S_DOWN;S.st[i]=0;S.seat[i]=0;S.smv[i]=0;S.sown[i]=0;if(S.shs[i]>=0){const dd=S.H[S.shs[i]].d[S.sdr[i]];if(dd.busy===i)dd.busy=-1;S.shs[i]=-1}S.sbk[i]=-1;S.ssafe[i]=0;S.sby[i]=-1;S.down++;S.events.push([10,S.sx[i],S.sz[i],0,i]);if(i===S.man)S.man=-1;S._re=1}
  function die(i){{const gd=S.ss[i]===S_DOWN||S.ss[i]===S_PIN;if(!gd)choque(i);S.sdw[i]=gd?1:0;if(!gd)S.sdk[i]=1+Math.floor(rnd()*3)}if(S.sby[i]>=0){const r=S.sby[i];S.srs[r]=-1;if(S.ss[r]===S_DRAG||S.ss[r]===S_HEAL){S.ss[r]=S_FORM;S.st[r]=0}}S.sby[i]=-1;if(S.ss[i]===S_DOWN)S.down--;S.ss[i]=S_DYING;S.st[i]=0}
  // ---------- v93: A MORDIDA, A BANDEIRA NO CHÃO, O BERRADOR E OS CARTUCHOS DOS CAÍDOS (o comentário inteiro está em rel/p93_sim.py)
  // mordido: a febre vem entre 1,5 e 2,5 minutos; ele vira entre 1 e 2 minutos depois dela
  function morde(i){if(S.ss[i]>=S_DYING)return;S.sinf[i]=1;S.sinT[i]=0;S.sinN[i]=90+rnd()*60;S.sinD[i]=S.sinN[i]+60+rnd()*55;S.events.push([65,S.sx[i],S.sz[i],i])}
  S.morde=morde;
  // quem leva a bandeira caiu ou foi agarrado: ela fica no chão; ele vira um fuzileiro qualquer (a figura de quem está no chão já
  // é a do fuzileiro), e quem ia buscá-la para de ir
  function soltaBand(i){const k=S.kind[i];if(k!==K_BAN&&k!==K_BN2)return;const F=fwd(S.sf[i]);S.band.push({k:k,set:k===K_BN2?14:6,x:S.sx[i]+F[0]*.9,z:S.sz[i]+F[1]*.9,f:S.sf[i],t:0,by:-1,de:i});
    S.kind[i]=K_FUZ;S.sset[i]=0;S.events.push([63,S.sx[i],S.sz[i],i,k]);S._re=1}
  S.soltaBand=soltaBand;
  // a bandeira no chão (fica pelo menos 2 s caída, mesmo no meio da formação): quem pisa nela (de pé, livre, da companhia) a ergue e
  // vira o porta-bandeira, no estado-maior; sem infectado
  // a 6 m dela, o fuzileiro livre mais perto (até 40 m) vai buscá-la; com a companhia a mais de 90 m, está perdida
  function bandStep(dt){if(!S.band.length)return;S._bdT=(S._bdT||0)-dt;const ver=S._bdT<=0;if(ver)S._bdT=.5;
    for(let k=S.band.length-1;k>=0;k--){const B=S.band[k];B.t+=dt;const ax=S.ax-B.x,az=S.az-B.z;
      if(ax*ax+az*az>8100){if(B.by>=0&&S.sbnd[B.by]){S.sbnd[B.by]=0;S.sown[B.by]=0;S._re=1}S.band.splice(k,1);S.bperd++;S.events.push([70,B.x,B.z,B.k]);continue}
      let pega=-1;if(B.t>=2)for(let j=0;j<S.nS;j++){if(!up(j)||S.sin[j]||S.sdrv[j]||S.sbrd[j]||S.snac[j])continue;const st=S.ss[j],kj=S.kind[j];if(st===S_GRAB||st===S_DRAG||st===S_HEAL||st===S_BUILD||st===S_MELEE)continue;
        if(kj===K_CAP||kj===K_CIR||kj===K_TAM||kj===K_PIO||kj===K_BAN||kj===K_BN2)continue;const dx=S.sx[j]-B.x,dz=S.sz[j]-B.z;if(dx*dx+dz*dz<1.4){pega=j;break}}
      if(pega>=0){const j=pega;if(S.sbnd[j]){S.sbnd[j]=0}S.sown[j]=0;S.saq[j]=-1;S.kind[j]=B.k;S.sset[j]=B.set;S.sec[j]=-1;S.sec8[j]=-1;S.sfc[j]=B.k;S.stg[j]=-1;S.ss[j]=S_FORM;S.st[j]=0;
        if(B.by>=0&&B.by!==j&&S.sbnd[B.by]){S.sbnd[B.by]=0;S.sown[B.by]=0}S.band.splice(k,1);S.events.push([62,S.sx[j],S.sz[j],j,B.k]);S._re=1;continue}
      if(!ver)continue;if(B.by>=0&&(!up(B.by)||!S.sbnd[B.by])){B.by=-1}
      if(B.by<0){let perto=false;for(let q=0;q<S.nZ&&!perto;q++){if(S.zs[q]>=Z_DYING||S.zin[q])continue;const dx=S.zx[q]-B.x,dz=S.zz[q]-B.z;if(dx*dx+dz*dz<36)perto=true}if(perto)continue;
        let b=-1,bd=1600;for(let j=0;j<S.nS;j++){if(!up(j)||S.sin[j]||S.sdrv[j]||S.sbrd[j]||S.sown[j]||S.sfg[j]||S.snac[j]||S.kind[j]!==K_FUZ)continue;const st=S.ss[j];if(st!==S_FORM&&st!==S_LOAD&&st!==S_GUARD)continue;
          const dx=S.sx[j]-B.x,dz=S.sz[j]-B.z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=j}}
        if(b>=0){B.by=b;S.sbnd[b]=1;S.sown[b]=1;if(S.ss[b]===S_LOAD){S.slt[b]=S.st[b];S.ss[b]=S_FORM;S.st[b]=0}S._re=1}}
      if(B.by>=0){S.slx[B.by]=B.x;S.slz[B.by]=B.z;S.slf[B.by]=Math.atan2(B.x-S.sx[B.by],B.z-S.sz[B.by])}}}
  // mandar alguém buscar a bandeira (o jogador tocou nela): o homem j vai até a mais perto
  S.buscaBand=function(j){if(!S.band.length||j<0||!up(j)||S.sin[j]||S.sdrv[j]||S.snac[j])return false;const kj=S.kind[j];if(kj===K_CAP||kj===K_CIR||kj===K_TAM||kj===K_PIO||kj===K_BAN||kj===K_BN2)return false;
    let b=null,bd=1e9;S.band.forEach(function(B){const dx=S.sx[j]-B.x,dz=S.sz[j]-B.z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=B}});if(!b)return false;if(b.by>=0&&b.by!==j&&S.sbnd[b.by]){S.sbnd[b.by]=0;S.sown[b.by]=0}
    b.by=j;S.sbnd[j]=1;S.sown[j]=1;S.saq[j]=-1;S.satk[j]=-1;if(S.ss[j]===S_LOAD){S.slt[j]=S.st[j];S.ss[j]=S_FORM;S.st[j]=0}S.slx[j]=b.x;S.slz[j]=b.z;S._re=1;return true};
  // o berrador que quem atira deve derrubar primeiro: o mais perto, ao alcance (30% mais longe que o normal), que ainda não berrou (até seis mosquetes nele)
  function grAlvo(x,z,range){let b=-1,bd=range*range;for(let i=0;i<S.nZ;i++){if(!S.zgr[i]||S.zgD[i]||S.zs[i]>=Z_DYING||S.zin[i]||ZAIM[i]>=6)continue;const dx=S.zx[i]-x,dz=S.zz[i]-z,d2=dx*dx+dz*dz;if(d2>=bd)continue;
      if(S.fogoLos&&fogoBarrado(x,z,S.zx[i],S.zz[i]))continue;bd=d2;b=i}return b}
  // o jogador manda o mordido deitar para o cirurgião (ele não sangra até morrer enquanto espera; pode ser devorado)
  S.trata=function(i){if(i<0||i>=S.nS||!S.sinf[i])return false;const st=S.ss[i];if(st===S_DOWN){S.scau[i]=1;S.ssafe[i]=1;return true}if(!up(i)||st===S_GRAB||S.sin[i]||S.sdrv[i]||S.sbrd[i])return false;
    soltaBand(i);dropCarry(i);if(st===S_HEAL){const w=S.srs[i];S.srs[i]=-1;if(w>=0&&S.sby[w]===i)S.sby[w]=-1}S.ss[i]=S_DOWN;S.st[i]=0;S.sdk[i]=1;S.sdw[i]=0;S.seat[i]=0;S.smv[i]=0;S.sown[i]=0;S.sbk[i]=-1;S.saq[i]=-1;S.ssaq[i]=0;
    if(S.sbnd[i])S.sbnd[i]=0;S.ssafe[i]=1;S.scau[i]=1;S.down++;if(i===S.man)S.man=-1;S._re=1;return true};
  // o jogador manda dar fim no mordido: o sargento ou o oficial mais perto (senão quem tem arma de fogo) atira; o tiro faz barulho
  S.darFim=function(i){if(i<0||i>=S.nS||S.ss[i]>=S_DYING)return -1;let b=-1,bd=1e9;for(let j=0;j<S.nS;j++){if(j===i||!up(j)||S.sin[j]||S.sdrv[j])continue;const kj=S.kind[j];if(!CLS[kj].gun)continue;
      const dx=S.sx[j]-S.sx[i],dz=S.sz[j]-S.sz[i],d2=(dx*dx+dz*dz)*(kj===K_SGT||kj===K_CAP?.35:1);if(d2<bd){bd=d2;b=j}}
    if(b>=0){S.sf[b]=Math.atan2(S.sx[i]-S.sx[b],S.sz[i]-S.sz[b]);S.events.push([CLS[S.kind[b]].gun===2?9:1,S.sx[b],S.sz[b],S.sf[b]]);noise(S.sx[b],S.sz[b],60)}
    soltaBand(i);S.smc[i]=5;S.sinf[i]=0;S.scau[i]=0;S.saq[i]=-1;if(S.sbnd[i])S.sbnd[i]=0;S.events.push([69,S.sx[i],S.sz[i],i,b]);die(i);if(i===S.man)S.man=-1;S._re=1;return b};
  // cartuchos: o corpo com cartuchos mais perto de (x, z), até r metros; mandar o homem i buscá-los
  S.pickCorpo=function(x,z,r){let b=-1,bd=r*r;for(let c=0;c<S.nC;c++){if(!S.camm[c])continue;const dx=S.cx[c]-x,dz=S.cz[c]-z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=c}}return b};
  S.saquear=function(i,c){if(i<0||i>=S.nS||!up(i)||c<0||c>=S.nC||!S.camm[c]||S.sin[i]||S.sdrv[i]||S.sbrd[i])return false;const st=S.ss[i];if(st!==S_FORM&&st!==S_LOAD&&st!==S_GUARD&&st!==S_AIM)return false;
    for(let j=0;j<S.nS;j++)if(j!==i&&S.saq[j]===c)return false;if(st===S_GUARD||st===S_AIM){S.ss[i]=S_FORM;S.st[i]=0;S.stg[i]=-1}S.saq[i]=c;S.saqT[i]=0;S.satk[i]=-1;if(S.sbnd[i]){S.sbnd[i]=0}return true};
  // ---------- v65: GENTE DA ESTRADA. Civis armados que fogem dos infectados para junto da companhia (os que chegam deixam
  // rações e seguem para trás); milicianos de tocaia (camponeses e desertores que odeiam os ingleses): escondidos até a
  // companhia chegar a uns 27 m, então atiram, recarregam devagar e fogem se alguém chega perto; o francês ferido, no chão,
  // que fala quando um homem chega a ele e morre pouco depois. Os infectados caçam toda esta gente como caçam os soldados
  S.addPerson=function(x,z,f,k,set,o){o=o||{};let p=-1;for(let q=0;q<S.nP;q++)if(S.ps[q]===P_DEAD){p=q;break}if(p<0){if(S.nP>=MAXP)return -1;p=S.nP++}
    S.px[p]=x;S.pz[p]=z;S.pf[p]=f||0;S.pk[p]=k;S.pset[p]=set;S.php[p]=k===P_CIV?2:1;S.ptg[p]=-1;S.pld[p]=1;S.pph[p]=rnd()*4;S.pmv[p]=0;S.pvl[p]=0;S.pth[p]=rnd()*.5;S.pnat[p]=0;S.pdk[p]=1+Math.floor(rnd()*3);
    S.pinfo[p]=o.avisado?1:0;S.pcob[p]=o.cob?1:0;S.pnac[p]=o.nac|0;S.prk[p]=o.rk|0;S.pdin[p]=o.dentro?1:0;S.pwin[p]=o.win===undefined?S.pf[p]:o.win;if(k===P_ALI)S.php[p]=4;S.pgrp[p]=o.g===undefined?-1:o.g;S.pfir[p]=0;if(o.g!==undefined)S.grpN[o.g]=(S.grpN[o.g]||0)+1;S.pdt[p]=0;S.ptx[p]=o.tx===undefined?x:o.tx;S.ptz[p]=o.tz===undefined?z:o.tz;S.ps[p]=k===P_MIL?P_HIDE:k===P_FRA?P_DOWN:k===P_ALI?P_STAND:P_RUN;S.pt[p]=0;return p};
  // v66: o aliado p entra na companhia (vira soldado dela, com a vida que lhe resta); a vaga de gente fica livre, sem corpo
  S.recruitP=function(p){if(p<0||p>=S.nP||S.pk[p]!==P_ALI||S.ps[p]>=P_DYING)return -1;const i=S.recruit(S.px[p],S.pz[p],S.pf[p],S.pset[p],S.pnac[p],S.prk[p]);if(i<0)return -1;S.shp[i]=Math.max(1,Math.min(CLS[K_FUZ].hp,S.php[p]));S.ps[p]=P_DEAD;S.pk[p]=0;S.events.push([32,S.sx[i],S.sz[i],i]);return i};
  // o homem de pé da companhia mais perto de (x, z), até r metros (fora os que estão dentro das casas)
  function nearestUp(x,z,r){let b=-1,bd=r*r;for(let j=0;j<S.nS;j++){if(!up(j)||S.sin[j])continue;const dx=S.sx[j]-x,dz=S.sz[j]-z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=j}}return b}
  // o miliciano à vista (já se mostrou) mais perto, até r metros
  // v67: a companhia só responde a quem já atirou (a surpresa é da tocaia) ou a quem foge; atrás da sebe, quem recarrega está
  // agachado e não se vê (levanta-se para apontar)
  function nearestMil(x,z,r){let b=-1,bd=r*r;for(let p=0;p<S.nP;p++){const ps=S.ps[p];if(S.pk[p]!==P_MIL||(ps===P_HIDE&&!S.pinfo[p])||ps>=P_DOWN||(!S.pfir[p]&&ps!==P_RUN)||(ps===P_LOAD&&S.pcob[p]))continue;const dx=S.px[p]-x,dz=S.pz[p]-z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=p}}return b}
  function killP(p){if(S.ps[p]>=P_DYING)return;const hid=S.ps[p]===P_HIDE;S.ps[p]=P_DYING;S.pt[p]=0;S.pmv[p]=0;S.events.push([27,S.px[p],S.pz[p],p,S.pk[p]]);if(hid&&S.pk[p]===P_MIL)revealG(S.pgrp[p],nearestUp(S.px[p],S.pz[p],40)<0)}
  function hurtP(p){if(S.ps[p]>=P_DYING)return;if(S.pk[p]===P_ALI&&rnd()<(S.ps[p]===P_DOWN?.45:.6)){S.events.push([8,S.px[p],S.pz[p],0]);return}S.php[p]--;S.events.push([5,S.px[p],S.pz[p],0]);if(S.php[p]<=0)killP(p);else if(S.ps[p]===P_AIM||S.ps[p]===P_LOAD||S.ps[p]===P_HIDE){S.ps[p]=P_STAND;S.pt[p]=0}}
  S.killP=killP;
  // um tiro do miliciano acertou o soldado j. v66: eles erram muito, mas a bala de mosquete que acerta é séria: metade mata
  // na hora (o capitão não: um ferimento só); as outras ferem mais que a unhada (dois pontos). Atrás da trincheira, quase sempre passa por cima
  function shotAt(j){if(S.cover.length&&covered(j)&&rnd()<.6)return false;S.shu[j]=.35;S.events.push([5,S.sx[j],S.sz[j],0,j]);
    if(j!==S.cap&&rnd()<.5){fall(j);S.down--;S.ss[j]=S_DYING;S.st[j]=0;S.sdw[j]=0;return true}
    S.shp[j]-=2;if(S.shp[j]<=0){fall(j);return true}
    const st=S.ss[j];if(st===S_LOAD||st===S_BUILD){S.slt[j]=S.st[j];S.ss[j]=S_FORM;S.st[j]=0}return true}
  // a tocaia se mostra: todos do bando g saem do esconderijo, um de cada vez
  // quieto: longe da companhia (os infectados deram com eles), sem o aviso de emboscada
  function milVivos(g){let n=0;for(let q=0;q<S.nP;q++)if(S.pk[q]===P_MIL&&S.pgrp[q]===g&&S.ps[q]<P_DYING)n++;return n}
  function revealG(g,quieto){let any=false;for(let p=0;p<S.nP;p++)if(S.pk[p]===P_MIL&&S.pgrp[p]===g&&S.ps[p]===P_HIDE){S.ps[p]=P_STAND;S.pt[p]=0;S.pth[p]=.1+rnd()*.35;any=true;if(!S._rv)S._rv=new Set();if(!quieto&&!S._rv.has(g)){S._rv.add(g);S.events.push([29,S.px[p],S.pz[p],g])}}return any}
  S.revealG=revealG;
  function moveP(p,dt,sp){let tx=S.ptx[p],tz=S.ptz[p];if(S.pdt[p]>0){S.pdt[p]-=dt;const ex=S.pdx[p]-S.px[p],ez=S.pdz[p]-S.pz[p];if(ex*ex+ez*ez<.15)S.pdt[p]=0;else{tx=S.pdx[p];tz=S.pdz[p]}}
    const dx=tx-S.px[p],dz=tz-S.pz[p],d=Math.sqrt(dx*dx+dz*dz);if(d<.4){S.pmv[p]=0;return false}const stp=Math.min(d,sp*dt*(1-.18*S.chuva)),ox=S.px[p],oz=S.pz[p];S.px[p]+=dx/d*stp;S.pz[p]+=dz/d*stp;S.pph[p]+=stp;S.pmv[p]=1;S.pvl[p]=sp;
    S.pf[p]+=wrap(Math.atan2(dx,dz)-S.pf[p])*Math.min(1,dt*8);const hb=pushOut(S.px,S.pz,p,.3,-2);
    if(hb>=0&&S.pdt[p]<=0){const qx=S.px[p]-ox,qz=S.pz[p]-oz;if(qx*dx+qz*dz<stp*d*.45){detour(hb,S.px[p],S.pz[p],S.ptx[p],S.ptz[p],.3,DT);S.pdx[p]=DT[0];S.pdz[p]=DT[1];S.pdt[p]=6}}return true}
  function stepP(dt){const ccx=S.ccx||0,ccz=S.ccz||0;
    for(let p=0;p<S.nP;p++){const st=S.ps[p];if(st===P_DEAD)continue;const k=S.pk[p];
      if(st===P_DYING){S.pt[p]+=dt;if(S.pt[p]>(k===P_FRA?.4:2.6)){S.ps[p]=P_DEAD;S.addCorpse(S.px[p],S.pz[p],S.pf[p],S.pset[p],1,60,(k===P_FRA?30:20)+S.pdk[p])}continue}
      const cdx=S.px[p]-ccx,cdz=S.pz[p]-ccz,cd2=cdx*cdx+cdz*cdz;
      // o francês ferido: espera no chão; quando um homem chega perto, fala (uma vez) e morre daí a pouco
      if(st===P_DOWN&&k!==P_ALI){S.pt[p]+=dt;S.pmv[p]=0;if(!S.pinfo[p]){S.pth[p]-=dt;if(S.pth[p]<=0){S.pth[p]=.4;if(nearestUp(S.px[p],S.pz[p],10)>=0){S.pinfo[p]=1;S.pt[p]=0;S.events.push([25,S.px[p],S.pz[p],p])}}}else if(S.pt[p]>10)killP(p);continue}
      // de tocaia: só se mostra quando a companhia chega (avisada pelo francês, a companhia vê-os de mais longe)
      if(st===P_HIDE){S.pmv[p]=0;S.pth[p]-=dt;if(S.pth[p]<=0){S.pth[p]=.5;if(nearestUp(S.px[p],S.pz[p],27)>=0)revealG(S.pgrp[p])}continue}
      // golpe de coronha em quem chegou perto
      if(st===P_MELEE){S.pt[p]+=dt;S.pmv[p]=0;const zn=S.ptg[p];if(zn>=0&&S.zs[zn]<Z_DYING)S.pf[p]=Math.atan2(S.zx[zn]-S.px[p],S.zz[zn]-S.pz[p]);
        if(S.pt[p]-dt<.45&&S.pt[p]>=.45&&zn>=0&&S.zs[zn]<Z_DYING){const ex=S.zx[zn]-S.px[p],ez=S.zz[zn]-S.pz[p];if(ex*ex+ez*ez<2.6*2.6){if(rnd()<.3)killZ(zn,1);else if(S.zs[zn]!==Z_MOUNT&&S.zs[zn]!==Z_FIN){unAtk(zn);S.zs[zn]=Z_HIT;S.zt[zn]=0}}}
        if(S.pt[p]>1.0){S.ps[p]=k===P_MIL&&S.pt[p]>0?P_STAND:P_RUN;S.pt[p]=0;S.ptg[p]=-1}continue}
      S.pth[p]-=dt;if(S.pth[p]<=0&&st!==P_FIRE){S.pth[p]=.3+rnd()*.2;const zn=nearestZ(S.px[p],S.pz[p],1.7,0,PI);if(zn>=0&&S.pnat[p]<2){S.ps[p]=P_MELEE;S.pt[p]=0;S.ptg[p]=zn;S.pmv[p]=0;continue}}
      if(k===P_ALI){S.pt[p]+=dt;if(st===P_DOWN){S.pmv[p]=0;continue}   // v72: o ferido fica no chão até a companhia chegar
        if(st===P_RUN){S.pt[p]=0;if(!moveP(p,dt,2.6)){S.ps[p]=P_STAND}continue}S.pmv[p]=0;
        if(st===P_AIM){const zi=S.ptg[p];if(zi<0||S.zs[zi]>=Z_DYING){S.ps[p]=P_STAND;S.pt[p]=0;continue}const ex=S.zx[zi]-S.px[p],ez=S.zz[zi]-S.pz[p];S.pf[p]+=wrap(Math.atan2(ex,ez)-S.pf[p])*Math.min(1,dt*7);
          if(S.pt[p]>.9+(S.pph[p]%.6)){const d=Math.sqrt(ex*ex+ez*ez),pr=Math.max(.15,Math.min(.75,.85-d/30));S.ps[p]=P_FIRE;S.pt[p]=0;S.pld[p]=0;S.events.push([1,S.px[p],S.pz[p],S.pf[p]]);noise(S.px[p],S.pz[p],90);if(rnd()<pr)killZ(zi,0)}}
        else if(st===P_FIRE){if(S.pt[p]>.3){S.ps[p]=P_LOAD;S.pt[p]=0}}
        else if(st===P_LOAD){if(S.pt[p]>6.5+(S.pph[p]%2)){S.pld[p]=1;S.ps[p]=P_STAND;S.pt[p]=0}}
        else if(!S.pinfo[p]){if(S.pdin[p])S.pf[p]+=wrap(S.pwin[p]-S.pf[p])*Math.min(1,dt*4);const zi=nearestZ(S.px[p],S.pz[p],24,S.pdin[p]?S.pwin[p]:S.pf[p],S.pdin[p]?1.15:PI);if(zi>=0){S.ptg[p]=zi;S.ps[p]=S.pld[p]?P_AIM:P_LOAD;S.pt[p]=0}}
        continue}
      if(k===P_CIV){
        // chegou à companhia: está salvo e deixa as rações que trazia. v67: depois disso segue o comboio, atrás da última carroça
        // (até seis; os outros seguem para a retaguarda e saem de cena), em vez de passar a andar no meio da coluna
        if(!S.pinfo[p]&&S.alive>0&&cd2>=11*11){const tx0=S.ptx[p]-ccx,tz0=S.ptz[p]-ccz;if(tx0*tx0+tz0*tz0>36){S.ptx[p]=ccx;S.ptz[p]=ccz}}   // v78: ainda não salvo: corre para onde a companhia está agora
        if(!S.pinfo[p]&&cd2<11*11){S.pinfo[p]=1;S.food+=2;S.events.push([28,S.px[p],S.pz[p],p]);const ex=S.ptx[p]-S.px[p],ez=S.ptz[p]-S.pz[p],L=Math.hypot(ex,ez)||1;S.ptx[p]=S.px[p]+ex/L*90;S.ptz[p]=S.pz[p]+ez/L*90}
        // v75: salvo, sobe numa carroça com lugar (duas pessoas em cada, sentadas na traseira): corre até atrás dela e sai da cena
        // (a página põe a figura sentada na carroça); sem lugar, segue o comboio como antes
        if(S.pinfo[p]){let bw=-1,bd2=45*45,bx=0,bz=0;for(let w=0;w<S.W.length;w++){const W=S.W[w];if(!W.alive||!(W.pasL>0)||W.bf===undefined)continue;const fx=Math.sin(W.bf),fz=Math.cos(W.bf);
            // sobe pela traseira ou pelos lados perto dela, o que estiver mais perto (sem atravessar a carroça)
            for(const q of [[0,-3.4],[1.75,-1.7],[-1.75,-1.7]]){const rx=W.bx+fz*q[0]+fx*q[1],rz=W.bz2-fx*q[0]+fz*q[1],dx=rx-S.px[p],dz=rz-S.pz[p],d2=dx*dx+dz*dz;if(d2<bd2){bd2=d2;bw=w;bx=rx;bz=rz}}}
          if(bw>=0){const W=S.W[bw];S.ptx[p]=bx;S.ptz[p]=bz;if(bd2<2.6){W.pasL--;S.events.push([41,S.px[p],S.pz[p],p,bw]);S.ps[p]=P_DEAD;S.pk[p]=0;continue}
            if(S.pnat[p]){S.pmv[p]=0;continue}S.ps[p]=P_RUN;moveP(p,dt,bd2>25?2.7:1.9);continue}}
        if(S.pinfo[p]){let ord=0;for(let q=0;q<p;q++)if(S.pk[q]===P_CIV&&S.pinfo[q]&&S.ps[q]<P_DYING)ord++;
          if(ord<6){if(cd2>160*160){S.ps[p]=P_DEAD;S.pk[p]=0;continue}const F=fwd(S.gf);let bx=S.ax-F[0]*14,bz=S.az-F[1]*14,bb=1e9;
            for(let w=0;w<S.W.length;w++){const W=S.W[w];if(!W.alive)continue;const pr=(W.x-S.ax)*F[0]+(W.z-S.az)*F[1];if(pr<bb){bb=pr;bx=W.x-F[0]*3.5;bz=W.z-F[1]*3.5}}
            const sd=ord%2?1:-1,row=ord>>1;S.ptx[p]=bx-F[0]*row*1.4+F[1]*sd*.9;S.ptz[p]=bz-F[1]*row*1.4-F[0]*sd*.9;
            if(S.pnat[p]){S.pmv[p]=0;continue}const ex=S.ptx[p]-S.px[p],ez=S.ptz[p]-S.pz[p],e2=ex*ex+ez*ez;if(e2<1.2){S.ps[p]=P_STAND;S.pmv[p]=0;S.pf[p]+=wrap(S.gf-S.pf[p])*Math.min(1,dt*3);continue}
            S.ps[p]=e2>64?P_RUN:P_STAND;moveP(p,dt,e2>64?2.6:1.35);continue}}
        if(cd2>110*110||(S.pinfo[p]&&cd2>70*70)){S.ps[p]=P_DEAD;S.pk[p]=0;continue}
        if(S.pnat[p]){S.pmv[p]=0;continue}S.ps[p]=P_RUN;if(!moveP(p,dt,S.pinfo[p]?2.3:2.9)){S.ps[p]=P_STAND}continue}
      // miliciano: perto demais da companhia, foge; senão aponta, atira e recarrega (devagar: é gente da terra, não soldado)
      // v67: só foge com um soldado a 5 m, ou se mais da metade do bando caiu e a companhia está a menos de 14 m
      if(st!==P_RUN&&(nearestUp(S.px[p],S.pz[p],5)>=0||(milVivos(S.pgrp[p])*2<(S.grpN[S.pgrp[p]]||1)&&nearestUp(S.px[p],S.pz[p],14)>=0))){S.ps[p]=P_RUN;S.pt[p]=0;const L=Math.sqrt(cd2)||1;S.ptx[p]=S.px[p]+cdx/L*80;S.ptz[p]=S.pz[p]+cdz/L*80}
      if(S.ps[p]===P_RUN){if(cd2>85*85){S.ps[p]=P_DEAD;S.pk[p]=0;continue}if(S.pnat[p]){S.pmv[p]=0;continue}moveP(p,dt,3.2);continue}
      S.pmv[p]=0;S.pt[p]+=dt;
      if(st===P_AIM){const j=S.ptg[p];if(j<0||!up(j)||S.sin[j]){S.ps[p]=P_STAND;S.pt[p]=0;S.pth[p]=0;continue}const ex=S.sx[j]-S.px[p],ez=S.sz[j]-S.pz[p];S.pf[p]+=wrap(Math.atan2(ex,ez)-S.pf[p])*Math.min(1,dt*6);
        if(S.pt[p]>(S.pfir[p]?1.2+(S.pph[p]%.8):.55+(S.pph[p]%.35))){const d=Math.sqrt(ex*ex+ez*ez),pr=Math.max(.1,Math.min(.3,.4-d/90));S.ps[p]=P_FIRE;S.pt[p]=0;S.pld[p]=0;if(S.pfir[p]<255)S.pfir[p]++;S.events.push([24,S.px[p],S.pz[p],S.pf[p]]);noise(S.px[p],S.pz[p],90);if(rnd()<pr)shotAt(j)}}
      else if(st===P_FIRE){if(S.pt[p]>.3){S.ps[p]=P_LOAD;S.pt[p]=0}}
      else if(st===P_LOAD){if(S.pt[p]>6.5+(S.pph[p]%2)){S.pld[p]=1;S.ps[p]=P_STAND;S.pt[p]=0;S.pth[p]=0}}
      else{const j=nearestUp(S.px[p],S.pz[p],34);if(j>=0){S.pf[p]+=wrap(Math.atan2(S.sx[j]-S.px[p],S.sz[j]-S.pz[p])-S.pf[p])*Math.min(1,dt*5);if(S.pth[p]<=0||S.pt[p]>.4){S.ptg[p]=j;S.ps[p]=S.pld[p]?P_AIM:P_LOAD;S.pt[p]=0}}
        else if(cd2>70*70){S.ps[p]=P_RUN;S.ptx[p]=S.px[p]+cdx*.8;S.ptz[p]=S.pz[p]+cdz*.8}}}}
  // ---------- um passo
  // v77: os soldados têm corpo: dois homens não ocupam o mesmo lugar (meio metro entre eles). Quem está atirando, recarregando
  // parado, no corpo a corpo, tratando ou arrastando alguém não é empurrado; quem anda ou espera dá o lugar
  const SEPI=new Int16Array(MAXS);
  // v98: O TRÂNSITO. TVX, TVZ: para onde e quão depressa cada um quer andar (o passo que deu de vontade própria, suavizado; o
  // empurrão dos outros não conta: quem espera a vez, mesmo empurrado, está parado); SESP: há quanto tempo espera atrás de alguém;
  // SYL: está esperando agora (fica de pé, virado para onde vai); SRP: quando pediu o último caminho novo
  const TIX=new Float32Array(MAXS),TIZ=new Float32Array(MAXS),TVX=new Float32Array(MAXS),TVZ=new Float32Array(MAXS),SESP=new Float32Array(MAXS),SYL=new Uint8Array(MAXS),SRP=new Float32Array(MAXS);let TUX=0,TUZ=0,TESP=0;
  S.tvx=TVX;S.tvz=TVZ;S.sesp=SESP;S.syl=SYL;
  function trafIni(){for(let i=0;i<S.nS;i++){TIX[i]=0;TIZ[i]=0}}
  function trafFim(dt){if(dt<=0)return;const a=Math.min(1,dt*7);for(let i=0;i<S.nS;i++){TVX[i]+=(TIX[i]-TVX[i])*a;TVZ[i]+=(TIZ[i]-TVZ[i])*a}}
  // há lugar para um corpo em (x, z)? (sem muro, casa ou cerca a menos de um palmo)
  function trafLivre(x,z){return hitAt(x,z,.24,-2)<0}
  // o passo do soldado i, que quer andar na direção (ux, uz) a distância stp: devolve quanto do passo dá (0 a 1) e, em TUX, TUZ,
  // a direção de verdade (com o desvio para o lado)
  // v101: TRD: a distância até o alvo de quem está andando (para saber se o alvo fica além do colega da frente)
  let TRD=0;
  function livreGente(x,z,i,j){for(let k=0;k<S.nS;k++){if(k===i||k===j||S.ss[k]>=S_PIN)continue;const dx=S.sx[k]-x;if(dx>.45||dx<-.45)continue;const dz=S.sz[k]-z;if(dx*dx+dz*dz<.2)return false}return true}
  function trafego(i,ux,uz,stp,dt){TUX=ux;TUZ=uz;TESP=0;const xi=S.sx[i],zi=S.sz[i],px=uz,pz=-ux;let esc=1,lat=0,espera=0;
    for(let j=0;j<S.nS;j++){if(j===i)continue;const ax=S.sx[j]-xi;if(ax>1.4||ax<-1.4)continue;const az=S.sz[j]-zi;if(az>1.4||az<-1.4)continue;const sj=S.ss[j];if(sj>=S_PIN||S.sin[j]||S.sdrv[j]||S.sbrd[j])continue;
      const fr=ax*ux+az*uz;if(fr<=.1||fr>1.35)continue;const sd=ax*px+az*pz,asd=sd<0?-sd:sd;if(asd>.56)continue;
      const vx=TVX[j],vz=TVZ[j],vj=Math.sqrt(vx*vx+vz*vz);
      if(vj>.3){const vf=vx*ux+vz*uz,c=vf/vj;
        if(c>.4){// o mesmo sentido: atrás dele, na fila (folga de 0,52 m, contando o que ele anda neste passo); ombro a ombro, não
          if(asd<.4){const f=fr-.52+vf*dt;if(f<stp){
            // v101: ULTRAPASSAR: ele anda bem mais devagar do que eu quero e o meu alvo fica além dele: passo pelo lado que tiver lugar
            if(TRD>fr+1.2&&!SDA[i]&&vf<stp/dt*.7){let s=sd>0?-1:1;const bx=xi+ux*Math.min(fr,1),bz=zi+uz*Math.min(fr,1);
              if(!trafLivre(bx+px*s*.6,bz+pz*s*.6)||!livreGente(bx+px*s*.6,bz+pz*s*.6,i,j)){s=-s;if(!trafLivre(bx+px*s*.6,bz+pz*s*.6)||!livreGente(bx+px*s*.6,bz+pz*s*.6,i,j))s=0}
              if(s){lat+=s*(1.35-fr)*(.6-asd)*2.6;continue}}
            const e=f>0?f/Math.max(stp,1e-4):0;if(e<esc){esc=e;if(e<.5)espera=1}}}}
        else if(c<-.4){// de frente: cada um para o lado oposto ao do outro (bem no meio, para a direita); se desse lado há parede, o outro
          let s=asd<.06?1:sd>0?-1:1;if(!trafLivre(xi+px*s*.45+ux*fr*.5,zi+pz*s*.45+uz*fr*.5))s=-s;lat+=s*(1.35-fr)*(.6-asd)*2.2;if(fr<.6)esc=Math.min(esc,.45)}
        else if(fr<1){// cruzando: só se, do jeito que os dois vão, chegarem a menos de 0,45 m um do outro no próximo segundo; aí passa
          // primeiro quem está mais perto do cruzamento (fr: quanto o outro está à minha frente; pj: quanto eu estou à frente dele); se
          // ele não vem para o meu lado, ele vai na frente; empatados, o de número menor
          const mv=stp/Math.max(dt,1e-4),wx=vx-ux*mv,wz=vz-uz*mv,w2=wx*wx+wz*wz,ts=w2>1e-4?-(ax*wx+az*wz)/w2:0,qx=ax+wx*ts,qz=az+wz*ts;
          if(ts>0&&ts<1.1&&qx*qx+qz*qz<.2){const pj=-(ax*vx+az*vz)/vj;if(pj<.1||fr>pj+.08||(fr>pj-.08&&j<i)){const e=Math.max(0,fr-.5)/1.2;if(e<esc){esc=e;espera=1}}}}}
      else if(sj!==S_DOWN){// parado no caminho: contorna pelo lado de menor desvio, se ali cabe um corpo; senão pelo outro; sem lugar
        // dos dois lados, espera (e, esperando, acaba pedindo outro caminho ou passando apertado)
        let s=sd>0?-1:1;const bx=S.sx[j],bz=S.sz[j];if(!trafLivre(bx+px*s*.55,bz+pz*s*.55)){s=-s;if(!trafLivre(bx+px*s*.55,bz+pz*s*.55))s=0}
        if(s){lat+=s*(1.35-fr)*(.6-asd)*2.6;if(fr<.55)esc=Math.min(esc,.55)}else if(fr<.7){const e=Math.max(0,fr-.56)/Math.max(stp,1e-4);if(e<esc){esc=Math.min(1,e);espera=1}}}}
    if(lat){if(lat>1.6)lat=1.6;else if(lat<-1.6)lat=-1.6;let nx=ux+px*lat,nz=uz+pz*lat;const l=Math.sqrt(nx*nx+nz*nz)||1;TUX=nx/l;TUZ=nz/l}
    if(espera){TESP=1;SESP[i]+=dt;if(SESP[i]>3){esc=Math.max(esc,.6);TESP=0}
      // esperando num aperto com um caminho na mão: pede outro (talvez haja outra passagem), no máximo a cada 3 s
      if(SESP[i]>1.2&&S.spn[i]&&S.time-SRP[i]>3){SRP[i]=S.time;S.spn[i]=0;S.spt[i]=0}}
    else SESP[i]=Math.max(0,SESP[i]-dt*2);SYL[i]=esc<.15?1:0;return esc}
  function sepSoldados(){let n=0;for(let i=0;i<S.nS;i++){const st=S.ss[i];if(!up(i)||st>=S_PIN||S.sin[i]||S.shs[i]>=0||S.sdrv[i]||S.sbrd[i])continue;SEPI[n++]=i}
    const D=.5,D2=D*D;for(let a=0;a<n;a++){const i=SEPI[a],xi=S.sx[i],zi=S.sz[i];for(let b=a+1;b<n;b++){const j=SEPI[b],dx=S.sx[j]-xi;if(dx>D||dx<-D)continue;const dz=S.sz[j]-zi;if(dz>D||dz<-D)continue;const d2=dx*dx+dz*dz;if(d2>=D2)continue;
        const si=S.ss[i],sj=S.ss[j],fi=(si===S_FIRE||si===S_MELEE||si===S_GRAB||si===S_HEAL||si===S_DRAG||si===S_BUILD||si===S_OPEN)?0:1,fj=(sj===S_FIRE||sj===S_MELEE||sj===S_GRAB||sj===S_HEAL||sj===S_DRAG||sj===S_BUILD||sj===S_OPEN)?0:1;if(!fi&&!fj)continue;
        let d=Math.sqrt(d2),nx,nz;if(d<1e-4){const a2=(i*2.399)%TAU;nx=Math.sin(a2);nz=Math.cos(a2);d=0}else{nx=dx/d;nz=dz/d}const push=(D-d)*.5,wi=fi/(fi+fj),wj=fj/(fi+fj);
        S.sx[i]-=nx*push*2*wi;S.sz[i]-=nz*push*2*wi;S.sx[j]+=nx*push*2*wj;S.sz[j]+=nz*push*2*wj}}}
  S.step=function(dt){if(S.over)return;S.time+=dt;trafIni();if(S.navOn){if(navSujo)navFaz();if(nEJ>=0)navGargAnda(30000);navOrc=12000;navTrafego(dt);zEsp-=dt;if(!zJob&&zEsp<=0&&S.zAlive>0){zEsp=1.5;zCampoIni()}if(zJob)zCampoAnda(Math.round(6000/(NC*NC)))}S._bt=(S._bt||0)+dt;if(S._bt>=.5){if(S.works.length)barDano(S._bt);if(S.portoes.length)portDano(S._bt);pilha(S._bt);if(S.garRes)reservaSobe();S._bt=0}gridBuild();zAimCount();if(S.guns.length)gunsStep(dt);let cx=0,cz=0,al=0;S._rt=(S._rt||0)-dt;if(S._rt<=0||S._re){S._rt=4;if(S._re||S.lost!==S._l){S._l=S.lost;S._re=0;S.reslot()}}anchors(dt);
    // o tambor: quem está a menos de 32 m de um tamborista de pé ouve o ritmo
    let dx0=1e9,dz0=1e9,cir=-1,drv=0;for(let i=0;i<S.nS;i++){if(!up(i))continue;if(S.kind[i]===K_TAM){dx0=S.sx[i];dz0=S.sz[i]}else if(S.kind[i]===K_CIR)cir=i}
    const GF=fwd(S.gf);S.snat.fill(0);S.snea.fill(0);S.pnat.fill(0);for(let i=0;i<S.nZ;i++){const zs=S.zs[i],j=S.ztg[i];if(j<=-100){if(zs===Z_ATK&&-100-j<MAXP)S.pnat[-100-j]++;continue}if(j<0)continue;if(zs===Z_ATK)S.snat[j]++;else if(zs===Z_EATW)S.snea[j]++}
    bandStep(dt);
    // ----- soldados
    for(let i=0;i<S.nS;i++){const st=S.ss[i];if(st===S_DEAD)continue;const K=S.kind[i],C=CLS[K];if(S.sinf[i]&&st<S_DYING){S.sinT[i]+=dt;if(S.sinf[i]===1&&S.sinT[i]>=S.sinN[i]){S.sinf[i]=2;S.events.push([66,S.sx[i],S.sz[i],i])}if(S.sinT[i]>=S.sinD[i]){const hb=S.sby[i];if((hb>=0&&S.ss[hb]===S_HEAL)||st===S_PIN)S.sinD[i]=S.sinT[i]+.5;else{S.svira[i]=1;S.smc[i]=4;S.sinf[i]=0;S.scau[i]=0;S.saq[i]=-1;if(S.sbnd[i]){S.sbnd[i]=0}soltaBand(i);die(i);continue}}}
      if(st===S_DYING){S.st[i]+=dt;if(S.st[i]>(S.sdw[i]||S.spr[i]===2?.4:2.6)){S.ss[i]=S_DEAD;if(S.svira[i]){const zi=S.addZombie(S.sx[i],S.sz[i],S.snac[i]===1?1:S.snac[i]===2?2:0,Z_CHASE,0,0);if(zi>=0){S.zf[zi]=S.sf[i];S.zsp[zi]=2.3+rnd()*.4;S.zgr[zi]=0;S.zth[zi]=0}S.events.push([67,S.sx[i],S.sz[i],i,zi])}else{const ci=S.addCorpse(S.sx[i],S.sz[i],S.sf[i],S.sset[i]||(K===K_BN2?K_BAN:K),1,60,S.spr[i]===2?40:(S.sdw[i]?30:20)+(S.sdk[i]||1));if(ci>=0){S.csrc[ci]=i+1;if(S.sin[i]){S.cin[ci]=S.sin[i];S.cup[ci]=S.sup[i]}S.camm[ci]=CLS[K].gun===1&&K===K_FUZ?3+Math.floor(rnd()*4):0}}S.lost++;S.events.push([3,S.sx[i],S.sz[i],0,i])}continue}
      if(st===S_PIN){S.st[i]+=dt;S.smv[i]=0;const zi=S.sgz[i];if(zi<0||S.zs[zi]!==Z_MOUNT||S.ztg[zi]!==i){S.ss[i]=S_RISE;S.st[i]=0;S.spr[i]=1;S.sgz[i]=-1;S.shp[i]=Math.max(1,S.shp[i]-1);S.events.push([20,S.sx[i],S.sz[i],i]);if(!S.sinf[i]&&rnd()<S.pmordP)morde(i);continue}
        if(S.st[i]>PIN_T){S.sgz[i]=-1;S.spr[i]=2;S.events.push([21,S.sx[i],S.sz[i],i]);if(!S.smc[i]){S.smc[i]=2;S.smcN[i]=Math.max(1,S.snat[i])}die(i)}continue}
      if(st===S_DOWN){// agonizando: sangra; se o estão devorando, morre depressa; arrastado, segue quem o leva
        S.st[i]+=dt;if(S.scau[i]&&S.st[i]>BLEED*.6)S.st[i]=BLEED*.6;S.seat[i]+=dt*S.snea[i];const r=S.sby[i];if(r>=0&&S.ss[r]===S_DRAG&&S.srs[r]===i&&S.sth[r]>50){const F=fwd(S.sf[r]);S.sx[i]=S.sx[r]-F[0]*.85;S.sz[i]=S.sz[r]-F[1]*.85;S.sf[i]=S.sf[r]}
        if(S.st[i]>BLEED||S.seat[i]>10){if(!S.smc[i]){S.smc[i]=S.seat[i]>10?1:3;S.smcN[i]=Math.max(1,S.snea[i])}die(i)}continue}
      if(S.sdrv[i]){const w=S.W[S.sdrv[i]-1];if(!w||!w.alive||st===S_GRAB){S.sdrv[i]=0;if(st!==S_GRAB){S.ss[i]=S_GUARD;S.st[i]=0}else{
          // v64: puxado do banco para o chão, para o lado do infectado que o agarrou
          const zi=S.sgz[i],x0=S.sx[i],z0=S.sz[i];let dx=1,dz=0;if(zi>=0){dx=S.zx[zi]-x0;dz=S.zz[zi]-z0}const L=Math.hypot(dx,dz)||1,q=Math.max(.65,Math.min(1.3,L-.72));S.sx[i]=S.slx[i]=x0+dx/L*q;S.sz[i]=S.slz[i]=z0+dz/L*q;
          if(zi>=0&&L-q<.7){S.zx[zi]=x0+dx/L*(q+.72);S.zz[zi]=z0+dz/L*(q+.72)}S.sf[i]=S.slf[i]=Math.atan2(dx,dz);S.events.push([30,x0,z0,i])}}else{S.sx[i]=S.slx[i]=w.sx;S.sz[i]=S.slz[i]=w.sz;S.sf[i]=S.slf[i]=w.sf;S.smv[i]=0;if(st!==S_FORM){S.ss[i]=S_FORM;S.st[i]=0}drv++;continue}}
      if(S.sbrd[i]){const w=S.W[S.sbrd[i]-1];if(!w||!w.alive||w.drv>=0&&w.drv!==i){S.sbrd[i]=0;S.sown[i]=0;S._re=1}else{S.sown[i]=1;S.slx[i]=w.sx;S.slz[i]=w.sz;const ex=w.sx-S.sx[i],ez=w.sz-S.sz[i];if(ex*ex+ez*ez<1.6){S.sdrv[i]=S.sbrd[i];S.sbrd[i]=0;S.sown[i]=0;S.sec[i]=-1;S._re=1;S.events.push([18,S.sx[i],S.sz[i],i]);continue}}}
      al++;cx+=S.sx[i];cz+=S.sz[i];if(S.shu[i]>0)S.shu[i]-=dt;
      // v84: pulando a cerca ou o muro: o corpo vai de um lado ao outro num arco; agarrado no meio, cai onde está
      tr(i);if(S.svt[i]>0){if(st===S_GRAB||st===S_RISE){S.svt[i]=0;S.sjy[i]=0}else{S.svt[i]-=dt;const u=Math.min(1,1-S.svt[i]/S.svd[i]),e=u<.5?2*u*u:1-2*(1-u)*(1-u);S.sx[i]=S.svx0[i]+(S.svx[i]-S.svx0[i])*e;S.sz[i]=S.svz0[i]+(S.svz[i]-S.svz0[i])*e;S.sjy[i]=Math.sin(PI*u)*S.svh[i];
          S.sf[i]=Math.atan2(S.svx[i]-S.svx0[i],S.svz[i]-S.svz0[i]);S.smv[i]=1;S.sph[i]+=dt*1.6;if(u>=1){S.svt[i]=0;S.sjy[i]=0}continue}}
      if(S.iaOn){if(S.sal[i]>0)S.sal[i]-=dt;S.sia[i]-=dt;if(S.sia[i]<=0){S.sia[i]=.4+rnd()*.1;pensa(i,K)}}
      const ddx=S.sx[i]-dx0,ddz=S.sz[i]-dz0,drum=ddx*ddx+ddz*ddz<1024;S.sdrum[i]=drum?1:0;const bm=drum?1.12:1;
      if(st===S_OPEN){S.st[i]+=dt;S.smv[i]=0;const hi=S.shs[i];if(hi<0){S.ss[i]=S_FORM;continue}const h=S.H[hi],d=h.d[S.sdr[i]];if(d.open){S.ss[i]=S_FORM;S.st[i]=0;S.sst[i]=1;continue}
        if(S.st[i]>(K===K_PIO?1.6:K===K_FUZ?.9:.6)){d.open=1;h.open=1;d.busy=-1;S.ss[i]=S_FORM;S.st[i]=0;S.sst[i]=1;S.events.push([12,hi,S.sdr[i],K===K_PIO?2:K===K_FUZ?1:0]);noise(d.x,d.z,K===K_PIO?40:25)}continue}
      if(st===S_RISE){S.st[i]+=dt;S.smv[i]=0;if(S.st[i]>(S.spr[i]?1.2:1.8)){S.ss[i]=S_FORM;S.st[i]=0;S.spr[i]=0;S._re=1}continue}
      if(st===S_GRAB){S.st[i]+=dt;S.smv[i]=0;const zi=S.sgz[i];if(zi<0||S.zs[zi]!==Z_ATK){S.ss[i]=S_GUARD;S.st[i]=0;S.sgz[i]=-1;continue}
        // um só agarrado a ele: solta-se; dois ou mais em cima: não consegue, e vai levando
        if(S.snat[i]<=1){if(S.st[i]>1.1+S.sth[i]%1){if(rnd()<C.kill+.2)killZ(zi,1);else{S.zs[zi]=Z_HIT;S.zt[zi]=0;if(S.snat[i])S.snat[i]--;S.sgz[i]=-1}S.ss[i]=S_GUARD;S.st[i]=0}}
        else if(S.st[i]>1.2){S.st[i]=0;S.shp[i]--;S.shu[i]=.35;S.events.push([5,S.sx[i],S.sz[i],0,i]);if(!S.sinf[i]&&rnd()<S.pmord)morde(i);if(S.shp[i]<=0)fall(i)}continue}
      if(st===S_HEAL){S.st[i]+=dt;S.smv[i]=0;const w=S.srs[i];if(w<0||S.ss[w]!==S_DOWN){S.ss[i]=S_FORM;S.st[i]=0;S.srs[i]=-1;continue}
        if(S.st[i]>HEAL_T){S.down--;S.ss[w]=S_RISE;S.st[w]=0;S.spr[w]=1;S.shp[w]=2;S.sby[w]=-1;S.srs[i]=-1;S.ss[i]=S_FORM;S.st[i]=0;S.events.push([11,S.sx[w],S.sz[w],0,w]);if(S.sinf[w]){const ok=rnd()<(S.sinf[w]===1?S.pcau1:S.pcau2);S.events.push([68,S.sx[w],S.sz[w],w,ok?1:0]);if(ok){S.sinf[w]=0;S.sinT[w]=0}else S.sinD[w]=Math.max(S.sinD[w],S.sinT[w]+25)}S.scau[w]=0}continue}
      // v93: recolhendo cartuchos de um corpo (larga se for atacado ou se o corpo já não tem nada)
      {const c=S.saq[i];if(c>=0){if(c>=S.nC||!S.camm[c]||(st!==S_FORM&&st!==S_LOAD)){S.saq[i]=-1;S.saqT[i]=0;if(S.ssaq[i]){S.ssaq[i]=0;S.sown[i]=0;S._re=1}}else{if(st===S_LOAD){S.slt[i]=S.st[i];S.ss[i]=S_FORM;S.st[i]=0}const ex=S.cx[c]-S.sx[i],ez=S.cz[c]-S.sz[i],dd=Math.sqrt(ex*ex+ez*ez)||1;S.ssaq[i]=1;S.sown[i]=1;if(dd>1.0){S.slx[i]=S.cx[c]-ex/dd*.65;S.slz[i]=S.cz[c]-ez/dd*.65;S.slf[i]=Math.atan2(ex,ez);S.saqT[i]=0}else{S.smv[i]=0;S.sf[i]=Math.atan2(ex,ez);S.saqT[i]+=dt;if(S.saqT[i]>=2.6){const n=S.camm[c];S.ammo+=n;S.camm[c]=0;S.events.push([64,S.sx[i],S.sz[i],i,n]);S.saq[i]=-1;S.saqT[i]=0;S.ssaq[i]=0;S.sown[i]=0;S._re=1}continue}}}}
      // para onde vai: a vaga; quem arrasta um ferido vai buscá-lo e depois leva-o ao cirurgião (ou para trás da companhia)
      {const at=S.satk[i];if(at>=0){if(S.zs[at]>=Z_DYING||!S.sown[i])S.satk[i]=-1;else{const ex=S.zx[at]-S.sx[i],ez=S.zz[at]-S.sz[i],dd=Math.sqrt(ex*ex+ez*ez)||1,keep=(C.gun&&S.sld[i]&&!S.sres[i])?9:C.reach*.7;
          if(dd>keep+.2){S.slx[i]=S.zx[at]-ex/dd*keep;S.slz[i]=S.zz[at]-ez/dd*keep}else{S.slx[i]=S.sx[i];S.slz[i]=S.sz[i]}S.slf[i]=Math.atan2(ex,ez)}}}
      let tx=S.slx[i],tz=S.slz[i],sp=(S.run||S.satk[i]>=0?2.7:S.form==='coluna'?1.55:1.25)*bm,carry=false;if(S.sinf[i]===2)sp*=.85;
      // v84: ele decide correr: fugindo para os colegas, ou atrasado da vaga com infectado por perto; sem fôlego, só trota
      if(S.iaOn){if(sp<2.6*bm&&(S.sfg[i]||(S.sal[i]>0&&(tx-S.sx[i])*(tx-S.sx[i])+(tz-S.sz[i])*(tz-S.sz[i])>49)))sp=2.7*bm;sp*=1+S.tpa[i];if(S.swd[i]&&sp>1.75)sp=1.75}
      if(st===S_DRAG){const w=S.srs[i];if(w<0||S.ss[w]!==S_DOWN){S.ss[i]=S_FORM;S.st[i]=0;S.srs[i]=-1;S.sth[i]=0;continue}
        if(S.sth[i]<50){if(S.snea[w]){S.ss[i]=S_FORM;S.st[i]=0;S.srs[i]=-1;S.sby[w]=-1;S.sth[i]=0;continue}tx=S.sx[w];tz=S.sz[w];sp=2.6*bm;const ex=tx-S.sx[i],ez=tz-S.sz[i];if(ex*ex+ez*ez<.9){S.sth[i]=99}}
        else{carry=true;sp=.95*bm;if(cir>=0&&cir!==i){tx=S.sx[cir];tz=S.sz[cir]}else{tx=S.ax-GF[0]*7;tz=S.az-GF[1]*7}const ex=tx-S.sx[i],ez=tz-S.sz[i];
          if(ex*ex+ez*ez<4){S.ssafe[w]=1;S.sby[w]=-1;S.srs[i]=-1;S.ss[i]=S_FORM;S.st[i]=0;S.sth[i]=0;continue}}}
      else if(S.shs[i]>=0){const hi=S.shs[i],h=S.H[hi],sg=S.sst[i],d=h.d[S.sdr[i]];sp=2.2*bm;
        // v63: um só arromba a porta (o do grupo mais perto dela); os outros esperam encostados na parede, dos dois lados, e entram juntos
        if(sg===0){if(d.open){S.sst[i]=1}else{if(d.brk===undefined||d.brk<0||!up(d.brk)||S.shs[d.brk]!==hi||S.sst[d.brk]!==0){let b=-1,bd=1e9;for(let j=0;j<S.nS;j++){if(S.shs[j]!==hi||!up(j)||S.sst[j]!==0)continue;const ex=S.sx[j]-d.x,ez=S.sz[j]-d.z,e2=ex*ex+ez*ez;if(e2<bd){bd=e2;b=j}}d.brk=b}
          if(d.brk===i){tx=d.x+d.nx*1.0;tz=d.z+d.nz*1.0;const ex=tx-S.sx[i],ez=tz-S.sz[i];if(ex*ex+ez*ez<.2){if(st===S_FORM||st===S_GUARD||st===S_LOAD){d.busy=i;if(st===S_LOAD)S.slt[i]=S.st[i];S.ss[i]=S_OPEN;S.st[i]=0;S.sf[i]=Math.atan2(-d.nx,-d.nz);S.smv[i]=0;continue}tx=S.sx[i];tz=S.sz[i]}}
          else{let r=0;for(let j=0;j<i;j++)if(S.shs[j]===hi&&j!==d.brk&&up(j))r++;const sd=r%2?1:-1,row=r>>1,tgx=d.nz,tgz=-d.nx;tx=d.x+d.nx*(.55+row*.55)+tgx*sd*(1.05+row*.2);tz=d.z+d.nz*(.55+row*.55)+tgz*sd*(1.05+row*.2);
            const ex=tx-S.sx[i],ez=tz-S.sz[i];if(ex*ex+ez*ez<.15){tx=S.sx[i];tz=S.sz[i];S.sf[i]=Math.atan2(d.x-S.sx[i],d.z-S.sz[i])}}}}
        if((S.sst[i]===1||S.sst[i]===2)&&S.sgar[i]){const P=h.posts[S.spost[i]]||h.posts[0],E=h.esc,dentro=S.sin[i]&&inside(h,S.sx[i],S.sz[i]);let gx=P.x,gz=P.z;
          // para a janela de cima: ao pé da escada, sobe (sup vai de 0 a 1 ao longo dela) e lá em cima segue para a janela
          if(P.alto&&E&&dentro&&S.sup[i]<1){if(S.sup[i]<=0){gx=E[0];gz=E[1];const ex=gx-S.sx[i],ez=gz-S.sz[i];if(ex*ex+ez*ez<.1)S.sup[i]=.002}
            if(S.sup[i]>0){gx=E[2];gz=E[3];const Le=Math.hypot(E[2]-E[0],E[3]-E[1])||1,r=Math.hypot(E[2]-S.sx[i],E[3]-S.sz[i]);S.sup[i]=r<.15?1:Math.max(.002,Math.min(.999,1-r/Le));sp=1.1*bm}}
          if(h.corr&&dentro&&!P.alto){corrWp(h,S.sx[i],S.sz[i],P.x,P.z,DT);gx=DT[0];gz=DT[1]}
          if(goIn(h,S.sx[i],S.sz[i],gx,gz,S.sin,i,DT)){tx=DT[0];tz=DT[1];S.slf[i]=P.f;if(dentro&&(!P.alto||!E||S.sup[i]>=1)){const ex=P.x-S.sx[i],ez=P.z-S.sz[i];if(ex*ex+ez*ez<.05)S.sst[i]=2}}else{tx=S.sx[i];tz=S.sz[i]}}
        else if(S.sst[i]===1||S.sst[i]===2){const q=h.slots[i%h.slots.length];if(goIn(h,S.sx[i],S.sz[i],q[0],q[1],S.sin,i,DT)){tx=DT[0];tz=DT[1];if(S.sin[i]&&inside(h,S.sx[i],S.sz[i])){const ex=q[0]-S.sx[i],ez=q[1]-S.sz[i];if(ex*ex+ez*ez<.5)S.sst[i]=2}}else{tx=S.sx[i];tz=S.sz[i]}}
        else if(S.sst[i]===3&&S.sup[i]>0&&h.esc){const E=h.esc;if(S.sup[i]>=1){tx=E[2];tz=E[3];const ex=tx-S.sx[i],ez=tz-S.sz[i];if(ex*ex+ez*ez<.05)S.sup[i]=.998}
          else{tx=E[0];tz=E[1];const Le=Math.hypot(E[2]-E[0],E[3]-E[1])||1,r=Math.hypot(E[0]-S.sx[i],E[1]-S.sz[i]);S.sup[i]=r<.15?0:Math.max(.001,Math.min(.998,r/Le));sp=1.1*bm}}
        else if(S.sst[i]===3){abrePorta(h,i);if(goOut(h,S.sx[i],S.sz[i],S.sin,i,DT)){tx=DT[0];tz=DT[1]}else{leaveParty(i);tx=S.sx[i];tz=S.sz[i]}}}
      // o cirurgião procura o ferido mais perto (primeiro os já postos a salvo) e trata dele
      else if(K===K_CIR&&st===S_FORM&&S.down>0){let b=-1,bd=1e9,esp=-1;for(let j=0;j<S.nS;j++){if(S.ss[j]!==S_DOWN||S.snea[j]||S.sin[j])continue;if(!cirSeguro(j)){esp=j;continue}const ex=S.sx[j]-S.sx[i],ez=S.sz[j]-S.sz[i],d2=(ex*ex+ez*ez)*(S.ssafe[j]?.25:1);if(d2<bd){bd=d2;b=j}}
        if(b>=0&&bd<900){tx=S.sx[b];tz=S.sz[b];sp=2.4*bm;const ex=tx-S.sx[i],ez=tz-S.sz[i];if(ex*ex+ez*ez<1.1&&(S.sby[b]<0||S.ss[S.sby[b]]!==S_DRAG)){S.ss[i]=S_HEAL;S.st[i]=0;S.srs[i]=b;S.sby[b]=i;const F=fwd(S.sf[b]),cx=S.sx[b]-F[0]*.42,cz=S.sz[b]-F[1]*.42,P=[F[1],-F[0]],sd=((S.sx[i]-cx)*P[0]+(S.sz[i]-cz)*P[1])<0?-1:1;S.sx[i]=cx+P[0]*.62*sd;S.sz[i]=cz+P[1]*.62*sd;S.sf[i]=Math.atan2(cx-S.sx[i],cz-S.sz[i]);continue}}if(b<0&&esp>=0){S._cirT=(S._cirT||0)-dt;if(S._cirT<=0){S._cirT=14;S.events.push([44,S.sx[esp],S.sz[esp],esp])}}}
      // andar (com desvio em volta das casas e muros)
      // v86: o caminho pela grade: sem linha livre até o destino, pede o caminho (ou aproveita o do colega ao lado) e anda de ponto
      // em ponto; larga-o quando volta a ver o destino ou quando o destino muda de lugar
      if(S.navOn&&!carry&&!S.sin[i]){const sx=S.sx[i],sz=S.sz[i],e2=(tx-sx)*(tx-sx)+(tz-sz)*(tz-sz);S.spt[i]-=dt;
        if(S.spn[i]){const m2=(tx-S.spgx[i])*(tx-S.spgx[i])+(tz-S.spgz[i])*(tz-S.spgz[i]);if(m2>16||(e2<36&&m2>1.5))S.spn[i]=0}
        if(S.spt[i]<=0){S.spt[i]=.55+rnd()*.3;const los=e2<1.2||(navLos(sx,sz,tx,tz,2)&&!quina(sx,sz,tx,tz));if(S.spn[i]){if(los)S.spn[i]=0}
          else if(!los&&!navCola(i,sx,sz,tx,tz)&&navOrc>0){if(!SPa[i])SPa[i]=new Float32Array(24);navTrf=1;const n=navPath(sx,sz,tx,tz,SPa[i],12);navTrf=0;if(n)navReserva(navPTn);navOrc-=navIt+300;if(n){S.spn[i]=n;S.spi[i]=0;S.spgx[i]=tx;S.spgz[i]=tz;S.sdt[i]=0;S.sstk[i]=0}else S.spt[i]=3+rnd()*2}}
        if(S.spn[i]){const k=S.spi[i],P=SPa[i],wx=P[k*2],wz=P[k*2+1];if((wx-sx)*(wx-sx)+(wz-sz)*(wz-sz)<.5){if(++S.spi[i]>=S.spn[i])S.spn[i]=0;else{tx=P[k*2+2];tz=P[k*2+3]}}else{tx=wx;tz=wz}}}
      const fx=tx,fz=tz;let dsv=0;if(S.sdt[i]>0){S.sdt[i]-=dt;const ex=S.sdx[i]-S.sx[i],ez=S.sdz[i]-S.sz[i];if(ex*ex+ez*ez<.12)S.sdt[i]=0;else{tx=S.sdx[i];tz=S.sdz[i];dsv=1}}
      const fm=(S.sown[i]||S.shs[i]>=0||carry)?0:(S.sec[i]>=0&&S.secOwn[S.sec[i]]?S.samv[S.sec[i]]:S.amv);
      // v84: a marcha de gente, não de relógio: cada um demora um instante a arrancar, oscila um palmo em volta da vaga enquanto
      // anda (os recrutas mais, os veteranos menos) e acerta a fileira quando para
      if(S.iaOn){if(fm){if(!S.sfm0[i]&&S.sfz[i]>.8)S.smt[i]=S.tre[i];S.sfz[i]=0;S.smw[i]=Math.min(1,S.smw[i]+dt*1.5)}else{S.sfz[i]+=dt;S.smw[i]=Math.max(0,S.smw[i]-dt*(.5+S.tre[i]))}S.sfm0[i]=fm?1:0;if(S.smt[i]>0)S.smt[i]-=dt;
        if(S.smw[i]>0&&!S.sown[i]&&S.shs[i]<0&&!carry&&S.sdt[i]<=0){const w=S.smw[i]*S.tdr[i],t=S.time;tx+=Math.sin(t*(.45+S.tre[i])+i*1.7)*.12*w;tz+=Math.cos(t*(.38+S.tre[i]*.8)+i*2.3)*.1*w}}
      // v100: NINGUÉM ANDA PARA TRÁS. A vaga dele vem vindo (a formação anda; a coluna do desfile anda ou corre sozinha) e está atrás
      // dele: não volta. Se ela demora a chegar mais do que ele levaria até o lado dela, espera parado (virado para a frente);
      // senão, anda só de lado, até a linha dela, e a vaga chega junto. Fora do desfile, só com a vaga a menos de 8 m; em perigo
      // (infectado perto, fugindo), corre para os colegas como antes
      if((fm||SDA[i])&&!SG2[i]&&S.iaOn&&!S.spn[i]&&S.sdt[i]<=0&&!carry&&st!==S_DRAG&&st!==S_MELEE&&st!==S_FIRE&&st!==S_BUILD&&!S.sin[i]&&!S.sown[i]&&S.shs[i]<0&&!(S.sal[i]>0)&&!S.sfg[i]){
        const ks=S.sec[i],a=SDA[i]?SDA[i]-1:(ks>=0&&S.secOwn[ks]?ks:16),vx=AVX[a],vz=AVZ[a],vs=Math.sqrt(vx*vx+vz*vz);let hx=0,hz=0,V=0;
        if(SDA[i]||rastroDe(i)){hx=Math.sin(S.slf[i]);hz=Math.cos(S.slf[i]);V=vs+(SDA[i]?DFv[a]:0)}else if(vs>.2){hx=vx/vs;hz=vz/vs;V=vs}
        if(V>.25){const ex=tx-S.sx[i],ez=tz-S.sz[i],al=ex*hx+ez*hz,la=ex*hz-ez*hx;
          if(al<-.3&&(SDA[i]||ex*ex+ez*ez<64)){ESP[i]=1;if(-al/V>Math.abs(la)/Math.max(.6,sp*1.2)){tx=S.sx[i];tz=S.sz[i]}else{tx=S.sx[i]+hz*la;tz=S.sz[i]-hx*la}}}}
      const dx=tx-S.sx[i],dz=tz-S.sz[i],d=Math.sqrt(dx*dx+dz*dz),busy=st===S_MELEE||st===S_FIRE||st===S_BUILD;let mv=0;
      if(d>(fm?.015:.12)&&!busy&&S.smt[i]<=0){let v=sp*(d>3&&!carry?1.25:fm&&S.iaOn?1+Math.min(.22,d*.3):1)*(1-.18*S.chuva);
        if(S.iaOn&&!fm&&!carry&&st!==S_DRAG&&S.shs[i]<0&&S.satk[i]<0&&!S.sown[i]&&v<1.95&&(S.slx[i]-S.sx[i])*(S.slx[i]-S.sx[i])+(S.slz[i]-S.sz[i])*(S.slz[i]-S.sz[i])>36)v=Math.min(1.95,v*1.24);if(S.iaOn&&S.swd[i]&&v>1.75)v=1.75;if(!carry&&st!==S_DRAG&&!(S.sal[i]>0)&&!S.sfg[i]&&(d>=.5||(fm&&S.sflf[i]))){const ks=S.sec[i],ft=d>=.5?Math.atan2(dx,dz):(ks>=0&&S.secOwn[ks]?S.shd[ks]:S.ahd),ad=Math.abs(wrap(ft-S.sf[i]));if(ad>1.3)v*=.2;else if(ad>.78)v*=.55}let stp=Math.min(d,v*dt);const ox=S.sx[i],oz=S.sz[i];let TE=1;TUX=dx/d;TUZ=dz/d;TESP=0;SYL[i]=0;if(S.iaOn&&d>.35&&!carry&&st!==S_DRAG&&!S.sin[i]&&S.shs[i]<0){TRD=d;TE=trafego(i,dx/d,dz/d,stp,dt);stp*=TE}
        if(S.iaOn){if(stp>=2.0*dt){S.sfo[i]-=dt/(55*S.tfo[i]);if(S.sfo[i]<=0){S.sfo[i]=0;if(!S.swd[i]){S.swd[i]=1;S.events.push([57,ox,oz,i,3])}}}else{S.sfo[i]=Math.min(1,S.sfo[i]+dt/45);if(S.swd[i]&&S.sfo[i]>.3)S.swd[i]=0}}
       S.sx[i]+=TUX*stp;S.sz[i]+=TUZ*stp;TIX[i]=TUX*stp/dt;TIZ[i]=TUZ*stp/dt;S.sph[i]+=fm&&TE>.5?Math.max(stp,sp*.94*dt*.8):stp;mv=SYL[i]?0:(d>.5||fm)?1:0;if(SYL[i])S.sf[i]+=wrap(Math.atan2(dx,dz)-S.sf[i])*Math.min(1,dt*5);S.svl[i]=v;
        if(mv){let fa=fm&&d<.5?S.slf[i]:Math.atan2(dx,dz);if(fm&&d<.5){const ks=S.sec[i],ow=ks>=0&&S.secOwn[ks];if((ow?S.str[ks]:S.atr)&&!(S.sal[i]>0)&&!SDA[i]&&!rastroDe(i)){const hd=ow?S.shd[ks]:S.ahd,of=Math.abs(wrap(hd-S.slf[i]));if(of>.8)S.sflf[i]=1;else if(of<.5)S.sflf[i]=0;if(S.sflf[i])fa=hd}else S.sflf[i]=0}S.sf[i]+=wrap(fa-S.sf[i])*Math.min(1,dt*8);if(st===S_AIM||st===S_GUARD){S.ss[i]=S_FORM}else if(st===S_LOAD){S.slt[i]=S.st[i];S.ss[i]=S_FORM;S.st[i]=0}}
        const hin=S.sin[i]?S.H[S.sin[i]-1]:null,hb=pushOut(S.sx,S.sz,i,.3,hin?hin.ob:-2);if(hin)pushWalls(hin,S.sx,S.sz,i,.2);const hm=S.mov.length?MOVH:-1;if(hb<0&&hm>=0&&S.sdt[i]<=0&&!dsv&&!hin&&!carry){const px=S.sx[i]-ox,pz=S.sz[i]-oz;if(px*dx+pz*dz<stp*d*.45){desvCarro(hm,S.sx[i],S.sz[i],fx,fz,DT);S.sdx[i]=DT[0];S.sdz[i]=DT[1];S.sdt[i]=2.5}}if(hb>=0&&S.sdt[i]<=0&&!dsv&&(S.shs[i]<0||(S.sst[i]===0&&!S.sin[i]))){const px=S.sx[i]-ox,pz=S.sz[i]-oz;if(px*dx+pz*dz<stp*d*.45){if(!carry&&!hin&&S.shs[i]<0&&st!==S_DRAG&&pula(i,hb,fx,fz)){S.smv[i]=1;continue}detour(hb,S.sx[i],S.sz[i],fx,fz,.3,DT);S.sdx[i]=DT[0];S.sdz[i]=DT[1];S.sdt[i]=S.spn[i]||S.navOn?1.1:7;if(S.navOn&&!S.spn[i])S.spt[i]=0}}if(!hin&&S.shs[i]<0&&!carry){const e0=Math.hypot(fx-ox,fz-oz),e1=Math.hypot(fx-S.sx[i],fz-S.sz[i]);if(e0>.8&&e0-e1<stp*.3&&!TESP)S.sstk[i]+=dt;else S.sstk[i]=Math.max(0,S.sstk[i]-dt*2);if(S.sstk[i]>1.1&&S.sdt[i]<=0){S.sside[i]^=1;const sd=S.sside[i]?1:-1,ux=(fx-S.sx[i])/(e1||1),uz=(fz-S.sz[i])/(e1||1);S.sdx[i]=S.sx[i]+uz*sd*1.7+ux*.8;S.sdz[i]=S.sz[i]-ux*sd*1.7+uz*.8;S.sdt[i]=1.4;S.sstk[i]=0;if(S.navOn){S.spn[i]=0;S.spt[i]=Math.min(S.spt[i],1.3)}}}}
      if(!mv&&!SYL[i]&&st!==S_DRAG&&!busy&&st!==S_GUARD&&st!==S_AIM)S.sf[i]+=wrap(S.slf[i]-S.sf[i])*Math.min(1,dt*6);S.smv[i]=mv;if(!mv&&S.iaOn){S.sfo[i]=Math.min(1,S.sfo[i]+dt/20);if(S.swd[i]&&S.sfo[i]>.3)S.swd[i]=0}
      // obra do pioneiro: chegou ao lugar, trabalha
      if(S.sbk[i]>=0&&st===S_FORM&&((!mv&&d<.4)||((!mv||S.sstk[i]>.7)&&(S.sbx[i]-S.sx[i])*(S.sbx[i]-S.sx[i])+(S.sbz[i]-S.sz[i])*(S.sbz[i]-S.sz[i])<4.4))){S.ss[i]=S_BUILD;S.st[i]=S.slt[i];S.sf[i]=S.sbf[i];continue}
      if(st===S_BUILD){S.st[i]+=dt*bm*(S.sbk[i]>=2&&K!==K_PIO?.6:1);S.smv[i]=0;if(S.sbk[i]<0){S.ss[i]=S_FORM;continue}if(S.st[i]>(S.sbk[i]>=2?REP_T:BUILD_T)){finishWork(i);S.ss[i]=S_FORM;S.st[i]=0;S.slt[i]=0}
        else{S.sth[i]-=dt;if(S.sth[i]<=0){S.sth[i]=.4;if(nearestZ(S.sx[i],S.sz[i],2.2,0,PI)>=0){S.slt[i]=S.st[i];S.ss[i]=S_GUARD;S.st[i]=0}}}continue}
      // golpe em curso
      if(st===S_MELEE&&S.sfin[i]){const F=CampSim.FIN[S.sfc[i]][S.sfin[i]-1],t0=S.st[i];S.st[i]+=dt;S.smv[i]=0;const zi=S.stg[i];
        if(t0<F[2]&&S.st[i]>=F[2]&&zi>=0&&S.zs[zi]===Z_FIN&&S.ztg[zi]===i){killZ(zi,1,i,F[3]);S.zq[zi]=0}
        if(S.st[i]>F[1]){S.ss[i]=S_GUARD;S.st[i]=0;S.sth[i]=0;S.sfin[i]=0}continue}
      if(st===S_MELEE){const t0=S.st[i];S.st[i]+=dt*bm;if(t0<.45&&S.st[i]>=.45){const zi=S.stg[i];S.events.push([59,S.sx[i],S.sz[i],i]);if(zi>=0&&S.zs[zi]<Z_DYING){const ex=S.zx[zi]-S.sx[i],ez=S.zz[zi]-S.sz[i];if(ex*ex+ez*ez<(C.reach+.4)*(C.reach+.4)){if(rnd()<C.kill+(S.sls[i]?.12:0))killZ(zi,1,i);else if(S.zs[zi]!==Z_MOUNT){unAtk(zi);S.zs[zi]=Z_HIT;S.zt[zi]=0}}}}
        if(S.st[i]>C.sw){S.ss[i]=S_GUARD;S.st[i]=0;S.sth[i]=0}continue}
      if(st===S_FIRE){S.st[i]+=dt;if(S.st[i]>.25){S.ss[i]=S_FORM;S.st[i]=0;S.sth[i]=0}continue}
      if(st===S_DRAG)continue;
      // pensar (de vez em quando): golpe em quem está em cima; senão tiro; senão recarregar ou ficar em guarda
      S.sth[i]-=dt;{const hq=S.sin[i]?S.H[S.sin[i]-1]:null;FB_IGN=hq&&hq.ob>=0?hq.ob:-1;FB_H=hq&&S.sup[i]>=1?3.7:1.45;NZM=S.sup[i]>=.5?1:0}
      if(S.sth[i]<=0){S.sth[i]=.28+rnd()*.22;if(NZM)NZM=2;let zi=nearestZ(S.sx[i],S.sz[i],C.reach,S.sf[i],PI);if(NZM)NZM=1;if(zi>=0&&S.fogoLos&&muroPerto(S.sx[i],S.sz[i],S.zx[zi],S.zz[zi]))zi=-1;if(zi>=0&&S.sin[i]!==S.zin[zi]&&!vaoEntre(i,zi))zi=-1;
        if(zi>=0){if(S.dbgM)S.dbgM.push([2,S.zx[zi],S.zz[zi],S.sx[i],S.sz[i],S.zin[zi],S.sin[i],S.sup[i],ZUP[zi]]);if(st===S_LOAD)S.slt[i]=S.st[i];S.ss[i]=S_MELEE;S.st[i]=0;S.stg[i]=zi;S.sf[i]=Math.atan2(S.zx[zi]-S.sx[i],S.zz[zi]-S.sz[i]);S.sfin[i]=0;
          const FL=CampSim.FIN&&CampSim.FIN[S.sfc[i]],zs0=S.zs[zi];if(FL&&FL.length&&(zs0===Z_CHASE||zs0===Z_ATK||zs0===Z_HIT||zs0===Z_IDLE||zs0===Z_WALK)&&crowd(zi)<=2&&rnd()<C.kill){let near=0;
            for(let q=0;q<S.nZ&&near<2;q++){if(S.zs[q]>=Z_DYING)continue;const ex=S.zx[q]-S.sx[i],ez=S.zz[q]-S.sz[i];if(ex*ex+ez*ez<2.8*2.8)near++}
            if(near<=1){const f=Math.floor(rnd()*FL.length),F=fwd(S.sf[i]),D=FL[f][4],X=FL[f][5]||0;S.sfin[i]=f+1;unAtk(zi);S.zs[zi]=Z_FIN;S.zt[zi]=0;S.ztg[zi]=i;S.zx[zi]=S.sx[i]+F[0]*D+F[1]*X;S.zz[zi]=S.sz[i]+F[1]*D-F[0]*X;S.zf[zi]=S.sf[i]+PI}}
          continue}
        const hq2=S.sgar[i]&&S.shs[i]>=0?S.H[S.shs[i]]:null,pq2=hq2?hq2.posts[S.spost[i]]:null;
        if(C.gun&&!mv&&!(pq2&&pq2.res)){const range=(C.gun===1?(S.ammo>250?21:S.ammo>100?16:11)*(S.srif[i]?1.6:1):11)*(S.iaOn?1+.1*S.tmi[i]:1);   /* com pouca munição só se atira de perto, onde o tiro é certo */
          if(S.sld[i]){if((st===S_FORM||st===S_GUARD||st===S_LOAD)&&(S.fire||S.satk[i]>=0)){let t=-1;const fr=S.fire&&!ffSegura(i,K);
              // proteger a retirada dos feridos: primeiro o infectado que vai em cima de quem arrasta um companheiro
              for(let j=0;j<S.nS&&t<0&&fr;j++)if(S.ss[j]===S_PIN&&S.sgz[j]>=0){const q=S.sgz[j],ex=S.zx[q]-S.sx[i],ez=S.zz[q]-S.sz[i];if(ex*ex+ez*ez<Math.min(range,10)*Math.min(range,10))t=q}
              for(let j=0;j<S.nS&&t<0&&fr;j++)if((S.ss[j]===S_DRAG&&S.sth[j]>50)||(S.ss[j]===S_DOWN&&S.snea[j])){const q=nearestZ(S.sx[j],S.sz[j],S.ss[j]===S_DOWN?1.6:9,0,PI);if(q>=0){const ex=S.zx[q]-S.sx[i],ez=S.zz[q]-S.sz[i];if(ex*ex+ez*ez<range*range)t=q}}
              if(t<0&&S.satk[i]>=0){const q=S.satk[i],ex=S.zx[q]-S.sx[i],ez=S.zz[q]-S.sz[i];if(S.zs[q]<Z_DYING&&ex*ex+ez*ez<range*range)t=q}
              // v66: quem guarda a casa só atira pela sua janela (um leque de 57 graus para fora); lá de cima vê mais longe
              const gar=S.sgar[i]&&S.shs[i]>=0;
              if(t===-1&&fr&&S.nP&&!gar){const q=nearestMil(S.sx[i],S.sz[i],range+8);if(q>=0&&nearestZ(S.sx[i],S.sz[i],12,0,PI)<0)t=-100-q}
              if(t===-1&&fr&&gar){const P=S.sst[i]===2?S.H[S.shs[i]].posts[S.spost[i]]:null;if(P)t=nearestZ(S.sx[i],S.sz[i],range+(S.sup[i]>=1?5:1),P.f,1.0)}
              if(t===-1&&fr&&!gar&&S.ngr){const q=grAlvo(S.sx[i],S.sz[i],range*1.3);if(q>=0){t=q;ZAIM[q]++}}
              if(t===-1&&fr&&!gar){t=nearestZA(S.sx[i],S.sz[i],S._zth<=3&&C.gun===1?Math.min(range,S.srif[i]?26:13):range,S.sown[i]||K!==K_FUZ||S.sal[i]>0?S.sf[i]:S.slf[i],S.sown[i]||K!==K_FUZ||S.sal[i]>0?PI:1.05);
                if(t<0&&!(S.sown[i]||K!==K_FUZ||S.sal[i]>0)){t=nearestZA(S.sx[i],S.sz[i],Math.min(range,12),S.slf[i],2.1);if(t<0)t=nearestZA(S.sx[i],S.sz[i],SAV[i]>0?Math.min(range,14):SFU[i]?8:3,S.slf[i],PI)}if(t>=0)ZAIM[t]++}
              // v65: sem infectado ao alcance, o miliciano que atira (de um pouco mais longe: a companhia responde ao fogo)
              if(t===-1&&fr&&S.nP){const q=nearestMil(S.sx[i],S.sz[i],range+8);if(q>=0)t=-100-q}if(t>=0||t<=-100){S.stg[i]=t;S.ss[i]=S_AIM;S.st[i]=0;if(t>=0&&K===K_FUZ&&!S.sown[i]&&S.sec[i]>=0&&Math.abs(wrap(Math.atan2(S.zx[t]-S.sx[i],S.zz[t]-S.sz[i])-S.slf[i]))>1.75)avisaTras(i)}else if(st===S_GUARD&&arrival(S.sx[i],S.sz[i])>6){S.ss[i]=S_FORM;S.st[i]=0}}}
          else{// descarregado: só recarrega se der tempo antes de o primeiro infectado chegar; senão, em guarda, de frente para ele
            const left=RELOAD*(S.srif[i]?1.3:1)/(bm*(1-.25*S.chuva))-(st===S_LOAD?S.st[i]:S.slt[i]),ta=arrival(S.sx[i],S.sz[i]);
            if(S.ammo<=0){if(st===S_LOAD){S.ss[i]=S_FORM;S.st[i]=0}if(ta<5&&st!==S_GUARD){S.ss[i]=S_GUARD;S.st[i]=0;if(ARR[1]>=0)S.stg[i]=ARR[1]}else if(ta>=6&&st===S_GUARD){S.ss[i]=S_FORM;S.st[i]=0}}
            else if(ta<(ffRecarga(i,K)?Math.min(left+.6,FFP.eta):left+.6)){if(st!==S_GUARD){if(st===S_LOAD)S.slt[i]=S.st[i];S.ss[i]=S_GUARD;S.st[i]=0}if(ARR[1]>=0)S.stg[i]=ARR[1]}
            else if(st!==S_LOAD){S.ss[i]=S_LOAD;S.st[i]=S.slt[i];if(K===K_FUZ&&ffNaLinha(i)){const fu=ffUnid(i);if(fu>=0&&FFon[fu]&&!FFsus[fu]&&FFP.joelho)S.sajo[i]=1}}}}
        else if(!C.gun&&!mv){const ta=arrival(S.sx[i],S.sz[i]);if(ta<5){if(st!==S_GUARD){S.ss[i]=S_GUARD;S.st[i]=0}if(ARR[1]>=0)S.stg[i]=ARR[1]}else if(st===S_GUARD){S.ss[i]=S_FORM;S.st[i]=0}}}
      if(S.sajo[i]&&S.ss[i]!==S_LOAD)S.sajo[i]=0;const s2=S.ss[i];
      if(s2===S_GUARD){S.st[i]+=dt;const zi=S.stg[i];if(zi>=0&&S.zs[zi]<Z_DYING){const ex=S.zx[zi]-S.sx[i],ez=S.zz[zi]-S.sz[i];S.sf[i]+=wrap(Math.atan2(ex,ez)-S.sf[i])*Math.min(1,dt*7)}}
      else if(s2===S_AIM&&S.stg[i]<=-100){S.st[i]+=dt;const q=-100-S.stg[i];if(q>=S.nP||S.ps[q]>=P_DYING||(S.ps[q]===P_HIDE&&!S.pinfo[q])){S.ss[i]=S_FORM;S.sth[i]=0;S.stg[i]=-1;continue}const ex=S.px[q]-S.sx[i],ez=S.pz[q]-S.sz[i];S.sf[i]+=wrap(Math.atan2(ex,ez)-S.sf[i])*Math.min(1,dt*7);
        if(S.st[i]>(C.gun===2?.6:.85)+S.sph[i]%.3){const dist=Math.sqrt(ex*ex+ez*ez),p=C.gun===2?Math.max(.15,Math.min(.7,.85-dist/14)):Math.max(.2,Math.min(.7,.85-dist/40));S.ss[i]=S_FIRE;S.st[i]=0;S.sld[i]=0;S.slt[i]=0;S.shots++;S.stg[i]=-1;if(misfire(i))continue;S.events.push([C.gun===2?9:1,S.sx[i],S.sz[i],S.sf[i]]);
          if(rnd()<p*(S.pcob[q]?.5:1))killP(q);noise(S.sx[i],S.sz[i],C.gun===2?70:105)}}
      else if(s2===S_AIM){S.st[i]+=dt;const zi=S.stg[i];if(zi<0||S.zs[zi]>=Z_DYING){S.ss[i]=S_FORM;S.sth[i]=0;continue}const ex=S.zx[zi]-S.sx[i],ez=S.zz[zi]-S.sz[i];S.sf[i]+=wrap(Math.atan2(ex,ez)-S.sf[i])*Math.min(1,dt*7);
        if(S.st[i]>(C.gun===2?.6:.85)+S.sph[i]%.3){if(S.fogoLos&&fogoBarrado(S.sx[i],S.sz[i],S.zx[zi],S.zz[zi])){S.ss[i]=S_FORM;S.sth[i]=0;S.stg[i]=-1;S.nBarr=(S.nBarr||0)+1;continue}const dist=Math.sqrt(ex*ex+ez*ez),p=C.gun===2?Math.max(.25,Math.min(.85,.95-dist/14)):S.srif[i]?Math.max(.15,Math.min(.9,.98-dist/58)):Math.max(.08,Math.min(.82,.92-dist/27-Math.max(0,dist-12)*Math.max(0,dist-12)/1100));S.ss[i]=S_FIRE;S.st[i]=0;S.sld[i]=0;S.slt[i]=0;S.shots++;if(misfire(i))continue;S.events.push([C.gun===2?9:1,S.sx[i],S.sz[i],S.sf[i]]);
          if(rnd()<(S.zs[zi]===Z_MOUNT?p*.5:p)*mira(i))killZ(zi,0,i);noise(S.sx[i],S.sz[i],C.gun===2?70:105)}}
      else if(s2===S_LOAD){if(!mv)S.st[i]+=dt*bm*(1-.25*S.chuva)*(1-.2*S.sme[i]);if(S.st[i]>RELOAD*(S.srif[i]?1.3:1)){if(S.ammo>0){S.ammo--;S.sld[i]=1}S.slt[i]=0;S.ss[i]=S_FORM;S.st[i]=0;S.sajo[i]=0}}}
    sepSoldados();trafFim(dt);
    S.alive=al+drv;if(al){S.ccx=cx/al;S.ccz=cz/al}
    // feridos sem ninguém: o homem livre mais perto (fuzileiro de preferência) larga a fila e vai buscá-lo
    S._wt=(S._wt||0)-dt;if(S._wt<=0&&S.down>0){S._wt=.5;for(let w=0;w<S.nS;w++){if(S.ss[w]!==S_DOWN||S.sby[w]>=0||S.ssafe[w]||S.snea[w]||S.sin[w])continue;let b=-1,bd=18*18;
        for(let j=0;j<S.nS;j++){const sj=S.ss[j],kj=S.kind[j];if(kj===K_CAP||kj===K_CIR||kj===K_BAN||kj===K_BN2||S.sown[j]||(sj!==S_FORM&&sj!==S_LOAD&&sj!==S_GUARD))continue;const ex=S.sx[j]-S.sx[w],ez=S.sz[j]-S.sz[w],d2=(ex*ex+ez*ez)*(kj===K_FUZ?1:2.5);if(d2>=bd)continue;
          if(sj===S_GUARD&&nearestZ(S.sx[j],S.sz[j],3,0,PI)>=0)continue;bd=d2;b=j}
        if(b>=0){if(S.ss[b]===S_LOAD)S.slt[b]=S.st[b];S.ss[b]=S_DRAG;S.st[b]=0;S.sth[b]=0;S.srs[b]=w;S.sby[w]=b;S.sdt[b]=0}}}
    S._pt=(S._pt||0)-dt;if(S._pt<=0){S._pt=.5;for(let w=0;w<S.nS;w++){if(S.ss[w]!==S_PIN)continue;const zi=S.sgz[w];if(zi<0)continue;let has=false;for(let j=0;j<S.nS&&!has;j++)if(S.satk[j]===zi&&up(j))has=true;if(has)continue;let b=-1,bd=24*24;
        for(let j=0;j<S.nS;j++){const sj=S.ss[j],kj=S.kind[j];if(j===w||S.sdrv[j]||S.sown[j]||kj===K_CAP||kj===K_BAN||kj===K_BN2||kj===K_CIR||kj===K_TAM||(sj!==S_FORM&&sj!==S_LOAD&&sj!==S_GUARD))continue;const ex=S.sx[j]-S.sx[w],ez=S.sz[j]-S.sz[w],d2=ex*ex+ez*ez;if(d2<bd){bd=d2;b=j}}
        if(b>=0&&S.attack(b,zi)){S.sres[b]=1;S.events.push([22,S.sx[b],S.sz[b],b,w])}}}
    // casas abertas e ainda não revistadas: quando não sobra infectado dentro e os da revista chegaram aos seus lugares, três
    // segundos de busca e o saque entra na conta; os feridos de dentro saem com eles
    S._ht=(S._ht||0)-dt;if(S._ht<=0){S._ht=.4;for(let k=0;k<S.H.length;k++){const h=S.H[k];if(!h.open||h.looted)continue;let nin=0,nall=0;for(let i=0;i<S.nS;i++)if(S.shs[i]===k&&up(i)){nall++;if(S.sst[i]===2)nin++}if(!nall){h.lt=0;h.ts=0;continue}h.ts=(h.ts||0)+.4;
        let zn=0;for(let i=0;i<S.nZ;i++)if(S.zin[i]===k+1&&S.zs[i]<Z_DYING)zn++;const longe=Math.hypot(S.ax-h.x,S.az-h.z)>70;
        if((h.ts>60&&(zn||!nin))||(longe&&h.ts>8)){h.lt=0;h.ts=0;for(let i=0;i<S.nS;i++){if(S.shs[i]!==k||!up(i))continue;if(S.sin[i])S.sst[i]=3;else leaveParty(i)}S.events.push([58,h.x,h.z,longe?2:zn?1:0]);continue}
        if(zn||!nin||(nin<nall&&h.ts<30)){h.lt=0;continue}h.lt+=.4;if(h.lt<3)continue;h.looted=1;h.ts=0;
        const lq=h.loot?Math.max(1,Math.round(h.loot[1]*S.lootK)):0;if(h.loot){if(h.loot[0]==='cartuchos')S.ammo+=lq;else S.food+=lq}S.events.push([13,h.x,h.z,h.loot?(h.loot[0]==='cartuchos'?1:2):0,lq]);
        for(let i=0;i<S.nS;i++){if(S.shs[i]===k){if(!S.sgar[i])S.sst[i]=3}else if(S.sin[i]===k+1&&S.ss[i]===S_DOWN){const d=doorOf(h,S.sx[i],S.sz[i]);if(d){S.sx[i]=d.x+d.nx*1.6;S.sz[i]=d.z+d.nz*1.6;S.sin[i]=0}}}}}
    // v66: a guarnição: toda dentro (e nenhum infectado lá dentro), fecha as portas que não foram arrombadas; se a companhia
    // se afasta mais de 75 m, sai da casa e volta para a fila
    S._gt=(S._gt||0)-dt;if(S._gt<=0){S._gt=.5;for(let k=0;k<S.H.length;k++){const h=S.H[k];let ng=0,todos=true,sai=false;
        for(let i=0;i<S.nS;i++){if(S.shs[i]!==k||!up(i))continue;if(!S.sgar[i]){todos=false;continue}ng++;if(S.sst[i]===3)sai=true;else if(S.sin[i]!==k+1||!inside(h,S.sx[i],S.sz[i]))todos=false}
        if(!ng)continue;if(Math.hypot(h.x-S.ax,h.z-S.az)>(S.farR||75)){S.ungarrison(k);continue}   /* v82: em Hougoumont (farR) a guarnição não sai por a companhia estar longe */if(sai||!todos)continue;
        for(let i=0;i<S.nS;i++)if(S.sin[i]===k+1&&!S.sgar[i]&&S.ss[i]<S_DEAD){todos=false;break}if(!todos)continue;
        let zn=0;for(let i=0;i<S.nZ;i++)if(S.zin[i]===k+1&&S.zs[i]<Z_DYING){zn=1;break}if(zn)continue;
        h.d.forEach(function(d,di){if(d.open&&!d.que&&d.busy<0){d.open=0;S.events.push([33,k,di,0])}})}}
    // rações: de tempos em tempos, um homem de pé e machucado come e recupera um ponto
    S._ft=(S._ft||0)-dt;if(S._ft<=0){S._ft=6;if(S.food>0)for(let i=0;i<S.nS;i++)if(up(i)&&S.shp[i]<CLS[S.kind[i]].hp){S.shp[i]++;S.food--;S.events.push([14,S.sx[i],S.sz[i],0]);break}}
    stepP(dt);
    // ----- infectados
    NZM=0;let za=0;const frame=(S.frame=(S.frame|0)+1),ccx=S.ccx||0,ccz=S.ccz||0;
    // v83: quantos batem em cada vão (porta ou janela): numa janela cabem dois, numa porta três; os outros procuram outro vão
    const vaoN=function(d){return d.nf===frame?Math.max(d.nb,d.np):d.nf===frame-1?d.nb:0},vaoMais=function(d){if(d.nf!==frame){d.np=d.nf===frame-1?d.nb:0;d.nb=0;d.nf=frame}d.nb++};
    S.ngr=0;for(let i=0;i<S.nZ;i++){const st=S.zs[i];if(st===Z_DEAD)continue;
      if(st===Z_DYING){S.zt[i]+=dt;if(S.zt[i]>CampSim.ZDT[S.zdk[i]]*(S.zq[i]?.55:.9)){S.zs[i]=Z_DEAD;{const ci=S.addCorpse(S.zx[i],S.zz[i],S.zf[i],7+S.ztype[i],0,0,50+S.zdk[i]);if(ci>=0&&S.zin[i]){S.cin[ci]=S.zin[i];S.cup[ci]=S.zup[i]}}S.zfree.push(i)}continue}
      // preso na finalização: fica de frente para o soldado até o golpe (se o soldado parar, volta à caça)
      if(st===Z_FIN){S.zt[i]+=dt;const j=S.ztg[i];if(j<0||S.ss[j]!==S_MELEE||S.stg[j]!==i||!S.sfin[j]||S.zt[i]>6){S.zs[i]=Z_CHASE;S.zth[i]=0;continue}S.zf[i]=Math.atan2(S.sx[j]-S.zx[i],S.sz[j]-S.zz[i]);continue}
      za++;const zh=S.zin[i]?S.H[S.zin[i]-1]:null;if(zh&&!zh.open)continue;
      if(S.zgr[i]&&!S.zgD[i]&&!S.zin[i]&&st!==Z_HIT&&st!==Z_LEAP&&st!==Z_MOUNT&&st!==Z_ATK){S.ngr++;if(S.zgT[i]>0){S.zgT[i]+=dt;S.zt[i]+=dt;const j=nearestUp(S.zx[i],S.zz[i],45);if(j>=0)S.zf[i]=Math.atan2(S.sx[j]-S.zx[i],S.sz[j]-S.zz[i]);if(S.zgT[i]>=2.2){S.zgD[i]=1;S.zgT[i]=0;S.events.push([60,S.zx[i],S.zz[i],i]);noise(S.zx[i],S.zz[i],S.grR);S.zs[i]=Z_CHASE;S.zth[i]=0;S.ztg[i]=-1}continue}if(((i+(S.time*4|0))&3)===0){const j=nearestUp(S.zx[i],S.zz[i],21);if(j>=0&&!muroEntre(S.zx[i],S.zz[i],S.sx[j],S.sz[j])){S.zgT[i]=.001;S.zt[i]=0;S.events.push([61,S.zx[i],S.zz[i],i]);continue}}}
      if(ZSB[i]>0&&st<Z_DYING){ZSB[i]-=dt;continue}
      if(st===Z_HIT){S.zt[i]+=dt;const F=fwd(S.zf[i]);S.zx[i]-=F[0]*dt*.5;S.zz[i]-=F[1]*dt*.5;if(S.zt[i]>.7){S.zs[i]=Z_CHASE;S.zth[i]=0}continue}
      const dcx=S.zx[i]-ccx,dcz=S.zz[i]-ccz,far=dcx*dcx+dcz*dcz>(S.farR||70)*(S.farR||70);
      // parado ou comendo, longe da companhia: só pensa de oito em oito quadros
      if(far&&(st===Z_IDLE||st===Z_EAT)&&((i+frame)&7))continue;const k=far&&(st===Z_IDLE||st===Z_EAT)?8:1,h=dt*k;
      // pensar: um homem à vista (de pé, ou caído com lugar à mesa); senão, um corpo para comer. Prefere quem tem menos em cima
      S.zth[i]-=h;if(S.zth[i]<=0&&S.zin[i]){const hz0=S.H[S.zin[i]-1];if(hz0){loc(hz0,S.zx[i],S.zz[i]);if(Math.abs(LX)>hz0.hx+1.8||Math.abs(LZ)>hz0.hz+1.8)S.zin[i]=0}}
      if(S.zth[i]<=0&&st!==Z_ATK&&st!==Z_EATW&&st!==Z_LEAP&&st!==Z_MOUNT){S.zth[i]=.6+rnd()*.5;let sight=st===Z_EAT?11:st===Z_CHASE?(S.fogoLos&&(ZRT[i]>0||ZAS[i])?90:34):(S.fogoLos&&(ZAS[i]||S.zvolta)?80:24);if(ZAS[i]===2&&!S.zin[i]){const ex=S.zx[i]-ZAX[i],ez=S.zz[i]-ZAZ[i];if(ex*ex+ez*ez>196)sight=Math.min(sight,7)}let best=-1,bd=sight*sight;const cw7=S.zvolta&&!S.zin[i]&&crowd(i)>=5?400:2.2;
        if(!far||st===Z_CHASE)for(let j=0;j<S.nS;j++){const sj=S.ss[j];if(sj>=S_DYING||sj===S_PIN)continue;if(sj===S_DOWN&&S.snea[j]>=4)continue;const dx=S.sx[j]-S.zx[i],dz=S.sz[j]-S.zz[i],d2=(dx*dx+dz*dz)*(sj===S_DOWN?.8:1+S.snat[j]*.9)*(S.sin[j]!==S.zin[i]?cw7:1)*((S.sup[j]>=.5)!==(ZUP[i]>=.5)?1.6:1);if(d2<bd){bd=d2;best=j}}
        if(!S.zin[i]&&(!far||st===Z_CHASE))for(let p=0;p<S.nP;p++){const ps=S.ps[p];if(ps>=P_DYING)continue;const dx=S.px[p]-S.zx[i],dz=S.pz[p]-S.zz[i],d2=(dx*dx+dz*dz)*(ps===P_DOWN?.8:1+S.pnat[p]*.9);if(d2<bd){bd=d2;best=-100-p}}
        if(!S.zin[i]&&(!far||st===Z_CHASE))for(let w=0;w<S.W.length;w++){const W=S.W[w];if(!W.alive)continue;const dx=W.x-S.zx[i],dz=W.z-S.zz[i],d2=(dx*dx+dz*dz)*1.25;if(d2<bd){bd=d2;best=-10-w}}
        if(best>=0||best<=-10){S.ztg[i]=best;S.zs[i]=Z_CHASE;S.zc[i]=-1}
        else if(st===Z_CHASE){S.ztg[i]=-1;if(ZAS[i]===2){S.zs[i]=Z_WALK;S.zit[i]=30}else S.zs[i]=Z_IDLE}
        else if(st===Z_IDLE&&ZAS[i]===2&&!S.zin[i]){S.zs[i]=Z_WALK;S.zit[i]=30}
        else if(st===Z_IDLE&&S.zit[i]<=0&&rnd()<.5){let bc=-1,bd2=16*16;for(let c=Math.max(0,S.nC-220);c<S.nC;c++){if(S.ckind[c]<1||S.cmeat[c]<=0)continue;if((S.cup[c]>=.5)!==(S.zup[i]>=.5)||(S.cup[c]>=.5&&S.cin[c]!==S.zin[i]))continue;const dx=S.cx[c]-S.zx[i],dz=S.cz[c]-S.zz[i],d2=(dx*dx+dz*dz)*(S.ckind[c]===9?.55:1);if(d2<bd2){bd2=d2;bc=c}}
          if(bc>=0){S.zc[i]=bc;if(S.ckind[bc]===9){const f=S.cf[bc],sd=rnd()<.5?-1:1,al=(rnd()-.5)*2.2,lat=sd*(1.05+rnd()*.35);S.zix[i]=S.cx[bc]+Math.sin(f)*al+Math.cos(f)*lat;S.ziz[i]=S.cz[bc]+Math.cos(f)*al-Math.sin(f)*lat}else{S.zix[i]=S.cx[bc]+(rnd()-.5)*1.4;S.ziz[i]=S.cz[bc]+(rnd()-.5)*1.4}S.zit[i]=30;S.zs[i]=Z_WALK}
          else if(rnd()<.25){S.zix[i]=S.zx[i]+(rnd()-.5)*14;S.ziz[i]=S.zz[i]+(rnd()-.5)*14;S.zit[i]=8;S.zs[i]=Z_WALK}}}
      const s2=S.zs[i];
      // o bote do viral: meio segundo no ar, de onde estava até o homem; se o pega de pé, derruba-o de costas e monta nele
      if(s2===Z_LEAP){const j=S.ztg[i],t0=S.zt[i];S.zt[i]+=dt;const T=.5,u=Math.min(1,S.zt[i]/T),v=Math.max(0,Math.min(1,(u-.12)/.8));S.zly[i]=u<.12?0:Math.sin(Math.PI*v)*.95;
        if(j>=0){const ex=S.sx[j]-S.zix[i],ez=S.sz[j]-S.ziz[i],e=Math.sqrt(ex*ex+ez*ez)||1,reach=Math.min(e-.45,6.2),k=v*v*(3-2*v);S.zx[i]=S.zix[i]+ex/e*reach*k;S.zz[i]=S.ziz[i]+ez/e*reach*k;S.zf[i]=Math.atan2(ex,ez)}
        if(u>=1){S.zly[i]=0;const ok=j>=0&&up(j)&&S.ss[j]!==S_PIN&&!S.sin[j]&&!S.sdrv[j]&&Math.hypot(S.sx[j]-S.zx[i],S.sz[j]-S.zz[i])<1.35;
          if(ok){const C=CLS[S.kind[j]],fz=Math.atan2(S.zx[i]-S.sx[j],S.zz[i]-S.sz[j]),fa=Math.abs(wrap(fz-S.sf[j])),ready=(S.ss[j]===S_GUARD||S.ss[j]===S_MELEE)&&fa<1.1;
            if(ready&&rnd()<C.blk*.8){S.zs[i]=Z_HIT;S.zt[i]=0;S.events.push([8,S.sx[j],S.sz[j],0]);continue}
            if(S.sgz[j]>=0&&S.sgz[j]!==i){const g=S.sgz[j];if(S.zs[g]===Z_ATK){unAtk(g);S.zs[g]=Z_CHASE}}dropCarry(j);if(S.shs[j]>=0)leaveParty(j);S.satk[j]=-1;S.sown[j]=0;
            soltaBand(j);S.ss[j]=S_PIN;S.st[j]=0;S.sgz[j]=i;S.sf[j]=fz;S.smv[j]=0;if(j===S.man)S.man=-1;S.zs[i]=Z_MOUNT;S.zt[i]=0;S.events.push([19,S.sx[j],S.sz[j],j])}
          else{S.zs[i]=Z_HIT;S.zt[i]=0}}continue}
      // montado: crava as garras; fica preso no peito do homem até ele morrer (e então vai comer) ou ser morto
      if(s2===Z_MOUNT){const j=S.ztg[i];S.zt[i]+=dt;if(j<0||S.ss[j]!==S_PIN){if(j>=0&&S.ss[j]>=S_DYING){S.zs[i]=Z_IDLE;S.zth[i]=.2;S.zit[i]=0}else S.zs[i]=Z_CHASE;continue}
        const F=fwd(S.sf[j]);S.zx[i]=S.sx[j]-F[0]*.45;S.zz[i]=S.sz[j]-F[1]*.45;S.zf[i]=S.sf[j]+PI;if(((S.zt[i]*1.4)|0)!==(((S.zt[i]-dt)*1.4)|0))S.events.push([5,S.sx[j],S.sz[j],1,j]);continue}
      if(s2===Z_EAT){S.zt[i]+=h;const c=S.zc[i];if(c<0||S.cmeat[c]<=0){S.zs[i]=Z_IDLE;S.zc[i]=-1}else S.cmeat[c]-=h*.25;continue}
      if(s2===Z_EATW){// devorando um ferido: fica até ele morrer (aí passa a comer o corpo) ou ser levado
        S.zt[i]+=dt;const j=S.ztg[i];if(j<0||S.ss[j]!==S_DOWN){S.zs[i]=Z_IDLE;S.zth[i]=.3+rnd();S.ztg[i]=-1;continue}const dx=S.sx[j]-S.zx[i],dz=S.sz[j]-S.zz[i];if(dx*dx+dz*dz>2.2){if(S.snea[j])S.snea[j]--;S.zs[i]=Z_CHASE}continue}
      // v66: batendo na porta fechada: a cada pancada a porta perde um ponto; com zero, cede (e fica arrombada)
      if(s2===Z_ATK&&S.ztg[i]===-1000){const q=S.zdr[i]-1,qv=q&31,hh=q>=0?S.H[q>>5]:null,d=hh?(qv<8?hh.d[qv]:hh.jw[qv-8]):null;if(!d||d.open){S.zs[i]=Z_CHASE;S.ztg[i]=-1;S.zth[i]=0;S.zdr[i]=0;continue}vaoMais(d);
        S.zf[i]+=wrap(Math.atan2(d.x-S.zx[i],d.z-S.zz[i])-S.zf[i])*Math.min(1,dt*6);const T=1.3,t0=S.zt[i];S.zt[i]+=dt;
        if(t0<T*.55&&S.zt[i]>=T*.55){d.hp--;S.events.push([34,d.x,d.z,q>>5]);if(d.hp<=0){d.open=1;d.que=1;hh.open=1;if(d.jan){d.tab=0;S.events.push([54,d.x,d.z,q>>5,qv-8])}else S.events.push([12,q>>5,qv,2]);noise(d.x,d.z,45)}}if(S.zt[i]>=T)S.zt[i]=0;continue}
      if(s2===Z_ATK&&S.ztg[i]<=-100){const p=-100-S.ztg[i];if(p>=S.nP||S.ps[p]>=P_DYING){S.zs[i]=Z_IDLE;S.ztg[i]=-1;S.zth[i]=.3;S.zit[i]=0;continue}const dx=S.px[p]-S.zx[i],dz=S.pz[p]-S.zz[i];if(dx*dx+dz*dz>2.0){S.zs[i]=Z_CHASE;continue}S.zf[i]=Math.atan2(dx,dz);
        const T=S.zq[i]?.75:1.5,t0=S.zt[i];S.zt[i]+=dt;if(t0<T*.55&&S.zt[i]>=T*.55)hurtP(p);if(S.zt[i]>=T){S.zt[i]=0;S.zq[i]=crowd(i)>=3?1:0}continue}
      if(s2===Z_ATK&&S.ztg[i]<=-10){const wi=-10-S.ztg[i],w=S.W[wi];if(!w||!w.alive){S.zs[i]=Z_IDLE;S.ztg[i]=-1;S.zth[i]=.3;S.zit[i]=0;continue}const dx=w.x-S.zx[i],dz=w.z-S.zz[i];if(dx*dx+dz*dz>3.6){S.zs[i]=Z_CHASE;continue}S.zf[i]=Math.atan2(dx,dz);
        const T=S.zq[i]?.75:1.5,t0=S.zt[i];S.zt[i]+=dt;if(t0<T*.55&&S.zt[i]>=T*.55&&rnd()<.6){w.hp--;S.events.push([16,w.x,w.z,wi]);if(w.hp<=0){w.alive=false;S.events.push([17,w.x,w.z,wi]);
          // v64: o cavalo caído vira banquete (um corpo sem figura, set 255 e tipo 9, com carne para muitos)
          const sd=wi%2?1:-1,cf=Math.cos(w.f),sf=Math.sin(w.f);w.corpo=S.addCorpse(w.x-cf*sd*.3,w.z+sf*sd*.3,w.f,255,9,70,12)}}if(S.zt[i]>=T){S.zt[i]=0;S.zq[i]=crowd(i)>=3?1:0}continue}
      if(s2===Z_ATK){const j=S.ztg[i];if(j<0||!up(j)){if(j>=0&&S.snat[j])S.snat[j]--;S.zs[i]=j>=0&&S.ss[j]===S_DOWN?Z_CHASE:Z_IDLE;S.zth[i]=.4+rnd()*.6;if(S.zs[i]===Z_IDLE)S.ztg[i]=-1;continue}
        const dx=S.sx[j]-S.zx[i],dz=S.sz[j]-S.zz[i];if(dx*dx+dz*dz>2.0||S.sin[j]!==S.zin[i]||(S.sup[j]>=.5)!==(ZUP[i]>=.5)){unAtk(i);S.zs[i]=Z_CHASE;continue}S.zf[i]=Math.atan2(dx,dz);
        // o golpe: devagar quando está sozinho, depressa quando são muitos em volta
        const T=S.zq[i]?.75:1.5,t0=S.zt[i];S.zt[i]+=dt;if(S.sgz[j]===i)continue;if(t0<T*.55&&S.zt[i]>=T*.55){const got=hurt(j,i);if(got&&up(j)&&S.sgz[j]<0&&rnd()<(S.ss[j]===S_MELEE?.12:.25)){S.ss[j]=S_GRAB;S.st[j]=0;S.sgz[j]=i;S.events.push([6,S.sx[j],S.sz[j],0])}}
        if(S.zt[i]>=T){S.zt[i]=0;S.zq[i]=crowd(i)>=3?1:0}continue}
      let tx,tz,sp=S.zsp[i]*S.zspK*(1-.18*S.chuva),tgt=false;
      if(s2===Z_CHASE&&S.ztg[i]<=-100){const p=-100-S.ztg[i];if(p>=S.nP||S.ps[p]>=P_DYING){S.zs[i]=Z_IDLE;S.zth[i]=0;S.ztg[i]=-1;continue}tx=S.px[p];tz=S.pz[p];const dx=tx-S.zx[i],dz=tz-S.zz[i],d2=dx*dx+dz*dz;
        if(d2<1.0){S.zf[i]=Math.atan2(dx,dz);if(S.pnat[p]<3){S.pnat[p]++;S.zs[i]=Z_ATK;S.zt[i]=rnd()*.3;S.zq[i]=crowd(i)>=3?1:0}else S.zth[i]=0;continue}
        const d=Math.sqrt(d2),off=((i*0.6180339)%1-.5)*2*Math.min(4.5,d*.4);sp*=1.25;tx+=-dz/d*off;tz+=dx/d*off;tgt=true}
      else if(s2===Z_CHASE&&S.ztg[i]<=-10){const w=S.W[-10-S.ztg[i]];if(!w||!w.alive){S.zs[i]=Z_IDLE;S.zth[i]=0;S.ztg[i]=-1;continue}tx=w.x;tz=w.z;const dx=tx-S.zx[i],dz=tz-S.zz[i],d2=dx*dx+dz*dz;
        if(d2<2.8){S.zf[i]=Math.atan2(dx,dz);S.zs[i]=Z_ATK;S.zt[i]=rnd()*.3;S.zq[i]=crowd(i)>=3?1:0;continue}const d=Math.sqrt(d2),off=((i*0.6180339)%1-.5)*2*Math.min(3,d*.4);sp*=1.25;tx+=-dz/d*off;tz+=dx/d*off;tgt=true}
      else if(s2===Z_CHASE){const j=S.ztg[i];if(j<0||S.ss[j]>=S_DYING){S.zs[i]=Z_IDLE;S.zth[i]=0;S.ztg[i]=-1;continue}tx=S.sx[j];tz=S.sz[j];const dx=tx-S.zx[i],dz=tz-S.zz[i],d2=dx*dx+dz*dz;
        if(S.zv[i]&&d2>2.4*2.4&&d2<(3.3+((i*.6180339)%1)*2.3)**2&&up(j)&&S.ss[j]!==S_RISE&&!S.sin[j]&&!S.zin[i]&&!S.sdrv[j]&&!muroEntre(S.zx[i],S.zz[i],S.sx[j],S.sz[j])){S.zs[i]=Z_LEAP;S.zt[i]=0;S.zix[i]=S.zx[i];S.ziz[i]=S.zz[i];S.zf[i]=Math.atan2(dx,dz);S.events.push([23,S.zx[i],S.zz[i],i]);continue}
        if(d2<1.0&&S.sin[j]===S.zin[i]&&(S.sup[j]>=.5)===(ZUP[i]>=.5)&&!(S.fogoLos&&!S.zin[i]&&muroPerto0(S.zx[i],S.zz[i],tx,tz))){S.zf[i]=Math.atan2(dx,dz);if(S.ss[j]===S_DOWN){if(S.snea[j]<4&&(S.sby[j]<0||S.ss[S.sby[j]]!==S_DRAG||S.sth[S.sby[j]]<50)){S.snea[j]++;S.zs[i]=Z_EATW;S.zt[i]=0;const r=S.sby[j];if(r>=0&&S.ss[r]===S_HEAL){S.ss[r]=S_GUARD;S.st[r]=0;S.srs[r]=-1;S.sby[j]=-1}}else S.zth[i]=0;continue}
          if(S.snat[j]<3){S.snat[j]++;S.zs[i]=Z_ATK;S.zt[i]=rnd()*.3;S.zq[i]=crowd(i)>=3?1:0}else S.zth[i]=0;continue}
        // em leque: cada um aponta um pouco para o lado (a sua vez), cada vez menos conforme chega perto
        const d=Math.sqrt(d2),off=((i*0.6180339)%1-.5)*2*Math.min(4.5,d*.4);sp*=1.25;const a=S.zin[i],b=S.sin[j];
        if(a!==b){if(!(S.fogoLos&&ZRT[i]>0&&!a))S.zdt[i]=0;if(a>0){if(goOut(S.H[a-1],S.zx[i],S.zz[i],S.zin,i,DT)){tx=DT[0];tz=DT[1]}}else if(!goIn(S.H[b-1],S.zx[i],S.zz[i],tx,tz,S.zin,i,DT)){
            // v66: a casa está fechada com gente dentro: vai à porta mais perto e bate nela até ceder
            const hb=S.H[b-1];let bd=-1,be=1e9;for(let k=0;k<hb.d.length;k++){const dd=hb.d[k],e2=(dd.x-S.zx[i])*(dd.x-S.zx[i])+(dd.z-S.zz[i])*(dd.z-S.zz[i])+(vaoN(dd)>=3?400:0);if(e2<be){be=e2;bd=k}}
            for(let k=0;k<hb.jw.length;k++){const dd=hb.jw[k];if(dd.open)continue;const e2=(dd.x-S.zx[i])*(dd.x-S.zx[i])+(dd.z-S.zz[i])*(dd.z-S.zz[i])+(vaoN(dd)>=2?400:0);if(e2<be){be=e2;bd=8+k}}
            if(bd<0){S.zs[i]=Z_IDLE;S.zth[i]=1;continue}const dd=bd<8?hb.d[bd]:hb.jw[bd-8],fx=dd.x+dd.nx*.8,fz=dd.z+dd.nz*.8,ex=fx-S.zx[i],ez=fz-S.zz[i];
            if(ex*ex+ez*ez<1.6&&vaoN(dd)<(dd.jan?2:3)){vaoMais(dd);S.zs[i]=Z_ATK;S.ztg[i]=-1000;S.zdr[i]=(b-1)*32+bd+1;S.zt[i]=rnd()*.5;S.zf[i]=Math.atan2(dd.x-S.zx[i],dd.z-S.zz[i]);continue}tx=fx;tz=fz}else{tx=DT[0];tz=DT[1]}}
        else if(a>0){S.zdt[i]=0}else{tx+=-dz/d*off;tz+=dx/d*off;tgt=true}}
      else if(s2===Z_WALK){tx=S.zix[i];tz=S.ziz[i];if(S.zin[i]){if(goOut(S.H[S.zin[i]-1],S.zx[i],S.zz[i],S.zin,i,DT)){tx=DT[0];tz=DT[1]}}S.zit[i]-=dt;const dx=tx-S.zx[i],dz=tz-S.zz[i];if((dx*dx+dz*dz<.5||S.zit[i]<=0)&&ZAS[i]!==2){const c=S.zc[i];S.zit[i]=0;if(c>=0&&S.cmeat[c]>0&&dx*dx+dz*dz<4){S.zs[i]=Z_EAT;S.zt[i]=0;S.zf[i]=Math.atan2(S.cx[c]-S.zx[i],S.cz[c]-S.zz[i])}else{S.zs[i]=Z_IDLE;S.zc[i]=-1}continue}sp*=S.zsur[i]?.95:.7}
      else continue;
      if(ZUP[i]>0&&!S.zin[i])ZUP[i]=0;
      sobeF=0;if(S.zin[i]){const hz=S.H[S.zin[i]-1],E=hz?hz.esc:null,j=s2===Z_CHASE?S.ztg[i]:-1,sobe=!!E&&j>=0&&S.sin[j]===S.zin[i]&&S.sup[j]>=.5;
        if(!E)ZUP[i]=0;
        // ainda no vão por onde entrou (a marca vem 1,5 m antes dele): primeiro acaba de entrar, a direito
        else if(ZUP[i]<=0&&!inside(hz,S.zx[i],S.zz[i])){if(sobe||(j>=0&&S.sin[j]===S.zin[i])){const dv=doorOf(hz,S.zx[i],S.zz[i],true);if(dv){const ex=S.zx[i]-dv.x,ez=S.zz[i]-dv.z,sd=ex*dv.nx+ez*dv.nz,lat=Math.abs(-ex*dv.nz+ez*dv.nx);tgt=false;S.zdt[i]=0;
              if(lat<.2||sd<-.3){tx=dv.x-dv.nx*1.0;tz=dv.z-dv.nz*1.0}else{const k=Math.max(.75,sd);tx=dv.x+dv.nx*k;tz=dv.z+dv.nz*k}}}}
        else if(sobe){if(ZUP[i]<1){tgt=false;if(ZUP[i]<=0){sobeF=1;tx=E[0];tz=E[1];const ex=tx-S.zx[i],ez=tz-S.zz[i];if(ex*ex+ez*ez<.25)ZUP[i]=.002}
            if(ZUP[i]>0){S.zdt[i]=0;tx=E[2];tz=E[3];const Le=Math.hypot(E[2]-E[0],E[3]-E[1])||1,r=Math.hypot(E[2]-S.zx[i],E[3]-S.zz[i]);ZUP[i]=r<.3?1:Math.max(.002,Math.min(.999,1-r/Le));sp*=.75}}}
        else if(ZUP[i]>0){S.zdt[i]=0;tgt=false;if(ZUP[i]>=1){tx=E[2];tz=E[3];const ex=tx-S.zx[i],ez=tz-S.zz[i];if(ex*ex+ez*ez<.25)ZUP[i]=.998}
          if(ZUP[i]<1){tx=E[0];tz=E[1];const Le=Math.hypot(E[2]-E[0],E[3]-E[1])||1,r=Math.hypot(E[0]-S.zx[i],E[1]-S.zz[i]);ZUP[i]=r<.3?0:Math.max(.001,Math.min(.998,r/Le));sp*=.75}}}
      // trincheiras: atravessa devagar
      for(let q=0;q<S.slow.length;q++){const b=S.slow[q],ex=S.zx[i]-b.x,ez=S.zz[i]-b.z;if(Math.abs(ex)>2.5||Math.abs(ez)>2.5)continue;if(Math.abs(ex*b.c-ez*b.s)<b.hx&&Math.abs(ex*b.s+ez*b.c)<b.hz){sp*=b.k||.22;break}}
      S.zpr[i]=0;if(S.zvolta&&!ZAS[i]&&!S.zin[i]&&ZRT[i]<20)ZRT[i]=20;
      if(S.navOn&&!S.zin[i]&&((s2===Z_CHASE&&(S.ztg[i]>=0||S.fogoLos))||(s2===Z_WALK&&S.zsur[i]))){S.znt[i]-=dt;if(S.znt[i]<=0){S.znt[i]=.3+rnd()*.15;const zx=S.zx[i],zz=S.zz[i],e2=(tx-zx)*(tx-zx)+(tz-zz)*(tz-zz);
          const volta=S.fogoLos&&ZRT[i]>0,vl=(e2>16||volta)&&!navLos(zx,zz,tx,tz,0);if(volta&&!vl&&e2<400)ZRT[i]=0;
          if(vl){const q=navLado(zx,zz,zF),f0=q>=0?zF[q]:65535;
            // há caminho, e não é um despropósito diante da distância em linha reta: vai por ele (senão fica a forçar o muro). v104: em
            // Hougoumont, quem desistiu do muro (volta) vai por ele por longo que seja
            if(f0<65535&&f0>0&&(volta||f0*NC<=Math.sqrt(e2)*2+50)){const c=volta?zDesceV(q,zx,zz):zDesce(q);if(c>=0){S.zdx[i]=ncx(c);S.zdz[i]=ncz(c);S.zdt[i]=.6}}
            // pelo caminho, quem aparece à vista e perto passa a ser a presa
            if(s2===Z_CHASE){const j2=nearestUp(zx,zz,7);if(j2>=0&&j2!==S.ztg[i]&&!S.sin[j2]&&navLos(zx,zz,S.sx[j2],S.sz[j2],0))S.ztg[i]=j2}}}}
      if(S.zdt[i]>0){S.zdt[i]-=dt;const ex=S.zdx[i]-S.zx[i],ez=S.zdz[i]-S.zz[i];if(ex*ex+ez*ez<.15)S.zdt[i]=0;else{tx=S.zdx[i];tz=S.zdz[i]}}
      // v105: o escalador de ponto, a até 14 m do ponto de dentro, força o muro rumo a ele (salvo um homem a até 6 m do mesmo lado)
      let apt=0;if(ZAS[i]===2&&!S.zin[i]&&ZRT[i]<=0){const ex=S.zx[i]-ZAX[i],ez=S.zz[i]-ZAZ[i],e2=ex*ex+ez*ez;if(e2<6.25)ZAS[i]=1;else{let ok=e2<196;
          if(ok&&s2===Z_CHASE&&S.ztg[i]>=0){const j=S.ztg[i],jx=S.sx[j]-S.zx[i],jz=S.sz[j]-S.zz[i];if(jx*jx+jz*jz<36&&S.sin[j]===S.zin[i]&&!muroEntre(S.zx[i],S.zz[i],S.sx[j],S.sz[j]))ok=false}
          if(ok){tx=ZAX[i];tz=ZAZ[i];tgt=false;apt=1;S.zdt[i]=0;if(S.zit[i]<20)S.zit[i]=20}}}
      // andar: para o alvo, afastando-se dos vizinhos (mais forte de lado, para não fazerem fila)
      let dx=tx-S.zx[i],dz=tz-S.zz[i];const d=Math.sqrt(dx*dx+dz*dz)||1;dx/=d;dz/=d;let px=0,pz=0,n=0;const gx=((S.zx[i]-G0)/CELL)|0,gz=((S.zz[i]-G0)/CELL)|0;
      for(let a=gz-1;a<=gz+1&&n<10;a++){if(a<0||a>=GN)continue;for(let b=gx-1;b<=gx+1&&n<10;b++){if(b<0||b>=GN)continue;for(let j=head[a*GN+b];j>=0&&n<10;j=next[j]){if(j===i)continue;const ex=S.zx[i]-S.zx[j],ez=S.zz[i]-S.zz[j],e2=ex*ex+ez*ez;if(e2<.72&&e2>1e-5){const e=Math.sqrt(e2);px+=ex/e*(.85-e);pz+=ez/e*(.85-e);n++}}}}
      if(tgt){const lat=px*-dz+pz*dx;px+=-dz*lat*.8;pz+=dx*lat*.8}
      const ox=S.zx[i],oz=S.zz[i];let vx=(dx*sp+px*3)*dt,vz=(dz*sp+pz*3)*dt;{const vm=vx*vx+vz*vz;if(vm>.2025){const kk=.45/Math.sqrt(vm);vx*=kk;vz*=kk}}S.zx[i]+=vx;S.zz[i]+=vz;S.zf[i]+=wrap(Math.atan2(dx,dz)-S.zf[i])*Math.min(1,dt*5);S.zph[i]+=sp*dt*3.2;
      const zh2=S.zin[i]?S.H[S.zin[i]-1]:null,hb=zh2&&ZUP[i]>0?-1:pushOut(S.zx,S.zz,i,.3,zh2?zh2.ob:-2);ZMB[i]=zh2?-1:hb;if(!zh2&&hb<0&&S.mov.length&&MOVH>=0&&((s2===Z_CHASE&&(S.ztg[i]>=0||(S.ztg[i]<=-10&&S.ztg[i]>-100)))||s2===Z_WALK)&&(S.zx[i]-ox)*dx+(S.zz[i]-oz)*dz<sp*dt*.45){desvCarro(MOVH,S.zx[i],S.zz[i],tx,tz,DT);S.zdx[i]=DT[0];S.zdz[i]=DT[1];S.zdt[i]=2.5;S.znt[i]=2.5}
      if(S.fogoLos&&!zh2){if(ZRT[i]>0)ZRT[i]-=dt;if(hb>=0&&(s2===Z_CHASE||s2===Z_WALK)&&ZRT[i]<=0){const Bh=obst[hb],nh=ZPN[i],hh=(Bh&&Bh.h)||1.9,need=pNeed(hh);
          ZPT[i]+=dt*(nh>=need?0:ZAS[i]===2?.3:nh>=3?(ZAS[i]?.05:.15):nh>=2?(ZAS[i]?.2:.5):(ZAS[i]?.35:1));if(ZAS[i]===2){if(ZPT[i]>7){ZAS[i]=1;ZPT[i]=0}}else if(ZPT[i]>8+((i*.618)%1)*4){ZPT[i]=0;ZRT[i]=70+rnd()*20;S.znt[i]=0;S.zdt[i]=0}}else if(ZPT[i]>0)ZPT[i]=Math.max(0,ZPT[i]-dt*.5)}if(zh2)pushWalls(zh2,S.zx,S.zz,i,.2);if(hb>=0&&!zh2){const B=obst[hb];if(B&&B.r===undefined){const fz=B.hz<=B.hx,a0=fz?(ox-B.x)*B.s+(oz-B.z)*B.c:(ox-B.x)*B.c-(oz-B.z)*B.s,a1=fz?(S.zx[i]-B.x)*B.s+(S.zz[i]-B.z)*B.c:(S.zx[i]-B.x)*B.c-(S.zz[i]-B.z)*B.s;if(a0*a1<0&&Math.abs(a0)>.05){S.zx[i]=ox;S.zz[i]=oz}}}if(hb>=0&&!zh2){const Bq=obst[hb];if(Bq.r===undefined){const mq=Math.min(Bq.hx,Bq.hz),ob2=Bq.gate||(Bq.hx===1.55&&(Bq.hz===.5||Bq.hz===.45));if((ob2||((s2===Z_CHASE||apt)&&mq>=.28&&mq<.8&&Math.max(Bq.hx,Bq.hz)>=2))&&(S.zx[i]-ox)*dx+(S.zz[i]-oz)*dz<sp*dt*.5)S.zpr[i]=ob2?2:1}}
      if(hb>=0&&S.zdt[i]<=0&&(!zh2||sobeF)&&!(S.fogoLos&&ZRT[i]>0&&!zh2)){const Bp=obst[hb],mp=Bp.r===undefined?Math.min(Bp.hx,Bp.hz):9,pr=!zh2&&(apt||s2===Z_CHASE&&!(S.fogoLos&&ZRT[i]>0)&&mp>=.28&&mp<.8&&Math.max(Bp.hx,Bp.hz)>=2&&!(Bp.hx===1.55&&(Bp.hz===.5||Bp.hz===.45))&&(tx-S.zx[i])*(tx-S.zx[i])+(tz-S.zz[i])*(tz-S.zz[i])<(S.fogoLos?(ZAS[i]?8100:484):196));const qx=S.zx[i]-ox,qz=S.zz[i]-oz;if(!pr&&qx*dx+qz*dz<sp*dt*.45){detour(hb,S.zx[i],S.zz[i],tx,tz,.3,DT);S.zdx[i]=DT[0];S.zdz[i]=DT[1];S.zdt[i]=zh2?1.5:6}}}
    S.zAlive=za;
    if(S.goal&&S.cap>=0&&up(S.cap)&&S.wagOk&&S.cap2Hook!==2){const dx=S.sx[S.cap]-S.goal[0],dz=S.sz[S.cap]-S.goal[1];if(dx*dx+dz*dz<S.goal[2]*S.goal[2]){if(S.cap2Hook===1){S.cap2Hook=2;S.events.push([46,S.goal[0],S.goal[1]])}else{S.won=true;S.over=true}}}   // v79: com o capítulo II, chegar ao portão norte começa a defesa
    if(!al||(S.cap>=0&&S.ss[S.cap]>=S_DYING)){S.over=true}};
  function unAtk(i){const j=S.ztg[i];if(S.zs[i]===Z_ATK&&j>=0){if(S.snat[j])S.snat[j]--;if(S.sgz[j]===i){S.sgz[j]=-1;if(S.ss[j]===S_GRAB){S.ss[j]=S_GUARD;S.st[j]=0}}}}
  return S}
// monta a companhia em (x, z), de frente para f: nSec seções (um sargento e nove fuzileiros cada) e o estado-maior
// (capitão, porta-bandeira, tamborista, cirurgião e dois pioneiros)
CampSim.company=function(S,x,z,f,nSec){for(let s=0;s<nSec;s++){for(let m=0;m<9;m++)S.addSoldier(x,z,s,0);S.addSoldier(x,z,s,2)}
  [1,6,7,4,5,3,3].forEach(function(k){S.addSoldier(x,z,-1,k)});S.gx=S.ax=x;S.gz=S.az=z;S.gf=f;S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}};
// espalha um bando de n infectados em volta de (x, z); banquete: corpos de antes no chão e infectados comendo
CampSim.horde=function(S,x,z,n,r,types,fast,viral){n=Math.round(n*S.zK);viral=viral?Math.min(1,viral*S.vK):0;for(let i=0;i<n;i++){const a=S.rnd()*TAU,d=Math.sqrt(S.rnd())*r;S.addZombie(x+Math.cos(a)*d,z+Math.sin(a)*d,Math.floor(S.rnd()*types),Z_IDLE,fast,viral&&S.rnd()<viral)}};
// os infectados fechados em cada casa (dormem até a porta abrir)
CampSim.indoors=function(S,casas,types,so){casas.forEach(function(c,k){if(so&&so.indexOf(k)<0)return;const h=S.H[k];for(let q=0;q<Math.round((c.zumbis||0)*S.zK);q++){const lx=(S.rnd()-.5)*(c.L-1.6),lz=(S.rnd()-.5)*(c.D-1.6),i=S.addZombie(h.x+h.c*lx+h.s*lz,h.z-h.s*lx+h.c*lz,Math.floor(S.rnd()*types),0);if(i>=0)S.zin[i]=k+1}})};
CampSim.feast=function(S,x,z,nc,nz,types,sets){nz=Math.max(nc,Math.round(nz*S.zK));for(let c=0;c<nc;c++){const a=S.rnd()*TAU,d=S.rnd()*3.5,ci=S.addCorpse(x+Math.cos(a)*d,z+Math.sin(a)*d,S.rnd()*TAU,sets[Math.floor(S.rnd()*sets.length)],2,400);
    for(let k=0;k<nz/nc;k++){const b=S.rnd()*TAU,i=S.addZombie(S.cx[ci]+Math.cos(b)*.75,S.cz[ci]+Math.sin(b)*.75,Math.floor(S.rnd()*types),Z_EAT);if(i>=0){S.zc[i]=ci;S.zf[i]=Math.atan2(-Math.cos(b),-Math.sin(b))}}}};
CampSim.HEAL_T=HEAL_T;CampSim.ZDT=[3.2,4.3,3.3,4.3,3.1,4.4,5.8,4.4,4.4,4.2,3.3,4.2,4.2,4.2,4.2,3.8];CampSim.FIN=null;CampSim.BUILD_T=BUILD_T;CampSim.ST={S_FORM,S_AIM,S_FIRE,S_LOAD,S_MELEE,S_GRAB,S_GUARD,S_DRAG,S_HEAL,S_RISE,S_BUILD,S_OPEN,S_PIN,S_DOWN,S_DYING,S_DEAD,Z_IDLE,Z_WALK,Z_CHASE,Z_ATK,Z_HIT,Z_EAT,Z_EATW,Z_LEAP,Z_MOUNT,Z_FIN,Z_DYING,Z_DEAD,PIN_T,P_STAND,P_RUN,P_AIM,P_FIRE,P_LOAD,P_MELEE,P_HIDE,P_DOWN,P_DYING,P_DEAD,P_CIV,P_MIL,P_FRA,P_ALI,REP_T};CampSim.MAXP=MAXP;
// nomes de época (escoceses, na maioria; alguns ingleses e irlandeses, como no regimento) e as terras de onde vinham
const NOMES='Alexander,Andrew,Angus,Archibald,Arthur,Benjamin,Charles,Colin,Daniel,David,Donald,Dougal,Duncan,Edward,Ewan,Fergus,Francis,George,Gilbert,Hamish,Henry,Hugh,Ian,James,John,Joseph,Kenneth,Lachlan,Malcolm,Matthew,Michael,Murdoch,Neil,Patrick,Peter,Robert,Roderick,Samuel,Thomas,Walter,William,Adam,Allan,Bernard,Callum,Christopher,Cuthbert,Dugald,Edmund,Evan,Finlay,Gavin,Gregor,Hector,Isaac,Jacob,Jeremiah,Jonathan,Lewis,Magnus,Martin,Nathaniel,Ninian,Oliver,Philip,Ralph,Richard,Ronald,Simon,Stephen,Timothy,Torquil,Abraham,Alasdair,Ambrose,Aeneas,Bartholomew,Cornelius,Dennis,Ebenezer,Elias,Farquhar,Frederick,Godfrey,Harold,Humphrey,Josiah,Lawrence,Luke,Mark,Mungo,Nicholas,Owen,Quintin,Reuben,Rory,Sholto,Silas,Solomon,Tobias,Valentine,Zachary,Barnaby,Clement,Crispin,Eachann,Gideon,Hamilton,Ivor,Jasper,Keir,Leith,Maxwell,Niall,Osgar,Piers,Ranald,Seumas,Tavish,Wallace'.split(','),
  SOBRENOMES='MacDonald,Campbell,Stewart,Robertson,Fraser,Murray,Cameron,MacKenzie,MacLeod,Grant,Ross,Sinclair,Gordon,Graham,Douglas,Hamilton,Kerr,Scott,Wallace,Bruce,Armstrong,Elliot,Johnstone,Maxwell,Ferguson,Forbes,Munro,MacGregor,MacLean,MacKay,MacIntosh,MacPherson,MacFarlane,MacMillan,MacNeil,MacRae,Buchanan,Crawford,Cunningham,Drummond,Dunbar,Erskine,Fleming,Gillespie,Henderson,Innes,Irvine,Jardine,Keith,Lamont,Leslie,Lindsay,Livingstone,Lockhart,Menzies,Moffat,Montgomery,Morrison,Napier,Ogilvie,Paterson,Ramsay,Rattray,Rutherford,Shaw,Sutherland,Urquhart,Watson,Wemyss,Young,Anderson,Baird,Black,Boyd,Brown,Burns,Chisholm,Cochrane,Colquhoun,Dalrymple,Davidson,Dewar,Duff,Dundas,Findlay,Galbraith,Gibson,Gunn,Hay,Hunter,Kennedy,Laing,Lauder,MacAlister,MacArthur,MacAulay,MacCallum,MacDougall,MacEwan,MacInnes,MacKinnon,MacLachlan,MacNab,MacQueen,Matheson,Melville,Mitchell,Nicolson,Pringle,Reid,Rennie,Rose,Skene,Smith,Thomson,Turnbull,Walker,Wilson,Wood,Wright,Buckley'.split(','),
  TERRAS=['Edimburgo','Leith','Glasgow','Stirling','Perth','Dundee','Aberdeen','Inverness','Fife','Lothian','Lanark','Ayr','Dumfries','Berwick','Haddington','Linlithgow','Paisley','Falkirk','Argyll','Caithness','Galloway','Peebles','Selkirk','Kirkcaldy','Dublin','Cork','Belfast','Newcastle','Carlisle','Durham'];
// v64: o capitão é sempre o mesmo homem (é ele quem fala com o jogador): William Buckley, capitão do 3º Batalhão. Na história de
// verdade ele morreu em Quatre-Bras; aqui sobreviveu. Sem terra natal inventada (255 = não consta)
const CAP_N=NOMES.indexOf('William'),CAP_SN=SOBRENOMES.indexOf('Buckley'),CAP_T=255;
// v66: os de fora. Franceses da linha (muitos do 45º, que esteve em Waterloo) e prussianos do batalhão de Lützow (o corpo
// de voluntários veio de toda a Alemanha: Vestfália, Halberstadt, Turíngia, Silésia...)
const NOMES_FR='Jean,Pierre,Jacques,Louis,François,Nicolas,Antoine,Joseph,Claude,Michel,Étienne,Charles,Henri,Guillaume,Philippe,Baptiste,Mathieu,Martin,Simon,Denis,Laurent,Augustin,Benoît,Gabriel,Hippolyte,Honoré,Julien,Victor,Auguste,Désiré'.split(','),
  SOBRENOMES_FR='Martin,Bernard,Dubois,Thomas,Robert,Richard,Petit,Durand,Leroy,Moreau,Simon,Laurent,Lefebvre,Michel,Garcia,David,Bertrand,Roux,Vincent,Fournier,Morel,Girard,André,Mercier,Dupont,Lambert,Bonnet,François,Martinez,Legrand,Garnier,Faure,Rousseau,Blanc,Guérin,Muller,Henry,Roussel,Nicolas,Perrin,Morin,Mathieu,Clément,Gauthier,Dumont,Lopez,Fontaine,Chevalier,Robin,Masson,Marchand,Duval,Denis,Lemaire,Joly,Gaillard,Brun,Barbier,Arnaud,Renard'.split(','),
  TERRAS_FR='Paris,Lyon,Normandia,Bretanha,Picardia,Champanhe,Borgonha,Lorena,Alsácia,Auvérnia,Gasconha,Provença,Flandres francesa,Artois,Anjou,Poitou,Limusino,Franco-Condado,Delfinado,Languedoc'.split(','),
  NOMES_PR='Johann,Friedrich,Wilhelm,Karl,Heinrich,Christian,Gottfried,August,Ludwig,Georg,Ernst,Franz,Hermann,Christoph,Martin,Peter,Andreas,Jakob,Gottlieb,Joachim,Michael,Daniel,Matthias,Adam,Konrad,Otto,Theodor,Moritz,Ferdinand,Albrecht'.split(','),
  SOBRENOMES_PR='Müller,Schmidt,Schneider,Fischer,Weber,Meyer,Wagner,Becker,Schulz,Hoffmann,Koch,Richter,Klein,Wolf,Schröder,Neumann,Schwarz,Braun,Zimmermann,Krüger,Hartmann,Lange,Werner,Krause,Lehmann,Köhler,Walter,Maier,Mayer,König,Huber,Kaiser,Fuchs,Peters,Lang,Scholz,Möller,Weiß,Jung,Hahn,Vogel,Friedrich,Keller,Günther,Frank,Berger,Winkler,Roth,Beck,Lorenz,Baumann,Franke,Albrecht,Schuster,Simon,Ludwig,Böhm,Winter,Kraus,Brandt'.split(','),
  TERRAS_PR='Berlim,Brandemburgo,Pomerânia,Silésia,Vestfália,Halberstadt,Turíngia,Saxônia,Magdeburgo,Mecklemburgo,Hamburgo,Hanôver,Brunswick,Prússia Oriental,Breslau,Königsberg,Stettin,Potsdam,Kassel,Halle'.split(',');
CampSim.NOMES_FR=NOMES_FR;CampSim.SOBRENOMES_FR=SOBRENOMES_FR;CampSim.TERRAS_FR=TERRAS_FR;CampSim.NOMES_PR=NOMES_PR;CampSim.SOBRENOMES_PR=SOBRENOMES_PR;CampSim.TERRAS_PR=TERRAS_PR;
CampSim.NOMES=NOMES;CampSim.SOBRENOMES=SOBRENOMES;CampSim.TERRAS=TERRAS;CampSim.PATENTES=['Soldado','Cabo','Sargento','Alferes','Capitão','Tambor','Cirurgião-ajudante','Tenente','Corneteiro'];
CampSim.K={FUZ:K_FUZ,CAP:K_CAP,SGT:K_SGT,PIO:K_PIO,TAM:K_TAM,CIR:K_CIR,BAN:K_BAN,BN2:K_BN2};CampSim.CLS=CLS;CampSim.NAMES=['Fuzileiro','Capitão','Sargento','Pioneiro','Tamborista','Cirurgião','Porta-bandeira','Porta-bandeira'];
CampSim.MAXS=MAXS;CampSim.MAXZ=MAXZ;CampSim.MAXC=MAXC;
if(typeof module!=='undefined'&&module.exports)module.exports=CampSim;else root.CampSim=CampSim;
})(typeof window!=='undefined'?window:this);
