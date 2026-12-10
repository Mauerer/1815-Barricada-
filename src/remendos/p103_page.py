# v103: roda o p102_page.py e aplica por cima A RECARGA DE JOELHO E OS AVISOS DO FOGO POR FILEIRAS.
# 1) 'kload': 64 quadros novos na tabela do fuzileiro. A mesma recarga de sempre (as mãos, a vareta, a cabeça e o cartucho nos
#    mesmos tempos), com o corpo de joelho: logo depois do tiro ele dá um passo com o pé esquerdo e põe o joelho direito no chão
#    enquanto baixa a arma para escorvar; para socar a carga, o coice fica no chão bem à frente e a boca do cano inclinada para o
#    ombro direito (de joelho, o braço não alcança a boca de um mosquete em pé); ao engatilhar, levanta e aponta. Só quem recarrega
#    numa linha que atira por fileiras (S.sajo, da simulação v103) usa estes quadros; os outros recarregam de pé, como antes.
# 2) Os avisos: na primeira vez que uma linha passa ao fogo por fileiras, uma dica explica; nas outras (no máximo de minuto em
#    minuto), um aviso curto. Um sargento perto da linha diz uma das falas já gravadas que cabem ("Firmes, rapazes. Esperem a
#    ordem.", "Ombro com ombro! Ninguém sai da fila!", "Cada tiro conta, rapazes!"), na língua dele. Infectados pelas costas da
#    linha (quando um dos de trás mira neles): um aviso, no máximo a cada 45 s.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p102_page.py'): sys.exit('p103_page: o p102_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p103_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# a tabela do fuzileiro ganha a recarga de joelho no fim (os quadros que já existiam não mudam de número)
rep("['care',12],['pc',1],['g1',20],['g2',20]]),","['care',12],['pc',1],['g1',20],['g2',20],['kload',64]]),")
rep("K_ALT={aim:'guard',fire:'guard',load:'stand',","K_ALT={aim:'guard',fire:'guard',load:'stand',kload:'load',")
TLK=r'''// v103: RECARREGAR DE JOELHO (o fogo por fileiras). A mesma recarga (TL: as mãos, a vareta, a cabeça e o cartucho nos mesmos
// tempos), com o corpo de joelho (o direito no chão, o pé esquerdo à frente) e, da hora de virar o mosquete até a vareta voltar, o
// coice no chão bem à frente e a boca inclinada para o ombro direito (0,55 rad para trás, 0,14 para a direita): de joelho, o braço
// não alcança a boca de um mosquete em pé. Desce logo depois do tiro, enquanto baixa a arma para escorvar, e levanta ao engatilhar.
const K_TLK=(function(){const KN={ry:.52,lhx:-1.4,lkx:1.5,rhx:.05,rkx:1.62},B_KP=BP(Object.assign({yaw:-.3,ty:-.12,tx:.06,tz:-.02},KN)),B_KC=BP(Object.assign({yaw:-.12,ty:.02,tx:.04},KN));
  const qx=new THREE.Quaternion(),qz=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),.14);
  const inc=function(m,dz,ex){qx.setFromAxisAngle(new THREE.Vector3(1,0,0),-(.55+ex));const A=m.a.clone().applyQuaternion(qx).applyQuaternion(qz),U=m.u.clone().applyQuaternion(qx).applyQuaternion(qz);return MP([m.b.x-.06,m.b.y,.78+dz],[A.x,A.y,A.z],[U.x,U.y,U.z],'f')};
  const KL=inc(CAST_L,-.05,-.06),KM=inc(CAST_M,0,0),KM2=inc(CAST_M2,0,0),sub=function(m){return m===CAST_L?KL:m===CAST_M?KM:m===CAST_M2?KM2:m};
  const body=[{t:0,b:B_AIM,f:0},{t:.2,b:B_AIM,f:0},{t:.62,b:BP({ry:RY-.15,yaw:-.36,ty:-.2,tx:.16,lhx:-.66,lkx:.62,rhx:.24,rkx:.66})},{t:1.0,b:BP({ry:.63,yaw:-.33,ty:-.15,tx:.12,lhx:-1.25,lkx:1.32,rhx:.12,rkx:1.38})},{t:1.3,b:B_KP,f:0},
    {t:1.65,b:BP({ty:-.24,tz:.03,tx:.07},B_KP)},{t:2.05,b:BP({ty:-.22,tz:.02,tx:.07},B_KP)},{t:2.45,b:BP({tx:.13,ty:-.1},B_KP)},{t:2.7,b:BP({tx:.16,ty:-.08},B_KP)},{t:3.05,b:B_KP},{t:3.6,b:B_KP,f:0},
    {t:4.35,b:BP({tx:.17},B_KC),f:.3},{t:5.0,b:BP({tx:.16},B_KC)},{t:5.3,b:B_KC},{t:6.2,b:BP({tx:.03,tz:-.035},B_KC)},{t:7.1,b:B_KC},{t:7.6,b:BP({tx:.15},B_KC)},{t:8.0,b:BP({tx:.15},B_KC)},{t:8.85,b:BP({tx:.03,tz:-.035},B_KC)},{t:9.95,b:B_KC,f:0},
    {t:10.35,b:BP({ry:.64,yaw:-.2,ty:-.12,tx:.22,lhx:-1.22,lkx:1.25,rhx:.12,rkx:1.32})},{t:10.68,b:BP({ry:RY-.12,yaw:-.28,ty:-.18,tx:.12,lhx:-.6,lkx:.55,rhx:.24,rkx:.5})},{t:10.95,b:B_READY},{t:11.4,b:B_AIM,f:0},{t:RT,b:B_AIM,f:0}];
  return {mus:TL.mus.map(function(k){return {t:k.t,m:sub(k.m),f:k.f}}),body:body,rh:TL.rh,lh:TL.lh,er:TL.er,el:TL.el,head:TL.head,rod:TL.rod,rodOut:TL.rodOut,cart:TL.cart,gc:[]}})();
function poseKReload(u,t){runTL(u,K_TLK,Math.max(.0001,t),t,t>RT-.3?t:undefined)}
'''
rep("function kPoses(set){const T2=2*Math.PI,",TLK+"function kPoses(set){const T2=2*Math.PI,")
rep("add('load',function(u,k,n){poseReload(u,RT*(k+.5)/n)},st);",
    "add('load',function(u,k,n){poseReload(u,RT*(k+.5)/n)},st);add('kload',function(u,k,n){poseKReload(u,RT*(k+.5)/n)},st);")
