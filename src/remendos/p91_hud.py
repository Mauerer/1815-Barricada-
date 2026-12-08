# v91b (uma vez só, na folha do HUD hud/hud_px.css, que o injeta.py põe na página a cada montagem): na fala do tutorial sobre as
# carroças só o cartão delas pisca; o do machado e o novo do estado-maior, que também são da classe "com", não. (A v89c tinha feito
# isso na página, mas a montagem seguinte repôs a folha e o machado voltou a piscar)
import sys
f='hud/hud_px.css';s=open(f,encoding='utf-8').read()
if 'button.com:not(.pio):not(.est)' in s: sys.exit('p91_hud: já aplicado')
a='body[data-tut="com"] #kros button.com,'
if s.count(a)!=1: sys.exit('p91_hud: esperava 1, achei %d'%s.count(a))
s=s.replace(a,'body[data-tut="com"] #kros button.com:not(.pio):not(.est),')
open(f,'w',encoding='utf-8').write(s);print('hud v91b ok')
