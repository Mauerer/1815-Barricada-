# v92: roda o p91_sim.py (que refaz boneco/camp_sim.js a partir da v88 com as correções da v89, v90 e v91) e aplica por cima as
# da v92: o golpe de corpo a corpo vira um acontecimento (59: x, z, quem bateu), para o jogo tocar o grito de esforço de quem bate
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p91_sim.py'): sys.exit('p92_sim: o p91_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p92_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
rep("if(st===S_MELEE){const t0=S.st[i];S.st[i]+=dt*bm;if(t0<.45&&S.st[i]>=.45){const zi=S.stg[i];",
    "if(st===S_MELEE){const t0=S.st[i];S.st[i]+=dt*bm;if(t0<.45&&S.st[i]>=.45){const zi=S.stg[i];S.events.push([59,S.sx[i],S.sz[i],i]);")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s);print('sim v92 ok',len(s))
