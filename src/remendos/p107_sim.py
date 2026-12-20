# v107: roda o p1051_sim.py e aplica por cima OS CONSERTOS DE HOUGOUMONT (a simulação).
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p1051_sim.py'): sys.exit('p107_sim: o p1051_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p107_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
SO=os.environ.get('SO_MEDE')
# 0) a medição (só com S.dbgM ligado pelo teste): cada golpe de infectado em soldado (1) e cada golpe de soldado em infectado (2)
rep("  function hurt(i,zi){const C=CLS[S.kind[i]],",
    "  function hurt(i,zi){if(S.dbgM)S.dbgM.push([1,S.zx[zi],S.zz[zi],S.sx[i],S.sz[i],S.zin[zi],S.sin[i],S.sup[i]]);const C=CLS[S.kind[i]],")
rep("        if(zi>=0){if(st===S_LOAD)S.slt[i]=S.st[i];S.ss[i]=S_MELEE;S.st[i]=0;S.stg[i]=zi;",
    "        if(zi>=0){if(S.dbgM)S.dbgM.push([2,S.zx[zi],S.zz[zi],S.sx[i],S.sz[i],S.zin[zi],S.sin[i],S.sup[i]]);if(st===S_LOAD)S.slt[i]=S.st[i];S.ss[i]=S_MELEE;S.st[i]=0;S.stg[i]=zi;")
if not SO:
    exec(open('rel/p107_sim_b.py',encoding='utf-8').read())
open('boneco/camp_sim.js','w',encoding='utf-8').write(s)
print('p107_sim: ok')
