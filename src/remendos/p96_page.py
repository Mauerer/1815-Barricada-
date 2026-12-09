# v96: roda o p95_page.py e aplica por cima o tutorial que mostra: a mãozinha (rel/p96_page.js; a figura em rel/p96_mao.txt),
# o tutorial do capitão com mais passos (escolher vários, formação, fogo, ajuda), cada um com o alvo da mãozinha e o vídeo que o
# mostra, as dicas na hora do uso com a mãozinha (ferido, obras, mordido, bandeira) e o "Como jogar" com os vídeos
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p95_page.py'): sys.exit('p96_page: o p95_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p96_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
def troca(ini,fim,novo):
    global s
    a=s.find(ini);b=s.find(fim,a)
    if a<0 or b<0 or s.count(ini)!=1: sys.exit('p96_page: não achei o trecho '+ini[:60])
    s=s[:a]+novo+s[b:]

J=open('rel/p96_page.js',encoding='utf-8').read().replace('__MAO__',open('rel/p96_mao.txt').read().strip())
rep('// v73: o jogo se joga deitado',J+'// v73: o jogo se joga deitado')

# ---- o tutorial do capitão: a fala, o que ela espera o jogador fazer, o que pisca, quanto espera (s), o alvo da mãozinha e o vídeo
TUT=r"""const K_TUT=[['Antes de sairmos: toque no chão para onde a companhia deve ir.','marcha',null,0,'chao','marchar'],
  ['Bom. Agora toque e segure no chão, e arraste para onde a frente deve olhar.','frente',null,0,'frente','frente'],
  ['Embaixo, à esquerda, os cartões I e II são os pelotões, com quantos homens cada um tem de pé. Toque num para mandar só nele.','pelotao','pel',0,'pel','pelotao'],
  ['Para mandar num homem só, toque nele.','homem',null,0,'homem','homem'],
  ['Para mandar em vários homens, toque em Escolher, no alto, e arraste um quadro em volta deles. Depois, toque no chão.','quadro','esc',0,'esc','quadro'],
  ['O cartão da bandeira, antes dos pelotões, chama a companhia inteira de volta. Toque nele.','cia','cia',0,'cia','pelotao'],
  ['As casas escondem cartuchos e suprimentos, às vezes canibais. Toque numa para revistá-la.','casa',null,35,'casa','casa'],
  ['Em cima das ordens fica a formação: Linha para atirar, Coluna para marchar, Quadrado quando nos cercarem. Toque em Quadrado.','f_quadrado','forma',0,'f_quadrado','formacao'],
  ['Agora Coluna, para seguirmos pela estrada.','f_coluna','forma',0,'f_coluna','formacao'],
  ['Fogo deixa os homens atirarem à vontade. Apagado, eles seguram o fogo: o barulho dos tiros atrai mais infectados.',null,'fogo',0,'fogo',null],
  ['Correr, Parar e Reunir fazem o que dizem. Ocupar, e depois um toque numa casa, põe homens nas janelas dela.',null,'ord',0,'ord','casa'],
  ['No canto de cima, o mapa: toque nele para olhar lá. E o botão 1×, embaixo à direita, acelera o tempo quando a estrada estiver calma.',null,'mapa',0,'mapa',null],
  ['Se a munição acabar, toque numa carroça para tirar mais. Sem as carroças, nada disso vale.',null,'com',0,'carro',null],
  ['Esqueceu alguma coisa? Em Ajuda, no alto, vídeos curtos mostram como se faz.',null,'aju',0,'aju',null],
  ['É isso. Em marcha, e ninguém fica para trás.',null,null,0,null,null]];
"""
troca('const K_TUT=[','let kTutOn=false,kTutSel=null;',TUT)
# cada fala leva o alvo da mãozinha e o vídeo; a das casas leva a vista até a casa mais perto (e só é dita se houver uma perto)
rep("const wg=q[2]==='com';kDlgQ.push({t:q[0],p:false,who:null,at:wg?kTutCarro:null,foco:wg?1:0,tut:1,w:q[1],alvo:wg?'carro':q[2],wt:q[3]})",
    "const wg=q[2]==='com',wc=q[1]==='casa';kDlgQ.push({t:q[0],p:false,who:null,at:wg?kTutCarro:wc?kTutCasa:null,foco:wg||wc?1:0,tut:1,w:q[1],alvo:wg?'carro':q[2],wt:q[3],mao:q[4],vid:q[5],ok:wc?function(){return !!kTutCasa()}:null})")
# o passo de Escolher termina quando o grupo recebe uma ordem; os da formação, quando o botão é tocado
rep("function kGrpOrdem(S,x,z,f){const ST=CampSim.ST,n=kGrpVivos(S);if(!n){kGrpUi();return}",
    "function kGrpOrdem(S,x,z,f){const ST=CampSim.ST,n=kGrpVivos(S);if(!n){kGrpUi();return}kTutEv('quadro');")
rep("const ver=document.getElementById('kd-ver');if(ver)ver.addEventListener('click',",
    "const kf=document.getElementById('kform');if(kf)kf.addEventListener('click',function(e){const b=e.target.closest('button');if(b&&b.dataset.f)kTutEv('f_'+b.dataset.f)});\n  const ver=document.getElementById('kd-ver');if(ver)ver.addEventListener('click',")
