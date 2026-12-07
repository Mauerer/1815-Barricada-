# v89b (uma vez só, no molde barricada.html e em i18n/ui_en.py): o painel Como jogar na letra do HUD, em duas colunas que cabem
# na tela, com textos curtos; a marca do rótulo "Esculpindo os modelos…" (da oficina) some na campanha e no menu; a tela de
# carregamento entra no mesmo instante em que se escolhe a campanha; os destaques do tutorial para Escolher, o machado e a Ajuda
import sys,re
f='barricada.html';s=open(f,encoding='utf-8').read()
if 'v89b: o painel' in s: sys.exit('p89b_hud: já aplicado')
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p89b_hud: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
i=s.find('#kajuda{position:absolute');j=s.find('\n',s.find('#kajuda button{',i))
if i<0 or j<0: sys.exit('p89b_hud: sem o estilo do painel')
s=s[:i]+'''/* v89b: o painel Como jogar na letra do HUD, em duas colunas; um toque em qualquer lugar fecha */
#kajuda{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:65;box-sizing:border-box;width:min(96%,calc(var(--ps,2px)*440));max-height:94%;overflow:auto;background:#1c130cf6;border:var(--px,2px) solid #c9a85a;box-shadow:0 0 0 var(--px,2px) #000,0 calc(var(--px,2px)*3) 0 #0008;padding:calc(var(--px,2px)*4) calc(var(--px,2px)*6) calc(var(--px,2px)*3);color:#f2e2b4;font-family:"Barricada Px",monospace;font-size:calc(var(--ps,2px)*7);line-height:calc(var(--ps,2px)*9);text-align:left;cursor:pointer;-webkit-font-smoothing:none;font-synthesis:none;letter-spacing:0;image-rendering:pixelated}
#kajuda[hidden]{display:none}
#kajuda h2{margin:0 0 calc(var(--px,2px)*3);font-family:inherit;font-size:calc(var(--ps,2px)*10);line-height:1.1;color:#ffe9a8;font-weight:normal}
#kajuda ul{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;column-gap:calc(var(--px,2px)*8);row-gap:calc(var(--px,2px)*2)}
#kajuda li{padding-left:calc(var(--px,2px)*5);position:relative}
#kajuda li::before{content:"";position:absolute;left:0;top:calc(var(--ps,2px)*3);width:calc(var(--px,2px)*2);height:calc(var(--px,2px)*2);background:#c9a85a}
#kajuda button{display:block;margin:calc(var(--px,2px)*3) auto 0;font-family:inherit;font-size:calc(var(--ps,2px)*8);color:#1c130c;background:#e8c860;border:0;padding:calc(var(--px,2px)*1) calc(var(--px,2px)*10);cursor:pointer}
/* v89b: o rótulo de espera da oficina de modelos não aparece na campanha nem no menu; os destaques novos do tutorial */
html body.camp #busy,html body.menu #busy{display:none!important}
body[data-tut="esc"] #k-esc,body[data-tut="pio"] #kros button.pio,body[data-tut="aju"] #k-ajuda{animation:ktut 1s steps(1,end) infinite}'''+s[j:]
N=[("Toque no chão: a companhia marcha para lá (ou só o pelotão ou o homem escolhido).","Tap the ground: the company marches there (or only the chosen platoon or man)."),
   ("Segure e arraste: para onde a formação olha. A seta mostra a largura dela.","Hold and drag: where the formation faces. The arrow shows its width."),
   ("Cartões embaixo, à esquerda: a companhia, os pelotões, as carroças e o machado (os pioneiros).","Cards at the bottom left: the company, the platoons, the wagons and the axe (the pioneers)."),
   ("Escolher, no alto: arraste um quadro em volta de um grupo para mandar só nele.","Select, at the top: drag a box around a group to command only them."),
   ("Embaixo, à direita: a formação (linha, coluna, quadrado, fileiras) e as ordens (fogo, correr, parar, reunir, ocupar).","Bottom right: the formation (line, column, square, ranks) and the orders (fire, run, halt, rally, occupy)."),
   ("Obras: na ficha do pioneiro, escolha barricada, parapeito ou estacas; segure o dedo no lugar e arraste para a direção. Gastam suprimentos.","Works: on the pioneer's card, pick barricade, breastwork or stakes; hold your finger on the spot and drag to its facing. They cost supplies."),
   ("Tábuas: escolha Tábuas e toque na casa. Quem está dentro atira pelas frestas.","Boards: pick Boards and tap the house. The men inside fire through the gaps."),
   ("Muro alto: ninguém atira por cima, só por seteiras, portões e janelas.","High wall: nobody fires over it, only through loopholes, gates and windows."),
   ("Ferido: toque num soldado e depois no ferido; ele o leva ao cirurgião.","Wounded: tap a soldier, then the wounded man; he takes him to the surgeon."),
   ("Carroças: toque numa para tirar cartuchos.","Wagons: tap one to take cartridges."),
   ("Dois dedos aproximam e afastam a vista. De perto, os prédios ficam transparentes.",None),
   ("Hougoumont: feche com barricadas o portão norte e a brecha da sebe antes da horda. À noite vê-se menos.","Hougoumont: barricade the north gate and the hedge gap before the horde. At night you see less."),
   ("A marcha acaba se o capitão cair.",None)]
i=s.find('<div id="kajuda"');a=s.find('<ul>',i);b=s.find('</ul>',a)
if i<0 or a<0 or b<0: sys.exit('p89b_hud: sem a lista do painel')
s=s[:a]+'<ul>'+''.join('<li>'+x[0]+'</li>' for x in N)+s[b:]
rep('<button id="kajuda-ok">Entendi</button>','<button id="kajuda-ok">Entendi</button>')
rep("if(tab==='campanha'&&!kS)busyDo(kStart)}","if(tab==='campanha'&&!kS){if(typeof kLoadShow==='function')kLoadShow();busyDo(kStart)}}")
s=s.replace('/* v89b: o painel Como jogar','/* v89b: o painel Como jogar',1)
open(f,'w',encoding='utf-8').write(s)
f='i18n/ui_en.py';t=open(f,encoding='utf-8').read()
a="('Nova marcha', 'New march'),"
if t.count(a)!=1: sys.exit('p89b_hud: ui_en sem a âncora')
t=t.replace(a,a+' '+' '.join('(%r, %r),'%x for x in N if x[1]))
open(f,'w',encoding='utf-8').write(t);print('hud v89b ok')
