# v109: roda o p108_cen.py e aplica por cima AS COPAS DE GALHOS COM FOLHAS (cartões com textura recortada).
# Antes, cada massa de folhas de uma árvore era uma nuvem de tufos (octaedros) e triângulos soltos. Agora, nas malhas do mapa
# (g.cart), cada massa é um miolo escuro (que dá corpo à copa) e uns poucos CARTÕES: retângulos com a textura de um galho com folhas
# (o atlas de rel/folhas_png.py), que nascem dentro da massa e crescem para fora e para cima, virados para o céu e para a câmera.
# A cor de cada espécie continua na cor do vértice. Os cartões vão em três listas à parte na malha (F posições, FU textura, FC cor),
# que a página desenha com o material de recorte. Fora do mapa (o menu, a vitrine) as copas continuam como eram.
# Tipos de folha (o.tp): 0 folha larga (carvalho, olmo, faia, macieira), 1 miúda (choupo), 2 fios (as varas do salgueiro), 3 moita
# (arbustos e sebes). o.up = quanto os galhos sobem; o.vara = cartões cruzados ao longo de uma vara a prumo.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p108_cen.py'): sys.exit('p109_cen: o p108_cen falhou')
s=open('boneco/cenario.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p109_cen: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
# ---- a malha: as listas dos cartões
rep("function Geo(){const P=[],C=[],W=[],WC=[];","function Geo(){const P=[],C=[],W=[],WC=[],F=[],FU=[],FC=[];")
rep("  const g={P,C,W,WC,\n","""  const g={P,C,W,WC,F,FU,FC,
    // um vetor do mundo visto do quadro atual (o giro ao contrário)
    inv(v){const m=T.m;return [m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]]},
    // cartão de folhas: p = o pé (onde o galho nasce), U = meia largura, V = a altura (para onde cresce), q = o quadro do atlas (4x2)
    cartao(p,U,V,q,col,vira){const a=xf([p[0]-U[0],p[1]-U[1],p[2]-U[2]]),b=xf([p[0]+U[0],p[1]+U[1],p[2]+U[2]]),c=xf([p[0]+U[0]+V[0],p[1]+U[1]+V[1],p[2]+U[2]+V[2]]),d=xf([p[0]-U[0]+V[0],p[1]-U[1]+V[1],p[2]-U[2]+V[2]]),
        tx=q%4,ty=q>>2;let u0=(tx*64+.5)/256,u1=(tx*64+63.5)/256;const v0=1-(ty*64+63.5)/128,v1=1-(ty*64+.5)/128;if(vira){const t=u0;u0=u1;u1=t}
      F.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2]);FU.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1);for(let i=0;i<6;i++)FC.push(col[0],col[1],col[2])},
""")
rep("out(){return {P:new Float32Array(P),C:new Float32Array(C),W:new Float32Array(W),WC:new Float32Array(WC),n:P.length/9}}",
    "out(){return {P:new Float32Array(P),C:new Float32Array(C),W:new Float32Array(W),WC:new Float32Array(WC),F:new Float32Array(F),FU:new Float32Array(FU),FC:new Float32Array(FC),n:P.length/9+F.length/9}}")
# ---- as massas de folhas em cartões
rep("function folhas(g,c,r,cols,seed,o){o=o||{};const R=rng(seed||1),","""const FOLHA_Q=[[0,1,2,0,1,2,3],[4,5],[7],[6,6,4,5]],CAM_D=nrm([0,.62,.78]);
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
function folhas(g,c,r,cols,seed,o){o=o||{};if(g.cart)return folhasC(g,c,r,cols,seed,o);const R=rng(seed||1),""")
# ---- o tipo de folha de cada espécie
rep("[w,T/n*.85,w],LF,seed*17+i,{d:(o.d||8)*DET_F,s:.27});","[w,T/n*.85,w],LF,seed*17+i,{d:(o.d||8)*DET_F,s:.27,tp:1,up:.9});")
rep("[w*.45,T/n*.6,w*.45],LF,seed*23+i,{d:(o.d||8.5)*DET_F,s:.25,core:0})","[w*.45,T/n*.6,w*.45],LF,seed*23+i,{d:(o.d||8.5)*DET_F,s:.25,core:0,tp:1,up:.9})")
rep("[.3*H,.75*H,.3*H],LF,seed*29,{d:9*DET_F,s:.22})}","[.3*H,.75*H,.3*H],LF,seed*29,{d:9*DET_F,s:.22,tp:1,up:1.2})}")
rep("FOL.salgueiro,seed*5+i,{d:9*DET_F,s:.2,hi:HEX(0xa3ae84),core:0})}","FOL.salgueiro,seed*5+i,{d:9*DET_F,s:.2,hi:HEX(0xa3ae84),core:0,tp:2,vara:1})}")
rep("FOL.salgueiro,seed*7,{d:5*DET_F,s:.22,hi:HEX(0xa3ae84)})}","FOL.salgueiro,seed*7,{d:5*DET_F,s:.22,hi:HEX(0xa3ae84),tp:2,up:.8})}")
rep("[r,H*.16,r],LF,seed*7+i,{d:6.5*DM,s:.28})}","[r,H*.16,r],LF,seed*7+i,{d:6.5*DM,s:.28,tp:1,up:.9})}")
rep("[.42,H*.1,.42],LF,seed*9,{d:7*DM,s:.24});return}","[.42,H*.1,.42],LF,seed*9,{d:7*DM,s:.24,tp:1,up:1.2});return}")
rep("folhas(g,c,[r,r*.85,r],LF,seed*13+i,{d:9*DET_F,s:.25,core:i===0?1:0});","folhas(g,c,[r,r*.85,r],LF,seed*13+i,{d:9*DET_F,s:.25,core:i===0?1:0,tp:3,up:.55});")
rep("[len/n*.75,r,.55+R()*.1],LF,seed*7+i,{d:DS,s:.24,core:0});if(R()<.45)folhas(g,[x+(R()-.5)*.4,1.05+R()*.2,(R()-.5)*.15],[.4,.32,.36],LF,seed*11+i,{d:DS,s:.22,core:0})}}",
    "[len/n*.75,r,.55+R()*.1],LF,seed*7+i,{d:DS,s:.24,core:0,tp:3,up:.7});if(R()<.45)folhas(g,[x+(R()-.5)*.4,1.05+R()*.2,(R()-.5)*.15],[.4,.32,.36],LF,seed*11+i,{d:DS,s:.22,core:0,tp:3,up:.7})}}")
# ---- o mapa: as malhas dos pedaços pedem cartões; o pedaço só com cartões também conta
rep("for(let i=0;i<NG*NG;i++)G.push(Geo());","for(let i=0;i<NG*NG;i++){const q=Geo();q.cart=o.cart===0?0:1;G.push(q)}")
# ---- o relevo: os cartões sobem com a peça inteira (árvores postas com put) ou vértice a vértice, como o resto da malha
rep("const g=gc(x,z);let m;const p0=g.P.length,w0=g.W.length;putD++;","const g=gc(x,z);let m;const p0=g.P.length,w0=g.W.length,f0=g.F.length;putD++;")
rep("(g.rg||(g.rg=[])).push(p0,P.length,w0,W.length)}","(g.rg||(g.rg=[])).push(p0,P.length,w0,W.length);const F=g.F;for(let i=f0+1;i<F.length;i+=3)F[i]+=h0;(g.rgF||(g.rgF=[])).push(f0,F.length)}")
rep("L[i+1]+=HG(L[i],L[i+2])}}});","L[i+1]+=HG(L[i],L[i+2])}}{const L=g.F,R=g.rgF||[];let k=0;for(let i=0;i<L.length;i+=3){while(k<R.length&&i>=R[k+1])k+=2;if(k<R.length&&i>=R[k])continue;L[i+1]+=HG(L[i],L[i+2])}}});")
rep("chunks:G.map(g=>g.out()).filter(c=>c.n>0),obst,half:HALF,start:REAL?","chunks:G.map(g=>g.out()).filter(c=>c.n>0),obst,half:HALF,start:REAL?")
open('boneco/cenario.js','w',encoding='utf-8').write(s)
print('p109_cen: ok')
