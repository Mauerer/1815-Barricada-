# v96 (uma vez só): a marcação nova no barricada.html ("Como jogar" com a lista de assuntos e o vídeo; o botão "Ver como" na caixa
# de fala) e o estilo da mãozinha, do novo "Como jogar", do "Ver como" e das piscadas novas do tutorial (formação e fogo) no
# hud/hud_px.css; as traduções novas no i18n/ui_en.py. Cada troca confere se já foi feita
import os,sys,re
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
def troca(arq,a,b,marca,regex=False):
    s=open(arq,encoding='utf-8').read()
    if marca in s: print('já feito:',arq,marca[:40]);return
    if regex:
        m=re.findall(a,s,flags=re.S)
        if len(m)!=1: sys.exit('p96_hud: %s: esperava 1, achei %d: %s'%(arq,len(m),a[:80]))
        s=re.sub(a,lambda _:b,s,flags=re.S)
    else:
        if s.count(a)!=1: sys.exit('p96_hud: %s: esperava 1, achei %d: %s'%(arq,s.count(a),a[:80]))
        s=s.replace(a,b)
    open(arq,'w',encoding='utf-8').write(s);print('ok:',arq,marca[:40])
H='barricada.html'
troca(H,r'<div id="kajuda" hidden role="dialog" aria-labelledby="kajuda-t"><h2 id="kajuda-t">Como jogar</h2><ul>.*?</ul><button id="kajuda-ok">Entendi</button></div>',
  '<div id="kajuda" hidden role="dialog" aria-labelledby="kajuda-t"><div class="kaj-top"><h2 id="kajuda-t">Como jogar</h2><button id="kajuda-ok" type="button">Entendi</button></div>'
  '<div class="kaj-in"><nav id="kaj-l" aria-label="Assuntos"></nav><div id="kaj-v"><div class="kaj-tela"><video id="kaj-vid" muted loop playsinline autoplay preload="auto"></video>'
  '<span class="kaj-erro">Vídeo indisponível nesta versão</span></div><p id="kaj-txt" data-noi18n></p></div></div></div>','id="kaj-l"',regex=True)
