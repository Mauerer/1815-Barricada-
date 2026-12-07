# v89: a janela do mundo pode mudar de tamanho no meio da campanha (a de Hougoumont é maior). As grades da simulação (vizinhos,
# obstáculos, navegação) nascem do tamanho maior (o.halfMax); HALF passa a ser o tamanho da janela de agora, e janela() troca-o.
# Lê boneco/camp_sim.js.v88 e escreve boneco/camp_sim.js
import sys
s=open('boneco/camp_sim.js.v88',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p89_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
rep("const HALF=o.half||150,GN=Math.ceil(2*(HALF+12)/CELL),G0=-(HALF+12),","let HALF=o.half||150;const HM=Math.max(HALF,o.halfMax||0),GN=Math.ceil(2*(HM+12)/CELL),G0=-(HM+12),")
rep("const ON=Math.ceil(2*(HALF+60)/OC),O0=-(HALF+60),","const ON=Math.ceil(2*(HM+60)/OC),O0=-(HM+60),")
rep("NN=Math.ceil(2*(HALF+12)/NC),N0=-(HALF+12),","NN=Math.ceil(2*(HM+12)/NC),N0=-(HM+12),")
rep("S.janela=function(dx,dz,ob,casas){","S.janela=function(dx,dz,ob,casas,half){if(half&&half<=HM){HALF=half;S.HALF=half}")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s);print('sim v89 ok',len(s))
