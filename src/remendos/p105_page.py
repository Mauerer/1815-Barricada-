# v105: roda o p104_page.py e aplica por cima A ESCALADA DESENHADA, AS ONDAS MAIORES E OS ESPECIAIS (a página).
# 1) A ESCALADA. Antes, quem passava o muro dava o bote do viral (0,62 s, de um lado para o outro); e os do monte eram bonecos de pé,
#    flutuando a alturas diferentes. Agora há dois quadros novos nos infectados:
#    - 'climb' (8 quadros): estica os braços para o alto do muro, agarra e firma um pé na parede, puxa o peito por cima, põe o
#      joelho no alto, tomba para o outro lado, cai de braços erguidos, aterrissa agachado e se levanta. O corpo sobe pela face do
#      muro, fica em cima e cai do outro lado, no tempo que a simulação dá (1,2 a 1,7 s, conforme a altura do muro);
#    - 'pile' (4 quadros): no monte, os de cima (acima de 42% da altura do muro) arranham o alto do muro de braços esticados, um e
#      depois o outro; os de baixo ficam curvados, apoiados no muro, servindo de degrau.
# 2) ONDAS MAIORES em Hougoumont: 68, 110, 150, 180, 210 e 240 (antes 45, 75, 100, 120, 140 e 160), vezes a dificuldade.
# 3) MAIS ESPECIAIS. Os virais (correm a 4 m/s e dão o bote) eram passados como 'sim' a partir da terceira onda: a partir dela,
#    TODOS eram virais. Agora cada onda tem a sua parte de virais desde a primeira (6%, 12%, 18%, 24%, 30% e 36%, vezes o fator
#    da dificuldade: metade no Recruta, 1,6 no Desesperado); e há mais berradores (3, 5 ou 7% de cada onda, até 6 vivos ao mesmo
#    tempo; antes 1,5 a 3,5% e até 3).
# 4) O CORTE DAS PAREDES vai para as 4 casas ocupadas mais perto do centro da tela (antes, as 3 primeiras da lista).
# 5) OS PONTOS DE ASSALTO: a maior parte dos escaladores de cada onda se reúne fora do alcance dos fuzis e avança de uma vez sobre
#    um ponto de muro ou sebe, onde se amontoa e sobe.
# 6) MAIS CARTUCHOS nas carroças em Hougoumont (230 cada, antes 150).
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p104_page.py'): sys.exit('p105_page: o p104_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p105_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# os quadros novos na tabela dos infectados (e o que os outros conjuntos usam no lugar deles)
rep("['run',12],['leap',6],['mount',8]]","['run',12],['leap',6],['mount',8],['climb',8],['pile',4]]")
rep("leap:'walk',mount:'eat'}","leap:'walk',mount:'eat',climb:'walk',pile:'eat'}")
rep("function zLeap(u,k){setZ(u,ZLEAP[Math.max(0,Math.min(5,k|0))])}",
    """function zLeap(u,k){setZ(u,ZLEAP[Math.max(0,Math.min(5,k|0))])}
// v105: A ESCALADA (de frente para o muro): 0 estica os braços para o alto; 1 agarra o alto e firma o pé na parede; 2 puxa o peito
// por cima, os braços empurrando para baixo; 3 o joelho em cima, agachado no alto do muro; 4 tomba para o outro lado; 5 cai de
// braços erguidos; 6 aterrissa agachado; 7 levanta-se. E O MONTE: 0 e 1, o de cima arranhando o alto do muro (um braço e o outro);
// 2 e 3, o de baixo curvado, apoiado no muro, servindo de degrau
const ZCLIMB=[
  {ry:.95,rz:0,rx:-.05,rrz:0,tx:.05,hx:-.55,hz:0,lsx:-2.95,lsz:-.12,lex:-.15,rsx:-2.85,rsz:.12,rex:-.25,lhx:-.05,lkx:.15,rhx:.1,rkx:.1},
  {ry:.92,rz:0,rx:.08,rrz:.05,tx:.2,hx:-.5,hz:0,lsx:-2.75,lsz:-.1,lex:-.85,rsx:-2.6,rsz:.1,rex:-1.0,lhx:-1.55,lkx:1.95,rhx:.25,rkx:.35},
  {ry:.85,rz:0,rx:.35,rrz:-.04,tx:1.0,hx:-.9,hz:0,lsx:-.75,lsz:-.25,lex:-1.25,rsx:-.7,rsz:.25,rex:-1.3,lhx:-.6,lkx:1.2,rhx:.3,rkx:.6},
  {ry:.52,rz:0,rx:.25,rrz:0,tx:.75,hx:-.65,hz:0,lsx:-1.05,lsz:-.2,lex:-.35,rsx:-.95,rsz:.2,rex:-.4,lhx:-1.45,lkx:2.0,rhx:-.15,rkx:1.95},
  {ry:.6,rz:0,rx:.95,rrz:.03,tx:.45,hx:-1.05,hz:0,lsx:-1.9,lsz:-.25,lex:-.35,rsx:-2.0,rsz:.25,rex:-.3,lhx:-.85,lkx:1.4,rhx:-.55,rkx:1.2},
  {ry:.93,rz:0,rx:.2,rrz:0,tx:.25,hx:-.4,hz:0,lsx:-2.6,lsz:-.3,lex:-.3,rsx:-2.45,rsz:.3,rex:-.35,lhx:-.35,lkx:.55,rhx:-.1,rkx:.35},
  {ry:.5,rz:0,rx:.4,rrz:0,tx:.65,hx:-.85,hz:0,lsx:-.9,lsz:-.25,lex:-.65,rsx:-1.0,rsz:.25,rex:-.6,lhx:-1.3,lkx:1.9,rhx:-1.05,rkx:1.75},
  {ry:.78,rz:0,rx:.15,rrz:0,tx:.45,hx:-.45,hz:0,lsx:-.6,lsz:-.15,lex:-.55,rsx:-.5,rsz:.15,rex:-.5,lhx:-.55,lkx:.85,rhx:-.4,rkx:.7}],
  ZPILE=[
  {ry:.93,rz:0,rx:-.04,rrz:.03,tx:.12,hx:-.6,hz:0,lsx:-2.9,lsz:-.15,lex:-.25,rsx:-2.4,rsz:.15,rex:-.95,lhx:-.15,lkx:.35,rhx:.15,rkx:.15},
  {ry:.91,rz:0,rx:-.04,rrz:-.03,tx:.15,hx:-.55,hz:0,lsx:-2.35,lsz:-.15,lex:-1.0,rsx:-2.95,rsz:.15,rex:-.2,lhx:.15,lkx:.15,rhx:-.2,rkx:.4},
  {ry:.6,rz:0,rx:.5,rrz:.04,tx:.85,hx:-.95,hz:0,lsx:-1.75,lsz:-.25,lex:-.55,rsx:-1.6,rsz:.25,rex:-.7,lhx:-.95,lkx:1.55,rhx:-.7,rkx:1.35},
  {ry:.57,rz:0,rx:.55,rrz:-.04,tx:.92,hx:-1.0,hz:0,lsx:-1.6,lsz:-.25,lex:-.75,rsx:-1.8,rsz:.25,rex:-.5,lhx:-.75,lkx:1.4,rhx:-.95,rkx:1.55}];""")
