# v95: roda o p94_page.py e aplica por cima a correção da seleção individual. Tocar num soldado escolhia muitas vezes o pelotão
# inteiro: a bandeirinha do pelotão ficava no meio do pelotão, a 2,9 m do chão, por cima das cabeças dos homens do centro (e, de
# longe, por cima de quase todos), e a área de toque dela ainda passava 8 px para baixo. Agora a bandeirinha sobe o quanto for
# preciso para não cobrir nenhum homem logo abaixo dela (nem a área de toque dele), a área de toque não desce mais e o mastro não
# conta; e o toque no homem ficou um pouco mais tolerante quando ele é pequeno na tela (câmera longe)
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p94_page.py'): sys.exit('p95_page: o p94_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p95_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# ---- o toque no homem: a caixa mínima de toque um pouco maior (de longe o homem tem 10 px de altura; o dedo não acerta isso)
rep("const hy=(.5-kBV.y*.5)*H,hgt=Math.max(8,fy-hy),hw=Math.max(9,hgt*.24),pad=Math.max(4,hgt*.12);",
    "const hy=(.5-kBV.y*.5)*H,hgt=Math.max(8,fy-hy),hw=Math.max(12,hgt*.3),pad=Math.max(7,hgt*.14);")

# ---- a bandeirinha sobe acima dos homens que estão logo abaixo dela
rep("y=Math.round((.5-kBV.y*.5)*H);on=kBV.z<1&&x>-20&&x<W+20&&y>kBadTop&&y<H+20}",
    "y=Math.round((.5-kBV.y*.5)*H);const vz=kBV.z;if(vz<1)y=kBadSobe(S,x,y,q.b,k===NS);on=vz<1&&x>-20&&x<W+20&&y>kBadTop&&y<H+20}")
J=r'''// v95: a bandeirinha de um pelotão (ou da companhia) não pode ficar por cima de um homem: tocar nele escolheria o pelotão
// inteiro. Os homens cujo corpo (com a folga do toque) passa na largura dela são as caixas a evitar; ela sobe, a partir do lugar de
// sempre, até a borda de baixo ficar acima de todos eles. O tamanho dela é medido de vez em quando (muda com o zoom)
const kBadCx=[];
function kBadSobe(S,x,y,b,cia){if(!b._h||kFrame%45===0){b._h=b.offsetHeight||40;b._w=b.offsetWidth||28}
  const ST=CampSim.ST,W=stage.clientWidth,H=stage.clientHeight,hw=b._w/2+3,ab=cia?2:b._h/2,ac=b._h-ab;let n=0;
  for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DYING||S.sin[i])continue;const gy=kHgt(S.sx[i],S.sz[i]);kBV.set(S.sx[i],gy,S.sz[i]).project(camK);if(kBV.z>1)continue;const fx=(kBV.x*.5+.5)*W;
    if(fx<x-hw-12||fx>x+hw+12)continue;const fy=(.5-kBV.y*.5)*H;kBV.set(S.sx[i],gy+1.85,S.sz[i]).project(camK);const hy=(.5-kBV.y*.5)*H,hg=Math.max(8,fy-hy),w=Math.max(12,hg*.3),pad=Math.max(7,hg*.14);
    if(fx+w<x-hw||fx-w>x+hw||fy+pad<y-ac-200)continue;kBadCx[n++]=hy-pad;kBadCx[n++]=fy+pad}
  for(let it=0;it<12;it++){let mov=false;for(let k=0;k<n;k+=2){if(kBadCx[k]<y+ab+2&&kBadCx[k+1]>y-ac){y=Math.floor(kBadCx[k]-ab-3);mov=true}}if(!mov)break}
  return y}
'''
rep('// v73: o jogo se joga deitado',J+'// v73: o jogo se joga deitado')
open('boneco/camp_page.js','w',encoding='utf-8').write(s);print('page v95 ok',len(s))