# quem recarrega numa linha que atira por fileiras usa a recarga de joelho (o fuzileiro do 95º, de rifle, demora 30% a mais)
rep("else if(st===ST.S_LOAD){nm='load';k=K?t/8*32:t/8*64}",
    "else if(st===ST.S_LOAD){if(!K&&S.sajo&&S.sajo[i]){nm='kload';k=t/(S.srif[i]?10.4:8)*64}else{nm='load';k=K?t/8*32:t/8*64}}")
# os avisos
EV=r'''// v103: o fogo por fileiras (73: uma linha passa a atirar por fileiras, e[4] = 1, ou volta ao fogo à vontade, 0; 74: uma salva) e a
// retaguarda (75: um dos de trás mira num infectado pelas costas da linha). Um sargento perto da linha diz uma das falas já gravadas
let kFfT=-999,kTrasT=-999;
function kFfiBark(){if(K_BARK.ffi)return;const P=function(c,id){return (K_BARK[c]||[]).filter(function(q){return q[0]===id})};K_BARK.ffi=P('ve','SOL_VE_2').concat(P('cen','SOL_CEN_3'),P('tir','SOL_TIR_3'));K_BARKW.ffi=40}
function kEv103(S,e){const k=e[0],x=e[1],z=e[2],now=S.time||0;if(now<kFfT)kFfT=-999;if(now<kTrasT)kTrasT=-999;   // jogo novo: o relógio volta a zero
  if(k===73&&e[4]===1){if(now-kFfT<60)return;kFfT=now;
    if(!kDicas93.ff)kDica93('ff','Fogo por fileiras! Contra uma horda enorme, a linha parada espera os infectados chegarem perto: uma fileira atira e se ajoelha para recarregar, enquanto a outra atira','Fire by ranks! Against a huge horde, the halted line waits for the infected to come close: one rank fires and kneels to reload while the other fires',0);
    else kToast(trL('Fogo por fileiras!','Fire by ranks!'));
    try{kFfiBark();let q=-1,qd=1e9;for(let i=0;i<S.nS;i++){if(i===S.cap||S.ss[i]>=CampSim.ST.S_PIN||S.sec8[i]<0)continue;const sg=S.kind[i]===CampSim.K.SGT,d=Math.hypot(S.sx[i]-x,S.sz[i]-z)-(sg?30:0);if(d<qd){qd=d;q=i}}if(q>=0)kBarkF(S,'ffi',S.sx[q],S.sz[q],q)}catch(er){}}
  else if(k===75){if(now-kTrasT<45)return;kTrasT=now;kToast(trL('Infectados pelas costas! Os de trás se viram primeiro','Infected from behind! The rear rank turns first'))}}
'''
rep("function kEv93(S,e){",EV+"function kEv93(S,e){")
rep("    else if(k>=60&&k<=70)kEv93(S,e);","    else if(k>=60&&k<=70)kEv93(S,e);\n    else if(k===73||k===75)kEv103(S,e);")
open('boneco/camp_page.js','w',encoding='utf-8').write(s)
print('p103_page: ok')