rep("add('leap',function(u,k){R(u);zLeap(u,k)});",
    "add('leap',function(u,k){R(u);zLeap(u,k)});add('climb',function(u,k){R(u);setZ(u,ZCLIMB[Math.max(0,Math.min(7,k|0))])});add('pile',function(u,k){R(u);setZ(u,ZPILE[(k|0)&3])});")
# o acontecimento 51 (passou o muro): começo, altura do monte, chegada, altura do muro, tempo e rumo
rep("else if(k===51){kFx.puff(new THREE.Vector3(e[1],1.2,e[2]),0x8a7a5a,4,1,.7,.05,3);if(e.length>=7)kZPulo.set(e[3],[S.time,e[4],e[5],e[6]||0,e[1],e[2]])}",
    "else if(k===51){if(e.length>=7)kZPulo.set(e[3],e.length>=9?[S.time,e[4],e[5],e[6]||0,e[1],e[2],e[7]||1.9,e[8]||1.4]:[S.time,e[4],e[5],e[6]||0,e[1],e[2]]);const mx=(e[1]+e[4])/2,mz=(e[2]+e[5])/2;kFx.puff(new THREE.Vector3(mx,kHgt(mx,mz)+(e[7]||1.2),mz),0x8a7a5a,4,1,.7,.05,3)}")
