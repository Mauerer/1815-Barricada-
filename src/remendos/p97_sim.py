# v97: roda o p93_sim.py (que refaz boneco/camp_sim.js até a v93) e aplica por cima a da v97: o infectado morto numa finalização
# cai no ritmo da cena (sem a morte apressada de quem está no meio do aperto), para o golpe no chão e o sangue dele caírem no
# lugar e na hora em que o corpo está
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p93_sim.py'): sys.exit('p97_sim: o p93_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p97_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
rep("if(t0<F[2]&&S.st[i]>=F[2]&&zi>=0&&S.zs[zi]===Z_FIN&&S.ztg[zi]===i)killZ(zi,1,i,F[3]);",
    "if(t0<F[2]&&S.st[i]>=F[2]&&zi>=0&&S.zs[zi]===Z_FIN&&S.ztg[zi]===i){killZ(zi,1,i,F[3]);S.zq[zi]=0}")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s)
print('p97_sim: ok')
