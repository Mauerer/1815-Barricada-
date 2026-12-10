# v102: roda o p98_page.py e aplica por cima: na mira da ordem, o pelotão escolhido mostra a largura dele (desde a v102 cada pelotão
# tem a largura dos seus homens na linha; antes todos tinham a do maior)
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p98_page.py'): sys.exit('p102_page: o p98_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p102_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
rep("if(S.sel>=0)return S.secW();","if(S.sel>=0)return S.secW(S.sel);")
open('boneco/camp_page.js','w',encoding='utf-8').write(s)
print('p102_page: ok')