# o desenho da escalada (a de antes, o bote de 0,62 s, fica para os acontecimentos sem a altura do muro)
rep("if(kZPulo.size){const pu=kZPulo.get(i);if(pu){const u=(S.time-pu[0])/.62;if(u>=1||u<0||st>=ST.Z_DYING)kZPulo.delete(i);else{const e=u*u*(3-2*u);zx=pu[1]+(pu[4]-pu[1])*e;zz=pu[2]+(pu[5]-pu[2])*e;zy=pu[3]*(1-e)+Math.sin(Math.PI*u)*.85;nm='leap';k=u<.12?0:u<.24?1:u<.52?2:u<.8?3:u<.92?4:5}}}",
    "if(kZPulo.size){const pu=kZPulo.get(i);if(pu){const u=(S.time-pu[0])/(pu.length>7?pu[7]:.62);if(u>=1||u<0||st>=ST.Z_DYING)kZPulo.delete(i);else if(pu.length>7){const q=kSobe(u,pu[3],pu[6]);zx=pu[1]+(pu[4]-pu[1])*q[0];zz=pu[2]+(pu[5]-pu[2])*q[0];zy=q[1];nm='climb';k=q[2]}else{const e=u*u*(3-2*u);zx=pu[1]+(pu[4]-pu[1])*e;zz=pu[2]+(pu[5]-pu[2])*e;zy=pu[3]*(1-e)+Math.sin(Math.PI*u)*.85;nm='leap';k=u<.12?0:u<.24?1:u<.52?2:u<.8?3:u<.92?4:5}}}")
rep("    else if(st!==ST.Z_IDLE&&S.zpr[i]){",
    "    else if(st!==ST.Z_IDLE&&S.zpl[i]>0){const ob=S.obstArr&&S.zmb[i]>=0?S.obstArr[S.zmb[i]]:null,hw=(ob&&ob.h)||1.9;nm='pile';k=S.zpl[i]>hw*.42?(((S.time*2.2+i*.37)|0)&1):2+(((S.time*1.6+i*.29)|0)&1)}\n    else if(st!==ST.Z_IDLE&&S.zpr[i]){")
# o caminho da escalada: [quanto do caminho (0 no monte, 1 do outro lado), altura do chão do boneco, quadro]
rep("function kHin(k){","""function kSobe(u,h0,hw){const sm=function(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};let p,y,f;
  if(u<.15){p=.05*sm(0,.15,u);y=h0;f=0}else if(u<.3){p=.05+.2*sm(.15,.3,u);y=h0+(Math.max(h0,hw-.95)-h0)*sm(.15,.3,u);f=1}else if(u<.45){p=.25+.15*sm(.3,.45,u);y=Math.max(h0,hw-.95)+(hw-.55-Math.max(h0,hw-.95))*sm(.3,.45,u);f=2}
  else if(u<.6){p=.4+.15*sm(.45,.6,u);y=hw-.55+.55*sm(.45,.6,u);f=3}else if(u<.72){p=.55+.15*sm(.6,.72,u);y=hw;f=4}else if(u<.85){const t=(u-.72)/.13;p=.7+.2*t;y=hw*(1-t*t);f=5}else{p=.9+.1*sm(.85,1,u);y=0;f=u<.95?6:7}
  return [p,Math.max(0,y),f]}
function kHin(k){""")
# as ondas de Hougoumont, maiores
rep("K_ONDAS_HG=[45,75,100,120,140,160]","K_ONDAS_HG=[68,110,150,180,210,240]")
# os virais: uma parte de cada onda, desde a primeira (antes: todos, a partir da terceira)
rep("const zi=S.addZombie(w[0],w[1],Math.floor(Math.random()*K_ZT.length),ST.Z_WALK,.25+k*.06,k>=2?.04:0);",
    "const zi=S.addZombie(w[0],w[1],Math.floor(Math.random()*K_ZT.length),ST.Z_WALK,.25+k*.06,Math.random()<Math.min(.5,(.06+.06*k)*kDif().v));")
