# v106: roda o p1051_cen.py e aplica por cima MAIS POLÍGONOS NAS ÁRVORES E NOS ANIMAIS (o cenário).
# - Árvores: a folhagem é feita de tufos; agora há mais tufos e menores (a densidade vezes 1,6 nas árvores grandes, nos arbustos,
#   choupos e salgueiros; vezes 1,3 nas árvores leves das matas e das divisas, que são a maioria), e os troncos e galhos têm mais
#   lados e mais trechos (curvas mais lisas).
# - Cavalo: o corpo, o pescoço, a cabeça, as pernas e a cauda com mais anéis (interpolados entre os de antes) e mais lados.
# - Vaca: refeita por anéis como o cavalo (o barril, a anca com os ossos da garupa, a barbela, as pernas com joelhos e cascos, a
#   cabeça com o focinho, os chifres, as orelhas, o úbere com as tetas, o rabo com a vassoura) e malhada de branco.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p1051_cen.py'): sys.exit('p106_cen: o p1051_cen falhou')
s=open('boneco/cenario.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p106_cen: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
def corpo(f):
    i=s.find('function '+f+'(');j=s.find('\nfunction ',i+5);k=s.find('\n// ',i+5);return i,min(x for x in (j,k) if x>0)
def troca_em(f,pares):
    global s
    i,j=corpo(f);t=s[i:j]
    for a,b in pares:
        c=t.count(a)
        if c<1: sys.exit('p106_cen: em %s não achei: %s'%(f,a))
        t=t.replace(a,b)
    s=s[:i]+t+s[j:]

# ---------------- ÁRVORES
rep("const OCT=[[1,0,0]","// v106: mais detalhe na folhagem (mais tufos, menores) e nos troncos\nconst DET_F=1.6,DET_L=1.3;\nconst OCT=[[1,0,0]")
troca_em('arvoreG',[("dd=P.d||9;","dd=(P.d||9)*DET_F;"),
  ("P.tr*.52*H,4,K(B[0]","P.tr*.52*H,6,K(B[0]"),
  ("P.tr*.74*H,8,R,B[0],4,.12)","P.tr*.74*H,11,R,B[0],6,.12)"),
  ("P.tr*.28*H,6,R,B[1],3,.28)","P.tr*.28*H,8,R,B[1],4,.28)"),
  ("P.tr*.09*H,5,R,B[1],2,.32)","P.tr*.09*H,7,R,B[1],3,.32)"),
  ("P.tr*.04*H,4,R,B[1],1,.3)","P.tr*.04*H,5,R,B[1],2,.3)"),
  ("P.tr*.18*H,6,R,B[1],3,.2)","P.tr*.18*H,8,R,B[1],4,.2)")])
troca_em('choupo',[(".05*H,6,R,BARK2,5,.03)",".05*H,9,R,BARK2,6,.03)"),("{d:o.d||8,s:.27}","{d:(o.d||8)*DET_F,s:.27}"),("{d:o.d||8.5,s:.25,core:0}","{d:(o.d||8.5)*DET_F,s:.25,core:0}"),("{d:9,s:.22}","{d:9*DET_F,s:.22}")])
troca_em('salgueiro',[(".38,7,R,B[0],3,.14)",".38,10,R,B[0],4,.14)"),(".014,3,R,HEX(0x6a5a3e),2,.22)",".014,4,R,HEX(0x6a5a3e),3,.22)"),("{d:9,s:.2,hi:HEX(0xa3ae84),core:0}","{d:9*DET_F,s:.2,hi:HEX(0xa3ae84),core:0}"),("{d:5,s:.22,hi:HEX(0xa3ae84)}","{d:5*DET_F,s:.22,hi:HEX(0xa3ae84)}"),(".14,.17,4,B[0],false)",".14,.17,6,B[0],false)")])
troca_em('arbusto',[("{d:9,s:.25,core:i===0?1:0}","{d:9*DET_F,s:.25,core:i===0?1:0}")])
troca_em('arvoreLeve',[("DM=o.d?o.d/6:1;","DM=(o.d?o.d/6:1)*DET_L;"),(".2,.06,5,R,bk,3,.04)",".2,.06,7,R,bk,4,.04)"),(".3,.18,7,R,bk,3,.06)",".3,.18,9,R,bk,4,.06)"),(".12,.05,5,R,bk,2,.2)",".12,.05,7,R,bk,3,.2)"),(".17,.1,5,R,bk,2,.1)",".17,.1,7,R,bk,3,.1)")])

# ---------------- ANÉIS INTERPOLADOS (para o cavalo e a vaca): entre dois anéis de um loft, k-1 anéis novos numa curva suave
# (Catmull-Rom na posição e nos raios); a cor continua pelo trecho de antes
rep("function loft(g,pts,n,col,o){",
"""function finoL(pts,k){if(pts.length<2||k<2)return pts;const N=pts.length,out=[];for(let i=0;i<N-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(N-1,i+2)];
    for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t,q=[];for(let c=0;c<5;c++)q.push(.5*((2*p1[c])+(-p0[c]+p2[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t2+(-p0[c]+3*p1[c]-3*p2[c]+p3[c])*t3));out.push(q)}}out.push(pts[N-1].slice());return out}
function loftF(g,pts,n,col,o,k){k=k||3;loft(g,finoL(pts,k),n,(kk,i)=>col(Math.min(pts.length-2,Math.floor(kk/k)),i),o)}
function loft(g,pts,n,col,o){""")
i,j=corpo('cavaloPecas');t=s[i:j]
import re
pares=[
 ("loft(g,[[0,1.4,-1.0,.1,.12],","loftF(g,[[0,1.4,-1.0,.1,.12],"),("[0,1.26,.96,.15,.22]],12,pelo,{caps:1});","[0,1.26,.96,.15,.22]],18,pelo,{caps:1});"),
 ("loft(g,[[0,1.24,.1,.44,.46],[0,1.24,.2,.44,.46]],12,","loft(g,[[0,1.24,.1,.44,.46],[0,1.24,.2,.44,.46]],18,"),
 ("loft(g,[[0,1.36,-.78,.43,.41],[0,1.36,-.7,.43,.41]],12,(k,i)=>i>2&&i<9?COURO:K(C[0],.95));","loft(g,[[0,1.36,-.78,.43,.41],[0,1.36,-.7,.43,.41]],18,(k,i)=>i>3&&i<14?COURO:K(C[0],.95));"),
 ("loft(g,[[0,-.05,-.08,.26,.35],[0,.2,.18,.22,.3],[0,.42,.4,.18,.23],[0,.6,.58,.14,.17]],10,pelo,{caps:1});","loftF(g,[[0,-.05,-.08,.26,.35],[0,.2,.18,.22,.3],[0,.42,.4,.18,.23],[0,.6,.58,.14,.17]],15,pelo,{caps:1});"),
 ("for(let i=0;i<9;i++){const t0=i/9,t1=(i+1)/9,","for(let i=0;i<16;i++){const t0=i/16,t1=(i+1)/16,"),
 ("for(let i=0;i<10;i++){const a0=2*Math.PI*i/10,a1=2*Math.PI*(i+1)/10,","for(let i=0;i<16;i++){const a0=2*Math.PI*i/16,a1=2*Math.PI*(i+1)/16,"),
 ("loft(g,[[0,.04,-.04,.12,.14],[0,-.08,.14,.12,.15],[0,-.24,.3,.1,.12],[0,-.38,.42,.085,.09],[0,-.44,.47,.06,.06]],8,pelo,{caps:1});","loftF(g,[[0,.04,-.04,.12,.14],[0,-.08,.14,.12,.15],[0,-.24,.3,.1,.12],[0,-.38,.42,.085,.09],[0,-.44,.47,.06,.06]],13,pelo,{caps:1});"),
 ("loft(g,[[0,-.2,.28,.115,.135],[0,-.17,.3,.115,.135]],8,()=>COURO);loft(g,[[0,.05,0,.13,.15],[0,.06,.03,.13,.15]],8,()=>COURO);","loft(g,[[0,-.2,.28,.115,.135],[0,-.17,.3,.115,.135]],13,()=>COURO);loft(g,[[0,.05,0,.13,.15],[0,.06,.03,.13,.15]],13,()=>COURO);"),
 ("const up=(pts,col)=>{const g=G();loft(g,pts,8,col,{caps:1});return g.out()}","const up=(pts,col)=>{const g=G();loftF(g,pts,12,col,{caps:1});return g.out()}"),
 ("low=(pts,hz)=>{const g=G();loft(g,pts,7,","low=(pts,hz)=>{const g=G();loftF(g,pts,10,"),
 ("[0,pts[3][1]-.04,pts[3][2]+.01,.13,.12]],8,","[0,pts[3][1]-.04,pts[3][2]+.01,.13,.12]],12,"),
 ("[0,-.92,-.14,.04,.03]],7,","[0,-.92,-.14,.04,.03]],10,"),
]
for a,b in pares:
    if t.count(a)!=1: sys.exit('p106_cen: cavalo, não achei: '+a[:80])
    t=t.replace(a,b)
# a cauda e a perna de baixo também com anéis interpolados
t=t.replace("{const g=G();loft(g,[[0,0,0,.07,.08],[0,-.12,-.12,.09,.09]","{const g=G();loftF(g,[[0,0,0,.07,.08],[0,-.12,-.12,.09,.09]")
s=s[:i]+t+s[j:]

# ---------------- A VACA (malhada), por anéis
rep("function cavaloPecas(o){",
"""// v106: VACA de pé, malhada (vermelha ou castanha e branco), de cabeça para +z, os cascos no chão (y=0). Por anéis, como o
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
function cavaloPecas(o){""")
rep("const api={janelaTabuas,","const api={vacaM,janelaTabuas,")
# a vaca dos estábulos passa a ser esta
rep("const vaca=(x,z,ry,sd)=>g.at(x,0,z,ry,()=>{const C=[HEX(0x6a4630),HEX(0x5a3a28),HEX(0x7a5a3e)][sd%3],B=HEX(0xd6cec0),CH=HEX(0x2a2420);",
    "const vaca=(x,z,ry,sd)=>g.at(x,0,z,ry,()=>vacaM(g,sd+1)),vaca0=(x,z,ry,sd)=>g.at(x,0,z,ry,()=>{const C=[HEX(0x6a4630),HEX(0x5a3a28),HEX(0x7a5a3e)][sd%3],B=HEX(0xd6cec0),CH=HEX(0x2a2420);")
open('boneco/cenario.js','w',encoding='utf-8').write(s)
print('p106_cen: ok')
