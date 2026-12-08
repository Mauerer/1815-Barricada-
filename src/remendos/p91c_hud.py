# v91c (uma vez só, na folha do HUD hud/hud_px.css): o cartão do estado-maior passa a ser uma flâmula (classe "pel", como a dos
# pelotões); na fala do tutorial sobre os pelotões ele não pisca
import sys
f='hud/hud_px.css';s=open(f,encoding='utf-8').read()
if 'button.pel:not(.est)' in s: sys.exit('p91c_hud: já aplicado')
a='body[data-tut="pel"] #kros button.pel,'
if s.count(a)!=1: sys.exit('p91c_hud: esperava 1, achei %d'%s.count(a))
s=s.replace(a,'body[data-tut="pel"] #kros button.pel:not(.est),')
open(f,'w',encoding='utf-8').write(s);print('hud v91c ok')