# os berradores de Hougoumont
rep("S.barHp=K_BAR_HP;S.fogoLos=1;","S.barHp=K_BAR_HP;S.fogoLos=1;S.pgr=[.03,.05,.07][CFG.dif]||.05;S.ngrMax=6;")
# os escaladores: uma parte de cada onda vai direto aos muros (45% na primeira, 6% a mais a cada onda)
rep("S.zix[zi]=at[0];S.ziz[zi]=at[1];S.zit[zi]=80+Math.random()*40;","if(S.zass)S.zass[zi]=Math.random()<Math.min(.8,.45+.06*k)?1:0;S.zix[zi]=at[0];S.ziz[zi]=at[1];S.zit[zi]=80+Math.random()*40;")
# 5) OS PONTOS DE ASSALTO de cada onda: por lado, alguns pontos de muro ou sebe (S.assalto acha o par fora/dentro no meio de um
#    trecho). 80% dos escaladores (50% de cada onda, mais 5% a cada onda, até 75%) vão a um deles, a passo de 1,3 m/s pelo menos:
#    primeiro se reúnem a 30-40 m dali, fora do alcance dos fuzis (6,5 m na sebe norte), e, juntos metade dos vivos do grupo (ou
#    passados 45 s), avançam todos de uma vez a 1,7 m/s pelo menos, e se amontoam no ponto (veja o p105_sim)
rep("function kCap2Onda(S,k){const ST=CampSim.ST,V=kCap2.V,O=kOndas(),",
    """// v105: OS PONTOS DE ASSALTO, por lado: [de, até, linha, normal para fora (u, v), fundo do ponto de dentro, distância da reunião],
// em coordenadas cruas da fazenda: o muro do pátio do sul e a sebe do jardim (o ponto de dentro passa também o muro de trás), o muro
// de leste do jardim, o muro entre as estrebarias e o celeiro, o muro do pátio norte e a sebe norte do jardim. A reunião fica fora do
// alcance dos fuzis (34 m), menos a da sebe norte (entre ela e a sebe do caminho fundo). Em
// cada onda, dois pontos no sul (o pátio e a sebe), um a leste, um a oeste e um ao norte (o muro ou a sebe)
const K_HG_PA={s:[[10,31,-11.6,0,-1,2.2,40],[40,148,-3.5,0,-1,4.7,40]],l:[[3,63,157,1,0,2.2,36]],o:[[29.5,35.5,-17,-1,0,2.2,34]],n:[[-4,1,69.6,0,1,2.2,30],[34,150,68,0,1,2.2,6.5]]};
function kHgAssaltos(S,k){const V=kCap2.V,R={},Q={s:[0,1],l:[0],o:[0],n:[Math.random()<.5?0:1]},H=S.HALF-6;kCap2.pa=kCap2.pa||[];
  for(const lado in Q){R[lado]=[];const usados=[];Q[lado].forEach(function(t){const T=K_HG_PA[lado][t];for(let tent=0;tent<8;tent++){const a=T[0]+Math.random()*(T[1]-T[0]);if(usados.some(function(b){return b[0]===t&&Math.abs(b[1]-a)<12}))continue;
      const nu=T[3],nv=T[4],fu=nu?T[2]+nu*2:a,fv=nu?a:T[2]+nv*2,du=nu?T[2]-nu*T[5]:a,dv=nu?a:T[2]-nv*T[5],f=kHgM(V,fu,fv),d=kHgM(V,du,dv),q=S.assalto?S.assalto(f[0],f[1],d[0],d[1]):null;
      if(!q)continue;usados.push([t,a]);const ex=q[0]-q[2],ez=q[1]-q[3],e=Math.hypot(ex,ez)||1;let r=null;
      for(let dd=T[6];dd>=4&&!r;dd*=.75){const rx=q[0]+ex/e*dd,rz=q[1]+ez/e*dd;if(Math.abs(rx)<H&&Math.abs(rz)<H&&S.houseAt(rx,rz)<0)r=[rx,rz]}
      const g={q:q,r:r||[q[0],q[1]],m:[],t0:S.time,sol:0};R[lado].push(g);kCap2.pa.push(g);break}})}
  return R}
// a cada meio segundo: o grupo que se reuniu (metade dos vivos a 10 m da reunião, depois de 10 s) ou que esperou 45 s avança de uma vez
function kHgAssaltoStep(S){const C=kCap2,ST=CampSim.ST;if(!C.pa||!C.pa.length)return;
  C.pa=C.pa.filter(function(g){g.m=g.m.filter(function(i){return S.zs[i]<ST.Z_DYING&&S.zass[i]===2&&Math.hypot(S.zix[i]-g.r[0],S.ziz[i]-g.r[1])<10});const vivos=g.m.length;if(!vivos)return false;let perto=0;
    for(const i of g.m){const dx=S.zx[i]-g.r[0],dz=S.zz[i]-g.r[1];if(dx*dx+dz*dz<100)perto++}const t=S.time-g.t0;if(!((t>10&&perto>=Math.max(4,vivos*.5))||t>45))return true;
    for(const i of g.m){S.zix[i]=g.q[0]+(Math.random()-.5)*2.4;S.ziz[i]=g.q[1]+(Math.random()-.5)*2.4;S.zit[i]=90;S.zsp[i]=Math.max(S.zsp[i],1.7)}return false})}
function kCap2Onda(S,k){const ST=CampSim.ST,V=kCap2.V,O=kOndas(),""")
rep("E=K_HG_E;let feitos=0;","E=K_HG_E,PA=kHgAssaltos(S,k);let feitos=0;")
rep("if(S.zass)S.zass[zi]=Math.random()<Math.min(.8,.45+.06*k)?1:0;S.zix[zi]=at[0];S.ziz[zi]=at[1];",
    "let at2=at;if(S.zass){S.zass[zi]=Math.random()<Math.min(.75,.5+.05*k)?1:0;const L=S.zass[zi]&&Math.random()<.8?PA[lado]:null;if(L&&L.length){const g=L[(Math.random()*L.length)|0];S.zass[zi]=2;S.zax[zi]=g.q[2];S.zaz[zi]=g.q[3];S.zsp[zi]=Math.max(S.zsp[zi],1.3);g.m.push(zi);at2=[g.r[0]+(Math.random()-.5)*8,g.r[1]+(Math.random()-.5)*8]}}S.zix[zi]=at2[0];S.ziz[zi]=at2[1];")
