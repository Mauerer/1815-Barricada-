# v95 (uma vez só): a área de toque das bandeirinhas dos pelotões e da companhia não desce mais sobre os homens (só para os lados e
# para cima), e o mastro delas não conta como toque. Cada troca confere se já foi feita
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
def troca(arq,a,b,marca):
    s=open(arq,encoding='utf-8').read()
    if marca in s: print('já feito:',arq,marca[:40]);return
    if s.count(a)!=1: sys.exit('p95_hud: %s: esperava 1, achei %d: %s'%(arq,s.count(a),a[:80]))
    open(arq,'w',encoding='utf-8').write(s.replace(a,b));print('ok:',arq,marca[:40])
troca('barricada.html','#kbad button::before{content:"";position:absolute;inset:-8px}','#kbad button::before{content:"";position:absolute;inset:-8px -8px 0}#kbad button::after{pointer-events:none}','inset:-8px -8px 0}')
troca('hud/hud_px.css','html #kbad button.cia::before{background:none;inset:calc(var(--px)*-4)}','html #kbad button.cia::before{background:none;inset:calc(var(--px)*-4) calc(var(--px)*-4) 0}','inset:calc(var(--px)*-4) calc(var(--px)*-4) 0}')
