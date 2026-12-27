# v110: roda o p109_page.py e aplica por cima O HUD COM MENOS COISA NA TELA (a parte da página; o desenho está no rel/p110_hud.py)
#  - o botão da formação (k-form), o primeiro da fila das ordens: mostra a formação atual e abre ou fecha o leque da formação
#    (body.kleq). O leque fecha ao escolher uma formação e ao tocar fora da barra das ordens. No passo do tutorial que ensina a formação o leque
#    abre sozinho (a fala do capitão diz "em cima das ordens fica a formação") e só fecha quando o passo acaba;
#  - a ficha do homem ganha a marca "mais" quando o "Ver mais" está aberto (fôlego, mira, nervo e regimento só aparecem aí);
#  - o quadro da pausa conta os abates (saíram da barra do alto).
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p109_page.py'): sys.exit('p110_page: o p109_page falhou')
if os.system('python3 rel/p110_hud.py'): sys.exit('p110_page: o p110_hud falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p110_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
rep("function kLabel(b,t){const l=b.querySelector('.lb');if(l)l.textContent=t;else b.textContent=t}",
    """function kLabel(b,t){const l=b.querySelector('.lb');if(l)l.textContent=t;else b.textContent=t}
// v110: o leque da formação (abre por cima da fila das ordens). No passo do tutorial da formação fica aberto até o passo acabar
function kLeq(on,forca){if(!on&&!forca&&document.body.dataset.tut==='forma')return;document.body.classList.toggle('kleq',!!on);const b=document.getElementById('k-form');if(b)b.setAttribute('aria-expanded',on?'true':'false')}""")
rep("(function(){document.querySelectorAll('#kform button').forEach(function(b){kDeco(b,b.dataset.f)});",
    """K_PI.form=0;
(function(){const o=document.getElementById('kord'),b=document.createElement('button');b.id='k-form';b.dataset.o='form';b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Formação: linha, coluna, quadrado, marcha e fileiras');b.textContent='Formação';o.insertBefore(b,document.getElementById('k-fogo'));
  b.addEventListener('click',function(){kLeq(!document.body.classList.contains('kleq'),true)});
  document.getElementById('kform').addEventListener('click',function(e){const q=e.target.closest('button');if(q&&q.dataset.f!=='salvar')kLeq(false)});
  document.addEventListener('pointerdown',function(e){if(document.body.classList.contains('kleq')&&!(e.target&&e.target.closest&&e.target.closest('#bar-campanha')))kLeq(false)},true)})();
(function(){document.querySelectorAll('#kform button').forEach(function(b){kDeco(b,b.dataset.f)});""")
rep("document.getElementById('kform').classList.toggle('pel',pel)}",
    "document.getElementById('kform').classList.toggle('pel',pel);{const bq=document.getElementById('k-form');if(bq){const ic=bq.querySelector('.pi');if(ic)ic.style.setProperty('--i',K_PI[fm]===undefined?0:K_PI[fm]);kLabel(bq,tr(fm==='coluna'?'Coluna':fm==='quadrado'?'Quadrado':fm==='marcha'?'Marcha':'Linha'))}}}")
rep("function kTutAlvo(sel){if(kTutSel===sel)return;kTutSel=sel;","function kTutAlvo(sel){if(kTutSel===sel)return;kTutSel=sel;if(sel==='forma')kLeq(true,true);else if(document.body.dataset.tut==='forma')kLeq(false,true);")
rep("document.getElementById('kc-det').hidden=!kMore;","document.getElementById('kc-det').hidden=!kMore;{const kq=document.getElementById('kcard');if(kq)kq.classList.toggle('mais',kMore)}")
rep("kEl('kp-s').textContent=S.alive+' '+trL('homens','men')+' · '+S.ammo+' '+trL('cartuchos','cartridges')+","kEl('kp-s').textContent=S.alive+' '+trL('homens','men')+' · '+S.ammo+' '+trL('cartuchos','cartridges')+' · '+S.kills+' '+trL('abates','kills')+")
open('boneco/camp_page.js','w',encoding='utf-8').write(s)
print('p110_page: ok')
