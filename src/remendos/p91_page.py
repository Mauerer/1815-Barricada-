# v91: a formação de marcha (Salvar / Marcha) refeita para não mexer em ninguém. Roda o p89_page.py (que refaz boneco/camp_page.js
# a partir da v88) e aplica por cima as correções da v91
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p89_page.py'): sys.exit('p91_page: o p89_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p91_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
def troca(ini,fim,novo):
    global s
    a=s.find(ini);b=s.find(fim)
    if a<0 or b<0 or b<a or s.count(ini)!=1 or s.count(fim)!=1: sys.exit('p91_page: não achei o trecho '+ini[:60])
    s=s[:a]+novo+s[b:]

# ---- SALVAR: cada um fica onde está. Antes, o estado-maior (capitão, bandeiras, tambor, cirurgião, pioneiros) ficava sem lugar na
# formação de marcha e ia todo para a cabeça da coluna, por cima do 1º pelotão (as vagas pulavam até 27 m); cada pelotão recomeçava
# no centro dos homens e virava para a estrada. Agora a frente de cada pelotão, o rumo dela em relação à estrada e o lugar de cada
# homem do estado-maior viram metros ao longo da estrada e de lado, e é isso que a formação de marcha repõe
troca('function kMarchaSalva(S){','function kMarchaLiga(S,on,quieto){',
r'''function kDifA(a){return ((a%(2*Math.PI))+3*Math.PI)%(2*Math.PI)-Math.PI}
// x, z (e o rumo f) em [metros adiante da âncora da companhia ao longo da estrada, metros para a direita, rumo menos o da estrada];
// longe da estrada (mais de 25 m), no quadro da companhia
function kMarchaOnde(S,A,longe,x,z,f){if(longe){const G=[Math.sin(S.gf),Math.cos(S.gf)],dx=x-S.ax,dz=z-S.az;return [Math.round((dx*G[0]+dz*G[1])*10)/10,Math.round((dx*G[1]-dz*G[0])*10)/10,kDifA(f-S.gf)]}
  const q=kRotaS(x,z),R=kWP.rotaEm(q[0]);return [Math.round((q[0]-A[0])*10)/10,Math.round(q[1]*10)/10,kDifA(f-Math.atan2(R[2],R[3]))]}
// o lugar de cada homem do estado-maior (pela classe e pela ordem dentro dela: '3.1' é o primeiro pioneiro), tirado da vaga de agora
function kMarchaEst(S,A,longe){const ST=CampSim.ST,est={},nk={};for(let i=0;i<S.nS;i++){if(S.sec[i]>=0||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sbrd[i]||S.sown[i]||S.shs[i]>=0)continue;const K=S.kind[i],j=nk[K]=(nk[K]||0)+1;est[K+'.'+j]=kMarchaOnde(S,A,longe,S.slx[i],S.slz[i],S.slf[i])}return est}
function kMarchaSalva(S){if(!S||!kWP||!kMap.real){kToast('A formação de marcha só vale na estrada da campanha');return}
  const ST=CampSim.ST,A=kRotaS(S.ax,S.az),longe=A[2]>25,sec=[],L=[];
  for(let k=0;k<S.nSec;k++){let n=0;for(let i=0;i<S.nS;i++){if(S.sec[i]!==k||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sbrd[i]||S.sown[i]||S.shs[i]>=0)continue;n++}
    if(!n){sec.push(null);continue}const c=S.secAnc(k),q=kMarchaOnde(S,A,longe,c[0],c[1],S.secFace(k));sec.push([q[0],Math.max(-30,Math.min(30,q[1])),S.secOwn[k]?S.sform[k]:0,S.secOwn[k]?S.sfil[k]:0,q[2]]);L.push([q[0],kSecNome(S,k)])}
  const wag=(kWag||[]).map(function(w,i){const v=kWagHold!==null?Math.min(kWagHold,kProg+12)-i*10:kWagS(w);return Math.round((v-A[0])*10)/10});if(wag.length)L.push([wag.reduce(function(a,b){return a+b},0)/wag.length,trL('carroças','wagons')]);
  kMarcha.F={sec:sec,wag:wag,div:S.div,est:kMarchaEst(S,A,longe),v:91};kMarchaGuarda(S);L.sort(function(a,b){return b[0]-a[0]});
  for(let k=0;k<16;k++)S.secSolto[k]=0;kMarcha.on=true;kMarcha.t=0;kWagHold=null;S.sel=-1;S.man=-1;kWagSel=false;kMarchaStep(0,S);kUi();
  kToast(trL('Formação de marcha salva','March formation saved')+': '+L.map(function(q){return q[1]}).join(' · ')+'. '+trL('Toque na companhia para reorganizar.','Tap the company to regroup.'))}
''')

# ---- MARCHA: a cada passo (antes, a cada quarto de segundo, e a âncora do pelotão andava-parava-andava), com o rumo guardado de
# cada pelotão e o estado-maior no lugar dele
troca('function kMarchaStep(dt,S){','// a vaga de cada carroça no comboio',
r'''function kMarchaStep(dt,S){if(!kMarcha.on||!kMarcha.F||!kWP||!kMap.real)return;
  const F=kMarcha.F,A=kRotaS(S.ax,S.az),longe=A[2]>25,G=[Math.sin(S.gf),Math.cos(S.gf)];let nov=false;kMarcha.sA=A[0];kMarcha.longe=longe;
  // uma formação salva antes da v91 não tem o estado-maior: fica onde ele está agora (atrás da coluna)
  if(!F.est)F.est=kMarchaEst(S,A,longe);
  const em=function(q){if(!longe){const R=kWP.rotaEm(Math.max(0,Math.min(kWP.total,A[0]+q[0])));return [R[0]-kOx+R[3]*q[1],R[1]-kOz-R[2]*q[1],Math.atan2(R[2],R[3])+(q[4]||0)]}
    return [S.ax+G[0]*q[0]+G[1]*q[1],S.az+G[1]*q[0]-G[0]*q[1],S.gf+(q[4]||0)]};
  for(let k=0;k<S.nSec&&k<F.sec.length;k++){const q=F.sec[k];if(!q||S.secSolto[k])continue;const p=em(q);
    const era=S.secOwn[k]===2;S.secPrende(k,p[0],p[1],p[2]);if(!era){S.sform[k]=q[2]||0;S.sfil[k]=q[3]||0;nov=true}}
  {const ST=CampSim.ST,nk={};for(let i=0;i<S.nS;i++){if(S.sec[i]>=0||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sbrd[i]||S.sown[i]||S.shs[i]>=0)continue;const K=S.kind[i],j=nk[K]=(nk[K]||0)+1,q=F.est[K+'.'+j];if(!q)continue;const p=em([q[0],q[1],0,0,q[2]]);S.estVaga(i,p[0],p[1],p[2])}}
  if(nov)S.reslot()}
''')
open('boneco/camp_page.js','w',encoding='utf-8').write(s);print('page v91 ok',len(s))
