# v98: roda o p97_page.py e aplica por cima O ESTADO-MAIOR NA FORMAÇÃO DE MARCHA:
# antes, quem do estado-maior tinha sido mandado para o lugar (pelo botão do estado-maior ou pelo quadro) ficava de fora ao
# salvar (a conta pulava quem tinha ordem própria) e, com a formação ligada, continuava parado onde fora mandado.
# Agora: ao salvar, o lugar para onde cada um foi mandado entra na formação e ele passa a segui-la; ligar a marcha ou tocar na
# companhia traz de volta à formação quem do estado-maior estiver com ordem própria (menos quem está numa obra, tratando ou
# arrastando um ferido, recolhendo cartuchos ou dentro de casa); a contagem dentro de cada classe ('3.1', '3.2') não pula
# mais quem está fora, para um não herdar o lugar do outro; o aviso de salvo diz onde ficou o estado-maior
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p97_page.py'): sys.exit('p98_page: o p97_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p98_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# quem conta na ordem da classe, quem tem um lugar que vale salvar e quem pode ser trazido de volta
rep("// o lugar de cada homem do estado-maior (pela classe e pela ordem dentro dela: '3.1' é o primeiro pioneiro), tirado da vaga de agora\n"
    "function kMarchaEst(S,A,longe){const ST=CampSim.ST,est={},nk={};for(let i=0;i<S.nS;i++){if(S.sec[i]>=0||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sbrd[i]||S.sown[i]||S.shs[i]>=0)continue;const K=S.kind[i],j=nk[K]=(nk[K]||0)+1;est[K+'.'+j]=kMarchaOnde(S,A,longe,S.slx[i],S.slz[i],S.slf[i])}return est}",
    "// o lugar de cada homem do estado-maior (pela classe e pela ordem dentro dela: '3.1' é o primeiro pioneiro), tirado da vaga de agora;\n"
    "// v98: quem foi mandado para algum lugar (botão do estado-maior, quadro) conta com o lugar para onde foi mandado\n"
    "// kMarchaEstConta: entra na contagem da classe (de pé, fora das carroças); kMarchaEstLivre: está só no lugar dele (não numa obra,\n"
    "// tratando ou arrastando alguém, recolhendo cartuchos, atacando ou dentro de casa)\n"
    "function kMarchaEstConta(S,i){const ST=CampSim.ST;return S.sec[i]<0&&S.ss[i]<ST.S_PIN&&!S.sdrv[i]&&!S.sbrd[i]}\n"
    "function kMarchaEstLivre(S,i){const ST=CampSim.ST,st=S.ss[i];return S.shs[i]<0&&!S.sin[i]&&S.satk[i]<0&&!S.ssaq[i]&&S.sbk[i]<0&&st!==ST.S_HEAL&&st!==ST.S_DRAG&&st!==ST.S_BUILD}\n"
    "function kMarchaEst(S,A,longe){const est={},nk={};for(let i=0;i<S.nS;i++){if(!kMarchaEstConta(S,i))continue;const K=S.kind[i],j=nk[K]=(nk[K]||0)+1;if(!kMarchaEstLivre(S,i))continue;est[K+'.'+j]=kMarchaOnde(S,A,longe,S.slx[i],S.slz[i],S.slf[i])}return est}\n"
    "// traz de volta à formação quem do estado-maior está com ordem própria (e não ocupado); devolve quantos\n"
    "function kMarchaEstVolta(S){let n=0;for(let i=0;i<S.nS;i++){if(!S.sown[i]||!kMarchaEstConta(S,i))continue;const ST=CampSim.ST,st=S.ss[i];if(S.shs[i]>=0||S.sin[i]||S.ssaq[i]||S.sbk[i]>=0||st===ST.S_HEAL||st===ST.S_DRAG||st===ST.S_BUILD)continue;S.sown[i]=0;S.satk[i]=-1;n++}if(n)S.reslot();return n}")

