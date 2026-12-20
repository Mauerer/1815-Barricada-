# v107: roda o p106_cen.py e aplica por cima OS PORTÕES E AS PASSAGENS DE HOUGOUMONT (o cenário).
# - O PORTÃO SUL deixa de ser um bloco fechado para sempre: o arco fica aberto no desenho fixo e as folhas do portão são desenhadas
#   à parte pela página (Cenario.portaoHG: fechado e escorado, ou arrombado); o obstáculo dele leva a marca gate (a resistência),
#   que a simulação usa: os infectados batem nele até ceder e então entram por baixo do arco.
# - A PORTA DO JARDIM PEQUENO (no muro de tijolo, entre a horta murada e o jardim) tinha 1,6 m entre os pilares: menos de 1 m livre,
#   onde um pelotão se entalava. Passa a 2,4 m (1,7 m livres).
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p106_cen.py'): sys.exit('p107_cen: o p106_cen falhou')
s=open('boneco/cenario.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p107_cen: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
# a marca gate passa para o obstáculo
rep("if(m&&m.set)o2.set=m.set;if(ob.sebe)o2.sebe=1;obst.push(o2)","if(m&&m.set)o2.set=m.set;if(ob.sebe)o2.sebe=1;if(ob.gate)o2.gate=ob.gate;obst.push(o2)")
# o portão sul: o arco aberto, o obstáculo marcado
rep("P(5.1,3.15,0,g=>arcoHG(g,0,CAL3),{hx:2.08,hz:.5,nome:'portão sul (fechado e escorado)'});",
    "P(5.1,3.15,0,g=>arcoHG(g,1,CAL3),{});P(5.1,.6,0,g=>{},{hx:2.08,hz:.5,H:3,gate:1500,nome:'portão sul'});for(const k of [-1,1])P(5.1+k*1.9,3.15,0,g=>{},{hx:.32,hz:3.1,H:3,nome:'pilar do portão sul'});")
# as folhas do portão sul (W = 3,2 m de vão): fechado e escorado por dentro, ou arrombado (uma folha no chão, a outra pendurada)
rep("const api={vacaM,","""function portaoHG(g,quebrado){const W=3.2,M0=MADF[1],M1=MADF[0],M2=K(MADF[1],.78);
  const folha=()=>{box(g,[0,1.45,0],[W/4-.06,1.4,.05],M0);for(const y of [.5,1.45,2.4])box(g,[0,y,.06],[W/4-.06,.07,.02],M2);for(const x of [-.5,0,.5])box(g,[x*(W/4-.1),1.45,-.055],[.012,1.4,.006],M2);for(const y of [.6,2.3])box(g,[W/4-.2,y,.07],[.12,.03,.012],FER)};
  if(!quebrado){for(const k of [-1,1])g.at(k*W/2*.55,0,0,0,folha);
    // a tranca e as escoras
    box(g,[0,1.25,-.13],[W/2-.1,.08,.05],M1);
    for(const k of [-1,1]){const n=7;for(let i=0;i<n;i++){const t=i/(n-1);box(g,[k*.75,.12+t*1.25,-1.35+t*1.2],[.06,.09,.11],M1)}}
    return}
  // arrombado: uma folha caída para dentro, a outra torta na dobradiça, lascas pelo chão
  box(g,[-W/4+.1,.06,-1.55],[W/4-.06,.05,1.4],M0);for(const z of [.6,1.55,2.5])box(g,[-W/4+.1,.12,-z],[W/4-.06,.02,.07],M2);
  g.at(W/2-.08,0,0,1.25,()=>{box(g,[-(W/4-.06),1.4,0],[W/4-.06,1.35,.05],M0);for(const y of [.5,1.45,2.4])box(g,[-(W/4-.06),y,.06],[W/4-.06,.07,.02],M2)});
  for(let i=0;i<9;i++){const a=i*2.4,r=.5+((i*37)%10)*.13;box(g,[Math.cos(a)*r*1.2,.04,-.4-Math.sin(a)*r-(i%3)*.5],[.05+(i%3)*.06,.03,.3+(i%2)*.2],i%2?M1:M2)}}
const api={portaoHG,vacaM,""")
# a porta do jardim pequeno, mais larga
rep("M(28.3,-1,30.1,-1,{tijolo:1,H:2,nome:'muro do jardim'});M(31.7,-1,110,-1,{tijolo:1,seteira:1,H:2,nome:'muro do jardim'});",
    "M(28.3,-1,29.7,-1,{tijolo:1,H:2,nome:'muro do jardim'});M(32.1,-1,110,-1,{tijolo:1,seteira:1,H:2,nome:'muro do jardim'});")
# a casa do fazendeiro: a porta dava de cara para a torre do castelo (20 cm de vão): ninguém conseguia entrar. Vai para o trecho
# livre da mesma parede, virada para o canto do pátio de baixo
rep("{L:12,D:8,H:3.4,portas:[[0,.78]],janelas:[[0,.2],[0,.5],[1,.3],[1,.7],[2,.5]]}),'casa do fazendeiro',4712);","{L:12,D:8,H:3.4,portas:[[0,.3]],janelas:[[0,.1],[0,.55],[1,.3],[1,.7],[2,.5]]}),'casa do fazendeiro',4712);")
open('boneco/cenario.js','w',encoding='utf-8').write(s)
print('p107_cen: ok')
