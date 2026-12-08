# v90: A IA DOS SOLDADOS, AUDITADA (rel/tia90.js) E CORRIGIDA. Roda o p89_sim.py (que refaz boneco/camp_sim.js a partir da v88) e
# aplica por cima as correções da v90
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p89_sim.py'): sys.exit('p90_sim: o p89_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p90_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
# (1) AMEAÇA DE QUALQUER LADO. O homem em formação só atirava num leque de 60 graus para a frente da vaga; o infectado que vinha
# pelo flanco ou por trás só era visto a 6 m (na auditoria, 180 a 270 homens-segundo parados, carregados, com infectado a menos de
# 14 m). Sem alvo à frente, ele vira e atira em quem vem a até 14 m, de qualquer lado
rep("if(t===-1&&fr&&!gar){t=nearestZA(S.sx[i],S.sz[i],S._zth<=3&&C.gun===1?Math.min(range,S.srif[i]?26:13):range,S.sown[i]||K!==K_FUZ||S.sal[i]>0?S.sf[i]:S.slf[i],S.sown[i]||K!==K_FUZ||S.sal[i]>0?PI:1.05);if(t>=0)ZAIM[t]++}",
    "if(t===-1&&fr&&!gar){t=nearestZA(S.sx[i],S.sz[i],S._zth<=3&&C.gun===1?Math.min(range,S.srif[i]?26:13):range,S.sown[i]||K!==K_FUZ||S.sal[i]>0?S.sf[i]:S.slf[i],S.sown[i]||K!==K_FUZ||S.sal[i]>0?PI:1.05);\n"
    "                if(t<0&&!(S.sown[i]||K!==K_FUZ||S.sal[i]>0))t=nearestZA(S.sx[i],S.sz[i],Math.min(range,14),S.sf[i],PI);if(t>=0)ZAIM[t]++}")
# (2) RECARREGAR QUANDO DÁ. A conta do tempo de chegada olhava todo infectado em perseguição a até 18 m, mesmo o que ia atrás de
# outro homem do lado de lá: com uma horda por perto ninguém recarregava e a linha ficava em guarda, de mosquete vazio. Agora conta
# o que vem para ele ou para quem está a até 4 m dele, e qualquer um a até 6 m
rep("const dx=S.zx[i]-x,dz=S.zz[i]-z,d=Math.sqrt(dx*dx+dz*dz);if(S.ztg[i]<=-100&&d>4)continue;const t=Math.max(0,d-1.4)",
    "const dx=S.zx[i]-x,dz=S.zz[i]-z,d=Math.sqrt(dx*dx+dz*dz);if(S.ztg[i]<=-100&&d>4)continue;if(d>6){const tg=S.ztg[i];if(tg>=0){const ex=S.sx[tg]-x,ez=S.sz[tg]-z;if(ex*ex+ez*ez>16)continue}else continue}const t=Math.max(0,d-1.4)")
# (3) ISOLADO, ANALISA E RECUA. Sozinho e longe da companhia, ele só corria para os colegas com o medo alto; o de nervo firme ficava
# e era cercado por seis infectados. Agora qualquer um recua para os colegas quando está em menor número: quatro ou mais a até
# 9 m, ou três com o mosquete descarregado, contando só os que chegam nele (o infectado do outro lado do muro não conta: o homem
# no muro de Hougoumont fica no posto). O medo continua a decidir os outros casos
rep("if(!enc&&!S.sfg[i]&&K!==K_CAP&&c5<=1&&(n3>=1||n9>=3)&&S.sme[i]>.3+.35*S.tne[i]&&",
    "if(!enc&&!S.sfg[i]&&K!==K_CAP&&c5<=1&&(n3>=1||n9>=3)&&(S.sme[i]>.3+.35*S.tne[i]||(n9>=3&&apertado(i,x,z)))&&")
rep("  // PULAR a cerca (fácil) ou o muro (difícil) que barra o caminho,",
    "  // v90: em menor número de verdade? Conta os infectados a até 9 m que chegam nele (sem muro, sebe ou casa no meio)\n"
    "  function apertado(i,x,z){let n=0;const r=Math.ceil(9/CELL),gx=((x-G0)/CELL)|0,gz=((z-G0)/CELL)|0,hi=S.sin[i];\n"
    "    for(let a=Math.max(0,gz-r);a<=Math.min(GN-1,gz+r);a++)for(let b=Math.max(0,gx-r);b<=Math.min(GN-1,gx+r);b++)for(let q=head[a*GN+b];q>=0;q=next[q]){if(S.zs[q]>=Z_DYING||(S.zin[q]&&S.zin[q]!==hi))continue;\n"
    "      const dx=S.zx[q]-x,dz=S.zz[q]-z;if(dx*dx+dz*dz<81&&!muroEntre(x,z,S.zx[q],S.zz[q]))n++}return n>=4||(n>=3&&!S.sld[i])}\n"
    "  // PULAR a cerca (fácil) ou o muro (difícil) que barra o caminho,")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s);print('sim v90 ok',len(s))