# com a caixa de fala no alto, a vista que vai até alguma coisa a põe abaixo da caixa
rep("kFocoAt=kDlgC.at||null;if(kFocoAt&&(kDlgC.p||kDlgC.foco)){const q=kFocoPos();if(q)kPan=[q[0],q[1]]}","kFocoAt=kDlgC.at||null;if(kFocoAt&&(kDlgC.p||kDlgC.foco)){const q=kFocoPos();if(q)kPan=kFocoDesce(q)}")
# com um homem escolhido, tocar num ferido (bem em cima dele) manda socorrê-lo, mesmo com outros homens de pé em volta (antes,
# numa fileira cerrada, o toque escolhia o vizinho de pé e o socorro não saía)
rep("if(!kArm){const im=kPickMan(e.clientX,e.clientY);if(im>=0){S.man=im;kWagSel=false;kMore=false;kUi();kDrag=null;kTutEv('homem');return}}",
    "if(!kArm&&S.man>=0){const w=S.pickDown(p[0],p[1],.8);if(w>=0&&w!==S.man&&S.rescue(S.man,w)){kToast('Socorrer '+kNome(w));kMarkAt(S.sx[w],S.sz[w]);kDrag=null;return}}if(!kArm){const im=kPickMan(e.clientX,e.clientY);if(im>=0){S.man=im;kWagSel=false;kMore=false;kUi();kDrag=null;kTutEv('homem');return}}")
# uma fala de fora do tutorial (o sobrevivente achado na revista, por exemplo) não corta mais o resto do tutorial: ela passa
# na frente das falas do tutorial que faltam (depois da fala atual) e o tutorial continua em seguida
rep("if(kTutOn&&(kDlgC?kDlgC.tut:(kDlgQ.length&&kDlgQ[0].tut))&&kDlgQ.some(function(q){return !q.tut}))kTutPula();",
    "if(kTutOn&&kDlgQ.length>1&&kDlgQ[0].tut&&kDlgQ.some(function(q){return !q.tut})){const nt=kDlgQ.filter(function(q){return !q.tut}),tu=kDlgQ.filter(function(q){return q.tut});kDlgQ.length=0;Array.prototype.push.apply(kDlgQ,nt.concat(tu))}")
# a mãozinha a cada quadro (com o jogo parado também)
rep("kAvEv(S);kBarkStep(sim,dt,S);kSalvoStep(dt,S);kV93Step(S,sim);","kAvEv(S);kBarkStep(sim,dt,S);kSalvoStep(dt,S);kV93Step(S,sim);kMaoStep();")
# o botão "Ver como" na caixa de fala, quando a fala tem vídeo
rep("tx.textContent='';const pu=!!((kDlgC.p&&kDlgQ.length)||kDlgC.tut);kEl('kd-pula').hidden=!pu;",
    "tx.textContent='';const pu=!!((kDlgC.p&&kDlgQ.length)||kDlgC.tut);kEl('kd-pula').hidden=!pu;{const vb=kEl('kd-ver');if(vb){vb.hidden=!kDlgC.vid;el.classList.toggle('ver',!!kDlgC.vid)}}")
# ---- as dicas na hora do uso, com a mãozinha: o primeiro ferido, as obras de Hougoumont, o mordido, a bandeira no chão
rep("else if(k===10){if(!kDicaArr&&!kTutOn){kDicaArr=true;setTimeout(function(){",
    "else if(k===10){if(!kDicaArr&&!kTutOn){kDicaArr=true;const w10=e[4];setTimeout(function(){kMaoFerido(w10);")
rep("kToast(trL('Para fortificar, toque no cartão do machado, embaixo à esquerda: ele chama um pioneiro','To fortify, tap the axe card at the bottom left: it calls a pioneer'));",
    "kToast(trL('Para fortificar, toque no cartão do machado, embaixo à esquerda: ele chama um pioneiro','To fortify, tap the axe card at the bottom left: it calls a pioneer'));kMaoDica('pio',function(){return kMaoAlvo('pio')},14);")
rep("kFortDica=2;if(!kTutOn)kTutAlvo(null);",
    "kFortDica=2;if(!kTutOn)kTutAlvo(null);kMaoDica('barr',function(){return kMaoAlvo('barr')},18);")
rep("if(i!==S.cap&&Math.random()<.5)kBarkF(S,'arh',x,z,i);","kMaoMordido(i);if(i!==S.cap&&Math.random()<.5)kBarkF(S,'arh',x,z,i);")
rep("kDica93('band','Com a bandeira no chão","kMaoBand();kDica93('band','Com a bandeira no chão")
# ---- Ajuda: só fecha no Entendi (tocar num assunto troca o vídeo); abre no último assunto visto; fechar pausa o vídeo
rep("el.addEventListener('click',function(e){e.stopPropagation();kAjuda(false)});","el.addEventListener('click',function(e){e.stopPropagation();if(e.target.closest('#kajuda-ok'))kAjuda(false)});")
rep("try{localStorage.setItem('barricada-ajuda','1')}catch(e){}}kUi()}","try{localStorage.setItem('barricada-ajuda','1')}catch(e){}}kUi();kComoVe(on)}")
rep("let kComoSel=null;","let kComoSel=null;\nfunction kComoVe(on){if(on)kComoMostra(kComoSel||'marchar');else{const v=document.getElementById('kaj-vid');if(v)try{v.pause()}catch(e){}}}")
open('boneco/camp_page.js','w',encoding='utf-8').write(s);print('page v96 ok',len(s))
