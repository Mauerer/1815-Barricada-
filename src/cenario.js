// ================= CENÁRIO: terreno, estrada, construções e árvores (Brabante, junho de 1815) =================
// Tudo de faces chapadas com cor por face, como as figuras. Cada peça é uma "sopa" de triângulos {P, C} (posição e cor por
// vértice, três vértices por face) que a página vira BufferGeometry; a água das poças vem à parte (W, WC), com material
// brilhante. Sem three.js aqui: roda no navegador (window.Cenario) e no Node (para as imagens de teste).
// Medidas em metros, y para cima; cada construção é feita na origem com a frente para +z e depois posta no lugar.
(function(root){
'use strict';
const HEX=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],K=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.sqrt(dot(a,a)),nrm=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
const sm=(a,b,t)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)};
function rng(seed){let s=(seed*2654435761>>>0)||1;return function(){s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
// ruído de valor (suave), para o relevo e as manchas
function hash2(i,j){let h=(i*374761393+j*668265263)>>>0;h=((h^(h>>>13))*1274126177)>>>0;return ((h^(h>>>16))>>>0)/4294967296}
function noise(x,z){const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
  const a=hash2(i,j),b=hash2(i+1,j),c=hash2(i,j+1),d=hash2(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,z){return noise(x,z)*.55+noise(x*2.1+7.3,z*2.1-3.1)*.3+noise(x*4.3-11,z*4.3+5)*.15}

// ---------- o acumulador de faces, com uma pilha de posicionamento (giro em y + translação + escala uniforme)
function Geo(){const P=[],C=[],W=[],WC=[],F=[],FU=[],FC=[];let T={o:[0,0,0],m:[1,0,0,0,1,0,0,0,1],k:1};const st=[];
  const rot=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2],m[3]*p[0]+m[4]*p[1]+m[5]*p[2],m[6]*p[0]+m[7]*p[1]+m[8]*p[2]];
  const mm=(a,b)=>{const r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return r};
  const xf=p=>{const q=rot(T.m,p);return [T.o[0]+q[0]*T.k,T.o[1]+q[1]*T.k,T.o[2]+q[2]*T.k]};
  const g={P,C,W,WC,F,FU,FC,
    // um vetor do mundo visto do quadro atual (o giro ao contrário)
    inv(v){const m=T.m;return [m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]]},
    // cartão de folhas: p = o pé (onde o galho nasce), U = meia largura, V = a altura (para onde cresce), q = o quadro do atlas (4x2)
    cartao(p,U,V,q,col,vira){const a=xf([p[0]-U[0],p[1]-U[1],p[2]-U[2]]),b=xf([p[0]+U[0],p[1]+U[1],p[2]+U[2]]),c=xf([p[0]+U[0]+V[0],p[1]+U[1]+V[1],p[2]+U[2]+V[2]]),d=xf([p[0]-U[0]+V[0],p[1]-U[1]+V[1],p[2]-U[2]+V[2]]),
        tx=q%4,ty=q>>2;let u0=(tx*64+.5)/256,u1=(tx*64+63.5)/256;const v0=1-(ty*64+63.5)/128,v1=1-(ty*64+.5)/128;if(vira){const t=u0;u0=u1;u1=t}
      F.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2]);FU.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1);for(let i=0;i<6;i++)FC.push(col[0],col[1],col[2])},
    // posiciona: (x, y, z) no quadro atual, giro ry (em y) e, se vierem, rx (em x) e rz (em z), escala k
    at(x,y,z,ry,fn,k,rx,rz){st.push(T);const c=Math.cos(ry||0),s=Math.sin(ry||0);let R=[c,0,s,0,1,0,-s,0,c];
      if(rx){const a=Math.cos(rx),b=Math.sin(rx);R=mm(R,[1,0,0,0,a,-b,0,b,a])}if(rz){const a=Math.cos(rz),b=Math.sin(rz);R=mm(R,[a,-b,0,b,a,0,0,0,1])}
      T={o:xf([x,y,z]),m:mm(T.m,R),k:T.k*(k||1)};fn();T=st.pop()},
    // face: ref = um ponto de dentro (a normal sai para longe dele); sem ref, a normal aponta para cima
    tri(a,b,c,col,ref,water){a=xf(a);b=xf(b);c=xf(c);const n=crs(sub(b,a),sub(c,a));let flip;
      if(ref){const r=xf(ref);flip=dot(n,sub(add(add(a,b),c).map(v=>v/3),r))<0}else flip=n[1]<0;
      const L=water?W:P,LC=water?WC:C;if(flip)L.push(a[0],a[1],a[2],c[0],c[1],c[2],b[0],b[1],b[2]);else L.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
      for(let i=0;i<3;i++)LC.push(col[0],col[1],col[2])},
    quad(a,b,c,d,col,ref,water){g.tri(a,b,c,col,ref,water);g.tri(a,c,d,col,ref,water)},
    out(){return {P:new Float32Array(P),C:new Float32Array(C),W:new Float32Array(W),WC:new Float32Array(WC),F:new Float32Array(F),FU:new Float32Array(FU),FC:new Float32Array(FC),n:P.length/9+F.length/9}}};
  return g}

// ---------- primitivas
// caixa: centro, meias medidas, cor (ou {top, side, bot}), giro em y
function box(g,c,h,col,ry,jit){const cs=Math.cos(ry||0),sn=Math.sin(ry||0),R=p=>[c[0]+p[0]*cs+p[2]*sn,c[1]+p[1],c[2]-p[0]*sn+p[2]*cs];
  const cc=typeof col[0]==='number'?{top:col,side:col,bot:K(col,.6)}:col,V=[];
  for(let i=0;i<8;i++){const p=[(i&1?1:-1)*h[0],(i&2?1:-1)*h[1],(i&4?1:-1)*h[2]];if(jit){const r=rng(i+jit*13);p[0]+=(r()-.5)*jit*.0;p[1]+=(i&2)?(r()-.5)*jit:0}V.push(R(p))}
  const F=[[0,1,3,2,'bot'],[4,6,7,5,'top'],[0,4,5,1,'side'],[2,3,7,6,'side'],[0,2,6,4,'side'],[1,5,7,3,'side']];
  for(const f of F)g.quad(V[f[0]],V[f[1]],V[f[2]],V[f[3]],f[4]==='side'?(cc.sides?cc.sides[F.indexOf(f)-2]:cc.side):cc[f[4]],c)}
// tronco de cone com n lados entre p0 e p1 (raios r0, r1); tampas opcionais
function prism(g,p0,p1,r0,r1,n,col,caps,colFn){const ax=nrm(sub(p1,p0)),t0=Math.abs(ax[1])<.9?[0,1,0]:[1,0,0],u=nrm(crs(ax,t0)),v=crs(ax,u),A=[],B=[],mid=mul(add(p0,p1),.5);
  for(let i=0;i<n;i++){const a=2*Math.PI*i/n,d=add(mul(u,Math.cos(a)),mul(v,Math.sin(a)));A.push(add(p0,mul(d,r0)));B.push(add(p1,mul(d,r1)))}
  for(let i=0;i<n;i++){const j=(i+1)%n;g.quad(A[i],A[j],B[j],B[i],colFn?colFn(i):col,mid)}
  if(caps!==false){for(let i=1;i<n-1;i++){g.tri(A[0],A[i],A[i+1],K(col,.8),mid);g.tri(B[0],B[i],B[i+1],K(col,1.05),mid)}}}
// bolota: icosaedro torto (folhagem, pedras, montes); a cor clareia em cima e escurece embaixo
const ICO=(function(){const t=(1+Math.sqrt(5))/2,V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(nrm),
  F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];return {V,F}})();
function blob(g,c,r,col,seed,jit,var_){const R=rng(seed||1),V=ICO.V.map(p=>{const k=1+(R()-.5)*(jit===undefined?.35:jit);return [c[0]+p[0]*r[0]*k,c[1]+p[1]*r[1]*k,c[2]+p[2]*r[2]*k]});
  for(const f of ICO.F){const a=V[f[0]],b=V[f[1]],d=V[f[2]],n=nrm(crs(sub(b,a),sub(d,a))),up=Math.abs(n[1]),ny=(a[1]+b[1]+d[1])/3>c[1]?1:-1,
      k=(ny>0?.92+.2*up:.72+.1*(1-up))*(1+(R()-.5)*(var_===undefined?.14:var_));g.tri(a,b,d,K(col,k),c)}}

// ---------- TERRENO ---------------------------------------------------------------------------------------------------
// o mapa de chão: estrada (calçada de pedra no meio, terra batida dos lados, com sulcos de roda), lama perto da barricada,
// terra pisada, e o resto pasto. mat(x, z) devolve o material num ponto; h(x, z) a altura (zero onde os infectados andam)
const GK=.86,PAL={grass:[HEX(0x55623a),HEX(0x5f6a40),HEX(0x4d5934),HEX(0x686a46)],dry:[HEX(0x7c7552),HEX(0x726d4a)],dirt:[HEX(0x6e5c43),HEX(0x78654a),HEX(0x645440)],
  mud:[HEX(0x463a2c),HEX(0x504131),HEX(0x3e3328)],road:[HEX(0x6f5e47),HEX(0x665641),HEX(0x78664e)],rut:HEX(0x4f4130),cob:[HEX(0x7d7a72),HEX(0x8e8a80),HEX(0x6d6a63),HEX(0x99948a)],
  field:[HEX(0x857a4c),HEX(0x7a7046),HEX(0x8c8152)],farcob:HEX(0x7a766d),water:HEX(0x4a545a)};
function Mapa(o){o=o||{};const RW=o.roadW||3,DW=o.dirtW||2.25,X0=o.flat||14;
  const roadX=z=>o.curve?Math.sin(z*.035)*o.curve*sm(-26,-60,z):0;            // a estrada pode fazer curva bem longe
  const mat=(x,z)=>{const rx=Math.abs(x-roadX(z)),n=fbm(x*.35,z*.35);
    if(o.road!==false){if(rx<RW/2)return 'cob';if(rx<RW/2+DW)return 'road'}
    if(o.mud&&z>o.mud[0]&&z<o.mud[1]&&n+.25*sm(o.mud[0],o.mud[0]+3,z)*sm(o.mud[1],o.mud[1]-3,z)>.62)return 'mud';
    if(Math.abs(x)<X0&&n>.66)return 'dirt';if(o.field&&x*o.field[0]>o.field[1]&&z<o.field[2]&&z>o.field[3])return 'field';
    return n<.28?'dry':'grass'};
  const ZF=o.zflat||[-28,13],h=(x,z)=>{const fx=sm(X0+1,X0+12,Math.abs(x)),fz=Math.max(sm(ZF[0],ZF[0]-17,z),sm(ZF[1],ZF[1]+12,z)),f=Math.max(fx,fz),rx=Math.abs(x-roadX(z));
    let y=f*(fbm(x*.045+3,z*.045)*5.5-1.2+sm(-50,-90,z)*3.5);if(o.road!==false&&rx<RW/2+DW+2)y*=sm(RW/2+DW-.5,RW/2+DW+2,rx);return Math.max(-.2,y)};
  // a cor do chão natural num ponto: pasto de vários verdes, capim seco, terra pisada e lama, misturados aos poucos
  const cor=(x,z)=>{const n=fbm(x*.35,z*.35),n2=fbm(x*.22+9,z*.22-4),G=PAL.grass;let c=mix(mix(G[2],G[0],sm(.2,.5,n2)),mix(G[1],G[3],sm(.6,.85,n2)),sm(.45,.65,n2));
    c=mix(c,PAL.dry[0],sm(.36,.2,n));if(Math.abs(x)<X0+3)c=mix(c,PAL.dirt[0],sm(.58,.72,n)*(1-sm(X0,X0+3,Math.abs(x))));
    if(o.mud){const e=sm(o.mud[0]-1,o.mud[0]+3,z)*sm(o.mud[1]+1,o.mud[1]-3,z);c=mix(c,PAL.mud[0],sm(.52,.66,n+.12)*e)}
    if(o.field&&x*o.field[0]>o.field[1]-3)c=mix(c,PAL.field[0],sm(o.field[1]-3,o.field[1]+1,x*o.field[0])*sm(o.field[2]+3,o.field[2]-1,z)*sm(o.field[3]-3,o.field[3]+1,z));return c};
  return {mat,h,roadX,RW,DW,cor}}
// a malha: grade fina na área de jogo e grossa em volta (as bordas da grade fina caem no reticulado da grossa, com altura zero)
function terreno(g,M,o){o=o||{};const R=rng(o.seed||7),fine=o.fine||[-15,15,-27,12],cf=o.cf||.75,cc=o.cc||1.5,ext=o.ext||[-84,84,-114,63];
  const colOf=(m,x,z,far)=>{const j=GK*(.975+.05*hash2(Math.floor(x*7.3),Math.floor(z*5.9)));if(m==='cob')return K(PAL.farcob,j);if(m==='road')return K(mix(PAL.road[0],PAL.road[2],fbm(x*.5,z*.5)),j);return K(M.cor(x,z),j)};
  const sink={mud:-.03,rut:-.05,cob:.02,road:0,field:0};
  const cell=(x0,z0,s,inFine)=>{const P=[[x0,z0],[x0+s,z0],[x0+s,z0+s],[x0,z0+s]].map(q=>{const edge=inFine&&(q[0]<=fine[0]+1e-6||q[0]>=fine[1]-1e-6||q[1]<=fine[2]+1e-6||q[1]>=fine[3]-1e-6);
      const j=edge?0:(hash2(Math.round(q[0]*40),Math.round(q[1]*40))-.5)*(inFine?.035:.12);return [q[0],M.h(q[0],q[1])+j,q[1]]});
    // a diagonal alterna, para não ficar listrado
    const D=(Math.floor(x0/s)+Math.floor(z0/s))&1,T=D?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]];
    for(const t of T){const a=P[t[0]],b=P[t[1]],c=P[t[2]],cx=(a[0]+b[0]+c[0])/3,cz=(a[2]+b[2]+c[2])/3,m=M.mat(cx,cz),dy=inFine?(sink[m]||0):0;
      g.tri([a[0],a[1]+dy,a[2]],[b[0],b[1]+dy,b[2]],[c[0],c[1]+dy,c[2]],colOf(m,cx,cz,!inFine))}};
  for(let x=fine[0];x<fine[1]-1e-6;x+=cf)for(let z=fine[2];z<fine[3]-1e-6;z+=cf)cell(x,z,cf,true);
  for(let x=ext[0];x<ext[1]-1e-6;x+=cc)for(let z=ext[2];z<ext[3]-1e-6;z+=cc){if(x>=fine[0]-1e-6&&x+cc<=fine[1]+1e-6&&z>=fine[2]-1e-6&&z+cc<=fine[3]+1e-6)continue;cell(x,z,cc,false)}}
// calçada: pedras soltas (só na área de jogo, onde se vê de perto), cada uma uma caixinha de cor própria
function calcada(g,M,z0,z1,o){o=o||{};const s=.36,R=rng(31),W=M.RW;
  for(let z=z0;z<z1;z+=s){const off=(Math.round(z/s)&1)*s*.5;for(let x=-W/2+off;x<W/2-.05;x+=s){const cx=x+s/2+M.roadX(z),cz=z+s/2;if(Math.abs(cx-M.roadX(z))>W/2-.04)continue;
      if(o.gap&&o.gap(cx,cz))continue;const c=K(PAL.cob[Math.floor(R()*4)],GK*(.92+R()*.14)),hy=.025+R()*.02;box(g,[cx,hy*.5,cz],[s*.42,hy*.5+.01,s*.42],{top:c,side:K(c,.7),bot:c},(R()-.5)*.2)}}}
// sulcos de roda nos acostamentos de terra: tiras escuras e onduladas, rentes ao chão
function sulcos(g,M,z0,z1){const xs=[M.RW/2+.42,M.RW/2+1.82];for(const sd of [1,-1])for(const x0 of xs){const P=[];for(let z=z0;z<=z1+1e-6;z+=.75)P.push([sd*x0+M.roadX(z)+(noise(z*.4,x0*3+sd)-.5)*.22,z]);
    for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],w=.1;g.quad([a[0]-w,.006,a[1]],[a[0]+w,.006,a[1]],[b[0]+w,.006,b[1]],[b[0]-w,.006,b[1]],K(HEX(0x4a3d2e),.95+.1*hash2(i,x0*10)))}}}
// poças: espelhos d'água pouco acima do chão onde há lama ou sulco
function pocas(g,M,area,n,seed){const R=rng(seed||5);let k=0;for(let i=0;i<n*20&&k<n;i++){const x=area[0]+R()*(area[1]-area[0]),z=area[2]+R()*(area[3]-area[2]),m=M.mat(x,z);
    if(m!=='mud'&&m!=='road')continue;if(m==='road'&&R()<.6)continue;k++;const r=.35+R()*.8,N=7,P=[];for(let j=0;j<N;j++){const a=2*Math.PI*j/N,q=r*(.7+R()*.5);P.push([x+Math.cos(a)*q,-.012,z+Math.sin(a)*q*(.6+R()*.4)])}
    for(let j=1;j<N-1;j++)g.tri(P[0],P[j],P[j+1],PAL.water,null,true)}}
// tufos de capim: três a cinco folhas finas (triângulos em pé), em dois verdes; mais altos e secos nas bordas
function capim(g,M,area,n,seed,o){o=o||{};const R=rng(seed||3);let k=0;
  for(let i=0;i<n*4&&k<n;i++){const x=area[0]+R()*(area[1]-area[0]),z=area[2]+R()*(area[3]-area[2]),m=M.mat(x,z);
    if(m!=='grass'&&m!=='dry'&&m!=='field')continue;if(o.avoid&&o.avoid(x,z))continue;k++;
    const y0=M.h(x,z),nb=4+Math.floor(R()*4),tall=m==='field'?.7+R()*.35:(.3+R()*.35)*(m==='dry'?1.25:1)*(o.alto||1),base=m==='field'?PAL.field[Math.floor(R()*3)]:m==='dry'?PAL.dry[Math.floor(R()*2)]:PAL.grass[Math.floor(R()*4)],
      seco=R()<.22?PAL.dry[Math.floor(R()*2)]:null;
    // v59: cada folha sobe reta e verga na ponta (dois triângulos); as de fora do tufo deitam mais; uma ou outra está seca
    for(let b=0;b<nb;b++){const a=R()*Math.PI*2,w=.03+R()*.03,out=.35+R()*.65,lean=(.1+R()*.2)*out,dx=Math.cos(a),dz=Math.sin(a),px=x+dx*R()*.12,pz=z+dz*R()*.12,h=tall*(.6+R()*.55),
        c=K(seco&&b%3===0?seco:base,GK*(1.18+R()*.42)),c2=K(c,1.12),my=y0+h*.58,mx=px+dx*lean*.35,mz=pz+dz*lean*.35;
      const A=[px-dz*w,y0,pz+dx*w],B=[px+dz*w,y0,pz-dx*w],M1=[mx-dz*w*.6,my,mz+dx*w*.6],M2=[mx+dz*w*.6,my,mz-dx*w*.6],T=[px+dx*lean,y0+h,pz+dz*lean];
      g.tri(A,B,M2,c,[px-dx,y0+h*.3,pz-dz]);g.tri(A,M2,M1,c,[px-dx,y0+h*.3,pz-dz]);g.tri(M1,M2,T,c2,[px-dx,y0+h*.7,pz-dz])}}}

// ---------- v60: FOLHAGEM. Cada massa de folhas é um miolo escuro coberto por centenas de folhas soltas: triângulos
// pequenos virados para todos os lados, mais claros em cima e do lado do sol, mais escuros por dentro (uma segunda camada,
// funda), com a superfície ondulada em lobos para a copa não ser uma bola. Em pixel art isso vira textura de folhagem, e
// pelas falhas vê-se a galharia. d = folhas por m² da superfície; s = tamanho da folha; k = escala da quantidade.
const SOLD=nrm([-7,11,3]),HI_FOL=HEX(0x93a65c),
  FOL={carvalho:[HEX(0x30462a),HEX(0x3a5230),HEX(0x2b3f25),HEX(0x445b35),HEX(0x354b2b)],olmo:[HEX(0x3b5230),HEX(0x45603a),HEX(0x34482a),HEX(0x4f683f)],
    choupo:[HEX(0x4a5e35),HEX(0x55693c),HEX(0x42552f),HEX(0x5e7244)],faia:[HEX(0x3d572d),HEX(0x486434),HEX(0x354e28),HEX(0x547039)],
    salgueiro:[HEX(0x6a7856),HEX(0x5e6c4b),HEX(0x778460),HEX(0x828e6a)],macieira:[HEX(0x4a5e34),HEX(0x55683b),HEX(0x44572f),HEX(0x5c6e3e)],
    espinheiro:[HEX(0x384f2c),HEX(0x415a31),HEX(0x324627),HEX(0x4a6236)],sabugueiro:[HEX(0x45602f),HEX(0x506b37),HEX(0x3d5629)]};
// tufos: octaedros pequenos e achatados, virados ao acaso, cobrem a massa como couve-flor (cada face com o seu tom: em pixel
// art isso vira o brilho e a sombra de cada molho de folhas); por cima, folhas soltas quebram o contorno
// v106: mais detalhe na folhagem (mais tufos, menores) e nos troncos
const DET_F=1.6,DET_L=1.3;
const OCT=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],OCTF=[[0,2,4],[4,2,1],[1,2,5],[5,2,0],[4,3,0],[1,3,4],[5,3,1],[0,3,5]];
const FOLHA_Q=[[0,1,2,0,1,2,3],[4,5],[7],[6,6,4,5]],CAM_D=nrm([0,.62,.78]);
function folhasC(g,c,r,cols,seed,o){const R=rng(seed||1),dens=o.d||9,hi=o.hi===undefined?HI_FOL:o.hi,ar=(r[0]+r[1]+r[2])/3,TL=FOLHA_Q[o.tp||0],cam=g.inv(CAM_D),UPB=o.up===undefined?.3:o.up;
  const tom=(d,deep)=>{const up=d[1]*.5+.5,sun=Math.max(0,dot(d,SOLD));let col=K(cols[Math.floor(R()*cols.length)],(deep?.6:.7+up*.36+sun*.24)+(R()-.5)*.12);if(hi&&!deep&&up>.55&&R()<.4)col=mix(col,hi,.2+R()*.28);return K(col,1.25)};
  if(o.vara){const n=2+(R()<.5?1:0),a0=R()*3.14,Hh=r[1]*2.35,Wv=Math.max(r[0]*2.8,Hh*.45);for(let i=0;i<n;i++){const a=a0+i*3.1416/n+(R()-.5)*.3;
      g.cartao([c[0],c[1]-r[1]*1.05,c[2]],[Math.cos(a)*Wv*.5,0,Math.sin(a)*Wv*.5],[(R()-.5)*.16*Hh,Hh,(R()-.5)*.16*Hh],TL[Math.floor(R()*TL.length)],tom([Math.cos(a),.4,Math.sin(a)],false),R()<.5)}return}
  if(o.core!==0){const V=ICO.V.map(p=>[c[0]+p[0]*r[0]*.5,c[1]+p[1]*r[1]*.5,c[2]+p[2]*r[2]*.5]),cc=K(cols[0],.6);for(const f of ICO.F)g.tri(V[f[0]],V[f[1]],V[f[2]],K(cc,.9+R()*.16),c)}
  const L=[];for(let i=0;i<7;i++)L.push([nrm([R()-.5,(R()-.35)*.9,R()-.5]),(R()-.25)*.3]);
  const F0=R()*6.283,dir=(i,n)=>{const y=1-(i+.5)/n*1.42,rr=Math.sqrt(Math.max(0,1-y*y)),a=F0+i*2.39996;let d=nrm([rr*Math.cos(a)+(R()-.5)*.3,y+(R()-.5)*.2,rr*Math.sin(a)+(R()-.5)*.3]);let lob=0;for(const q of L){const t=dot(d,q[0]);if(t>0)lob+=t*t*t*q[1]}return [d,lob]};
  // os cartões cobrem a massa como telhas: o meio de cada um fica perto da casca, o galho sobe pela casca e abre para fora, e a
  // face olha para fora (e um pouco para a câmera e para o céu)
  const sz=Math.max(.6,Math.min(2.4,ar*1.15))*(o.t||1),N=Math.max(6,Math.min(26,Math.round(9.4*ar*ar/(sz*sz*.5)*Math.min(1.3,.6+dens/18)*(o.k||1))));
  for(let i=0;i<N;i++){const q=dir(i,N),d=q[0],deep=i%7===5;let t=sub([0,1,0],mul(d,d[1]));if(dot(t,t)<.1){const a=R()*6.283;t=[Math.cos(a),0,Math.sin(a)]}else t=nrm(t);
    const tw=crs(d,t),G=nrm(add(add(mul(t,.6+UPB*.6),mul(d,.3+R()*.4)),mul(tw,(R()-.5)*1.1))),H=sz*(.85+R()*.35)*(1+q[1])*(deep?.85:1),kr=deep?.32+R()*.15:.6+R()*.22+q[1],
      pc=[c[0]+d[0]*r[0]*kr,c[1]+d[1]*r[1]*kr,c[2]+d[2]*r[2]*kr];
    let n0=[d[0]*.8+cam[0]*.5+(R()-.5)*.3,d[1]*.8+cam[1]*.5+.25,d[2]*.8+cam[2]*.5+(R()-.5)*.3];n0=sub(n0,mul(G,dot(n0,G)));if(dot(n0,n0)<.04)n0=crs(G,tw);
    g.cartao(sub(pc,mul(G,H*.45)),mul(nrm(crs(G,nrm(n0))),H*.5*(.92+R()*.22)),mul(G,H),TL[Math.floor(R()*TL.length)],tom(d,deep),R()<.5)}}
function folhas(g,c,r,cols,seed,o){o=o||{};if(g.cart)return folhasC(g,c,r,cols,seed,o);const R=rng(seed||1),dens=o.d||9,ss=o.s||.3,hi=o.hi===undefined?HI_FOL:o.hi,ar=(r[0]+r[1]+r[2])/3,area=4*Math.PI*ar*ar*(o.k||1),NT=Math.max(6,Math.round(dens*.26*area)),NC=Math.max(4,Math.round(dens*.2*area)),cs=Math.sqrt(Math.max(.25,ar)/1.1)*Math.min(1.65,Math.sqrt(9/dens));
  if(o.core!==0){const V=ICO.V.map(p=>[c[0]+p[0]*r[0]*.68,c[1]+p[1]*r[1]*.68,c[2]+p[2]*r[2]*.68]),cc=K(cols[0],.48);for(const f of ICO.F)g.tri(V[f[0]],V[f[1]],V[f[2]],K(cc,.9+R()*.16),c)}
  const L=[];for(let i=0;i<7;i++)L.push([nrm([R()-.5,(R()-.35)*.9,R()-.5]),(R()-.25)*.32]);
  const dir=()=>{let d=nrm([R()*2-1,R()*2-1.05,R()*2-1]);if(d[1]<-.55&&R()<.5)d=nrm([d[0],-d[1]*.4,d[2]]);let lob=0;for(const q of L){const t=dot(d,q[0]);if(t>0)lob+=t*t*t*q[1]}return [d,lob]};
  const tom=(d,deep)=>{const up=d[1]*.5+.5,sun=Math.max(0,dot(d,SOLD));let col=K(cols[Math.floor(R()*cols.length)],(deep?.52:.6+up*.34+sun*.22)+(R()-.5)*.1);if(hi&&!deep&&up>.58&&R()<.4)col=mix(col,hi,.2+R()*.28);return col};
  for(let i=0;i<NT;i++){const q=dir(),d=q[0],deep=R()<.18,k=deep?.55+R()*.2:.8+q[1]+R()*.14,p=[c[0]+d[0]*r[0]*k,c[1]+d[1]*r[1]*k,c[2]+d[2]*r[2]*k],tr=(.2+R()*.2)*cs*(o.t||1),a=R()*6.283,ca=Math.cos(a),sa=Math.sin(a),b=(R()-.5)*.8;
    const V=OCT.map(v=>{const j=.78+R()*.4,x=v[0]*tr*j,y=v[1]*tr*.62*j,z=v[2]*tr*j,x2=x*ca-z*sa,z2=x*sa+z*ca;return [p[0]+x2,p[1]+y+x2*b*.3,p[2]+z2]}),base=tom(d,deep);
    for(const f of OCTF){const fn=nrm(add(add(OCT[f[0]],OCT[f[1]]),OCT[f[2]])),lt=.84+.22*Math.max(0,fn[1])+.1*Math.max(0,dot(fn,SOLD))-.1*Math.max(0,-fn[1]);g.tri(V[f[0]],V[f[1]],V[f[2]],K(base,lt),p)}}
  for(let i=0;i<NC;i++){const q=dir(),d=q[0],k=.92+q[1]+R()*.16,p=[c[0]+d[0]*r[0]*k,c[1]+d[1]*r[1]*k,c[2]+d[2]*r[2]*k],n=nrm([d[0]+R()-.5,d[1]+R()-.5,d[2]+R()-.5]),t1=nrm(crs(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0])),t2=crs(n,t1),
      a=R()*6.283,s=ss*(.7+R()*.5),V=j=>{const bb=a+j*2.094+(R()-.5)*.5,l=s*(j?.75:1);return add(p,add(mul(t1,Math.cos(bb)*l),mul(t2,Math.sin(bb)*l)))};g.tri(V(0),V(1),V(2),tom(d,false),c)}}
// ---------- ÁRVORES (v60) -------------------------------------------------------------------------------------------------
const BARK=HEX(0x4c3d2f),BARK2=HEX(0x5d4c3a),LEAF=[HEX(0x384b2d),HEX(0x415736),HEX(0x31432a),HEX(0x4b5f39)];
// galho: uma sequência de troncos de cone que vai afinando, com uma curva leve
function galho(g,p,dir,L,r0,r1,n,R,col,segs){segs=segs||3;let q=p,d=nrm(dir);for(let i=0;i<segs;i++){const t0=i/segs,t1=(i+1)/segs,ra=r0+(r1-r0)*t0,rb=r0+(r1-r0)*t1;
    d=nrm(add(d,[(R()-.5)*.35,(R()-.3)*.15,(R()-.5)*.35]));const q2=add(q,mul(d,L/segs));prism(g,q,q2,ra,rb,n,col,i===segs-1);q=q2}return q}
// copa antiga (miolo de 80 faces): ainda usada por arbustos de vitrine e cercas vivas de outras peças
const ICO2=(function(){const V=ICO.V.map(v=>v.slice()),F=[],key={},mid=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(key[k]===undefined){key[k]=V.length;V.push(nrm(add(V[a],V[b])))}return key[k]};
  for(const f of ICO.F){const a=mid(f[0],f[1]),b=mid(f[1],f[2]),c=mid(f[2],f[0]);F.push([f[0],a,c],[f[1],b,a],[f[2],c,b],[a,b,c])}return {V,F}})();
function copa(g,c,r,col,seed,o){o=o||{};folhas(g,c,r,[col,K(col,1.08),K(col,.92)],seed,{d:o.d||7,hi:o.hi,s:o.s})}
// ramo: troços de tronco de cone que afinam e fazem curva; devolve a ponta e a direção em que acabou. A casca tem sulcos
// (faces alternando claro e escuro) e escurece para baixo
function ramo(g,p,d,L,r0,r1,n,R,col,segs,curva){segs=segs||2;let q=p;d=nrm(d);for(let i=0;i<segs;i++){const ra=r0+(r1-r0)*i/segs,rb=r0+(r1-r0)*(i+1)/segs;d=nrm(add(d,[(R()-.5)*curva,(R()-.35)*curva*.6,(R()-.5)*curva]));
    const q2=add(q,mul(d,L/segs)),dk=Math.min(1,.82+q[1]*.06);prism(g,q,q2,ra,rb,n,col,i===segs-1,j=>K(col,dk*(.84+.1*(j%2)+.12*((j*7)%3===0?1:0))));q=q2}return {p:q,d}}
// árvore de copa: raízes que alargam o pé, tronco, pernadas, galhos em cada uma e uma massa de folhas em cada ponta, mais
// massas no meio das pernadas (a copa não fica oca) e o miolo escuro no centro. P: th (altura do tronco), tr (raio), nl
// (pernadas), up (quanto sobem), ll e sl (comprimento das pernadas e dos galhos), cr e cy (raio e achatamento das massas),
// core (o miolo escuro da copa), leaf (cores), d (folhas por m²)
function arvoreG(g,seed,P){const R=rng(seed),H=(P.h||1)*(.92+R()*.18),B=P.bark||[HEX(0x4a3d30),HEX(0x574839)],LF=P.leaf||FOL.carvalho,tips=[],mids=[],dd=(P.d||9)*DET_F;
  for(let i=0;i<6;i++){const a=i*1.047+R()*.5,rr=P.tr*1.75*H;prism(g,[Math.cos(a)*rr,-.14,Math.sin(a)*rr],[Math.cos(a)*P.tr*.32*H,P.th*.4*H,Math.sin(a)*P.tr*.32*H],P.tr*.36*H,P.tr*.52*H,6,K(B[0],.8+R()*.18),false)}
  const t=ramo(g,[0,-.2,0],[(R()-.5)*.14,1,(R()-.5)*.14],(P.th+.2)*H,P.tr*H,P.tr*.74*H,11,R,B[0],6,.12);
  for(let i=0;i<P.nl;i++){const a=i*2*Math.PI/P.nl+R()*.5,up=P.up[0]+R()*(P.up[1]-P.up[0]),l=ramo(g,add(t.p,[0,-.3*R()*H,0]),[Math.cos(a),up,Math.sin(a)],P.ll*(.85+R()*.3)*H,P.tr*.55*H,P.tr*.28*H,8,R,B[1],4,.28);
    mids.push(add(mul(add(t.p,l.p),.5),[0,.35*H,0]));
    for(let j=0;j<P.sub;j++){const b=a+(j-(P.sub-1)/2)*1.25+(R()-.5)*.35,q=ramo(g,l.p,[Math.cos(b),up*.6+R()*.45,Math.sin(b)],P.sl*(.8+R()*.4)*H,P.tr*.26*H,P.tr*.09*H,7,R,B[1],3,.32);tips.push(q.p);
      if(R()<.6){const tw=ramo(g,add(l.p,mul(sub(q.p,l.p),.5)),[Math.cos(b+1),up*.4+R()*.5,Math.sin(b+1)],P.sl*.45*H,P.tr*.1*H,P.tr*.04*H,5,R,B[1],2,.3);tips.push(tw.p)}}
    tips.push(add(l.p,mul(l.d,.5*H)))}
  const top=ramo(g,t.p,[(R()-.5)*.3,1,(R()-.5)*.3],P.ll*.9*H,P.tr*.6*H,P.tr*.18*H,8,R,B[1],4,.2);tips.push(top.p);
  if(P.core)folhas(g,add(t.p,[0,P.ll*.75*H,0]),[P.core[0]*H,P.core[1]*H,P.core[0]*H],LF.map(c=>K(c,.8)),seed*7,{d:dd*.35,hi:0});
  mids.forEach((p,i)=>{const r=P.cr*.7*H;folhas(g,p,[r,r*P.cy,r],LF,seed*13+i,{d:dd*.8,hi:P.hi})});
  tips.forEach((p,i)=>{const r=P.cr*(.72+R()*.42)*H;folhas(g,add(p,[(R()-.5)*.4*H,.15*H,(R()-.5)*.4*H]),[r,r*P.cy,r],LF,seed*31+i,{d:dd,hi:P.hi,s:P.s})});return {t,tips,H,R}}
// carvalho: tronco grosso e curto, pernadas largas e tortas, copa larga e irregular, verde escuro
function carvalho(g,seed,o){return arvoreG(g,seed,{h:(o&&o.h)||1,th:2.1,tr:.38,nl:6,up:[.35,.85],ll:1.9,sub:2,sl:1.15,cr:1.12,cy:.74,core:[2.1,1.3],leaf:FOL.carvalho,d:(o&&o.d)||9})}
// olmo (o das estradas e dos adros): tronco alto e a copa em taça, com as pernadas subindo quase a prumo
function olmo(g,seed,o){return arvoreG(g,seed,{h:(o&&o.h)||1,th:3.4,tr:.3,nl:5,up:[1.3,2.1],ll:2.1,sub:2,sl:1.15,cr:1.0,cy:.82,core:[1.5,1.3],leaf:FOL.olmo,d:(o&&o.d)||9})}
// choupo (italiano, o das estradas de Flandres): coluna alta e estreita de folhagem que começa perto do chão, feita de massas
// empilhadas e tufos de lado, com a ponta fina
function choupo(g,seed,o){o=o||{};seed=Math.abs(seed)+1;const R=rng(seed),H=(o.h||1)*(.9+R()*.25),T=11.5*H,LF=FOL.choupo;ramo(g,[0,-.2,0],[0,1,0],T*.92,.25*H,.05*H,9,R,BARK2,6,.03);
  const n=10;for(let i=0;i<n;i++){const t=(i+.5)/n,y=1.1*H+t*(T-1.1*H),w=(.35+.95*Math.pow(Math.sin(Math.PI*Math.min(1,t*1.1+.06)),.75))*H*(.9+R()*.2);
    folhas(g,[(R()-.5)*.22*H,y,(R()-.5)*.22*H],[w,T/n*.85,w],LF,seed*17+i,{d:(o.d||8)*DET_F,s:.27,tp:1,up:.9});
    if(i>0&&i<n-1&&R()<.7){const a=R()*6.28;folhas(g,[Math.cos(a)*w*.7,y+(R()-.3)*.6*H,Math.sin(a)*w*.7],[w*.45,T/n*.6,w*.45],LF,seed*23+i,{d:(o.d||8.5)*DET_F,s:.25,core:0,tp:1,up:.9})}}
  folhas(g,[0,T+.2*H,0],[.3*H,.75*H,.3*H],LF,seed*29,{d:9*DET_F,s:.22,tp:1,up:1.2})}
// salgueiro podado (o das valas): tronco curto e grosso de cabeça nodosa, de onde saem varas retas e finas com folhas
// estreitas e prateadas
function salgueiro(g,seed){const R=rng(seed),H=1.7+R()*.4,B=[HEX(0x58503f),HEX(0x625a47)];for(let i=0;i<4;i++){const a=i*1.57+R();prism(g,[Math.cos(a)*.44,-.15,Math.sin(a)*.44],[Math.cos(a)*.1,H*.5,Math.sin(a)*.1],.14,.17,6,B[0],false)}
  const t=ramo(g,[0,-.2,0],[(R()-.5)*.25,1,(R()-.5)*.25],H+.2,.28,.38,10,R,B[0],4,.14);for(let i=0;i<5;i++)blob(g,add(t.p,[(R()-.5)*.5,(R()-.2)*.3,(R()-.5)*.5]),[.2,.16,.2],B[1],seed+i,.4);
  for(let i=0;i<15;i++){const a=i*.449*Math.PI+R()*.4,sp=.22+R()*.55,L=1.4+R()*1.2,p0=add(t.p,[Math.cos(a)*.3,.2,Math.sin(a)*.3]),e=ramo(g,p0,[Math.cos(a)*sp,1,Math.sin(a)*sp],L,.04,.014,4,R,HEX(0x6a5a3e),3,.22);
    folhas(g,add(p0,mul(sub(e.p,p0),.62)),[.34+R()*.12,L*.42,.34+R()*.12],FOL.salgueiro,seed*5+i,{d:9*DET_F,s:.2,hi:HEX(0xa3ae84),core:0,tp:2,vara:1})}
  folhas(g,add(t.p,[0,.5,0]),[.75,.5,.75],FOL.salgueiro,seed*7,{d:5*DET_F,s:.22,hi:HEX(0xa3ae84),tp:2,up:.8})}
// macieira: tronco curto e torto, copa redonda e baixa, as maçãs ainda verdes (junho) e uma ou outra vermelha
function macieira(g,seed,o){const T=arvoreG(g,seed,{th:1.0,tr:.15,nl:3,up:[.45,.8],ll:.95,sub:2,sl:.55,cr:.68,cy:.72,core:[1.1,.7],leaf:FOL.macieira,d:(o&&o.d)||8,s:.27});
  T.tips.forEach((p,i)=>{for(let j=0;j<2;j++){const a=T.R()*6.28;blob(g,add(p,[Math.cos(a)*.55,-.1+T.R()*.4,Math.sin(a)*.55]),[.05,.05,.05],j?HEX(0x9a4a3a):HEX(0x8a9a4a),i*2+j,.1,.05)}})}
// árvore leve (das linhas de árvores das divisas e das matas): tipo 1 = choupo novo, 2 = árvore de mata (faia ou carvalho:
// tronco alto, copa larga em cima), 0 = árvore de sebe (espinheiro, salgueiro novo), baixa e redonda
function arvoreLeve(g,seed,tipo,o){o=o||{};const R=rng(seed+3),bk=R()<.5?BARK:BARK2,DM=(o.d?o.d/6:1)*DET_L;
  if(tipo===1){const H=9+R()*4,LF=FOL.choupo;ramo(g,[0,-.1,0],[0,1,0],H*.75,.2,.06,7,R,bk,4,.04);for(let i=0;i<4;i++){const y=H*(.26+.2*i),r=1.2-.22*i+R()*.2;folhas(g,[(R()-.5)*.3,y,(R()-.5)*.3],[r,H*.16,r],LF,seed*7+i,{d:6.5*DM,s:.28,tp:1,up:.9})}
    folhas(g,[0,H*.97,0],[.42,H*.1,.42],LF,seed*9,{d:7*DM,s:.24,tp:1,up:1.2});return}
  if(tipo===2){const H=7+R()*3.5,LF=R()<.55?FOL.faia:FOL.carvalho,top=[(R()-.5)*.4,H*.56,(R()-.5)*.4];ramo(g,[0,-.15,0],[top[0]/H,1,top[2]/H],H*.58,.3,.18,9,R,bk,4,.06);
    for(let i=0;i<3;i++){const a=i*2.1+R(),e=ramo(g,[top[0],top[1]-.5,top[2]],[Math.cos(a),1.1+R()*.5,Math.sin(a)],1.6+R()*.6,.12,.05,7,R,bk,3,.2);folhas(g,add(e.p,[0,.5,0]),[1.15+R()*.4,.85+R()*.25,1.15+R()*.4],LF,seed*5+i+1,{d:5.5*DM,s:.36})}
    const r0=1.9+R()*.7;folhas(g,[top[0],H*.82+R()*.4,top[2]],[r0,r0*.68,r0],LF,seed*5,{d:5*DM,s:.38});return}
  const H=3.3+R()*1.5,LF=R()<.6?FOL.espinheiro:FOL.olmo,top=[(R()-.5)*.3,H*.48,(R()-.5)*.3];ramo(g,[0,-.1,0],[top[0]/H,1,top[2]/H],H*.5,.17,.1,7,R,bk,3,.1);
  const r0=1.2+R()*.45;folhas(g,[top[0],H*.66+R()*.3,top[2]],[r0,r0*.8,r0],LF,seed*3,{d:6.5*DM,s:.32});for(let i=0;i<2;i++){const a=R()*6.28,d=.75+R()*.4,r=.68+R()*.35;folhas(g,[top[0]+Math.cos(a)*d,H*.55+R()*.5,top[2]+Math.sin(a)*d],[r,r*.78,r],LF,seed*3+i+1,{d:6.5*DM,s:.3,core:0})}}
// arbustos: três a seis massas baixas de folhas miúdas; o sabugueiro tem as umbelas brancas de junho
function arbusto(g,seed,o){o=o||{};const R=rng(seed),s=o.s||1,n=3+Math.floor(R()*3),sab=R()<.25,LF=sab?FOL.sabugueiro:R()<.5?FOL.espinheiro:FOL.olmo;
  for(let i=0;i<n;i++){const r=(.45+R()*.4)*s,c=[(R()-.5)*1.1*s,r*.5,(R()-.5)*1.1*s];folhas(g,c,[r,r*.85,r],LF,seed*13+i,{d:9*DET_F,s:.25,core:i===0?1:0,tp:3,up:.55});
    if(sab)for(let k=0;k<5;k++){const a=R()*6.28,b=R()*.9,p=[c[0]+Math.cos(a)*Math.cos(b)*r*.95,c[1]+Math.sin(b)*r*.85,c[2]+Math.sin(a)*Math.cos(b)*r*.95];blob(g,p,[.09,.035,.09],HEX(0xd9d3bd),seed+i*9+k,.2,.05)}}}
// sebe viva (espinheiro e aveleira): um muro de folhas miúdas com o miolo escuro, o topo irregular e um ou outro ramo a sair
function sebe(g,len,seed,o){const DS=(o&&o.d)||6.5;const R=rng(seed),n=Math.max(2,Math.round(len/1.1)),LF=FOL.espinheiro;box(g,[0,.55,0],[len/2,.5,.38],{top:K(LF[2],.45),side:K(LF[2],.42),bot:K(LF[2],.4)});
  for(let i=0;i<n;i++){const x=-len/2+(i+.5)*len/n,r=.6+R()*.18;folhas(g,[x,.62+R()*.12,(R()-.5)*.1],[len/n*.75,r,.55+R()*.1],LF,seed*7+i,{d:DS,s:.24,core:0,tp:3,up:.7});if(R()<.45)folhas(g,[x+(R()-.5)*.4,1.05+R()*.2,(R()-.5)*.15],[.4,.32,.36],LF,seed*11+i,{d:DS,s:.22,core:0,tp:3,up:.7})}}
// ---------- ÁRVORES --------------------------------------------------------------------------------------------------
// galho: uma sequência de troncos de cone que vai afinando, com uma curva leve
// copa: uma esfera de 80 faces amassada (mais chata embaixo) com os vértices deslocados; cada face clareia para cima e
// escurece para baixo, o que dá volume às massas de folhas mesmo com luz chapada
// ramo: troços de tronco de cone que afinam e fazem curva; devolve a ponta e a direção em que acabou
// árvore de copa: raízes que alargam o pé, tronco, pernadas, dois galhos em cada uma e uma massa de folhas em cada ponta;
// por baixo vê-se a galharia. P: th (altura do tronco), tr (raio), nl (pernadas), up (quanto sobem), ll e sl (comprimento das
// pernadas e dos galhos), cr e cy (raio e achatamento das massas), core (o miolo escuro da copa)
// olmo (o das estradas e dos adros): tronco alto e a copa em taça, com as pernadas subindo quase a prumo
// choupo (italiano, o das estradas de Flandres): um fuso alto e estreito de folhagem que começa perto do chão, feito de massas
// empilhadas com tufos de lado
// árvore morta, partida por bala de canhão: tronco lascado em pontas no alto, galhos quebrados, sem folhas
function arvoreMorta(g,seed,o){o=o||{};const R=rng(seed),H=(o.h||1)*(.85+R()*.3),C=HEX(0x4a4339),C2=HEX(0x625a4c),top=[(R()-.5)*.3,3.4*H,(R()-.5)*.3];
  prism(g,[0,-.2,0],top,.36*H,.24*H,7,C,false);
  // as lascas: triângulos compridos em volta da boca do tronco, de alturas diferentes
  for(let i=0;i<7;i++){const a=2*Math.PI*i/7,b=2*Math.PI*(i+1)/7,r=.24*H,p0=add(top,[Math.cos(a)*r,0,Math.sin(a)*r]),p1=add(top,[Math.cos(b)*r,0,Math.sin(b)*r]),
      tip=add(top,[Math.cos((a+b)/2)*r*.6,(.2+R()*.9)*H,Math.sin((a+b)/2)*r*.6]);g.tri(p0,p1,tip,R()<.5?C2:HEX(0x8a7c62),add(top,[0,-.5,0]))}
  const nb=2+Math.floor(R()*2);for(let i=0;i<nb;i++){const a=R()*Math.PI*2,y=(1.6+R()*1.4)*H;galho(g,[top[0]*y/3.4/H,y,top[2]*y/3.4/H],[Math.cos(a),.5+R()*.5,Math.sin(a)],(.8+R()*1.2)*H,.12*H,.05*H,5,R,C,2)}
  if(o.chao!==false)for(let i=0;i<2;i++){const a=R()*Math.PI*2,p=[Math.cos(a)*(1.2+R()),.08,Math.sin(a)*(1.2+R())];galho(g,p,[Math.cos(a+1.6),.04,Math.sin(a+1.6)],1.2+R(),.1,.05,5,R,C,1)}}
// arbusto e sebe
// ---------- CONSTRUÇÕES --------------------------------------------------------------------------------------------
const CAL=HEX(0xdcd5c3),CAL2=HEX(0xcfc7b3),TAR=HEX(0x2f2b28),TELHA=[HEX(0x7a3a2a),HEX(0x6c3426),HEX(0x864230)],TIJOLO=[HEX(0x8e4a36),HEX(0x7e402f),HEX(0x9a5540)],
  MAD=HEX(0x5a4030),MAD2=HEX(0x6e523a),VERDE=HEX(0x3c5a3c),VIDRO=HEX(0x232629),PALHA=[HEX(0x766749),HEX(0x6a5c43),HEX(0x807050)],ARDOSIA=[HEX(0x4a4e57),HEX(0x40444c),HEX(0x555a63)],PEDRA=[HEX(0x8a857a),HEX(0x7a766c),HEX(0x969083)];
// parede caiada: a sujeira sobe do chão (mais escura embaixo) e o rodapé é de alcatrão, como nas fazendas do Brabante
function parede(g,x0,x1,z,y1,ref,o){o=o||{};const n=Math.max(1,Math.round((x1-x0)/1.2)),R=rng(o.seed||11),tar=o.tar===undefined?.45:o.tar,cor=o.cor||[CAL,CAL2],ro=o.ruina;
  for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n;
    const top=ro?ro(a,b):[y1,y1],rows=[0,tar,1.1,top];
    for(let r=0;r<3;r++){const ya=r===2?rows[2]:rows[r],yb=r===2?null:rows[r+1];if(r===2){const c=K(cor[i%cor.length],.97+R()*.06);g.quad([a,ya,z],[b,ya,z],[b,top[1],z],[a,top[0],z],c,ref);continue}
      const c=r===0?(tar?TAR:K(cor[0],.72)):mix(K(cor[i%cor.length],.97),HEX(0x8a7a62),.35);if(yb>ya)g.quad([a,ya,z],[b,ya,z],[b,yb,z],[a,yb,z],c,ref)}}}
// janela: vão escuro, peitoril e duas portadas abertas (verdes)
function janela(g,x,y,z,w,h,dir,cor){const s=dir,e=.03*s;g.quad([x-w/2,y,z+e],[x+w/2,y,z+e],[x+w/2,y+h,z+e],[x-w/2,y+h,z+e],VIDRO,[x,y+h/2,z-s]);
  g.quad([x-w/2-.04,y-.06,z+e*2],[x+w/2+.04,y-.06,z+e*2],[x+w/2+.04,y,z+e*2],[x-w/2-.04,y,z+e*2],HEX(0x9a9488),[x,y,z-s]);
  for(const k of [-1,1]){const x0=x+k*w/2,x1=x+k*(w/2+w*.48);g.quad([x0,y,z+e*3],[x1,y,z+e*3],[x1,y+h,z+e*3],[x0,y+h,z+e*3],cor||VERDE,[x0,y+h/2,z-s])}}
function porta(g,x,y,z,w,h,dir,cor){const e=.03*dir;g.quad([x-w/2,y,z+e],[x+w/2,y,z+e],[x+w/2,y+h,z+e],[x-w/2,y+h,z+e],cor||MAD,[x,y+h/2,z-dir]);
  g.quad([x-w/2-.08,y+h,z+e*1.5],[x+w/2+.08,y+h,z+e*1.5],[x+w/2+.08,y+h+.14,z+e*1.5],[x-w/2-.08,y+h+.14,z+e*1.5],HEX(0x8a8478),[x,y+h,z-dir])}
// telhado de duas águas (cumeeira em x): fiadas de telha alternando o tom; 'falta' tira um pedaço (a casa em ruínas)
function telhado(g,L,D,y0,yr,ov,cor,o){o=o||{};const rows=o.rows||7,hx=L/2+ov,hz=D/2+ov,ycut=y0-ov*(yr-y0)/(D/2),th=.12,R=rng(o.seed||3),cols=o.cols||Math.round(L/1.1);
  for(const s of [1,-1])for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const t0=r/rows,t1=(r+1)/rows,x0=-hx+2*hx*c/cols,x1=-hx+2*hx*(c+1)/cols;
    if(o.falta&&o.falta(s,t0,(x0+x1)/2))continue;const za=s*hz*(1-t0),zb=s*hz*(1-t1),ya=ycut+(yr-ycut)*t0,yb=ycut+(yr-ycut)*t1,col=K(cor[(r+(c%2?1:0))%cor.length],.94+R()*.1);
    g.quad([x0,ya,za],[x1,ya,za],[x1,yb,zb],[x0,yb,zb],col,[0,y0-2,0]);g.quad([x0,ya-th,za],[x1,ya-th,za],[x1,yb-th,zb],[x0,yb-th,zb],K(col,.6),[0,yr+5,s*hz*3]);
    if(r===0)g.quad([x0,ya,za],[x1,ya,za],[x1,ya-th,za],[x0,ya-th,za],K(col,.7),[0,ya,0])}
  // cumeeira
  if(!o.semCumeeira)prism(g,[-hx,yr+.02,0],[hx,yr+.02,0],.12,.12,4,K(cor[0],.75))}
// empena (o triângulo da parede sob o telhado)
function empena(g,x,D,y0,yr,ref,cor){g.tri([x,y0,-D/2],[x,y0,D/2],[x,yr,0],cor||CAL,ref)}
// casa de fazenda do Brabante: comprida, caiada, rodapé de alcatrão, telhado íngreme de telha vermelha, chaminé de tijolo
function casa(g,o){o=o||{};const L=o.L||11,D=o.D||6.2,H=o.H||3,yr=H+D*.62,ru=!!o.ruina,R=rng(o.seed||21),C0=[0,H/2,0];
  const ruinTop=(a,b)=>ru&&a>L*.12?[H*(.35+.4*hash2(Math.round(a*3),1)),H*(.35+.4*hash2(Math.round(b*3),1))]:[H,H];
  parede(g,-L/2,L/2,D/2,H,C0,{seed:1,ruina:ru?ruinTop:null});parede(g,-L/2,L/2,-D/2,H,C0,{seed:2});
  g.at(L/2,0,0,Math.PI/2,()=>parede(g,-D/2,D/2,0,H,[0,H/2,-L/2],{seed:3}));g.at(-L/2,0,0,-Math.PI/2,()=>parede(g,-D/2,D/2,0,H,[0,H/2,-L/2],{seed:4}));
  if(!ru||true){g.at(L/2,0,0,0,()=>empena(g,0,D,H,yr,[-L/2,H,0]));g.at(-L/2,0,0,0,()=>empena(g,0,D,H,yr,[L/2,H,0]))}
  // janelas e porta na frente; uma janela atrás e uma em cada empena
  janela(g,-L*.33,1.15,D/2,.8,1.0,1);janela(g,L*.08,1.15,D/2,.8,1.0,1);if(!ru)janela(g,L*.36,1.15,D/2,.8,1.0,1);porta(g,-L*.1,0,D/2,1.0,2.0,1);
  janela(g,0,1.15,-D/2,.8,1.0,-1);g.at(L/2,0,0,Math.PI/2,()=>janela(g,0,H+.5,0,.55,.7,1));g.at(-L/2,0,0,-Math.PI/2,()=>janela(g,0,H+.5,0,.55,.7,1));
  telhado(g,L,D,H,yr,.4,TELHA,{seed:o.seed||5,falta:ru?(s,t,x)=>s>0&&x>-L*.1&&t<.85:null});
  // chaminé
  box(g,[-L/2+.8,yr-.2,-.6],[.35,1.1,.35],{top:HEX(0x2a2422),side:TIJOLO[0],bot:TIJOLO[0]});
  if(ru){// caibros à mostra, carvão e entulho
    for(let i=0;i<6;i++){const x=-L*.08+i*(L*.55/6);prism(g,[x,H,D/2+.3],[x+(R()-.5)*.3,yr-.15,0],.06,.06,4,HEX(0x2b2420))}
    prism(g,[-L*.1,yr-.1,0],[L/2+.3,yr-.25,.15],.08,.08,4,HEX(0x2b2420));
    for(let i=0;i<14;i++)box(g,[L*.1+R()*L*.38,.12+R()*.1,D/2+.4+R()*1.4],[.16+R()*.15,.1+R()*.08,.12+R()*.1],{top:TELHA[i%3],side:K(TELHA[i%3],.7),bot:TAR},R()*3);
    for(let i=0;i<5;i++)box(g,[L*.12+R()*L*.3,.08,D/2+.5+R()*1.2],[.2,.08,.12],{top:K(CAL,.9),side:K(CAL,.7),bot:TAR},R()*3)}}
// celeiro: tijolo, portão grande de madeira, telhado de palha grosso de quatro águas
function celeiro(g,o){o=o||{};const L=o.L||13,D=o.D||8,H=o.H||3.6,yr=H+4.4,C0=[0,H/2,0];
  for(const z of [D/2,-D/2])parede(g,-L/2,L/2,z,H,C0,{cor:TIJOLO,tar:.35,seed:z>0?5:6});
  g.at(L/2,0,0,Math.PI/2,()=>parede(g,-D/2,D/2,0,H,[0,H/2,-L/2],{cor:TIJOLO,tar:.35,seed:7}));g.at(-L/2,0,0,-Math.PI/2,()=>parede(g,-D/2,D/2,0,H,[0,H/2,-L/2],{cor:TIJOLO,tar:.35,seed:8}));
  // pilastras e portão
  for(const x of [-L/2,-L/6,L/6,L/2])box(g,[x,H/2,D/2+.06],[.22,H/2,.12],TIJOLO[1]);
  for(const k of [-1,1]){const x0=k*.05,x1=k*1.75;g.quad([x0,0,D/2+.08],[x1,0,D/2+.08],[x1,3.1,D/2+.08],[x0,3.1,D/2+.08],k>0?MAD:MAD2,[0,1.5,0]);
    for(const y of [.6,2.4])g.quad([x0,y,D/2+.1],[x1,y,D/2+.1],[x1,y+.18,D/2+.1],[x0,y+.18,D/2+.1],HEX(0x4a3424),[0,1.5,0]);
    prism(g,[x0,.75,D/2+.12],[x1,2.55,D/2+.12],.05,.05,4,HEX(0x4a3424))}
  // palha: quatro águas, grossa, com beiral fundo; as fiadas variam de tom
  const ov=.7,hx=L/2+ov,hz=D/2+ov,rx=L/2-D/2*.9,y0=H-.3,rows=6,R=rng(9);
  const P=(s,t,u)=>{// s: lado (0 frente, 1 trás, 2 dir, 3 esq); t: 0 beiral → 1 cumeeira; u: 0..1 ao longo
    const y=y0+(yr-y0)*t;if(s<2){const z=(s?-1:1)*hz*(1-t),xe=hx-(hx-rx)*t,x=-xe+2*xe*u;return [x,y,z]}const x=(s===2?1:-1)*(rx+(hx-rx)*(1-t)),ze=hz*(1-t),z=-ze+2*ze*u;return [x,y,z]};
  for(let s=0;s<4;s++)for(let r=0;r<rows;r++){const nc=s<2?8:4;for(let c=0;c<nc;c++){const a=P(s,r/rows,c/nc),b=P(s,r/rows,(c+1)/nc),d=P(s,(r+1)/rows,(c+1)/nc),e=P(s,(r+1)/rows,c/nc),col=K(PALHA[(r+c)%3],.92+R()*.12);
      g.quad(a,b,d,e,col,[0,y0-3,0]);if(r===0){const dn=[0,-.35,0];g.quad(a,b,add(b,dn),add(a,dn),K(col,.75),[0,y0,0]);g.quad(add(a,dn),add(b,dn),[b[0]*.92,y0-.3,b[2]*.92],[a[0]*.92,y0-.3,a[2]*.92],K(col,.55),[0,y0+3,0])}}}
  prism(g,[-rx-.1,yr+.05,0],[rx+.1,yr+.05,0],.22,.22,6,K(PALHA[1],.8))}
// capela: pequena, caiada, telhado de ardósia, campanário de empena na frente com sino e cruz
function capela(g,o){o=o||{};const L=4.4,D=6.6,H=3.4,yr=H+2.6,C0=[0,H/2,0];
  g.at(0,0,0,Math.PI/2,()=>{parede(g,-D/2,D/2,L/2,H,C0,{seed:12,tar:.3});parede(g,-D/2,D/2,-L/2,H,C0,{seed:13,tar:.3});telhado(g,D,L,H,yr,.3,ARDOSIA,{rows:6,seed:9})});
  parede(g,-L/2,L/2,D/2,H,C0,{seed:14,tar:.3});parede(g,-L/2,L/2,-D/2,H,C0,{seed:15,tar:.3});
  g.tri([-L/2,H,D/2],[L/2,H,D/2],[0,yr,D/2],CAL,C0);g.tri([-L/2,H,-D/2],[L/2,H,-D/2],[0,yr,-D/2],CAL,C0);
  // porta em arco (o arco em degraus) e a rosácea
  const z=D/2+.03;g.quad([-.55,0,z],[.55,0,z],[.55,1.9,z],[-.55,1.9,z],MAD,C0);for(let i=0;i<5;i++){const a0=Math.PI*i/5,a1=Math.PI*(i+1)/5;g.tri([0,1.9,z],[Math.cos(a0)*.55,1.9+Math.sin(a0)*.5,z],[Math.cos(a1)*.55,1.9+Math.sin(a1)*.5,z],MAD,C0)}
  for(let i=0;i<8;i++){const a0=2*Math.PI*i/8,a1=2*Math.PI*(i+1)/8,c=[0,3.6,z+.01];g.tri(c,[Math.cos(a0)*.38,3.6+Math.sin(a0)*.38,z+.01],[Math.cos(a1)*.38,3.6+Math.sin(a1)*.38,z+.01],VIDRO,C0)}
  for(const x of [-1,1])g.at(x*L/2,0,0,x*Math.PI/2,()=>janela(g,0,1.4,0,.5,1.2,1,HEX(0x2a2e2a)));
  // campanário
  box(g,[0,yr+.55,D/2-.25],[.7,.75,.22],{top:K(CAL,.9),side:CAL,bot:CAL});g.quad([-.32,yr+.25,D/2-.02],[.32,yr+.25,D/2-.02],[.32,yr+.95,D/2-.02],[-.32,yr+.95,D/2-.02],VIDRO,[0,yr,0]);
  blob(g,[0,yr+.5,D/2-.24],[.2,.24,.2],HEX(0x7a6232),41,.1);box(g,[0,yr+1.38,D/2-.25],[.06,.42,.06],HEX(0x2a2a2c));box(g,[0,yr+1.5,D/2-.25],[.26,.06,.06],HEX(0x2a2a2c))}
// muro de tijolo da quinta, com capa de telha e seteiras; portão entre dois pilares de pedra
function muro(g,len,o){o=o||{};const H=o.H||2.2,R=rng(o.seed||17),n=Math.max(1,Math.round(len/1.5));
  for(let i=0;i<n;i++){const x0=-len/2+len*i/n,x1=-len/2+len*(i+1)/n,c=o.cal?CAL3[i%2]:TIJOLO[i%3],hh=o.ruina&&R()<.3?H*(.4+R()*.4):H;
    box(g,[(x0+x1)/2,hh/2,0],[(x1-x0)/2+.005,hh/2,.22],{top:o.cal?K(CAL3[1],.82):HEX(0x6e3a2c),side:K(c,.96+R()*.08),bot:c});
    if(hh===H)box(g,[(x0+x1)/2,H+.06,0],[(x1-x0)/2+.02,.06,.3],{top:HEX(0x5e3226),side:HEX(0x6e3a2c),bot:HEX(0x5e3226)});
    if(o.seteira&&hh>1.6&&i%2===0)for(const z of [.225,-.225])g.quad([(x0+x1)/2-.08,1.35,z],[(x0+x1)/2+.08,1.35,z],[(x0+x1)/2+.08,1.6,z],[(x0+x1)/2-.08,1.6,z],VIDRO,[(x0+x1)/2,1.4,0])}}
function portao(g,o){o=o||{};const W=o.W||3.2;for(const k of [-1,1]){box(g,[k*(W/2+.35),1.3,0],[.35,1.3,.35],PEDRA[0]);box(g,[k*(W/2+.35),2.68,0],[.42,.08,.42],PEDRA[2]);blob(g,[k*(W/2+.35),2.9,0],[.18,.18,.18],PEDRA[1],k+5,.15)}
  for(const k of [-1,1]){g.at(k*W/2,0,0,k*(o.aberto||.9),()=>{for(let i=0;i<6;i++){const x=-k*(.12+i*.26);box(g,[x,1.0,0],[.1,.95,.04],i%2?MAD:MAD2)}box(g,[-k*W*.4,.55,.06],[W*.4,.07,.03],HEX(0x4a3424));box(g,[-k*W*.4,1.6,.06],[W*.4,.07,.03],HEX(0x4a3424))})}}
// poço: aro de pedra, dois esteios, sarilho, telhadinho e o balde
function poco(g){const n=10,r=.75;for(let i=0;i<n;i++){const a=2*Math.PI*i/n;box(g,[Math.cos(a)*r,.42,Math.sin(a)*r],[.22,.42,.13],{top:PEDRA[2],side:PEDRA[i%2],bot:PEDRA[1]},-a+Math.PI/2)}
  for(let i=0;i<n;i++){const a0=2*Math.PI*i/n,a1=2*Math.PI*(i+1)/n,q=r-.12;g.tri([0,.3,0],[Math.cos(a0)*q,.3,Math.sin(a0)*q],[Math.cos(a1)*q,.3,Math.sin(a1)*q],HEX(0x1c2024))}
  for(const k of [-1,1])box(g,[k*.8,1.25,0],[.07,1.25,.07],MAD);prism(g,[-.85,1.6,0],[.85,1.6,0],.08,.08,6,MAD2);
  g.at(0,0,0,0,()=>{for(const s of [1,-1])g.quad([-1.05,2.35,s*.75],[1.05,2.35,s*.75],[1.05,2.85,0],[-1.05,2.85,0],TELHA[s>0?0:1],[0,2.2,0])});
  prism(g,[.1,1.5,0],[.1,.95,0],.01,.01,3,HEX(0x5a5040),false);prism(g,[.1,.95,0],[.1,.7,0],.13,.11,7,MAD2)}
// cerca de varas: esteios a cada 2 m e duas travessas; 'quebra' derruba algumas
function cerca(g,len,seed,quebra){const R=rng(seed||3),n=Math.max(1,Math.round(len/2));for(let i=0;i<=n;i++){const x=-len/2+len*i/n,lean=(R()-.5)*.15;prism(g,[x,-.1,0],[x+lean,1.15,(R()-.5)*.1],.06,.05,5,MAD2)}
  for(let i=0;i<n;i++){const x0=-len/2+len*i/n,x1=-len/2+len*(i+1)/n;for(const y of [.45,.95]){if(quebra&&R()<quebra){prism(g,[x0,y,0],[x1-.2,.06,.35],.045,.045,5,MAD);continue}prism(g,[x0,y,.06],[x1,y+(R()-.5)*.08,.06],.045,.045,5,MAD)}}}
// meda de feno e carroça virada
function meda(g,seed){const sd=seed||2,R=rng(sd),n=14,L=[[0,1.55],[.25,1.68],[.7,1.76],[1.2,1.72],[1.7,1.52],[2.15,1.18],[2.5,.78],[2.78,.4],[2.95,.12]],J=L.map(()=>{const A=[];for(let i=0;i<n;i++)A.push(1+(R()-.5)*.09);return A});
  const pt=(r,i)=>{const a=2*Math.PI*(i%n)/n+r*.07;return [Math.cos(a)*L[r][1]*J[r][i%n],L[r][0],Math.sin(a)*L[r][1]*J[r][i%n]]};
  for(let r=0;r<L.length-1;r++)for(let i=0;i<n;i++)g.quad(pt(r,i),pt(r,i+1),pt(r+1,i+1),pt(r+1,i),K(PALHA[(r*2+i)%3],.9+R()*.2),[0,L[r][0]+.1,0]);
  for(let i=0;i<n;i++)g.tri(pt(8,i),pt(8,i+1),[0,3.02,0],K(PALHA[i%3],1.05),[0,2.8,0]);
  // a palha solta ao pé, a vara do meio e as duas cordas com pedras que seguram a palha contra o vento
  for(let i=0;i<10;i++){const a=i*.628+R()*.3,r=1.62+R()*.25;blob(g,[Math.cos(a)*r,.07,Math.sin(a)*r],[.32,.09,.22],K(PALHA_C,.8+R()*.3),i+sd,.4)}
  prism(g,[0,2.9,0],[0,3.45,0],.05,.03,5,MAD);
  for(const a of [.5,2.1]){const c=Math.cos(a),s=Math.sin(a),Q=[[1.72,.5],[1.78,1.25],[1.34,2.05],[.52,2.82],[-.52,2.82],[-1.34,2.05],[-1.78,1.25],[-1.72,.5]];for(let k=0;k<Q.length-1;k++)viga(g,[Q[k][0]*c,Q[k][1],Q[k][0]*s],[Q[k+1][0]*c,Q[k+1][1],Q[k+1][0]*s],.03,.03,HEX(0x6e6250));
    for(const d of [-1,1])blob(g,[d*1.74*c,.38,d*1.74*s],[.13,.1,.12],PEDRA[1],7,.3)}}
function roda(g,c,r,ry,col){const n=12;g.at(c[0],c[1],c[2],ry,()=>{for(let i=0;i<n;i++){const a0=2*Math.PI*i/n,a1=2*Math.PI*(i+1)/n;prism(g,[0,Math.sin(a0)*r,Math.cos(a0)*r],[0,Math.sin(a1)*r,Math.cos(a1)*r],.05,.05,4,col,false)}
    for(let i=0;i<6;i++){const a=Math.PI*i/6;prism(g,[0,Math.sin(a)*r,Math.cos(a)*r],[0,-Math.sin(a)*r,-Math.cos(a)*r],.025,.025,4,col,false)}box(g,[0,0,0],[.12,.12,.12],K(col,.8))})}
function carroca(g){g.at(0,0,0,0,()=>{box(g,[0,.62,0],[1.0,.08,1.6],MAD2);for(const x of [-1,1])box(g,[x*.98,.88,0],[.04,.22,1.6],MAD);box(g,[0,.88,1.58],[1.0,.22,.04],MAD);
    roda(g,[-1.15,.62,-.2],.62,0,HEX(0x4a3a2a));roda(g,[1.05,.25,.6],.62,0,HEX(0x4a3a2a));
    for(const x of [-.5,.5])prism(g,[x,.55,1.6],[x*1.3,.05,3.6],.05,.04,5,MAD)})}
// pedras soltas e montes de entulho
function pedra(g,c,s,seed){const h=hash2(seed,3),r=[s,s*.6,s*(.8+h*.4)];if(s<.34||typeof ICO2==='undefined'||!ICO2.V){blob(g,c,r,PEDRA[seed%3],seed,.4);return}
  const R=rng(seed||1),V=ICO2.V.map(p=>{const k=1+(R()-.5)*.34;return [c[0]+p[0]*r[0]*k,c[1]+p[1]*r[1]*k,c[2]+p[2]*r[2]*k]});for(const f of ICO2.F){const a=V[f[0]],b=V[f[1]],d=V[f[2]];g.tri(a,b,d,K(PEDRA[(seed+(f[0]%2))%3],.86+.2*R()),c)}}
// a barricada da linha: duas fiadas de sacos de areia, cavalos de frisa (troncos em X com varas pontudas) à frente e
// caixotes e barril nas pontas. A primeira fiada fica em z = 1,2 (onde os infectados param e agarram)
function barricada(g){const R=rng(91),SA=[HEX(0xb89a68),HEX(0xa98d5e),HEX(0xa08458)];
  for(let row=0;row<2;row++)for(let x=-7.4;x<=7.4+1e-6;x+=.62){const xx=x+(row?.31:0);if(row&&xx>7.5)continue;blob(g,[xx,.13+row*.22,1.2+(R()-.5)*.06],[.33,.14,.21],SA[Math.floor(R()*3)],Math.floor(R()*999),.18,.1)}
  for(let x=-7;x<=7+1e-6;x+=2.4){const M=HEX(0x6a4426);prism(g,[x-.38,.0,.5-.38],[x+.38,.84,.5+.38],.05,.05,6,M);prism(g,[x-.38,.0,.5+.38],[x+.38,.84,.5-.38],.05,.05,6,M);
    prism(g,[x-.75,.52,.6],[x+.75,.52,.6],.05,.05,6,M);for(const z of [-.5,.5])prism(g,[x,.52,.6],[x+(R()-.5)*.2,.52+.55,.6+z],.025,.004,4,HEX(0x8a6a44))}
  box(g,[-8.6,.35,2.6],[.45,.35,.35],{top:HEX(0x8a6a40),side:HEX(0x7a5a34),bot:HEX(0x5a4024)});box(g,[-8.4,.95,2.5],[.35,.25,.3],{top:HEX(0x7e6038),side:HEX(0x6e5030),bot:HEX(0x5a4024)},.2);
  box(g,[8.7,.4,2.9],[.4,.4,.4],{top:HEX(0x8a6a40),side:HEX(0x7a5a34),bot:HEX(0x5a4024)},.4);prism(g,[7.6,0,3.1],[7.6,.8,3.1],.32,.32,12,HEX(0x6a4a2a));
  for(const y of [.15,.65])prism(g,[7.6,y,3.1],[7.6,y+.05,3.1],.335,.335,12,HEX(0x3a3632),false)}
// ================= FLANDRES E BRABANTE, 1815: construções, veículos do exército e vegetação da região =================
// As fazendas da região (Hougoumont, La Haye Sainte, Papelotte, Mont-Saint-Jean): tijolo vermelho ou caiado, rodapé de
// pedra azul (o calcário escuro da Bélgica) ou de alcatrão, cunhais de pedra clara, âncoras de ferro nas paredes, telhado
// íngreme de meia-água quebrada (a ponta da empena cortada por uma água pequena), de telha-canal vermelha, ardósia ou palha.
// Os veículos são os do exército de Wellington: carroção de víveres com toldo (a marca da seta larga, propriedade da Coroa),
// carro de munição e canhão de 9 libras da Artilharia Real (pintados de cinza-chumbo, ferragens pretas) e a carroça
// flamenga de grade que o comissariado alugava dos camponeses.
const HG_RY=28*Math.PI/180;
// v89: Hougoumont maior. O eixo leste-oeste da fazenda estica por trechos (de, até, quanto): o que fica entre eles não muda de
// forma (os prédios, o jardim baixo, a brecha da sebe com a sua peça, o muro de leste); o resto do jardim e o pomar crescem
const HG_U=[[44,54,3.4],[72,106,1.676],[118,1e9,1.8]],hgU=u=>{let m=u;for(const z of HG_U)if(u>z[0])m+=(Math.min(u,z[1])-z[0])*(z[2]-1);return m};   // v80: o eixo de Hougoumont (girado 28° do norte, como os prédios de hoje)
const TJ=[HEX(0x86432f),HEX(0x7a3c2b),HEX(0x914b36),HEX(0x804130)],AZ=HEX(0x585e66),AZ2=HEX(0x4c5259),CALC=HEX(0xb9b2a2),FER=HEX(0x232120),
  ARD=[HEX(0x3b4048),HEX(0x434851),HEX(0x353a41)],PAN=[HEX(0x7a4330),HEX(0x713f2d),HEX(0x834833)],PAL2=[HEX(0x6a5f4a),HEX(0x615744),HEX(0x72664f)],
  CAL3=[HEX(0xd8d1bf),HEX(0xcfc8b5)],CINZA=HEX(0x7c8287),CINZA2=HEX(0x6d7378),MADF=[HEX(0x6f5a44),HEX(0x65513d),HEX(0x7a644b)],LONA=HEX(0xd2c9b2),PINHO=HEX(0x9a7c55);
// ---------- parede: um plano de A a B ([x, z] no chão), do pé (v0, abaixo do chão, para o relevo) até o topo top(u) (reto ou
// empena). Células de tijolo (ou cal) com a cor variando de leve, sujeira subindo do chão e o rodapé de pedra azul saliente.
// Devolve o quadro da parede: P(u, v, e) dá o ponto a u metros de A, altura v, afastado e para fora
function paredeF(g,A,B,h,ref,o){o=o||{};const L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,top=o.top||(()=>h),cor=o.cor||TJ,v0=o.v0===undefined?-.5:o.v0,furos=o.furos||[],esp=o.esp||0,cw=o.cw||.75;
  let nx=uz,nz=-ux;const mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2;if((mx-ref[0])*nx+(mz-ref[2])*nz<0){nx=-nx;nz=-nz}
  const P=(u,v,e)=>[A[0]+ux*u+nx*(e||0),v,A[1]+uz*u+nz*(e||0)],IN=(u,v)=>P(u,v,-1-esp),OUT=(u,v)=>P(u,v,1),W={P,L,IN,n:[nx,0,nz],furos,esp};
  const nu=Math.max(1,Math.round(L/cw)),dv=o.ch||.6,dirt=HEX(0x5a4a38),us=[L/2],din=o.dentro||HEX(0xb9ae98);for(let i=0;i<=nu;i++)us.push(L*i/nu);furos.forEach(f=>us.push(f[0],f[1]));(o.quebras||[]).forEach(u=>us.push(u));
  const U=us.filter(u=>u>=-1e-6&&u<=L+1e-6).sort((a,b)=>a-b),ph=o.plinto===0?0:(o.plinto||.5),pc=o.pcor||AZ;
  for(let i=0;i<U.length-1;i++){const ua=U[i],ub=U[i+1];if(ub-ua<1e-4)continue;const m=(ua+ub)/2,ta=top(ua+1e-5),tb=top(ub-1e-5),ci=Math.round(m/cw);let segs=[[v0,1e9]],porta=false;
    for(const f of furos)if(f[0]<m&&f[1]>m){if(f[2]<ph)porta=true;segs=segs.reduce((r,q)=>{if(f[2]>q[0])r.push([q[0],Math.min(q[1],f[2])]);if(f[3]<q[1])r.push([Math.max(q[0],f[3]),q[1]]);return r},[]).filter(q=>q[1]>q[0]+1e-6)}
    for(const sg of segs){for(let v=sg[0];v<Math.min(sg[1],Math.max(ta,tb))-1e-6;v+=dv){const v1=Math.min(v+dv,sg[1]),va=Math.min(v1,ta),vb=Math.min(v1,tb);if(va<=v&&vb<=v)continue;
        const hh=hash2(ci*7+(o.seed||0)*13,Math.round(v*10)+31);let c=K(mix(cor[0],cor[Math.floor(hh*cor.length)%cor.length],.5),.96+.07*hash2(ci*3+(o.seed||0),Math.round(v*7)));if(v<1.2)c=mix(c,dirt,.28*(1-Math.max(0,v)/1.2));
        g.quad(P(ua,v),P(ub,v),P(ub,Math.max(v,vb)),P(ua,Math.max(v,va)),c,IN(m,v+dv/2))}
      // o lado de dentro (reboco), num pano só por troço
      if(esp){const s0=Math.max(sg[0],0),sa=Math.min(sg[1],ta),sb=Math.min(sg[1],tb);if(sa>s0||sb>s0)g.quad(P(ua,s0,-esp),P(ub,s0,-esp),P(ub,Math.max(s0,sb),-esp),P(ua,Math.max(s0,sa),-esp),K(din,.95+.07*hash2(ci,Math.round(s0*3))),OUT(m,s0+1))}}
    if(esp&&o.capa!==0)g.quad(P(ua,ta,0),P(ub,tb,0),P(ub,tb,-esp),P(ua,ta,-esp),K(din,.8),P(m,-5,-esp/2));
    if(ph&&!porta){g.quad(P(ua,v0,.035),P(ub,v0,.035),P(ub,ph,.035),P(ua,ph,.035),pc,IN(m,0));g.quad(P(ua,ph,.035),P(ub,ph,.035),P(ub,ph,0),P(ua,ph,0),K(pc,1.15),IN(m,ph-1))}}
  // as ombreiras, a verga e o peitoril de cada vão, na espessura da parede
  if(esp)for(const f of furos){const c=K(din,.86),a0=Math.max(f[2],0);for(const u of [f[0],f[1]])g.quad(P(u,a0,.035),P(u,a0,-esp),P(u,f[3],-esp),P(u,f[3],.035),c,P(u===f[0]?u-1:u+1,1,-esp/2));
    g.quad(P(f[0],f[3],0),P(f[1],f[3],0),P(f[1],f[3],-esp),P(f[0],f[3],-esp),K(c,.8),P((f[0]+f[1])/2,f[3]+1,-esp/2));g.quad(P(f[0],Math.max(f[2],.02),.035),P(f[1],Math.max(f[2],.02),.035),P(f[1],Math.max(f[2],.02),-esp),P(f[0],Math.max(f[2],.02),-esp),f[2]>0?c:AZ2,P((f[0]+f[1])/2,f[2]-1,-esp/2))}
  return W}
// abertura na parede (porta, janela, porta de carro): o vão escuro um pouco para dentro, moldura de pedra (ou tijolo) e, se
// houver, o arco em cima (rise = flecha do arco). folhas: 'porta' (tábuas), 'portadas' (duas abertas), 'aberta' (uma folha
// virada para fora)
function vao(g,W,u,v,w,h,o){o=o||{};const rise=o.arco||0,fr=o.mold===undefined?.12:o.mold,fc=o.mcor||AZ,n=rise?6:1,P=W.P,ref=(uu,vv)=>W.IN(uu,vv);
  const topY=t=>v+h+(rise?rise*Math.sin(Math.PI*t):0),X=t=>u-w/2+w*t;
  // o vão
  if(!o.aberto)for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n;g.quad(P(X(t0),v,.012),P(X(t1),v,.012),P(X(t1),topY(t1),.012),P(X(t0),topY(t0),.012),o.fundo||HEX(0x1d1e20),ref(u,v+h/2))}
  if(o.folha==='porta'){const k=Math.max(2,Math.round(w/.16));for(let i=0;i<k;i++){const t0=i/k,t1=(i+1)/k;g.quad(P(X(t0),v,.02),P(X(t1),v,.02),P(X(t1),Math.min(topY(t1),topY(t0)),.02),P(X(t0),Math.min(topY(t1),topY(t0)),.02),K(o.fcor||HEX(0x4e3a2a),i%2?.92:1.04),ref(u,v+h/2))}}
  // moldura: ombreiras, soleira/peitoril e verga (ou o arco em aduelas)
  if(fr>0){for(const s of [-1,1]){const x0=u+s*w/2,x1=u+s*(w/2+fr);g.quad(P(x0,v,.03),P(x1,v,.03),P(x1,v+h,.03),P(x0,v+h,.03),fc,ref(u,v+h/2))}
    g.quad(P(u-w/2-fr,v-(o.peit?.08:0),.045),P(u+w/2+fr,v-(o.peit?.08:0),.045),P(u+w/2+fr,v,.045),P(u-w/2-fr,v,.045),K(fc,1.1),ref(u,v));
    if(o.peit)g.quad(P(u-w/2-fr,v,.045),P(u+w/2+fr,v,.045),P(u+w/2+fr,v,0),P(u-w/2-fr,v,0),K(fc,1.2),ref(u,v-1));
    if(rise){for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,a=[X(t0),topY(t0)],b=[X(t1),topY(t1)],ex=(t,k)=>[u+(X(t)-u)*(1+fr*2/w*k),v+h+(topY(t)-v-h)*(1+.5*k)+fr*k];
        const c0=ex(t0,1),c1=ex(t1,1);g.quad(P(a[0],a[1],.03),P(b[0],b[1],.03),P(c1[0],c1[1],.03),P(c0[0],c0[1],.03),K(fc,i%2?.94:1.04),ref(u,v+h))}}
    else g.quad(P(u-w/2-fr,v+h,.03),P(u+w/2+fr,v+h,.03),P(u+w/2+fr,v+h+fr*1.2,.03),P(u-w/2-fr,v+h+fr*1.2,.03),fc,ref(u,v+h))}
  if(o.folha==='portadas')for(const s of [-1,1]){const x0=u+s*(w/2+fr),x1=u+s*(w/2+fr+w*.5);g.quad(P(x0,v,.05),P(x1,v,.05),P(x1,v+h,.05),P(x0,v+h,.05),o.pcor||HEX(0x3d5a40),ref(u,v+h/2))}
  // folha de porta grande aberta: gira na dobradiça (o lado +) e sai da parede
  if(o.folha==='aberta'||o.folha==='duas')for(const sd of (o.folha==='duas'?[1,-1]:[o.lado||1])){const hx=u+sd*w/2,ang=o.ang||1.2,L=o.lw||w/2,nx=W.n[0],nz=W.n[2],T=sub(P(hx-sd,0),P(hx,0)),k=Math.max(2,Math.round(L/.18));
    for(let i=0;i<k;i++){const a=i/k*L,b=(i+1)/k*L,pt=q=>add(P(hx,v,.06),add(mul(T,q*Math.cos(ang)),[nx*q*Math.sin(ang),0,nz*q*Math.sin(ang)])),pa=pt(a),pb=pt(b),c=K(o.fcor||HEX(0x4e3a2a),i%2?.9:1.04);
      g.quad(pa,pb,add(pb,[0,h,0]),add(pa,[0,h,0]),c,add(pa,[-nx-T[0]*.3,0,-nz-T[2]*.3]))}}}
// âncoras de ferro (as pontas das vigas presas por fora da parede): um ferro em S ou uma barra em cruz
function ancora(g,W,u,v,tipo){const P=W.P,r=W.IN(u,v),e=.03,s=.22;if(tipo==='x'){g.quad(P(u-s,v-s,e),P(u-s+.05,v-s,e),P(u+s,v+s,e),P(u+s-.05,v+s,e),FER,r);g.quad(P(u+s,v-s,e+.002),P(u+s-.05,v-s,e+.002),P(u-s,v+s,e+.002),P(u-s+.05,v+s,e+.002),FER,r)}
  else{g.quad(P(u-.025,v-s,e),P(u+.025,v-s,e),P(u+.025,v+s,e),P(u-.025,v+s,e),FER,r);g.quad(P(u-.08,v+s-.05,e),P(u+.025,v+s-.05,e),P(u+.025,v+s,e),P(u-.08,v+s,e),FER,r);g.quad(P(u-.025,v-s,e),P(u+.08,v-s,e),P(u+.08,v-s+.05,e),P(u-.025,v-s+.05,e),FER,r)}}
// cunhais: blocos de pedra clara nas quinas, alternando o lado longo
function cunhal(g,c,h,ry,v0){g.at(c[0],0,c[1],ry,()=>{for(let i=0,v=v0||.5;v<h-.05;i++,v+=.34){const L=i%2?.42:.26;box(g,[L/2-.015,v+.15,-.015],[L/2,.15,.02],CALC);box(g,[-.015,v+.15,L/2-.015],[.02,.15,L/2],CALC)}})}
// contraforte de tijolo com o topo inclinado
function contraforte(g,W,u,h,d,w){const P=W.P,n=W.n,s=[[-w/2,0],[w/2,0]];const p=(uu,vv,e)=>P(uu,vv,e),c=TJ[1],r=W.IN(u,h/2);
  g.quad(p(u-w/2,-.4,d),p(u+w/2,-.4,d),p(u+w/2,h-d*.8,d),p(u-w/2,h-d*.8,d),c,r);
  for(const k of [-1,1])g.quad(p(u+k*w/2,-.4,0),p(u+k*w/2,-.4,d),p(u+k*w/2,h-d*.8,d),p(u+k*w/2,h,0),K(c,.9),W.IN(u-k,h/2));
  g.quad(p(u-w/2,h-d*.8,d),p(u+w/2,h-d*.8,d),p(u+w/2,h,0),p(u-w/2,h,0),AZ,r)}
// ---------- telhado sobre um retângulo L (em x) × D (em z): beiral na altura h, cumeeira em yr, beiral saindo 'ov'.
// tipo 'duas' (empenas inteiras), 'meia' (meia-água quebrada: a partir de hq a ponta vira uma água pequena), 'quatro'.
// mat: 'telha' (fiadas com o degrau de cada fiada e ondas leves), 'ardosia' (fiadas finas), 'palha' (grossa, fiadas largas,
// beiral arredondado). falta(s, t, x): tira pedaços (a casa queimada)
function telhadoF(g,L,D,h,yr,ov,o){o=o||{};const mat=o.mat||'telha',k=(yr-h)/(D/2),ye=h-ov*k,hz=D/2+ov,hx0=L/2+(o.ovx===undefined?ov*.6:o.ovx),R=rng(o.seed||5);
  const hq=o.tipo==='duas'?yr:o.tipo==='quatro'?ye:(o.hq||h+(yr-h)*.6),th=(hq-ye)/(yr-ye),xr=o.tipo==='duas'?hx0:Math.max(.3,hx0-(yr-hq)/k*(o.tipo==='quatro'?1:1));
  const nr=o.rows||(mat==='palha'?9:mat==='ardosia'?14:11),lip=mat==='palha'?.08:mat==='ardosia'?.018:.04,TH=mat==='palha'?.38:.13,cols=mat==='palha'?PAL2:mat==='ardosia'?ARD:PAN;
  const xe=t=>t<=th?hx0:hx0+(xr-hx0)*(t-th)/(1-th),Y=t=>ye+(yr-ye)*t,Z=t=>hz*(1-t),ctr=[0,h-2,0];
  const rowT=r=>r/nr,tone=[];for(let r=0;r<nr;r++)tone.push(.93+.1*R());
  // as duas águas principais
  for(const s of [1,-1]){const nn=nrm([0,1,s*k]);
    for(let r=0;r<nr;r++){const t0=rowT(r),t1=rowT(r+1),nc=Math.max(2,Math.round(2*xe(t0)/(mat==='palha'?.6:.45)));
      for(let c=0;c<nc;c++){const u0=c/nc,u1=(c+1)/nc,x00=-xe(t0)+2*xe(t0)*u0,x01=-xe(t0)+2*xe(t0)*u1,x10=-xe(t1)+2*xe(t1)*u0,x11=-xe(t1)+2*xe(t1)*u1,xm=(x00+x01)/2;
        if(o.falta&&o.falta(s,t0,xm))continue;
        let col=K(cols[(r+(mat==='telha'?0:c))%cols.length],tone[r]*(mat==='telha'?(c%2?.965:1.03):mat==='palha'?.93+.12*noise(xm*1.3,r*2.3+s*7):.97+.06*hash2(c,r)));
        if(mat==='palha'&&r===nr-1)col=K(col,.9);
        const a=[x00,Y(t0),s*Z(t0)],b=[x01,Y(t0),s*Z(t0)],cc=[x11,Y(t1),s*Z(t1)],d=[x10,Y(t1),s*Z(t1)],L0=mul(nn,lip),A=add(a,L0),B2=add(b,L0);
        g.quad(A,B2,cc,d,col,ctr);g.quad(a,b,B2,A,K(col,mat==='palha'?.7:.76),[xm,Y(t0)-1,s*Z(t0)*.5]);
        // o lado de baixo (só nas beiradas aparece)
        g.quad(add(a,mul(nn,-TH)),add(b,mul(nn,-TH)),add(cc,mul(nn,-TH)),add(d,mul(nn,-TH)),K(cols[1],.45),[xm,Y(t0)+5,s*Z(t0)])}
      // cabeceiras das águas nas empenas (tipo 'duas' ou abaixo de hq)
      if(t0<th+1e-6||o.tipo==='duas')for(const e of [-1,1]){const tt1=o.tipo==='duas'?rowT(r+1):Math.min(rowT(r+1),th);if(tt1<=t0)continue;const p0=[e*xe(t0),Y(t0),s*Z(t0)],p1=[e*xe(tt1),Y(tt1),s*Z(tt1)];
        g.quad(add(p0,mul(nn,lip)),p1,add(p1,mul(nn,-TH)),add(p0,mul(nn,-TH)),K(cols[1],.55),[0,Y(t0),s*Z(t0)])}}
    // testeira do beiral
    if(mat==='palha'){const a=[-xe(0),ye,s*hz],b=[xe(0),ye,s*hz];g.quad(add(a,mul(nn,lip)),add(b,mul(nn,lip)),add(b,[0,-TH,0]),add(a,[0,-TH,0]),K(cols[2],.7),[0,ye,0])}}
  // as águas pequenas das pontas (meia-água e quatro águas)
  if(o.tipo!=='duas')for(const e of [-1,1]){const nn=nrm([e*k,1,0]);
    for(let r=0;r<nr;r++){const t0=rowT(r),t1=rowT(r+1);if(t1<=th+1e-6)continue;const ta=Math.max(t0,th),nc=mat==='palha'?3:Math.max(2,Math.round(2*Z(ta)/.45));
      for(let c=0;c<nc;c++){const u0=c/nc,u1=(c+1)/nc,za0=-Z(ta)+2*Z(ta)*u0,za1=-Z(ta)+2*Z(ta)*u1,zb0=-Z(t1)+2*Z(t1)*u0,zb1=-Z(t1)+2*Z(t1)*u1,col=K(cols[(r+c)%cols.length],tone[r]*(.97+.06*hash2(c,r+9)));
        if(o.falta&&o.falta(e*2,ta,e*xe(ta)))continue;
        const a=[e*xe(ta),Y(ta),za0],b=[e*xe(ta),Y(ta),za1],cc=[e*xe(t1),Y(t1),zb1],d=[e*xe(t1),Y(t1),zb0],L0=mul(nn,lip);
        g.quad(add(a,L0),add(b,L0),cc,d,col,ctr);g.quad(a,b,add(b,L0),add(a,L0),K(col,.62),[e*xe(ta)*.5,Y(ta)-1,0]);g.quad(add(a,mul(nn,-TH)),add(b,mul(nn,-TH)),add(cc,mul(nn,-TH)),add(d,mul(nn,-TH)),K(cols[1],.45),[e*xe(ta),Y(ta)+5,0])}}
    // espigões (as quinas das águas pequenas) e, na palha, a testeira
    for(const s of [-1,1])prism(g,[e*xe(th),Y(th)+lip,s*Z(th)],[e*xr,yr+lip,0],mat==='palha'?.13:.07,mat==='palha'?.13:.07,5,K(cols[0],mat==='palha'?.82:.78))
    if(th>.01&&mat!=='palha'){const a=[e*xe(th),Y(th),-Z(th)],b=[e*xe(th),Y(th),Z(th)];g.quad(add(a,mul(nn,lip)),add(b,mul(nn,lip)),add(b,mul(nn,-TH)),add(a,mul(nn,-TH)),K(cols[1],.55),[0,Y(th),0])}}
  // cumeeira
  prism(g,[-xr-.05,yr+lip*.6,0],[xr+.05,yr+lip*.6,0],mat==='palha'?.24:mat==='ardosia'?.07:.11,mat==='palha'?.24:mat==='ardosia'?.07:.11,mat==='palha'?7:5,K(cols[0],mat==='palha'?.78:.72));
  return {k,ye,hq,th,xr,Y,Z,xe}}
// empena até o telhado: o topo segue a água (t = 1 − |z|/(D/2)) e para em hq na meia-água
function topoEmpena(h,yr,D,hq,cap){const k=(yr-h)/(D/2);return u=>Math.min(cap,h+k*(D/2-Math.abs(u-D/2)))}

// ---------- interiores: móveis e despojos (o que se pode levar fica em cima das mesas e no chão)
const REBOCO=HEX(0xb9ae98);
function mesa(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{box(g,[0,.74,0],[.7,.03,.4],MADF[2]);for(const x of [-.62,.62])for(const z of [-.32,.32])box(g,[x,.36,z],[.035,.36,.035],MADF[1]);
  for(const z of [-.62,.62]){box(g,[0,.42,z],[.65,.025,.13],MADF[0]);for(const x of [-.55,.55])box(g,[x,.2,z],[.03,.2,.1],MADF[1])}})}
function cama(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{box(g,[0,.3,0],[.45,.08,.95],MADF[1]);box(g,[0,.42,.05],[.42,.07,.85],HEX(0xb9ae95));box(g,[0,.52,-.72],[.3,.05,.16],HEX(0xd6cfbd));box(g,[0,.55,-.95],[.47,.4,.04],MADF[0]);
  for(const x of [-.42,.42])for(const z of [-.9,.9])box(g,[x,.15,z],[.04,.15,.04],MADF[0])})}
function armario(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{box(g,[0,.85,0],[.55,.85,.22],{top:MADF[0],side:MADF[1],bot:MADF[0]});for(const x of [-.27,.27])box(g,[x,.9,.225],[.24,.7,.01],MADF[2]);box(g,[0,1.72,0],[.6,.04,.26],MADF[0])})}
function lareira(g,c,ry,hh){g.at(c[0],c[1],c[2],ry||0,()=>{for(const x of [-.6,.6])box(g,[x,.55,.2],[.14,.55,.2],TJ[1]);box(g,[0,1.2,.22],[.78,.12,.24],AZ);box(g,[0,1.32+(hh-1.32)/2,.14],[.5,(hh-1.32)/2,.14],CAL3[1]);
  g.quad([-.46,0,.02],[.46,0,.02],[.46,1.08,.02],[-.46,1.08,.02],HEX(0x1a1817),[0,.5,1]);blob(g,[0,.1,.2],[.3,.1,.14],HEX(0x2a2624),5,.3);box(g,[0,.02,.45],[.8,.02,.25],AZ2)})}
function saco(g,c,seed){const sd=seed||3,S=HEX(0xb5a27a),L=[[0,.12],[.05,.195],[.15,.235],[.26,.22],[.34,.15],[.385,.066],[.402,.066],[.425,.088],[.455,.07]];
  torno(g,[c[0],c[1],c[2]],L,9,(r,i)=>K(S,(r>=7?.62:r>=5?.8:.92)+.13*hash2(i+sd,r*3)-(i%3===0?.06:0)),{fundo:1,tampa:1,bico:-.035,jit:.011,seed:sd,giro:sd*.7});
  prism(g,[c[0],c[1]+.383,c[2]],[c[0],c[1]+.402,c[2]],.08,.08,7,HEX(0x5a4a34),false)}
function banco(g,c,ry,w){w=w||.8;g.at(c[0],c[1],c[2],ry||0,()=>{for(const z of [-.075,.075])box(g,[0,.42,z],[w,.022,.066],K(MADF[0],z>0?1:.93));for(const x of [-w+.12,w-.12]){box(g,[x,.2,0],[.028,.2,.12],MADF[1]);box(g,[x,.36,0],[.05,.02,.13],MADF[2])}box(g,[0,.17,0],[w-.12,.02,.022],MADF[1])})}
function pisoG(g,x0,x1,z0,z1,cores,s){s=s||.5;for(let x=x0;x<x1-1e-6;x+=s)for(let z=z0;z<z1-1e-6;z+=s){const xa=Math.min(x+s,x1),za=Math.min(z+s,z1);
    g.quad([x,.03,z],[xa,.03,z],[xa,.03,za],[x,.03,za],K(cores[(Math.round(x/s)+Math.round(z/s))&1],.95+.08*hash2(Math.round(x*4),Math.round(z*4))))}}
function cadeira(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{box(g,[0,.44,0],[.2,.02,.2],MADF[2]);for(const x of [-.17,.17])for(const z of [-.17,.17])box(g,[x,.21,z],[.022,.21,.022],MADF[1]);for(const x of [-.17,.17])box(g,[x,.7,-.18],[.022,.26,.02],MADF[1]);box(g,[0,.82,-.18],[.19,.07,.015],MADF[0]);box(g,[0,.62,-.18],[.19,.03,.015],MADF[0])})}
function tapete(g,c,w,d,cor){const k=cor||HEX(0x6a2f2a),y=c[1]+.012;g.quad([c[0]-w,y,c[2]-d],[c[0]+w,y,c[2]-d],[c[0]+w,y,c[2]+d],[c[0]-w,y,c[2]+d],k);g.quad([c[0]-w*.78,y+.004,c[2]-d*.7],[c[0]+w*.78,y+.004,c[2]-d*.7],[c[0]+w*.78,y+.004,c[2]+d*.7],[c[0]-w*.78,y+.004,c[2]+d*.7],mix(k,HEX(0xb9a070),.45));
  g.quad([c[0]-w*.45,y+.008,c[2]-d*.4],[c[0]+w*.45,y+.008,c[2]-d*.4],[c[0]+w*.45,y+.008,c[2]+d*.4],[c[0]-w*.45,y+.008,c[2]+d*.4],K(k,.8))}
// prateleira de parede com potes e pratos; a mesa posta (pratos, pão e caneca)
function prateleira(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{for(const y of [1.15,1.6]){box(g,[0,y,.1],[.6,.02,.12],MADF[0]);for(let i=0;i<4;i++){const x=-.45+i*.3,t=(i+Math.round(y*10))%3;if(t===0)prism(g,[x,y+.02,.1],[x,y+.2,.1],.06,.045,6,HEX(0x8a5a3c));else if(t===1)box(g,[x,y+.1,.1],[.07,.08,.06],HEX(0xb9b2a2));else prism(g,[x,y+.02,.1],[x,y+.035,.1],.085,.085,7,HEX(0xc9c2ae))}}for(const x of [-.55,.55])box(g,[x,1.38,.02],[.02,.3,.02],MADF[1])})}
function mesaPosta(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{for(const q of [[-.4,.15],[.35,-.12]])prism(g,[q[0],.775,q[1]],[q[0],.785,q[1]],.1,.1,7,HEX(0xc9c2ae));blob(g,[0,.82,.05],[.13,.06,.09],HEX(0xa9793f),7,.2);prism(g,[.5,.775,.2],[.5,.88,.2],.04,.045,6,HEX(0x7a7468));box(g,[-.1,.78,-.25],[.14,.008,.02],HEX(0x8a8a8a))})}
// do acampamento: o caldeirão pendurado num tripé sobre a fogueira, o banquinho de três pés e o tronco de sentar
function caldeirao(g){const F2=HEX(0x1e1c1b),top=[0,1.55,0];for(let i=0;i<3;i++){const a=i*2.094+.4;prism(g,[Math.cos(a)*.75,0,Math.sin(a)*.75],top,.035,.028,5,MADF[1],false)}
  prism(g,top,[0,.92,0],.008,.008,3,FER,false);const n=9,L=[[.5,.14],[.56,.2],[.7,.235],[.84,.23],[.9,.2]];for(let r=0;r<L.length-1;r++)for(let i=0;i<n;i++){const a0=2*Math.PI*i/n,a1=2*Math.PI*(i+1)/n,y0=L[r][0],y1=L[r+1][0],r0=L[r][1],r1=L[r+1][1];
      g.quad([Math.cos(a0)*r0,y0,Math.sin(a0)*r0],[Math.cos(a1)*r0,y0,Math.sin(a1)*r0],[Math.cos(a1)*r1,y1,Math.sin(a1)*r1],[Math.cos(a0)*r1,y1,Math.sin(a0)*r1],K(F2,.9+.25*((i+r)%2)),[0,y0+.1,0])}
  for(let i=1;i<n-1;i++){g.tri([.14,.5,0],[Math.cos(2*Math.PI*i/n)*.14,.5,Math.sin(2*Math.PI*i/n)*.14],[Math.cos(2*Math.PI*(i+1)/n)*.14,.5,Math.sin(2*Math.PI*(i+1)/n)*.14],F2,[0,.7,0]);
    g.tri([.19,.86,0],[Math.cos(2*Math.PI*i/n)*.19,.86,Math.sin(2*Math.PI*i/n)*.19],[Math.cos(2*Math.PI*(i+1)/n)*.19,.86,Math.sin(2*Math.PI*(i+1)/n)*.19],HEX(0x6a5a3a),[0,0,0])}
  for(const s of [-1,1])prism(g,[s*.2,.9,0],[0,.98,0],.008,.008,3,FER,false)}
function banquinho(g){prism(g,[0,.4,0],[0,.45,0],.19,.19,8,MADF[2]);for(let i=0;i<3;i++){const a=i*2.094;prism(g,[Math.cos(a)*.17,0,Math.sin(a)*.17],[Math.cos(a)*.1,.4,Math.sin(a)*.1],.025,.022,5,MADF[1],false)}}
function tronco(g,len,seed){const R=rng(seed||3),n=9,h=len/2,X=[-h,-h*.35,h*.3,h],Y=X.map((x,k)=>.17+(k===1||k===2?(R()-.5)*.03:0)),RR=X.map(()=>.165+(R()-.5)*.03);
  for(let k=0;k<3;k++)prism(g,[X[k],Y[k],0],[X[k+1],Y[k+1],0],RR[k],RR[k+1],n,BARK2,false,j=>K(BARK,.8+.16*((j+k)%3)));
  // os topos serrados (o alburno claro e o cerne) e o toco de um galho
  for(const s of [0,3]){const d=s?1:-1,x=X[s];prism(g,[x-d*.004,Y[s],0],[x+d*.003,Y[s],0],RR[s]*.99,RR[s]*.9,n,HEX(0xb89a68),true);prism(g,[x+d*.003,Y[s],0],[x+d*.007,Y[s],0],RR[s]*.5,RR[s]*.44,7,HEX(0x8a6a44),true)}
  const xg=(R()-.5)*len*.5;prism(g,[xg,.2,.05],[xg+.05,.37,.13],.05,.035,6,BARK2,true,j=>K(BARK,.85+.1*(j%2)))}
// a folha de uma porta, à parte (para abrir e fechar no jogo): a dobradiça fica na origem e a folha vai para +x
function folhaPorta(g,w,h,cor){const k=Math.max(3,Math.round(w/.18)),c0=cor||HEX(0x3f5a3f);for(let i=0;i<k;i++){const a=i/k*w,b=(i+1)/k*w,c=K(c0,i%2?.9:1.04);for(const z of [-.025,.025])g.quad([a,0,z],[b,0,z],[b,h,z],[a,h,z],c,[a,h/2,-z*9])}
  g.quad([0,h,-.025],[w,h,-.025],[w,h,.025],[0,h,.025],K(c0,.8));g.quad([w,0,-.025],[w,0,.025],[w,h,.025],[w,h,-.025],K(c0,.75),[0,1,0]);for(const y of [.3,h-.35])for(const z of [-.032,.032])g.quad([.03,y,z],[w-.03,y,z],[w-.03,y+.09,z],[.03,y+.09,z],FER,[w/2,y,-z*9]);box(g,[w-.09,h*.5,.045],[.02,.05,.02],FER)}
const CUN=[[1,1,Math.PI],[1,-1,-Math.PI/2],[-1,1,Math.PI/2],[-1,-1,0]];
// ---------- CASAS com interior. As paredes têm espessura e as portas são vãos de verdade (a folha aberta para fora); dentro
// há chão, divisória, lareira e móveis. O telhado (com a chaminé e, na estalagem, o sobrado) vai para outra malha (gr): o
// jogo esconde-a quando alguém entra. Vãos: portas [parede, fração, largura, altura]; janelas [parede, fração, altura do
// peitoril]; paredes: 0 frente (+z), 1 trás, 2 direita (+x), 3 esquerda. Devolve as medidas (para a colisão no jogo)
function casaV(g,o,gr){o=o||{};gr=gr||g;const L=o.L||8.5,D=o.D||5.2,h=o.H||2.6,k=o.k||1.15,yr=h+D/2*k,C0=[0,h/2,0],R=rng(o.seed||21),cor=o.cor||CAL3,cal=cor===CAL3,E=.28,ru=!!o.ruina,mat=o.mat||'telha',
    tipo=o.tipo||'meia',PH=1.98,PW=.95,pcor=o.pcor||(cal?HEX(0x2b2826):AZ),hq=h+(yr-h)*.62,cap=tipo==='meia'?hq+.15:99,deg=o.degraus?.5:0;
  const portas=o.portas||[[0,.4]],jan=o.janelas||[[0,.14],[0,.66],[0,.86],[1,.3],[1,.7]],A=[[-L/2,D/2],[L/2,D/2],[L/2,-D/2],[-L/2,-D/2]],WD=[[A[0],A[1]],[A[2],A[3]],[A[1],A[2]],[A[3],A[0]]],WL=[L,L,D,D];
  const gab=u=>{const t=D/2-Math.abs(u-D/2);return deg?Math.min(yr+.5,h+k*(Math.floor(t/deg+1e-6)+1)*deg+.1):Math.min(cap,h+k*t)},ruTop=u=>u>L*.42?h*(.45+.35*hash2(Math.round(u*2.5),3)):h,W=[];
  for(let w=0;w<4;w++){const fu=portas.filter(p=>p[0]===w).map(p=>[p[1]*WL[w]-(p[2]||PW)/2,p[1]*WL[w]+(p[2]||PW)/2,0,p[3]||PH]),q=[];if(deg&&w>1)for(let u=deg;u<D-1e-6;u+=deg)q.push(u);
    W.push(paredeF(g,WD[w][0],WD[w][1],h,C0,{cor,pcor,plinto:cal?.5:.45,esp:E,seed:w+1+(o.seed||0),furos:fu,quebras:q,top:w>1?gab:(ru&&w===0?ruTop:null),cw:w>1?.5:.75,capa:w>1||ru?1:0}))}
  for(const p of portas){const Wl=W[p[0]],u=p[1]*Wl.L,w=p[2]||PW;vao(g,Wl,u,0,w,p[3]||PH,{aberto:1,folha:ru||o.semFolha?null:'aberta',lw:w,ang:1.9,fcor:o.porta||HEX(0x3f5a3f),mold:.12,mcor:cal?AZ:CALC});
    box(g,Wl.P(u,-.02,.3),p[0]<2?[w/2+.15,.06,.3]:[.3,.06,w/2+.15],AZ2)}
  const PL=portas.map(p=>{const Wl=W[p[0]],u=p[1]*Wl.L,w=p[2]||PW,c=Wl.P(u,0,-E/2),hg=Wl.P(u+w/2,0,.03),ot=Wl.P(u-w/2,0,.03);return {x:c[0],z:c[2],nx:Wl.n[0],nz:Wl.n[2],w,h:p[3]||PH,hx:hg[0],hz:hg[2],tx:ot[0]-hg[0],tz:ot[2]-hg[2],cor:o.porta||HEX(0x3f5a3f),sem:ru}});
  // v66: as janelas (para quem ocupa a casa atirar por elas): o meio do vão na espessura da parede, a normal para fora e se é do andar de cima
  const JL=ru?[]:jan.map(j=>{const Wl=W[j[0]],u=j[1]*Wl.L,c=Wl.P(u,0,-E/2);return {x:c[0],z:c[2],nx:Wl.n[0],nz:Wl.n[2],alto:(j[2]||.95)>2.3?1:0}});
  for(const j of jan){const Wl=W[j[0]],u=j[1]*Wl.L,v=j[2]||.95,jw=.75,jh=.95,queim=ru&&j[0]===0&&u>L*.5;
    vao(g,Wl,u,v,jw,jh,queim?{mold:.1,peit:1,fundo:HEX(0x141414)}:{folha:'portadas',mold:.1,peit:1,pcor:o.portadas||HEX(0x3d5a40),mcor:cal?AZ:CALC});
    if(!(o.andar&&v>2.3))g.quad(Wl.P(u-jw/2,v,-E-.01),Wl.P(u+jw/2,v,-E-.01),Wl.P(u+jw/2,v+jh,-E-.01),Wl.P(u-jw/2,v+jh,-E-.01),HEX(0x8f9aa0),Wl.P(u,v,5))}
  for(const w of [2,3])vao(g,W[w],D/2,h+.3,.5,.6,{mold:.08,mcor:cal?AZ:CALC});
  for(const w of [0,1])for(const f of [.25,.5,.75])if(!(ru&&w===0&&f>.42))ancora(g,W[w],f*L+.35,h-.3,'s');
  for(const q of CUN)cunhal(g,[q[0]*L/2,q[1]*D/2],h,q[2],.55);
  if(deg)for(const s of [1,-1])for(let u=0;u<D-1e-6;u+=deg)box(g,[s*(L/2-E/2),gab(u+deg/2)+.04,-D/2+u+deg/2],[E/2+.05,.05,deg/2+.03],AZ);
  // telhado e chaminé (malha à parte)
  const T=telhadoF(gr,L,D,h,yr,o.ov||.38,{tipo:deg?'duas':tipo,mat,seed:o.seed||5,hq,ovx:deg?-E:undefined,falta:ru?(s,t,x)=>(s===1&&x>-L*.08&&t<.92)||(s===2&&t>0):null});
  const chx=-L/2+E+.16;box(gr,[chx,(h+yr+.7)/2,0],[.3,(yr+.7-h)/2,.34],{top:HEX(0x2a2422),side:TJ[0],bot:TJ[0]});box(gr,[chx,yr+.72,0],[.36,.05,.4],AZ);
  // interior
  const x0=-L/2+E,x1=L/2-E,z0=-D/2+E,z1=D/2-E;pisoG(g,x0,x1,z0,z1,ru?[HEX(0x3a342e),HEX(0x45403a)]:o.piso==='tabuas'?[MADF[0],MADF[2]]:[HEX(0x7d5a44),HEX(0x735240)]);
  lareira(g,[x0,0,0],Math.PI/2,h);
  if(ru){for(let i=0;i<7;i++){const x=-L*.06+i*(L*.5/7);prism(g,[x,h,D/2+.2],[x+(R()-.5)*.25,yr-.12,0],.055,.055,4,HEX(0x262019))}prism(g,[-L*.1,yr-.08,0],[T.xr-.2,yr-.22,.15],.08,.08,4,HEX(0x262019));
    for(const f of [.66,.86]){const u=f*L,P=W[0].P;g.quad(P(u-.5,1.9,.05),P(u+.5,1.9,.05),P(u+.3,2.5,.05),P(u-.3,2.5,.05),HEX(0x2e2a27),W[0].IN(u,2))}
    for(let i=0;i<18;i++)box(g,[L*.02+R()*L*.4,.1+R()*.12,(i%2?D/2+.4+R()*1.4:z0+R()*(z1-z0))],[.16+R()*.14,.1+R()*.08,.12+R()*.1],{top:PAN[i%3],side:K(PAN[i%3],.7),bot:TAR},R()*3);
    for(let i=0;i<4;i++)prism(g,[R()*L*.35,.1,z0+R()*(z1-z0)],[R()*L*.4,.14,z0+R()*(z1-z0)],.07,.07,4,HEX(0x262019));return {L,D,h,yr,portas,PL,E,JL}}
  // v66: casa de dois andares (o sobrado e a estalagem): o soalho de tábuas a 2,42 m com o vão da escada, as vigas por baixo e a
  // escada de madeira encostada à parede de trás. O soalho e as vigas vão para a malha gp (o jogo mostra-a quando há alguém lá
  // em cima, mesmo sem o telhado); sem gp, ficam com o telhado
  let ESC=null;
  if(o.andar){const gs=o.gp||gr,ex0=o.estal?-.9:x1-2.95,ex1=ex0+2.7,ez0=z0,ez1=z0+.85,NS=10;
    for(let x=x0;x<x1-1e-6;x+=.4){const xa=x,xb=Math.min(x+.4,x1),cm=K(MADF[Math.abs(Math.round(x*5))%3],.9+.1*hash2(Math.round(x*5),7));
      if(xb<=ex0+.02||xa>=ex1-.02)gs.quad([xa,2.42,z0],[xb,2.42,z0],[xb,2.42,z1],[xa,2.42,z1],cm);else gs.quad([xa,2.42,ez1],[xb,2.42,ez1],[xb,2.42,z1],[xa,2.42,z1],cm)}
    box(gs,[(ex0+ex1)/2,2.47,ez1+.03],[(ex1-ex0)/2,.05,.03],MADF[1]);
    for(let x=x0+.8;x<x1;x+=1.6)viga(gs,[x,2.32,z0],[x,2.32,z1],.14,.18,MADF[1]);
    for(let k=0;k<NS;k++){const t=(k+.5)/NS,xs=ex0+(ex1-ex0)*t,ys=2.42*(k+1)/NS;box(g,[xs,ys-.03,(ez0+ez1)/2],[(ex1-ex0)/NS/2+.01,.035,(ez1-ez0)/2-.02],{top:MADF[k%3],side:MADF[1],bot:MADF[1]})}
    viga(g,[ex0,0,ez1-.02],[ex1,2.42,ez1-.02],.05,.16,MADF[1]);
    ESC=[ex0-.45,(ez0+ez1)/2,ex1-.1,(ez0+ez1)/2];
    // v83: o andar de cima mobiliado (vai com o soalho): camas em fila pelo meio do quarto (as janelas ficam livres para quem
    // atira), arca, cômoda e armário junto à parede de trás, fora do vão da escada
    {const yf=2.42,zm=(z0+z1)/2+.25;let nb=0;for(let x=x0+1.0;x<x1-.9&&nb<(o.estal?5:4);x+=1.75,nb++){if(x>ex0-.6&&x<ex1+.6&&zm-.95<ez1+.3)continue;cama(gs,[x,yf,zm],0);if(nb%2===0)tapete(gs,[x+.85,yf,zm+.1],.3,.6,HEX(0x4a5a6a))}
      const xl=ex0-.5;if(xl-x0>1.3)bau(gs,[x0+.6,yf,z0+.42],0);if(xl-x0>2.9)comoda(gs,[x0+2.0,yf,z0+.28],0);if(xl-x0>4.6)armario(gs,[x0+3.6,yf,z0+.26]);if(x1-ex1>1.3)bau(gs,[x1-.55,yf,z0+.42],0);cadeira(gs,[x0+.45,yf,z1-.5],1.57)}}
  if(o.andar&&o.estal){// estalagem: mesas, o balcão e os barris
    mesa(g,[-L*.22,0,z0+1.2]);mesa(g,[L*.05,0,z1-1.3],.1);mesa(g,[-L*.25,0,z1-1.2],-.1);mesaPosta(g,[-L*.22,0,z0+1.2]);mesaPosta(g,[L*.05,0,z1-1.3],.1);for(const q of [[-L*.22-1,z0+1.2,1.57],[-L*.22+1,z0+1.2,-1.57],[L*.05,z1-.75,3.14],[-L*.25-1,z1-1.2,1.57],[-L*.25+1.05,z1-1.2,-1.57]])cadeira(g,[q[0],0,q[1]],q[2]);prateleira(g,[-1.75,0,z0+.02]);tapete(g,[0,0,0],1.3,.8);box(g,[x1-1.1,.52,0],[.3,.52,1.5],{top:MADF[2],side:MADF[1],bot:MADF[1]});
    for(const z of [-1.1,-.4,.3])barril(g,[x1-.38,0,z],.75,{r:.3});barril(g,[x1-1.1,1.04,.9],.3,{r:.13});armario(g,[L*.2,0,z0+.24]);relogio(g,[L*.34,0,z0+.2],0);panelas(g,[x0+.05,1.6,-1.2],Math.PI/2);bau(g,[x0+.5,0,z1-.4],0);baldeVassoura(g,[x1-1.9,0,z0+.4]);comoda(g,[-L*.36,0,z0+.26],0);
    const Pf=W[0].P,u=.5*L+1.3;viga(g,Pf(u,2.5,.05),Pf(u,2.5,.95),.05,.05,FER);box(g,Pf(u,2.15,.55),[.03,.25,.36],{top:MADF[0],side:HEX(0x6a2f25),bot:MADF[0]});return {L,D,h,yr,portas,PL,E,JL,ESC}}
  // v66: o sobrado: a divisória só até o soalho, a sala à esquerda (mesa, lareira, barril) e o quarto à direita, com a escada
  // encostada à parede de trás e a cama junto da frente
  if(o.andar){const hd=2.36,xd=x1-3.9,zg=z1-1.0,xc=(x0+xd)/2;box(g,[xd,hd/2,(z0+zg-.47)/2],[.06,hd/2,(zg-.47-z0)/2],REBOCO);box(g,[xd,hd/2,(zg+.47+z1)/2],[.06,hd/2,(z1-zg-.47)/2],REBOCO);box(g,[xd,(1.95+hd)/2,zg],[.06,(hd-1.95)/2,.47],REBOCO);
    mesa(g,[xc+.2,0,.05],Math.PI/2);mesaPosta(g,[xc+.2,0,.05]);cadeira(g,[xc+.2,0,-.75],0);cadeira(g,[xc+.2,0,.85],3.14);tapete(g,[xc+.2,0,.05],.75,1.1,HEX(0x5a4a2a));caixaCartuchos(g,[xc+.2,.92,.05],.4);
    prateleira(g,[xc+.6,0,z0+.02]);barril(g,[x0+.45,0,z0+.45],.62,{r:.24});saco(g,[x0+1.0,0,z0+.4],5);panelas(g,[x0+.05,1.5,-1.0],Math.PI/2);crucifixo(g,[xc-.5,1.7,z0+.03],0);baldeVassoura(g,[x0+1.3,0,z1-.45]);
    cama(g,[x1-.6,0,z1-1.05],0);bau(g,[x1-1.6,0,z1-.35],0);comoda(g,[x1-.3,0,z0+1.35],-Math.PI/2);relogio(g,[xd+.25,0,(z0+z1)/2],Math.PI/2);
    return {L,D,h,yr,portas,PL,E,JL,ESC}}
  const hd=h;
  if(L>6.6&&!o.semDiv){const xd=x1-2.7,zg=z1-1.0;box(g,[xd,hd/2,(z0+zg-.47)/2],[.06,hd/2,(zg-.47-z0)/2],REBOCO);box(g,[xd,hd/2,(zg+.47+z1)/2],[.06,hd/2,(z1-zg-.47)/2],REBOCO);box(g,[xd,(1.95+hd)/2,zg],[.06,(hd-1.95)/2,.47],REBOCO);
    cama(g,[(xd+x1)/2+.3,0,z0+1.0]);caixaCartuchos(g,[x1-.4,.15,z1-.5],.2);banco(g,[xd+.5,0,z0+.3],0,.4);
    const xc=(x0+xd)/2;mesa(g,[xc+.4,0,-.2]);mesaPosta(g,[xc+.4,0,-.2]);cadeira(g,[xc+.4,0,-.85],0);cadeira(g,[xc+.4,0,.45],3.14);cadeira(g,[xc-.55,0,-.2],1.57);prateleira(g,[xc+1.6,0,z0+.02]);tapete(g,[xc+.4,0,-.2],1.1,.75);tapete(g,[(xd+x1)/2-.3,0,z0+1.0],.35,.7,HEX(0x4a5a6a));armario(g,[xc+.2,0,z0+.24]);barril(g,[x0+.45,0,z0+.45],.62,{r:.24});saco(g,[x0+1.0,0,z0+.4],5);caixaCartuchos(g,[xc+.2,.92,-.2],.4);
    bau(g,[x1-.34,0,z0+2.5],Math.PI/2);comoda(g,[(xd+x1)/2+.5,0,z1-.3],Math.PI);if(o.seed%2)berco(g,[xd+.5,0,z0+1.5],0);relogio(g,[xd-.2,0,z0+.9],-Math.PI/2);roca(g,[x0+.75,0,z1-.55],.5);crucifixo(g,[xc-.9,1.75,z0+.03],0);panelas(g,[x0+.05,1.55,-1.15],Math.PI/2);baldeVassoura(g,[x0+1.7,0,z0+.4])}
  else{mesa(g,[x0+2.0,0,.25],0);mesaPosta(g,[x0+2.0,0,.25]);cadeira(g,[x0+2.0,0,-.4],0);cadeira(g,[x0+2.9,0,.25],-1.57);tapete(g,[x0+2.0,0,.25],1,.65,HEX(0x5a4a2a));prateleira(g,[x0+2.6,0,z0+.02]);cama(g,[x1-.6,0,z0+1.05]);barril(g,[x0+.45,0,z0+.45],.62,{r:.24});saco(g,[x1-.5,0,z1-.45],7);caixaCartuchos(g,[x0+2.0,.92,.25],.4);bau(g,[x1-.34,0,z0+2.5],Math.PI/2);roca(g,[x0+.75,0,z1-.55],.5);crucifixo(g,[x0+1.3,1.7,z0+.03],0);panelas(g,[x0+.05,1.5,-1.05],Math.PI/2);baldeVassoura(g,[x0+1.4,0,z0+.4])}
  return {L,D,h,yr,portas,PL,E,JL,ESC}}
const CASAS={casa:{L:8.5,D:5.2,H:2.6,seed:31},casebre:{L:5.6,D:4.2,H:2.15,mat:'palha',k:1.25,ov:.5,portas:[[0,.62]],janelas:[[0,.25],[1,.5],[2,.5]],semDiv:1,seed:7},
  tijolo:{L:7,D:4.8,H:2.8,cor:TJ,degraus:1,k:1.2,portas:[[0,.5]],janelas:[[0,.2],[0,.8],[1,.3],[1,.7]],seed:11,porta:HEX(0x4a3626),portadas:HEX(0x6a3a2c),piso:'tabuas'},
  sobrado:{L:7.8,D:5.4,H:4.9,andar:1,k:1.05,portas:[[0,.36]],seed:17,piso:'tabuas',
    janelas:[[0,.14],[0,.66],[0,.86],[1,.3],[1,.7],[0,.14,2.95],[0,.38,2.95],[0,.62,2.95],[0,.86,2.95],[1,.25,2.95],[1,.55,2.95],[2,.5,2.95],[3,.35,2.95]]},
  sobradoT:{L:7.2,D:5.2,H:4.9,andar:1,k:1.1,cor:TJ,portas:[[0,.5]],seed:19,piso:'tabuas',porta:HEX(0x4a3626),portadas:HEX(0x6a3a2c),
    janelas:[[0,.18],[0,.82],[1,.3],[1,.7],[0,.18,2.95],[0,.5,2.95],[0,.82,2.95],[1,.3,2.95],[1,.7,2.95],[2,.5,2.95],[3,.5,2.95]]},
  estalagem:{L:10.5,D:6,H:4.6,andar:1,estal:1,mat:'ardosia',k:.95,portas:[[0,.5,1.2],[1,.82]],seed:13,piso:'tabuas',
    janelas:[[0,.12],[0,.3],[0,.72],[0,.9],[0,.12,2.95],[0,.3,2.95],[0,.5,2.95],[0,.72,2.95],[0,.9,2.95],[1,.2],[1,.5],[1,.2,2.95],[1,.5,2.95],[1,.82,2.95],[2,.5,2.95],[3,.5,2.95],[2,.5]]},
  ruina:{L:7.5,D:5,H:2.6,ruina:1,seed:9}};
function casaF(g,o,gr){return casaV(g,Object.assign({},o&&o.ruina?CASAS.ruina:CASAS[(o&&o.tipoCasa)||'casa'],o||{}),gr)}
// ---------- CELEIRO do Brabante: tijolo, rodapé de pedra azul, contrafortes, frestas, a porta de carro em arco com as duas
// folhas abertas, a porta pequena ao lado, os buracos em losango e a coruja nas empenas; telhado de palha de meia-água
// quebrada. Por dentro: chão de terra batida, o feno, sacas e caixas
function celeiroF(g,o,gr){o=o||{};gr=gr||g;const L=o.L||11.5,D=o.D||7,h=o.H||3.3,yr=h+D/2*1.15,C0=[0,h/2,0],mat=o.mat||'palha',E=.3,hq=h+(yr-h)*.58,cap=hq+.3;
  const T=telhadoF(gr,L,D,h,yr,mat==='palha'?.65:.4,{tipo:'meia',mat,seed:12,hq,ovx:mat==='palha'?.3:.2});
  const Fr=paredeF(g,[-L/2,D/2],[L/2,D/2],h,C0,{seed:1,esp:E,cor:o.cor,capa:0,furos:[[L/2-1.5,L/2+1.5,0,2.75],[L/2+3.1-.47,L/2+3.1+.47,0,1.98]]}),Bk=paredeF(g,[L/2,-D/2],[-L/2,-D/2],h,C0,{seed:2,esp:E,cor:o.cor,capa:0});
  const top=topoEmpena(h,yr,D,0,cap),Ea=paredeF(g,[L/2,D/2],[L/2,-D/2],h,C0,{top,seed:3,cw:.55,esp:E,cor:o.cor}),Eb=paredeF(g,[-L/2,-D/2],[-L/2,D/2],h,C0,{top,seed:4,cw:.55,esp:E,cor:o.cor});
  vao(g,Fr,L/2,0,3.0,2.75,{aberto:1,arco:.42,mold:.22,mcor:TJ[2],folha:o.casa?null:'duas',ang:1.75,fcor:HEX(0x5a4430)});vao(g,Fr,L/2+3.1,0,.94,1.98,o.semPortinha?{folha:'porta',fcor:HEX(0x4a3626),mold:.1}:{aberto:1,folha:o.casa?null:'aberta',lw:.94,ang:1.9,fcor:HEX(0x4a3626),mold:.1});
  const SF=[1.3,2.7,L-1.2].filter(u=>!o.casa||(Math.abs(u-L/2)>1.85&&Math.abs(u-L/2-3.1)>.8)),SB=[];
  if(o.casa){for(let u=1.3;u<=L-1.3+1e-6;u+=3.2)if([2.2,L/2,L-2.2].every(c=>Math.abs(u-c)>.55))SB.push(u)}else SB.push(1.3,3.3,5.3,L-1.3,L-3.3,L-5.3);
  for(const u of SF)vao(g,Fr,u,1.7,.12,.75,{mold:.05,mcor:TJ[1]});for(const u of SB)vao(g,Bk,u,1.7,.12,.75,{mold:.05,mcor:TJ[1]});
  for(const u of [3.4,L-3.4-.9])contraforte(g,Fr,u,2.1,.4,.5);for(const u of [2.2,L/2,L-2.2])contraforte(g,Bk,u,2.1,.4,.5);
  for(const W of [Fr,Bk])for(let u=1.0;u<W.L;u+=2.3)if(Math.abs(u-L/2)>2)ancora(g,W,u,h-.32,'s');
  for(const [W,feno] of [[Ea,1],[Eb,0]]){const c=D/2;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if(Math.abs(i)+Math.abs(j)>2)continue;const u=c+i*.28,v=(feno?h-.95:h+.45)+j*.28;g.quad(W.P(u-.05,v-.05,.012),W.P(u+.05,v-.05,.012),W.P(u+.05,v+.05,.012),W.P(u-.05,v+.05,.012),HEX(0x1d1e20),W.IN(u,v))}
    if(feno)vao(g,W,c,h+.05,.85,.9,{folha:'porta',fcor:HEX(0x4a3626),mold:.1,mcor:TJ[2]});else vao(g,W,c,cap-.6,.26,.26,{arco:.13,mold:.06,mcor:TJ[2]});ancora(g,W,c-1.4,h-.32,'x');ancora(g,W,c+1.4,h-.32,'x')}
  for(const q of CUN)cunhal(g,[q[0]*L/2,q[1]*D/2],h,q[2],.5);
  const x0=-L/2+E,x1=L/2-E,z0=-D/2+E,z1=D/2-E;pisoG(g,x0,x1,z0,z1,[HEX(0x5e4f3c),HEX(0x66563f)],1);
  if(o.casa&&o.tipo)interiorHG(g,o,L,D,h,E,x0,x1,z0,z1);else{copa(g,[x0+2.2,.5,z0+1.6],[2.0,1.5,1.5],PAL2[2],5,{jit:.3,hi:PAL2[1]});copa(g,[x0+1.4,.3,z1-1.4],[1.3,.9,1.2],PAL2[0],6,{jit:.3,hi:PAL2[1]});
  for(let i=0;i<4;i++)saco(g,[x1-.5-(i%2)*.5,(i>1?.36:0),z0+.5+(i%2)*.1],i+2);caixaMosquete(g,[x1-1.2,.15,z1-.5],.1);caixaCartuchos(g,[x1-2.4,.15,z1-.45],.3);barril(g,[x1-.5,0,z1-1.4],.75,{r:.3});
  viga(g,[x0,2.5,0],[x1,2.5,0],.16,.2,MADF[1]);for(const x of [-L/4,L/4])viga(g,[x,0,0],[x,2.5,0],.18,.18,MADF[1])}if(o.casa){const cor=HEX(0x5a4430),pl=(W,u0,u1,hh)=>{const c=W.P((u0+u1)/2,0,-E/2),hg=W.P(u0,0,.03),ot=W.P(u1,0,.03);return {x:c[0],z:c[2],nx:W.n[0],nz:W.n[2],w:Math.abs(u1-u0),h:hh,hx:hg[0],hz:hg[2],tx:ot[0]-hg[0],tz:ot[2]-hg[2],cor,sem:0}},
      jl=(W,u)=>{const c=W.P(u,0,-E/2);return {x:c[0],z:c[2],nx:W.n[0],nz:W.n[2],alto:0,set:1}};
    return {L,D,h,yr,E,corr:o.tipo?1:0,portas:[[0,.5,3.0],[0,(L/2+3.1)/L,.94]],PL:[pl(Fr,L/2-1.5,L/2,2.75),pl(Fr,L/2+1.5,L/2,2.75)].concat(o.semPortinha?[]:[pl(Fr,L/2+3.1+.47,L/2+3.1-.47,1.98)]),JL:SB.map(u=>jl(Bk,u)).concat(SF.map(u=>jl(Fr,u)))}}
  return {L,D,h,yr,portas:[[0,.5,3.0],[0,(L/2+3.1)/L,.94]]}}
// ---------- v105.1: O RECHEIO DOS CELEIROS E ESTÁBULOS DE HOUGOUMONT (os que se ocupam). No quadro do celeiroF: x ao comprido (de
// x0 a x1), z de fundo (z0, a parede de trás) à frente (z1, a das portas). Ficam livres os corredores ao longo das duas paredes
// compridas (1,55 m: é por eles que os homens vão até as frestas) e os vãos das portas, de uma parede à outra (a eira, no
// celeiro). O resto se enche conforme o prédio (o.tipo):
//  celeiro: a eira de tábuas entre as portas, com o mangual e a palha; numa ponta o feno até o alto; o jirau com feno em cima, a
//    escada e, por baixo, os feixes de trigo deitados em pilha, o crivo e o arado; na outra ponta a carroça de feno, os sacos de
//    grão, os barris, o carrinho de mão, as ferramentas e mais feno; as caixas de cartuchos da guarnição junto da eira;
//  cavalos: as baias (a parede da manjedoura, o cocho, a grade do feno, as divisórias de tábuas com o esteio na ponta, a cama de
//    palha), com dois cavalos de tiro; num canto as selas no cavalete, os arreios na parede, a arca e o balde; na outra ponta o feno com o forcado;
//  vacas: a manjedoura corrida de pedra com o feno, as divisórias baixas (duas vacas por baia), a vala do estrume e a palha; as
//    vacas de pé na manjedoura; o banquinho de ordenha e os baldes; o monte de estrume com o forcado e o carrinho; o feno numa ponta;
//  escritorio: a escrivaninha com o livro de contas, o tinteiro e os papéis; a cadeira; o armário; a arca; os arreios na parede.
const FENO=[HEX(0x7e6f48),HEX(0x736540),HEX(0x88784d)];
function interiorHG(g,o,L,D,h,E,x0,x1,z0,z1){
  const R=rng(((L*131+D*17)|0)+7),T=o.tipo,pd=o.semPortinha?0:1,zm0=z0+1.55,zm1=z1-1.55,xa=-1.95,xb=pd?4.0:1.95,ESC=HEX(0x3a2e22),
    // palha solta no chão (rasa: pisa-se por cima)
    palha=(xA,xB,zA,zB,n)=>{for(let k=0;k<n;k++)blob(g,[xA+R()*(xB-xA),.035,zA+R()*(zB-zA)],[.18+R()*.25,.018,.13+R()*.18],K(FENO[k%3],.62+R()*.22),k+11,.3)},
    // monte de feno solto: uma malha de alturas (as bordas no chão, a subida em ~1 m e o alto ondulado) e o que caiu ao pé
    feno=(xA,xB,zA,zB,H,sd,y0)=>{y0=y0||0;const nx=Math.max(2,Math.round((xB-xA)/.45)),nz=Math.max(2,Math.round((zB-zA)/.45)),dx=(xB-xA)/nx,dz=(zB-zA)/nz,Rr=rng(sd*97+5),V=[];
      for(let i=0;i<=nx;i++){const C=[];for(let j=0;j<=nz;j++){const e=Math.min(Math.min(i,nx-i)*dx,Math.min(j,nz-j)*dz),ed=!i||!j||i===nx||j===nz,f=Math.min(1,e/1.0),
          hh=ed?0:H*Math.sin(f*Math.PI/2)*(.94+Rr()*.08);C.push([xA+i*dx+(ed?0:(Rr()-.5)*dx*.18),y0+.03+hh,zA+j*dz+(ed?0:(Rr()-.5)*dz*.18)])}V.push(C)}
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=V[i][j],b=V[i+1][j],c=V[i+1][j+1],d=V[i][j+1];g.quad(a,b,c,d,K(FENO[(i*7+j*3+sd)%3],.86+Rr()*.18),[(a[0]+c[0])/2,y0-6,(a[2]+c[2])/2])}
      if(!y0)palha(xA-.35,xB+.35,zA-.35,zB+.35,Math.round((xB-xA+zB-zA)*1.1))},
    // feixes de trigo deitados em pilha, com as espigas para +z (n na camada de baixo, cam camadas)
    feixes=(cx,cz,ry,n,cam)=>g.at(cx,0,cz,ry,()=>{for(let c=0;c<cam;c++)for(let i=0;i<n-c;i++){const x=(i-(n-c-1)/2)*.31,y=.15+c*.27;
        prism(g,[x,y,-.44],[x,y,.36],.15,.12,6,K(FENO[(i+c)%3],.85+R()*.25),true);blob(g,[x,y,.47],[.14,.12,.13],K(HEX(0x9c8650),.85+R()*.2),i*5+c+1,.35);
        prism(g,[x,y,-.05],[x,y,.04],.158,.158,6,HEX(0x5e4e34),false)}}),
    esteio=(x,z,y)=>viga(g,[x,0,z],[x,y,z],.2,.2,MADF[1]),
    // o mangual (o cabo e o malho), deitado
    mangual=(x,z,ry)=>g.at(x,.06,z,ry,()=>{prism(g,[0,0,-.75],[0,0,.55],.025,.022,5,MADF[0],true);prism(g,[.04,0,.62],[.1,0,1.3],.034,.034,5,MADF[2],true);viga(g,[0,0,.55],[.04,0,.62],.02,.02,ESC)}),
    // forcado de pé no chão, com o alto inclinado de ang (rx; negativo: para -z do quadro girado de ry), encostado no feno
    forcado=(x,z,ry,ang)=>g.at(x,0,z,ry,()=>{prism(g,[0,0,0],[0,1.4,0],.022,.018,5,MADF[1]);viga(g,[-.1,1.42,0],[.1,1.42,0],.02,.02,FER);for(const dx of [-.08,0,.08])viga(g,[dx,1.42,0],[dx*1.1,1.74,-.03],.012,.012,FER)},1,ang||0),
    balde=(x,z)=>{prism(g,[x,0,z],[x,.32,z],.15,.18,8,HEX(0x7a6244),true);prism(g,[x,.2,z],[x,.23,z],.184,.184,8,FER,false);prism(g,[x,.3,z],[x,.31,z],.15,.15,8,HEX(0x3c4a4e),true)},
    // a sela no cavalete
    sela=(x,z,ry)=>g.at(x,0,z,ry,()=>{for(const s of [-1,1])for(const q of [-1,1])viga(g,[s*.36,0,q*.22],[s*.3,.8,0],.04,.04,MADF[1]);viga(g,[-.34,.82,0],[.34,.82,0],.07,.07,MADF[0]);
      blob(g,[0,.95,0],[.36,.1,.25],HEX(0x5e3822),3,.15);for(const s of [-1,1])box(g,[0,.74,s*.27],[.24,.19,.02],HEX(0x4a2a18));box(g,[0,.6,.31],[.03,.16,.01],FER)}),
    // arreios pendurados (a coalheira e as correias) numa ripa; o quadro de g.at: a parede em z=0, para dentro +z
    arreios=(x,z,ry)=>g.at(x,0,z,ry,()=>{viga(g,[-.6,1.8,.03],[.6,1.8,.03],.05,.06,MADF[0]);
      for(let k=0;k<12;k++){const a=k*.5236,b=(k+1)*.5236;viga(g,[-.32+Math.cos(a)*.2,1.48+Math.sin(a)*.28,.1],[-.32+Math.cos(b)*.2,1.48+Math.sin(b)*.28,.1],.06,.06,HEX(0x3e2616))}
      for(const dx of [.1,.17,.38,.45])viga(g,[dx,1.78,.08],[dx+.02,.95+R()*.2,.1],.035,.008,HEX(0x4a2c1a));prism(g,[.27,1.78,.06],[.27,1.4,.08],.012,.012,4,FER)}),
    // o carrinho de mão (o de cá não tem carga) com estrume, se pedir
    carrinho=(x,z,ry,est)=>g.at(x,0,z,ry,()=>{carrinhoMao(g);if(est)blob(g,[0,.5,0],[.26,.12,.36],HEX(0x3e3020),9,.35)}),
    // piso de tábuas (a eira), rente ao chão
    tabuas=(xA,xB,zA,zB)=>{const n=Math.max(1,Math.round((xB-xA)/.26)),w=(xB-xA)/n;for(let i=0;i<n;i++){const x=xA+i*w,c=K(MADF[i%3],1.08+.1*hash2(i,3));g.quad([x,.045,zA],[x+w-.012,.045,zA],[x+w-.012,.045,zB],[x,.045,zB],c)}};
  // ======================= CELEIRO
  if(T==='celeiro'){const yB=Math.min(h-.8,3.6);
    tabuas(-1.95,1.95,z0,z1);palha(-1.8,1.8,z0+.2,z1-.2,10);mangual(-1.45,-1.2,.35);
    // a estrutura: os esteios no meio das duas naves e a viga de cumeeira baixa (por cima do jirau)
    viga(g,[x0,yB,0],[x1,yB,0],.18,.22,MADF[1]);for(const x of [-L/4,L/4])esteio(x,0,yB);
    // a ponta de cá (x < 0): o feno até o alto, junto da empena
    const xf=Math.max(x0+.2,-L/2+5.8);feno(x0+.15,xf,zm0+.1,zm1-.1,Math.min(h-.4,3.6),1);forcado(xf+.45,zm1-.9,Math.PI/2,-.38);
    // o jirau, de xf+.3 até a eira: o estrado de tábuas a 2,5 m, os esteios, o feno em cima e a escada do lado da eira
    {const jA=xf+.3,jB=xa-.25,y=2.5,zA=zm0+.1,zB=Math.min(zm1-.1,zm0+5.4);
      box(g,[(jA+jB)/2,y,(zA+zB)/2],[(jB-jA)/2,.05,(zB-zA)/2],{top:MADF[2],side:MADF[0],bot:MADF[1]});
      for(let x=jA+.1;x<jB;x+=Math.max(1.2,(jB-jA)/4))viga(g,[x,y-.12,zA],[x,y-.12,zB],.1,.14,MADF[0]);
      for(const x of [jA+.12,jB-.12])for(const z of [zA+.12,zB-.12])esteio(x,z,y);
      feno(jA+.25,jB-.6,zA+.2,zB-.25,1.3,2,y+.05);
      g.at(jB,0,zA+1.0,Math.PI/2,()=>escada(g,y+.25));
      // por baixo: as pilhas de feixes, o crivo e o arado
      feixes(jA+1.3,zA+.75,Math.PI/2,5,3);feixes(jA+1.3,zA+2.55,Math.PI/2,4,3);if(jB-jA>4.5)feixes(jA+3.0,zA+.75,Math.PI/2,4,2);
      g.at(jB-.75,0,zB-.75,0,()=>{prism(g,[0,0,0],[0,.08,0],.42,.42,10,HEX(0x8a7448),true);prism(g,[0,.08,0],[0,.13,0],.44,.44,10,K(HEX(0x8a7448),.75),false)});
      // o arado: a rabiça, o timão e a relha, deitado de lado
      g.at(jA+2.4,0,zB-.9,.2,()=>{viga(g,[-1.1,.25,0],[.9,.45,0],.08,.1,MADF[0]);viga(g,[.9,.45,0],[1.3,.1,0],.06,.08,FER);viga(g,[-1.1,.25,0],[-1.6,.9,-.2],.05,.05,MADF[1]);viga(g,[-1.1,.25,0],[-1.6,.9,.2],.05,.05,MADF[1]);viga(g,[.6,.42,0],[.75,.05,0],.05,.05,MADF[1])});
      // entre o jirau e a parede da frente, mais feixes e um balde
      if(zm1-zB>1.2)feixes((jA+jB)/2,(zB+zm1)/2,Math.PI/2,5,2);balde(jB-.4,zA+2.2)}
    // a outra ponta (x > 0): a carroça de feno com os varais para a eira, os sacos de grão, os barris, o carrinho, as ferramentas, o feno
    {const cA=xb+.2,cx=cA+4.3,cz=Math.min(zm1-1.1,zm0+5.45);g.at(cx,0,cz,-Math.PI/2,()=>carrocaF(g,{carga:'feno',seed:7}));
      const xF=Math.min(x1-.2,cx+3.2);feno(xF,x1-.15,zm0+.1,zm1-.1,Math.min(h-1,3.0),3);forcado(xF-.45,zm0+1.2,-Math.PI/2,-.38);
      g.at(xF-.25,0,zm0+2.6,-Math.PI/2,()=>ferramentas(g));
      for(let i=0;i<7;i++)saco(g,[cA+.5+(i%4)*.48,(i>3?.36:0),zm0+.45+(i%2)*.12+(i>3?.25:0)],i+2);
      barril(g,[cA+2.6,0,zm0+.5],.75,{r:.3});barril(g,[cA+3.25,0,zm0+.65],.75,{r:.3});carrinho(cA+3.0,zm0+2.0,.6,0);
      feixes(cA+1.2,zm0+1.9,Math.PI/2,4,2);
      // as caixas da guarnição, junto da eira
      caixaMosquete(g,[cA+.75,.15,cz-1.4],Math.PI/2);caixaCartuchos(g,[cA+.45,.15,cz+1.1],.3);caixaCartuchos(g,[cA+.95,.15,cz+1.35],-.2);
      palha(cA,xF,zm0,zm1,18)}
    return}
  // ======================= CAVALOS (as estrebarias)
  if(T==='cavalos'){const zc=zm0,dd=Math.min(2.3,zm1-zm0-.35);
    const baias=(xA,xB,n,cav)=>{const w=(xB-xA)/n;(cav||[]).forEach((k,q)=>{if(k<n)g.at(xA+(k+.5)*w,0,zc+1.9,Math.PI,()=>cavalo(g,{seed:11+k+q*3,pelo:q+k,cab:-.35}),.95)});
      // a parede da manjedoura (tábuas até 1,35 m), o cocho (escuro por dentro) e a grade do feno inclinada, com feno
      const MB=[K(MADF[0],1.3),K(MADF[1],1.3),K(MADF[2],1.3)];box(g,[(xA+xB)/2,.68,zc],[(xB-xA)/2,.68,.04],{top:MB[2],side:MB[1],bot:MB[0]});for(let x=xA+.2;x<xB-.1;x+=.2)box(g,[x,.68,zc+.042],[.004,.66,.002],K(MADF[0],.7));
      box(g,[(xA+xB)/2,.82,zc+.24],[(xB-xA)/2,.1,.2],{top:ESC,side:MADF[0],bot:MADF[0]});
      for(let x=xA+.08;x<xB-.04;x+=.16)viga(g,[x,1.0,zc+.05],[x,1.62,zc+.46],.022,.022,MADF[2]);viga(g,[xA,1.62,zc+.46],[xB,1.62,zc+.46],.05,.05,MADF[1]);
      for(let k=0;k<n;k++){const cx=xA+(k+.5)*w;blob(g,[cx,1.28,zc+.22],[w*.32,.2,.12],K(FENO[k%3],.95),k+3,.3);blob(g,[cx+.2,.95,zc+.26],[w*.22,.06,.12],K(FENO[(k+1)%3],.9),k+9,.3)}
      // as divisórias: tábuas de 1,45 (na cabeça) a 1,15 (no fundo) e o esteio na ponta; a cama de palha
      for(let k=0;k<=n;k++){const x=xA+k*w;if((k===0&&xA<=x0+.05)||(k===n&&xB>=x1-.05))continue;
        for(const s of [-1,1])g.quad([x+s*.03,0,zc],[x+s*.03,0,zc+dd],[x+s*.03,1.15,zc+dd],[x+s*.03,1.45,zc],K(MB[(k+1)%3],s>0?1:.92),[x-s,.7,zc+1]);
        viga(g,[x,1.45,zc],[x,1.15,zc+dd],.07,.05,MADF[0]);prism(g,[x,0,zc+dd],[x,1.5,zc+dd],.065,.06,6,MADF[0],true)}
      for(let k=0;k<n;k++)palha(xA+k*w+.15,xA+(k+1)*w-.15,zc+.5,zc+dd-.1,8)};
    // de cá: o canto dos arreios (selas, arreios na parede da empena, a arca, o balde) e três baias até a porta
    const xt=Math.min(xa-3*2.1,x0+2.1);sela(x0+.75,zm0+.7,Math.PI/2);sela(x0+.75,zm0+1.75,Math.PI/2);g.at(x0+.02,0,zm1-.75,Math.PI/2,()=>arreios(0,0,0));
    bau(g,[xt-.55,0,zm1-.45],0);balde(xt-.3,zm0+.35);baias(xt,xa,Math.max(1,Math.round((xa-xt)/2.1)),[1]);
    // de lá: as baias e, na ponta, o feno com o forcado
    const xh=Math.max(xb+2.1,x1-1.9);baias(xb,xh,Math.max(1,Math.round((xh-xb)/2.1)),[0]);feno(xh+.2,x1-.12,zm0+.1,zm1-.1,1.9,4);forcado(xh-.1,zm1-.35,-Math.PI/2,-.3);
    return}
  // ======================= VACAS (os estábulos)
  if(T==='vacas'){const zc=zm0,zg=Math.min(zm1-.35,zc+2.35);
    // a vaca de pé, de cabeça para a manjedoura (no quadro: a cabeça para +z): as pernas, o corpo (o barril, a anca e a cernelha),
    // a malhada branca, o pescoço baixo, a cabeça com o focinho rosado, as orelhas, os chifres, o rabo e o úbere
    const vaca=(x,z,ry,sd)=>g.at(x,0,z,ry,()=>vacaM(g,sd+1)),vaca0=(x,z,ry,sd)=>g.at(x,0,z,ry,()=>{const C=[HEX(0x6a4630),HEX(0x5a3a28),HEX(0x7a5a3e)][sd%3],B=HEX(0xd6cec0),CH=HEX(0x2a2420);
      for(const q of [-1,1])for(const zz of [-.62,.6]){prism(g,[q*.21,.06,zz],[q*.22,.7,zz],.055,.075,6,K(C,.85),true);prism(g,[q*.21,0,zz],[q*.21,.08,zz],.06,.06,6,CH,true)}
      blob(g,[0,.98,0],[.36,.34,.8],C,sd+1,.06);blob(g,[0,1.02,-.6],[.34,.32,.32],C,sd+2,.08);blob(g,[0,1.05,.55],[.32,.35,.32],C,sd+3,.08);
      blob(g,[sd%2?.14:-.14,1.04,(sd%3-1)*.25],[.25,.3,.36],B,sd+4,.08);
      blob(g,[0,1.0,.92],[.19,.23,.25],C,sd+5,.08);blob(g,[0,.86,1.2],[.15,.17,.26],sd%2?C:B,sd+6,.08);blob(g,[0,.78,1.42],[.12,.1,.1],HEX(0xb89a8a),sd+7,.1);
      for(const q of [-1,1]){blob(g,[q*.2,.98,1.08],[.09,.04,.05],C,sd+8,.1);prism(g,[q*.07,1.03,1.1],[q*.2,1.12,1.14],.026,.01,5,HEX(0xd8d0b8),true)}
      prism(g,[0,1.2,-.9],[0,.5,-1.0],.025,.02,5,K(C,.8),true);blob(g,[0,.48,-1.0],[.05,.09,.05],CH,sd+9,.2);blob(g,[0,.62,-.32],[.15,.1,.17],HEX(0xd4a49a),sd+10,.15)});
    // a fila: a manjedoura corrida de pedra com o feno, as divisórias baixas a cada 2,4 m (duas vacas por baia) com o esteio, as
    // argolas de prender, a palha e, atrás, a vala do estrume; devolve as baias [de, até]
    const fila=(xA,xB)=>{const cx=(xA+xB)/2,hw=(xB-xA)/2,B=[];
      box(g,[cx,.35,zc],[hw,.35,.09],{top:PEDRA[2],side:PEDRA[0],bot:PEDRA[1]});box(g,[cx,.2,zc+.32],[hw,.06,.23],{top:ESC,side:PEDRA[1],bot:PEDRA[1]});
      box(g,[cx,.22,zc+.6],[hw,.22,.06],{top:PEDRA[2],side:PEDRA[0],bot:PEDRA[1]});for(let x=xA+.5;x<xB-.3;x+=.9)blob(g,[x,.3,zc+.32],[.42,.1,.17],K(FENO[Math.abs(x*3|0)%3],.95),Math.abs(x*7|0)+1,.3);
      let x0b=xA;for(let x=xA+2.4;x<xB-.8;x+=2.4){B.push([x0b,x]);x0b=x;for(const q of [-1,1])g.quad([x+q*.03,0,zc+.7],[x+q*.03,0,zc+1.95],[x+q*.03,.95,zc+1.95],[x+q*.03,1.15,zc+.7],K(MADF[1],q>0?1.3:1.2),[x-q,.5,zc+1]);
        viga(g,[x,1.15,zc+.7],[x,.95,zc+1.95],.06,.05,MADF[0]);prism(g,[x,0,zc+1.95],[x,1.2,zc+1.95],.06,.055,6,MADF[0],true)}B.push([x0b,xB]);
      for(let x=xA+.6;x<xB-.3;x+=1.2)prism(g,[x,.62,zc+.1],[x,.62,zc+.16],.05,.05,6,FER,false);
      palha(xA+.2,xB-.2,zc+.75,zg-.1,Math.round(hw*4));g.quad([xA,.04,zg],[xB,.04,zg],[xB,.04,zg+.32],[xA,.04,zg+.32],HEX(0x3b3022));
      for(let x=xA+.4;x<xB-.2;x+=1.3+R())blob(g,[x,.05,zg+.16],[.2,.025,.1],HEX(0x2e271c),Math.abs(x*5|0)+1,.3);return B};
    const BL=fila(x0+.15,xa);let BR_=[];
    // de lá: mais uma fila se couber; senão o feno
    if(x1-xb>3.2){const xh=Math.max(xb+2.6,x1-2.0);BR_=fila(xb,xh);feno(xh+.2,x1-.12,zm0+.1,zm1-.1,1.6,5)}else feno(xb+.1,x1-.12,zm0+.1,zm1-.1,1.6,5);
    // na primeira baia de cá, o monte de estrume com o forcado e o carrinho; as vacas nas outras (as de lá primeiro, até três);
    // numa baia que sobrar, o banquinho de ordenha e os baldes
    {const b=BL[0],xe=b[0]+.75;blob(g,[xe,.28,zg+.02],[.7,.3,.38],HEX(0x3b2f20),17,.35);forcado(xe+.9,zg+.05,Math.PI/2,-.42);carrinho(Math.min(b[1]-.5,xe+1.45),zg-.25,-1.3,1)}
    const livres=BR_.concat(BL.slice(1));let nv=0;const sobra=[];
    livres.forEach((b,k)=>{if(nv<3&&b[1]-b[0]>=1.6){vaca((b[0]+b[1])/2+(R()-.5)*.3,zc+1.45,Math.PI+(R()-.5)*.12,k+nv*5);nv++}else sobra.push(b)});
    if(sobra.length){const b=sobra[0],cx=(b[0]+b[1])/2;g.at(cx,0,zc+1.4,0,()=>{prism(g,[0,.32,0],[0,.36,0],.16,.16,7,MADF[2],true);for(let k=0;k<3;k++){const a=k*2.094;viga(g,[Math.cos(a)*.1,.33,Math.sin(a)*.1],[Math.cos(a)*.2,0,Math.sin(a)*.2],.03,.03,MADF[1])}});balde(cx+.35,zc+1.0);balde(cx-.3,zc+1.75)}
    return}
  // ======================= ESCRITÓRIO (na estrebaria e escritório)
  if(T==='escritorio'){const cx=(x0+xa)/2+.1,cz=(zm0+zm1)/2;
    // a escrivaninha: o tampo, as gavetas, o livro de contas aberto, o tinteiro com a pena, os papéis e o castiçal
    g.at(cx,0,cz,Math.PI/2,()=>{box(g,[0,.76,0],[.62,.03,.33],MADF[2]);for(const s of [-1,1])box(g,[s*.5,.37,0],[.1,.37,.3],{top:MADF[0],side:MADF[1],bot:MADF[0]});box(g,[0,.66,.29],[.38,.07,.02],MADF[0]);
      box(g,[-.15,.8,.02],[.2,.012,.14],HEX(0xd8cfb6));box(g,[-.15,.805,.02],[.006,.014,.14],HEX(0x6a4a2a));box(g,[.25,.795,-.12],[.12,.006,.09],HEX(0xcfc6ad),.3);box(g,[.3,.8,.12],[.1,.005,.08],HEX(0xd6cdb4),-.2);
      prism(g,[.42,.79,-.2],[.42,.85,-.2],.035,.03,6,HEX(0x1c1a18),true);viga(g,[.42,.85,-.2],[.36,.98,-.24],.006,.006,HEX(0xe6e0d0));prism(g,[-.5,.79,-.22],[-.5,.81,-.22],.06,.06,7,HEX(0xa08040),true);prism(g,[-.5,.81,-.22],[-.5,.98,-.22],.018,.018,6,HEX(0xe8e0c8),true)});
    cadeira(g,[cx+.62,0,cz+.05],-Math.PI/2);
    armario(g,[x0+.25,0,zm0+.55],Math.PI/2);bau(g,[x0+.3,0,zm1-.35],Math.PI/2);prateleira(g,[x0+.02,0,zm1-.62],Math.PI/2);
    // do outro lado da porta, na empena: os arreios e uma sela (rente à parede)
    g.at(x1-.02,0,cz,-Math.PI/2,()=>arreios(0,0,0));palha(xa+.2,x1-.2,zm0,zm1,4);
    return}}
// ---------- CAPELA: nave de tijolo com rodapé de pedra azul, abside de três panos, telhado de ardósia, frontão com o portal
// em arco, nicho com a imagem, óculo e cruz de pedra; campanário forrado de ardósia na cumeeira. Por dentro: lajes, bancos, altar
let CAP_PL=null,CAP_JL=null;
function capelaF(g,o,gr){o=o||{};gr=gr||g;const L=5.6,D=4.2,h=3.3,yr=h+D/2*1.3,C0=[0,h/2,0],cx=-L/2,r=D/2,E=.28,ov=.3,ry=-Math.PI/2;
  g.at(0,0,0,ry,()=>{const F=paredeF(g,[L/2,D/2],[L/2,-D/2],h,C0,{top:topoEmpena(h,yr,D,yr+1,99),seed:1,cw:.5,esp:E,cor:o.cor,furos:[[D/2-.55,D/2+.55,0,2.0]]});
    const S1=paredeF(g,[cx,D/2],[L/2,D/2],h,C0,{seed:2,esp:E,cor:o.cor,capa:0}),S2=paredeF(g,[L/2,-D/2],[cx,-D/2],h,C0,{seed:3,esp:E,cor:o.cor,capa:0}),AP=[];
    for(let i=0;i<=4;i++){const a=Math.PI/2+Math.PI*i/4;AP.push([cx+Math.cos(a)*r,Math.sin(a)*r])}for(let i=0;i<4;i++)paredeF(g,AP[i],AP[i+1],h,C0,{seed:4+i,esp:E,cor:o.cor,capa:0});
    vao(g,F,D/2,0,1.1,2.0,{aberto:1,arco:.5,folha:o.casa?null:'duas',ang:1.8,fcor:HEX(0x3e2c20),mold:.16});
    if(o.casa){const ca=Math.cos(ry),sa=Math.sin(ry),R2=(x,z)=>[ca*x+sa*z,-sa*x+ca*z],cor=HEX(0x3e2c20);
      const pl=(W,u0,u1,hh)=>{const c=W.P((u0+u1)/2,0,-E/2),hg=W.P(u0,0,.03),ot=W.P(u1,0,.03),a=R2(c[0],c[2]),n=R2(W.n[0],W.n[2]),b=R2(hg[0],hg[2]),t=R2(ot[0]-hg[0],ot[2]-hg[2]);return {x:a[0],z:a[1],nx:n[0],nz:n[1],w:Math.abs(u1-u0),h:hh,hx:b[0],hz:b[1],tx:t[0],tz:t[1],cor,sem:0}};
      CAP_PL=[pl(F,D/2+.55,D/2-.55,2.0)];CAP_JL=[];
      for(const W of [S1,S2])for(const f of [.33,.7]){const u=W.L*f;vao(g,W,u,1.3,.42,.72,{arco:.21,mold:.07,mcor:CALC,fundo:HEX(0x2c2b29)});const c=W.P(u,0,-E/2),a=R2(c[0],c[2]),n=R2(W.n[0],W.n[2]);CAP_JL.push({x:a[0],z:a[1],nx:n[0],nz:n[1],alto:0,set:1})}}vao(g,F,D/2,2.95,.42,.6,{arco:.2,mold:.07,fundo:HEX(0x2c2b29)});blob(g,F.P(D/2,3.26,0),[.1,.24,.08],HEX(0xd8d2c4),71,.15);
    {const c=F.P(D/2,4.35,.03),n=10;for(let i=0;i<n;i++){const a0=2*Math.PI*i/n,a1=2*Math.PI*(i+1)/n,p=(a,rr)=>F.P(D/2+Math.cos(a)*rr,4.35+Math.sin(a)*rr,.03);g.tri(c,p(a0,.26),p(a1,.26),HEX(0x26292c),F.IN(D/2,4));g.quad(p(a0,.26),p(a1,.26),p(a1,.34),p(a0,.34),AZ,F.IN(D/2,4))}}
    for(const W of [S1,S2])for(const f of [.36,.72]){const u=W.L*f;vao(g,W,u,1.35,.5,1.25,{arco:.25,mold:.09,peit:1,fundo:HEX(0x2a2f33)});g.quad(W.P(u-.25,1.35,-E-.01),W.P(u+.25,1.35,-E-.01),W.P(u+.25,2.7,-E-.01),W.P(u-.25,2.7,-E-.01),HEX(0x8f9aa0),W.P(u,2,5));ancora(g,W,W.L*.54,h-.35,'s')}
    for(const s of [1,-1])cunhal(g,[L/2,s*D/2],h,s>0?Math.PI:-Math.PI/2,.5);
    {const tp=topoEmpena(h,yr,D,99,99),p=u=>F.P(u,tp(u),.06);for(let i=0;i<10;i++){const u0=D*i/10,u1=D*(i+1)/10;g.quad(p(u0),p(u1),add(p(u1),[0,.15,0]),add(p(u0),[0,.15,0]),AZ2,F.IN(D/2,h))}}
    box(g,F.P(D/2,yr+.3,-.14),[.06,.36,.06],CALC);box(g,F.P(D/2,yr+.42,-.14),[.06,.06,.22],CALC);
    // dentro: lajes, bancos dos dois lados do corredor, o degrau e o altar com a cruz
    pisoG(g,cx-r+E,L/2-E,-D/2+E,D/2-E,[HEX(0x6a6c6e),HEX(0x5c5f62)],.6);for(let i=0;i<3;i++)for(const s of [-1,1])banco(g,[L/2-1.4-i*.95,0,s*1.05],Math.PI/2,.6);
    box(g,[cx-.2,.08,0],[.9,.08,1.3],AZ);box(g,[cx-.75,.6,0],[.32,.44,.75],{top:HEX(0xd8d2c4),side:CALC,bot:CALC});box(g,[cx-.9,1.5,0],[.03,.45,.03],HEX(0x8a6a2e));box(g,[cx-.9,1.65,0],[.03,.03,.2],HEX(0x8a6a2e))});
  gr.at(0,0,0,ry,()=>{const T=telhadoF(gr,L,D,h,yr,ov,{tipo:'duas',mat:'ardosia',seed:7,ovx:.12}),ye=h-ov*T.k,apex=[cx,yr,0];
    for(let i=0;i<4;i++){const a0=Math.PI/2+Math.PI*i/4,a1=Math.PI/2+Math.PI*(i+1)/4,E0=[cx+Math.cos(a0)*(r+ov),ye,Math.sin(a0)*(r+ov)],E1=[cx+Math.cos(a1)*(r+ov),ye,Math.sin(a1)*(r+ov)],n=8;
      for(let q=0;q<n;q++){const t0=q/n,t1=(q+1)/n,l=(p,t)=>add(p,mul(sub(apex,p),t)),a=l(E0,t0),b=l(E1,t0),c=l(E1,t1),d=l(E0,t1),col=K(ARD[(q+i)%3],.95+.08*hash2(q,i));
        if(q<n-1)gr.quad(a,b,c,d,col,[cx,h-2,0]);else gr.tri(a,b,apex,col,[cx,h-2,0]);gr.quad(a,b,add(b,[0,-.12,0]),add(a,[0,-.12,0]),K(col,.6),[cx,h,0])}prism(gr,E0,apex,.05,.05,5,K(ARD[0],.8))}
    const x=L/2-1.15,b=.4,y0=yr-.45,y1=yr+.75,y2=yr+1.4;box(gr,[x,(y0+y1)/2,0],[b,(y1-y0)/2,b],{top:ARD[0],side:ARD[1],bot:ARD[2]});
    for(const sx of [-1,1])for(const sz of [-1,1])box(gr,[x+sx*(b-.05),(y1+y2)/2,sz*(b-.05)],[.05,(y2-y1)/2,.05],HEX(0x3a3530));box(gr,[x,(y1+y2)/2,0],[b-.07,(y2-y1)/2-.02,b-.07],{top:HEX(0x1c1d1f),side:HEX(0x26282a),bot:HEX(0x1c1d1f)});
    blob(gr,[x,y1+.32,0],[.18,.21,.18],HEX(0x8a6a2e),33,.1);box(gr,[x,y2+.04,0],[b+.07,.04,b+.07],HEX(0x3a3530));prism(gr,[x,y2+.07,0],[x,y2+1.95,0],b+.04,.02,8,ARD[0],true,i=>K(ARD[i%3],.95+.08*(i%2)));
    box(gr,[x,y2+2.15,0],[.02,.24,.02],FER);box(gr,[x,y2+2.22,0],[.02,.02,.11],FER)});return o.casa?{L:D,D:L,h,yr,E,PL:CAP_PL,JL:CAP_JL}:{L:D,D:L+r,h,yr}}
// ---------- cercas e muros do campo
// cerca de vime trançado (a dos currais): estacas e faixas passando ora por dentro ora por fora
function cercaVime(g,len,seed){const R=rng(seed||4),n=Math.max(2,Math.round(len/.45)),C=[HEX(0x7a6846),HEX(0x6e5d3e),HEX(0x85724e)];
  for(let i=0;i<=n;i++){const x=-len/2+len*i/n;prism(g,[x,-.1,0],[x+(R()-.5)*.04,1.18,0],.03,.025,4,MADF[1])}
  for(let r=0;r<7;r++){const y=.12+r*.14;for(let i=0;i<n;i++){const x0=-len/2+len*i/n,x1=-len/2+len*(i+1)/n,s=((i+r)&1)?1:-1;viga(g,[x0,y,s*.035],[x1,y,-s*.035],.05,.11,C[(i+r)%3])}}}
// cerca de tábuas em pé, de pontas aparadas; algumas faltam ou pendem
function cercaTabuas(g,len,seed){const R=rng(seed||6),n=Math.round(len/.16);for(const y of [.3,.95])viga(g,[-len/2,y,-.03],[len/2,y,-.03],.04,.08,MADF[1]);
  for(let x=-len/2;x<=len/2+1e-6;x+=1.6)prism(g,[x,-.1,-.07],[x,1.2,-.07],.05,.05,4,MADF[0]);
  for(let i=0;i<n;i++){if(R()<.07)continue;const x=-len/2+(i+.5)*len/n,H=1.25+R()*.12,lean=R()<.06?(R()-.5)*.3:0,c=K(MADF[i%3],.9+R()*.2);
    g.quad([x-.065,0,0],[x+.065,0,0],[x+.065+lean,H,0],[x-.065+lean,H,0],c,[x,.5,-1]);g.tri([x-.065+lean,H,0],[x+.065+lean,H,0],[x+lean,H+.1,0],c,[x,.5,-1])}}
// muro baixo de pedra solta, com a fiada de cima de pedras em pé
function muroPedra(g,len,seed){const R=rng(seed||8);for(let r=0;r<3;r++){let x=-len/2;while(x<len/2-.05){const w=Math.min(len/2-x,.35+R()*.4);box(g,[x+w/2,.13+r*.26,(R()-.5)*.04],[w/2-.01,.13,.2+R()*.03],K(PEDRA[Math.floor(R()*3)],.92+R()*.16),(R()-.5)*.06);x+=w}}
  for(let x=-len/2+.1;x<len/2;x+=.22)box(g,[x,.9+R()*.04,0],[.085,.13+R()*.04,.17],K(PEDRA[Math.floor(R()*3)],.85+R()*.2),0)}
// cancela de cinco barras com a escora em diagonal, entre dois esteios
function cancela(g,w,ang){for(const s of [-1,1])prism(g,[s*(w/2+.1),-.1,0],[s*(w/2+.1),1.35,0],.09,.08,6,MADF[0]);
  g.at(-w/2,0,0,ang||0,()=>{for(let i=0;i<5;i++)viga(g,[0,.25+i*.22,0],[w,.25+i*.22,0],.035,.09,MADF[i%3]);for(const x of [.04,w-.04,w/2])viga(g,[x,.2,.02],[x,1.2,.02],.04,.08,MADF[1]);viga(g,[.05,.25,.03],[w-.05,1.13,.03],.035,.08,MADF[1])})}
// pilha de lenha entre duas estacas, com o cepo e o machado; e o bebedouro de pedra
function lenha(g,seed){const R=rng(seed||2),C=HEX(0x6a563e);for(let r=0;r<5;r++)for(let i=0;i<9-(r%2);i++){const x=-1+i*.24+(r%2)*.12;prism(g,[x,.1+r*.19,-.4],[x+(R()-.5)*.03,.1+r*.19,.4],.1,.1,6,K(C,.85+R()*.3),true,j=>K(C,.8+.12*(j%3)))}
  for(const x of [-1.15,1.1])prism(g,[x,-.1,0],[x,1.15,0],.05,.05,4,MADF[1]);prism(g,[1.9,0,0],[1.9,.45,0],.3,.28,8,HEX(0x5c4a36));viga(g,[1.9,.45,0],[2.2,.95,.1],.03,.03,MADF[2]);box(g,[1.92,.5,.01],[.1,.07,.02],FER,.3)}
function bebedouro(g){const P0=PEDRA[0],P1=PEDRA[1],P2=PEDRA[2];
  // a pia de pedra: quatro paredes, o fundo, a água, os dois calços e as marcas do cinzel
  for(const s of [-1,1]){box(g,[0,.3,s*.31],[.95,.2,.05],{top:P2,side:K(P0,s>0?1:.9),bot:P1});box(g,[s*.9,.3,0],[.05,.2,.26],{top:P2,side:P0,bot:P1});box(g,[s*.6,.06,0],[.14,.06,.3],K(P1,.85))}
  box(g,[0,.14,0],[.85,.04,.26],P1);g.quad([-.85,.44,-.26],[.85,.44,-.26],[.85,.44,.26],[-.85,.44,.26],PAL.water,null,true);
  for(let k=0;k<5;k++)box(g,[-.76+k*.38,.3,.362],[.004,.19,.002],K(P0,.7));blob(g,[-.93,.5,.33],[.05,.03,.05],K(P2,1.05),4,.3);
  // a bomba: a laje, o corpo de ferro com os aros e a tampa, a bica com o apoio e a alavanca com o punho de madeira
  box(g,[1.5,.03,0],[.28,.03,.28],K(P1,.95));prism(g,[1.5,.06,0],[1.5,.2,0],.1,.085,8,FER);prism(g,[1.5,.2,0],[1.5,1.12,0],.07,.062,8,K(FER,1.1));prism(g,[1.5,1.12,0],[1.5,1.2,0],.085,.085,8,FER);prism(g,[1.5,1.2,0],[1.5,1.3,0],.085,.02,8,K(FER,1.15),true);
  for(const y of [.45,.9])prism(g,[1.5,y,0],[1.5,y+.03,0],.078,.078,8,K(FER,.75),false);
  viga(g,[1.44,.98,0],[1.12,.95,0],.05,.05,FER);viga(g,[1.14,.95,0],[1.1,.84,0],.045,.045,FER);viga(g,[1.42,.78,0],[1.2,.93,0],.02,.02,K(FER,.8));
  viga(g,[1.5,1.14,0],[1.66,1.22,0],.03,.05,FER);viga(g,[1.64,1.22,0],[2.08,1.5,0],.026,.03,K(FER,1.1));prism(g,[2.05,1.48,0],[2.16,1.55,0],.03,.03,6,MADF[1],true)}
// ---------- VEÍCULOS --------------------------------------------------------------------------------------------------
// viga: caixa entre dois pontos, com largura w, altura hh (o 'em cima' é o mundo y)
function viga(g,p0,p1,w,hh,col,cTop){const d=nrm(sub(p1,p0)),s=nrm(crs(d,[0,1,0]).map((v,i)=>v||(i===0?1e-6:0))),u=crs(s,d),V=[];
  for(const a of [p0,p1])for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])V.push(add(a,add(mul(s,i*w/2),mul(u,j*hh/2))));const m=mul(add(p0,p1),.5);
  const F=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[0,3,2,1],[4,5,6,7]];F.forEach((f,i)=>g.quad(V[f[0]],V[f[1]],V[f[2]],V[f[3]],i===2&&cTop?cTop:K(col,i===0?.75:i===1||i===3?.9:1),m))}
// roda de raios: cambas de madeira com o aro de ferro por fora, cubo com cintas, n raios. Gira em torno de x
function rodaF(g,c,r,o){o=o||{};const n=o.n||12,seg=24,w=o.w||.085,tk=o.tk||.075,cor=o.cor||MADF[0],hr=r*.15,hl=o.hl||.34,X=c[0],
  P=(a,rad,x)=>[X+x,c[1]+Math.sin(a)*rad,c[2]+Math.cos(a)*rad],ctr=[X,c[1],c[2]];
  for(let i=0;i<seg;i++){if(o.quebra&&i>=o.quebra[0]&&i<o.quebra[1])continue;const a0=2*Math.PI*i/seg,a1=2*Math.PI*(i+1)/seg;
    g.quad(P(a0,r,-w/2),P(a1,r,-w/2),P(a1,r,w/2),P(a0,r,w/2),FER,ctr);g.quad(P(a0,r-tk,-w/2),P(a1,r-tk,-w/2),P(a1,r-tk,w/2),P(a0,r-tk,w/2),K(cor,.8),P((a0+a1)/2,r*2,0));
    for(const x of [-w/2,w/2])g.quad(P(a0,r-tk,x),P(a1,r-tk,x),P(a1,r,x),P(a0,r,x),K(cor,.95+.08*(i%2)),[X-x*4,c[1],c[2]])}
  prism(g,[X-hl/2,c[1],c[2]],[X+hl/2,c[1],c[2]],hr,hr*.8,8,cor);for(const x of [-hl/2+.03,hl/2-.03])prism(g,[X+x-.02,c[1],c[2]],[X+x+.02,c[1],c[2]],hr+.012,hr+.012,8,FER,false);
  for(let i=0;i<n;i++){if(o.quebra&&i*seg/n>=o.quebra[0]&&i*seg/n<o.quebra[1])continue;const a=2*Math.PI*(i+.5)/n;prism(g,P(a,hr*.9,0),P(a,r-tk,-.02),.026,.02,4,K(cor,1.05),false)}}
// carroça flamenga de dois rodados: caixa de grade (travessas e fueiros), rodas grandes pintadas de vermelho-óxido, varais
// apoiados no chão (por isso ela tomba para a frente); carga: 'feno', 'armas' (caixas de mosquetes e barris de pólvora) ou nada
function carrocaF(g,o){o=o||{};const r=.82,ay=r,tilt=Math.atan2(ay-.06,3.25),WD=MADF,R=rng(o.seed||5),RC=o.rodas||HEX(0x7a3d2a);
  for(const s of [-1,1])rodaF(g,[s*.9,ay,0],r,{cor:RC,hl:.36});
  g.at(0,ay,0,0,()=>{viga(g,[-.98,0,0],[.98,0,0],.12,.12,WD[1]);
    box(g,[0,.2,-.15],[.72,.04,1.45],{top:WD[2],side:WD[1],bot:WD[1]});
    for(const s of [-1,1]){viga(g,[s*.74,.3,-1.6],[s*.74,.3,1.3],.07,.08,WD[0]);viga(g,[s*.78,.86,-1.6],[s*.78,.86,1.35],.07,.07,WD[0]);
      for(let z=-1.5;z<=1.25;z+=.27)viga(g,[s*.75,.22,z],[s*.79,.9,z+.02],.045,.045,WD[(Math.round(z*4)&1)?2:1])}
    for(const z of [-1.6,1.3]){viga(g,[-.75,.32,z],[.75,.32,z],.06,.08,WD[0]);viga(g,[-.78,.84,z],[.78,.84,z],.06,.07,WD[0]);for(let x=-.6;x<=.61;x+=.3)viga(g,[x,.3,z],[x,.86,z],.04,.04,WD[1])}
    for(const s of [-1,1])viga(g,[s*.5,.12,.8],[s*.55,.12,4.25],.1,.1,WD[1]);viga(g,[-.55,.12,3.0],[.55,.12,3.0],.07,.07,WD[0]);
    if(o.carga==='feno')blob(g,[0,.85,-.15],[.85,.55,1.55],PAL2[2],41,.25);
    if(o.carga==='armas'){caixaMosquete(g,[-.3,.39,-.6],0);caixaMosquete(g,[.32,.39,-.6],0);caixaMosquete(g,[0,.71,-.55],.05);barril(g,[-.4,.22,.7],.5);barril(g,[.35,.22,.65],.5);barril(g,[0,.22,.95],.5);
      lonaDobrada(g,[0,.55,.65],[.6,.12,.25])}
  },1,tilt)}
// barril e barrilete de pólvora: aduelas abauladas e três ou quatro arcos de ferro
function barril(g,c,H,o){o=o||{};const rr=o.r||H*.4,cor=o.cor||HEX(0x6e5236),n=10,lv=[0,.25,.5,.75,1],rad=t=>rr*(1+.12*Math.sin(Math.PI*t)),P=[];
  for(const t of lv)P.push(t);for(let i=0;i<lv.length-1;i++)prism(g,[c[0],c[1]+H*lv[i],c[2]],[c[0],c[1]+H*lv[i+1],c[2]],rad(lv[i]),rad(lv[i+1]),n,cor,i===0||i===lv.length-2,j=>K(cor,j%2?.92:1.05));
  for(const t of [.08,.3,.7,.92])prism(g,[c[0],c[1]+H*t-.012,c[2]],[c[0],c[1]+H*t+.012,c[2]],rad(t)+.008,rad(t)+.008,n,FER,false)}
// caixa de mosquetes: comprida, de pinho, com as travessas escuras nas pontas e as alças de corda
function caixaMosquete(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{box(g,[0,0,0],[.66,.15,.22],{top:K(PINHO,1.05),side:PINHO,bot:K(PINHO,.7)});
  for(const x of [-.58,0,.58])box(g,[x,0,0],[.05,.16,.235],K(PINHO,.75));for(const z of [-.075,.075])box(g,[0,.152,z],[.655,.003,.003],K(PINHO,.55));
  for(const s of [-1,1]){box(g,[0,.02,s*.222],[.66,.004,.002],K(PINHO,.6));viga(g,[s*.67,.04,-.09],[s*.72,-.03,0],.02,.02,HEX(0x8a7a5a));viga(g,[s*.72,-.03,0],[s*.67,.04,.09],.02,.02,HEX(0x8a7a5a))}
  box(g,[.28,.02,.2225],[.12,.05,.002],HEX(0x2a2622))})}
function caixaCartuchos(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{const B2=HEX(0x4e3e2a);box(g,[0,0,0],[.26,.15,.18],{top:HEX(0x6e5636),side:HEX(0x5e4a30),bot:HEX(0x4a3a26)});box(g,[0,.165,0],[.275,.018,.195],B2);
  for(const s of [-1,1]){box(g,[s*.2,0,0],[.022,.155,.186],K(B2,.9));viga(g,[s*.27,.03,-.06],[s*.3,-.04,0],.018,.018,HEX(0x8a7a5a));viga(g,[s*.3,-.04,0],[s*.27,.03,.06],.018,.018,HEX(0x8a7a5a))}
  box(g,[0,.03,.182],[.07,.05,.002],HEX(0x2a2622));box(g,[0,.185,.19],[.03,.012,.012],FER)})}
function lonaDobrada(g,c,h){blob(g,c,h,LONA,77,.25)}
// toldo de lona sobre arcos: semielipses de z0 a z1, largura w, do pé y0 ao alto y1; frente fechada (franzida), trás aberta
function toldo(g,z0,z1,w,y0,y1,o){o=o||{};const na=10,nz=o.nz||8,arc=(a,z)=>{const sag=.05*Math.abs(Math.sin(Math.PI*((z-z0)/(z1-z0))*(o.arcos||4)));return [Math.cos(a)*(w-sag*.5),y0+Math.sin(a)*(y1-y0-sag),z]};
  const dirt=HEX(0x8a8068);for(let i=0;i<nz;i++){const za=z0+(z1-z0)*i/nz,zb=z0+(z1-z0)*(i+1)/nz;for(let j=0;j<na;j++){const a0=Math.PI*j/na,a1=Math.PI*(j+1)/na;if(o.rasgo&&o.rasgo(i,j))continue;
      const c=mix(K(LONA,.95+.06*hash2(i,j)),dirt,.35*Math.max(0,1-Math.sin((a0+a1)/2)*1.6));g.quad(arc(a0,za),arc(a1,za),arc(a1,zb),arc(a0,zb),c,[0,y0,(za+zb)/2])}}
  for(let k=0;k<=(o.arcos||4);k++){const z=z0+(z1-z0)*k/(o.arcos||4);for(let j=0;j<na;j++)prism(g,add(arc(Math.PI*j/na,z),[0,0,0]),arc(Math.PI*(j+1)/na,z),.025,.025,4,MADF[1],false)}
  // frente fechada: a lona franzida para dentro; atrás, o cordão franzido em volta da boca
  {const c=[0,y0+(y1-y0)*.45,z1-.25];for(let j=0;j<na;j++)g.tri(arc(Math.PI*j/na,z1),arc(Math.PI*(j+1)/na,z1),c,K(LONA,j%2?.86:.94),[0,y0,z0])}
  for(let j=0;j<na;j++)prism(g,arc(Math.PI*j/na,z0),arc(Math.PI*(j+1)/na,z0),.045,.045,4,K(LONA,.75),false);
  // a seta larga (propriedade da Coroa) de cada lado
  if(o.seta!==false)for(const s of [-1,1]){const zc=(z0+z1)/2,a=Math.PI*(s>0?.22:.78),p=(dz,da)=>{const q=arc(a+da,zc+dz);return add(q,[Math.cos(a+da)*.012,Math.sin(a+da)*.012,0])};
    const stroke=(A,B)=>{const d=.045;g.quad(add(A,[0,0,-d]),add(B,[0,0,-d]),add(B,[0,0,d]),add(A,[0,0,d]),HEX(0x1e1e1e),[0,y0,zc])};
    g.quad(p(-.04,-.16*s),p(.04,-.16*s),p(.04,.14*s),p(-.04,.14*s),HEX(0x1e1e1e),[0,y0,zc]);g.quad(p(-.2,.02*s),p(-.14,.02*s),p(.0,.14*s),p(-.04,.14*s),HEX(0x1e1e1e),[0,y0,zc]);g.quad(p(.2,.02*s),p(.14,.02*s),p(.0,.14*s),p(.04,.14*s),HEX(0x1e1e1e),[0,y0,zc])}}
// timão com a balancinha (a lança da carroça de quatro rodas), apoiado no chão
function timao(g,z0,y0,L){viga(g,[0,y0,z0],[0,.08,z0+L],.1,.1,MADF[1]);viga(g,[-.55,.14,z0+L*.55],[.55,.14,z0+L*.55],.08,.08,MADF[0])}
// carroção de víveres do exército: quatro rodas (as da frente menores), caixa de tábuas, toldo de lona com a seta larga,
// a carga aparecendo atrás (barris, sacas, uma caixa)
function carrocao(g,o){o=o||{};const rf=.56,rb=.74,zf=1.35,zb=-1.25,WD=MADF;
  for(const s of [-1,1]){rodaF(g,[s*.86,rf,zf],rf,{cor:WD[0],n:10});rodaF(g,[s*.9,rb,zb],rb,{cor:WD[0]})}
  viga(g,[-.95,rf,zf],[.95,rf,zf],.12,.12,WD[1]);viga(g,[-.98,rb,zb],[.98,rb,zb],.12,.12,WD[1]);viga(g,[0,.82,zb],[0,.82,zf],.12,.1,WD[1]);
  box(g,[0,1.0,0],[.68,.05,1.95],{top:WD[2],side:WD[1],bot:WD[1]});
  for(const s of [-1,1]){const k=6;for(let i=0;i<k;i++){const z0=-1.95+3.9*i/k,z1=-1.95+3.9*(i+1)/k;g.quad([s*.7,1.02,z0],[s*.7,1.02,z1],[s*.78,1.52,z1],[s*.78,1.52,z0],K(WD[i%3],.95),[0,1.2,(z0+z1)/2])}
    viga(g,[s*.79,1.5,-1.98],[s*.79,1.5,1.98],.06,.07,WD[1]);for(const z of [-1.6,-.5,.6,1.7])viga(g,[s*.74,1.05,z],[s*.79,1.5,z],.05,.04,FER)}
  g.quad([-.7,1.02,1.95],[.7,1.02,1.95],[.76,1.5,1.95],[-.76,1.5,1.95],WD[1],[0,1.2,0]);
  toldo(g,-1.85,1.85,.8,1.48,2.62,{rasgo:o.rasgo});
  if(o.carga!==false){barril(g,[-.3,1.05,-1.45],.62,{r:.24});barril(g,[.3,1.05,-1.5],.62,{r:.24});blob(g,[0,1.38,-1.2],[.32,.24,.22],HEX(0xb5a27a),13,.2);blob(g,[.38,1.82,-1.25],[.3,.2,.22],HEX(0xa8956e),17,.2);caixaMosquete(g,[-.2,1.86,-1.1],.08)}
  timao(g,zf+.1,.6,3.1)}
// carro de munição da Artilharia Real: caixa comprida de tampa em duas águas, cinza-chumbo, ferragens pretas, a roda de
// reserva presa atrás
function carroMunicao(g,o){o=o||{};const rf=.6,rb=.74,zf=1.3,zb=-1.2,C=CINZA,C2=CINZA2;
  for(const s of [-1,1]){rodaF(g,[s*.86,rf,zf],rf,{cor:C,n:12});rodaF(g,[s*.9,rb,zb],rb,{cor:C})}
  viga(g,[-.95,rf,zf],[.95,rf,zf],.12,.12,C2);viga(g,[-.98,rb,zb],[.98,rb,zb],.12,.12,C2);viga(g,[0,.85,zb-.3],[0,.85,zf],.12,.1,C2);
  box(g,[0,1.38,0],[.55,.3,1.5],{top:C,side:C,bot:C2});
  for(const s of [-1,1]){const k=6;for(let i=0;i<k;i++){const z0=-1.52+3.04*i/k,z1=-1.52+3.04*(i+1)/k;g.quad([s*.58,1.68,z0],[s*.58,1.68,z1],[0,1.96,z1],[0,1.96,z0],K(C,.96+.06*(i%2)),[0,1.2,(z0+z1)/2])}}
  g.tri([-.58,1.68,1.52],[.58,1.68,1.52],[0,1.96,1.52],C2,[0,1.6,0]);g.tri([-.58,1.68,-1.52],[.58,1.68,-1.52],[0,1.96,-1.52],C2,[0,1.6,0]);
  for(const z of [-1.2,-.6,0,.6,1.2]){for(const s of [-1,1])g.quad([s*.6,1.69,z-.035],[s*.6,1.69,z+.035],[0,1.98,z+.035],[0,1.98,z-.035],FER,[0,1.6,z]);box(g,[0,1.38,z],[.565,.31,.035],FER)}
  for(const z of [-.9,.3])box(g,[.57,1.5,z],[.02,.07,.05],FER);
  g.at(0,1.05,-1.95,0,()=>{box(g,[0,0,0],[.06,.25,.06],FER);g.at(0,0,0,Math.PI/2,()=>rodaF(g,[0,.25,0],.62,{cor:C,hl:.25}))});
  timao(g,zf+.1,.6,3.0)}
// canhão de 9 libras britânico em reparo de flecha inteiriça (block trail), cinza com ferragens pretas, e o armão com o
// cofre de munição, um pouco atrás com o timão para o outro lado
function canhao(g,o){o=o||{};const r=.72,C=CINZA,C2=CINZA2,BR=HEX(0x2c2e31);
  g.at(0,0,o.z||0,0,()=>{for(const s of [-1,1])rodaF(g,[s*.8,r,0],r,{cor:C});viga(g,[-.92,r,0],[.92,r,0],.13,.14,C2);
    viga(g,[0,.82,.25],[0,.12,-2.6],.32,.26,C);box(g,[0,.1,-2.62],[.17,.06,.1],FER);prism(g,[-.12,.2,-2.5],[.12,.2,-2.5],.05,.05,6,FER,false);
    for(const s of [-1,1]){viga(g,[s*.21,1.0,.38],[s*.21,.76,-.75],.07,.3,C);box(g,[s*.48,.98,-.05],[.2,.16,.22],{top:C,side:C2,bot:C2})}
    // o cano: culatra, reforços, bolada fina até a boca, o botão da culatra e os munhões
    const B=[[-.78,.0],[-.75,.17],[-.2,.165],[-.18,.18],[-.1,.155],[.55,.13],[.57,.145],[.62,.122],[1.45,.105],[1.5,.125],[1.6,.12],[1.62,.095]];
    for(let i=0;i<B.length-1;i++)prism(g,[0,1.05,B[i][0]],[0,1.05,B[i+1][0]],Math.max(.02,B[i][1]),Math.max(.02,B[i+1][1]),10,BR,i===0||i===B.length-2);
    blob(g,[0,1.05,-.88],[.06,.06,.07],BR,3,.1);prism(g,[0,1.05,-.82],[0,1.05,-.78],.035,.035,6,BR,false);prism(g,[-.25,1.05,.05],[.25,1.05,.05],.05,.05,8,BR);
    // o soquete e a escova presos à flecha
    viga(g,[.12,.62,-.2],[.12,.24,-2.2],.03,.03,MADF[2])});
  // o armão
  g.at(0,0,(o.z||0)-4.3,Math.PI,()=>{for(const s of [-1,1])rodaF(g,[s*.8,r,0],r,{cor:C});viga(g,[-.92,r,0],[.92,r,0],.13,.14,C2);
    box(g,[0,1.13,-.05],[.58,.27,.32],{top:C,side:C,bot:C2});for(const x of [-.42,0,.42])box(g,[x,1.13,-.05],[.03,.28,.33],FER);
    viga(g,[0,.72,.2],[0,.08,3.0],.1,.1,C2);viga(g,[-.5,.4,1.3],[.5,.4,1.3],.08,.08,C2)})}
// mosquete (Brown Bess): coronha, a arma, o cano e a baioneta; p0 = o couce, dir para a boca
function mosquete(g,p0,dir,baio){const d=nrm(dir),at=t=>add(p0,mul(d,t)),WD=HEX(0x6a4428),BR=HEX(0x4a4a4c);
  prism(g,at(0),at(.38),.05,.032,4,WD);prism(g,at(.38),at(1.32),.028,.022,4,WD);prism(g,at(.38),at(1.42),.012,.011,5,BR,false);if(baio)prism(g,at(1.42),at(1.86),.008,.003,3,HEX(0x9a9a98),false)}
// armas ensarilhadas: três mosquetes em pé com as baionetas cruzadas no alto
function ensarilhadas(g,c){for(let i=0;i<3;i++){const a=2*Math.PI*i/3+.3,b=add(c,[Math.cos(a)*.42,0,Math.sin(a)*.42]),top=add(c,[0,1.62,0]);mosquete(g,b,sub(top,b),1)}}
// pilha de balas de canhão em pirâmide
function balas(g,c,n){const rb=.105;for(let L=0;L<n;L++){const m=n-L;for(let i=0;i<m;i++)for(let j=0;j<m;j++){const x=c[0]+(i-(m-1)/2)*rb*2,z=c[2]+(j-(m-1)/2)*rb*2,y=c[1]+rb+L*rb*1.42;blob(g,[x,y,z],[rb,rb,rb],HEX(0x2e2f31),i*7+j+L*31,.05,.08)}}}
// pilha de munições e armas (um depósito no chão): caixas de mosquetes, cunhetes de cartuchos, barris de pólvora, balas e
// as armas ensarilhadas
function pilhaMunicao(g){caixaMosquete(g,[-.8,.15,0],0);caixaMosquete(g,[-.8,.15,.48],0);caixaMosquete(g,[-.8,.45,.24],.06);caixaMosquete(g,[-.75,.15,-.55],.12);
  caixaCartuchos(g,[.5,.15,-.4],.2);caixaCartuchos(g,[.95,.15,-.35],-.1);caixaCartuchos(g,[.72,.44,-.38],.3);
  barril(g,[.6,0,.5],.5);barril(g,[1.1,0,.6],.5);barril(g,[.85,0,1.05],.5);barril(g,[1.6,0,-.2],.5,{cor:HEX(0x5e4630)});
  balas(g,[-.4,0,-1.5],3);ensarilhadas(g,[1.9,0,.9])}
// destroços: um carroção tombado de lado, uma roda solta, a lona rasgada e a carga espalhada no chão
function destrocos(g){g.at(0,.72,0,0,()=>carrocao(g,{rasgo:(i,j)=>(i+j*3)%5===0||j>7,carga:false}),1,0,Math.PI/2*.92);
  g.at(-.2,.06,2.6,.5,()=>rodaF(g,[0,0,0],.74,{cor:MADF[0],quebra:[3,8]}),1,0,Math.PI/2);
  const R=rng(23);for(let i=0;i<4;i++){const x=1.2+R()*1.6,z=-1.5+R()*3;g.at(x,.24,z,R()*3,()=>barril(g,[0,-.24,0],.62,{r:.24}),1,Math.PI/2)}
  for(let i=0;i<4;i++)blob(g,[1.0+R()*1.8,.15,-1+R()*2.6],[.3,.16,.22],HEX(0xb5a27a),40+i,.25);caixaMosquete(g,[2.4,.15,1.4],.7)}

// ---------- VEGETAÇÃO de Flandres: o salgueiro podado das valas, a macieira dos pomares, o centeio alto de junho
// centeio: touceiras de colmos altos (mais altos que um homem, como em 1815), a espiga clara na ponta; 'pisado' abre um caminho
function centeio(g,M,area,dens,seed,o){o=o||{};const R=rng(seed||9),ST=[HEX(0x7d7a48),HEX(0x868250),HEX(0x747042)],EA=HEX(0xa89d62);
  for(let x=area[0];x<area[1];x+=dens)for(let z=area[2];z<area[3];z+=dens){const px=x+(R()-.5)*dens*.8,pz=z+(R()-.5)*dens*.8;if(o.avoid&&o.avoid(px,pz))continue;const y0=M?M.h(px,pz):0,pis=o.pisado&&o.pisado(px,pz);
    for(let b=0;b<4;b++){const a=R()*Math.PI*2,w=.03,dx=Math.cos(a),dz=Math.sin(a),L=pis?.5+R()*.3:1.5+R()*.4,lean=pis?.9:.06+R()*.08,qx=px+(R()-.5)*.12,qz=pz+(R()-.5)*.12,col=K(ST[Math.floor(R()*3)],GK*(.9+R()*.2));
      const A=[qx-dz*w,y0,qz+dx*w],B=[qx+dz*w,y0,qz-dx*w],T=[qx+dx*lean*L,y0+L*(pis?.45:1),qz+dz*lean*L];g.tri(A,B,T,col,[qx-dx,y0+L*.4,qz-dz]);
      if(!pis){const E=add(T,[dx*.04,.16,dz*.04]);g.tri(add(T,[-dz*.03,0,dx*.03]),add(T,[dz*.03,0,-dx*.03]),E,K(EA,GK*(.95+R()*.1)),[T[0]-dx,T[1],T[2]-dz])}}}}

// ---------- o campo do jogo: a barricada atravessa a calçada de Bruxelas; os infectados vêm pela estrada e pelo pasto
function campo(o){o=o||{};const g=Geo(),M=Mapa({mud:[-6,6],field:[-1,16,-30,-80],curve:3}),R=rng(77),gy=(x,z)=>M.h(x,z),props=[];
  terreno(g,M,{seed:3});calcada(g,M,-45,22,{gap:(x,z)=>z>.85&&z<1.55});sulcos(g,M,-45,22);pocas(g,M,[-10,10,-8,6],14,4);
  capim(g,M,[-15,15,-27,12],o.capim||900,11,{avoid:(x,z)=>Math.abs(x)<8&&z>-1&&z<5});capim(g,M,[-40,40,-60,30],o.capimLonge||700,13);
  centeio(g,M,[-44,-28,-46,-31],.42,17,{pisado:(x,z)=>Math.abs(x+36+(z+38)*.3)<.7});
  // cada peça é uma malha à parte, com o lugar e a altura do topo: a página esmaece as que taparem a vista
  const put=(x,z,ry,top,fn,k)=>{const q=Geo();q.at(x,gy(x,z),z,ry,()=>fn(q),k);const out=q.out();out.x=x;out.z=z;out.top=gy(x,z)+top;out.r=o.rr||0;props.push(out)};
  // construções: o corpo e o telhado em malhas separadas (o telhado some quando alguém entra)
  const putB=(x,z,ry,top,fn)=>{const q=Geo(),qr=Geo();let m;q.at(x,gy(x,z),z,ry,()=>qr.at(x,gy(x,z),z,ry,()=>{m=fn(q,qr)}));for(const [G2,rf] of [[q,0],[qr,1]]){const out=G2.out();out.x=x;out.z=z;out.ry=ry;out.top=gy(x,z)+top;out.roof=rf;out.casa=m;props.push(out)}};
  if(o.barricada!==false)put(0,0,0,-99,q=>barricada(q));
  // choupos ao longo da estrada só bem longe (e atrás da linha), carvalhos e árvores mortas no pasto
  for(let z=-66;z>-100;z-=7){const x=M.roadX(z);put(x-7.5,z,0,10,q=>choupo(q,Math.round(-z*3)));put(x+7.5,z+3.5,0,10,q=>choupo(q,Math.round(-z*5)+1))}
  for(let z=18;z<42;z+=7){put(-7.5,z,0,10,q=>choupo(q,z*3));put(7.5,z+3.5,0,10,q=>choupo(q,z*5+1))}
  [[-34,-2],[24,-36],[31,8],[-22,18],[38,-14],[-45,-30],[45,25],[28,-48],[-40,10]].forEach((qq,i)=>put(qq[0],qq[1],R()*6,9,q=>carvalho(q,100+i)));
  [[-17,-22],[18,-19],[-13,8],[21,3]].forEach((qq,i)=>put(qq[0],qq[1],R()*6,4.5,q=>arvoreMorta(q,200+i)));
  [[-15.5,-8],[-16,4],[16,-12],[15.5,9],[-19,12],[19,-24]].forEach((qq,i)=>put(qq[0],qq[1],R()*6,1.5,q=>arbusto(q,300+i)));
  [[11,-41,-34],[-11,14,30],[11,14,30]].forEach((qq,i)=>put(qq[0],(qq[1]+qq[2])/2,Math.PI/2,1.4,q=>sebe(q,qq[2]-qq[1],400+i)));
  [[-10.4,-24,-10],[10.4,-26,-14],[10.4,-8,2]].forEach((qq,i)=>put(qq[0],(qq[1]+qq[2])/2,Math.PI/2,1.2,q=>cerca(q,qq[2]-qq[1],500+i,.3)));
  // a quinta à esquerda (casa, muro com portão, poço, meda, lenha e o pomar), o celeiro à direita, a casa queimada, o casebre,
  // a casa de tijolo e a estalagem à beira da estrada, e a capela ao longe
  putB(-21,-8,Math.PI/2+.05,5.6,(q,r)=>casaV(q,CASAS.casa,r));put(-15.6,-14,Math.PI/2,2.4,q=>muro(q,9,{seteira:1}));put(-15.6,-3.5,Math.PI/2,3,q=>portao(q,{}));put(-15.6,3,Math.PI/2,2.4,q=>muro(q,9,{seteira:1,seed:4}));
  put(-19,4,0,3,q=>poco(q));put(-25,6,0,3.4,q=>meda(q,3));put(-24,-1,.2,1.3,q=>lenha(q,3));put(-18,-12,1.5,1.3,q=>bebedouro(q));
  putB(20,-6,-Math.PI/2,7.4,(q,r)=>celeiroF(q,{},r));putB(16.5,-27,-.4,5.5,(q,r)=>casaV(q,CASAS.ruina,r));putB(19,10,-Math.PI/2-.1,4.8,(q,r)=>casaV(q,CASAS.casebre,r));
  putB(-13.5,-36,Math.PI/2,6.2,(q,r)=>casaV(q,CASAS.tijolo,r));putB(13.5,-44,-Math.PI/2,7.6,(q,r)=>casaV(q,CASAS.estalagem,r));
  putB(-14,-50,.3,9.5,(q,r)=>capelaF(q,{},r));put(-12,-28,1.1,3.4,q=>meda(q,8));
  put(15,4,Math.PI/2,1.3,q=>cercaVime(q,7,3));put(16.5,15,0,1.4,q=>cercaTabuas(q,6,5));put(-11,-33,Math.PI/2,1.1,q=>muroPedra(q,8,7));put(10.6,-33,Math.PI/2,1.4,q=>cancela(q,2.6,.7));
  [[-9,-58],[9,-62],[-9.5,30],[26,-20]].forEach((qq,i)=>put(qq[0],qq[1],R()*6,9,q=>olmo(q,800+i)));
  for(let i=0;i<9;i++){const x=-31+(i%3)*4.2+(R()-.5),z=-23+Math.floor(i/3)*4.4+(R()-.5);put(x,z,R()*6,4,q=>macieira(q,600+i))}
  for(let i=0;i<7;i++){const z=-30-i*4.5;put(13.2+(R()-.5)*.6,z,R()*6,4.5,q=>salgueiro(q,700+i))}
  // o comboio do batalhão atrás da linha, nas pontas (para não tapar os homens): víveres, munição, a carroça das armas e o depósito
  put(-11.5,6,.15,2.8,q=>carrocao(q,{}));put(11.8,6.5,-.2,2,q=>carroMunicao(q,{}));put(-12.2,12,.5,2,q=>carrocaF(q,{carga:'armas'}));
  put(-9.6,3.2,.3,1.8,q=>pilhaMunicao(q));put(9.8,3.4,-.4,1.8,q=>{ensarilhadas(q,[0,0,0]);ensarilhadas(q,[1.2,0,.3]);balas(q,[.4,0,1.1],3)});
  // destroços da batalha do lado dos infectados: o carroção tombado, o canhão abandonado com o armão, a carroça de feno
  put(11.5,-17,.4,2.2,q=>destrocos(q));put(-12.5,-20,-1.2,2,q=>canhao(q,{}));put(14,14,-.6,2.4,q=>carrocaF(q,{carga:'feno'}));
  for(let i=0;i<10;i++){const x=(R()-.5)*26,z=-25+R()*36;if(Math.abs(x)<8&&z>-1&&z<5)continue;g.at(x,gy(x,z),z,0,()=>pedra(g,[0,.05,0],.12+R()*.18,i+1))}
  return {g:g.out(),props,M}}
// ---------- árvores leves, para as matas e as linhas de árvores do mapa grande: tronco e três ou quatro massas de folhas
// (umas cem faces, contra duas a três mil das árvores de perto)
// moinho de vento de poste (para o horizonte): o corpo de tábuas num cavalete, o telhado e as quatro velas
function moinho(g,ang){const W=HEX(0x6a5a48),W2=HEX(0x5a4c3c);for(let i=0;i<4;i++){const a=i*1.571+.785;prism(g,[Math.cos(a)*2.2,0,Math.sin(a)*2.2],[0,3.2,0],.16,.14,4,W2,false)}prism(g,[0,0,0],[0,4,0],.3,.28,6,W2,false);
  box(g,[0,6.1,0],[1.7,2.2,2.0],{top:W2,side:W,bot:W2});for(const s of [-1,1])g.quad([s*1.75,8.3,-2.05],[s*1.75,8.3,2.05],[0,9.9,2.05],[0,9.9,-2.05],HEX(0x4a4038),[0,7,0]);for(const z of [-2.05,2.05])g.tri([-1.75,8.3,z],[1.75,8.3,z],[0,9.9,z],W,[0,7,0]);
  g.at(0,7.2,2.15,0,()=>{for(let i=0;i<4;i++)g.at(0,0,0,0,()=>{box(g,[0,3.1,0],[.07,3.1,.05],W2);g.quad([.1,1.2,.03],[.95,1.2,.03],[.95,6.1,.03],[.1,6.1,.03],HEX(0xb9ae98))},1,0,(ang||.4)+i*1.5708)})}
// ---------- as obras do pioneiro: a barricada (trave, estacas cruzadas de ponta afiada, tábuas pregadas e sacos de terra ao pé)
// e a trincheira (o fosso com estacas no fundo e o parapeito de terra do lado dos homens). Três metros cada, frente para +z
function barricadaP(g,seed){const R=rng(seed||5),M1=HEX(0x6a4a2c),M2=HEX(0x7a5a38),SA=[HEX(0xb89a68),HEX(0xa98d5e),HEX(0xa08458)];
  viga(g,[-1.5,.64,0],[1.5,.64,0],.09,.09,M1);
  for(let i=0;i<5;i++){const x=-1.3+i*.65;prism(g,[x,0,-.45],[x+(R()-.5)*.06,1.28,.46],.05,.012,5,M2);prism(g,[x+.32,0,.45],[x+.32+(R()-.5)*.06,1.2,-.44],.05,.012,5,M1)}
  for(const y of [.32,.92])viga(g,[-1.45,y,-.14],[1.45,y+(R()-.5)*.1,-.14],.03,.15,K(PINHO,.75+R()*.2));
  for(let i=0;i<5;i++)blob(g,[-1.2+i*.6+(R()-.5)*.08,.13,-.42],[.32,.14,.2],SA[i%3],(seed||5)*3+i,.18,.1)}
// v83: ESTACAS: uma fiada de paus aguçados cravados no chão, inclinados para fora (+z, o lado do inimigo), presos por uma travessa;
// na frente, uma segunda fiada mais baixa. Quem vem de fora espeta-se nelas
// v83: a janela do térreo vista de fora: três tábuas pregadas de través (reforçada) ou o vão escuro com os restos das portadas
// (quebrada). c = o meio do vão no chão, ry = a normal para fora, e = meia espessura da parede
function janelaTabuas(g,c,ry,quebrada,e,seed){const R=rng(seed||3),cs=Math.cos(ry),sn=Math.sin(ry),P=(u,y,d)=>[c[0]+u*cs+d*sn,c[1]+y,c[2]-u*sn+d*cs],d0=(e||.14)+.05,M=[HEX(0x8a6a44),HEX(0x7a5c3a),HEX(0x96754c)];
  if(quebrada){box(g,P(0,1.425,d0-.03),[.375,.475,.012],HEX(0x0c0a09),ry);viga(g,P(-.52,1.62,d0),P(-.16,1.5,d0+.02),.035,.14,M[0]);viga(g,P(.5,1.86,d0),P(.3,1.22,d0+.03),.035,.13,M[1]);viga(g,P(-.3,.02,d0+.35),P(.25,.04,d0+.55),.13,.035,M[2]);return}
  [[1.14,.05],[1.43,-.07],[1.72,.04]].forEach((q,k)=>{const t=q[1]+(R()-.5)*.05,l=.52+R()*.06;viga(g,P(-l,q[0]-t,d0),P(l,q[0]+t,d0),.035,.15,M[k]);for(const s of [-1,1])box(g,P(s*(l-.08),q[0]+s*t*.85,d0+.02),[.012,.012,.006],HEX(0x2a2a2c),ry)})}
function estacas(g,seed){const R=rng(seed||9),M1=HEX(0x6a4a2c),M2=HEX(0x7d5d3a),M3=HEX(0x8f6f48);
  viga(g,[-1.5,.3,-.06],[1.5,.3,-.06],.07,.07,M1);
  for(let i=0;i<9;i++){const x=-1.4+i*.35+(R()-.5)*.05;prism(g,[x,0,-.32],[x+(R()-.5)*.1,.8+R()*.14,.56+R()*.12],.055,.006,5,i%2?M1:M2)}
  for(let i=0;i<5;i++){const x=-1.22+i*.61+(R()-.5)*.06;prism(g,[x,0,.12],[x+(R()-.5)*.1,.46+R()*.08,.78+R()*.08],.042,.005,4,M3)}}
function trincheira(g,seed){const R=rng(seed||7),T=HEX(0x2e251c),T1=HEX(0x40342a),T2=HEX(0x5c4a36);
  g.quad([-1.55,.012,-.05],[1.55,.012,-.05],[1.55,.012,1.05],[-1.55,.012,1.05],T1);g.quad([-1.4,.02,.12],[1.4,.02,.12],[1.4,.02,.9],[-1.4,.02,.9],T);
  for(let i=0;i<7;i++)blob(g,[-1.35+i*.45,.14,-.4+(R()-.5)*.1],[.36,.22+R()*.08,.34],K(T2,.88+R()*.22),(seed||7)*5+i,.3,.12);
  for(let i=0;i<6;i++){const x=-1.25+i*.5;prism(g,[x,0,.5],[x+(R()-.5)*.12,.52,.86],.035,.008,4,MAD2)}}
// ---------- v63: PARAPEITO — a posição de tiro do pioneiro. A terra tirada da vala da frente (o lado do inimigo, +z) vira um
// espaldão com a rampa larga para fora e o degrau curto para dentro, e em cima vai uma fiada dupla de sacos de terra,
// desencontrados. Os homens ficam de pé atrás dele (−z) e atiram por cima; quem vem de fora atravessa a vala e sobe a rampa devagar.
function parapeito(g,seed){const R=rng(seed||7),T=HEX(0x2a221a),T1=HEX(0x3a2f24),T2=HEX(0x524232),T3=HEX(0x645240),SA=[HEX(0xa8915f),HEX(0x9c8456),HEX(0xb39b69),HEX(0x8f7a50)],H=.6,IN=[0,.2,-.05];
  // a vala de onde saiu a terra, com a borda pisada
  g.quad([-1.85,.012,.62],[1.85,.012,.62],[1.78,.012,1.45],[-1.78,.012,1.45],T);g.quad([-1.9,.014,1.45],[1.9,.014,1.45],[1.85,.014,1.62],[-1.85,.014,1.62],T1);
  // o espaldão: rampa da frente, a crista e o degrau de trás (faces chapadas) e torrões soltos por cima
  g.quad([-1.78,.01,.6],[1.78,.01,.6],[1.66,H,.08],[-1.66,H,.08],K(T2,1.02),IN);g.quad([-1.66,H,.08],[1.66,H,.08],[1.66,H,-.2],[-1.66,H,-.2],K(T3,.95));
  g.quad([1.66,H,-.2],[-1.66,H,-.2],[-1.74,.01,-.46],[1.74,.01,-.46],K(T1,.78),IN);
  for(const s of [-1,1]){g.tri([s*1.78,.01,.6],[s*1.66,H,.08],[s*1.74,.01,-.46],K(T1,.85),IN);g.tri([s*1.66,H,.08],[s*1.66,H,-.2],[s*1.74,.01,-.46],K(T1,.8),IN)}
  for(let i=0;i<9;i++){const x=-1.6+i*.4+(R()-.5)*.1;blob(g,[x,.3+R()*.08,.3+(R()-.5)*.12],[.2,.12,.16],K(T2,.85+R()*.25),(seed||7)*7+i,.3,.1)}
  // os sacos: duas fiadas na crista
  for(let r=0;r<2;r++){const n=r?7:8,y=H+.07+r*.13,z=-.06+r*.01;for(let i=0;i<n;i++){const x=-1.47+(i+(r?.5:0))*.42+(R()-.5)*.04;
    box(g,[x,y,z],[.19,.065,.12],{top:K(SA[(i+r)%4],1.06),side:K(SA[(i+r)%4],.86),bot:K(SA[(i+r)%4],.6)});blob(g,[x+.16,y,z],[.05,.05,.09],K(SA[(i+r+1)%4],.75),(seed||7)*11+i+r*9,.2,.05)}}
  // a pá esquecida e uma estaca de marcação
  prism(g,[1.95,.02,-.5],[2.25,.55,-.66],.02,.02,4,MAD2);box(g,[1.93,.06,-.48],[.09,.012,.12],HEX(0x55575a));prism(g,[-1.98,0,.7],[-1.98,.42,.7],.025,.02,4,MAD2)}
// ---------- miudezas que contam a história: barraca do acampamento, fogueira, cruz de cova, poste de direções
function barraca(g,seed){const R=rng(seed||3),c=K(LONAS[seed%4],.92+R()*.12),L=1.25,W=.95,H=1.3;for(const s of [-1,1]){g.quad([-L,0,s*W],[L,0,s*W],[L,H,0],[-L,H,0],K(c,s>0?.98:.74),[0,.3,0]);g.tri([s*L,0,-W],[s*L,0,W],[s*L,H,0],K(c,.6),[0,.3,0]);g.tri([s*(L+.01),0,-.16],[s*(L+.01),0,.16],[s*(L+.01),H*.8,0],HEX(0x2a2622),[0,.3,0])}
  prism(g,[-L-.02,0,0],[-L-.02,H+.12,0],.03,.03,5,MAD);prism(g,[L+.02,0,0],[L+.02,H+.12,0],.03,.03,5,MAD);viga(g,[-L-.07,H+.03,0],[L+.07,H+.03,0],.035,.035,MAD);
  for(const s of [-1,1]){for(const x of [-L*.34,L*.34])g.quad([x-.013,0,s*W*1.006],[x+.013,0,s*W*1.006],[x+.013,H,s*.006],[x-.013,H,s*.006],K(c,.6),[0,.3,0]);
    for(const e of [-1,0,1]){const x=e*(L-.12);viga(g,[x,.03,s*W],[x,0,s*(W+.5)],.012,.012,HEX(0x6e6250));prism(g,[x,-.02,s*(W+.5)],[x,.15,s*(W+.44)],.02,.014,4,MAD2,true)}}
  blob(g,[L+.45,.05,.1],[.3,.06,.36],K(PALHA_C,.9),(seed||3)+3,.35);return {L:2*L,D:2*W}}
function fogueira(g,seed){const R=rng(seed||2);for(let i=0;i<7;i++){const a=i*.9;blob(g,[Math.cos(a)*.42,.07,Math.sin(a)*.42],[.13,.09,.12],PEDRA[i%3],i+seed,.3)}
  for(let i=0;i<4;i++){const a=i*1.6+R();prism(g,[Math.cos(a)*.3,.05,Math.sin(a)*.3],[-Math.cos(a)*.25,.22,-Math.sin(a)*.25],.05,.04,5,HEX(0x231d18),true)}g.quad([-.3,.015,-.3],[.3,.015,-.3],[.3,.015,.3],[-.3,.015,.3],HEX(0x2a2623))}
function cruz(g,seed){const R=rng(seed||1),c=K(MADF[seed%3],.8+R()*.25),t=(R()-.5)*.25;blob(g,[0,.08,.55],[.38,.14,.8],HEX(0x5a4936),seed+50,.2,.1);g.at(0,0,0,0,()=>{box(g,[0,.5,0],[.045,.5,.035],c);box(g,[0,.72,0],[.27,.045,.03],c)},1,0,t);;for(let k=0;k<6;k++){const a=k*1.05+R();blob(g,[Math.cos(a)*.42,.05,.55+Math.sin(a)*.82],[.07,.05,.07],PEDRA[k%3],k+seed,.3)}}
function poste(g){prism(g,[0,0,0],[0,2.5,0],.07,.06,6,MADF[0]);prism(g,[0,2.5,0],[0,2.6,0],.085,.02,6,MADF[1],true);for(let k=0;k<4;k++)blob(g,[Math.cos(k*1.6)*.15,.05,Math.sin(k*1.6)*.15],[.1,.06,.09],PEDRA[k%3],k+2,.3);
  const placa=(y,ry,w,c)=>g.at(0,y,0,ry,()=>{box(g,[w/2+.06,0,0],[w/2,.1,.02],c);g.tri([w+.06,.1,.02],[w+.06,-.1,.02],[w+.22,0,.02],c,[w,0,-1]);g.tri([w+.06,.1,-.02],[w+.06,-.1,-.02],[w+.22,0,-.02],c,[w,0,1]);
    for(const z of [-.022,.022]){box(g,[w/2+.06,.03,z],[w*.36,.012,.001],HEX(0x2a2622));box(g,[w/2+.02,-.035,z],[w*.26,.01,.001],HEX(0x2a2622))}});
  placa(2.15,.5,.84,PINHO);placa(1.85,-1.9,.76,K(PINHO,.9));placa(1.55,2.6,.6,K(PINHO,.82))}
// ---------- o chão do mapa grande, pintado numa textura (N x N pontos sobre o quadrado de lado 2 x text metros): pasto de
// vários verdes, as plantações com as suas leiras, os terreiros das casas, os caminhos, as manchas (crateras, cinza) e, por
// cima de tudo, a estrada com a calçada de pedra no meio. Devolve RGBA (Uint8Array); o ponto (i, j) é x = -text + i*S, z = -text + j*S
const FT={centeio:{c:[HEX(0x8a8250),HEX(0x7b7444)],p:.55,k:.7,g:.7},trigo:{c:[HEX(0x74803f),HEX(0x667338)],p:.55,k:.7,g:.85},arado:{c:[HEX(0x66523b),HEX(0x4b3b2b)],p:.9,k:1},
  horta:{c:[HEX(0x594834),HEX(0x4a6a30)],p:1.1,k:1,rows:1},feno:{c:[HEX(0x8f8c55),HEX(0x7a7a46)],p:2.6,k:.8,g:.85},trevo:{c:[HEX(0x50663a),HEX(0x5a6f3c)],p:0,g:1},pisado:{c:[HEX(0x574732),HEX(0x6f6142)],p:0},pomar:{c:[HEX(0x566a38),HEX(0x4c6032)],p:0,g:1}};
const PJ={sai:HEX(0x8f866c),sai2:HEX(0x7d745c),bux:HEX(0x27401f),rel:HEX(0x4f6a36),ter:HEX(0x5a4836),fl:[HEX(0x8c3a36),HEX(0xa39248),HEX(0xb5ad9c),HEX(0x6d4a7a)]};
function jardimCor(f,lx,lz,i,j,G1,G2){const gr=mix(PJ.sai,PJ.sai2,G2(i,j));
  if(f.tipo==='terraco'){const a=Math.abs((((lx+200)%1.3)+1.3)%1.3-.65),b=Math.abs((((lz+200)%1.3)+1.3)%1.3-.65);return [K(gr,a>.58||b>.58?.84:1.03),0]}
  const nx=lx/f.hx,nz=lz/f.hz,ax=Math.abs(nx),az=Math.abs(nz),m=Math.max(ax,az),r=Math.hypot(nx,nz),v=(f.vr||0)&3,E=.05;if(m>.94)return [PJ.rel,1];if(m>.885)return [PJ.bux,.6];
  let bed=0;const reg=d=>{if(d>E)bed=2;else if(d>0&&bed<1)bed=1};
  if(v===0){reg(.2-r);if(r>.34&&ax>.07&&az>.07)reg(Math.min(r-.34,ax-.07,az-.07,.84-m))}
  else if(v===1){const e1=Math.hypot(nx/.52,nz/.34);reg(Math.min(1-e1,e1-.5)*.34);reg(.15-r);for(const sx of [-1,1])for(const sz of [-1,1])reg(Math.min(.27-Math.hypot(nx-sx*.62,nz-sz*.6),Math.hypot(nx-sx*.46,nz-sz*.4)-.2))}
  else if(v===2){reg(.24-(ax+az));for(const sx of [-1,1])for(const sz of [-1,1])reg((1-Math.hypot((nx-sx*.52)/.3,(nz-sz*.52)/.3))*.3)}
  else{reg(.17-r);if(ax>.08&&az>.08)reg(Math.min(ax-.08,az-.08,.84-m,r-.42))}
  if(bed===2){const h=G1(i*3+7,j*3+1);return [h>.7?PJ.fl[(Math.floor(h*97)+v)%4]:h<.22?PJ.ter:mix(PJ.rel,PJ.bux,.4),.8]}if(bed===1)return [PJ.bux,.6];return [K(gr,.96+.08*G1(i,j)),0]}
function pintaChao(MP,N){const EXT=MP.text,S=2*EXT/N,D=new Uint8Array(N*N*4),T=256,g1=new Float32Array(T*T),g2=new Float32Array(T*T),rx=MP.roadX,G=PAL.grass,RLp=MP.real||null;
  for(let i=0;i<T*T;i++)g1[i]=hash2(i%T,(i/T|0)+911);
  {const P=32,L=T/P,h=(p,q)=>hash2((p%P+P)%P,(q%P+P)%P+77);for(let j=0;j<T;j++)for(let i=0;i<T;i++){const a=i/L,b=j/L,i0=Math.floor(a),j0=Math.floor(b),fx=a-i0,fz=b-j0,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
      g2[j*T+i]=h(i0,j0)*(1-u)*(1-v)+h(i0+1,j0)*u*(1-v)+h(i0,j0+1)*(1-u)*v+h(i0+1,j0+1)*u*v}}
  const G1=(i,j)=>g1[(i&255)+((j&255)<<8)],G2=(i,j)=>g2[(i&255)+((j&255)<<8)];
  // base em baixa resolução (um ponto a cada quatro), ampliada com interpolação; o grão fino entra ponto a ponto
  const n4=N>>2,W4=n4+1,B=new Float32Array(W4*W4*3),C1=HEX(0x4a5a30),C2=HEX(0x73713f),AV=K(mix(G[0],G[2],.5),GK);
  for(let j=0;j<W4;j++)for(let i=0;i<W4;i++){const x=-EXT+i*4*S,z=-EXT+j*4*S,n=fbm(x*.35,z*.35),n2=fbm(x*.22+9,z*.22-4),n3=fbm(x*.03+20,z*.03+7);
    let c=mix(mix(G[2],G[0],sm(.2,.5,n2)),mix(G[1],G[3],sm(.6,.85,n2)),sm(.45,.65,n2));c=mix(c,PAL.dry[0],sm(.36,.2,n)*.8);c=mix(c,C1,sm(.52,.72,n3)*.55);c=mix(c,C2,sm(.42,.25,n3)*.45);c=mix(c,PAL.dirt[0],sm(.68,.8,n)*.55);
    const k=(j*W4+i)*3;B[k]=c[0];B[k+1]=c[1];B[k+2]=c[2]}
  for(let j=0;j<N;j++){const b=j/4,j0=Math.floor(b),fz=b-j0,z=-EXT+j*S;for(let i=0;i<N;i++){const a=i/4,i0=Math.floor(a),fx=a-i0,k0=(j0*W4+i0)*3,k1=k0+3,k2=k0+W4*3,k3=k2+3,w0=(1-fx)*(1-fz),w1=fx*(1-fz),w2=(1-fx)*fz,w3=fx*fz,x=-EXT+i*S;
      const gr=GK*(1+(G1(i,j)-.5)*.1+(G2(i,j)-.5)*.1+(G2(i>>2,j>>2)-.5)*.06),e=sm(EXT-5,EXT-.5,Math.max(Math.abs(x),Math.abs(z))),o=(j*N+i)*4;
      for(let q=0;q<3;q++){const v=(B[k0+q]*w0+B[k1+q]*w1+B[k2+q]*w2+B[k3+q]*w3)*gr;D[o+q]=Math.round(255*Math.min(1,v+(AV[q]-v)*e))}D[o+3]=255}}
  // pintar por cima, só dentro da caixa de cada coisa: fn(x, z, i, j) devolve [cor, quanto] ou nada
  const paint=(x0,x1,z0,z1,fn)=>{const i0=Math.max(0,Math.floor((x0+EXT)/S)),i1=Math.min(N-1,Math.ceil((x1+EXT)/S)),j0=Math.max(0,Math.floor((z0+EXT)/S)),j1=Math.min(N-1,Math.ceil((z1+EXT)/S));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const r=fn(-EXT+i*S,-EXT+j*S,i,j);if(!r)continue;const o=(j*N+i)*4,a=r[1],c=r[0];for(let q=0;q<3;q++)D[o+q]=Math.round(D[o+q]*(1-a)+255*Math.min(1,c[q])*a);D[o+3]=Math.round(D[o+3]*(1-a)+255*(r[2]||0)*a)}};
  // v58: o chão dos bosques (folhada escura) por baixo de tudo o mais
  const cvr=RLp?(x,z,w)=>{const CN=RLp.CN,cov=RLp.cov,a=(x+EXT)/2,b=(z+EXT)/2,i=Math.max(0,Math.min(CN-2,a|0)),j=Math.max(0,Math.min(CN-2,b|0)),fx=a-i,fz=b-j,k=j*CN+i;return ((cov[k]===w?1:0)*(1-fx)+(cov[k+1]===w?1:0)*fx)*(1-fz)+((cov[k+CN]===w?1:0)*(1-fx)+(cov[k+CN+1]===w?1:0)*fx)*fz}:null,
    cbox=w=>{const CN=RLp.CN,cov=RLp.cov;let i0=CN,i1=-1,j0=CN,j1=-1;for(let j=0;j<CN;j++)for(let i=0;i<CN;i++)if(cov[j*CN+i]===w){if(i<i0)i0=i;if(i>i1)i1=i;if(j<j0)j0=j;if(j>j1)j1=j}return i1<0?null:[-EXT+i0*2-3,-EXT+i1*2+3,-EXT+j0*2-3,-EXT+j1*2+3]};
  if(RLp){const b=cbox(1),WF=[HEX(0x3b4429),HEX(0x4a4630),HEX(0x33391f)];if(b)paint(b[0],b[1],b[2],b[3],(x,z,i,j)=>{const c=cvr(x,z,1)+(G2(i,j)-.5)*.5;if(c<.35)return null;return [K(mix(mix(WF[0],WF[1],G2(i>>1,j>>1)),WF[2],sm(.5,.8,G2(i>>3,j>>3))),GK*(.86+.26*G1(i,j))),Math.min(1,(c-.35)/.3)*.9,.55]})}
  for(const f of MP.fields){const F=FT[f.tipo]||FT.trevo,rr=Math.hypot(f.hx,f.hz)+1.5;paint(f.x-rr,f.x+rr,f.z-rr,f.z+rr,(x,z,i,j)=>{const dx=x-f.x,dz=z-f.z,lx=dx*f.c-dz*f.s,lz=dx*f.s+dz*f.c,e=(G2(i,j)-.5)*.9,a=Math.min(f.hx-Math.abs(lx),f.hz-Math.abs(lz))+e;if(a<=0)return null;
      if(f.tipo==='parterre'||f.tipo==='terraco'){const q=jardimCor(f,lx,lz,i,j,G1,G2);return [K(q[0],GK*(.92+.16*G1(i,j))),Math.min(1,a/.6),q[1]]}
      let t;if(F.p){const v=lx/F.p,fr=v-Math.floor(v);t=(fr<.45?1:0)*F.k;if(F.rows&&(fr>=.45||hash2(Math.floor(lz/.45),Math.floor(v)+f.x|0)>.82))t=0;else if(F.rows)t=1}else t=sm(.3,.7,G2(i>>1,j>>1));
      if(f.tipo==='pisado')t=sm(.35,.65,G2(i>>2,j>>2)*.6+G2(i,j)*.4);
      return [K(mix(F.c[0],F.c[1],t),GK*(.92+.16*G1(i,j))*(.96+.08*G2(i>>3,j>>3))),Math.min(1,a/.6)*(f.a||1),(F.g||0)*(F.rows?t:1)]})}
  for(const y of MP.yards)paint(y.x-y.r-2,y.x+y.r+2,y.z-y.r-2,y.z+y.r+2,(x,z,i,j)=>{const d=Math.hypot(x-y.x,z-y.z),a=sm(y.r+(G2(i,j)-.5)*2.2,y.r*.5,d)*.9;return a>.01?[K(mix(PAL.dirt[0],PAL.dirt[2],G2(i>>1,j>>1)),GK*(.9+.2*G1(i,j))),a]:null});
  for(const p of MP.paths){const [x0,z0,x1,z1,w]=p,ex=x1-x0,ez=z1-z0,L2=ex*ex+ez*ez||1,m=w/2+1.5;paint(Math.min(x0,x1)-m,Math.max(x0,x1)+m,Math.min(z0,z1)-m,Math.max(z0,z1)+m,(x,z,i,j)=>{const t=Math.max(0,Math.min(1,((x-x0)*ex+(z-z0)*ez)/L2)),d=Math.hypot(x-x0-ex*t,z-z0-ez*t),ew=(fbm(x*.13+1.7,z*.13)-.5)*.8,a=sm(w/2+.45+ew+(G2(i,j)-.5)*.7,w/2-.35+ew*.6,d)*.9;
      return a>.01?[K(mix(PAL.road[0],PAL.road[2],G2(i>>1,j>>1)),GK*(.9+.2*G1(i,j))),a]:null})}
  for(const s of MP.stains)paint(s.x-s.r-1,s.x+s.r+1,s.z-s.r-1,s.z+s.r+1,(x,z,i,j)=>{const d=Math.hypot(x-s.x,z-s.z)+(G2(i,j)-.5)*s.r*.5;if(d>s.r)return null;
      if(s.rim&&d>s.r*.62)return [K(s.rim,GK*(.9+.2*G1(i,j))),sm(s.r,s.r*.75,d)*.8];return [K(s.c,GK*(.88+.24*G1(i,j))),sm(s.r,s.r*.45,d)*(s.a||.85),s.g||0]});
  // a estrada: calçada (1,5 m para cada lado), terra batida com os sulcos das rodas e a borda comida pelo capim
  const RUT=HEX(0x4a3d2e);
  if(RLp){const AG=[HEX(0x2a3833),HEX(0x35463e)],LAMA=HEX(0x4a4433),RAc=new Uint8Array(N*N),pc=(x0,z0,x1,z1,m,fn)=>{const L=Math.hypot(x1-x0,z1-z0)||1,n=Math.max(1,Math.ceil(L/22)),ux=(x1-x0)/L,uz=(z1-z0)/L;for(let q=0;q<n;q++){const a=L*q/n,b=L*(q+1)/n,ax=x0+ux*a,az=z0+uz*a,bx=x0+ux*b,bz=z0+uz*b;if(Math.max(ax,bx)<-EXT-m||Math.min(ax,bx)>EXT+m||Math.max(az,bz)<-EXT-m||Math.min(az,bz)>EXT+m)continue;
        paint(Math.min(ax,bx)-m,Math.max(ax,bx)+m,Math.min(az,bz)-m,Math.max(az,bz)+m,(x,z,i,j)=>{const w=(x-ax)*ux+(z-az)*uz,t=Math.max(0,Math.min(b-a,w)),px=x-ax-ux*t,pz=z-az-uz*t;return fn(Math.hypot(px,pz),px*uz-pz*ux,a+w,i,j,(q>0||w>=0)&&(q<n-1||w<=b-a),x,z)})}};
    // alfa máximo: a via só cobre o que ainda não cobriu (nos cruzamentos e emendas não escurece de novo)
    const once=(r,i,j)=>{if(!r)return null;const p=j*N+i,A=RAc[p]/255,a=r[1];if(a<=A+.004)return null;RAc[p]=Math.round(a*255);r[1]=A>0?(a-A)/(1-A):a;return r};
    const DUST=HEX(0x8b7a5e),DAMP=HEX(0x4b3f30),PUD=[HEX(0x3e3c36),HEX(0x53524c)],
      terra=(d,u,v,i,j,x,z,w,ri,sulcos)=>{const e=G2(i,j),ew=(fbm(x*.09+ri*.37,z*.09-ri*.11)-.5)*1.5+(e-.5)*.6,hw=w/2+ew*.55,a=sm(hw+.6,hw-.5,d);if(a<.01)return null;
        const cen=1-sm(0,hw,d),m1=fbm(x*.27+3.1,z*.27-1.7);let c=mix(mix(PAL.road[0],PAL.road[2],G2(i>>1,j>>1)),DUST,cen*.42*(.5+.5*m1));c=mix(c,DAMP,(1-cen)*.12*sm(.35,.7,fbm(x*.21-4,z*.21+2))+(1-m1)*.1);
        if(sulcos){const off=(fbm(v*.035+ri,3.1)-.5)*.55,rd=Math.abs(Math.abs(u-off)-w*.24),on=sm(.3,.62,fbm(v*.06+ri*1.3,7.7));c=mix(c,DAMP,sm(.42,.06,rd+(e-.5)*.12)*on*.5);
          const pq=fbm(x*.23+5.3,z*.23-3.3)+fbm(x*.9,z*.9)*.12;if(pq>.8&&d<hw-.4){const pa=sm(.8,.86,pq);c=mix(c,mix(PUD[0],PUD[1],sm(.3,.8,G2(i,j))),pa*.85)}}
        const h=G1(i,j);if(h<.03)c=K(c,1.28);else if(h>.972)c=K(c,.68);return [K(c,GK*(.9+.2*G1(j,i))),a*.97,0]};
    // ribeiros e lagos
    for(const s of MP.aguas){const w=s[4];pc(s[0],s[1],s[2],s[3],w/2+2,(d,u,v,i,j)=>{const e=G2(i,j),a=sm(w/2+.9+(e-.5)*1.2,w/2+.1,d);if(a<.02)return null;return [K(d>w/2-.15+(e-.5)*.5?LAMA:mix(AG[0],AG[1],G2(i>>1,j>>1)),GK*(.9+.2*G1(i,j))),a*.95,0]})}
    {const b=cbox(2);if(b)paint(b[0],b[1],b[2],b[3],(x,z,i,j)=>{const c=cvr(x,z,2)+(G2(i,j)-.5)*.3;if(c<.3)return null;return [K(c<.55?LAMA:mix(AG[0],AG[1],G2(i>>2,j>>2)),GK*(.9+.2*G1(i,j))),Math.min(1,(c-.3)/.2),0]})}
    // as vias: primeiro os carreiros, depois os caminhos de terra, por cima as calçadas
    const sg=RLp.segs.slice().sort((a,b)=>(a[5]===2?0:a[5]===0?1:2)-(b[5]===2?0:b[5]===0?1:2));
    for(const s of sg){const w=s[4],k=s[5],ri=s[6];pc(s[0],s[1],s[2],s[3],w/2+2.4,(d,u,v,i,j,inn,x,z)=>{const e=G2(i,j);
        // carreiro: só as duas trilhas das rodas, que somem e voltam, com o capim no meio
        if(k===2){const off=(fbm(v*.05+ri,1.7)-.5)*.35,t=Math.abs(Math.abs(u-off)-.7),a=sm(.44,.1,t+(e-.5)*.16)*(.4+.6*sm(.25,.55,fbm(v*.08+ri,ri*.3)))*sm(w/2+.6,w/2-.2,d);
          return once(a>.03?[K(mix(PAL.road[1],DAMP,.2+.35*G2(i,j)),GK*(.88+.22*G1(i,j))),a*.82,.25]:null,i,j)}
        // calçada: pedras no meio (com falhas e terra nas juntas), terra nas bermas
        if(k===1){const sd=w/2-1.3+(e-.5)*.35+(fbm(v*.1+ri,2.2)-.5)*.3;if(d<sd){const sx=Math.floor(u/.42),sz=Math.floor(v/.42+(sx&1)*.5),h=hash2(sx+500,sz+ri),fal=fbm(x*.4+ri,z*.4)>.72&&h<.45;
            if(!fal)return once([K(PAL.cob[Math.floor(h*4)],GK*(.84+.22*hash2(sz,sx+9))*(G1(i,j)<.14?.7:1)*(.94+.1*sm(.4,.6,e))),1,0],i,j)}}
        return once(terra(d,u,v,i,j,x,z,w,ri,w>=3.4),i,j)})}
    // a luz do relevo
    {const CN=RLp.CN,lz=RLp.luz;for(let j=0;j<N;j++){const b=j*S/2,j0=Math.min(CN-2,b|0),fz=b-j0;for(let i=0;i<N;i++){const a=i*S/2,i0=Math.min(CN-2,a|0),fx=a-i0,k=j0*CN+i0,l=(lz[k]*(1-fx)+lz[k+1]*fx)*(1-fz)+(lz[k+CN]*(1-fx)+lz[k+CN+1]*fx)*fz,o=(j*N+i)*4;D[o]=Math.min(255,D[o]*l);D[o+1]=Math.min(255,D[o+1]*l);D[o+2]=Math.min(255,D[o+2]*l)}}}}
  if(rx)for(let j=0;j<N;j++){const z=-EXT+j*S,r0=rx(z),sl=rx(z+.5)-rx(z-.5),cs=1/Math.sqrt(1+sl*sl),i0=Math.max(0,Math.floor((r0-7+EXT)/S)),i1=Math.min(N-1,Math.ceil((r0+7+EXT)/S));
    for(let i=i0;i<=i1;i++){const x=-EXT+i*S,u=(x-r0)*cs,d=Math.abs(u),e=G2(i,j),o=(j*N+i)*4;let c,a;
      if(d<1.5+(e-.5)*.25){const sx=Math.floor(u/.42),sz=Math.floor(z/.42+(sx&1)*.5),h=hash2(sx+500,sz);c=K(PAL.cob[Math.floor(h*4)],GK*(.84+.22*hash2(sz,sx+9))*(G1(i,j)<.12?.72:1));a=1}
      else{a=sm(3.5+(e-.5)*1.6,2.9+(e-.5)*1.2,d);if(a<.01)continue;c=K(mix(PAL.road[0],PAL.road[2],G2(i>>1,j>>1)),GK*(.9+.2*G1(i,j)));if(Math.abs(d-2.3)<.13+(G2(j,i)-.5)*.12)c=K(RUT,GK*(.9+.2*G1(i,j)))}
      for(let q=0;q<3;q++)D[o+q]=Math.round(D[o+q]*(1-a)+255*Math.min(1,c[q])*a);D[o+3]=Math.round(D[o+3]*(1-a))}}
  return D}

function miudezas(g,area,n,seed,avoid){const R=rng(seed||5),FL=[HEX(0xb8322a),HEX(0xb8322a),HEX(0xe6e0d0),HEX(0xd9c04a),HEX(0x7a6fb0)];let k=0;
  for(let i=0;i<n*4&&k<n;i++){const x=area[0]+R()*(area[1]-area[0]),z=area[2]+R()*(area[3]-area[2]);if(avoid&&avoid(x,z))continue;k++;
    if(R()<.78){const hgt=.18+R()*.2,c=K(FL[Math.floor(R()*5)],GK*(1.2+R()*.25)),a=R()*3,s=.045+R()*.02,dx=Math.cos(a)*s,dz=Math.sin(a)*s;g.tri([x,0,z],[x+.012,0,z],[x+dx*.2,hgt,z+dz*.2],K(HEX(0x4d5934),GK*1.4));
      g.quad([x-dx,hgt,z-dz],[x-dz,hgt+.012,z+dx],[x+dx,hgt,z+dz],[x+dz,hgt+.012,z-dx],c)}
    else{const r=.05+R()*.09;box(g,[x,r*.4,z],[r,r*.5,r*(.7+R()*.5)],K(PEDRA[Math.floor(R()*3)],.85+R()*.25),R()*3)}}}
// sombras do sol no chão pintado: projeta cada triângulo das peças (o que estiver acima de meio metro) no plano do chão, na
// direção contrária à do sol, preenche uma máscara, amacia-a e escurece a pintura. L = direção para o sol
function sombraChao(D,N,EXT,pecas,L,forca,hg){const S=2*EXT/N,M=new Uint8Array(N*N),kx=-L[0]/L[1],kz=-L[2]/L[1];
  // hg (v65): a altura do chão; a sombra conta a altura de cada ponto acima do chão debaixo dele
  for(const pc of pecas){const P=pc.P;for(let i=0;i<P.length;i+=9){let y0=P[i+1],y1=P[i+4],y2=P[i+7];if(hg){y0-=hg(P[i],P[i+2]);y1-=hg(P[i+3],P[i+5]);y2-=hg(P[i+6],P[i+8])}if(Math.max(y0,y1,y2)<.55)continue;
      const ax=(P[i]+kx*y0+EXT)/S,az=(P[i+2]+kz*y0+EXT)/S,bx=(P[i+3]+kx*y1+EXT)/S,bz=(P[i+5]+kz*y1+EXT)/S,cx=(P[i+6]+kx*y2+EXT)/S,cz=(P[i+8]+kz*y2+EXT)/S;
      const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(N-1,Math.ceil(Math.max(ax,bx,cx))),z0=Math.max(0,Math.floor(Math.min(az,bz,cz))),z1=Math.min(N-1,Math.ceil(Math.max(az,bz,cz)));if(x1<x0||z1<z0||(x1-x0)*(z1-z0)>90000)continue;
      const ar=(bx-ax)*(cz-az)-(cx-ax)*(bz-az);if(Math.abs(ar)<1e-6)continue;const sg=ar>0?1:-1;
      for(let z=z0;z<=z1;z++){const pz=z+.5;for(let x=x0;x<=x1;x++){const px=x+.5;if(((bx-ax)*(pz-az)-(px-ax)*(bz-az))*sg<-.35||((cx-bx)*(pz-bz)-(px-bx)*(cz-bz))*sg<-.35||((ax-cx)*(pz-cz)-(px-cx)*(az-cz))*sg<-.35)continue;M[z*N+x]=255}}}}
  // amacia (média de 3 x 3) e aplica
  const B=new Uint8Array(N*N);for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++){const o=z*N+x;B[o]=(M[o-N-1]+M[o-N]+M[o-N+1]+M[o-1]+M[o]*2+M[o+1]+M[o+N-1]+M[o+N]+M[o+N+1])/10}
  const f=forca||.4;for(let o=0;o<N*N;o++){const m=B[o];if(!m)continue;const k=1-f*m/255,q=o*4;D[q]=D[q]*k*.97;D[q+1]=D[q+1]*k;D[q+2]=D[q+2]*(k*.94+.06)}}
// ---------- v60: IGREJA de aldeia do Brabante, no nível das casas: nave de pedra com contrafortes de dois lanços e janelas
// ogivais de vitral com mainel; coro mais baixo com a abside de quatro panos; sacristia de uma água encostada ao coro; a torre
// a poente com o portal em arco e degraus, nicho com a imagem, dois cordões de pedra, o relógio, as sineiras gêmeas com
// palhetas, a cornija e o coruchéu de ardósia com as quatro trapeiras, a cruz e o galo. Pedra cinzenta misturada com arenito,
// cunhais claros, rodapé de pedra azul. Comprida em z (a torre em +z), de -12,6 a +12,4; ocupa ±4,9 em x.
const PEDRA_IG=[HEX(0x7d786e),HEX(0x898377),HEX(0x736e67),HEX(0x8c806e),HEX(0x817767),HEX(0x6f6b64)],VITRAL=HEX(0x27323a),VIT2=[HEX(0x3a2a33),HEX(0x2a3a44),HEX(0x3c3a2a)];
function igrejaF(g,seed){seed=seed||1;const R=rng(seed+90);g.at(0,0,0,-Math.PI/2,()=>{
  const NW=4.2,h=6.2,yr=h+NW*1.05,CW=3.0,hc=5.3,yrc=hc+CW*1.05,X0=-4.6,X1=8.0,XC=-9.6,T0=8.0,T1=12.4,TW=2.2,TH=15.2,C0=[1.6,h/2,0],st=(s,ex)=>Object.assign({cor:PEDRA_IG,cw:.5,ch:.34,seed:seed*7+s},ex||{});
  // janela ogival: o vão de vitral, o mainel, a rosa de cima, as travessas de chumbo e o peitoril
  const janela=(W,u,v,w,hh,ri)=>{vao(g,W,u,v,w,hh,{arco:ri,mold:.13,mcor:CALC,peit:1,fundo:VITRAL});const P=W.P,r=W.IN(u,v+1);
    for(let i=0;i<3;i++){const y=v+.35+i*(hh-.2)/3;g.quad(P(u-w/2,y,.018),P(u+w/2,y,.018),P(u+w/2,y+.035,.018),P(u-w/2,y+.035,.018),HEX(0x15181a),r)}
    for(let i=0;i<4;i++){const x0=u-w/2+(i%2)*w/2,y0=v+.1+Math.floor(i/2)*hh*.45;g.quad(P(x0+.06,y0+.1,.016),P(x0+w/2-.06,y0+.1,.016),P(x0+w/2-.06,y0+hh*.3,.016),P(x0+.06,y0+hh*.3,.016),K(VIT2[(i+seed)%3],.9+.2*R()),r)}
    g.quad(P(u-.045,v,.03),P(u+.045,v,.03),P(u+.045,v+hh+ri*.35,.03),P(u-.045,v+hh+ri*.35,.03),CALC,r);
    const c=P(u,v+hh+ri*.62,.031),n=8;for(let i=0;i<n;i++){const a0=2*Math.PI*i/n,a1=2*Math.PI*(i+1)/n,p=(a,rr)=>P(u+Math.cos(a)*rr,v+hh+ri*.62+Math.sin(a)*rr,.031);g.quad(p(a0,.14),p(a1,.14),p(a1,.2),p(a0,.2),CALC,r)}};
  // contraforte de pedra em dois lanços, com os capeamentos inclinados
  const contra=(W,u,hh,d,w)=>{const P=W.P,r=W.IN(u,hh/2);for(const q of [[-.4,hh*.52,d,w],[hh*.52,hh-.1,d*.6,w*.86]]){const v0=q[0],v1=q[1],dd=q[2],ww=q[3],c=K(PEDRA_IG[(Math.round(u*3)+seed)%PEDRA_IG.length],.95);
      g.quad(P(u-ww/2,v0,dd),P(u+ww/2,v0,dd),P(u+ww/2,v1-dd*.6,dd),P(u-ww/2,v1-dd*.6,dd),c,r);for(const k of [-1,1])g.quad(P(u+k*ww/2,v0,0),P(u+k*ww/2,v0,dd),P(u+k*ww/2,v1-dd*.6,dd),P(u+k*ww/2,v1,0),K(c,.84),W.IN(u-k,hh/2));
      g.quad(P(u-ww/2,v1-dd*.6,dd+.02),P(u+ww/2,v1-dd*.6,dd+.02),P(u+ww/2,v1,0),P(u-ww/2,v1,0),K(PEDRA_IG[1],1.12),r);for(let v=v0+.5;v<v1-dd;v+=.68)g.quad(P(u-ww/2,v,dd+.004),P(u+ww/2,v,dd+.004),P(u+ww/2,v+.03,dd+.004),P(u-ww/2,v+.03,dd+.004),K(c,.82),r)}
    g.quad(P(u-w/2-.04,-.4,d+.04),P(u+w/2+.04,-.4,d+.04),P(u+w/2+.04,.45,d+.04),P(u-w/2-.04,.45,d+.04),AZ,r)};
  const quoin=(W,ends,par,hh,v0)=>{const P=W.P;for(const end of ends){const r=W.IN(end?W.L-.3:.3,1);for(let i=0,v=v0||.5;v<hh-.05;i++,v+=.34){const Lq=(i+par)%2?.44:.26,u0=end?W.L-Lq:0,u1=end?W.L:Lq;g.quad(P(u0,v,.028),P(u1,v,.028),P(u1,v+.3,.028),P(u0,v+.3,.028),K(CALC,.93+.09*((i+par)%2)),r)}}};
  // ---- a nave
  const WN=[-2.9,.3,3.4,6.4],N1=paredeF(g,[X0,NW],[X1,NW],h,C0,st(1,{furos:WN.map(x=>[x-X0-.62,x-X0+.62,1.9,5.6])})),N2=paredeF(g,[X1,-NW],[X0,-NW],h,C0,st(2,{furos:WN.map(x=>[X1-x-.62,X1-x+.62,1.9,5.6])}));
  for(const x of WN){janela(N1,x-X0,1.95,1.1,2.75,.72);janela(N2,X1-x,1.95,1.1,2.75,.72)}
  for(const x of [-4.4,-1.3,1.85,4.9,7.8]){contra(N1,x-X0,h-.2,.55,.7);contra(N2,X1-x,h-.2,.55,.7)}
  // a cornija de pedra sob o beiral
  for(const W of [N1,N2]){const P=W.P;for(let i=0;i<14;i++){const u0=W.L*i/14,u1=W.L*(i+1)/14;g.quad(P(u0,h-.18,.1),P(u1,h-.18,.1),P(u1,h,.1),P(u0,h,.1),K(CALC,.9+.08*(i%2)),W.IN(u0,h));g.quad(P(u0,h-.18,0),P(u1,h-.18,0),P(u1,h-.18,.1),P(u0,h-.18,.1),K(CALC,.7),W.IN(u0,h-1))}}
  // a empena do nascente, por cima do coro, com o óculo
  {const E=paredeF(g,[X0,-NW],[X0,NW],h,C0,st(3,{top:topoEmpena(h,yr,2*NW,99,99)})),P=E.P;quoin(E,[0,1],1,h);
    const c=P(NW,8.3,.03),n=10;for(let i=0;i<n;i++){const a0=2*Math.PI*i/n,a1=2*Math.PI*(i+1)/n,p=(a,rr)=>P(NW+Math.cos(a)*rr,8.3+Math.sin(a)*rr,.03);g.tri(c,p(a0,.42),p(a1,.42),VITRAL,E.IN(NW,8));g.quad(p(a0,.42),p(a1,.42),p(a1,.56),p(a0,.56),CALC,E.IN(NW,8))}
    box(g,[X0+.05,yr+.5,0],[.08,.55,.08],CALC);box(g,[X0+.05,yr+.72,0],[.08,.08,.3],CALC)}
  quoin(N1,[0,1],0,h);quoin(N2,[0,1],0,h);
  for(const sd of [1,-1]){const W=paredeF(g,[X1,sd*NW],[X1,sd*TW],h,C0,st(30+sd,{top:topoEmpena(h,yr,2*NW,99,99)}));quoin(W,[0],1,h)}
  g.at((X0+X1)/2,0,0,0,()=>telhadoF(g,X1-X0,2*NW,h,yr,.38,{tipo:'duas',mat:'ardosia',seed:seed*3+1,ovx:.25,rows:17}));
  // ---- o coro e a abside
  const C1=paredeF(g,[XC,CW],[X0,CW],hc,C0,st(4,{furos:[[1.2,2.0,1.8,4.4],[3.2,4.0,1.8,4.4]]})),C2=paredeF(g,[X0,-CW],[XC,-CW],hc,C0,st(5,{furos:[[1.0,1.8,1.8,4.4],[3.0,3.8,1.8,4.4]]}));
  janela(C1,1.6,1.85,.78,2.2,.5);janela(C1,3.6,1.85,.78,2.2,.5);janela(C2,1.4,1.85,.78,2.2,.5);janela(C2,3.4,1.85,.78,2.2,.5);
  const AP=[];for(let i=0;i<=4;i++){const a=Math.PI/2+Math.PI*i/4;AP.push([XC+Math.cos(a)*CW,Math.sin(a)*CW])}
  for(let i=0;i<4;i++){const W=paredeF(g,AP[i],AP[i+1],hc,[XC,hc/2,0],st(6+i,{furos:i===1||i===2?[[.66,1.64,1.8,4.4]]:[]}));if(i===1||i===2)janela(W,1.15,1.85,.78,2.2,.5);contra(W,0,hc-.2,.42,.55)}
  contra(C1,.02,hc-.2,.45,.6);contra(C2,C2.L-.02,hc-.2,.45,.6);quoin(C1,[1],1,hc);quoin(C2,[0],1,hc);
  g.at((X0+XC)/2,0,0,0,()=>telhadoF(g,X0-XC,2*CW,hc,yrc,.3,{tipo:'duas',mat:'ardosia',seed:seed*3+2,ovx:.05,rows:12}));
  {const ye=hc-.3*((yrc-hc)/CW),apex=[XC,yrc,0];for(let i=0;i<4;i++){const a0=Math.PI/2+Math.PI*i/4,a1=Math.PI/2+Math.PI*(i+1)/4,E0=[XC+Math.cos(a0)*(CW+.3),ye,Math.sin(a0)*(CW+.3)],E1=[XC+Math.cos(a1)*(CW+.3),ye,Math.sin(a1)*(CW+.3)],n=9;
      for(let q=0;q<n;q++){const t0=q/n,t1=(q+1)/n,l=(p,t)=>add(p,mul(sub(apex,p),t)),a=l(E0,t0),b=l(E1,t0),c=l(E1,t1),d=l(E0,t1),col=K(ARD[(q+i)%3],.95+.08*hash2(q,i+seed));
        if(q<n-1)g.quad(a,b,c,d,col,[XC,hc-2,0]);else g.tri(a,b,apex,col,[XC,hc-2,0]);g.quad(a,b,add(b,[0,-.12,0]),add(a,[0,-.12,0]),K(col,.6),[XC,hc,0])}prism(g,E0,apex,.05,.05,5,K(ARD[0],.8))}}
  // ---- a sacristia (uma água encostada ao coro, do lado norte)
  {const s0=-8.9,s1=-5.7,zo=-CW-2.0,hs=3.1,ht=4.3,S1=paredeF(g,[s0,zo],[s1,zo],hs,[(s0+s1)/2,1,-CW-1],st(11,{furos:[[1.2,2.0,1.4,2.4]]})),S2=paredeF(g,[s1,zo],[s1,-CW],hs,[(s0+s1)/2,1,-CW-1],st(12,{furos:[[.55,1.45,0,2.1]]})),S3=paredeF(g,[s0,-CW],[s0,zo],hs,[(s0+s1)/2,1,-CW-1],st(13));
    vao(g,S1,1.6,1.4,.7,1.0,{mold:.1,mcor:CALC,peit:1,fundo:VITRAL});vao(g,S2,1.0,0,.85,2.05,{folha:'porta',mold:.12,mcor:AZ,fcor:HEX(0x3b2c20)});
    for(let i=0;i<7;i++){const t0=i/7,t1=(i+1)/7,y=a=>ht+(hs-ht)*a,z=a=>-CW+(zo-.3+CW)*a;g.quad([s0-.2,y(t0),z(t0)],[s1+.2,y(t0),z(t0)],[s1+.2,y(t1),z(t1)],[s0-.2,y(t1),z(t1)],K(ARD[i%3],.95+.06*hash2(i,seed)),[(s0+s1)/2,0,-CW-1])}
    for(const x of [s0,s1])g.quad([x,hs,zo],[x,ht,-CW],[x,ht-.02,-CW],[x,hs-.02,zo],PEDRA_IG[2],[(s0+s1)/2,1,-CW-1])}
  // ---- a torre
  const TC=[(T0+T1)/2,6,0],TS=(s,ex)=>st(s,Object.assign({cw:.46,ch:.3},ex||{})),BF=[[.55,1.6,11.4,13.6],[2.8,3.85,11.4,13.6]];
  const TW1=paredeF(g,[T1,TW],[T1,-TW],TH,TC,TS(21,{furos:[[1.45,2.95,0,2.55],[1.85,2.55,4.0,5.3],[1.8,2.6,8.7,10.1]].concat(BF)})),TW2=paredeF(g,[T0,TW],[T1,TW],TH,TC,TS(22,{furos:BF.concat([[1.9,2.5,6.3,7.4]])})),
    TW3=paredeF(g,[T1,-TW],[T0,-TW],TH,TC,TS(23,{furos:BF.concat([[1.9,2.5,6.3,7.4]])})),TW4=paredeF(g,[T0,-TW],[T0,TW],TH,TC,TS(24,{furos:BF,v0:h-.3,plinto:0}));
  // o portal: arco de pedra azul em degraus, porta de duas folhas pregueada, a imagem no nicho e os degraus
  vao(g,TW1,2.2,0,1.5,2.4,{arco:.75,mold:.2,mcor:AZ,folha:'porta',fcor:HEX(0x3d2b1f)});vao(g,TW1,2.2,0,1.9,2.4,{arco:.95,mold:.1,mcor:K(AZ,1.15),aberto:1});
  {const P=TW1.P;for(let i=0;i<6;i++)g.quad(P(1.48+i*.25,.3,.04),P(1.52+i*.25,.3,.04),P(1.52+i*.25,2.3,.04),P(1.48+i*.25,2.3,.04),HEX(0x231a14),TW1.IN(2.2,1));for(const y of [.7,1.7])g.quad(P(1.45,y,.045),P(2.95,y,.045),P(2.95,y+.06,.045),P(1.45,y+.06,.045),FER,TW1.IN(2.2,1))}
  vao(g,TW1,2.2,4.0,.7,1.3,{arco:.35,mold:.1,mcor:CALC,fundo:HEX(0x1e1f21)});blob(g,TW1.P(2.2,4.55,.02),[.13,.42,.1],HEX(0xcfc8b8),seed+71,.15);blob(g,TW1.P(2.2,5.08,.03),[.1,.11,.09],HEX(0xd6cfbf),seed+72,.1);
  for(let i=0;i<3;i++)box(g,[T1+.35+i*.3,.08+i*.16-.08,0],[.2+(2-i)*.15,.08+i*.08,1.05+(2-i)*.15],{top:K(AZ,1.1),side:AZ,bot:AZ2});
  // a janela do meio e o relógio
  vao(g,TW1,2.2,8.7,.8,1.4,{arco:.4,mold:.1,mcor:CALC,fundo:HEX(0x1e1f21)});
  {const P=TW1.P,cy=10.75,c=P(2.2,cy,.05),n=14;for(let i=0;i<n;i++){const a0=2*Math.PI*i/n,a1=2*Math.PI*(i+1)/n,p=(a,rr,e)=>P(2.2+Math.cos(a)*rr,cy+Math.sin(a)*rr,e);g.tri(c,p(a0,.55,.05),p(a1,.55,.05),HEX(0xd8d2c2),TW1.IN(2.2,cy));g.quad(p(a0,.55,.05),p(a1,.55,.05),p(a1,.68,.06),p(a0,.68,.06),HEX(0x2d2b29),TW1.IN(2.2,cy))}
    for(let i=0;i<12;i++){const a=2*Math.PI*i/12;g.quad(P(2.2+Math.cos(a)*.44-.02,cy+Math.sin(a)*.44-.02,.055),P(2.2+Math.cos(a)*.44+.02,cy+Math.sin(a)*.44-.02,.055),P(2.2+Math.cos(a)*.5+.02,cy+Math.sin(a)*.5+.02,.055),P(2.2+Math.cos(a)*.5-.02,cy+Math.sin(a)*.5+.02,.055),HEX(0x1a1918),TW1.IN(2.2,cy))}
    g.quad(P(2.18,cy,.06),P(2.22,cy,.06),P(2.22,cy+.4,.06),P(2.18,cy+.4,.06),HEX(0x141312),TW1.IN(2.2,cy));g.quad(P(2.2,cy-.02,.062),P(2.5,cy+.12,.062),P(2.49,cy+.16,.062),P(2.19,cy+.02,.062),HEX(0x141312),TW1.IN(2.2,cy))}
  // as sineiras: duas por face, em arco, com as palhetas de madeira; os cordões de pedra e a cornija
  for(const W of [TW1,TW2,TW3,TW4]){const P=W.P,r=W.IN(2.2,12);for(const b of BF){const u=(b[0]+b[1])/2;vao(g,W,u,b[2],b[1]-b[0],b[3]-b[2]-.45,{arco:.45,mold:.1,mcor:CALC,peit:1,fundo:HEX(0x121314)});
      for(let k=0;k<6;k++){const y=b[2]+.2+k*.32;g.quad(P(b[0]+.03,y,-.02),P(b[1]-.03,y,-.02),P(b[1]-.03,y+.2,.03),P(b[0]+.03,y+.2,.03),K(HEX(0x3a2e24),.9+.12*(k%2)),r)}}
    for(const y of [5.2,10.0,TH-.05])for(let i=0;i<6;i++){const u0=W.L*i/6-(i===0?.12:0),u1=W.L*(i+1)/6+(i===5?.12:0),hb=y>TH-1?.32:.16,eb=y>TH-1?.2:.12,cc=K(CALC,.8);g.quad(P(u0,y,eb),P(u1,y,eb),P(u1,y+hb,eb),P(u0,y+hb,eb),K(cc,.9+.06*(i%2)),r);g.quad(P(u0,y+hb,0),P(u1,y+hb,0),P(u1,y+hb,eb),P(u0,y+hb,eb),K(cc,1.06),W.IN(2.2,y+hb+1));g.quad(P(u0,y,0),P(u1,y,0),P(u1,y,eb),P(u0,y,eb),K(cc,.66),W.IN(2.2,y-1))}}
  quoin(TW1,[0,1],0,TH);quoin(TW2,[0,1],1,TH,h+.3);quoin(TW3,[0,1],1,TH,h+.3);quoin(TW4,[0,1],0,TH,h);
  // o coruchéu: pirâmide de oito panos em ardósia, as quatro trapeiras com palhetas, a bola, a cruz e o galo
  {const cx=(T0+T1)/2,y0=TH+.27,y1=TH+9.6,r0=TW*1.12,apex=[cx,y1,0],n=8,rows=16;for(let i=0;i<n;i++){const a0=2*Math.PI*(i+.5)/n,a1=2*Math.PI*(i+1.5)/n,E0=[cx+Math.cos(a0)*r0,y0,Math.sin(a0)*r0],E1=[cx+Math.cos(a1)*r0,y0,Math.sin(a1)*r0];
      for(let q=0;q<rows;q++){const t0=q/rows,t1=(q+1)/rows,l=(p,t)=>add(p,mul(sub(apex,p),t)),a=l(E0,t0),b=l(E1,t0),c=l(E1,t1),d=l(E0,t1),col=K(ARD[(q+i)%3],.92+.12*hash2(q*3+i,seed));if(q<rows-1)g.quad(a,b,c,d,col,[cx,y0-1,0]);else g.tri(a,b,apex,col,[cx,y0-1,0])}prism(g,E0,apex,.04,.02,4,K(ARD[0],.75))}
    for(let i=0;i<4;i++){const a=Math.PI/2*i,dx=Math.cos(a),dz=Math.sin(a),b=[cx+dx*(r0*.78),y0+1.2,dz*(r0*.78)],tx=-dz,tz=dx,w=.42,hh=.85,F=(x,y,e)=>[b[0]+tx*x+dx*e,b[1]+y,b[2]+tz*x+dz*e];
      g.quad(F(-w,0,.55),F(w,0,.55),F(w,hh,.55),F(-w,hh,.55),HEX(0x1a1b1c),[cx,y0,0]);for(let k=0;k<3;k++)g.quad(F(-w+.04,.15+k*.24,.5),F(w-.04,.15+k*.24,.5),F(w-.04,.29+k*.24,.6),F(-w+.04,.29+k*.24,.6),HEX(0x3b2f25),[cx,y0,0]);
      for(const s of [-1,1]){g.quad(F(s*w,0,.55),F(s*w,0,-.2),F(s*w,hh,-.2),F(s*w,hh,.55),ARD[1],[cx,y0,0]);g.quad(F(0,hh+.42,.62),F(s*(w+.08),hh-.02,.62),F(s*(w+.08),hh-.02,-.3),F(0,hh+.42,-.3),K(ARD[(i+(s>0?1:0))%3],1.02),[cx,y0,0])}}
    blob(g,[cx,y1+.12,0],[.12,.12,.12],HEX(0x8a6a2e),seed+5,.05);box(g,[cx,y1+.9,0],[.035,.75,.035],FER);box(g,[cx,y1+1.25,0],[.32,.035,.035],FER);
    g.at(cx,y1+1.75,0,R()*6.28,()=>{g.tri([-.28,0,0],[.22,0,0],[.02,.24,0],HEX(0x2a2622),[0,-1,.5]);g.tri([.22,0,0],[.36,.06,0],[.2,.16,0],HEX(0x2a2622),[0,-1,.5]);g.tri([-.28,0,0],[-.38,.26,0],[-.16,.1,0],HEX(0x2a2622),[0,-1,.5])})}
  // o telhado da nave encosta na torre: a parede da torre do lado da nave desce só até o telhado (v0)
  });return {L:9.8,D:25}}
// lápide: de topo redondo, em cruz, de ferro, ou laje deitada; inclinadas pelo tempo
function lapide(g,seed){const R=rng(seed),k=Math.floor(R()*5),PD=PEDRA_IG,c=K(PD[Math.floor(R()*PD.length)],.95+R()*.15),tl=(R()-.5)*.14,tr=(R()-.5)*.1;
  g.at(0,0,0,0,()=>{if(k===0){box(g,[0,.42,0],[.27,.42,.06],c);const n=6;for(let i=0;i<n;i++){const a0=Math.PI*i/n,a1=Math.PI*(i+1)/n;for(const z of [-.06,.06])g.tri([0,.84,z],[Math.cos(a0)*.27,.84+Math.sin(a0)*.2,z],[Math.cos(a1)*.27,.84+Math.sin(a1)*.2,z],c,[0,.84,-z*5]);g.quad([Math.cos(a0)*.27,.84+Math.sin(a0)*.2,-.06],[Math.cos(a1)*.27,.84+Math.sin(a1)*.2,-.06],[Math.cos(a1)*.27,.84+Math.sin(a1)*.2,.06],[Math.cos(a0)*.27,.84+Math.sin(a0)*.2,.06],K(c,1.1),[0,.5,0])}}
    else if(k===1){box(g,[0,.55,0],[.07,.55,.06],c);box(g,[0,.82,0],[.26,.07,.06],c);box(g,[0,.06,0],[.2,.06,.14],K(c,.85))}
    else if(k===2){box(g,[0,.45,0],[.025,.45,.025],FER);box(g,[0,.72,0],[.2,.025,.025],FER);blob(g,[0,.72,0],[.06,.06,.03],FER,seed,.1)}
    else if(k===3){box(g,[0,.09,.25],[.38,.09,.85],K(c,.9));box(g,[0,.19,.25],[.36,.01,.82],K(c,1.05))}
    else{box(g,[0,.36,0],[.24,.36,.08],c);box(g,[0,.75,0],[.28,.05,.1],K(c,1.1));blob(g,[0,.86,0],[.12,.1,.08],K(c,.95),seed+3,.15)}
    if(k!==3)blob(g,[0,.04,.35],[.28,.06,.55],HEX(0x3f4630),seed+9,.25,.1)},1,tl,tr)}
// ---------- v60: TENDAS do acampamento da companhia. A lona é crua e suja (nada de branco), mais escura embaixo, onde pega a
// lama; cordas e estacas em volta. Tenda redonda (a "round tent" de 1813, de doze homens): parede baixa, cone até o mastro,
// a porta com a aba amarrada e palha no chão. Tenda dos oficiais: retangular, de paredes altas, com o toldo à frente e a
// mesa, as cadeiras e a canastra. A barraca de duas águas fica para os sargentos e o cirurgião.
const LONAS=[HEX(0x8f8772),HEX(0x877f6b),HEX(0x968d77),HEX(0x817965)],CORDA=HEX(0x6e6250),LAMA_L=HEX(0x5e5240),PALHA_C=HEX(0x8f7f55);
function tendaRedonda(g,seed,o){o=o||{};const R=rng(seed||5),c=K(LONAS[Math.floor(R()*4)],.92+R()*.12),n=14,rw=2.0,hw=.6,rc=rw+.14,H=3.15,door=o.porta===undefined?0:o.porta,da=.62;
  const ang=i=>2*Math.PI*i/n+door,inDoor=a=>{const d=Math.atan2(Math.sin(a-door-Math.PI/2),Math.cos(a-door-Math.PI/2));return Math.abs(d)<da*.62};
  // a parede baixa (com a sujeira subindo do chão) e o cone em três fiadas, com as costuras
  for(let i=0;i<n;i++){const a0=ang(i),a1=ang(i+1),am=(a0+a1)/2,P=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r],sh=.86+.18*Math.max(0,Math.cos(am-2.4)),open=inDoor(am);
    if(!open){g.quad(P(a0,rw+.05,0),P(a1,rw+.05,0),P(a1,rw,hw),P(a0,rw,hw),K(mix(c,LAMA_L,.3),sh),[0,.3,0]);g.quad(P(a0,rw,hw*.35),P(a1,rw,hw*.35),P(a1,rw,hw),P(a0,rw,hw),K(c,sh*.97),[0,.3,0])}
    for(let r=0;r<3;r++){const t0=r/3,t1=(r+1)/3,y0=hw+.05+(H-hw)*t0,y1=hw+.05+(H-hw)*t1,r0=rc*(1-t0),r1=rc*(1-t1);if(open&&r===0)continue;
      g.quad(P(a0,r0,y0),P(a1,r0,y0),P(a1,r1,y1),P(a0,r1,y1),K(c,sh*(.95+.06*((i+r)%2))*(1-.04*r)),[0,0,0])}
    g.quad(P(a0,rc+.01,hw+.07),P(a1,rc+.01,hw+.07),P(a1,rc+.01,hw-.06),P(a0,rc+.01,hw-.06),K(c,.7),[0,hw,0]);
    // cordas do beiral à estaca
    if(i%2===0&&!open){const p0=P(am,rc,hw+.04),p1=P(am,rc+1.25+R()*.2,.02);prism(g,p0,p1,.016,.016,3,CORDA,false);box(g,p1,[.03,.05,.03],MADF[1])}}
  // a porta: o vão escuro, a palha lá dentro, a aba presa de lado e o mastro
  {const a=door+Math.PI/2,ca=Math.cos(a),sa=Math.sin(a),tx=-sa,tz=ca,F=(s,y,r)=>[ca*r+tx*s,y,sa*r+tz*s],w=rw*Math.sin(da*.62);
    g.tri(F(-w,0,rw*.97),F(w,0,rw*.97),F(0,1.85,rw*.62),HEX(0x1e1b17),[0,1,0]);g.quad(F(-1.6,.02,-1.2),F(1.6,.02,-1.2),F(1.4,.02,1.4),F(-1.4,.02,1.4),K(PALHA_C,.8),[0,1,0]);
    g.tri(F(w,0,rw*.98),F(w+.62,0,rw*.88),F(.18,1.8,rw*.68),K(c,.8),F(0,1,0));blob(g,F(-.6,.12,-.4),[.45,.12,.18],HEX(0x5a4a3a),seed,.2)}
  prism(g,[0,H-.05,0],[0,H+.28,0],.035,.03,5,MADF[0]);blob(g,[0,H+.3,0],[.06,.05,.06],MADF[2],seed+1,.1);return {r:rw+.2}}
function tendaOficiais(g,seed){const R=rng(seed||7),c=K(LONAS[0],.98),c2=K(c,.86),L=2.35,D=1.75,hw=1.75,H=3.05;
  const P=(x,y,z)=>[x,y,z];
  // paredes: atrás e dos lados; a frente fica enrolada em cima (aberta)
  g.quad(P(-L,0,-D),P(L,0,-D),P(L,hw,-D),P(-L,hw,-D),K(mix(c,LAMA_L,.15),.9),[0,1,0]);for(const s of [-1,1]){g.quad(P(s*L,0,-D),P(s*L,0,D),P(s*L,hw,D),P(s*L,hw,-D),K(c,s>0?.82:.95),[0,1,0]);g.tri(P(s*L,hw,-D),P(s*L,hw,D),P(s*L,H,0),K(c,s>0?.8:.92),[0,1,0])}
  for(const s of [-1,1])for(let i=0;i<4;i++){const x0=-L-.15+(2*L+.3)*i/4,x1=-L-.15+(2*L+.3)*(i+1)/4;g.quad(P(x0,hw-.05,s*(D+.18)),P(x1,hw-.05,s*(D+.18)),P(x1,H,0),P(x0,H,0),K(c,(s>0?1:.84)*(.96+.06*(i%2))),[0,1,0])}
  for(let i=0;i<5;i++)g.quad(P(-L+.05+i*.94,hw-.02,D+.19),P(-L+.85+i*.94,hw-.02,D+.19),P(-L+.85+i*.94,hw-.2,D+.19),P(-L+.05+i*.94,hw-.2,D+.19),K(c2,.95),[0,1,0]);
  // o toldo à frente, nos dois paus, com as cordas
  const fz=D+2.1;g.quad(P(-L,hw+.02,D+.05),P(L,hw+.02,D+.05),P(L,hw-.25,fz),P(-L,hw-.25,fz),K(c,1.02),[0,0,1]);for(const s of [-1,1]){prism(g,P(s*(L-.1),0,fz),P(s*(L-.1),hw-.2,fz),.035,.03,5,MADF[0]);prism(g,P(s*(L-.1),hw-.25,fz),P(s*(L+.6),0,fz+1.1),.014,.014,3,CORDA,false);box(g,P(s*(L+.6),.02,fz+1.1),[.03,.05,.03],MADF[1])}
  for(const s of [-1,1])prism(g,P(s*L*.0,0,0),P(0,H+.25,0),.04,.035,5,MADF[0]);
  // dentro: chão de tábuas, a mesa com o mapa e a vela, duas cadeiras, a canastra e a cama de campanha
  for(let i=0;i<6;i++)box(g,[-L+.2+i*.78,.025,0],[.37,.025,D-.12],K(MADF[i%3],.9));
  box(g,[0,.74,.4],[.62,.03,.42],MADF[2]);for(const sx of [-1,1])for(const sz of [-1,1])box(g,[sx*.55,.37,.4+sz*.36],[.03,.37,.03],MADF[1]);box(g,[-.1,.775,.38],[.3,.005,.22],HEX(0xcfc4a6));prism(g,[.35,.77,.5],[.35,.9,.5],.02,.02,5,HEX(0xd8d0bc));
  for(const sx of [-1,1])g.at(sx*.85,0,.5,sx*1.3,()=>{box(g,[0,.44,0],[.2,.025,.2],MADF[0]);for(const q of [[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]])box(g,[q[0],.22,q[1]],[.02,.22,.02],MADF[1]);box(g,[0,.72,-.18],[.2,.28,.02],MADF[0])});
  box(g,[-1.55,.3,-1.2],[.45,.3,.28],{top:HEX(0x3a2a20),side:HEX(0x4a3424),bot:HEX(0x3a2a20)});box(g,[1.5,.35,-1.0],[.4,.04,.75],HEX(0x5a4a3a));box(g,[1.5,.42,-1.0],[.36,.04,.7],HEX(0x6a3a30));
  return {L:2*L,D:2*D+2.1}}
// a cozinha de campanha: a fogueira, o tripé com o caldeirão, os toros para sentar, a lenha e um tacho no chão
function fogueiraCozinha(g,seed){const R=rng(seed||4);fogueira(g,seed||4);caldeirao(g);
  for(let i=0;i<3;i++){const a=i*2.094+.7+R()*.4,r=1.5+R()*.25;g.at(Math.cos(a)*r,0,Math.sin(a)*r,-a+Math.PI/2,()=>tronco(g,1.1+R()*.4,seed+i))}
  g.at(1.6,0,-1.1,.6,()=>lenha(g,seed+2));blob(g,[-1.0,.1,1.1],[.16,.1,.16],HEX(0x2a2725),seed+3,.15);blob(g,[-.75,.04,1.35],[.1,.04,.1],HEX(0x8a7a5a),seed+4,.2)}
// ---------- v61: tubo de anéis ao longo de um caminho: pts = [[x,y,z,rx,ry], ...]; cada anel é uma elipse perpendicular ao
// caminho (rx de lado, ry no outro eixo); col(anel, lado) dá a cor de cada face; caps fecha as pontas
function finoL(pts,k){if(pts.length<2||k<2)return pts;const N=pts.length,out=[];for(let i=0;i<N-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(N-1,i+2)];
    for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t,q=[];for(let c=0;c<5;c++)q.push(.5*((2*p1[c])+(-p0[c]+p2[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t2+(-p0[c]+3*p1[c]-3*p2[c]+p3[c])*t3));out.push(q)}}out.push(pts[N-1].slice());return out}
function loftF(g,pts,n,col,o,k){k=k||3;loft(g,finoL(pts,k),n,(kk,i)=>col(Math.min(pts.length-2,Math.floor(kk/k)),i),o)}
function loft(g,pts,n,col,o){o=o||{};const N=pts.length,a0=pts[0],a1=pts[N-1],gd=nrm(sub([a1[0],a1[1],a1[2]],[a0[0],a0[1],a0[2]])),w=Math.abs(gd[2])<.75?[0,0,1]:[0,1,0],R=[];
  for(let k=0;k<N;k++){const a=pts[Math.max(0,k-1)],b=pts[Math.min(N-1,k+1)],t=nrm(sub([b[0],b[1],b[2]],[a[0],a[1],a[2]]));let u=crs(t,w);if(len(u)<1e-3)u=crs(t,[1,0,0]);u=nrm(u);const v=nrm(crs(u,t)),p=pts[k],ring=[];
    for(let i=0;i<n;i++){const an=2*Math.PI*i/n+(o.rot||0);ring.push([p[0]+u[0]*Math.cos(an)*p[3]+v[0]*Math.sin(an)*p[4],p[1]+u[1]*Math.cos(an)*p[3]+v[1]*Math.sin(an)*p[4],p[2]+u[2]*Math.cos(an)*p[3]+v[2]*Math.sin(an)*p[4]])}R.push(ring)}
  for(let k=0;k<N-1;k++){const c=[(pts[k][0]+pts[k+1][0])/2,(pts[k][1]+pts[k+1][1])/2,(pts[k][2]+pts[k+1][2])/2];for(let i=0;i<n;i++){const j=(i+1)%n;g.quad(R[k][i],R[k][j],R[k+1][j],R[k+1][i],col(k,i),c)}}
  if(o.caps)for(const k of [0,N-1]){const p=pts[k];for(let i=0;i<n;i++)g.tri([p[0],p[1],p[2]],R[k][i],R[k][(i+1)%n],col(k,i),[p[0]-gd[0]*(k?-1:1),p[1]-gd[1]*(k?-1:1),p[2]-gd[2]*(k?-1:1)])}}
// ---------- v61: CAVALO de tiro do Brabante: pesado, peito e garupa largos, pescoço grosso com a crina, cabeça grande, as
// canelas com o "feather" claro em volta dos cascos; arreado para os varais: coalheira com as hames de latão, a sela de tiro
// com a cilha, a retranca na garupa e a cabeçada com os antolhos. Feito em peças para animar; frente em +z, chão em y=0.
// Devolve as malhas e os pivôs: corpo, pescoço (pivô na cernelha), cabeça (pivô na nuca), quatro pernas em duas peças
// (ombro/anca e joelho/jarrete) e a cauda. pelo: 0 baio, 1 alazão de crina loura, 2 tordilho
const PELOS=[{c:[HEX(0x5c3b23),HEX(0x523420),HEX(0x684327)],cr:HEX(0x1c1612),pata:HEX(0x221a14)},{c:[HEX(0x8c5b31),HEX(0x7e512c),HEX(0x9a6537)],cr:HEX(0xc9b583),pata:HEX(0x6a4527)},
  {c:[HEX(0x8b8881),HEX(0x7c7972),HEX(0x99968e)],cr:HEX(0xd2cec2),pata:HEX(0x5a5750)}];
// v106: VACA de pé, malhada (vermelha ou castanha e branco), de cabeça para +z, os cascos no chão (y=0). Por anéis, como o
// cavalo: o barril com a garupa reta e os ossos da anca, a barbela, o pescoço, a cabeça baixa com o focinho rosado, as orelhas
// e os chifres curtos, as pernas com joelho e jarrete e os cascos fendidos, o úbere com quatro tetas, o rabo com a vassoura
function vacaM(g,sd){sd=sd||1;const R=rng(sd*7+3),C=[HEX(0x6a4630),HEX(0x5a3a28),HEX(0x7a5a3e),HEX(0x3e3430)][sd%4],B=HEX(0xd8d0c2),CH=HEX(0x2a2420),RO=HEX(0xc89a8e),
    ph=R()*6.28,pv=R()*6.28,mancha=(x,y,z)=>Math.sin(x*4.1+ph)+Math.sin(z*3.3+pv)+Math.sin((x+z)*5.2+y*3+ph*.7)>.35,
    pelo=(pts,n)=>(k,i)=>{const p=pts[Math.min(pts.length-1,k)],a=2*Math.PI*(i+.5)/n,x=p[0]+Math.cos(a)*p[3],y=p[1]+Math.sin(a)*p[4],z=p[2];return K(mancha(x,y,z)?B:C,.92+.1*((k+i)%3)/2)};
  // o barril (de trás para a frente): a garupa larga e reta, a barriga funda, a cernelha
  const BD=[[0,1.28,-.98,.12,.14],[0,1.22,-.9,.3,.3],[0,1.16,-.72,.37,.38],[0,1.1,-.4,.4,.42],[0,1.08,-.05,.42,.44],[0,1.1,.3,.4,.42],[0,1.14,.58,.34,.38],[0,1.16,.74,.24,.3]];
  {const F=finoL(BD,3);loft(g,F,18,pelo(F,18),{caps:1})}
  for(const s of [-1,1])blob(g,[s*.26,1.4,-.72],[.07,.05,.08],K(C,1.05),sd+s+3,.1);blob(g,[0,1.42,-.86],[.09,.04,.07],K(C,1.05),sd+9,.1);
  // a barbela (pele de baixo do pescoço) e o pescoço baixo
  const PS=[[0,1.12,.66,.22,.3],[0,1.08,.82,.18,.27],[0,1.02,.98,.15,.22]];{const F=finoL(PS,3);loft(g,F,14,pelo(F,14),{})}
  g.quad([0,.82,.7],[0,.74,.86],[0,.86,1.0],[0,.98,.78],K(C,.9),[1,0,0]);g.quad([0,.98,.78],[0,.86,1.0],[0,.74,.86],[0,.82,.7],K(C,.9),[-1,0,0]);
  // a cabeça, baixa (comendo): da nuca ao focinho
  const CB=[[0,1.04,1.0,.13,.15],[0,.98,1.1,.13,.14],[0,.88,1.24,.11,.12],[0,.78,1.36,.09,.09],[0,.72,1.44,.08,.07]];loftF(g,CB,13,(k,i)=>k>=3?K(RO,.95+.08*(i%2)):pelo(finoL(CB,1),13)(k,i),{caps:1},3);
  for(const s of [-1,1]){g.tri([s*.04,.74,1.47],[s*.055,.75,1.45],[s*.05,.72,1.46],CH,[0,0,1]);g.tri([s*.12,.96,1.15],[s*.125,.94,1.17],[s*.12,.93,1.14],HEX(0x111010),[s,0,0]);
    loftF(g,[[s*.1,1.04,1.04,.025,.04],[s*.2,1.02,1.03,.04,.05],[s*.27,1.0,1.02,.02,.03]],6,()=>K(C,.95),{caps:1},2);
    loftF(g,[[s*.07,1.1,1.02,.028,.028],[s*.15,1.16,1.04,.02,.02],[s*.18,1.22,1.02,.012,.012]],6,()=>HEX(0xd8d0b8),{caps:1},2)}
  // as pernas: de cima (com o joelho ou o jarrete) e a canela fina, o boleto e o casco fendido
  const perna=(x,z,tr)=>{const P=tr?[[x,.98,z,.11,.14],[x,.72,z-.08,.075,.09],[x,.48,z-.12,.05,.06],[x,.2,z-.06,.045,.05],[x,.06,z-.03,.05,.055]]:[[x,.96,z,.1,.12],[x,.7,z+.02,.07,.08],[x,.48,z,.055,.06],[x,.2,z+.01,.045,.05],[x,.06,z+.02,.05,.055]];
    loftF(g,P,10,(k,i)=>k>=3?K(C,.8):pelo(finoL(P,1),10)(k,i),{caps:1},3);for(const s of [-1,1])box(g,[x+s*.025,.035,P[4][2]+.02],[.022,.035,.05],{top:CH,side:CH,bot:K(CH,.7)})};
  perna(-.2,.55,0);perna(.2,.55,0);perna(-.21,-.66,1);perna(.21,-.66,1);
  // o úbere com as quatro tetas e o rabo com a vassoura
  blob(g,[0,.66,-.42],[.17,.11,.18],RO,sd+5,.08);for(const a of [-1,1])for(const b of [-1,1])prism(g,[a*.07,.58,-.42+b*.08],[a*.075,.5,-.42+b*.085],.022,.016,6,K(RO,.9),true);
  loftF(g,[[0,1.3,-.98,.035,.035],[0,1.05,-1.04,.025,.025],[0,.7,-1.03,.02,.02],[0,.5,-1.0,.018,.018]],6,()=>K(C,.85),{},3);blob(g,[0,.44,-1.0],[.05,.1,.05],CH,sd+8,.25)}
function cavaloPecas(o){o=o||{};const R=rng(o.seed||3),PL=PELOS[(o.pelo||0)%3],C=PL.c,COURO=HEX(0x251912),LATAO=HEX(0x9b7b3c),FEA=HEX(0xc8c0ac),CASCO=HEX(0x2a2420);
  const pelo=(k,i)=>K(C[(k+i)%3],.93+.1*R()),out={},G=()=>Geo();
  // o corpo (barril), a cilha e a sela de tiro, a retranca
  {const g=G();loftF(g,[[0,1.4,-1.0,.1,.12],[0,1.38,-.92,.3,.3],[0,1.33,-.7,.4,.4],[0,1.28,-.4,.42,.42],[0,1.24,-.05,.41,.43],[0,1.25,.3,.41,.44],[0,1.3,.62,.39,.44],[0,1.3,.84,.32,.38],[0,1.26,.96,.15,.22]],18,pelo,{caps:1});
    blob(g,[0,1.33,-.58],[.43,.4,.36],C[0],(o.seed||3)+1,.12);blob(g,[0,1.36,.56],[.41,.42,.32],C[2],(o.seed||3)+2,.12);
    loft(g,[[0,1.24,.1,.44,.46],[0,1.24,.2,.44,.46]],18,()=>COURO);box(g,[0,1.72,.15],[.25,.07,.17],{top:K(COURO,1.15),side:COURO,bot:COURO});for(const s of [-1,1])box(g,[s*.33,1.52,.15],[.04,.12,.06],LATAO);
    loft(g,[[0,1.36,-.78,.43,.41],[0,1.36,-.7,.43,.41]],18,(k,i)=>i>3&&i<14?COURO:K(C[0],.95));box(g,[0,1.76,-.3],[.03,.01,.46],COURO);
    out.corpo=g.out()}
  // o pescoço (pivô na cernelha), a crina e a coalheira com as hames
  {const g=G();loftF(g,[[0,-.05,-.08,.26,.35],[0,.2,.18,.22,.3],[0,.42,.4,.18,.23],[0,.6,.58,.14,.17]],15,pelo,{caps:1});
    for(let i=0;i<16;i++){const t0=i/16,t1=(i+1)/16,y=t=>.32+.3*t*1.05,z=t=>-.1+.66*t,h=.1+.06*R();g.quad([-.03,y(t0)+.04,z(t0)],[-.03,y(t1)+.04,z(t1)],[-.01,y(t1)+.04+h,z(t1)-.06],[-.01,y(t0)+.04+h,z(t0)-.06],K(PL.cr,.9+.15*R()),[-1,0,0]);g.quad([.03,y(t0)+.04,z(t0)],[.03,y(t1)+.04,z(t1)],[.01,y(t1)+.04+h,z(t1)-.06],[.01,y(t0)+.04+h,z(t0)-.06],K(PL.cr,.9+.15*R()),[1,0,0])}
    for(let i=0;i<16;i++){const a0=2*Math.PI*i/16,a1=2*Math.PI*(i+1)/16,P=(a,r,dz)=>[Math.cos(a)*r*.92,.05+Math.sin(a)*r*1.18,.05+dz];g.quad(P(a0,.33,-.06),P(a1,.33,-.06),P(a1,.33,.08),P(a0,.33,.08),K(COURO,1.05),[0,.05,.0]);g.quad(P(a0,.33,.08),P(a1,.33,.08),P(a1,.26,.1),P(a0,.26,.1),K(COURO,.85),[0,.05,.0])}
    for(const s of [-1,1]){prism(g,[s*.3,-.15,.14],[s*.24,.42,.18],.025,.022,5,LATAO);blob(g,[s*.23,.46,.18],[.035,.035,.035],LATAO,s+5,.1)}
    out.pescoco=g.out();out.pPescoco=[0,1.5,.72]}
  // a cabeça (pivô na nuca): orelhas, olhos, antolhos, a cabeçada, o topete e as narinas
  {const g=G();loftF(g,[[0,.04,-.04,.12,.14],[0,-.08,.14,.12,.15],[0,-.24,.3,.1,.12],[0,-.38,.42,.085,.09],[0,-.44,.47,.06,.06]],13,pelo,{caps:1});
    for(const s of [-1,1]){g.tri([s*.05,.15,-.04],[s*.11,.14,.02],[s*.09,.32,-.07],K(C[1],.9),[s*-1,0,0]);g.tri([s*.11,-.03,.1],[s*.125,-.05,.15],[s*.12,-.0,.15],HEX(0x111010),[0,0,1]);
      g.quad([s*.135,.04,.04],[s*.135,.04,.16],[s*.135,-.08,.16],[s*.135,-.08,.04],COURO,[0,0,0]);g.tri([s*.04,-.43,.5],[s*.055,-.41,.48],[s*.05,-.39,.5],HEX(0x111010),[0,-1,1])}
    loft(g,[[0,-.2,.28,.115,.135],[0,-.17,.3,.115,.135]],13,()=>COURO);loft(g,[[0,.05,0,.13,.15],[0,.06,.03,.13,.15]],13,()=>COURO);
    blob(g,[0,.1,.02],[.07,.05,.06],PL.cr,(o.seed||3)+7,.3);out.cabeca=g.out();out.pCabeca=[0,.6,.6]}
  // pernas: de cima (ombro/anca até o joelho/jarrete) e de baixo (canela, boleto peludo, quartela e casco)
  {const up=(pts,col)=>{const g=G();loftF(g,pts,12,col,{caps:1});return g.out()},low=(pts,hz)=>{const g=G();loftF(g,pts,10,(k,i)=>k<1?K(C[0],.9):K(PL.pata,.95+.1*((k+i)%2)),{caps:1});
      loft(g,[[0,pts[1][1]-.04,pts[1][2],.08,.08],[0,pts[2][1]-.02,pts[2][2],.12,.11],[0,pts[3][1]-.04,pts[3][2]+.01,.13,.12]],12,(k,i)=>K(FEA,.9+.15*((k+i)%3)/2));
      box(g,[0,pts[3][1]-.07,pts[3][2]+.03],[.085,.045,.095],{top:CASCO,side:CASCO,bot:K(CASCO,.7)});return g.out()};
    out.dU=up([[0,.06,0,.13,.15],[0,-.25,.02,.1,.11],[0,-.5,.02,.075,.08]],pelo);out.dL=low([[0,0,0,.075,.08],[0,-.3,0,.055,.06],[0,-.4,.03,.065,.065],[0,-.5,.06,.07,.06]]);
    out.tU=up([[0,.08,.06,.16,.2],[0,-.22,-.04,.13,.15],[0,-.46,-.12,.08,.09]],pelo);out.tL=low([[0,0,0,.08,.09],[0,-.28,.04,.055,.06],[0,-.4,.07,.065,.065],[0,-.5,.1,.07,.06]]);
    out.pDf=[.2,1.12,.6];out.pTr=[.21,1.14,-.62];out.pJd=[0,-.5,.02];out.pJt=[0,-.46,-.12]}
  // a cauda
  {const g=G();loftF(g,[[0,0,0,.07,.08],[0,-.12,-.12,.09,.09],[0,-.45,-.2,.1,.08],[0,-.75,-.18,.08,.06],[0,-.92,-.14,.04,.03]],10,(k,i)=>K(PL.cr,.88+.18*((k+i)%3)/2),{caps:1});out.cauda=g.out();out.pCauda=[0,1.42,-.98]}
  return out}
// ---------- v61: CARROÇA de suprimentos de quatro rodas, de varais (um cavalo), com o toldo de lona, a carga atrás (barris,
// sacos e caixas de cartuchos) e o banco do condutor na frente. Em peças: o corpo (origem no eixo de trás, frente em +z), a
// frente (eixo da frente e os varais, origem no eixo da frente) e as rodas (cada uma no seu centro, eixo em x)
function carroPecas(o){o=o||{};const R=rng(o.seed||5),WD=MADF,rf=.56,rb=.74,zf=2.4,body=Geo(),fr=Geo(),rT=Geo(),rD=Geo();
  viga(body,[-.98,rb,0],[.98,rb,0],.12,.12,WD[1]);viga(body,[0,.82,0],[0,.82,zf],.12,.1,WD[1]);box(body,[0,1.0,1.0],[.68,.05,1.95],{top:WD[2],side:WD[1],bot:WD[1]});
  for(const s of [-1,1]){const k=7;for(let i=0;i<k;i++){const z0=-.95+3.9*i/k,z1=-.95+3.9*(i+1)/k;body.quad([s*.7,1.02,z0],[s*.7,1.02,z1],[s*.78,1.5,z1],[s*.78,1.5,z0],K(WD[i%3],.95),[0,1.2,(z0+z1)/2])}
    viga(body,[s*.79,1.48,-.98],[s*.79,1.48,2.95],.06,.07,WD[1]);for(const z of [-.6,.5,1.6,2.6])viga(body,[s*.74,1.05,z],[s*.79,1.48,z],.05,.04,FER)}
  body.quad([-.7,1.02,-.95],[.7,1.02,-.95],[.76,1.5,-.95],[-.76,1.5,-.95],WD[1],[0,1.2,1]);
  toldo(body,-.7,2.45,.8,1.48,2.62,{});
  barril(body,[-.32,1.05,-.6],.62,{r:.24});barril(body,[.3,1.05,-.65],.62,{r:.24});blob(body,[.0,1.4,-.25],[.34,.24,.24],HEX(0xa8956e),13,.2);caixaMosquete(body,[-.2,1.7,-.45],.08);caixaMosquete(body,[.15,1.24,.25],.1);blob(body,[.35,1.32,.6],[.26,.2,.3],HEX(0x9c8a66),17,.2);
  // o banco do condutor, o estribo e o mosquete encostado
  box(body,[0,1.52,2.7],[.62,.05,.2],WD[2]);box(body,[0,1.28,2.85],[.04,.22,.04],WD[1]);box(body,[0,1.12,3.02],[.55,.03,.12],WD[1]);mosquete(body,[.55,1.08,2.95],[-.1,1,-.35],true);
  // a frente: eixo, varais (até a altura da sela do cavalo), a travessa
  viga(fr,[-.95,rf,0],[.95,rf,0],.12,.12,WD[1]);box(fr,[0,.76,0],[.3,.1,.16],WD[1]);for(const s of [-1,1])viga(fr,[s*.42,rf+.08,.15],[s*.4,1.0,2.6],.055,.06,WD[0]);viga(fr,[-.42,rf+.08,.4],[.42,rf+.08,.4],.05,.05,WD[0]);
  rodaF(rT,[0,0,0],rb,{cor:WD[0]});rodaF(rD,[0,0,0],rf,{cor:WD[0],n:10});
  return {corpo:body.out(),frente:fr.out(),rodaT:rT.out(),rodaD:rD.out(),rb,rf,zf,cav:2.05}}
// cavalo parado, inteiro numa peça (para o cenário: a linha dos cavalos dos oficiais)
function cavalo(g,o){o=o||{};const P=cavaloPecas(o),put=(m,pos,rx)=>{g.at(pos[0],pos[1],pos[2],0,()=>{for(let i=0;i<m.P.length;i+=9){const T=k=>{let x=m.P[i+k],y=m.P[i+k+1],z=m.P[i+k+2];if(rx){const c=Math.cos(rx),s=Math.sin(rx),y2=y*c-z*s,z2=y*s+z*c;y=y2;z=z2}return [x,y,z]};g.tri(T(0),T(3),T(6),[m.C[i],m.C[i+1],m.C[i+2]],null)}})};
  put(P.corpo,[0,0,0]);put(P.pescoco,P.pPescoco,o.cab||-.25);{const c=Math.cos(o.cab||-.25),s=Math.sin(o.cab||-.25),hp=[P.pPescoco[0]+P.pCabeca[0],P.pPescoco[1]+P.pCabeca[1]*c-P.pCabeca[2]*s,P.pPescoco[2]+P.pCabeca[1]*s+P.pCabeca[2]*c];put(P.cabeca,hp,(o.cab||-.25)+.2)}
  for(const s of [-1,1]){put(P.dU,[s*P.pDf[0],P.pDf[1],P.pDf[2]]);put(P.dL,[s*P.pDf[0],P.pDf[1]+P.pJd[1],P.pDf[2]+P.pJd[2]]);put(P.tU,[s*P.pTr[0],P.pTr[1],P.pTr[2]]);put(P.tL,[s*P.pTr[0],P.pTr[1]+P.pJt[1],P.pTr[2]+P.pJt[2]])}
  put(P.cauda,P.pCauda,.15)}
// ================= v58: O MUNDO REAL =================
// mundoPrep(W) arruma os dados de mapa/mundo.json (metros; x para leste, y para norte) para o jogo, que usa x para leste e
// z para SUL (z = -y): vias com largura e tipo, bosques, água, pomares, os núcleos das povoações, igrejas, capelas e quintas,
// a rota da marcha com o comprimento acumulado, o relevo e o acampamento. Tudo fica em caixas de 250 m para a janela achar
// depressa o que lhe toca. mapaCampanha({real:{wp,cx,cz}}) monta depois a janela em volta de (cx, cz).
// igreja de aldeia: nave caiada de 8,5 x 17 m com contrafortes, telhado de ardósia e a torre de pedra a poente (z+)
function igreja(g,seed){const L=8.5,D=17,H=6.2,yr=H+4.6,C0=[0,H/2,0],PD={top:PEDRA[2],side:PEDRA[0],bot:PEDRA[1]},T=2.4,TH=13.5,tz=D/2+T-.4;
  g.at(0,0,0,Math.PI/2,()=>{parede(g,-D/2,D/2,L/2,H,C0,{seed:12+seed,tar:.5});parede(g,-D/2,D/2,-L/2,H,C0,{seed:13+seed,tar:.5});telhado(g,D,L,H,yr,.35,ARDOSIA,{rows:9,seed:9+seed})});
  parede(g,-L/2,L/2,D/2,H,C0,{seed:14,tar:.5});parede(g,-L/2,L/2,-D/2,H,C0,{seed:15,tar:.5});g.tri([-L/2,H,D/2],[L/2,H,D/2],[0,yr,D/2],CAL,C0);g.tri([-L/2,H,-D/2],[L/2,H,-D/2],[0,yr,-D/2],CAL,C0);
  for(const s of [-1,1]){for(let i=0;i<4;i++){const z=-D/2+2.6+i*3.7,x=s*(L/2+.03);g.quad([x,2.3,z-.4],[x,2.3,z+.4],[x,4.5,z+.4],[x,4.5,z-.4],VIDRO,[0,3,z]);g.tri([x,4.5,z-.4],[x,4.5,z+.4],[x,5.0,z],VIDRO,[0,3,z])}
    for(let i=0;i<5;i++)box(g,[s*(L/2+.32),H*.42,-D/2+.75+i*3.7],[.32,H*.42,.36],PD)}
  // a cabeceira (três panos) a nascente
  box(g,[0,H*.45,-D/2-1.2],[L*.3,H*.45,1.2],{top:ARDOSIA[1],side:CAL2,bot:CAL2});
  // a torre: corpo de pedra, as frestas dos sinos, o coruchéu de ardósia e a cruz
  box(g,[0,TH/2,tz],[T,TH/2,T],PD);box(g,[0,TH+.12,tz],[T+.18,.12,T+.18],PEDRA[2]);
  for(const q of [[0,1],[0,-1],[1,0],[-1,0]]){const x=q[0]*(T+.03),z=tz+q[1]*(T+.03),a=q[0]?[0,.5]:[.5,0];g.quad([x-a[0],TH-3.2,z-a[1]],[x+a[0],TH-3.2,z+a[1]],[x+a[0],TH-1.1,z+a[1]],[x-a[0],TH-1.1,z-a[1]],VIDRO,[0,TH-2,tz])}
  for(let i=0;i<4;i++){const a0=Math.PI/4+i*Math.PI/2,a1=a0+Math.PI/2,r=T*1.5,c=ARDOSIA[i%3];g.tri([Math.cos(a0)*r,TH+.24,tz+Math.sin(a0)*r],[Math.cos(a1)*r,TH+.24,tz+Math.sin(a1)*r],[0,TH+7.2,tz],c,[0,TH,tz])}
  box(g,[0,TH+7.7,tz],[.06,.55,.06],HEX(0x2a2a2c));box(g,[0,TH+7.9,tz],[.3,.06,.06],HEX(0x2a2a2c));
  // a porta em arco, na torre
  const z=tz+T+.04;g.quad([-.8,0,z],[.8,0,z],[.8,2.3,z],[-.8,2.3,z],MAD,[0,1,tz]);for(let i=0;i<5;i++){const a0=Math.PI*i/5,a1=Math.PI*(i+1)/5;g.tri([0,2.3,z],[Math.cos(a0)*.8,2.3+Math.sin(a0)*.7,z],[Math.cos(a1)*.8,2.3+Math.sin(a1)*.7,z],MAD,[0,1,tz])}}
function mundoPrep(W){const B=250,key=(i,j)=>(i+512)*4096+(j+512),
    add=(m,bb,v)=>{for(let j=Math.floor(bb[1]/B);j<=Math.floor(bb[3]/B);j++)for(let i=Math.floor(bb[0]/B);i<=Math.floor(bb[2]/B);i++){const k=key(i,j);let a=m.get(k);if(!a)m.set(k,a=[]);a.push(v)}},
    near=(m,x0,z0,x1,z1)=>{const s=new Set();for(let j=Math.floor(z0/B);j<=Math.floor(z1/B);j++)for(let i=Math.floor(x0/B);i<=Math.floor(x1/B);i++){const a=m.get(key(i,j));if(a)for(const v of a)s.add(v)}return Array.from(s).sort((a,b)=>a-b)},
    cv=p=>{const a=new Float32Array(p.length);for(let i=0;i<p.length;i+=2){a[i]=p[i];a[i+1]=-p[i+1]}return a},
    bbx=a=>{let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let i=0;i<a.length;i+=2){x0=Math.min(x0,a[i]);x1=Math.max(x1,a[i]);z0=Math.min(z0,a[i+1]);z1=Math.max(z1,a[i+1])}return [x0,z0,x1,z1]},
    pip=(p,x,z)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const xi=p[i],zi=p[i+1],xj=p[j],zj=p[j+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c},
    cen=a=>{let x=0,z=0;for(let i=0;i<a.length;i+=2){x+=a[i];z+=a[i+1]}return [x/(a.length/2),z/(a.length/2)]};
  const PT=W.pontos.map(p=>({k:p.k,n:p.n,cap:p.cap,x:p.p[0],z:-p.p[1]})),V=PT[PT.length-1];
  // núcleos: raio e densidade (as casas de 1815 ficam ao longo dos caminhos, mais juntas perto do centro)
  const NR={I:[250,.5],II:[320,.68],III:[500,.8],IV:[200,.5],V:[0,0]},nuc=[];PT.forEach(p=>{if(NR[p.k][0])nuc.push({x:p.x,z:p.z,r:NR[p.k][0],p:NR[p.k][1],n:p.n})});
  W.lugares.forEach(l=>{if(l.t!=='village'&&l.t!=='hamlet'&&l.t!=='town')return;const x=l.p[0],z=-l.p[1];if(PT.some(p=>Math.hypot(p.x-x,p.z-z)<450))return;nuc.push({x,z,r:l.t==='hamlet'?170:300,p:l.t==='hamlet'?.45:.6,n:l.n})});
  const nucAt=(x,z)=>{let v=0;if(Math.hypot(x-V.x,z-V.z)<330)return 0;for(const n of nuc){const d=Math.hypot(x-n.x,z-n.z);if(d<n.r)v=Math.max(v,n.p*Math.pow(1-d/n.r,.55))}return v};
  // a rota: as quatro pernas numa linha só, com o comprimento acumulado
  const rp=[];W.pernas.forEach(l=>{for(let i=0;i<l.p.length;i+=2){const x=l.p[i],z=-l.p[i+1];if(rp.length&&Math.hypot(rp[rp.length-2]-x,rp[rp.length-1]-z)<.5)continue;rp.push(x,z)}});
  while(rp.length>4&&Math.hypot(rp[rp.length-2]-V.x,rp[rp.length-1]-V.z)<78){rp.pop();rp.pop()}rp.push(V.x-6.9,V.z-62,V.x-6.9,V.z-33);
  const rota=new Float32Array(rp),rcum=new Float32Array(rota.length/2);for(let i=1;i<rcum.length;i++)rcum[i]=rcum[i-1]+Math.hypot(rota[2*i]-rota[2*i-2],rota[2*i+1]-rota[2*i-1]);
  const rotaEm=s=>{s=Math.max(0,Math.min(rcum[rcum.length-1]-.01,s));let i=1;while(i<rcum.length-1&&rcum[i]<s)i++;const L=rcum[i]-rcum[i-1]||1,t=(s-rcum[i-1])/L,ax=rota[2*i-2],az=rota[2*i-1],bx=rota[2*i],bz=rota[2*i+1];return [ax+(bx-ax)*t,az+(bz-az)*t,(bx-ax)/L,(bz-az)/L]},
    rotaPerto=(x,z)=>{let bd=1e18,bs=0;for(let i=1;i<rcum.length;i++){const ax=rota[2*i-2],az=rota[2*i-1],ex=rota[2*i]-ax,ez=rota[2*i+1]-az,L2=ex*ex+ez*ez||1,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/L2)),d=(x-ax-ex*t)*(x-ax-ex*t)+(z-az-ez*t)*(z-az-ez*t);if(d<bd){bd=d;bs=rcum[i-1]+Math.sqrt(L2)*t}}return [bs,Math.sqrt(bd)]};
  // vias: 1 = calçada real (as estradas principais de hoje seguem as de então), 2 = caminho de terra, 3 = rua (só nas povoações),
  // 4 = carreiro de carro. As autoestradas ficam de fora. k: 0 terra batida, 1 calçada, 2 carreiro
  const roads=[],rb=new Map(),addRoad=(c,a,n,rt)=>{const w=c===1?6.4:c===2?4.4:c===3?3.4:2.4,k=c===1?1:c===4?2:0,bb=bbx(a);roads.push({c,w,k,p:a,bb,n,rota:rt?1:0});add(rb,bb,roads.length-1)};
  W.vias.forEach(v=>{if(v.c===0||v.p.length<4)return;const a=cv(v.p);if(v.c===3){const b=bbx(a);if(nucAt((b[0]+b[2])/2,(b[1]+b[3])/2)<=0)return}addRoad(v.c,a,v.n)});addRoad(2,rota,'rota',1);
  // bosques (mais o bosque de Hougoumont, que em 1815 cobria o sul da quinta e hoje já não existe), água e pomares
  const woods=[],wb=new Map(),ponds=[],pb=new Map(),rios=[],ib=new Map(),orch=[],ob=new Map(),prados=[],mb=new Map();
  const addW=a=>{const bb=bbx(a);woods.push({p:a,bb});add(wb,bb,woods.length-1)};W.mato.forEach(m=>{if(m.p.length<8)return;const q=cv(m.p),c=cen(q),hu=(c[0]-V.x)*Math.cos(HG_RY)-(c[1]-V.z)*Math.sin(HG_RY),hv=-(c[0]-V.x)*Math.sin(HG_RY)-(c[1]-V.z)*Math.cos(HG_RY);if(hv>40&&Math.hypot(hu,hv)<520)return;addW(q)});
  // v80: o bosque de Hougoumont de 1815, ao sul da fazenda, a trinta passos do muro do jardim e dos prédios (derrubado depois)
  {const HB=[[-175,-40],[-60,-30],[-12,-27],[40,-31],[110,-29],[175,-34],[245,-44],[255,-150],[230,-290],[60,-320],[-110,-300],[-200,-180]],q=new Float32Array(HB.length*2);
    HB.forEach(function(p,i){const u=hgU(p[0]);q[i*2]=V.x+u*Math.cos(HG_RY)-p[1]*Math.sin(HG_RY);q[i*2+1]=V.z-u*Math.sin(HG_RY)-p[1]*Math.cos(HG_RY)});addW(q)}
  {const q=[];for(let i=0;i<14;i++){const a=i/14*6.283,r=1+.16*Math.sin(i*2.4)+.1*Math.cos(i*4.1);q.push(V.x-25+Math.cos(a)*150*r,V.z+208+Math.sin(a)*145*r)}addW(new Float32Array(q))}
  (W.agua||[]).forEach(a=>{const p=cv(a.p);if(a.f){if(p.length>=8){const bb=bbx(p);ponds.push({p,bb});add(pb,bb,ponds.length-1)}}else if(p.length>=4){const bb=bbx(p);rios.push({p,bb,w:a.t==='river'?5:a.t==='stream'?2.2:1.3});add(ib,bb,rios.length-1)}});
  const quintas=[];(W.uso||[]).forEach(u=>{const p=cv(u.p);if(p.length<8)return;const bb=bbx(p);if(u.t==='o'){orch.push({p,bb});add(ob,bb,orch.length-1)}else if(u.t==='m'){prados.push({p,bb});add(mb,bb,prados.length-1)}else if(u.t==='f')quintas.push(cen(p))});
  // marcos: igrejas, capelas, solares e quintas (as de hoje que já existiam, pelo nome, e os terreiros de quinta do mapa)
  const pt=n=>n.replace(/^Église /,'Igreja de ').replace(/^Chapelle (du |de la |des )?/,'Capela de ').replace(/^Abbaye de /,'Abadia de ').replace(/^Château-ferme de /,'Quinta de ').replace(/^Château de /,'Castelo de ').replace(/^Ferme (de |du |des )?/,'Quinta de ').replace(/ de de /,' de ');
  const marcos=[],mk=new Map(),addM=(t,x,z,n)=>{n=pt(n);if(Math.hypot(x-V.x,z-V.z)<330)return;if(marcos.some(m=>Math.hypot(m.x-x,m.z-z)<(t==='quinta'?130:40)))return;marcos.push({t,x,z,n,id:marcos.length+1});add(mk,[x,z,x,z],marcos.length-1)};
  W.historico.forEach(h=>{const n=h.n,x=h.p[0],z=-h.p[1];if(/^Église (Saint|Sainte|Saints|Notre)/.test(n)&&!/Sainte-Anne/.test(n))addM('igreja',x,z,n);else if(/^Chapelle/.test(n))addM('capela',x,z,n);else if(/^(Abbaye|Château) de Bois-Seigneur-Isaac/.test(n)||/^Abbaye de Nizelles/.test(n))addM('solar',x,z,n)});
  W.historico.forEach(h=>{if(/^(Ferme|Château-ferme)/.test(h.n)&&!/Hou?goumont/.test(h.n))addM('quinta',h.p[0],-h.p[1],h.n)});quintas.forEach((q,i)=>addM('quinta',q[0],q[1],'Quinta'));
  // relevo (grade de ~60 m): altura em metros
  const RZ=W.relevo,bb=W.bbox,alt=(x,z)=>{const u=Math.max(0,Math.min(RZ.nc-1.001,(x-bb[0])/(bb[2]-bb[0])*(RZ.nc-1))),v=Math.max(0,Math.min(RZ.nr-1.001,(bb[3]+z)/(bb[3]-bb[1])*(RZ.nr-1))),i=u|0,j=v|0,fu=u-i,fv=v-j,Z=RZ.z2;return ((Z[j][i]*(1-fu)+Z[j][i+1]*fu)*(1-fv)+(Z[j+1][i]*(1-fu)+Z[j+1][i+1]*fu)*fv)/2};
  // v65: o relevo do jogo. A grade medida tem ruído (dá encostas de 30% onde não há); amaciada uma vez (3 x 3) e lida
  // por B-spline cúbica fica lisa e fiel: até ~9% de declive na rota e 15 m de desnível em 300 m, como no Brabante.
  // Altura em metros acima de REF (110 m), para os números do jogo ficarem pequenos
  const REF=110,RNC=RZ.nc,RNR=RZ.nr,RS=new Float32Array(RNC*RNR);
  for(let j=0;j<RNR;j++)for(let i=0;i<RNC;i++){let s=0,w=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const ii=Math.max(0,Math.min(RNC-1,i+a)),jj=Math.max(0,Math.min(RNR-1,j+b)),k=(a?1:2)*(b?1:2);s+=RZ.z2[jj][ii]*k;w+=k}RS[j*RNC+i]=s/w/2-REF}
  const bsW=(t,o)=>{const t2=t*t,t3=t2*t;o[0]=(1-3*t+3*t2-t3)/6;o[1]=(4-6*t2+3*t3)/6;o[2]=(1+3*t+3*t2-3*t3)/6;o[3]=t3/6},WU=[0,0,0,0],WV=[0,0,0,0],
    hgt=(x,z)=>{const u=(x-bb[0])/(bb[2]-bb[0])*(RNC-1),v=(bb[3]+z)/(bb[3]-bb[1])*(RNR-1),i=Math.floor(u),j=Math.floor(v);bsW(u-i,WU);bsW(v-j,WV);let h=0;
      for(let b=0;b<4;b++){const jj=Math.max(0,Math.min(RNR-1,j+b-1))*RNC;let r=0;for(let a=0;a<4;a++)r+=WU[a]*RS[jj+Math.max(0,Math.min(RNC-1,i+a-1))];h+=WV[b]*r}return h};
  // o acampamento do batalhão: a 70 m do começo da rota, do lado mais desimpedido do caminho
  const segD=(x,z,skipRota)=>{let m=1e9;for(const ri of near(rb,x-120,z-120,x+120,z+120)){const r=roads[ri];if(skipRota&&r.rota)continue;const p=r.p;for(let i=0;i+3<p.length;i+=2){const ex=p[i+2]-p[i],ez=p[i+3]-p[i+1],L2=ex*ex+ez*ez||1,t=Math.max(0,Math.min(1,((x-p[i])*ex+(z-p[i+1])*ez)/L2));m=Math.min(m,Math.hypot(x-p[i]-ex*t,z-p[i+1]-ez*t))}}return m};
  let camp=null;for(let s=60;s<700&&!camp;s+=12){const q=rotaEm(s);for(const sd of [-1,1]){const nx=-q[3]*sd,nz=q[2]*sd,cx=q[0]+nx*27,cz=q[1]+nz*27,sn=-nx,cn=-nz;
      let ok=!marcos.some(m=>Math.hypot(m.x-cx,m.z-cz)<80);for(let a=-32;a<=32&&ok;a+=8)for(let b=-22;b<=14&&ok;b+=6){const px=cx+cn*a+sn*b,pz=cz-sn*a+cn*b;if(segD(px,pz)<(b>10?8:6)||woods.some(w=>pip(w.p,px,pz)))ok=false}
      if(ok){camp={x:cx,z:cz,rx:q[0],rz:q[1],tx:q[2],tz:q[3],s,sx:cx+(q[0]-cx)*.4,sz:cz+(q[1]-cz)*.4};break}}}
  if(!camp){const q=rotaEm(70);camp={x:q[0]-q[3]*27,z:q[1]+q[2]*27,rx:q[0],rz:q[1],tx:q[2],tz:q[3],s:70};camp.sx=camp.x+(q[0]-camp.x)*.4;camp.sz=camp.z+(q[1]-camp.z)*.4}
  // os nomes para a placa do lugar
  const lug=[];PT.forEach(p=>lug.push([p.n,p.x,p.z]));marcos.forEach(m=>{if(m.t!=='quinta'||m.n!=='Quinta')lug.push([m.n,m.x,m.z])});W.lugares.forEach(l=>lug.push([l.n,l.p[0],-l.p[1]]));lug.push(['Acampamento do 3º Batalhão',camp.x,camp.z]);
  return {W,B,near,pip,PT,V,nuc,nucAt,rota,rcum,total:rcum[rcum.length-1],rotaEm,rotaPerto,roads,rb,woods,wb,ponds,pb,rios,ib,orch,ob,prados,mb,marcos,mk,alt,hgt,camp,lug}}
// ---------- o mapa da campanha: 300 m de campo do Brabante, do acampamento do batalhão (sul) ao portão de Hougoumont (norte).
// O chão é uma textura pintada (pintaChao); as peças vão em pedaços de 50 m (a placa só desenha os que estão à vista).
// Nada fica em cima da estrada: cada construção é posta ao lado dela, de frente para ela, e conferida (as falhas vêm em 'erros').
// A estrada conta o que aconteceu: o acampamento abandonado, a quinta, o campo da batalha com a bateria perdida, a vila com a
// barricada rompida e o cemitério, o bosque, a fazenda queimada e, no fim, o pomar e o muro de Hougoumont cercado de infectados.
function mapaCampanha(o){o=o||{};let R=rng(o.seed||41);const REAL=o.real||null,CX=REAL?REAL.cx:0,CZ=REAL?REAL.cz:0,HALF=o.half||150,EXT=HALF+50,TEXT=REAL?EXT:HALF+22,CH=50,NC=Math.ceil(2*EXT/CH),CG=25,NG=Math.ceil(2*EXT/CG),E=Math.PI/2,
    roadX=z=>14*Math.sin(z*.017+.4)+4*Math.sin(z*.041+1),rx=roadX,th=z=>Math.atan(roadX(z+.5)-roadX(z-.5)),
    obst=[],G=[],hordes=[],feasts=[],occ=[],fields=[],yards=[],paths=[],stains=[],erros=[],lugares=[],depois=[],casas=[],aguas=[],sinos=[],wagons=[];
  for(let i=0;i<NG*NG;i++){const q=Geo();q.cart=o.cart===0?0:1;G.push(q)}const gc=(x,z)=>G[Math.min(NG-1,Math.max(0,Math.floor((z+EXT)/CG)))*NG+Math.min(NG-1,Math.max(0,Math.floor((x+EXT)/CG)))];
  // v65: o relevo da janela, numa grade de 4 m presa às coordenadas do mundo (duas janelas vizinhas dão a mesma altura no
  // mesmo lugar). HG(x, z) lê a grade; a página recebe a grade e monta o chão e põe os bonecos com ela
  let HG=null,HGR=null;
  if(REAL&&REAL.wp.hgt){const s=4,E2=EXT+48,X0=Math.floor((CX-E2)/s)*s,Z0=Math.floor((CZ-E2)/s)*s,n=Math.ceil((CX+E2-X0)/s)+1,m=Math.ceil((CZ+E2-Z0)/s)+1,h=new Float32Array(n*m),x0=X0-CX,z0=Z0-CZ;
    for(let j=0;j<m;j++)for(let i=0;i<n;i++)h[j*n+i]=REAL.wp.hgt(X0+i*s,Z0+j*s);HGR={x0,z0,s,n,m,h};
    HG=(x,z)=>{let a=(x-x0)/s,b=(z-z0)/s;a=a<0?0:a>n-1.001?n-1.001:a;b=b<0?0:b>m-1.001?m-1.001:b;const i=a|0,j=b|0,fx=a-i,fz=b-j,k=j*n+i;return (h[k]*(1-fx)+h[k+1]*fx)*(1-fz)+(h[k+n]*(1-fx)+h[k+n+1]*fx)*fz}}
  // caixas giradas {x, z, hx, hz, c, s}: se duas se tocam (eixos separadores) e quanto falta de cada uma até a estrada
  const frame=(x,z,ry,hx,hz)=>({x,z,hx,hz,c:Math.cos(ry),s:Math.sin(ry)});
  const hit=(a,b,m)=>{const dx=b.x-a.x,dz=b.z-a.z,U=[[a.c,-a.s],[a.s,a.c],[b.c,-b.s],[b.s,b.c]];for(const u of U){const d=Math.abs(dx*u[0]+dz*u[1]),ra=a.hx*Math.abs(a.c*u[0]-a.s*u[1])+a.hz*Math.abs(a.s*u[0]+a.c*u[1]),rb=b.hx*Math.abs(b.c*u[0]-b.s*u[1])+b.hz*Math.abs(b.s*u[0]+b.c*u[1]);if(d>ra+rb+m)return false}return true};
  // as caixas já postas, numa grade de 12 m (para não comparar cada peça nova com todas as outras)
  const OG=12,OGN=Math.ceil(2*(EXT+48)/OG),ogr=[],ocel=v=>Math.max(0,Math.min(OGN-1,Math.floor((v+EXT+48)/OG)));{const push=occ.push.bind(occ);occ.push=function(){for(let a=0;a<arguments.length;a++){const f=arguments[a],r=Math.hypot(f.hx,f.hz);push(f);for(let j=ocel(f.z-r);j<=ocel(f.z+r);j++)for(let i=ocel(f.x-r);i<=ocel(f.x+r);i++){const k=j*OGN+i;(ogr[k]||(ogr[k]=[])).push(f)}}return occ.length}}
  const occHit=(f,m)=>{const r=Math.hypot(f.hx,f.hz)+Math.max(0,m||0)+.5;for(let j=ocel(f.z-r);j<=ocel(f.z+r);j++)for(let i=ocel(f.x-r);i<=ocel(f.x+r);i++){const L=ogr[j*OGN+i];if(L)for(let k=0;k<L.length;k++)if(hit(f,L[k],m||0))return L[k]}return null};
  let roadGap=f=>{let m=1e9;const n=Math.max(2,Math.ceil(Math.max(f.hx,f.hz)));for(let i=-n;i<=n;i++)for(const q of [[i/n,-1],[i/n,1],[-1,i/n],[1,i/n],[i/n,0],[0,i/n]]){const lx=q[0]*f.hx,lz=q[1]*f.hz,wx=f.x+f.c*lx+f.s*lz,wz=f.z-f.s*lx+f.c*lz;m=Math.min(m,Math.abs(wx-rx(wz))*Math.cos(th(wz)))}return m};
  const inField=(x,z,m)=>fields.some(f=>{const dx=x-f.x,dz=z-f.z;return Math.abs(dx*f.c-dz*f.s)<f.hx+(m||0)&&Math.abs(dx*f.s+dz*f.c)<f.hz+(m||0)});
  const free=(f,m,road)=>roadGap(f)>=(road||4.8)&&!occHit(f,m||0);
  // põe uma peça: ob = {hx, hz} ou {r} (o que ocupa), passa (não barra ninguém), naEstrada (pode ficar nela), nome
  // v65: com relevo, a peça pequena (até 9 m do centro à borda) sobe inteira para a altura do chão no seu centro, para as
  // paredes ficarem a prumo e o telhado reto (o pé das paredes desce meio metro abaixo do chão, e cobre o declive); as
  // grandes e tudo o mais (árvores soltas, capim, plantações) seguem o chão vértice a vértice no fim (ver 'assenta')
  let putD=0;
  const put=(x,z,ry,fn,ob)=>{ob=ob||{};const g=gc(x,z);let m;const p0=g.P.length,w0=g.W.length,f0=g.F.length;putD++;try{g.at(x,0,z,ry,()=>{if(ob.gr&&ob.gp)ob.gr.at(x,0,z,ry,()=>{ob.gp.at(x,0,z,ry,()=>{m=fn(g,ob.gr)})});else if(ob.gr)ob.gr.at(x,0,z,ry,()=>{m=fn(g,ob.gr)});else m=fn(g)})}finally{putD--}let alt=0;for(let i=p0+1;i<g.P.length;i+=3)if(g.P[i]>alt)alt=g.P[i];let hx=ob.hx,hz=ob.hz;if(ob.r)hx=hz=ob.r;else if(hx===undefined&&m&&m.L){hx=m.L/2+.15;hz=m.D/2+.15}
    if(HG&&!putD){const h0=HG(x,z),r=hx===undefined?0:Math.max(hx,hz);let top=0;for(let i=p0+1;i<g.P.length;i+=3)if(g.P[i]>top)top=g.P[i];
      // inteira: as pequenas (até 2,5 m) e as construções altas (casas, celeiros, igrejas: as paredes têm pé); vértice a vértice: as
      // compridas e baixas (cercas, sebes, muros, plantações), que acompanham o chão
      const big=!(r<=2.5||(ob.casa||top>3.2)&&r<=9);if(ob.casa)ob.casa.h0=h0;if(o.dbgRig)o.dbgRig.push([ob.nome||'?',+r.toFixed(1),+top.toFixed(1),big?'chão':'inteira']);
      if(!big){const P=g.P,W=g.W;for(let i=p0+1;i<P.length;i+=3)P[i]+=h0;for(let i=w0+1;i<W.length;i+=3)W[i]+=h0;(g.rg||(g.rg=[])).push(p0,P.length,w0,W.length);const F=g.F;for(let i=f0+1;i<F.length;i+=3)F[i]+=h0;(g.rgF||(g.rgF=[])).push(f0,F.length)}
      if(ob.gr){const P=ob.gr.P;for(let i=0;i<P.length;i+=3)P[i+1]+=big?HG(P[i],P[i+2]):h0}if(ob.gp){const P=ob.gp.P;for(let i=0;i<P.length;i+=3)P[i+1]+=big?HG(P[i],P[i+2]):h0}}
    if(hx!==undefined){const f=frame(x,z,ry,hx,hz);f.nome=ob.nome||'?';if(!ob.naEstrada&&roadGap(f)<3.7)erros.push('na estrada: '+f.nome+' '+x.toFixed(0)+','+z.toFixed(0));
      const q=occHit(f,-.15);if(q&&!ob.junto)erros.push('sobreposto: '+f.nome+' '+x.toFixed(0)+','+z.toFixed(0)+' x '+q.nome);occ.push(f);
      if(!ob.passa){if(ob.r)obst.push({x,z,r:ob.r});else{const o2={x,z,hx,hz,ry,h:+(ob.H||alt).toFixed(2)};if(m&&m.set)o2.set=m.set;if(ob.sebe)o2.sebe=1;if(ob.gate)o2.gate=ob.gate;obst.push(o2)}}if(ob.casa)ob.casa.ob=obst.length-1}return m};
  // ao lado da estrada: o ponto a d metros do eixo (s = -1 oeste, +1 leste) na altura zc, e o giro de quem olha para a estrada
  const lado=(zc,s,d)=>{const t=th(zc),c=Math.cos(t),sn=Math.sin(t);return {x:rx(zc)+s*d*c,z:zc-s*d*sn,ry:Math.atan2(-s*c,s*sn)}};
  const loc=(P,lx,lz)=>{const c=Math.cos(P.ry),s=Math.sin(P.ry);return [P.x+c*lx+s*lz,P.z-s*lx+c*lz]};     // ponto no quadro de uma peça
  const casaEm=(x,z,ry,C,nome)=>{const gr=Geo(),gp=C.andar?Geo():null,H={x,z,ry,nome,ruina:!!C.ruina},m=put(x,z,ry,(g,r)=>casaV(g,Object.assign({semFolha:1,gp:gp},C),r),{nome,gr,gp,casa:H}),c=Math.cos(ry),s=Math.sin(ry),W=(lx,lz)=>[x+c*lx+s*lz,z-s*lx+c*lz],V=(lx,lz)=>[c*lx+s*lz,-s*lx+c*lz];
    H.janelas=(m.JL||[]).map(j=>{const q=W(j.x,j.z),n=V(j.nx,j.nz);return {x:q[0],z:q[1],nx:n[0],nz:n[1],alto:j.alto}});H.andar=C.andar?1:0;
    if(m.ESC){const a=W(m.ESC[0],m.ESC[1]),b=W(m.ESC[2],m.ESC[3]);H.esc=[a[0],a[1],b[0],b[1]]}if(gp){const q=gp.out();if(q.P.length)H.piso=q}
    H.L=m.L;H.D=m.D;H.E=m.E;H.h=m.h;H.roof=gr.out();H.portas=m.PL.map(p=>{const q=W(p.x,p.z),n=V(p.nx,p.nz),hg=W(p.hx,p.hz),t=V(p.tx,p.tz);return {x:q[0],z:q[1],nx:n[0],nz:n[1],w:p.w,h:p.h,hx:hg[0],hz:hg[1],tx:t[0],tz:t[1],cor:p.cor,sem:p.sem,lx:p.x,lz:p.z}});
    const r1=R(),r2=R();H.zumbis=C.ruina?0:r1<.38?0:1+Math.floor(R()*4);H.loot=r2<.5?['cartuchos',80+10*Math.floor(R()*9)]:r2<.85?['racoes',3+Math.floor(R()*5)]:null;casas.push(H);return m};
  const casa=(zc,s,d,tipo,op)=>{op=op||{};const P=lado(zc,s,d),C=Object.assign({},CASAS[tipo],op.o||{}),ry=P.ry+(op.giro||0);casaEm(P.x,P.z,ry,C,op.nome||tipo);
    yards.push({x:P.x,z:P.z,r:Math.max(C.L,C.D)*.72});const dr=loc({x:P.x,z:P.z,ry},0,C.D/2+.6),q=lado(zc,s,2.6);paths.push([dr[0],dr[1],q.x,q.z,1.3]);return {x:P.x,z:P.z,ry,L:C.L,D:C.D}};
  const celeiro=(zc,s,d,op)=>{op=op||{};const P=lado(zc,s,d),ry=P.ry+(op.giro||0);put(P.x,P.z,ry,g=>celeiroF(g,op.o||{},g),{nome:'celeiro',hx:6.1,hz:3.9});yards.push({x:P.x,z:P.z,r:8});return {x:P.x,z:P.z,ry}};
  // peça solta no quadro de outra (um terreiro, uma casa): lx para a direita de quem olha de frente, lz para a frente
  const junto=(P,lx,lz,gy,fn,ob)=>{const q=loc(P,lx,lz);return put(q[0],q[1],P.ry+(gy||0),fn,ob)};
  // plantação ao lado da estrada: afasta-se até não tocar nela nem nas construções; devolve a caixa (para as sebes e árvores)
  const campoAo=(zc,s,hx,hz,tipo,d0,op)=>{op=op||{};for(let d=d0||(7+hx);d<d0+60;d+=1.5){const P=lado(zc,s,d),f=frame(P.x,P.z,th(zc)+(op.giro||0),hx,hz);if(roadGap(f)<5.6||occHit(f,1.2)||fields.some(q=>hit(f,q,1.6)))continue;f.tipo=tipo;f.ry=th(zc)+(op.giro||0);fields.push(f);return f}erros.push('sem lugar: campo '+tipo+' '+zc);return null};
  // linha de árvores leves (ou de outra peça) de um ponto a outro, uma a cada 'passo' metros, onde houver lugar
  const linha=(x0,z0,x1,z1,passo,tipo,sd)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/passo));for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t+(R()-.5)*passo*.3,z=z0+(z1-z0)*t+(R()-.5)*passo*.3,f=frame(x,z,0,.35,.35);
      if(!free(f,.6,5.2)||inField(x,z,-1.2))continue;const tp=typeof tipo==='function'?tipo(i):tipo;f.nome='árvore';occ.push(f);obst.push({x,z,r:.32});gc(x,z).at(x,0,z,R()*6,()=>arvoreLeve(gc(x,z),(sd||1)*31+i,tp,{d:4.2}),.9+R()*.25)}};
  // os lados de uma plantação: 0 = o de longe da estrada, 1 e 2 = as pontas (ao longo da estrada), 3 = o da estrada
  const borda=(f,k)=>{const P={x:f.x,z:f.z,ry:f.ry},e=[[[-f.hx,-f.hz],[-f.hx,f.hz]],[[-f.hx,f.hz],[f.hx,f.hz]],[[f.hx,-f.hz],[-f.hx,-f.hz]],[[f.hx,f.hz],[f.hx,-f.hz]]][k],a=loc(P,e[0][0]*1.04,e[0][1]*1.04),b=loc(P,e[1][0]*1.04,e[1][1]*1.04);return [a[0],a[1],b[0],b[1]]};
  const sebeEm=(x0,z0,x1,z1,sd,vao)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/9)),ry=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<n;i++){if(vao!==undefined&&i===vao)continue;const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,len=L/n-1.6,f=frame(x,z,ry,len/2,.55);
      if(!free(f,.2,5))continue;put(x,z,ry,g=>sebe(g,len,(sd||1)*17+i),{hx:len/2,hz:.5,nome:'sebe'})}};

  // ===== v58: a janela do mundo real. Tudo o que aqui se põe depende só das coordenadas do mundo (nunca da ordem nem do
  // centro da janela), para que duas janelas vizinhas mostrem as mesmas casas, árvores e talhões onde se sobrepõem.
  let RL=null;
  if(REAL){const WP=REAL.wp,GEN=EXT-6,inW=(x,z,m)=>Math.abs(x)<GEN-(m||0)&&Math.abs(z)<GEN-(m||0),hw=(a,b,k)=>hash2(Math.round(a)*3+(k||0)*7919+11,Math.round(b)*5+(k||0)*104729+17),
      wid=(wx,wz)=>1+Math.floor(hw(wx,wz,3)*9000),X0=CX-EXT-40,Z0=CZ-EXT-40,X1=CX+EXT+40,Z1=CZ+EXT+40;
    // as vias da janela, em coordenadas da janela: [x0, z0, x1, z1, largura, tipo, via]
    const segs=[],rids=WP.near(WP.rb,X0,Z0,X1,Z1);rids.forEach(ri=>{const r=WP.roads[ri],p=r.p;for(let i=0;i+3<p.length;i+=2){const x0=p[i]-CX,z0=p[i+1]-CZ,x1=p[i+2]-CX,z1=p[i+3]-CZ;if(Math.max(x0,x1)<-EXT-40||Math.min(x0,x1)>EXT+40||Math.max(z0,z1)<-EXT-40||Math.min(z0,z1)>EXT+40)continue;segs.push([x0,z0,x1,z1,r.w,r.k,ri])}});
    // campo de distâncias às vias (grade de 2 m): a distância ao eixo menos o que a via tem de mais larga que a estrada-padrão
    const FC=2,F0=-(EXT+14),FN=Math.ceil(2*(EXT+14)/FC)+2,FD=new Float32Array(FN*FN).fill(40);
    segs.forEach(s=>{const m=30,i0=Math.max(0,Math.floor((Math.min(s[0],s[2])-m-F0)/FC)),i1=Math.min(FN-1,Math.ceil((Math.max(s[0],s[2])+m-F0)/FC)),j0=Math.max(0,Math.floor((Math.min(s[1],s[3])-m-F0)/FC)),j1=Math.min(FN-1,Math.ceil((Math.max(s[1],s[3])+m-F0)/FC)),ex=s[2]-s[0],ez=s[3]-s[1],L2=ex*ex+ez*ez||1,off=s[4]/2-2.1;
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=F0+i*FC,z=F0+j*FC,t=Math.max(0,Math.min(1,((x-s[0])*ex+(z-s[1])*ez)/L2)),d=Math.hypot(x-s[0]-ex*t,z-s[1]-ez*t)-off,k=j*FN+i;if(d<FD[k])FD[k]=d}});
    const rd=(x,z)=>{const a=(x-F0)/FC,b=(z-F0)/FC;if(a<0||b<0||a>=FN-1||b>=FN-1)return 40;const i=a|0,j=b|0,fx=a-i,fz=b-j,k=j*FN+i;return (FD[k]*(1-fx)+FD[k+1]*fx)*(1-fz)+(FD[k+FN]*(1-fx)+FD[k+FN+1]*fx)*fz};
    roadGap=f=>{let m=1e9;const n=Math.max(2,Math.ceil(Math.max(f.hx,f.hz)/1.5));for(let i=-n;i<=n;i++)for(const q of [[i/n,-1],[i/n,1],[-1,i/n],[1,i/n],[i/n,0],[0,i/n]]){const lx=q[0]*f.hx,lz=q[1]*f.hz;m=Math.min(m,rd(f.x+f.c*lx+f.s*lz,f.z-f.s*lx+f.c*lz))}return m};
    const nearSeg=(x,z,max,rota)=>{let b=null,bd=max||1e9;for(const s of segs){if(s[5]===2&&!rota)continue;if(rota&&!WP.roads[s[6]].rota)continue;const ex=s[2]-s[0],ez=s[3]-s[1],L=Math.hypot(ex,ez)||1,t=Math.max(0,Math.min(1,((x-s[0])*ex+(z-s[1])*ez)/(L*L))),px=s[0]+ex*t,pz=s[1]+ez*t,d=Math.hypot(x-px,z-pz);if(d<bd){bd=d;b={d,px,pz,tx:ex/L,tz:ez/L,w:s[4]}}}return b};
    // bosques, lagos, pomares e prados que tocam a janela
    const pol=(L,M)=>WP.near(M,X0,Z0,X1,Z1).map(i=>L[i]),woods=pol(WP.woods,WP.wb),ponds=pol(WP.ponds,WP.pb),orch=pol(WP.orch,WP.ob),prados=pol(WP.prados,WP.mb),
      dentro=(L,x,z)=>{const wx=x+CX,wz=z+CZ;for(const w of L){const b=w.bb;if(wx<b[0]||wx>b[2]||wz<b[1]||wz>b[3])continue;if(WP.pip(w.p,wx,wz))return true}return false},
      inWood=(x,z)=>dentro(woods,x,z),inPond=(x,z)=>dentro(ponds,x,z),molhado=(x,z)=>inPond(x,z)||inPond(x+3,z)||inPond(x-3,z)||inPond(x,z+3)||inPond(x,z-3);
    WP.near(WP.ib,X0,Z0,X1,Z1).forEach(i=>{const r=WP.rios[i],p=r.p;for(let k=0;k+3<p.length;k+=2)aguas.push([p[k]-CX,p[k+1]-CZ,p[k+2]-CX,p[k+3]-CZ,r.w])});
    const perdoRio=(x,z,m)=>aguas.some(s=>{const ex=s[2]-s[0],ez=s[3]-s[1],L2=ex*ex+ez*ez||1,t=Math.max(0,Math.min(1,((x-s[0])*ex+(z-s[1])*ez)/L2));return Math.hypot(x-s[0]-ex*t,z-s[1]-ez*t)<s[4]/2+m});
    // cobertura para a pintura (grade de 2 m): 1 bosque, 2 lago; e a luz do relevo (encostas viradas ao sol mais claras)
    const CN=Math.ceil(2*TEXT/2)+2,cov=new Uint8Array(CN*CN),luz=new Float32Array(CN*CN);
    if(woods.length||ponds.length)for(let j=0;j<CN;j++)for(let i=0;i<CN;i++){const x=-TEXT+i*2,z=-TEXT+j*2;cov[j*CN+i]=inPond(x,z)?2:inWood(x,z)?1:0}
    {const LN=Math.ceil(2*TEXT/16)+2,lz=new Float32Array(LN*LN);for(let j=0;j<LN;j++)for(let i=0;i<LN;i++){const x=CX-TEXT+i*16,z=CZ-TEXT+j*16,gx=(WP.alt(x+30,z)-WP.alt(x-30,z))/60,gz=(WP.alt(x,z+30)-WP.alt(x,z-30))/60;lz[j*LN+i]=Math.max(.9,Math.min(1.1,1+1.0*(gx*.52+gz*-.22)))}
      for(let j=0;j<CN;j++)for(let i=0;i<CN;i++){const a=i/8,b=j/8,i0=Math.min(LN-2,a|0),j0=Math.min(LN-2,b|0),fx=a-i0,fz=b-j0,k=j0*LN+i0;luz[j*CN+i]=(lz[k]*(1-fx)+lz[k+1]*fx)*(1-fz)+(lz[k+LN]*(1-fx)+lz[k+LN+1]*fx)*fz}}
    RL={segs,cov,luz,CN,rd,inWood,inPond};
    // lugar livre perto de um ponto: o próprio, ou o mais próximo de uns anéis em volta
    const acha=(x,z,ry,hx,hz,m,road)=>{for(let r=0;r<=30;r+=6)for(let k=0;k<(r?8:1);k++){const a=k*.785+r*.31,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,f=frame(px,pz,ry,hx,hz);if(free(f,m,road)&&!inWood(px,pz)&&!molhado(px,pz))return [px,pz]}return null};
    const olha=(x,z,max)=>{const s=nearSeg(x,z,max||90);return s?{ry:Math.atan2(s.px-x,s.pz-z),s}:{ry:hw(x+CX,z+CZ,5)*6.28,s:null}};
    // casa onde se entra: tipo, variação e recheio saem do número do lugar (wid)
    const casaR=(x,z,ry,tipo,nome,sp,op)=>{const wx=x+CX,wz=z+CZ,id=wid(wx,wz),C=Object.assign({},CASAS[tipo],{seed:1+id%89},op||{});R=rng(id);const m=casaEm(x,z,ry,C,nome||tipo),H=casas[casas.length-1];H.wid=id;H.key=Math.round(wx*2)+'_'+Math.round(wz*2);
      if(Math.hypot(wx-WP.camp.x,wz-WP.camp.z)<170)H.zumbis=0;yards.push({x,z,r:Math.max(C.L,C.D)*.72});if(sp){const dr=loc({x,z,ry},0,C.D/2+.6);paths.push([dr[0],dr[1],sp.px,sp.pz,1.3])}return H};
    // --- o acampamento da companhia (v60): duas fileiras de tendas redondas viradas para a rua do acampamento, onde ardem as
    // fogueiras de cozinha com os caldeirões; as armas ensarilhadas diante das tendas; atrás, a tenda dos oficiais com o toldo,
    // a do cirurgião e a dos sargentos; de lado, o parque das carroças (as três de suprimentos saem daqui com a companhia),
    // o carro de munição e o depósito; a latrina no canto, o varal, a lenha, a sentinela à entrada
    {const c=WP.camp,x=c.x-CX,z=c.z-CZ;if(inW(x,z,30)){const A={x,z,ry:Math.atan2(c.rx-c.x,c.rz-c.z)},Lc=(lx,lz)=>loc(A,lx,lz),Y=(lx,lz,r)=>{const q=Lc(lx,lz);yards.push({x:q[0],z:q[1],r})};
        Y(-4,-3,15);Y(10,-4,12);Y(-19,-6,10);Y(24,1,11);Y(-2,-18,10);Y(22,-9,8);
        const T=(lx,lz,gy,fn,ob)=>{const q=Lc(lx,lz),f=frame(q[0],q[1],A.ry+gy,ob.r||ob.hx,ob.r||ob.hz);if(free(f,.25,4.2)){put(q[0],q[1],A.ry+gy,fn,ob);return q}return null};
        let k=0;for(const lz of [2.5,-9.5])for(const lx of [-18,-9,0,9]){const sd=c.s*7+k++,fr=lz>0;T(lx,lz,0,g=>tendaRedonda(g,sd,{porta:fr?Math.PI:0}),{r:2.1,nome:'tenda'})}
        for(let i=0;i<7;i++)T(-20+i*5,7.2,(i%3-1)*.25,g=>{ensarilhadas(g,[0,0,0]);ensarilhadas(g,[1.25,0,.35])},{r:1.0,nome:'ensarilhadas'});
        for(const lx of [-13.5,-4.5,4.5]){const q=T(lx,-3.5,lx*.1,g=>fogueiraCozinha(g,Math.round(lx*3+20)),{r:.8,nome:'fogueira'});if(q)stains.push({x:q[0],z:q[1],r:2.6,c:PAL.dirt[2],a:.55})}
        T(-6,-19.5,0,g=>tendaOficiais(g,c.s),{hx:2.5,hz:1.9,nome:'tenda dos oficiais'});T(5,-19,0,g=>barraca(g,31),{hx:1.4,hz:1.1,nome:'barraca do cirurgião'});T(10.5,-19,0,g=>barraca(g,32),{hx:1.4,hz:1.1,nome:'barraca dos sargentos'});
        // o parque das carroças: as três de suprimentos (com os cavalos, saem daqui) e o lugar delas fica reservado
        for(let i=0;i<3;i++){const q=Lc(19+i*4.6,4),f=frame(q[0],q[1],A.ry,1.3,4.6);f.nome='carroça';occ.push(f);wagons.push([q[0],q[1],A.ry])}
        T(24,-9,E,g=>carroMunicao(g,{}),{r:1.6,nome:'carro de munição'});T(30.5,-5.5,.3,g=>{caixotes(g,c.s+1);g.at(1.4,0,.9,.4,()=>barril(g,[0,0,0],.75,{r:.3}));g.at(-.9,0,1.3,0,()=>barril(g,[0,0,0],.75,{r:.3}))},{r:1.4,nome:'depósito'});
        T(29.5,-11.5,0,g=>pilhaMunicao(g),{r:1.2,nome:'munição'});T(-23.5,-2,E,g=>lenha(g,c.s+3),{hx:1.1,hz:.5,nome:'lenha'});T(-29,-18,0,g=>latrina(g),{hx:.62,hz:.62,nome:'latrina'});
        T(-13.5,-15,0,g=>varal(g,4.2,c.s),{hx:2.1,hz:.2,passa:1,nome:'varal'});{const q=T(-4,12.5,0,g=>fogueira(g,9),{r:.55,nome:'fogueira da sentinela'});if(q)stains.push({x:q[0],z:q[1],r:1.8,c:PAL.dirt[2],a:.5})}T(4.5,13,0,g=>poste(g),{r:.2,nome:'poste'});
        const e=Lc(0,14);paths.push([e[0],e[1],c.rx-CX,c.rz-CZ,2.6]);const e2=Lc(24,10);paths.push([e2[0],e2[1],c.rx-CX+(e2[0]-e[0])*.4,c.rz-CZ+(e2[1]-e[1])*.4,3.2])}}
    const longeCamp=(x,z,m)=>Math.hypot(x+CX-WP.camp.x,z+CZ-WP.camp.z)>m*1.15;
    // v80: dentro de Hougoumont (a fazenda, o jardim, o pomar grande e o caminho fundo) só entra o que foi reconstruído: nada das
    // divisas dos talhões, das árvores de beira de caminho, dos pomares e marcos de hoje
    const hgDentro=(x,z,m)=>{if(!WP.V)return false;m=m||0;const dx=x+CX-WP.V.x,dz=z+CZ-WP.V.z,c=Math.cos(HG_RY),s=Math.sin(HG_RY),u=dx*c-dz*s,v=-dx*s-dz*c;return u>-30-m&&u<hgU(220)+4+m&&v>-6-m&&v<114+m},
      hgJ=(x,z)=>{if(!WP.V)return false;const dx=x+CX-WP.V.x,dz=z+CZ-WP.V.z,c=Math.cos(HG_RY),s=Math.sin(HG_RY),u=dx*c-dz*s,v=-dx*s-dz*c;return (u>14&&u<hgU(110)+14&&v>-15&&v<82)||(u>hgU(112)-14&&u<hgU(220)+14&&v>-24&&v<124)};
    // --- v80: HOUGOUMONT COMO ERA EM 1815, no eixo da fazenda (girado 28° do norte; u para o "leste" da fazenda, v para o
    // "norte"), com a planta dos prédios de hoje (OSM) e as descrições de 1815: dois pátios em oito. O de cima (sul), da casa: a
    // casa do jardineiro com o portão sul em arco embaixo, o castelo com a torre da escada e a capela pegada a ele, a estrebaria a
    // leste; o de baixo (norte), a quinta: o celeiro grande a oeste com a cocheira, os estábulos das vacas a leste, a casa do
    // fazendeiro no canto, as cavalariças ao norte e o portão norte no canto noroeste; o poço com o pombal no meio. A leste, o
    // jardim formal murado (tijolo ao sul, com as seteiras, pedra a leste, sebe ao norte) com o terraço de balaustrada; depois o
    // pomar grande, cercado de sebe; ao norte o caminho fundo; a oeste a vereda e as hortas, as medas a sudoeste do portão sul;
    // ao sul, o bosque, a trinta passos do muro (o bosque é um polígono do mapa: as árvores e o chão de mata vêm com ele)
    {const V=WP.V,x=V.x-CX,z=V.z-CZ;if(inW(x,z,-150)){const A={x,z,ry:HG_RY},L0=(u,v)=>loc(A,u,-v),L=(u,v)=>loc(A,hgU(u),-v),
        P0=(u,v,rot,fn,ob)=>{const q=L0(u,v);if(Math.abs(q[0])>GEN-3||Math.abs(q[1])>GEN-3)return null;put(q[0],q[1],A.ry+rot,fn,Object.assign({naEstrada:1,junto:1},ob||{}));return q},P=(u,v,rot,fn,ob)=>P0(hgU(u),v,rot,fn,ob),
        Hb=(u,v,rot,fn,C,nome,id)=>{const q=L(u,v);if(!inW(q[0],q[1],Math.max(C.L,C.D)/2+2))return;R=rng(id);const ry=A.ry+rot,gr=Geo(),H={x:q[0],z:q[1],ry,nome,ruina:false},
            m=put(q[0],q[1],ry,(g,r)=>fn(g,r),{nome,gr,casa:H,hx:C.hx,hz:C.hz}),c=Math.cos(ry),s=Math.sin(ry),W=(lx,lz)=>[q[0]+c*lx+s*lz,q[1]-s*lx+c*lz],V=(lx,lz)=>[c*lx+s*lz,-s*lx+c*lz];
          H.janelas=(m.JL||[]).map(j=>{const a=W(j.x,j.z),n=V(j.nx,j.nz);return {x:a[0],z:a[1],nx:n[0],nz:n[1],alto:0,set:1}});H.andar=0;H.L=m.L;H.D=m.D;H.E=m.E||.3;H.h=m.h;H.corr=m.corr?1:0;H.roof=gr.out();
          H.portas=m.PL.map(p=>{const a=W(p.x,p.z),n=V(p.nx,p.nz),hg=W(p.hx,p.hz),t=V(p.tx,p.tz);return {x:a[0],z:a[1],nx:n[0],nz:n[1],w:p.w,h:p.h,hx:hg[0],hz:hg[1],tx:t[0],tz:t[1],cor:p.cor,sem:p.sem,lx:p.x,lz:p.z}});
          const r2=R();H.zumbis=0;H.loot=C.loot===null?null:r2<.55?['racoes',3+Math.floor(R()*5)]:['cartuchos',40+10*Math.floor(R()*5)];H.wid=id;H.key='hg'+id;casas.push(H)},
        Hs=(u,v,rot,C,nome,id)=>{const q=L(u,v);if(!inW(q[0],q[1],Math.max(C.L,C.D)/2+2))return;R=rng(id);casaEm(q[0],q[1],A.ry+rot,C,nome);const H=casas[casas.length-1];H.wid=id;H.key='hg'+id;H.zumbis=0},
        // muro reto de (u0,v0) a (u1,v1): pedra alta (com seteiras se pedir) ou tijolo
        M=(u0,v0,u1,v1,o)=>{u0=hgU(u0);u1=hgU(u1);const len=Math.hypot(u1-u0,v1-v0);if(len<.3)return;const n=Math.max(1,Math.ceil(len/14)),du=(u1-u0)/n,dv=(v1-v0)/n,rot=Math.atan2(dv,du);for(let k=0;k<n;k++){const l=len/n,cu=u0+du*(k+.5),cv=v0+dv*(k+.5),sd=Math.round(cu*7+cv*3)+k;
          P0(cu,cv,rot,g=>o&&o.tijolo?muroTijolo(g,l,sd,o.H||1.9,o.seteira):muro(g,l,{seteira:o&&o.seteira?1:0,seed:sd,H:o&&o.H||2.6,cal:o&&o.nome?0:1}),{hx:l/2+.35,hz:.3,nome:o&&o.nome||'muro de Hougoumont'})}},
        S=(u0,v0,u1,v1,sd)=>{u0=hgU(u0);u1=hgU(u1);const len=Math.hypot(u1-u0,v1-v0),n=Math.max(1,Math.ceil(len/12)),du=(u1-u0)/n,dv=(v1-v0)/n,rot=Math.atan2(dv,du);for(let k=0;k<n;k++)P0(u0+du*(k+.5),v0+dv*(k+.5),rot,g=>sebe(g,len/n,sd+k),{hx:len/n/2+.4,hz:.45,nome:'sebe',sebe:1})};
      lugares.push(['Hougoumont',x,z]);for(const y of [[5,49,24],[4,15,17]]){const q=L(y[0],y[1]);yards.push({x:q[0],z:q[1],r:y[2]})}
      // v89: A FAZENDA COMO NA GRAVURA de antes de 1815 ("Château de Goumont") e na planta numerada: tudo caiado; telha nos prédios
      // da quinta, ardósia no castelo, na capela, na torre e na casa do jardineiro. Fila do sul: (13) o telheiro, o portão sul, (14)
      // a casa do jardineiro e (15) a estrebaria com o escritório. A oeste, (12) as estrebarias, a porta de oeste (trancada) e (3) o
      // celeiro grande, com (2) o alpendre das carroças junto do portão norte; entre os dois pátios, (8) a arcada. No meio, (9) o
      // castelo com (16) a torre da escada e (10) a capela; pegada a ele, a leste, (11) a casa do fazendeiro. Ao norte, (1) o
      // estábulo grande das vacas e, no canto, (5) o outro. Do pátio de cima sai-se para o terraço pela porta do jardim, em arco
      P(-7.9,3.2,Math.PI,g=>celeiroF(g,{L:17.4,D:6,H:3,mat:'telha',cor:CAL3},g),{hx:8.8,hz:3.1,nome:'telheiro'});
      P(5.1,3.15,0,g=>arcoHG(g,1,CAL3),{});P(5.1,.6,0,g=>{},{hx:2.08,hz:.5,H:3,gate:1500,nome:'portão sul'});for(const k of [-1,1])P(5.1+k*1.9,3.15,0,g=>{},{hx:.32,hz:3.1,H:3,nome:'pilar do portão sul'});M(.9,3.15,2.9,3.15,{H:3});
      Hs(13,3.15,Math.PI,Object.assign({},CASAS.sobradoT,{L:11.6,D:6.2,H:5.4,k:1.25,cor:CAL3,mat:'ardosia',portas:[[0,.3]],janelas:[[0,.7],[1,.2],[1,.5],[1,.8],[0,.3,2.95],[0,.7,2.95],[1,.2,2.95],[1,.5,2.95],[1,.8,2.95]]}),'casa do jardineiro',4801);
      
      
      M(-17,28.3,-17,37.1,{H:2.8});P(-17,32.6,Math.PI/2,g=>portaTrancada(g),{});
      // a arcada entre os dois pátios (aberta) e os muros que a ligam às estrebarias e ao castelo
      P(-4.2,29.5,0,g=>arcoHG(g,1,CAL3),{});for(const k of [-1,1])P(-4.2+k*1.9,29.5,0,g=>{},{hx:.32,hz:3.1,nome:'arcada'});M(-10.4,29.5,-6.4,29.5,{H:3});M(-2,29.5,1.83,29.5,{H:3});
      Hs(9.5,25.5,0,{L:14.6,D:9.6,H:6.6,andar:1,k:1.3,mat:'ardosia',piso:'tabuas',portas:[[0,.5,1.3],[1,.4]],janelas:[[0,.15],[0,.32],[0,.8],[1,.12],[1,.65],[1,.85],[3,.5],[0,.15,3.2],[0,.5,3.2],[0,.8,3.2],[1,.12,3.2],[1,.5,3.2],[1,.85,3.2],[3,.5,3.2]],porta:HEX(0x4a3626),portadas:HEX(0x6a3a2c),seed:41},'castelo de Hougoumont',4711);
      P(18.4,25.5,0,g=>torreHG(g,12.6,CAL3,5.4),{hx:1.7,hz:1.7,nome:'torre do castelo'});
      
      Hs(24.2,28.4,-Math.PI/2,Object.assign({},CASAS.casa,{L:12,D:8,H:3.4,portas:[[0,.3]],janelas:[[0,.1],[0,.55],[1,.3],[1,.7],[2,.5]]}),'casa do fazendeiro',4712);
      // v105: os prédios de desenho próprio, agora casas (ocupáveis, com as seteiras como postos); a abside da capela, que fica fora
      // do retângulo da casa, vira um obstáculo à parte (do lado de fora do castelo)
      {const cel=(Lc,Dc,Hc,sp,tp)=>(g,r)=>celeiroF(g,{L:Lc,D:Dc,H:Hc,mat:'telha',cor:CAL3,casa:1,semPortinha:sp,tipo:tp},r);
        Hb(23.7,3.2,Math.PI,cel(9,6,3,0,'escritorio'),{L:9,D:6,hx:4.65,hz:3.15},'estrebaria e escritório',4821);
        Hb(-13.7,17.3,Math.PI/2,cel(22,6.6,3,0,'cavalos'),{L:22,D:6.6,hx:11.15,hz:3.45},'estrebarias',4822);
        Hb(14.2,16.9,0,(g,r)=>capelaF(g,{cor:CAL3,casa:1},r),{L:4.2,D:5.6,hx:2.25,hz:2.95,loot:null},'capela de Hougoumont',4823);P(14.2,20.2,0,g=>{},{hx:2.0,hz:.5,nome:'abside da capela'});
        Hb(-11.1,52.6,Math.PI/2,cel(31,11.6,5.2,0,'celeiro'),{L:31,D:11.6,hx:15.65,hz:5.95},'celeiro grande',4824);
        Hb(19.9,66.2,0,cel(16.8,6.8,4,1,'vacas'),{L:16.8,D:6.8,hx:8.55,hz:3.55},'estábulo grande das vacas',4825);
        Hb(25.8,55.6,-Math.PI/2,cel(13.2,6.4,3.4,0,'vacas'),{L:13.2,D:6.4,hx:6.75,hz:3.35},'estábulo das vacas',4826)}
      // o muro de leste do pátio de cima, com a porta do jardim em arco (aberta), por onde se sai para o terraço
      M(28.3,6.2,28.3,19,{H:2.8});M(28.3,21.5,28.3,22.4,{H:2.8});P(28.3,20.25,Math.PI/2,g=>arcoMuro(g,2.2),{passa:1,hx:.15,hz:.15,nome:'porta do jardim'});
      // o pátio de baixo (norte), a quinta
      
      P(-1.6,65.9,0,g=>alpendreHG(g,7.2,7),{});for(const q of [[-5,62.6],[1.8,62.6]])P(q[0],q[1],0,g=>{},{r:.2,nome:'esteio'});M(-5.3,69.6,2.4,69.6,{H:3});M(-5.3,68.1,-5.3,69.6,{H:3});
      P(4.6,69.6,0,g=>portao(g,{W:3.6,aberto:1.25}),{passa:1,hx:.2,hz:.2,nome:'portão norte'});M(6.8,69.6,11.5,69.6,{H:3});
      
      
      // o muro de leste do pátio de baixo, com a portinha para o jardim
      M(28.2,34.4,29,34.4,{H:2.8});M(29,34.4,29,43.4,{H:2.8});P(28.6,45,Math.PI/2,g=>portao(g,{W:2.8,aberto:1.3}),{passa:1,hx:.15,hz:.15,nome:'portão do jardim'});M(29,46.6,29,49,{H:2.8});
      P(12,46,0,g=>pombalHG(g),{r:1.5,nome:'poço e pombal'});P(17.5,41,.4,g=>carrocaF(g,{carga:'feno'}),{r:1.4,nome:'carroça'});P(6.5,58,0,g=>bebedouro(g),{hx:1,hz:.4,nome:'bebedouro'});
      // v86: os VESTÍGIOS DO ACAMPAMENTO. Os Guardas e os de Nassau passaram a noite de 17 para 18 ao relento (não havia tendas na
      // campanha): fogueiras de bivaque, camas de palha, armas ensarilhadas, mochilas e caixas de cartuchos; e, encostadas no
      // celeiro grande, as macas dos feridos com a mesa do cirurgião
      for(let k=0;k<8;k++)P(-3.15+(k%2)*2.3,39.5+(k>>1)*2.3,0,g=>maca(g,60+k),{});
      P(2.2,38.4,.2,g=>postoSocorro(g,6),{hx:1,hz:.45,nome:'mesa do cirurgião'});
      P(18.4,59.2,0,g=>fogueiraCozinha(g,31),{r:.55,nome:'fogueira do bivaque'});P(8,12.5,0,g=>fogueiraCozinha(g,33),{r:.55,nome:'fogueira do bivaque'});P0(hgU(60),40,0,g=>fogueiraCozinha(g,34),{r:.55,nome:'fogueira do bivaque'});P0(hgU(60),10,0,g=>fogueiraCozinha(g,35),{r:.55,nome:'fogueira do bivaque'});
      for(let k=0;k<3;k++)P(20.4,49.6+k*2.6,0,g=>ensarilhadas(g,[0,0,0]),{r:.3,nome:'armas ensarilhadas'});
      for(let k=0;k<4;k++)P(25.6,36.3+k*2.2,(k%2?.12:-.1),g=>palhaCama(g,40+k),{});
      P(13.2,60.4,.3,g=>mochilas(g,7),{});P(15.2,36.4,-.2,g=>mochilas(g,8),{});P(-2.6,66.7,.4,g=>caixotes(g,9),{r:.5,nome:'caixotes'});P(-.9,67,0,g=>barril(g,[0,0,0],.8),{r:.35,nome:'barril de pólvora'});
      for(const c of [[63,33.5,51],[140,33.5,52]]){P0(c[0],c[1],0,g=>fogueiraCozinha(g,c[2]),{r:.55,nome:'fogueira do bivaque'});for(let k=0;k<5;k++){const a=k*1.2566+.4;P0(c[0]+Math.cos(a)*3.4,c[1]+Math.sin(a)*3.4,-a,g=>palhaCama(g,c[2]*3+k),{})}
        P0(c[0]+5.4,c[1]-1.2,0,g=>ensarilhadas(g,[0,0,0]),{r:.3,nome:'armas ensarilhadas'});P0(c[0]+5.4,c[1]+1.4,0,g=>ensarilhadas(g,[0,0,0]),{r:.3,nome:'armas ensarilhadas'});P0(c[0]-5.2,c[1]+.4,1.4,g=>mochilas(g,c[2]+9),{})}
      for(const u of [38,52,66,80,94,105])P(u,3.6,0,g=>caixaCartuchos(g,[0,0,0],.3),{});
      // o jardim (o "pomar" de Victor Hugo): à direita de quem entra, o muro de tijolo do sul, o único com seteiras (38, abertas
      // pelos Coldstream em alturas desiguais), escondido por fora por uma sebe alta; no fundo, o muro de pedra a leste; à esquerda, a
      // sebe ao norte. Do castelo se entra no jardim baixo, das groselheiras, que termina no terraço de pedra com a balaustrada
      // (43 balaústres, pilastras com bolas de pedra); sobem-se uns degraus para os canteiros
      M(28.3,-1,29.7,-1,{tijolo:1,H:2,nome:'muro do jardim'});M(32.1,-1,110,-1,{tijolo:1,seteira:1,H:2,nome:'muro do jardim'});M(28.3,-1.2,28.3,.6,{tijolo:1,H:2,nome:'muro do jardim'});
      {const Lh=hgU(110)-34.7,nh=Math.ceil(Lh/11.7),l=Lh/nh;for(let k=0;k<nh;k++)P0(34.7+l*(k+.5),-3.5,0,g=>g.at(0,0,0,0,()=>sebe(g,l/1.8,150+k),1.8),{hx:l/2+.4,hz:.75,nome:'sebe alta',sebe:1})}
      M(110,-1,110,68,{H:2.1,nome:'muro do jardim'});S(29,68,58,68,70);S(62,68,110,68,80);
      // v89: o JARDIM PEQUENO (a horta murada ao sul da casa do jardineiro e da estrebaria, de canteiros direitos), o TERRAÇO ao longo
      // do muro dos prédios, com a balaustrada aberta diante da porta do jardim, e os teixos aparados
      M(7.6,-.02,7.6,-11.6,{tijolo:1,H:1.9,nome:'muro do jardim pequeno'});M(7.6,-11.6,34,-11.6,{tijolo:1,H:1.9,nome:'muro do jardim pequeno'});M(34,-11.6,34,-1,{tijolo:1,H:1.9,nome:'muro do jardim pequeno'});
      for(let k=0;k<6;k++){const q=L0(12.4+(k%3)*7.3,k<3?-3.6:-8.5),f=frame(q[0],q[1],A.ry,3.1,1.9);f.tipo='horta';f.ry=A.ry;fields.push(f)}
      {const a=L0(8.4,-6.05),b=L0(33.2,-6.05);paths.push([a[0],a[1],b[0],b[1],1.2]);const c=L0(30.9,-.6),d=L0(30.9,-10.8);paths.push([c[0],c[1],d[0],d[1],1.2]);const e=L0(16.05,-.5),f2=L0(16.05,-6);paths.push([e[0],e[1],f2[0],f2[1],1])}
      P(16.05,.05,0,g=>{portaTrancada(g);box(g,[0,.07,-.55],[.8,.07,.3],PEDRA[1]);box(g,[0,.07,.55],[.8,.07,.3],PEDRA[1])},{});   // a porta da casa para o jardim pequeno
      {const q=L0(34.3,16.6),f=frame(q[0],q[1],A.ry,5.6,17.3);f.tipo='terraco';f.ry=A.ry;fields.push(f)}
      P(40,9.1,Math.PI/2,g=>balaustradaHG(g,19.4),{hx:9.7,hz:.25,nome:'balaustrada'});P(40,27.7,Math.PI/2,g=>balaustradaHG(g,12.2),{hx:6.1,hz:.25,nome:'balaustrada'});P(35.5,33.9,0,g=>balaustradaHG(g,9),{hx:4.5,hz:.25,nome:'balaustrada'});
      for(const v of [2.5,9,15.5,25,31])P(38.4,v,v,g=>topiaria(g,1.9,Math.round(v)),{r:.35,nome:'teixo aparado'});
            for(let k=0;k<6;k++){const c=[[63,15],[104,15],[139,13]][k>>1],q=L0(c[0],k%2?50:17),f=frame(q[0],q[1],A.ry,c[1],12);f.tipo=k<4?'parterre':'horta';f.vr=k;f.ry=A.ry;fields.push(f);if(k<4){const cv=k%2?50:17;P0(c[0],cv,k,g=>topiaria(g,2.5,20+k),{r:.4,nome:'teixo aparado'});for(const sx of [-1,1])for(const sz of [-1,1])P0(c[0]+sx*(c[1]-1.5),cv+sz*10.5,sx+sz,g=>topiaria(g,1.7,30+k*4+sx+sz*2),{r:.3,nome:'teixo aparado'})}}
      {const pl=[[40.5,20.1],[44,20.1],[44,33.5],[hgU(110)-1.5,33.5]];for(let k=0;k+1<pl.length;k++){const a=L0(pl[k][0],pl[k][1]),b=L0(pl[k+1][0],pl[k+1][1]);paths.push([a[0],a[1],b[0],b[1],2.2])}{const a=L0(44,3),b=L0(44,65);paths.push([a[0],a[1],b[0],b[1],2.2])}for(const um of [hgU(60),122.5]){const c=L0(um,.5),d=L0(um,67);paths.push([c[0],c[1],d[0],d[1],2.4])}}
      for(let k=0;k<8;k++){const u=[46.7,hgU(110)-2.6][k%2],v=[6,30,37,62][k>>1];P0(u,v,k,g=>macieira(g,760+k),{r:.3,nome:'pereira'})}
      for(let um=50;um<hgU(110)-5;um+=15.2){if(Math.abs(um-hgU(60))<8)continue;P0(um,64.6,um,g=>macieira(g,790+Math.round(um)),{r:.3,nome:'macieira'})}
      for(let k=0;k<4;k++)P0(hgU(110)-4,12+k*14.5,k*2,g=>macieira(g,800+k),{r:.3,nome:'macieira'});
      // o pomar grande a leste, cercado de sebe; o caminho fundo ao norte
      S(112,77,112,110,95);S(118,-10,220,-10,100);S(220,-10,220,110,110);S(112,110,220,110,120);
      for(let i=0;hgU(118)+i*7.6<hgU(220)-3;i++)for(let j=0;j<15;j++){const u=hgU(118)+i*7.6+(j%2)*2,v=-4+j*7.8;P0(u,v,hash2(i,j)*6,g=>macieira(g,700+(i%14)*15+j),{r:.3,nome:'macieira'})}
      {const a0=L(2,80),a1=L(400,80);paths.push([a0[0],a0[1],a1[0],a1[1],3.4])}S(20,77,200,77,130);S(20,83.4,200,83.4,140);
      // a vereda de oeste com as hortas, as medas a sudoeste do portão sul; a avenida de olmos do portão norte
      {const f=frame(L(-34,13)[0],L(-34,13)[1],A.ry,12,20);f.tipo='horta';f.ry=A.ry;fields.push(f)}
      P(-6,-12,0,g=>meda(g,5),{r:2.2,nome:'meda'});P(-15,-18,.5,g=>meda(g,6),{r:2.2,nome:'meda'});P(-26,-4,0,g=>lenha(g,11),{hx:1.1,hz:.5,nome:'lenha'});
      for(let k=0;k<5;k++)for(const su of [-.6,9.8])P(su,76+k*9,0,g=>olmo(g,820+k*2+(su>0?1:0),{h:1.15}),{r:.45,nome:'olmo'});
      {const a0=L(4.6,70),a1=L(4.6,118);paths.push([a0[0],a0[1],a1[0],a1[1],3.2]);const b0=L(5.1,0),b1=L(5.4,-28);paths.push([b0[0],b0[1],b1[0],b1[1],3])}
      {const pl=[[4.6,69],[4.6,41],[-4.2,33.5],[-4.2,24.5],[5.1,7]];for(let k=0;k+1<pl.length;k++){const c0=L(pl[k][0],pl[k][1]),c1=L(pl[k+1][0],pl[k+1][1]);paths.push([c0[0],c0[1],c1[0],c1[1],2.6])}const g0=L(27,20.25),g1=L(41.5,20.1);paths.push([g0[0],g0[1],g1[0],g1[1],2.2])}}}
    // --- igrejas, capelas, solares e quintas
    WP.near(WP.mk,X0,Z0,X1,Z1).forEach(mi=>{const L=WP.marcos[mi],x=L.x-CX,z=L.z-CZ;if(!inW(x,z,24)||!longeCamp(x,z,48)||hgDentro(x,z,12))return;const sd=7000+L.id*13;
      if(L.t==='igreja'){const q=acha(x,z,-E,5.3,13.4,.6,5);if(!q)return;put(q[0],q[1],-E,g=>g.at(0,0,-.35,0,()=>igrejaF(g,L.id)),{hx:5.0,hz:13.0,nome:L.n});yards.push({x:q[0],z:q[1],r:15});lugares.push([L.n,q[0],q[1]]);sinos.push([q[0],q[1],L.id,-E,5.0,13.0]);
        // o cemitério murado ao lado: cruzes em fiadas
        const c=acha(q[0],q[1]+17,0,9.4,7.4,.6,5.6);if(c){const f=Object.assign(frame(c[0],c[1],0,8.6,6.6),{tipo:'trevo',ry:0});fields.push(f);R=rng(sd);for(let i=0;i<24;i++){const a=c[0]-7.2+(i%6)*2.9+(R()-.5)*.4,b=c[1]-4.6+Math.floor(i/6)*2.6+(R()-.5)*.4,ki=R();put(a,b,(R()-.5)*.25,g=>ki<.3?cruz(g,i+1):lapide(g,sd+i),{passa:1,hx:.32,hz:.32,nome:'lápide',junto:1,naEstrada:1})}
          for(const k of [0,1,2]){const b=borda(f,k),Lm=Math.hypot(b[2]-b[0],b[3]-b[1]);put((b[0]+b[2])/2,(b[1]+b[3])/2,Math.atan2(-(b[3]-b[1]),b[2]-b[0]),g=>muroPedra(g,Lm,7+k),{hx:Lm/2,hz:.3,nome:'muro do cemitério',junto:1,naEstrada:1})}}
        const s=nearSeg(q[0]-13,q[1],70);if(s)paths.push([q[0]-13,q[1],s.px,s.pz,2])}
      else if(L.t==='capela'){const o=olha(x,z,60),q=acha(x,z,o.ry-E,2.9,4.8,.5,4.6);if(!q)return;put(q[0],q[1],o.ry-E,g=>capelaF(g,{},g),{hx:2.5,hz:4.4,nome:L.n});sinos.push([q[0],q[1],'c'+L.n,o.ry-E,2.5,4.4]);yards.push({x:q[0],z:q[1],r:6});lugares.push([L.n,q[0],q[1]]);if(o.s)paths.push([q[0],q[1],o.s.px,o.s.pz,1.5])}
      else{const solar=L.t==='solar',o=olha(x,z,110),C=CASAS[solar?'estalagem':hw(L.x,L.z,2)<.5?'tijolo':'casa'],q=acha(x,z,o.ry,C.L/2+.8,C.D/2+.8,1,4.8);if(!q)return;const s=nearSeg(q[0],q[1],110),P=casaR(q[0],q[1],o.ry,solar?'estalagem':C===CASAS.tijolo?'tijolo':'casa',solar?L.n:'casa da quinta',s,solar?null:{L:C.L+1.2});
        if(L.n!=='Quinta')lugares.push([L.n,q[0],q[1]]);const A={x:q[0],z:q[1],ry:o.ry},T=(lx,lz,gy,fn,ob)=>{const p=loc(A,lx,lz),f=frame(p[0],p[1],A.ry+gy,ob.r||ob.hx,ob.r||ob.hz);if(inW(p[0],p[1],8)&&free(f,.5,4.6)&&!inWood(p[0],p[1])&&!molhado(p[0],p[1])){put(p[0],p[1],A.ry+gy,fn,ob);return p}return null};
        const sg=hw(L.x,L.z,4)<.5?-1:1,b=T(sg*15.5,-2,sg*E,g=>celeiroF(g,hw(L.x,L.z,6)<.4?{mat:'telha'}:{},g),{nome:'celeiro',hx:6.1,hz:3.9});if(b)yards.push({x:b[0],z:b[1],r:8});
        T(-sg*8.5,8.5,0,g=>poco(g),{r:1,nome:'poço'});T(-sg*9,-7,0,g=>meda(g,L.id+3),{r:1.8,nome:'meda'});T(sg*6,9.5,E,g=>bebedouro(g),{hx:.5,hz:1.1,nome:'bebedouro'});if(solar)T(-sg*17,-1,-sg*E,g=>celeiroF(g,{mat:'telha'},g),{nome:'cavalariça',hx:6.1,hz:3.9});
        if(hw(L.x,L.z,8)<.6)T(-sg*13,4,.7,g=>carrocaF(g,{carga:hw(L.x,L.z,9)<.5?'feno':'armas'}),{r:1.4,nome:'carroça'});yards.push({x:q[0],z:q[1],r:14})}});
    // --- as casas das povoações, ao longo das vias: a cada 15 m de cada lado, mais juntas perto do centro
    const TIPOS=['casa','sobrado','casebre','casebre','tijolo','sobradoT','casa','ruina','casebre','estalagem'];
    rids.forEach(ri=>{const r=WP.roads[ri];if(r.k===2)return;const p=r.p;let acc=0,nx=6+hash2(ri,3)*9,k=0;
      for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=p[i+1],L=Math.hypot(p[i+2]-ax,p[i+3]-az)||1,tx=(p[i+2]-ax)/L,tz=(p[i+3]-az)/L;
        for(;nx<=acc+L;nx+=15.5,k++){const t=nx-acc,wx=ax+tx*t,wz=az+tz*t;if(Math.abs(wx-CX)>GEN+16||Math.abs(wz-CZ)>GEN+16)continue;const v=WP.nucAt(wx,wz);if(v<=0)continue;
          for(const sd of [-1,1]){const h=hash2(ri*131+k,sd+5);if(h>v)continue;let tipo=TIPOS[Math.floor(hash2(ri*17+k,sd+31)*10)];if(tipo==='estalagem'&&v<.45)tipo='casa';if((tipo==='sobrado'||tipo==='sobradoT')&&v<.3)tipo=tipo==='sobrado'?'casa':'tijolo';const cel=hash2(ri*23+k,sd+77)<.09,C=CASAS[tipo],D=cel?7:C.D,Lh=cel?11.5:C.L,d=r.w/2+2.8+D/2+hash2(ri+k,sd+9)*2.8,
              x=wx-tz*sd*d-CX,z=wz+tx*sd*d-CZ,ry=Math.atan2(tz*sd,-tx*sd)+(hash2(ri+k*3,sd+2)-.5)*.16;if(!inW(x,z,12)||!longeCamp(x,z,44))continue;const f=frame(x,z,ry,Lh/2+.7,D/2+.7);if(!free(f,1.3,4.7)||inWood(x,z)||molhado(x,z))continue;
            if(cel){put(x,z,ry,g=>celeiroF(g,hash2(ri+k,sd+41)<.5?{mat:'telha'}:{},g),{nome:'celeiro',hx:6.1,hz:3.9});yards.push({x,z,r:8})}else casaR(x,z,ry,tipo,tipo==='estalagem'?'estalagem':null,{px:wx-CX,pz:wz-CZ})}}
        acc+=L}});
    // --- a manta de retalhos, alinhada ao mundo: talhões de 38 x 32 m; fora ficam os bosques, a água, os prados e as ruas
    {const TP=['trigo','centeio','feno','trevo','arado','trigo','trevo','centeio'],SX=38,SZ=32,a0=Math.floor((CX-EXT)/SX),a1=Math.ceil((CX+EXT)/SX),b0=Math.floor((CZ-EXT)/SZ),b1=Math.ceil((CZ+EXT)/SZ),V=WP.V;
      for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){const h=hash2(a*7+50,b*13+90),wx=a*SX+(hash2(a,b)-.5)*5,wz=b*SZ+(hash2(b,a+40)-.5)*5,x=wx-CX,z=wz-CZ;if(h<.24||!inW(x,z,-8))continue;if(WP.nucAt(wx,wz)>.42||Math.hypot(wx-V.x,wz-V.z)<56||!longeCamp(x,z,46)||hgJ(x,z))continue;
        const f=frame(x,z,(hash2(a+9,b)-.5)*.12,13.5+hash2(a,b+7)*3.5,11+hash2(a+3,b)*3.5);if(roadGap(f)<5.2||occHit(f,2.5)||fields.some(q=>hit(f,q,2)))continue;if([[0,0],[-10,-8],[10,-8],[-10,8],[10,8]].some(q=>inWood(x+q[0],z+q[1])||inPond(x+q[0],z+q[1])||perdoRio(x+q[0],z+q[1],1.5)))continue;
        if(dentro(prados,x,z)&&h<.8)continue;f.tipo=dentro(orch,x,z)?'pomar':TP[Math.floor(h*97)%8];f.ry=Math.atan2(f.s,f.c);f.wk=a*1000+b;fields.push(f)}
      for(let a=a0;a<=a1+1;a++)for(let b=b0;b<=b1;b++){const x=(a-.5)*SX-CX,z=b*SZ-CZ,h=hash2(a*3+11,b*5+2);if(!inW(x,z,20)||hgDentro(x,z,18))continue;if(h<.27)depois.push(()=>{R=rng(a*911+b*13+5);linha(x,z-SZ/2,x,z+SZ/2,4.5,j=>(j+a)%5===0?2:(j+b)%3?0:1,60+a*11+b)});
        else if(h<.42)depois.push(()=>sebeEm(x,z-SZ/2+2,x,z+SZ/2-2,70+a*5+b,1))}
      for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1+1;b++){const x=a*SX-CX,z=(b-.5)*SZ-CZ,h=hash2(a*5+31,b*3+8);if(!inW(x,z,24)||hgDentro(x,z,20))continue;if(h<.24)depois.push(()=>{R=rng(a*577+b*29+9);linha(x-SX/2,z,x+SX/2,z,4.5,j=>(j+b)%4===0?2:(j+a)%3?0:1,90+a*7+b*3)})}}
    // --- depois das divisas: as árvores dos bosques (grade de 6,4 m com folga), dos pomares e as da beira dos caminhos
    depois.push(()=>{const ST=6.4,i0=Math.floor((CX-GEN)/ST),i1=Math.ceil((CX+GEN)/ST),j0=Math.floor((CZ-GEN)/ST),j1=Math.ceil((CZ+GEN)/ST);
      if(woods.length)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const h=hash2(i*3+1,j*7+2);if(h<.1)continue;const x=i*ST+(hash2(i,j+50)-.5)*4.4-CX,z=j*ST+(hash2(j,i+90)-.5)*4.4-CZ;if(!inW(x,z,0)||!inWood(x,z)||rd(x,z)<3.1||hgDentro(x,z,1))continue;const f=frame(x,z,0,.4,.4);if(occHit(f,.5))continue;
          obst.push({x,z,r:.34});const g=gc(x,z),sd=900+((i*31+j*17)&1023),big=h>.93;g.at(x,0,z,h*40,()=>big?(h>.965?carvalho:olmo)(g,sd,{d:4.5}):arvoreLeve(g,sd,h<.7?2:h<.85?0:1,{d:3}),big?1:.9+h*.35)}
      if(orch.length){const SO=7;for(let j=Math.floor((CZ-GEN)/SO);j<=Math.ceil((CZ+GEN)/SO);j++)for(let i=Math.floor((CX-GEN)/SO);i<=Math.ceil((CX+GEN)/SO);i++){const x=i*SO-CX,z=j*SO-CZ;if(!inW(x,z,0)||!dentro(orch,x,z)||rd(x,z)<3.4||hgDentro(x,z,2))continue;const f=frame(x,z,0,.4,.4);if(occHit(f,.6))continue;occ.push(Object.assign(f,{nome:'macieira'}));obst.push({x,z,r:.3});const g=gc(x,z);g.at(x,0,z,hash2(i,j)*6,()=>macieira(g,600+((i*7+j*3)&255),{d:5}))}}
      // choupos e olmos à beira das estradas e caminhos: por troços de 96 m, uns arborizados e outros não
      rids.forEach(ri=>{const r=WP.roads[ri];if(r.k===2)return;const p=r.p;let acc=0,nx=4+hash2(ri,8)*8,k=0;for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=p[i+1],L=Math.hypot(p[i+2]-ax,p[i+3]-az)||1,tx=(p[i+2]-ax)/L,tz=(p[i+3]-az)/L;
          for(;nx<=acc+L;nx+=12,k++){if(hash2(ri*7+3,Math.floor(nx/96))>(r.k===1?.75:.4))continue;const t=nx-acc,sd=k%2?1:-1,d=r.w/2+2.3,x=ax+tx*t-tz*sd*d-CX,z=az+tz*t+tx*sd*d-CZ;if(!inW(x,z,2)||inWood(x,z)||hgDentro(x,z,3))continue;const f=frame(x,z,0,.5,.5);if(!free(f,2,3.9)||inField(x,z,-.5))continue;
            f.nome='choupo';occ.push(f);obst.push({x,z,r:.4});const g=gc(x,z),big=(k&3)===0;g.at(x,0,z,hash2(ri,k)*6,()=>big?choupo(g,ri*3+k+2,{d:6}):arvoreLeve(g,ri*5+k,1,{d:4.5}))}acc+=L}})});
  }else{
  // ===== 1. o acampamento do batalhão (z = 150 a 108): onde a companhia começa
  {lugares.push(['Acampamento do 3º Batalhão',rx(128),128]);const A=lado(134,-1,17);yards.push({x:A.x,z:A.z,r:13},{x:A.x-2,z:A.z+9,r:9});
    for(let i=0;i<8;i++)junto(A,-6+(i%4)*4,-3+Math.floor(i/4)*5.5,E,g=>barraca(g,i+1),{hx:1.3,hz:1,nome:'barraca'});
    junto(A,-2,-8.5,0,g=>fogueira(g,3),{r:.55,nome:'fogueira'});junto(A,5,-8,0,g=>fogueira(g,5),{r:.55,nome:'fogueira'});junto(A,9.5,-4,.3,g=>{ensarilhadas(g,[0,0,0]);ensarilhadas(g,[1.3,0,.4])},{r:1.1,nome:'ensarilhadas'});
    const B=lado(121,1,9);put(B.x,B.z,B.ry+E+.15,g=>carrocao(g,{}),{r:1.7,nome:'carroção'});const C=lado(113,1,8.5);put(C.x,C.z,C.ry+E-.2,g=>carroMunicao(g,{}),{r:1.6,nome:'carro de munição'});
    const D=lado(128,1,10);put(D.x,D.z,.4,g=>pilhaMunicao(g),{r:1.2,nome:'munição'});stains.push({x:D.x,z:D.z,r:4,c:PAL.dirt[2],a:.6});
    const P=lado(141,1,6.2);put(P.x,P.z,0,g=>poste(g),{r:.2,nome:'poste'});
    const pa=campoAo(128,1,13,16,'trevo',28);if(pa){const b=borda(pa,0);linha(b[0],b[1],b[2],b[3],6,0,3);const c=borda(pa,1);sebeEm(c[0],c[1],c[2],c[3],4)}
    feasts.push([rx(108)+3,108,2,5]);hordes.push([rx(100)-18,104,8,6]);}
  // ===== 2. a quinta (z = 100 a 56): casa, celeiro, terreiro murado, poço, horta, pomar; do outro lado, centeio e terra arada
  {lugares.push(['Quinta',rx(76)-20,76]);const Q=casa(78,-1,21,'casa',{nome:'casa da quinta'}),Bn=celeiro(62,-1,22);
    junto(Q,-9,9.5,0,g=>poco(g),{r:1,nome:'poço'});junto(Q,5,-4.4,0,g=>lenha(g,3),{hx:1.4,hz:.6,nome:'lenha'});junto(Q,-8.5,-6,0,g=>meda(g,3),{r:1.8,nome:'meda'});junto(Q,7,10,E,g=>bebedouro(g),{hx:.5,hz:1.1,nome:'bebedouro'});
    // o muro do terreiro, ao longo da estrada, com o portão em frente à casa
    for(const k of [-1,1]){const W=lado(78+k*8.6,-1,7.4);put(W.x,W.z,W.ry+E*0,g=>muro(g,9,{seteira:1,seed:k+4}),{hx:4.5,hz:.3,nome:'muro'})}
    {const W=lado(78,-1,7.4);put(W.x,W.z,W.ry,g=>portao(g,{}),{passa:1,hx:.2,hz:.2,nome:'portão'});const W2=lado(70,-1,7.4);put(W2.x+0,W2.z-3.2,W2.ry,g=>cercaTabuas(g,5,5),{hx:2.5,hz:.15,nome:'cerca'})}
    const h=campoAo(95,-1,7,6,'horta',14);const pm=campoAo(48,-1,9,8,'pomar',17);if(pm)for(let i=0;i<12;i++){const q=loc({x:pm.x,z:pm.z,ry:pm.ry},-6.5+(i%4)*4.3,-5+Math.floor(i/4)*5);put(q[0],q[1],R()*6,g=>macieira(g,600+i),{r:.3,nome:'macieira',junto:1})}
    const c1=campoAo(84,1,15,13,'centeio',25),c2=campoAo(56,1,15,12,'arado',25);
    if(c1){const b=borda(c1,0);linha(b[0],b[1],b[2],b[3],5.5,i=>i%3?0:2,5);const g=gc(c1.x,c1.z);centeio(g,null,[c1.x-12,c1.x+12,c1.z-10,c1.z+10],1.15,23,{avoid:(a,b2)=>!inField(a,b2,-1)})}
    if(c1&&c2){const a=borda(c1,2);sebeEm(a[0],a[1],a[2],a[3],6,1)}
    if(c2){const a=lado(56,1,26);put(a.x,a.z,1,g=>carrocaF(g,{carga:'feno'}),{r:1.4,nome:'carroça',junto:1})}
    hordes.push([Q.x-6,Q.z-2,14,7],[rx(62)+28,60,16,9]);feasts.push([Q.x+11,Q.z+2,1,3]);}
  // ===== 3. o campo da batalha (z = 44 a 14): a bateria perdida, as crateras, o centeio pisado, os mortos
  {lugares.push(['Campo da batalha',rx(30)+10,30]);campoAo(30,1,17,13,'pisado',26);campoAo(28,-1,13,11,'pisado',22);
    for(let i=0;i<3;i++){const P=lado(36-i*6.5,1,13+i*.8);put(P.x,P.z,-2.2+i*.12,g=>canhao(g,{}),{r:1.5,nome:'canhão',junto:1})}
    {const P=lado(38,1,22);put(P.x,P.z,-.9,g=>carroMunicao(g,{}),{r:1.6,nome:'carro de munição',junto:1});const Q2=lado(21,1,20);put(Q2.x,Q2.z,.7,g=>destrocos(g),{r:2,nome:'destroços',junto:1});
      const Q3=lado(24,-1,12);put(Q3.x,Q3.z,2.1,g=>destrocos(g),{r:2,nome:'destroços',junto:1});const Q4=lado(40,-1,10);put(Q4.x,Q4.z,2.6,g=>carrocaF(g,{carga:'armas'}),{r:1.4,nome:'carroça das armas',junto:1})}
    for(let i=0;i<16;i++){const s=R()<.6?1:-1,P=lado(16+R()*30,s,7+R()*30);stains.push({x:P.x,z:P.z,r:1.3+R()*1.6,c:HEX(0x2f271e),rim:HEX(0x6b5a40),a:.9})}
    for(let i=0;i<5;i++){const s=i%2?1:-1,P=lado(18+i*6,s,9+R()*20),f=frame(P.x,P.z,0,.4,.4);if(free(f,1))put(P.x,P.z,R()*6,g=>arvoreMorta(g,200+i),{r:.4,nome:'árvore morta'})}
    feasts.push([rx(34)+9,33,4,11],[rx(26)+20,24,3,9],[rx(30)-12,29,4,10],[rx(40)-4,41,2,5],[rx(18)+6,17,3,7],[rx(22)-22,22,2,6]);hordes.push([rx(30)+26,30,22,10],[rx(26)-24,27,14,8]);}
  // ===== 4. a vila (z = 10 a -42): a rua, a estalagem, a praça do poço, a capela com o cemitério, a barricada rompida
  {lugares.push(['Vila',rx(-14),-14]);const O=[{},{o:{seed:44,L:7.6}},{o:{seed:52,mat:'ardosia'}},{o:{seed:61,L:6.2,D:4.4}},{o:{seed:73,L:9.2}},{o:{seed:19}}];
    casa(6,-1,10.2,'tijolo');casa(-6,-1,10.6,'casa',O[1]);casa(-36,-1,9.8,'casebre');casa(-48,-1,10.4,'tijolo',O[2]);
    casa(4,1,11.5,'estalagem',{nome:'estalagem'});casa(-22,1,10.4,'casa',O[4]);casa(-34,1,10,'tijolo',O[5]);casa(-46,1,9.6,'casebre',O[3]);
    // segunda fila, atrás, com os quintais
    casa(-2,-1,26,'casebre',{o:{seed:81},giro:.2});casa(-30,1,26,'casa',{o:{seed:87,L:7.2},giro:-.15});celeiro(-44,1,29,{o:{mat:'telha'}});casa(12,1,29,'casebre',{o:{seed:91},giro:.1});
    // a praça: o poço, o bebedouro, a carroça largada
    {const P=lado(-9,1,12.5);yards.push({x:P.x,z:P.z,r:8.5});put(P.x,P.z,0,g=>poco(g),{r:1,nome:'poço da praça'});const Q=lado(-12.5,1,8.2);put(Q.x,Q.z,Q.ry+E,g=>bebedouro(g),{hx:1,hz:.4,nome:'bebedouro'});
      const T=lado(-5.5,1,17);put(T.x,T.z,.9,g=>carrocaF(g,{carga:'feno'}),{r:1.4,nome:'carroça'});const U=lado(-9,1,21);put(U.x,U.z,0,g=>olmo(g,811),{r:.45,nome:'olmo da praça'});paths.push([P.x,P.z,lado(-30,1,19).x,lado(-30,1,19).z,2])}
    // a capela e o cemitério murado
    {const P=lado(-21,-1,15);put(P.x,P.z,P.ry-E,g=>capelaF(g,{},g),{hx:2.5,hz:4.4,nome:'capela'});yards.push({x:P.x,z:P.z,r:7});const q=lado(-21,-1,2.6);paths.push([loc(P,0,0)[0],loc(P,0,0)[1],q.x,q.z,1.6]);
      const C=lado(-22,-1,27);fields.push(Object.assign(frame(C.x,C.z,th(-22),6,7),{tipo:'trevo',ry:th(-22)}));for(let i=0;i<14;i++){const q2=loc({x:C.x,z:C.z,ry:th(-22)},-4.2+(i%4)*2.8,-5+Math.floor(i/4)*3.1+(R()-.5)*.5);put(q2[0],q2[1],th(-22)-E+(R()-.5)*.3,g=>cruz(g,i+1),{passa:1,hx:.3,hz:.3,nome:'cruz',junto:1})}
      const f=fields[fields.length-1];for(const k of [0,1,2]){const b=borda(f,k),L=Math.hypot(b[2]-b[0],b[3]-b[1]);put((b[0]+b[2])/2,(b[1]+b[3])/2,Math.atan2(-(b[3]-b[1]),b[2]-b[0]),g=>muroPedra(g,L,7+k),{hx:L/2,hz:.3,nome:'muro do cemitério',junto:1})}}
    // a barricada dos moradores na entrada sul, rompida do lado leste; e os restos da do norte
    {const z=14,t=th(z);put(rx(z)-2.4,z,-t,g=>{barricadaP(g,11);g.at(-3,0,.1,.12,()=>barricadaP(g,12))},{hx:3.2,hz:.55,naEstrada:1,nome:'barricada da vila'});put(rx(z)+3.6,z-1.2,1.1,g=>destrocos(g),{r:1.8,naEstrada:1,nome:'destroços da barricada'});
      stains.push({x:rx(z)+1,z:z-2,r:3,c:HEX(0x3a2f26),a:.7});const z2=-54;put(rx(z2)+2.6,z2,-th(z2)+.1,g=>barricadaP(g,13),{hx:1.6,hz:.55,naEstrada:1,nome:'barricada norte'})}
    // quintais: cercas, hortas, medas
    {const a=lado(-6,-1,19);put(a.x,a.z,a.ry+E,g=>cercaVime(g,8,3),{hx:.15,hz:4,nome:'cerca de vime'});const b=lado(-40,1,18.5);put(b.x,b.z,b.ry+E,g=>cercaTabuas(g,7,5),{hx:.15,hz:3.5,nome:'cerca de tábuas'});
      campoAo(-36,-1,6,5,'horta',22);campoAo(-18,1,7,5,'horta',36);const m=lado(-50,-1,22);put(m.x,m.z,0,g=>meda(g,5),{r:1.8,nome:'meda'});const l=lado(-36,-1,16.5);put(l.x,l.z,.4,g=>lenha(g,4),{hx:1.4,hz:.6,nome:'lenha',junto:1})}
    hordes.push([rx(-10)+4,-10,40,11],[rx(-30),-30,36,10],[rx(-22)-24,-22,18,6],[rx(-44)+24,-44,16,7],[rx(2)-22,0,12,6]);feasts.push([rx(-9)+10,-7,3,8],[rx(-20)-9,-18,2,6],[rx(12)+2,11,3,7],[rx(-40)+4,-41,2,5]);}
  // ===== 5. o bosque (z = -60 a -92): a estrada passa entre as árvores; os infectados de dentro são dos rápidos
  {lugares.push(['Bosque',rx(-76),-76]);{const C=casa(-80,-1,13,'casebre',{o:{seed:97,mat:'palha'},nome:'cabana do lenhador'});junto(C,5.5,1,.2,g=>lenha(g,6),{hx:1.4,hz:.6,nome:'lenha',junto:1})}
    depois.push(()=>{for(let i=0,t=0;i<230&&t<2400;t++){const z=-60-R()*34,s=R()<.5?-1:1,d=7.5+Math.pow(R(),1.4)*62,P=lado(z,s,d),f=frame(P.x,P.z,0,.9,.9);if(Math.abs(P.x)>HALF+25||!free(f,.3,6.5)||inField(P.x,P.z,1))continue;f.nome='árvore';occ.push(f);obst.push({x:P.x,z:P.z,r:.34});
      const g=gc(P.x,P.z);g.at(P.x,0,P.z,R()*6,()=>arvoreLeve(g,900+i,R()<.75?2:0),.9+R()*.3);i++}
    for(let i=0;i<5;i++){const s=i%2?1:-1,P=lado(-64-i*6,s,7.2+R()*1.5),f=frame(P.x,P.z,0,.6,.6);if(free(f,.2,6))put(P.x,P.z,R()*6,g=>(i%2?carvalho:olmo)(g,830+i),{r:.45,nome:'árvore grande'})}
    for(let i=0;i<26;i++){const s=R()<.5?-1:1,P=lado(-60-R()*33,s,7+R()*45),f=frame(P.x,P.z,0,.8,.8);if(free(f,.2,6))put(P.x,P.z,R()*6,g=>arbusto(g,300+i),{passa:1,r:.6,nome:'arbusto'})}});
    stains.push({x:rx(-76),z:-76,r:40,c:HEX(0x3f4a2c),a:.35,g:1},{x:rx(-66)-30,z:-70,r:30,c:HEX(0x3f4a2c),a:.3,g:1},{x:rx(-84)+32,z:-78,r:30,c:HEX(0x3f4a2c),a:.3,g:1});
    hordes.push([rx(-70)-16,-70,18,9,1],[rx(-82)+18,-82,20,9,1],[rx(-74)+34,-72,12,8,1],[rx(-88)-30,-86,12,8,1]);}
  // ===== 6. a fazenda queimada (z = -98 a -120): cinza, a casa sem telhado, o canhão largado; a leste, feno e terra arada
  {lugares.push(['Fazenda queimada',rx(-108)-18,-108]);const F=casa(-108,-1,19,'ruina',{nome:'casa queimada'}),B2=celeiro(-121,-1,21,{o:{mat:'telha'}});stains.push({x:F.x,z:F.z,r:11,c:HEX(0x2b2826),a:.8},{x:F.x+6,z:F.z-9,r:5,c:HEX(0x34302c),a:.7});
    junto(F,-8,7,.5,g=>destrocos(g),{r:2,nome:'destroços',junto:1});junto(F,8.5,5.5,0,g=>cerca(g,8,7,.5),{hx:4,hz:.15,nome:'cerca partida',junto:1});
    {const P=lado(-102,1,8.6);put(P.x,P.z,1.2,g=>canhao(g,{}),{r:1.5,nome:'canhão'});const Q=lado(-113,1,9);put(Q.x,Q.z,.3,g=>carroMunicao(g,{}),{r:1.6,nome:'carro de munição'})}
    for(let i=0;i<4;i++){const P=lado(-100-i*5,-1,8+R()*3),f=frame(P.x,P.z,0,.4,.4);if(free(f,.6))put(P.x,P.z,R()*6,g=>arvoreMorta(g,210+i),{r:.4,nome:'árvore morta'})}
    const f1=campoAo(-106,1,15,9,'feno',27),f2=campoAo(-126,1,14,8,'arado',26);if(f1){for(let i=0;i<5;i++){const q=loc({x:f1.x,z:f1.z,ry:f1.ry},-10+i*5,(i%2?3:-3));put(q[0],q[1],0,g=>meda(g,10+i),{r:1.7,nome:'meda',junto:1})}const b=borda(f1,0);linha(b[0],b[1],b[2],b[3],6,1,9)}
    hordes.push([F.x+4,F.z+6,26,9],[rx(-116)+24,-114,14,8]);feasts.push([F.x+9,F.z+3,3,8],[rx(-104)+5,-103,2,5]);}
  // ===== 7. Hougoumont (z = -128 a -150): o pomar, o muro com seteiras, o portão sul; a horda que o cerca
  {const z=-145,x=rx(z);lugares.push(['Hougoumont',x,z]);put(x,z,0,g=>portao(g,{W:4.2,aberto:1.3}),{passa:1,hx:.2,hz:.2,naEstrada:1,nome:'portão de Hougoumont'});
    for(const s of [-1,1])for(let k=0;k<4;k++)put(x+s*(3.4+7.5+k*15),z,0,g=>muro(g,15,{seteira:1,seed:k+3}),{hx:7.5,hz:.3,nome:'muro de Hougoumont',junto:1,naEstrada:k===0});
    casaEm(x+17,z-10,0,CASAS.estalagem,'castelo');put(x-17,z-11,0,g=>celeiroF(g,{},g),{nome:'celeiro grande',hx:6.1,hz:3.9});put(x-33,z-8,E,g=>capelaF(g,{},g),{hx:2.5,hz:4.4,nome:'capela de Hougoumont'});casaEm(x+34,z-9,0,CASAS.casa,'casa do jardineiro');
    yards.push({x:x,z:z-9,r:16},{x:x,z:z+3,r:6});
    const pm=campoAo(-134,1,13,6,'pomar',20,{giro:-th(-134)});if(pm)for(let i=0;i<15;i++){const q=loc({x:pm.x,z:pm.z,ry:pm.ry},-10.5+(i%5)*5.2,-3.6+Math.floor(i/5)*3.6);put(q[0],q[1],R()*6,g=>macieira(g,640+i),{r:.3,nome:'macieira',junto:1})}
    const bq=campoAo(-134,-1,12,6,'trevo',19,{giro:-th(-134)});if(bq){const b=borda(bq,0);linha(b[0],b[1],b[2],b[3],5,2,13);const c=borda(bq,2);sebeEm(c[0],c[1],c[2],c[3],9)}
    hordes.push([x,z+12,70,13],[x-26,z+9,26,9],[x+28,z+10,26,9]);feasts.push([x+5,z+7,3,9],[x-8,z+10,2,6]);}
  }
  // a manta de retalhos do Brabante: o resto do mapa é dividido em talhões (trigo, centeio, feno, trevo, terra arada; um em
  // cada três fica em pasto), com linhas de árvores e sebes nas divisas
  if(!REAL){const TP=['trigo','centeio','feno','trevo','arado','trigo','trevo'],SX=38,SZ=32;for(let a=-4;a<=4;a++)for(let b=-5;b<=5;b++){const h=hash2(a*7+50,b*13+90),x=a*SX+(hash2(a,b)-.5)*5,z=b*SZ+(hash2(b,a+40)-.5)*5;if(h<.3)continue;
      const f=frame(x,z,(hash2(a+9,b)-.5)*.12,13.5+hash2(a,b+7)*3.5,11+hash2(a+3,b)*3.5);if(roadGap(f)<9||occHit(f,2.5)||fields.some(q=>hit(f,q,2)))continue;f.tipo=TP[Math.floor(h*97)%7];f.ry=Math.atan2(f.s,f.c);fields.push(f)}
    for(let a=-4;a<=5;a++)for(let b=-5;b<=5;b++){const x=(a-.5)*SX,z=b*SZ,h=hash2(a*3+11,b*5+2);if(h<.45)depois.push(()=>linha(x,z-SZ/2,x,z+SZ/2,4.5,j=>(j+a)%5===0?2:(j+b)%3?0:1,60+a*11+b));
      else if(h<.6)depois.push(()=>sebeEm(x,z-SZ/2+2,x,z+SZ/2-2,70+a*5+b,1))}
    for(let a=-4;a<=4;a++)for(let b=-5;b<=6;b++){const x=a*SX,z=(b-.5)*SZ,h=hash2(a*5+31,b*3+8);if(h<.4)depois.push(()=>linha(x-SX/2,z,x+SX/2,z,4.5,j=>(j+b)%4===0?2:(j+a)%3?0:1,90+a*7+b*3))}}
  depois.forEach(f=>f());
  // ===== v54: quintais, cercas e adereços. Cada casa habitável ganha (quase sempre) um quintal cercado nas traseiras — o tipo
  // de cerca muda de casa para casa — e o que a gente da terra largou ao fugir; à beira da estrada, marcos e oratórios;
  // nos campos, espantalhos e cercas; e sangue no chão onde houve banquete
  {const diante=[];casas.forEach(H=>(H.portas||[]).forEach(d=>{for(const k of [.7,1.6,2.6])diante.push({x:d.x+d.nx*k,z:d.z+d.nz*k,hx:.75,hz:.75,c:1,s:0})}));
    const tenta=(x,z,ry,fn,ob,m)=>{const f=frame(x,z,ry,ob.r||ob.hx,ob.r||ob.hz);if(!free(f,m===undefined?.2:m,4.6)||inField(x,z,-.3)||(!ob.passa&&diante.some(q=>hit(f,q,.1))))return false;put(x,z,ry,fn,ob);return true},
      CERCAS=[['varas',cercaVaras,.12],['tábuas',cercaTabuas,.1],['vime',cercaVime,.1],['pedra',muroPedra,.24],['tijolo',muroTijolo,.2],['caiado',muroCaiado,.2],['estacas',palicada,.14],['ruína',muroRuina,.3],['grade',gradeFerro,.14]],
      cercaEm=(x0,z0,x1,z1,k,sd,vao)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/4)),ry=Math.atan2(-(z1-z0),x1-x0),T=CERCAS[k%CERCAS.length];let ok=0;for(let i=0;i<n;i++){if(i===vao)continue;const t=(i+.5)/n,len=L/n-.06;if(tenta(x0+(x1-x0)*t,z0+(z1-z0)*t,ry,g=>T[1](g,len,sd*13+i),{hx:len/2,hz:T[2],nome:'cerca de '+T[0]},-.07))ok++}return ok};
    // v80: as casas de Hougoumont não ganham o quintal genérico
    casas.forEach((H,i)=>{if(H.ruina||/^hg/.test(H.key||''))return;if(REAL)i=H.wid;const P={x:H.x,z:H.z,ry:H.ry},L=H.L,D=H.D,w=L/2+1.3,dep=5.5+hash2(i,3)*2.2,h=k=>hash2(i*7+k,k*3+1),at=(lx,lz)=>loc(P,lx,lz),b=-(D/2);
      if(h(1)<.8){const k=Math.floor(h(2)*8),a=at(-w,b-dep),c=at(w,b-dep),e=at(-w,b-.6),f=at(w,b-.6),a2=at(-w,b-dep+.4),c2=at(w,b-dep+.4);cercaEm(a[0],a[1],c[0],c[1],k,i+1,h(3)<.5?1:-1);cercaEm(e[0],e[1],a2[0],a2[1],k,i+20,-1);cercaEm(c2[0],c2[1],f[0],f[1],k,i+40,h(4)<.4?0:-1)}
      const Q=[[.75,-w+1.4,b-1.0,0,g=>lenha(g,i+3),{hx:1.1,hz:.5,nome:'lenha'}],[.6,w-1.0,b-1.3,0,g=>tina(g),{r:.5,nome:'tina'}],[.55,L*.18,b-2.6,h(11)*6,g=>carrinhoMao(g),{r:.6,nome:'carrinho de mão'}],
        [.6,0,b-3.9,(h(12)-.5)*.5,g=>varal(g,3.4,i+5),{hx:1.75,hz:.2,passa:1,nome:'varal'}],[.45,w-1.2,b-dep+1.1,Math.PI,g=>colmeias(g,i),{hx:.9,hz:.35,nome:'colmeias'}],[.6,-w+1.0,b-dep+1.1,0,g=>latrina(g),{hx:.62,hz:.62,nome:'latrina'}],
        [.5,L/2-.7,D/2+.75,h(13)*3,g=>caixotes(g,i+9),{r:.55,nome:'caixotes'}],[.45,-L*.05,b-dep+1.4,h(14),g=>galinheiro(g),{hx:.8,hz:.6,nome:'galinheiro'}],[.4,-L/2-.9,.4,h(15)*6,g=>cesto(g,[0,0,0]),{r:.25,passa:1,nome:'cesto'}],
        [.4,L/2+1.0,-.5,h(16)*6,g=>barril(g,[0,0,0],.75,{r:.3}),{r:.34,nome:'barril'}]];
      Q.forEach((q,k)=>{if(h(20+k)>q[0])return;const p=at(q[1],q[2]);tenta(p[0],p[1],P.ry+q[3],q[4],q[5])});
      if(h(31)<.6){const p=at(-L*.22,b-.02);put(p[0],p[1],P.ry+Math.PI,g=>escada(g,Math.min(3.2,(H.h||2.6)+.5)),{r:.3,passa:1,junto:1,nome:'escada'})}
      if(h(32)<.55){const p=at(L*.3,b-.05);put(p[0],p[1],P.ry+Math.PI,g=>ferramentas(g),{r:.3,passa:1,junto:1,nome:'ferramentas'})}});
    if(!REAL)for(let z=140;z>-135;z-=55){const P=lado(z,z%2?1:-1,5.1);tenta(P.x,P.z,P.ry,g=>marco(g),{r:.25,nome:'marco'},.3)}
    if(!REAL)for(const q of [[93,-1],[-50,1],[-96,-1]]){const P=lado(q[0],q[1],6.4);tenta(P.x,P.z,P.ry,g=>oratorio(g),{hx:.55,hz:.5,nome:'oratório'},.4)}
    fields.forEach((f,i)=>{const hh=hash2(i*5+2,i+9);if((f.tipo==='trigo'||f.tipo==='centeio'||f.tipo==='arado')&&hh<.16)put(f.x+(hh-.3)*6,f.z+(hash2(i,4)-.5)*6,hash2(i,8)*6,g=>espantalho(g,i+2),{r:.25,passa:1,nome:'espantalho'});
      if(hash2(i+3,i*2)<.4){const e=borda(f,Math.floor(hash2(i,6)*4));cercaEm(e[0],e[1],e[2],e[3],0,100+i,Math.floor(hash2(i,9)*5))}});
    const SG=[HEX(0x4a0f0e),HEX(0x5a1412),HEX(0x3a0b0b)];feasts.forEach(f=>{if(REAL)R=rng(f[4]||1);for(let k=0;k<10;k++){const a=R()*6.28,d=R()*(f[3]||5)*.6;stains.push({x:f[0]+Math.cos(a)*d,z:f[1]+Math.sin(a)*d,r:.35+R()*.9,c:SG[k%3],a:.6+R()*.25})}
      const a=R()*6.28;for(let k=0;k<16;k++)stains.push({x:f[0]+Math.cos(a)*k*.45+(R()-.5)*.25,z:f[1]+Math.sin(a)*k*.45+(R()-.5)*.25,r:.2+R()*.16,c:SG[2],a:.6})});
    if(!REAL)for(let i=0;i<90;i++){const z=-128+R()*250,x=rx(z)+(R()-.5)*(R()<.5?9:44);stains.push({x,z,r:.3+R()*.8,c:SG[i%3],a:.5+R()*.3})}
    casas.forEach((H,i)=>{if(REAL){i=H.wid;R=rng(i+7)}if(hash2(i,77)<.6){const d=H.portas&&H.portas[0];if(d)for(let k=0;k<7;k++)stains.push({x:d.x+d.nx*(.4+k*.45)+(R()-.5)*.3,z:d.z+d.nz*(.4+k*.45)+(R()-.5)*.3,r:.22+R()*.3,c:SG[k%3],a:.6})}})}
  // ===== choupos à beira da estrada (onde não há casas), linhas de árvores a dividir os pastos, árvores soltas
  if(!REAL)for(let z=146;z>-126;z-=11)for(const s of [-1,1]){const P=lado(z+(s>0?5:0),s,6.3),f=frame(P.x,P.z,0,.5,.5);if(z<-56&&z>-96)continue;if(!free(f,2.2,5))continue;f.nome='choupo';occ.push(f);obst.push({x:P.x,z:P.z,r:.4});const g=gc(P.x,P.z),big=(Math.round(z/11)&3)===0;
      g.at(P.x,0,P.z,R()*6,()=>big?choupo(g,Math.abs(Math.round(z*3))+s+2):arvoreLeve(g,Math.round(z*7)+s,1))}
  if(!REAL)for(let i=0,t=0;i<16&&t<600;t++){const x=(R()-.5)*2*(HALF+15),z=(R()-.5)*2*(HALF+15),f=frame(x,z,0,1.6,1.6);if(!free(f,3,9)||inField(x,z,2))continue;put(x,z,R()*6,g=>(i%4===0?olmo:i%4===1?salgueiro:carvalho)(g,100+i),{r:.45,nome:'árvore'});i++}
  if(!REAL)for(let i=0,t=0;i<40&&t<900;t++){const x=(R()-.5)*2*(HALF+15),z=(R()-.5)*2*(HALF+15),f=frame(x,z,0,.8,.8);if(!free(f,1.5,6)||inField(x,z,1))continue;put(x,z,R()*6,g=>arbusto(g,330+i),{passa:1,r:.6,nome:'arbusto'});i++}
  // ===== v58: por pedaço de 50 m do mundo — árvores e arbustos soltos, os bandos, os banquetes e o sangue nas estradas
  if(REAL){const WP=REAL.wp,rd=RL.rd,SG=[HEX(0x4a0f0e),HEX(0x5a1412),HEX(0x3a0b0b)];
    for(let cz=0;cz<NC;cz++)for(let cx=0;cx<NC;cx++){const x0=-EXT+cx*CH,z0=-EXT+cz*CH,tx=Math.round((CX+x0)/CH),tz=Math.round((CZ+z0)/CH),ts=1+Math.floor(hash2(tx+300,tz+700)*1e6),wx=tx*CH+CH/2,wz=tz*CH+CH/2,v=WP.nucAt(wx,wz),dc=Math.hypot(wx-WP.camp.x,wz-WP.camp.z);R=rng(ts);
      const nt=v>.2?1:1+Math.floor(R()*2);for(let i=0,t=0;i<nt&&t<8;t++){const x=x0+R()*CH,z=z0+R()*CH,k=Math.floor(R()*4),ry=R()*6,f=frame(x,z,0,1.6,1.6);if(!free(f,3,7)||inField(x,z,2)||RL.inWood(x,z)||RL.inPond(x,z))continue;put(x,z,ry,g=>(k===0?olmo:k===1?salgueiro:carvalho)(g,100+ts%500+i,{d:6}),{r:.45,nome:'árvore'});i++}
      for(let i=0,t=0;i<3&&t<9;t++){const x=x0+R()*CH,z=z0+R()*CH,ry=R()*6,f=frame(x,z,0,.8,.8);if(!free(f,1.5,5)||inField(x,z,1)||RL.inPond(x,z))continue;put(x,z,ry,g=>arbusto(g,330+ts%400+i),{passa:1,r:.6,nome:'arbusto'});i++}
      const Rh=rng(ts+77),key=tx+'_'+tz,mata=RL.inWood(x0+25,z0+25);
      if(dc>170&&Rh()<.3+.5*v){let n=4+Math.floor(Rh()*(9+22*v)),fast=0,vir=0;const x=x0+5+Rh()*40,z=z0+5+Rh()*40,r=4+Rh()*7,pr=Math.min(1,(dc-170)/1800);fast=Rh()<(mata?.6:.2)?1:0;
        // v62: os VIRAIS — uns poucos em cada bando (mais nas matas e nas aldeias, e mais quanto mais longe do acampamento); às vezes uma matilha só deles
        vir=(mata?.22:.08+.16*v)*(.45+.55*pr);if(Rh()<.06+.1*pr){n=3+Math.floor(Rh()*4);vir=1;fast=1}if(!RL.inPond(x,z))hordes.push([x,z,n,r,fast,key,vir])}
      if(dc>150&&Rh()<.14+.22*v){for(let t=0;t<8;t++){const x=x0+Rh()*CH,z=z0+Rh()*CH;if(rd(x,z)<1.6){feasts.push([x,z,1+Math.floor(Rh()*3),3+Math.floor(Rh()*6),ts,key]);break}}}
      if(dc>120)for(let i=0;i<4;i++){const x=x0+Rh()*CH,z=z0+Rh()*CH,q=Rh();if(rd(x,z)<4&&q<.6)stains.push({x,z,r:.3+q*1.2,c:SG[i%3],a:.5+q*.4})}}
    WP.lug.forEach(l=>{const x=l[1]-CX,z=l[2]-CZ;if(Math.abs(x)<EXT&&Math.abs(z)<EXT&&!lugares.some(q=>q[0]===l[0]))lugares.push([l[0],x,z])})}
  // capim: tufos só onde é pasto
  const chao=REAL?(x,z)=>RL.rd(x,z)<2.4?'road':inField(x,z,.5)?'field':yards.some(y=>Math.hypot(x-y.x,z-y.z)<y.r*.8)?'yard':RL.inWood(x,z)?'wood':RL.inPond(x,z)?'water':'grass':(x,z)=>Math.abs(x-rx(z))<4.2?'road':inField(x,z,.5)?'field':yards.some(y=>Math.hypot(x-y.x,z-y.z)<y.r*.8)?'yard':'grass';
  // v83: nem capim nem flores dentro das casas (apareciam no chão de quem olha o interior)
  const naCasa=(x,z)=>{for(const H of casas){const c=Math.cos(H.ry),sn=Math.sin(H.ry),dx=x-H.x,dz=z-H.z;if(Math.abs(dx*c-dz*sn)<H.L/2+.15&&Math.abs(dx*sn+dz*c)<H.D/2+.15)return true}return false};
  for(let cz=0;cz<NC;cz++)for(let cx=0;cx<NC;cx++){const x0=-EXT+cx*CH,z0=-EXT+cz*CH;if(Math.abs(x0+CH/2)>HALF+20||Math.abs(z0+CH/2)>HALF+20)continue;for(let q=0;q<4;q++){const xa=x0+(q&1)*CG,za=z0+(q>>1)*CG,gq=gc(xa+CG/2,za+CG/2);capim(gq,{mat:()=>'grass',h:()=>0},[xa,xa+CG,za,za+CG],Math.round((o.capim||330)/4),(REAL?Math.floor(hash2(Math.round((CX+x0)/CH)+31,Math.round((CZ+z0)/CH)+57)*1e5):cz*7+cx)+q*7919,{avoid:(x,z)=>chao(x,z)!=='grass'||naCasa(x,z)});miudezas(gq,[xa,xa+CG,za,za+CG],Math.round((o.flores||190)/4),(REAL?Math.floor(hash2(Math.round((CX+x0)/CH)+71,Math.round((CZ+z0)/CH)+13)*1e5):cz*11+cx+3)+q*7919,(x,z)=>chao(x,z)!=='grass'||naCasa(x,z))}}
  // bandos soltos nos pastos
  if(!REAL)for(let i=0;i<34;i++){const x=(R()-.5)*270,z=-130+R()*225;if(Math.abs(x-rx(z))<10&&z>100)continue;hordes.push([x,z,6+Math.floor(R()*16),4+R()*7,R()<.25?1:0])}
  const MP={text:TEXT,roadX:REAL?null:roadX,fields,yards,paths,stains,real:RL,aguas};
  // v65: assenta no chão, vértice a vértice, tudo o que não subiu inteiro com a sua peça
  if(HG)G.forEach(g=>{const R=g.rg||[];for(const [L,o] of [[g.P,0],[g.W,2]]){let k=0;for(let i=0;i<L.length;i+=3){while(k<R.length&&i>=R[k+o+1])k+=4;if(k<R.length&&i>=R[k+o])continue;L[i+1]+=HG(L[i],L[i+2])}}{const L=g.F,R=g.rgF||[];let k=0;for(let i=0;i<L.length;i+=3){while(k<R.length&&i>=R[k+1])k+=2;if(k<R.length&&i>=R[k])continue;L[i+1]+=HG(L[i],L[i+2])}}});
  return {relevo:HGR,cov:RL?RL.cov:null,covN:RL?RL.CN:0,chunks:G.map(g=>g.out()).filter(c=>c.n>0),obst,half:HALF,start:REAL?[REAL.wp.camp.rx-CX,REAL.wp.camp.rz-CZ,REAL.wp.camp.tx,REAL.wp.camp.tz]:[rx(126),126],goal:REAL?[REAL.wp.V.x+4.6*Math.cos(HG_RY)-78*Math.sin(HG_RY)-CX,REAL.wp.V.z-4.6*Math.sin(HG_RY)-78*Math.cos(HG_RY)-CZ,12]:[rx(-140),-140,7],real:REAL?{cx:CX,cz:CZ}:null,sinos,wagons,hordes,feasts,roadX:REAL?null:roadX,erros,lugares,casas,text:TEXT,fundo:K(mix(PAL.grass[0],PAL.grass[2],.5),GK),chao,pinta:function(N){N=N||2048;const D=pintaChao(MP,N);sombraChao(D,N,TEXT,this.chunks.concat(casas.map(h=>h.roof)),nrm([-7,11,3]),.42,HG);return D},fields,yards}}
// ================= v54: mais cercas e muros, adereços de quintal e de estrada, mobília =================
// cerca de mourões com duas varas roliças
function cercaVaras(g,len,seed){const R=rng(seed||5),n=Math.max(1,Math.round(len/1.8));for(let i=0;i<=n;i++){const x=-len/2+len*i/n;prism(g,[x,-.1,0],[x+(R()-.5)*.06,1.05+R()*.08,0],.07,.055,5,MADF[i%3])}
  for(let i=0;i<n;i++){const x0=-len/2+len*i/n,x1=-len/2+len*(i+1)/n;for(const y of [.45,.85]){if(R()<.08)continue;prism(g,[x0,y+(R()-.5)*.05,.05],[x1,y+(R()-.5)*.05,.05],.04,.035,5,MADF[(i+1)%3])}}}
// paliçada de estacas aguçadas, com a travessa por dentro
function palicada(g,len,seed){const R=rng(seed||9),n=Math.max(2,Math.round(len/.26));for(let i=0;i<n;i++){const x=-len/2+(i+.5)*len/n,H=1.5+R()*.25,c=K(MADF[i%3],.85+R()*.25);prism(g,[x,-.1,(R()-.5)*.04],[x+(R()-.5)*.03,H,(R()-.5)*.04],.12,.11,4,c);prism(g,[x,H,0],[x,H+.24,0],.11,.01,4,c)}
  viga(g,[-len/2,1.0,-.13],[len/2,1.0,-.13],.05,.1,MADF[1])}
// muro de tijolo com pilares e capeamento de pedra
function muroTijolo(g,len,seed,H,set){H=H||1.5;const SE=[];const R=rng(seed||12),n=Math.max(1,Math.round(len/.9));for(let i=0;i<n;i++){const x=-len/2+(i+.5)*len/n;for(let r=0;r<3;r++)box(g,[x,H*(r+.5)/3,0],[len/n/2,H/6,.14],K(TJ[(i+r)%4],.9+R()*.2))}
  if(set){const n2=Math.max(1,Math.round(len/2.15));for(let i=0;i<n2;i++){const x=-len/2+(i+.3+R()*.4)*len/n2,y=Math.min(H-.35,.95+R()*.6);SE.push([+x.toFixed(3),+y.toFixed(3)]);for(const z of [.142,-.142])g.quad([x-.07,y,z],[x+.07,y,z],[x+.07,y+.24,z],[x-.07,y+.24,z],VIDRO,[x,y+.12,0])}}
  box(g,[0,H+.05,0],[len/2+.02,.05,.19],CALC);for(const k of [-1,1]){box(g,[k*len/2,(H+.2)/2,0],[.2,(H+.2)/2,.2],TJ[1]);box(g,[k*len/2,H+.26,0],[.25,.06,.25],CALC)}return SE.length?{set:SE}:undefined}
// muro caiado de quintal, com a fiada de telhas por cima; o reboco caiu num ou noutro ponto e mostra o tijolo
function muroCaiado(g,len,seed,H){H=H||1.7;const R=rng(seed||14);box(g,[0,H/2,0],[len/2,H/2,.16],{top:CAL2,side:CAL,bot:CAL2});box(g,[0,.14,0],[len/2+.01,.14,.18],K(PEDRA[1],.8));
  for(let x=-len/2+.15;x<len/2;x+=.3)box(g,[x,H+.06,0],[.14,.06,.24],TELHA[Math.floor(R()*3)]);
  for(let i=0;i<Math.round(len/2.5);i++){const x=(R()-.5)*(len-.8),y=.5+R()*(H-.9);for(const z of [-.165,.165])g.quad([x-.25,y-.18,z],[x+.25,y-.15,z],[x+.2,y+.2,z],[x-.2,y+.16,z],TJ[i%4],[x,y,0])}}
// grade de ferro sobre mureta de pedra (o adro, a casa de posses)
function gradeFerro(g,len,seed){box(g,[0,.2,0],[len/2,.2,.14],{top:PEDRA[2],side:PEDRA[0],bot:PEDRA[1]});for(const y of [.55,1.3])viga(g,[-len/2,y,0],[len/2,y,0],.02,.04,FER);
  const n=Math.max(2,Math.round(len/.28));for(let i=0;i<=n;i++){const x=-len/2+len*i/n;prism(g,[x,.4,0],[x,1.45,0],.016,.016,3,FER);prism(g,[x,1.45,0],[x,1.58,0],.035,.002,3,FER)}}
// muro de pedra em ruína: fiadas que descem aos degraus, pedras caídas ao pé
function muroRuina(g,len,seed){const R=rng(seed||21);let x=-len/2;while(x<len/2-.05){const w=Math.min(len/2-x,.4+R()*.5),t=(x+len/2)/len,H=Math.max(.25,1.5*(.35+.65*Math.abs(Math.sin(t*5+seed)))*(.8+R()*.3));box(g,[x+w/2,H/2,(R()-.5)*.05],[w/2-.01,H/2,.22],K(PEDRA[Math.floor(R()*3)],.85+R()*.2),(R()-.5)*.05);x+=w}
  for(let i=0;i<Math.round(len*1.2);i++)pedra(g,[(R()-.5)*len,.06,(R()<.5?-1:1)*(.35+R()*.6)],.12+R()*.12,seed+i)}
// tina de lavar, com a roupa de molho
function tina(g){const n=9,r=.42,C=HEX(0x7a6244);for(let i=0;i<n;i++){const a=6.283*i/n;box(g,[Math.cos(a)*r,.24,Math.sin(a)*r],[.15,.24,.025],K(C,.9+.07*(i%3)),-a+Math.PI/2)}
  for(const y of [.1,.4])for(let i=0;i<n;i++){const a0=6.283*i/n,a1=6.283*(i+1)/n;viga(g,[Math.cos(a0)*(r+.03),y,Math.sin(a0)*(r+.03)],[Math.cos(a1)*(r+.03),y,Math.sin(a1)*(r+.03)],.012,.04,FER)}
  prism(g,[0,.36,0],[0,.37,0],r-.04,r-.04,n,HEX(0x4a5a5e),true);blob(g,[.1,.42,.05],[.2,.08,.16],HEX(0xd8d2c2),4,.3)}
function carrinhoMao(g){g.at(0,0,0,0,()=>{box(g,[0,.42,0],[.3,.03,.42],MADF[1]);box(g,[0,.55,-.42],[.3,.13,.02],MADF[2]);for(const k of [-1,1]){box(g,[k*.3,.55,0],[.02,.13,.42],MADF[0]);viga(g,[k*.28,.4,.4],[k*.34,.52,1.15],.03,.04,MADF[2]);prism(g,[k*.2,.4,.3],[k*.22,0,.36],.025,.025,4,MADF[0])}
    prism(g,[-.035,.24,-.52],[.035,.24,-.52],.24,.24,8,MADF[0],true);prism(g,[-.06,.24,-.52],[.06,.24,-.52],.05,.05,5,FER,true)},1,-.08)}
// escada de mão encostada (o topo em z = 0, o pé em z = 0,9)
function escada(g,H){H=H||3;for(const k of [-1,1])viga(g,[k*.22,0,.9],[k*.22,H,0],.03,.06,MADF[1]);for(let y=.3;y<H-.1;y+=.3){const z=.9*(1-y/H);viga(g,[-.22,y,z],[.22,y,z],.025,.04,MADF[2])}}
// varal: dois paus escorados, a corda e a roupa a secar
function varal(g,len,seed){const R=rng(seed||3),C=[HEX(0xd8d0bc),HEX(0xc9c2ae),HEX(0x8e2a24),HEX(0x5f6a7a),HEX(0xb9b29e)];for(const k of [-1,1]){prism(g,[k*len/2,-.1,0],[k*len/2,1.9,0],.05,.04,5,MADF[0]);viga(g,[k*len/2,1.2,0],[k*(len/2-.5),0,0],.02,.04,MADF[1])}
  viga(g,[-len/2,1.82,0],[len/2,1.82,0],.008,.012,HEX(0x8a7a5a));let x=-len/2+.3;while(x<len/2-.6){const w=.35+R()*.5,h=.5+R()*.6,c=K(C[Math.floor(R()*5)],.9+R()*.15),sw=(R()-.5)*.14;g.quad([x,1.82-h,sw],[x+w,1.82-h,sw],[x+w,1.82,0],[x,1.82,0],c,[x,1,-3]);x+=w+.12+R()*.25}}
// colmeias de palha num banco
function colmeias(g,seed){box(g,[0,.4,0],[.85,.03,.2],MADF[0]);for(const x of [-.7,.7])box(g,[x,.19,0],[.04,.19,.17],MADF[1]);for(let i=0;i<3;i++){const x=-.55+i*.55;for(let r=0;r<4;r++)prism(g,[x,.43+r*.1,0],[x,.53+r*.1,0],.19-r*.035,.16-r*.04,7,K(PALHA[(i+r)%3],1.15),r===3);box(g,[x,.47,.17],[.04,.03,.02],TAR)}}
// espantalho: a cruz de paus, o casaco velho, o saco da cabeça e o chapéu
function espantalho(g,seed){const R=rng(seed||2),t=(R()-.5)*.2;g.at(0,0,0,0,()=>{prism(g,[0,-.1,0],[0,2.0,0],.04,.035,5,MADF[0]);prism(g,[-.75,1.45,0],[.75,1.5,0],.03,.03,5,MADF[1]);
    box(g,[0,1.2,0],[.24,.32,.09],HEX(0x4d4436));for(const k of [-1,1]){box(g,[k*.47,1.44,0],[.24,.07,.07],HEX(0x554b3b));g.tri([k*.7,1.4,0],[k*.76,1.1,.03],[k*.62,1.38,0],PALHA[1],[0,1,-2])}
    g.quad([-.24,.9,.09],[.24,.9,.09],[.2,.62,.12],[-.2,.66,.12],HEX(0x463e31),[0,1,-2]);blob(g,[0,1.72,0],[.15,.17,.15],HEX(0xb5a27a),seed+3,.15);prism(g,[0,1.84,0],[0,1.86,0],.3,.3,8,HEX(0x3a3128),true);prism(g,[0,1.86,0],[0,2.02,0],.15,.11,7,HEX(0x3a3128),true)},1,0,t)}
function caixotes(g,seed){const R=rng(seed||5);caixote(g,[0,0,0],[.32,.25,.3],.1,PINHO);caixote(g,[.66,0,.1],[.26,.2,.26],-.3,K(PINHO,.92));if(R()<.6)caixote(g,[.1,.524,.02],[.24,.16,.22],.5,K(PINHO,1.05))}
function cesto(g,c){g.at(c[0],c[1],c[2],0,()=>{const V=HEX(0x8a7448),n=10,L=[[0,.15],[.05,.175],[.1,.19],[.15,.205],[.2,.22],[.25,.235],[.29,.25]];
  torno(g,[0,0,0],L,n,(r,i)=>K(V,(r+i)%2?.8:1.05),{fundo:1});prism(g,[0,.28,0],[0,.312,0],.264,.264,n,K(V,.68),false);
  for(const s of [-1,1]){viga(g,[s*.25,.3,-.08],[s*.31,.37,0],.022,.022,K(V,.68));viga(g,[s*.31,.37,0],[s*.25,.3,.08],.022,.022,K(V,.68))}
  // as maçãs por cima de um fundo escuro
  const R=rng((c[0]*7+c[2]*3+3)|0);g.quad([-.21,.2,-.21],[.21,.2,-.21],[.21,.2,.21],[-.21,.2,.21],HEX(0x3a2f20),[0,0,0]);
  for(let k=0;k<8;k++){const a=k*2.4,r=k<6?.13:.045,y=k<6?.25:.305;blob(g,[Math.cos(a)*r,y+R()*.02,Math.sin(a)*r],[.056,.05,.056],k%4===3?HEX(0x9aa23c):K(HEX(0x9a2a22),.85+R()*.3),k+1,.12)}})}
// marco de légua à beira da estrada
function marco(g){box(g,[0,.06,0],[.22,.06,.16],PEDRA[1]);box(g,[0,.45,0],[.16,.35,.1],{top:PEDRA[2],side:PEDRA[0],bot:PEDRA[1]});
  for(let k=0;k<5;k++){const a0=Math.PI*k/5,a1=Math.PI*(k+1)/5,A=[Math.cos(a0)*.16,.8+Math.sin(a0)*.12],B=[Math.cos(a1)*.16,.8+Math.sin(a1)*.12];for(const z of [-.1,.1])g.tri([0,.8,z],[A[0],A[1],z],[B[0],B[1],z],PEDRA[0],[0,.8,-z*5]);g.quad([A[0],A[1],-.1],[B[0],B[1],-.1],[B[0],B[1],.1],[A[0],A[1],.1],PEDRA[2],[0,.8,0])}
  box(g,[0,.52,.103],[.11,.17,.004],K(PEDRA[1],.72));for(const y of [.62,.54,.46])box(g,[0,y,.108],[.07,.012,.002],K(PEDRA[1],.45));blob(g,[.2,.04,.12],[.09,.04,.07],HEX(0x5d6e3a),4,.3)}
// oratório de beira de estrada: o pilar caiado, o nicho com a imagem, o telhadinho e a cruz
function oratorio(g){box(g,[0,.15,0],[.5,.15,.45],PEDRA[0]);box(g,[0,1.0,0],[.34,.7,.3],{top:CAL2,side:CAL,bot:CAL2});box(g,[0,1.95,0],[.36,.26,.32],CAL);box(g,[0,1.93,.31],[.2,.2,.02],HEX(0x2a2622));blob(g,[0,1.88,.3],[.07,.14,.05],HEX(0x8a93a8),3,.1);
  g.quad([-.46,2.2,.42],[.46,2.2,.42],[.46,2.5,0],[-.46,2.5,0],TELHA[0],[0,1,0]);g.quad([-.46,2.2,-.42],[.46,2.2,-.42],[.46,2.5,0],[-.46,2.5,0],TELHA[1],[0,1,0]);box(g,[0,2.75,0],[.025,.25,.025],FER);box(g,[0,2.82,0],[.12,.022,.022],FER);
  for(const x of [-.3,.3])prism(g,[x,.3,.4],[x,.42,.4],.05,.04,6,HEX(0xd8d0bc),true)}
// latrina de tábuas no fundo do quintal
function latrina(g){for(const k of [-1,1])box(g,[k*.5,1.0,0],[.03,1.0,.5],{top:MADF[0],side:MADF[k>0?1:2],bot:MADF[0]});box(g,[0,1.0,-.5],[.5,1.0,.03],MADF[1]);box(g,[.05,.95,.5],[.42,.95,.03],MADF[2]);g.quad([-.62,2.15,.65],[.62,2.15,.65],[.62,1.9,-.62],[-.62,1.9,-.62],MADF[0]);
  g.tri([-.08,1.55,.535],[.08,1.55,.535],[0,1.7,.535],TAR,[0,1.5,0]);for(const x of [-.25,.05,.33])box(g,[x,.95,.532],[.006,.93,.003],K(MADF[2],.6));for(const y of [.45,1.5])box(g,[-.3,y,.536],[.1,.025,.006],FER);box(g,[.38,1.0,.54],[.03,.05,.012],FER);for(const k of [-1,1])for(let j=1;j<4;j++)box(g,[k*.532,1.0,-.5+j*.25],[.003,1.0,.006],K(MADF[1],.6));box(g,[0,.03,.75],[.3,.03,.16],PEDRA[1])}
// ferramentas encostadas à parede: forcado, pá e enxada
function ferramentas(g){
  // o forcado: o cabo, o alvado de ferro, a travessa e três dentes curvos
  prism(g,[-.25,0,.35],[-.22,1.42,.02],.021,.018,6,MADF[1]);prism(g,[-.22,1.42,.02],[-.22,1.52,0],.022,.026,6,FER);viga(g,[-.315,1.52,0],[-.125,1.52,0],.02,.02,FER);
  for(const dx of [-.085,0,.085]){viga(g,[-.22+dx,1.52,0],[-.22+dx*1.08,1.69,-.012],.014,.014,FER);viga(g,[-.22+dx*1.08,1.69,-.012],[-.22+dx*1.1,1.86,-.032],.011,.011,K(FER,1.15))}
  // a pá: a lâmina no chão (com o ombro e a ponta), o cabo e o punho em T
  viga(g,[0,.3,.24],[-.005,.07,.29],.2,.014,FER);viga(g,[-.005,.07,.29],[-.007,0,.305],.14,.012,K(FER,1.12));viga(g,[0,.335,.232],[0,.3,.24],.2,.03,K(FER,.8));
  prism(g,[0,.3,.24],[.02,1.38,.01],.021,.018,6,MADF[0]);viga(g,[-.06,1.4,.006],[.1,1.4,.006],.03,.03,MADF[0]);
  // o machado: o cabo, o olho e a lâmina com o fio claro
  prism(g,[.26,0,.32],[.266,.7,.165],.022,.02,6,MADF[2]);prism(g,[.266,.7,.165],[.27,1.36,.02],.02,.019,6,MADF[2]);box(g,[.27,1.36,.02],[.03,.05,.03],FER);box(g,[.34,1.36,.02],[.06,.058,.011],FER);box(g,[.408,1.36,.02],[.012,.078,.007],K(FER,1.3))}
// galinheiro baixo de ripas, com a rampa
function galinheiro(g){box(g,[0,.5,0],[.7,.3,.45],{top:MADF[0],side:MADF[1],bot:MADF[0]});for(const x of [-.6,.6])for(const z of [-.38,.38])box(g,[x,.1,z],[.04,.1,.04],MADF[0]);g.quad([-.8,.8,.55],[.8,.8,.55],[.8,1.05,0],[-.8,1.05,0],PALHA[0]);g.quad([-.8,.8,-.55],[.8,.8,-.55],[.8,1.05,0],[-.8,1.05,0],PALHA[2]);
  box(g,[.2,.45,.455],[.13,.15,.01],TAR);viga(g,[.2,.3,.46],[.2,0,1.0],.012,.2,MADF[2]);viga(g,[-.82,1.06,0],[.82,1.06,0],.05,.04,MADF[2]);for(let k=0;k<4;k++)box(g,[.2,.26-k*.07,.55+k*.13],[.1,.008,.012],MADF[0]);for(const x of [-.35,0])box(g,[x,.5,.453],[.004,.3,.003],K(MADF[1],.6));blob(g,[-.45,.84,.5],[.14,.04,.08],PALHA_C,3,.4);for(const sd of [-1,1])for(let k=1;k<3;k++){const x=-.8+k*.53;g.quad([x,.803,sd*.553],[x+.02,.803,sd*.553],[x+.02,1.053,sd*.003],[x,1.053,sd*.003],K(PALHA[1],.65),[0,.6,0])}}
// ---- mobília
function bau(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{box(g,[0,.2,0],[.42,.2,.24],{top:MADF[2],side:MADF[1],bot:MADF[0]});prism(g,[-.42,.4,0],[.42,.4,0],.24,.24,6,MADF[0],true);for(const x of [-.3,.3])box(g,[x,.3,0],[.025,.32,.25],FER);box(g,[0,.34,.245],[.04,.05,.01],HEX(0xb8943c))})}
function relogio(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{box(g,[0,.12,0],[.2,.12,.13],MADF[0]);box(g,[0,.95,0],[.15,.72,.1],MADF[1]);box(g,[0,1.87,0],[.2,.2,.13],MADF[0]);prism(g,[0,1.87,.13],[0,1.87,.14],.13,.13,8,HEX(0xd8d0bc),true);box(g,[0,1.9,.142],[.008,.06,.003],TAR);box(g,[.03,1.87,.142],[.04,.008,.003],TAR);box(g,[0,.9,.1],[.012,.3,.004],HEX(0xb8943c));prism(g,[0,.55,.1],[0,.55,.11],.05,.05,6,HEX(0xb8943c),true);box(g,[0,2.1,0],[.23,.03,.15],MADF[2])})}
function berco(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{box(g,[0,.3,0],[.24,.02,.42],MADF[1]);for(const k of [-1,1]){box(g,[k*.24,.42,0],[.015,.14,.42],MADF[2]);box(g,[0,.45,k*.42],[.24,.19,.015],MADF[0]);prism(g,[-.3,.04,k*.36],[.3,.04,k*.36],.05,.05,4,MADF[0])}box(g,[0,.36,0],[.21,.04,.38],HEX(0xcfc7b3));box(g,[0,.42,-.25],[.14,.03,.1],HEX(0xe2dccb))})}
// roca de fiar: a roda, o banco de três pés e o fuso
function roca(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{viga(g,[-.45,.42,0],[.4,.5,0],.07,.035,MADF[1]);for(const q of [[-.4,.15],[-.4,-.15],[.38,0]])prism(g,[q[0],.44,q[1]*.4],[q[0]*1.15,0,q[1]],.022,.02,4,MADF[0]);for(const k of [-1,1])prism(g,[.2,.48,k*.06],[.22,.95,k*.06],.02,.02,4,MADF[0]);
    const n=10,r=.3;for(let i=0;i<n;i++){const a0=6.283*i/n,a1=6.283*(i+1)/n;prism(g,[.22+Math.cos(a0)*r,.92+Math.sin(a0)*r,0],[.22+Math.cos(a1)*r,.92+Math.sin(a1)*r,0],.018,.018,3,MADF[2]);if(i%2===0)prism(g,[.22,.92,0],[.22+Math.cos(a0)*r,.92+Math.sin(a0)*r,0],.008,.008,3,MADF[1])}
    prism(g,[-.38,.48,0],[-.4,.85,0],.02,.015,4,MADF[0]);blob(g,[-.4,.95,0],[.07,.12,.07],HEX(0xd8d2c2),4,.2)})}
function crucifixo(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{box(g,[0,0,0],[.02,.2,.012],TAR);box(g,[0,.07,0],[.12,.02,.012],TAR)})}
// tachos de cobre pendurados numa ripa
function panelas(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{box(g,[0,0,0],[.5,.025,.02],MADF[0]);[[-.33,.13,0xa8643a],[-.02,.1,0x9a5a34],[.3,.15,0x4a4a4c]].forEach(q=>{prism(g,[q[0],-.06,.03],[q[0],-.06,.07],q[1],q[1]*.85,8,HEX(q[2]),true);box(g,[q[0],-.03,.03],[.01,.04,.005],FER)})})}
function baldeVassoura(g,c){g.at(c[0],c[1],c[2],0,()=>{prism(g,[0,0,0],[0,.3,0],.12,.15,8,MADF[1],true);prism(g,[0,.1,0],[0,.13,0],.135,.14,8,FER);prism(g,[.3,0,.05],[.36,1.35,-.22],.016,.014,4,MADF[0]);prism(g,[.29,0,.06],[.31,.3,.02],.09,.03,5,PALHA[1],true)})}
function comoda(g,c,ry){g.at(c[0],c[1],c[2],ry||0,()=>{box(g,[0,.45,0],[.5,.42,.22],{top:MADF[0],side:MADF[1],bot:MADF[0]});for(let r=0;r<3;r++){box(g,[0,.2+r*.26,.225],[.44,.1,.008],MADF[2]);for(const x of [-.2,.2])box(g,[x,.2+r*.26,.24],[.02,.02,.01],HEX(0xb8943c))}
    prism(g,[-.25,.87,0],[-.25,.89,0],.07,.05,6,HEX(0xb8943c),true);prism(g,[-.25,.89,0],[-.25,1.05,0],.02,.018,5,HEX(0xe8e0c8),true);box(g,[.2,.89,.02],[.14,.02,.1],HEX(0xd8d2c2))})}
// vitrines: cada peça sozinha num pedaço de chão redondo
function vitrine(nome,op){const g=Geo(),gr=Geo(),M=Mapa({road:nome==='terreno',mud:nome==='terreno'?[-3,3]:null,flat:99});
  const chao=(r,cf)=>{const n=Math.round(2*r/cf);for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=-r+i*cf,z=-r+j*cf,cx=x+cf/2,cz=z+cf/2;if(cx*cx+cz*cz>r*r)continue;
      const m=M.mat(cx,cz),jt=GK*(.975+.05*hash2(i*3,j*5)),c=m==='cob'?K(PAL.farcob,jt):m==='road'?K(mix(PAL.road[0],PAL.road[2],fbm(cx*.5,cz*.5)),jt):K(M.cor(cx,cz),jt),dy=m==='mud'?-.03:0;
      g.quad([x,dy,z],[x+cf,dy,z],[x+cf,dy,z+cf],[x,dy,z+cf],c);
      // a borda do disco: uma saia de terra para dar espessura
      for(const [ax,az,bx,bz] of [[x,z,x+cf,z],[x+cf,z,x+cf,z+cf],[x+cf,z+cf,x,z+cf],[x,z+cf,x,z]]){const mx=(ax+bx)/2,mz=(az+bz)/2,ox=mx+(mx-cx),oz=mz+(mz-cz);if(ox*ox+oz*oz>r*r)g.quad([ax,dy,az],[bx,dy,bz],[bx,-.5,bz],[ax,-.5,az],HEX(0x5a4a36),[cx,0,cz])}}};
  const V=VIT.find(q=>q[0]===nome)||[0,0,6,1,6],r=V[4];
  if(nome!=='campo')chao(r,.5);
  if(nome==='terreno'){calcada(g,M,-r,r,{gap:(x,z)=>x*x+z*z>(r-.2)*(r-.2)});sulcos(g,M,-Math.sqrt(r*r-16),Math.sqrt(r*r-16));pocas(g,M,[-r,r,-3,3],8,4);capim(g,M,[-r,r,-r,r],380,5,{avoid:(x,z)=>x*x+z*z>r*r*.95})}
  else if(nome==='centeio')centeio(g,null,[-r,r,-r,r],.4,5,{avoid:(x,z)=>x*x+z*z>r*r*.9,pisado:(x,z)=>Math.abs(x-z*.25)<.6});
  else capim(g,M,[-r,r,-r,r],Math.round(r*r*4),7,{avoid:(x,z)=>x*x+z*z>r*r*.92||(CASAS[nome]||nome==='celeiro'||nome==='capela')&&Math.abs(x)<6&&Math.abs(z)<4||nome==='igreja'&&Math.abs(x)<5.6&&Math.abs(z)<13.6});
  if(CASAS[nome])casaV(g,CASAS[nome],gr);
  ({celeiro:()=>celeiroF(g,{},gr),capela:()=>g.at(0,0,-.6,0,()=>gr.at(0,0,-.6,0,()=>capelaF(g,{},gr))),igreja:()=>{g.at(0,0,-.35,0,()=>igrejaF(g,3));for(let i=0;i<6;i++)g.at(-8.5+(i%3)*1.6,0,4+Math.floor(i/3)*2.4,(i-2)*.05,()=>lapide(g,40+i))},poco:()=>{poco(g);g.at(2.3,0,.8,.4,()=>bebedouro(g))},
    muro:()=>{g.at(-3.2,0,-1.5,0,()=>muro(g,5,{seteira:1}));portao(g,{});g.at(3.6,0,-1.5,0,()=>muro(g,5,{seteira:1,ruina:1,seed:5}))},
    cerca:()=>{g.at(0,0,-3.2,0,()=>cerca(g,9,3,.25));g.at(0,0,-1.6,0,()=>cercaVime(g,9,4));g.at(-2.4,0,0,0,()=>cercaTabuas(g,4.4,5));g.at(2.3,0,0,0,()=>cancela(g,2.6,.6));g.at(0,0,1.7,0,()=>muroPedra(g,9,6));g.at(0,0,3.6,0,()=>sebe(g,9,4))},
    carvalho:()=>carvalho(g,104),olmo:()=>olmo(g,802),choupo:()=>choupo(g,7),morta:()=>arvoreMorta(g,201),salgueiro:()=>{salgueiro(g,701);g.at(2.4,0,-1.2,0,()=>salgueiro(g,705))},macieira:()=>macieira(g,603),
    arbusto:()=>{g.at(-1.3,0,0,0,()=>arbusto(g,301));g.at(1.5,0,.6,0,()=>arbusto(g,305,{s:.8}))},meda:()=>{g.at(-1,0,0,0,()=>meda(g,3));g.at(2.2,0,.6,.3,()=>lenha(g,2))},
    carroca:()=>g.at(0,0,-1.2,0,()=>carrocaF(g,{})),armas:()=>g.at(0,0,-1.2,0,()=>carrocaF(g,{carga:'armas'})),suprimentos:()=>carrocao(g,{}),municao:()=>carroMunicao(g,{}),
    canhao:()=>canhao(g,{z:2.5}),obras:()=>{g.at(-1.7,0,-1.4,0,()=>barricadaP(g,5));g.at(1.9,0,-1.4,0,()=>barricadaP(g,6));g.at(0,0,1.0,0,()=>parapeito(g,7))},acampamento:()=>{g.at(-1.8,0,-1,.2,()=>barraca(g,1));g.at(1.6,0,-1.3,-.1,()=>barraca(g,2));g.at(.2,0,1.5,0,()=>fogueira(g,3));g.at(2.6,0,1.6,0,()=>cruz(g,2));g.at(-2.8,0,1.8,0,()=>poste(g))},cavalo:()=>{cavalo(g,{seed:3,pelo:1});g.at(2.2,0,-.6,.5,()=>cavalo(g,{seed:4,pelo:0,cab:-.05}))},carroca2:()=>{const P=carroPecas({seed:5}),cp=(m,x,y,z)=>g.at(x,y,z,0,()=>{for(let i=0;i<m.P.length;i+=9)g.tri([m.P[i],m.P[i+1],m.P[i+2]],[m.P[i+3],m.P[i+4],m.P[i+5]],[m.P[i+6],m.P[i+7],m.P[i+8]],[m.C[i],m.C[i+1],m.C[i+2]],null)});
      g.at(0,0,-2.4,0,()=>{cp(P.corpo,0,0,0);cp(P.frente,0,0,P.zf);for(const sd of [-1,1]){cp(P.rodaT,sd*.9,P.rb,0);cp(P.rodaD,sd*.86,P.rf,P.zf)}g.at(0,0,P.zf+P.cav,0,()=>cavalo(g,{seed:3,pelo:1}))})},tendas:()=>{g.at(-3.4,0,-2.4,0,()=>tendaRedonda(g,3,{porta:0}));g.at(2.6,0,-2.8,.15,()=>tendaOficiais(g,7));g.at(-3.2,0,3.6,0,()=>fogueiraCozinha(g,5));g.at(2.4,0,4.6,-.2,()=>{ensarilhadas(g,[0,0,0]);ensarilhadas(g,[1.25,0,.35])})},mata:()=>{g.at(-2.2,0,0,0,()=>arvoreLeve(g,5,2));g.at(1,0,-1.5,0,()=>arvoreLeve(g,7,1));g.at(2.4,0,1.6,0,()=>arvoreLeve(g,9,0))},pilha:()=>g.at(-.4,0,.2,0,()=>pilhaMunicao(g)),destrocos:()=>g.at(-1,0,0,0,()=>destrocos(g))}[nome]||(()=>{}))();
  return {g:g.out(),roof:gr.out(),r}}
const VIT=[['terreno','Chão',6.5,0,9],['casa','Casa de fazenda',5,1.8,8],['casebre','Casebre',4,1.5,6],['tijolo','Casa de tijolo',4.6,2,7],['estalagem','Estalagem',6.2,2.6,9.5],['ruina','Casa queimada',4.8,1.6,8],
  ['celeiro','Celeiro',6.2,2.2,9.5],['capela','Capela',5.4,3,7],['igreja','Igreja de aldeia',13,6,16],['muro','Muro e portão',5,1.2,8],['poco','Poço e bebedouro',3,1.2,4],['cerca','Cercas e muros',4.6,.6,6.5],
  ['suprimentos','Carroção de víveres',3.4,1.2,4.5],['municao','Carro de munição',3.4,1.1,4.5],['canhao','Canhão de 9 libras',4.6,.9,6.5],['armas','Carroça das armas',3.4,.9,5],
  ['carroca','Carroça flamenga',3.4,.9,5],['pilha','Depósito de munição',2.8,.7,3.5],['destrocos','Destroços',3.6,.7,5],['obras','Obras do pioneiro',3.2,.6,4.5],['acampamento','Acampamento e miudezas',3.6,.8,5],['tendas','Tendas da companhia',6.5,1.4,9],['cavalo','Cavalo de tiro',2.8,1.2,4],['carroca2','Carroça de suprimentos',4.2,1.3,6],['mata','Árvores de mata',6.5,4,5.5],
  ['carvalho','Carvalho',5,3,6],['olmo','Olmo',6,4,6],['choupo','Choupo',6,4.4,4],['salgueiro','Salgueiro podado',3.6,2,4.5],['macieira','Macieira',3,1.6,4],['centeio','Centeio alto',3.4,.9,4.5],
  ['morta','Árvore partida',4,1.8,5],['arbusto','Arbustos',3,.8,4],['meda','Meda e lenha',3.2,1.4,4.5]];

// ---------- v87: peças miúdas com mais feitio. O torno: anéis [altura, raio] em volta de um eixo, com a cor por face
function torno(g,c,L,n,col,o){o=o||{};const R=rng((o.seed||1)*13+5),P=L.map(q=>{const A=[];for(let i=0;i<n;i++){const a=2*Math.PI*i/n+(o.giro||0),k=1+(o.jit?(R()-.5)*2*o.jit/Math.max(.05,q[1]):0);A.push([c[0]+Math.cos(a)*q[1]*k,c[1]+q[0],c[2]+Math.sin(a)*q[1]*k])}return A}),cf=typeof col==='function'?col:()=>col;
  for(let r=0;r<L.length-1;r++)for(let i=0;i<n;i++){const j=(i+1)%n;g.quad(P[r][i],P[r][j],P[r+1][j],P[r+1][i],cf(r,i),[c[0],c[1]+(L[r][0]+L[r+1][0])/2,c[2]])}
  if(o.fundo)for(let i=0;i<n;i++)g.tri(P[0][i],P[0][(i+1)%n],[c[0],c[1]+L[0][0],c[2]],cf(0,i),[c[0],c[1]+L[0][0]+.1,c[2]]);
  if(o.tampa){const t=L.length-1,y=c[1]+L[t][0]+(o.bico||0);for(let i=0;i<n;i++)g.tri(P[t][i],P[t][(i+1)%n],[c[0],y,c[2]],cf(t,i),[c[0],y-.1,c[2]])}}
// o caixote de tábuas: o corpo, os frisos entre as tábuas, as travessas dos cantos e as duas da tampa
function caixote(g,c,h,ry,cor){g.at(c[0],c[1],c[2],ry||0,()=>{const hx=h[0],hy=h[1],hz=h[2],e=.024,E=K(cor,.72),F=K(cor,.55);box(g,[0,hy,0],[hx,hy,hz],{top:K(cor,1.04),side:K(cor,.9),bot:K(cor,.6)});
  for(const s of [-1,1]){for(let k=1;k<3;k++){const y=hy*2*k/3;g.quad([-hx,y-.007,s*(hz+.003)],[hx,y-.007,s*(hz+.003)],[hx,y+.007,s*(hz+.003)],[-hx,y+.007,s*(hz+.003)],F,[0,y,0]);g.quad([s*(hx+.003),y-.007,-hz],[s*(hx+.003),y-.007,hz],[s*(hx+.003),y+.007,hz],[s*(hx+.003),y+.007,-hz],F,[0,y,0])}
    for(const t of [-1,1])box(g,[s*(hx-e*.4),hy,t*(hz-e*.4)],[e,hy+.004,e],E);box(g,[s*hx*.6,hy*2+.012,0],[e*1.4,.012,hz+.012],E)}})}
// ---------- v86: o bivaque e o posto de socorro. A maca de campanha (duas varas, a lona e um cobertor dobrado de travesseiro), a
// cama de palha com a manta, as mochilas em fila e a mesa do cirurgião (uma tábua sobre dois barris, a bacia, as ataduras, o balde)
function maca(g,seed){const R=rng(seed||9),c=K(LONAS[(seed||0)%4],.92+R()*.14);for(const s of [-1,1])prism(g,[-1.28,.1,s*.31],[1.28,.1,s*.31],.024,.024,5,MADF[1]);
  box(g,[0,.105,0],[1.02,.012,.3],{top:c,side:K(c,.8),bot:K(c,.6)});box(g,[-.8,.15,0],[.15,.035,.21],{top:HEX(0x8f8a80),side:HEX(0x6f6a62),bot:HEX(0x5a564f)});
  for(const x of [-1.04,1.04])box(g,[x,.05,0],[.03,.05,.35],MADF[0])}
function palhaCama(g,seed){const R=rng(seed||3);blob(g,[0,.05,0],[.95,.07,.42],K(PALHA_C,.82+R()*.2),seed||3,.3);if(R()<.75)box(g,[.12,.125,0],[.62,.025,.34],K(HEX(0x5a5e66),.85+R()*.25),(R()-.5)*.25);
  if(R()<.6){box(g,[-.78,.17,(R()-.5)*.2],[.17,.13,.2],HEX(0x2b2824),R()*.5);prism(g,[-.95,.33,-.2],[-.95,.33,.2],.07,.07,6,HEX(0x77797c),true)}}
function mochilas(g,seed){const R=rng(seed||4);for(let i=0;i<4;i++){const x=(i-1.5)*.5+(R()-.5)*.08,a=(R()-.5)*.3;box(g,[x,.17,0],[.19,.17,.11],{top:HEX(0x2e2b27),side:HEX(0x262320),bot:HEX(0x1c1a18)},a);prism(g,[x-.19,.39,0],[x+.19,.39,0],.065,.065,6,HEX(0x7c7e80),true);
    if(R()<.5)prism(g,[x+.05,.02,.2],[x+.05,.1,.2],.08,.07,7,HEX(0x8a8a86),true)}}
function postoSocorro(g,seed){const R=rng(seed||6);for(const x of [-.55,.55])barril(g,[x,0,0],.72,{r:.27});box(g,[0,.75,0],[.95,.025,.38],MADF[2]);
  prism(g,[-.45,.78,.02],[-.45,.86,.02],.17,.2,9,HEX(0x9a9a96),true);box(g,[-.45,.855,.02],[.14,.004,.14],HEX(0x6a1512));
  for(let i=0;i<3;i++)prism(g,[.1+i*.17,.81,-.12],[.1+i*.17,.81,.0],.045,.045,6,HEX(0xd8d2c4),true);box(g,[.5,.785,.18],[.2,.008,.03],HEX(0x8a8c8e));
  blob(g,[.15,.8,.2],[.14,.03,.09],HEX(0x7c1c18),seed||6,.3);prism(g,[1.25,0,.25],[1.25,.3,.25],.12,.15,8,MADF[1],true);blob(g,[1.3,.03,-.3],[.2,.03,.14],HEX(0x8a2a22),(seed||6)+1,.3)}
// ---------- v80: peças de Hougoumont
// o portão sul: dois pilares de tijolo, o arco e, em cima, o quarto da casa do jardineiro (o portão passa por baixo dela)
function arcoHG(g,ab,C){C=C||TJ;const W=3.2,D=6.2,n=C.length;for(const k of [-1,1])box(g,[k*(W/2+.3),1.6,0],[.3,1.6,D/2],C[(k+3)%n]);box(g,[0,3.55,0],[W/2+.6,.35,D/2],C[2%n]);
  box(g,[0,4.6,0],[W/2+.6,.7,D/2],{top:C[1],side:C[0],bot:C[n-1]});telhadoF(g,W+1.2,D,5.3,5.3+D/2*.95,.3,{mat:'ardosia',seed:7});
  if(!ab)for(const k of [-1,1]){g.at(k*W/2*.55,0,0,0,()=>box(g,[0,1.45,0],[W/4-.06,1.4,.05],MADF[1]),1,0,0)}}
// a torre da escada do castelo: quadrada, de tijolo, janelinhas, telhado em pirâmide de ardósia
function torreHG(g,h,C,sp){C=C||TJ;sp=sp||2.7;const r=1.6,Q=PEDRA[2];box(g,[0,h/2,0],[r,h/2,r],{top:C[1],side:C[0],bot:C[C.length-1]});box(g,[0,.3,0],[r+.07,.3,r+.07],{top:PEDRA[2],side:PEDRA[0],bot:PEDRA[1]});
  // as cintas de pedra, os cunhais, as janelas com verga e peitoril nas quatro faces, a porta, o beiral e o remate do telhado
  for(const y of [h*.52,h-.22])box(g,[0,y,0],[r+.05,.07,r+.05],Q);for(const sx of [-1,1])for(const sz of [-1,1])box(g,[sx*r,h/2+.3,sz*r],[.11,h/2-.3,.11],K(PEDRA[0],1.05));
  for(let i=1;i<4;i++)for(let k=0;k<4;k++){const y=i*h/4+.2;g.at(0,0,0,k*Math.PI/2,()=>{box(g,[r+.01,y,0],[.02,.45,.28],VIDRO);box(g,[r+.03,y+.5,0],[.04,.07,.38],Q);box(g,[r+.04,y-.5,0],[.05,.05,.36],Q);box(g,[r+.02,y,0],[.025,.45,.02],K(TJ[3],.8))})}
  g.at(0,0,0,Math.PI/2,()=>{box(g,[r+.02,1.0,0],[.03,1.0,.5],MADF[1]);box(g,[r+.04,2.08,0],[.05,.09,.62],Q)});
  const t=[0,h+sp,0],e=r+.28,c=[[-e,h,-e],[e,h,-e],[e,h,e],[-e,h,e]];box(g,[0,h+.02,0],[e,.05,e],K(ARDOSIA[1],.8));for(let i=0;i<4;i++)g.tri(c[i],c[(i+1)%4],t,ARDOSIA[i%3],[0,h,0]);
  prism(g,[0,h+sp-.1,0],[0,h+sp+.9,0],.05,.02,5,FER);blob(g,[0,h+sp+.05,0],[.11,.11,.11],FER,3,.1)}
// o poço do pátio de baixo, com o pombal em cima (pilares de tijolo, a casinha dos pombos e o telhado em pirâmide)
function pombalHG(g){poco(g);for(const a of [[-1,-1],[1,-1],[1,1],[-1,1]])box(g,[a[0]*1.05,1.4,a[1]*1.05],[.14,1.4,.14],TJ[0]);box(g,[0,3.25,0],[1.25,.55,1.25],{top:CALC,side:CAL3[0]||CALC,bot:TJ[3]});
  for(const sd of [-1,1])box(g,[sd*1.26,3.3,0],[.02,.12,.5],FER);const t=[0,4.8,0],c=[[-1.45,3.8,-1.45],[1.45,3.8,-1.45],[1.45,3.8,1.45],[-1.45,3.8,1.45]];for(let i=0;i<4;i++)g.tri(c[i],c[(i+1)%4],t,ARDOSIA[i%3],[0,3.8,0])}
// v89: o teixo aparado em cone dos jardins formais; a porta de oeste, trancada; o arco da porta do jardim no muro; o alpendre
// das carroças (telhado de duas águas sobre esteios)
function topiaria(g,h,seed){box(g,[0,.14,0],[.07,.14,.07],MADF[1]);prism(g,[0,.22,0],[0,h,0],h*.27,.04,7,HEX(0x2a4423),1);blob(g,[0,.34,0],[h*.28,.15,h*.28],HEX(0x223a1d),seed||3,.12)}
function portaTrancada(g){for(const z of [-.25,.25]){box(g,[0,1,z],[.6,1,.04],MADF[1]);for(const y of [.45,1.5])box(g,[0,y,z+Math.sign(z)*.05],[.6,.05,.015],FER)}box(g,[0,2.08,0],[.78,.09,.3],PEDRA[2])}
function arcoMuro(g,W){for(const k of [-1,1]){box(g,[k*(W/2+.3),1.5,0],[.3,1.5,.3],CAL3[0]);box(g,[k*(W/2-.13),2.74,0],[.15,.16,.28],CAL3[1])}box(g,[0,3.2,0],[W/2+.6,.32,.3],CAL3[1]);box(g,[0,3.58,0],[W/2+.72,.07,.38],PEDRA[2])}
function alpendreHG(g,L,D){for(const sx of [-1,0,1])for(const sz of [-1,1])box(g,[sx*(L/2-.2),1.25,sz*(D/2-.2)],[.12,1.25,.12],MADF[(sx+2)%3]);for(const sz of [-1,1])box(g,[0,2.45,sz*(D/2-.2)],[L/2,.09,.1],MADF[1]);telhadoF(g,L,D,2.5,2.5+D/2*.7,.35,{mat:'telha',tipo:'duas',seed:9})}
// a balaustrada do terraço do jardim: base de pedra, balaústres e o corrimão; nas pontas, pilastras com bolas de pedra
function balaustradaHG(g,len){box(g,[0,.12,0],[len/2,.12,.22],PEDRA[0]);const n=Math.round(len/.32);for(let i=0;i<n;i++){const x=-len/2+(i+.5)*len/n;box(g,[x,.5,0],[.06,.26,.06],PEDRA[(i%2)+1])}
  box(g,[0,.82,0],[len/2,.06,.18],PEDRA[2]);for(const k of [-1,1]){box(g,[k*(len/2-.15),.55,0],[.2,.55,.2],PEDRA[0]);blob(g,[k*(len/2-.15),1.28,0],[.17,.17,.17],PEDRA[2],3,.1)}}
function portaoHG(g,quebrado){const W=3.2,M0=MADF[1],M1=MADF[0],M2=K(MADF[1],.78);
  const folha=()=>{box(g,[0,1.45,0],[W/4-.06,1.4,.05],M0);for(const y of [.5,1.45,2.4])box(g,[0,y,.06],[W/4-.06,.07,.02],M2);for(const x of [-.5,0,.5])box(g,[x*(W/4-.1),1.45,-.055],[.012,1.4,.006],M2);for(const y of [.6,2.3])box(g,[W/4-.2,y,.07],[.12,.03,.012],FER)};
  if(!quebrado){for(const k of [-1,1])g.at(k*W/2*.55,0,0,0,folha);
    // a tranca e as escoras
    box(g,[0,1.25,-.13],[W/2-.1,.08,.05],M1);
    for(const k of [-1,1]){const n=7;for(let i=0;i<n;i++){const t=i/(n-1);box(g,[k*.75,.12+t*1.25,-1.35+t*1.2],[.06,.09,.11],M1)}}
    return}
  // arrombado: uma folha caída para dentro, a outra torta na dobradiça, lascas pelo chão
  box(g,[-W/4+.1,.06,-1.55],[W/4-.06,.05,1.4],M0);for(const z of [.6,1.55,2.5])box(g,[-W/4+.1,.12,-z],[W/4-.06,.02,.07],M2);
  g.at(W/2-.08,0,0,1.25,()=>{box(g,[-(W/4-.06),1.4,0],[W/4-.06,1.35,.05],M0);for(const y of [.5,1.45,2.4])box(g,[-(W/4-.06),y,.06],[W/4-.06,.07,.02],M2)});
  for(let i=0;i<9;i++){const a=i*2.4,r=.5+((i*37)%10)*.13;box(g,[Math.cos(a)*r*1.2,.04,-.4-Math.sin(a)*r-(i%3)*.5],[.05+(i%3)*.06,.03,.3+(i%2)*.2],i%2?M1:M2)}}
const api={portaoHG,vacaM,janelaTabuas,loft,cavaloPecas,carroPecas,cavalo,mundoPrep,igreja,parapeito,estacas,igrejaF,lapide,tendaRedonda,tendaOficiais,fogueiraCozinha,cercaVaras,palicada,muroTijolo,muroCaiado,gradeFerro,muroRuina,tina,carrinhoMao,escada,varal,colmeias,espantalho,caixotes,cesto,marco,oratorio,latrina,ferramentas,galinheiro,bau,relogio,berco,roca,comoda,mapaCampanha,pintaChao,sombraChao,calcada:calcada,moinho,capelaF,celeiroF2:celeiroF,folhaPorta,caldeirao,banquinho,tronco,cadeira,tapete,prateleira,mesaPosta,ensarilhadas,miudezas,barricadaP,trincheira,barraca,fogueira,cruz,poste,arvoreLeve,Geo,Mapa,terreno,calcada,sulcos,pocas,barricada,capim,carvalho,choupo,arvoreMorta,arbusto,sebe,casa,celeiro,capela,muro,portao,poco,cerca,meda,carroca,pedra,campo,vitrine,HEX,noise,fbm,
  casaF,casaV,CASAS,celeiroF,capelaF,cercaVime,cercaTabuas,muroPedra,cancela,lenha,bebedouro,olmo,copa,carrocaF,carrocao,carroMunicao,canhao,pilhaMunicao,destrocos,salgueiro,macieira,centeio,rodaF,telhadoF,paredeF,VITRINES:VIT};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Cenario=api;
})(typeof window!=='undefined'?window:this);
