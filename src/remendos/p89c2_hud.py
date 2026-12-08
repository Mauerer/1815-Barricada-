# v89c (uma vez só, no molde): com a ficha de um homem aberta (ela cobre a esquerda da tela), os recados descem para a direita,
# no vão entre a coluna de cima e a grade das ordens, em vez de ficarem meio escondidos atrás da ficha
import sys
f='barricada.html';s=open(f,encoding='utf-8').read()
if 'v89c: com a ficha' in s: sys.exit('p89c2_hud: já aplicado')
i=s.find('/* v89b: o rótulo de espera da oficina')
if i<0: sys.exit('p89c2_hud: sem a âncora')
css='/* v89c: com a ficha de um homem aberta, os recados vão para a direita, abaixo da coluna de cima */\nhtml body.camp.kfull:has(#kcard:not([hidden])) .phase{left:68.5%;top:calc(var(--px,2px)*92);max-width:58%}\n'
s=s[:i]+css+s[i:]
open(f,'w',encoding='utf-8').write(s);print('ok')
