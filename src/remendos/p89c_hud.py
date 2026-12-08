# v89c (uma vez só, no molde barricada.html): Marcha e Salvar voltam à grade das ordens (6 x 2: a formação na linha de cima,
# as ordens e o tempo na de baixo; com um pelotão escolhido ficam apagadas, porque valem para a companhia); na fala do
# tutorial sobre as carroças só elas aparecem (o cartão do machado, que também é da classe "com", não pisca mais)
import sys
f='barricada.html';s=open(f,encoding='utf-8').read()
if 'v89c: Marcha e Salvar' in s: sys.exit('p89c_hud: já aplicado')
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p89c_hud: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
rep('body[data-tut="com"] #kros button.com,','body[data-tut="com"] #kros button.com:not(.pio),')
G='html body.kfull.kfull.kfull #bar-campanha:not(.more)'
css='\n/* v89c: Marcha e Salvar voltam à grade das ordens (6 x 2) */\n'+G+'{grid-template-columns:repeat(6,calc(var(--px,2px)*25))}\n'
css+=G+'>#kform button[data-f="marcha"],'+G+'>#kform button[data-f="salvar"]{display:flex}\n'
css+=G+'>#kform.pel button[data-f="marcha"],'+G+'>#kform.pel button[data-f="salvar"]{opacity:.35;pointer-events:none}\n'
pos=[('>#kform button[data-f="linha"]','1/1'),('>#kform button[data-f="coluna"]','1/2'),('>#kform button[data-f="quadrado"]','1/3'),('>#kform button[data-f="marcha"]','1/4'),('>#kform button[data-f="salvar"]','1/5'),('>#kord #k-filc','1/6'),
     ('>#kord #k-fogo','2/1'),('>#kord #k-correr','2/2'),('>#kord button[data-o="parar"]','2/3'),('>#kord button[data-o="reunir"]','2/4'),('>#kord #k-ocup','2/5'),('>#kord #k-velc','2/6')]
css+=''.join(G+a+'{grid-area:'+b+'}\n' for a,b in pos)
i=s.find('/* v89b: o rótulo de espera da oficina')
if i<0: sys.exit('p89c_hud: sem a âncora')
s=s[:i]+css.lstrip('\n')+s[i:]
open(f,'w',encoding='utf-8').write(s);print('hud v89c ok')