# salvar: o estado-maior mandado entra com o lugar para onde foi mandado e passa a seguir a formação; o aviso diz onde ele ficou
rep("  kMarcha.F={sec:sec,wag:wag,div:S.div,est:kMarchaEst(S,A,longe),v:91};kMarchaGuarda(S);L.sort(function(a,b){return b[0]-a[0]});",
    "  const est=kMarchaEst(S,A,longe),eq=Object.keys(est).map(function(k){return est[k][0]});if(eq.length)L.push([eq.reduce(function(a,b){return a+b},0)/eq.length,trL('estado-maior','staff')]);\n"
    "  kMarcha.F={sec:sec,wag:wag,div:S.div,est:est,v:98};kMarchaGuarda(S);L.sort(function(a,b){return b[0]-a[0]});kMarchaEstVolta(S);if(kGrpEst)kGrpLimpa();")

# ligar a marcha: o estado-maior volta também; o aviso de como criar a formação fala dele
rep("if(!kMarcha.F){kToast('Para criar a formação de marcha: posicione os pelotões e as carroças e toque em Salvar');",
    "if(!kMarcha.F){kToast(trL('Para criar a formação de marcha: posicione os pelotões, o estado-maior e as carroças e toque em Salvar','To create the march formation: place the platoons, the staff and the wagons, then tap Save'));")
rep("  if(on){S.sel=-1;S.man=-1;kWagSel=false;for(let k=0;k<16;k++)S.secSolto[k]=0;kWagHold=null;if(!quieto)kToast(trL('Formação de marcha','March formation'))}",
    "  if(on){S.sel=-1;S.man=-1;kWagSel=false;for(let k=0;k<16;k++)S.secSolto[k]=0;kWagHold=null;kMarchaEstVolta(S);if(!quieto)kToast(trL('Formação de marcha','March formation'))}")
# tocar na companhia (ou mandá-la andar) com a marcha ligada: o estado-maior volta junto
rep("function kMarchaJunta(S){if(!kMarcha.on||!S)return;let n=0;for(let k=0;k<S.nSec;k++)if(S.secSolto[k]){S.secSolto[k]=0;n++}if(kWagHold!==null){kWagHold=null;n++}kMarcha.t=0;return n}",
    "function kMarchaJunta(S){if(!kMarcha.on||!S)return;let n=0;for(let k=0;k<S.nSec;k++)if(S.secSolto[k]){S.secSolto[k]=0;n++}if(kWagHold!==null){kWagHold=null;n++}n+=kMarchaEstVolta(S);kMarcha.t=0;return n}")
# o passo da marcha: a mesma contagem do salvar; quem está com ordem própria fica com ela; sem lugar salvo, a vaga de sempre
rep("  {const ST=CampSim.ST,nk={};for(let i=0;i<S.nS;i++){if(S.sec[i]>=0||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sbrd[i]||S.sown[i]||S.shs[i]>=0)continue;const K=S.kind[i],j=nk[K]=(nk[K]||0)+1,q=F.est[K+'.'+j];if(!q)continue;const p=em([q[0],q[1],0,0,q[2]]);S.estVaga(i,p[0],p[1],p[2])}}",
    "  {const nk={};for(let i=0;i<S.nS;i++){if(!kMarchaEstConta(S,i))continue;const K=S.kind[i],j=nk[K]=(nk[K]||0)+1,q=F.est[K+'.'+j];if(S.sown[i]||S.shs[i]>=0)continue;if(!q){S.eon[i]=0;continue}const p=em([q[0],q[1],0,0,q[2]]);S.estVaga(i,p[0],p[1],p[2])}}")
# tocar na companhia com a marcha ligada: o aviso é o da marcha também quando quem voltou foi trazido pelo S.junta
rep("if(kMarchaJunta(kS))kToast(trL('A companhia volta à formação de marcha','The company returns to the march formation'));",
    "if(kMarchaJunta(kS)||(kMarcha.on&&nj))kToast(trL('A companhia volta à formação de marcha','The company returns to the march formation'));")
open('boneco/camp_page.js','w',encoding='utf-8').write(s)
print('p98_page: ok')
