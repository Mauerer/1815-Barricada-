# v105.1: roda o p105_page.py e aplica por cima a passagem da marca dos CORREDORES (corr) das casas do cenário para a simulação
# (o pacote que o gerador do mundo manda para a página só leva os campos que lista).
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p105_page.py'): sys.exit('p1051_page: o p105_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p1051_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

rep("andar:c.andar,esc:c.esc,piso:c.piso?","andar:c.andar,esc:c.esc,corr:c.corr||0,piso:c.piso?")
open('boneco/camp_page.js','w',encoding='utf-8').write(s)
print('p1051_page: ok')
