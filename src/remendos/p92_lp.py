# v92 (em boneco/lowpoly.js; cada parte só entra uma vez): O CABELO NÃO APARECE ATRAVÉS DO CHAPÉU.
# 1) Com chapéu, o cabelo de cima da cabeça era só achatado contra a parede de dentro da barretina (ou do bicorne) e ficava a
#    milímetros dela: nas costuras e quinas do chapéu ele aparecia em pontinhos da cor do cabelo (o testador viu no jogo). Agora,
#    com chapéu, o cabelo que fica todo dentro dele (acima da aba) não se faz: só fica o que desce por baixo da aba (costeletas,
#    nuca, o comprido)
# 2) O bicorne tinha uma fresta no alto, entre as duas abas (dava para ver através dele): um debrum no meio a fecha
import sys
f='boneco/lowpoly.js';s=open(f,encoding='utf-8').read();n=0
if 'v92: com chapéu, o cabelo todo dentro dele' not in s:
  a=("  for(let i=0;i<n;i++){const A=G[i],Bc=G[(i+1)%n];\n    S.tri(topO,A[0].o,Bc[0].o,w,w,w,shade(.1),O);\n"
     "    for(let j=0;j<NR-1;j++){const ph=(A[j].ph+A[j+1].ph)/2,dk=A[j].part||Bc[j].part?.62:1;S.tri(A[j].o,A[j+1].o,Bc[j+1].o,w,w,w,shade(ph,dk),O);S.tri(A[j].o,Bc[j+1].o,Bc[j].o,w,w,w,shade(ph,dk),O)}")
  b=("  // v92: com chapéu, o cabelo todo dentro dele (os três cantos acima da aba) não se faz: nas costuras do chapéu ele aparecia\n"
     "  const T3=(a,b,c,col,o)=>{if(hat&&a[1]>yb+.003&&b[1]>yb+.003&&c[1]>yb+.003)return;S.tri(a,b,c,w,w,w,col,o)};\n"
     "  for(let i=0;i<n;i++){const A=G[i],Bc=G[(i+1)%n];\n    T3(topO,A[0].o,Bc[0].o,shade(.1),O);\n"
     "    for(let j=0;j<NR-1;j++){const ph=(A[j].ph+A[j+1].ph)/2,dk=A[j].part||Bc[j].part?.62:1;T3(A[j].o,A[j+1].o,Bc[j+1].o,shade(ph,dk),O);T3(A[j].o,Bc[j+1].o,Bc[j].o,shade(ph,dk),O)}")
  if s.count(a)!=1: sys.exit('p92_lp: não achei o laço do cabelo')
  s=s.replace(a,b);n+=1
if 'v92: debrum do meio do bicorne' not in s:
  a="  // borlas douradas nas pontas\n  for(const sx of [1,-1]){const c=[sx*(XW-.004),yBot(XW)+.004,zc];"
  b=("  // v92: debrum do meio do bicorne: as duas abas não se encontravam no alto (ficava uma fresta que deixava ver através)\n"
     "  {const C=[];for(let i=0;i<=NX;i++){const x=-XW+2*XW*i/NX;C.push([x,yAt(x,1),zc])}pathLoft(M,C,()=>[.0048,.0052],4,w,ED,[0,1,0])}\n"+a)
  if s.count(a)!=1: sys.exit('p92_lp: não achei as borlas do bicorne')
  s=s.replace(a,b);n+=1
open(f,'w',encoding='utf-8').write(s);print('lp v92 ok' if n else 'p92_lp: já aplicado')
