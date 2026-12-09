# v93 (uma vez só): a marcação nova no barricada.html (os botões Cirurgião e Dar fim na ficha do homem escolhido, o botão do Livro
# na pausa e no fim, e o próprio Livro da Companhia), o estilo do Livro no hud/hud_px.css e o som do berro na lista do menu_page.js.
# Cada troca confere se já foi feita (pode rodar de novo sem duplicar)
import os,sys,shutil
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
def troca(arq,a,b,marca):
    s=open(arq,encoding='utf-8').read()
    if marca in s: print('já feito:',arq,marca[:40]);return
    if s.count(a)!=1: sys.exit('p93_hud: %s: esperava 1, achei %d: %s'%(arq,s.count(a),a[:80]))
    open(arq,'w',encoding='utf-8').write(s.replace(a,b));print('ok:',arq,marca[:40])
if not os.path.exists('barricada.html.v92'): shutil.copy('barricada.html','barricada.html.v92')
H='barricada.html'
troca(H,'<button data-o="fila">Voltar à fila</button>',
  '<button data-o="fila">Voltar à fila</button><button data-o="cirurg" id="k-cirg" hidden aria-label="Cirurgião: o mordido se deita e espera o cirurgião cauterizar a mordida">Cirurgião</button>'
  '<button data-o="darfim" id="k-dfim" hidden aria-label="Dar fim: um companheiro poupa o mordido de virar (toque duas vezes)">Dar fim</button>','id="k-cirg"')
troca(H,'<button type="button" data-o="salvar">Salvar</button><button type="button" data-o="menu">Menu principal</button>',
  '<button type="button" data-o="salvar">Salvar</button><button type="button" data-o="livro">Livro da Companhia</button><button type="button" data-o="menu">Menu principal</button>','data-o="livro">Livro da Companhia')
troca(H,'<button type="button" data-o="novo">Recomeçar</button><button type="button" data-o="menu">Menu</button>',
  '<button type="button" data-o="novo">Recomeçar</button><button type="button" data-o="livro">Livro</button><button type="button" data-o="menu">Menu</button>','data-o="livro">Livro</button>')
troca(H,'<p id="kp-ok" hidden></p></div></div>',
  '<p id="kp-ok" hidden></p></div></div>\n    <div id="klivro" hidden role="dialog" aria-labelledby="kl-t"><div class="kl-in"><small>3º Batalhão · Royal Scots</small><b id="kl-t">Livro da Companhia</b><span id="kl-s"></span><ol id="kl-l"></ol><div class="kf-bt"><button type="button" data-o="fechar">Fechar</button></div></div></div>','id="klivro"')
CSS='''/* v93: o Livro da Companhia (os caídos, do mais recente ao primeiro, e as bandeiras perdidas), por cima da pausa e do fim */
#klivro{position:fixed;inset:0;z-index:76;display:flex;align-items:center;justify-content:center;background:#0b0d0dfa;color:#e8d9b8;text-align:center}
#klivro[hidden],body:not(.camp) #klivro{display:none!important}
#klivro,#klivro *{font-family:"Barricada Px",monospace!important;font-weight:400!important;font-style:normal!important;letter-spacing:0!important}
#klivro .kl-in{display:flex;flex-direction:column;align-items:center;gap:calc(var(--px)*3);padding:calc(var(--px)*5);width:min(94vw,calc(var(--px)*330));max-height:96vh;box-sizing:border-box}
#klivro small{font-size:calc(var(--px)*9);line-height:calc(var(--px)*11);color:#e3bd5e}
#klivro b#kl-t{font-family:"Barricada Titulo",serif!important;font-size:calc(var(--ps)*20);line-height:calc(var(--ps)*22);color:#f2e4c3;text-shadow:calc(var(--ps)*2) calc(var(--ps)*2) 0 #000}
#klivro #kl-s{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*12);color:#c9b991}
#klivro ol{list-style:none;margin:0;padding:calc(var(--px)*3) calc(var(--px)*6);width:100%;box-sizing:border-box;flex:1 1 auto;min-height:calc(var(--px)*30);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;text-align:left;border-style:solid;border-width:calc(var(--px)*4);border-image:var(--k-eti) 4 fill/calc(var(--px)*4) round}
#klivro li{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*13);color:#c9b991;padding:calc(var(--ps)*3) 0;border-bottom:calc(var(--ps)*1) solid #e3bd5e33}
#klivro li:last-child{border-bottom:0}
#klivro li b{color:#f2e4c3}
#klivro li.bp{color:#e07a5a}
#klivro .kf-bt{display:flex;gap:calc(var(--px)*4);margin-top:calc(var(--px)*2)}
#klivro button{min-width:calc(var(--px)*66);height:calc(var(--px)*22);border:0;border-style:solid;border-width:calc(var(--px)*4);border-image:var(--k-bton) 4 fill/calc(var(--px)*4) round;background:none;padding:0 calc(var(--px)*3);font-size:calc(var(--ps)*11);color:#2a1c10;cursor:pointer}
@media (max-height:520px){#klivro .kl-in{padding:calc(var(--px)*2);gap:calc(var(--px)*2)}#klivro small{display:none}}
'''
troca('hud/hud_px.css','/* ===== fim v62 HUD ===== */',CSS+'/* ===== fim v62 HUD ===== */','v93: o Livro da Companhia')
troca('boneco/menu_page.js',"'canhao','dor','falha']","'canhao','dor','falha','berro']","'falha','berro']")