troca(H,'<button id="kd-pula" type="button" hidden>Pular</button></div>','<button id="kd-pula" type="button" hidden>Pular</button><button id="kd-ver" type="button" hidden>Ver como</button></div>','id="kd-ver"')
CSS='''/* v96: a mãozinha do tutorial (a figura vem do jogo), a onda do toque, o anel de segurar, a seta do arrastar e o quadro de Escolher */
#kmao{position:fixed;inset:0;z-index:63;pointer-events:none;overflow:hidden}
#kmao[hidden],body:not(.camp) #kmao{display:none!important}
#kmao svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}
#kmao .km-ln{fill:none;stroke:#f6e9c8;stroke-width:calc(var(--px)*1.5);stroke-dasharray:calc(var(--px)*4) calc(var(--px)*3);stroke-linecap:square;filter:drop-shadow(var(--px) var(--px) 0 #000a)}
#kmao .km-ar{fill:#f6e9c8;stroke:#1d140c;stroke-width:1.5;filter:drop-shadow(var(--px) var(--px) 0 #000a)}
#kmao .km-qd{fill:#f6e9c822;stroke:#f6e9c8;stroke-width:calc(var(--px)*1);stroke-dasharray:calc(var(--px)*3) calc(var(--px)*2)}
#kmao .km-d{position:absolute;left:0;top:0;width:calc(var(--px)*25.5);height:calc(var(--px)*25.5);background:0 0/100% 100% no-repeat;image-rendering:pixelated;transform-origin:33% 4%;will-change:transform,opacity}
#kmao .km-on,#kmao .km-hd{position:absolute;left:0;top:0;width:0;height:0;box-sizing:border-box;border-radius:50%;opacity:0;will-change:transform,opacity}
#kmao .km-on{border:calc(var(--px)*1.5) solid #f6e9c8;box-shadow:0 0 0 var(--px) #1d140c99,inset 0 0 0 var(--px) #1d140c66}
#kmao .km-hd{border:calc(var(--px)*1.5) dashed #e3bd5e;box-shadow:0 0 0 var(--px) #1d140c99}
#kmao .km-t{position:absolute;left:0;top:0;font-family:"Barricada Px",monospace;font-weight:400;font-size:calc(var(--ps)*8);line-height:calc(var(--ps)*10);padding:0 calc(var(--px)*2);color:#f6e9c8;background:#1d140ce6;box-shadow:0 0 0 var(--px) #e3bd5e88;white-space:nowrap;-webkit-font-smoothing:none}
/* v96: "Como jogar": a lista de assuntos à esquerda, o vídeo e a explicação à direita; fecha só no Entendi */
#kajuda{position:fixed;z-index:72;display:flex;flex-direction:column;gap:calc(var(--px)*3);width:min(97vw,calc(var(--px)*430));max-height:96vh;overflow:hidden}
#kajuda[hidden]{display:none}
#kajuda .kaj-top{display:flex;align-items:center;justify-content:space-between;gap:calc(var(--px)*4)}
#kajuda .kaj-top h2{margin:0}
#kajuda #kajuda-ok{margin:0}
#kajuda .kaj-in{display:flex;gap:calc(var(--px)*4);min-height:0;flex:1 1 auto}
#kaj-l{display:flex;flex-direction:column;gap:calc(var(--px)*1.5);flex:0 0 calc(var(--px)*92);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-right:calc(var(--px)*1)}
#kaj-l button{display:block;margin:0;text-align:left;font-family:inherit;font-size:calc(var(--ps,2px)*8);line-height:1.15;color:#e8d9b8;background:#2c2015;border:0;box-shadow:inset 0 0 0 var(--px) #c9a85a55;padding:calc(var(--px)*2) calc(var(--px)*3);cursor:pointer}
#kaj-l button[aria-pressed="true"]{color:#1c130c;background:#e8c860;box-shadow:none}
#kaj-v{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:calc(var(--px)*2)}
#kaj-v .kaj-tela{position:relative;width:100%;aspect-ratio:915/412;background:#0b0907;box-shadow:0 0 0 var(--px) #c9a85a99;max-height:62vh}
#kaj-vid{display:block;width:100%;height:100%;object-fit:contain;background:#0b0907}
#kaj-v .kaj-erro{display:none;position:absolute;inset:0;align-items:center;justify-content:center;text-align:center;color:#c9b991;font-size:calc(var(--ps,2px)*8);padding:calc(var(--px)*6)}
#kaj-v.erro .kaj-erro{display:flex}#kaj-v.erro #kaj-vid{visibility:hidden}
#kaj-v.sem .kaj-tela{display:none}
#kaj-txt{margin:0;font-size:calc(var(--ps,2px)*8);line-height:1.3;color:#e8d9b8}
/* v96: o "Ver como", uma aba pendurada embaixo da caixa de fala do capitão, à direita */
#kd-ver{position:absolute;right:calc(var(--px)*2);top:calc(100% + var(--px)*5);margin:0;min-height:0;border:0;border-radius:0;border-style:solid;border-width:calc(var(--px)*4);border-image:var(--k-bt) 4 fill/calc(var(--px)*4) round;background:none;padding:0 calc(var(--px)*2);font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*10);color:#ffe9a8;text-shadow:var(--ps) var(--ps) 0 #120b06;cursor:pointer}
#kd-ver[hidden]{display:none}
/* v96: o aviso do alto não segura o toque (o dedo passa para o jogo embaixo dele) */
html body.camp .phase{pointer-events:none}
/* v96: as piscadas novas do tutorial (a formação e o Fogo) */
body[data-tut="forma"] #kform button[data-f="quadrado"],body[data-tut="forma"] #kform button[data-f="coluna"],body[data-tut="fogo"] #k-fogo{animation:ktut 1s steps(1,end) infinite}
'''
troca('hud/hud_px.css','/* ===== fim v62 HUD ===== */',CSS+'/* ===== fim v62 HUD ===== */','v96: a mãozinha do tutorial')
U='i18n/ui_en.py'
troca(U,"""    ('Livro da Companhia', 'Company Roll'), ('Livro', 'Roll'), ('Fechar', 'Close'), ('3º Batalhão · Royal Scots', '3rd Battalion · Royal Scots'),
]""","""    ('Livro da Companhia', 'Company Roll'), ('Livro', 'Roll'), ('Fechar', 'Close'), ('3º Batalhão · Royal Scots', '3rd Battalion · Royal Scots'),
    # v96: o tutorial que mostra
    ('Ver como', 'Show me'), ('Assuntos', 'Topics'), ('Vídeo indisponível nesta versão', 'Video not available in this version'),
]""","('Ver como', 'Show me')")