rep("C.ta=(C.ta||0)-dt;if(C.ta<=0){C.ta=2;kCap2Avanca(S)}","C.ta=(C.ta||0)-dt;if(C.ta<=0){C.ta=2;kCap2Avanca(S)}C.tq=(C.tq||0)-dt;if(C.tq<=0){C.tq=.5;kHgAssaltoStep(S)}")
# 6) MAIS CARTUCHOS em Hougoumont: com as ondas 50% maiores, cada carroça traz 230 cartuchos (antes 150), vezes a dificuldade; no
#    teste do capítulo II sem ninguém buscar cartuchos nas carroças, a companhia ficava sem nenhum na quarta onda
rep("Math.round(150*kDif().mun)","Math.round(230*kDif().mun)",2)
rep("em Hougoumont sozinho as carroças trazem pouco: 150 cartuchos cada","em Hougoumont sozinho as carroças trazem pouco: 230 cartuchos cada (v105; eram 150)")
# 4) O CORTE DAS PAREDES (v83) ia para as 3 primeiras casas ocupadas na ordem da lista: com o castelo e as duas casas ocupados,
#    os celeiros e a capela nunca eram cortados e os homens nas seteiras viradas para a câmera ficavam escondidos atrás de 5 m
#    de parede. Agora o corte vai para as 4 casas ocupadas mais perto do centro da tela
rep("const K_CUT_N=3,K_CUT_H=1.3,kCutA=[]","const K_CUT_N=4,K_CUT_H=1.3,kCutL=[],kCutA=[]")
rep("if(a<.5&&kCutK<K_CUT_N&&h){const c=kMap.casas[k],nz=h.s*cSa+h.c*cCa,nx=h.c*cSa-h.s*cCa;kCutA[kCutK].set(h.x,h.z,h.c,h.s);kCutB[kCutK].set(h.hx,h.hz,((c&&c.h0)||0)+(pz&&pz.visible&&!doisA?K_ANDAR:0)+K_CUT_H,h.E||.28);kCutW[kCutK].set(nz>.08?1:0,nz<-.08?1:0,nx>.08?1:0,nx<-.08?1:0);kCutK++}}\n  for(;kCutK<K_CUT_N;kCutK++)kCutB[kCutK].x=0;",
    "if(a<.5&&h)kCutL.push([Math.hypot(h.x-kTx,h.z-kTz)-Math.max(h.hx,h.hz),k,pz&&pz.visible&&!doisA?1:0])}\n  kCutL.sort(function(p,q){return p[0]-q[0]});for(let n=0;n<kCutL.length&&kCutK<K_CUT_N;n++){const k=kCutL[n][1],h=S.H[k],c=kMap.casas[k],nz=h.s*cSa+h.c*cCa,nx=h.c*cSa-h.s*cCa;kCutA[kCutK].set(h.x,h.z,h.c,h.s);kCutB[kCutK].set(h.hx,h.hz,((c&&c.h0)||0)+(kCutL[n][2]?K_ANDAR:0)+K_CUT_H,h.E||.28);kCutW[kCutK].set(nz>.08?1:0,nz<-.08?1:0,nx>.08?1:0,nx<-.08?1:0);kCutK++}kCutL.length=0;\n  for(;kCutK<K_CUT_N;kCutK++)kCutB[kCutK].x=0;")
open('boneco/camp_page.js','w',encoding='utf-8').write(s)
print('p105_page: ok')
