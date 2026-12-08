# v91b (uma vez só, no molde barricada.html): na tela cheia, o quadro do grupo escolhido ("Estado-maior · 7 homens" e "Voltar à
# fila") ficava no meio de baixo, por cima dos cartões e da grade das ordens. Agora fica logo acima dos cartões, à esquerda
import sys
f='barricada.html';s=open(f,encoding='utf-8').read()
if 'v91b: o quadro do grupo' in s: sys.exit('p91b_hud: já aplicado')
i=s.find('/* v89b: o rótulo de espera da oficina')
if i<0: sys.exit('p91b_hud: sem a âncora')
css=('/* v91b: o quadro do grupo escolhido logo acima dos cartões, à esquerda (no meio de baixo cobria os cartões e as ordens) */\n'
     'html body.kfull.kfull.kfull #kgrp.kfs{left:calc(var(--px,2px)*2 + var(--sa-left,env(safe-area-inset-left,0px)));right:auto;transform:none;'
     'bottom:calc(var(--px,2px)*36 + var(--sa-bottom,env(safe-area-inset-bottom,0px)))}\n')
s=s[:i]+css+s[i:]
open(f,'w',encoding='utf-8').write(s);print('hud v91b ok')
