# v104: roda o p103_page.py e aplica por cima A DEFESA DE HOUGOUMONT, PARTE 1 (a página).
# 1) OS CANHÕES SAEM DA BOCA DAS ENTRADAS. Antes, a peça do pátio estava a 5 m do portão norte e a do jardim a 11 m da brecha da
#    sebe, de frente para elas: o primeiro infectado que entrava caía em cima dos artilheiros. Agora cada peça fica de flanco, a uns
#    20 m da entrada e ao lado da linha de infantaria (fora do leque dela), e atira em diagonal no espaço entre a entrada e a linha:
#    a do pátio encostada ao estábulo das vacas, a do jardim a leste da brecha. A linha de cada entrada recua e vai para o lado,
#    de modo que quem entra encontra primeiro a infantaria e passa pelo leque da peça.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p103_page.py'): sys.exit('p104_page: o p103_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p104_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# as linhas: a do pátio da quinta um pouco à esquerda (oeste) e à frente; a do jardim a oeste da brecha
rep("kCap2Posto(S,0,10.5,53,NORTE,2);kCap2Posto(S,1,60,49,NORTE,2);","kCap2Posto(S,0,6.5,54.5,NORTE,2);kCap2Posto(S,1,56,52.5,NORTE,2);")
# as peças: de flanco, apontadas para o lado de dentro de cada entrada (o quarto número: o meio leque)
rep("  const GP=[[4.75,64.5,NORTE,.5],[60,57,NORTE,.5]];",
    """  // v104: de flanco, a uns 20 m da entrada, apontadas para o lado de dentro dela (u, v da peça; u, v do ponto de mira; meio leque)
  const GP=[[18.5,55.5,0,.5,4.6,65.5],[74.4,55,0,.5,60,66]].map(function(g){const a=P(g[0],g[1]),b=P(g[4],g[5]);g[2]=Math.atan2(b[0]-a[0],b[1]-a[1]);return g});""")
# 2) O 95º NAS SETEIRAS do muro do jardim (as do meio do muro, mais perto do lugar da linha), cada fuzileiro na sua; os seis da casa
#    do jardineiro ficam para a casa. E o botão Ocupar também serve para muros com seteiras: com o pelotão (ou o homem) escolhido,
#    tocar no muro manda-os para as seteiras livres mais perto (do lado do muro em que estão); tocar de novo tira-os de lá
rep("  for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DOWN||S.sdrv[i]||S.shs[i]>=0||S.sown[i]||(!HG&&S.sec8[i]!==10))continue;S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}",
    """  for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DOWN||S.sdrv[i]||S.shs[i]>=0||S.sown[i]||(!HG&&S.sec8[i]!==10))continue;S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}
  if(S.rifSec>=0&&S.seteiraOcupa){const q=P(64,-1),o=S.sel,om=S.man;S.sel=S.rifSec;S.man=-1;const n=S.seteiraOcupa(q[0],q[1],function(i){return kCap2.casa.indexOf(i)<0});S.sel=o;S.man=om;
    if(n)for(let i=0;i<S.nS;i++)if(S.sspt[i]>=0&&S.sown[i]&&S.sec[i]===S.rifSec){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}}""")
rep("if(kArm==='ocupar'){const hi=S.houseAt(p[0],p[1]);kArm=null;if(hi<0)kToast('Ocupar: toque numa casa');else",
    """if(kArm==='ocupar'){const hi=S.houseAt(p[0],p[1]);kArm=null;if(hi<0){const ks=S.seteiraPerto?S.seteiraPerto(p[0],p[1],3.5):-1;
        if(ks<0)kToast(trL('Ocupar: toque numa casa ou num muro com seteiras','Occupy: tap a house or a loopholed wall'));else if(S.seteiraN(p[0],p[1])){const n=S.seteiraSai(p[0],p[1]);kToast(trL('Saem das seteiras: ','Leaving the loopholes: ')+n)}
        else{const n=S.seteiraOcupa(p[0],p[1]);kToast(n?trL('Nas seteiras: ','At the loopholes: ')+n+trL(n>1?' homens':' homem',n>1?' men':' man'):trL('Ninguém livre para as seteiras','Nobody free for the loopholes'));if(n)kMarkAt(p[0],p[1])}}
      else""")
open('boneco/camp_page.js','w',encoding='utf-8').write(s)
print('p104_page: ok')
