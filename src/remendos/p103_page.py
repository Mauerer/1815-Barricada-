# v103: roda o p102_page.py e aplica por cima A RECARGA DE JOELHO E OS AVISOS DO FOGO POR FILEIRAS.
# 1) 'kload': 64 quadros novos na tabela do fuzileiro. A mesma recarga de sempre (as mãos, a cabeça e o cartucho nos mesmos
#    tempos), com o corpo de joelho: logo depois do tiro ele dá um passo com o pé esquerdo e põe o joelho direito no chão enquanto
#    baixa a arma para escorvar; para carregar e socar, segura o mosquete quase em pé, perto do corpo, com o coice no chão logo à
#    frente dos joelhos, e sobe o braço até a boca do cano; a vareta sai e entra em puxadas curtas; ao engatilhar, levanta e aponta.
#    Só quem recarrega numa linha que atira por fileiras (S.sajo, da simulação v103) usa estes quadros; os outros recarregam de pé.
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
TLK=r'''// v103.1: RECARREGAR DE JOELHO (o fogo por fileiras). A mesma recarga (TL: as mãos, o cartucho e a cabeça nos mesmos tempos), com o
// corpo de joelho (o direito no chão, o pé esquerdo à frente) e o mosquete PERTO do corpo: para carregar e socar, o coice fica no
// chão logo à frente dos joelhos (12 cm para a direita, 55 cm à frente) e a arma quase em pé, inclinada 17° para trás e 5° para a
// direita, com a boca ao lado da barretina; a mão esquerda segura o cano na altura do peito. De joelho, a boca de um mosquete em pé
// fica acima da cabeça: a mão direita sobe até ela com o braço erguido, e a vareta sai e entra em puxadas curtas (cinco em vez de
// três), para a mão nunca passar de 10 cm acima da boca do cano. Conferido quadro a quadro (rel/_kcheck.js): a mão alcança sempre
// (o braço tem 62 cm) e o cano não passa perto dos braços, do tronco, da cabeça nem das pernas. (A primeira versão plantava o coice
// a 78 cm, no meio, e deitava a arma para o ombro direito: o cano atravessava o braço e o braço torcia para alcançar a boca.)
const K_TLK=(function(){const KN={ry:.52,lhx:-1.4,lkx:1.5,rhx:.05,rkx:1.62},B_KP=BP(Object.assign({yaw:-.3,ty:-.12,tx:.06,tz:-.02},KN)),B_KC=BP(Object.assign({yaw:-.1,ty:.04,tx:.02},KN));
  const mk=function(dx,dz,ex,el){const t=.29+ex,l=.08+el;return MP([-.12+dx,.004,.55+dz],[-Math.sin(l),Math.cos(t)*Math.cos(l),-Math.sin(t)],[0,Math.sin(t),Math.cos(t)],'f')};
  const KL=mk(0,-.02,-.02,0),KM=mk(-.01,0,0,0),KM2=mk(-.01,.01,.02,.04);
  const body=[{t:0,b:B_AIM,f:0},{t:.2,b:B_AIM,f:0},{t:.62,b:BP({ry:RY-.15,yaw:-.36,ty:-.2,tx:.16,lhx:-.66,lkx:.62,rhx:.24,rkx:.66})},{t:1.0,b:BP({ry:.63,yaw:-.33,ty:-.15,tx:.12,lhx:-1.25,lkx:1.32,rhx:.12,rkx:1.38})},{t:1.3,b:B_KP,f:0},
    {t:1.65,b:BP({ty:-.24,tz:.03,tx:.07},B_KP)},{t:2.05,b:BP({ty:-.22,tz:.02,tx:.07},B_KP)},{t:2.45,b:BP({tx:.13,ty:-.1},B_KP)},{t:2.7,b:BP({tx:.16,ty:-.08},B_KP)},{t:3.05,b:B_KP},{t:3.6,b:B_KP,f:0},
    {t:4.35,b:BP({tx:.1},B_KC),f:.3},{t:5.0,b:BP({tx:.08},B_KC)},{t:5.3,b:B_KC},{t:6.6,b:BP({tz:-.03},B_KC)},{t:7.2,b:B_KC},{t:7.6,b:BP({tx:.08},B_KC)},{t:8.0,b:BP({tx:.08},B_KC)},{t:9.4,b:BP({tz:-.03},B_KC)},{t:9.95,b:B_KC,f:0},
    {t:10.35,b:BP({ry:.64,yaw:-.2,ty:-.12,tx:.22,lhx:-1.22,lkx:1.25,rhx:.12,rkx:1.32})},{t:10.68,b:BP({ry:RY-.12,yaw:-.28,ty:-.18,tx:.12,lhx:-.6,lkx:.55,rhx:.24,rkx:.5})},{t:10.95,b:B_READY},{t:11.4,b:B_AIM,f:0},{t:RT,b:B_AIM,f:0}];
  const mus=[{t:0,m:AIM_M,f:0},{t:.45,m:AIM_M,f:0},{t:1.0,m:PRIME_M,f:0},{t:1.6,m:PRIME_M2,f:.5},{t:2.2,m:PRIME_M2,f:.5},{t:3.0,m:PRIME_M,f:0},{t:3.6,m:PRIME_M,f:0},
    {t:4.35,m:KL,f:0},{t:5.0,m:KL,f:0},{t:5.3,m:KM,f:0},{t:6.3,m:KM2,f:.4},{t:6.95,m:KM,f:.4},{t:8.4,m:KM,f:.4},{t:9.2,m:KM2,f:.4},{t:9.85,m:KM,f:0},{t:10.05,m:KM,f:0},
    {t:10.65,m:READY_M,f:0},{t:10.85,m:READY_M,f:0},{t:11.4,m:AIM_M,f:0},{t:RT,m:AIM_M,f:0}];
  // a vareta em puxadas curtas: a mão vai de 1,435 a 1,63 ao longo da arma (a boca do cano está em 1,53)
  const H=1.63,rod=[RK(0,.985,CH,PI,-.45),RK(5.3,.985,CH,PI,-.45)];
  let cy=.985,gg=-.45,t=5.3;const n=Math.ceil((1.95-.985)/(H-1.435)),st=(1.95-.985)/n,dt=(6.6-5.3)/n;
  for(let k=0;k<n;k++){cy+=st;rod.push(RK(t+dt*.62,cy,CH,PI,gg));if(k<n-1){gg+=st;rod.push(RK(t+dt,cy,CH,PI,gg))}t+=dt}
  rod.push(RK(6.95,1.975,BO,2*PI,cy-gg-1.975),RK(7.2,1.255,BO,2*PI,.305),RK(7.35,H-.44,BO,2*PI,.44),RK(7.58,1.13,BO,2*PI,.44),RK(7.72,H-.45,BO,2*PI,.44),RK(7.95,1.13,BO,2*PI,.44));
  let c2=1.13,g2=.44;const m=Math.ceil((2.0-1.13)/(H-1.46)),s2=(2.0-1.13)/m,d2=(9.36-7.95)/m;t=7.95;
  for(let k=0;k<m;k++){c2+=s2;rod.push(RK(t+d2*.6,c2,BO,2*PI,g2));if(k<m-1){g2-=s2;rod.push(RK(t+d2,c2,BO,2*PI,g2))}t+=d2}
  rod.push(RK(9.62,1.925,CH,PI,1.925-(c2+g2)),RK(9.85,1.1,CH,PI,-.4),RK(10.0,.985,CH,PI,-.45),RK(RT,.985,CH,PI,-.45));
  // a mão esquerda segura o cano na altura do peito; a cabeça olha a boca do cano (acima dela); o cotovelo direito abre para o lado
  const lh=TL.lh.map(function(k){return (k.t>=4.35&&k.t<=10.05)?{t:k.t,a:['m',.03,.92,0],f:k.f}:k}),
    head=TL.head.map(function(k){return (k.t>=5.8&&k.t<=10.1)?{t:k.t,look:['m',0,1.45,.03],dx:k.t>=7.2&&k.t<=8.0?.06:0}:k}),
    er=TL.er.map(function(k){return (k.t>=5.3&&k.t<=9.75)?{t:k.t,v:[-.45,.42,-.02,.85],f:k.f}:k});
  return {mus:mus,body:body,rh:TL.rh,lh:lh,er:er,el:TL.el,head:head,rod:rod,rodOut:TL.rodOut,cart:TL.cart,gc:[]}})();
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
