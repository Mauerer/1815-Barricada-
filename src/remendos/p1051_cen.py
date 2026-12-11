# v105.1: roda o p105_cen.py e aplica por cima O RECHEIO DOS CELEIROS E ESTÁBULOS DE HOUGOUMONT (o cenário).
# Os cinco prédios que viraram casas na v105 tinham por dentro o recheio de qualquer celeiro (dois montes de feno numa ponta, quatro
# sacos, uma caixa e um barril na outra, a viga com dois esteios): vazios para o tamanho deles. Agora cada um tem o seu (o.tipo),
# desenhado pela função interiorHG (rel/interior1051.js): o celeiro grande (a eira de tábuas, o feno até o alto, o jirau com a
# escada, os feixes de trigo, a carroça de feno, os sacos, os barris, o arado, as ferramentas), as estrebarias (as baias dos
# cavalos com a manjedoura e a grade do feno, as selas e os arreios), os dois estábulos das vacas (a manjedoura corrida de pedra,
# as divisórias baixas, a vala do estrume, o banquinho e os baldes) e a estrebaria e escritório (a escrivaninha com o livro de
# contas, a cadeira, o armário, a arca, a prateleira e os arreios). Os corredores ao longo das paredes compridas e os vãos das
# portas ficam livres, e a casa sai marcada (corr) para a simulação levar os homens por eles (veja o p1051_sim).
# Os celeiros do resto da campanha (sem tipo) continuam com o recheio de antes.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p105_cen.py'): sys.exit('p1051_cen: o p105_cen falhou')
s=open('boneco/cenario.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p1051_cen: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

rep("  copa(g,[x0+2.2,.5,z0+1.6],[2.0,1.5,1.5],PAL2[2],5,{jit:.3,hi:PAL2[1]});",
    "  if(o.casa&&o.tipo)interiorHG(g,o,L,D,h,E,x0,x1,z0,z1);else{copa(g,[x0+2.2,.5,z0+1.6],[2.0,1.5,1.5],PAL2[2],5,{jit:.3,hi:PAL2[1]});")
rep("for(const x of [-L/4,L/4])viga(g,[x,0,0],[x,2.5,0],.18,.18,MADF[1]);if(o.casa){",
    "for(const x of [-L/4,L/4])viga(g,[x,0,0],[x,2.5,0],.18,.18,MADF[1])}if(o.casa){")
rep("return {L,D,h,yr,E,portas:[[0,.5,3.0],[0,(L/2+3.1)/L,.94]],PL:",
    "return {L,D,h,yr,E,corr:o.tipo?1:0,portas:[[0,.5,3.0],[0,(L/2+3.1)/L,.94]],PL:")
# o recheio, logo antes da capela
rep("// ---------- CAPELA: nave de tijolo",open('rel/interior1051.js',encoding='utf-8').read().rstrip()+"\n// ---------- CAPELA: nave de tijolo")
# o tipo de cada prédio
rep("const cel=(Lc,Dc,Hc,sp)=>(g,r)=>celeiroF(g,{L:Lc,D:Dc,H:Hc,mat:'telha',cor:CAL3,casa:1,semPortinha:sp},r);",
    "const cel=(Lc,Dc,Hc,sp,tp)=>(g,r)=>celeiroF(g,{L:Lc,D:Dc,H:Hc,mat:'telha',cor:CAL3,casa:1,semPortinha:sp,tipo:tp},r);")
rep("cel(9,6,3)","cel(9,6,3,0,'escritorio')")
rep("cel(22,6.6,3)","cel(22,6.6,3,0,'cavalos')")
rep("cel(31,11.6,5.2)","cel(31,11.6,5.2,0,'celeiro')")
rep("cel(16.8,6.8,4,1)","cel(16.8,6.8,4,1,'vacas')")
rep("cel(13.2,6.4,3.4)","cel(13.2,6.4,3.4,0,'vacas')")
# a marca dos corredores vai para a casa (e daí para a simulação)
rep("H.andar=0;H.L=m.L;H.D=m.D;H.E=m.E||.3;H.h=m.h;H.roof=gr.out();","H.andar=0;H.L=m.L;H.D=m.D;H.E=m.E||.3;H.h=m.h;H.corr=m.corr?1:0;H.roof=gr.out();")
open('boneco/cenario.js','w',encoding='utf-8').write(s)
print('p1051_cen: ok')
