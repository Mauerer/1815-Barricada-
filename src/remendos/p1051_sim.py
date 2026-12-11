# v105.1: roda o p105_sim.py e aplica por cima OS CORREDORES DOS CELEIROS E ESTÁBULOS (a simulação).
# Com o recheio novo dos prédios de Hougoumont (o feno, o jirau, as baias, a carroça...), quem entra não pode mais ir em linha reta
# da porta à fresta, atravessando o monte de feno. Numa casa com corredores (c.corr, que o cenário marca), quem vai ao posto anda
# pelo vão da porta até a linha do seu posto (o corredor ao longo da parede, que o recheio deixa livre) e depois por ela até o
# posto; quem sai faz o caminho de volta: pela linha onde está até o vão da porta, e daí para fora. Quem revista a casa fica no
# vão das portas, perto das paredes compridas (não no meio do feno).
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p105_sim.py'): sys.exit('p1051_sim: o p105_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p1051_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# 1) a marca e os lugares de quem revista (no vão das portas, junto das paredes compridas)
rep("    h.d.forEach(function(d){d.hp=30;d.que=0});return h}",
    """    h.d.forEach(function(d){d.hp=30;d.que=0});
    // v105.1: os CORREDORES (celeiros e estábulos com recheio): quem revista fica no vão da porta principal, junto das paredes
    if(c.corr&&h.d.length){h.corr=1;const d0=h.d[0],zf=h.hz-1.1;h.slots=[[d0.lx-.9,zf],[d0.lx+.9,zf],[d0.lx-.9,-zf],[d0.lx+.9,-zf]].map(function(q){return [h.x+h.c*q[0]+h.s*q[1],h.z-h.s*q[0]+h.c*q[1]]})}
    return h}""")
# 2) o passo seguinte dentro de uma casa com corredores, a caminho do ponto (px, pz): já na linha dele (no corredor), vai reto;
#    senão, vai pelo vão da porta mais perto (ou reto, se não está no vão) até a linha do ponto
rep("  function doorOf(h,x,z,zw){",
    """  function corrWp(h,x,z,px,pz,out){loc(h,px,pz);const plx=LX,plz=LZ;loc(h,x,z);const lx=LX,lz=LZ;if(Math.abs(lz-plz)<.35){out[0]=px;out[1]=pz;return}
    let xc=lx,bd=1e9;for(let k=0;k<h.d.length;k++){const d=h.d[k];if(d.ax)continue;const e=Math.abs(d.lx-lx);if(e<bd){bd=e;xc=d.lx}}if(bd>1.3)xc=lx;
    out[0]=h.x+h.c*xc+h.s*plz;out[1]=h.z-h.s*xc+h.c*plz}
  function doorOf(h,x,z,zw){""")
rep("if(goIn(h,S.sx[i],S.sz[i],gx,gz,S.sin,i,DT)){tx=DT[0];tz=DT[1];S.slf[i]=P.f;",
    "if(h.corr&&dentro&&!P.alto){corrWp(h,S.sx[i],S.sz[i],P.x,P.z,DT);gx=DT[0];gz=DT[1]}\n          if(goIn(h,S.sx[i],S.sz[i],gx,gz,S.sin,i,DT)){tx=DT[0];tz=DT[1];S.slf[i]=P.f;")
# 3) sair: numa casa com corredores, enquanto não está no vão da porta, anda pela linha onde está até ele
rep("function goOut(h,x,z,FL,i,out){const d=doorOf(h,x,z,FL===S.zin);if(!d)return false;",
    "function goOut(h,x,z,FL,i,out){const d=doorOf(h,x,z,FL===S.zin);if(!d)return false;if(h.corr&&!d.ax&&inside(h,x,z)&&Math.abs(LX-d.lx)>.6){out[0]=h.x+h.c*d.lx+h.s*LZ;out[1]=h.z-h.s*d.lx+h.c*LZ;return true}")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s)
print('p1051_sim: ok')
