# v107: roda o p1051_page.py e aplica por cima OS CONSERTOS DE HOUGOUMONT (a página).
# 1) MAIS INFECTADOS, MAIS DEPRESSA: as ondas passam a 90, 140, 190, 230, 260 e 290 (eram 68 a 240); nascem mais perto e ninguém
#    anda a menos de 1,15 m/s no caminho até a fazenda (antes um terço arrastava-se a 0,6 m/s e a onda chegava aos poucos).
# 2) OS INFECTADOS SABEM POR ONDE ENTRAR: quem não é escalador (agora a maioria: 70% na primeira onda, 50% na última) vai pelo
#    caminho até a entrada mais perto (S.zvolta, veja o p107_sim): o portão sul, o portão norte ou a brecha da sebe; bate na
#    barricada ou no portão até ceder. O anel de pontos em volta da fazenda deixa de ser usado.
# 3) O PORTÃO SUL: as folhas são desenhadas à parte (fechado e escorado; arrombado depois de ceder), com o aviso do capitão.
# 4) OCUPAR: tocar numa casa já ocupada com outro pelotão escolhido põe mais gente lá (antes a guarnição inteira saía); só sai
#    quem é do pelotão escolhido (ou todos, sem pelotão escolhido). O aviso diz quantos entraram e quantos lugares sobram; a ordem
#    enche todos os lugares livres (janelas e reserva), não só 10.
# 5) Mais cartuchos nas carroças de Hougoumont (330 cada; eram 230), para as ondas maiores.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p1051_page.py'): sys.exit('p107_page: o p1051_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p107_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
# a simulação: a reserva das casas e a ordem que enche a casa
rep("kS=CampSim({half:kMap.half,","kS=CampSim({garRes:1,garMax:30,half:kMap.half,")
# ---- 1) as ondas
rep("K_ONDAS_HG=[68,110,150,180,210,240]","K_ONDAS_HG=[90,140,190,230,260,290]")
rep("if(lado==='s'){u=-60+Math.random()*(E+70);v=-34-Math.random()*60}else if(lado==='l'){u=E+11+Math.random()*40;v=-6+Math.random()*74}else if(lado==='o'){u=-48-Math.random()*40;v=-30+Math.random()*80}",
    "if(lado==='s'){u=-50+Math.random()*(E+60);v=-30-Math.random()*38}else if(lado==='l'){u=E+11+Math.random()*28;v=-6+Math.random()*74}else if(lado==='o'){u=-40-Math.random()*28;v=-30+Math.random()*80}")
rep("S.zass[zi]=Math.random()<Math.min(.75,.5+.05*k)?1:0;","S.zsp[zi]=Math.max(S.zsp[zi],1.15+Math.random()*.4);S.zass[zi]=Math.random()<Math.min(.5,.3+.04*k)?1:0;")
# quem não é escalador vai atrás dos homens pelo caminho, desde que nasce
rep("S.zix[zi]=at2[0];S.ziz[zi]=at2[1];S.zit[zi]=80+Math.random()*40;S.ztg[zi]=-1;",
    "if(S.zass&&!S.zass[zi]){const hq=kHgAlvo(S,w[0],w[1]);if(hq)at2=hq}S.zix[zi]=at2[0];S.ziz[zi]=at2[1];S.zit[zi]=80+Math.random()*40;S.ztg[zi]=-1;")
rep("function kCap2Onda(S,k){","""// v107: para onde vai quem não é escalador: o homem de pé mais perto em linha reta (o caminho até ele, a simulação acha)
function kHgAlvo(S,x,z){const ST=CampSim.ST;let b=-1,bd=1e12;for(let j=0;j<S.nS;j++){if(S.ss[j]>=ST.S_DOWN||S.ss[j]===ST.S_PIN)continue;const ex=S.sx[j]-x,ez=S.sz[j]-z,e2=(ex*ex+ez*ez)*(.6+Math.random()*.8);if(e2<bd){bd=e2;b=j}}return b<0?null:[S.sx[b],S.sz[b]]}
function kCap2Onda(S,k){""")
# o anel: com S.zvolta, quem está fora e parado (ou chegou aonde ia) vai atrás dos homens pelo caminho
rep("    // o ponto do anel mais perto; longe dele, vai até ele; junto dele, segue para o próximo (ou entra)\n",
    "    if(S.zvolta){if(S.zass[i]===2)continue;const hq=kHgAlvo(S,S.zx[i],S.zz[i]);if(hq){S.zs[i]=ST.Z_WALK;S.zix[i]=hq[0];S.ziz[i]=hq[1];S.zit[i]=60;S.zsur[i]=1;S.zc[i]=-1;S.ztg[i]=-1;S.zth[i]=1+Math.random()*2}continue}\n"
    "    // o ponto do anel mais perto; longe dele, vai até ele; junto dele, segue para o próximo (ou entra)\n")
rep("S.barHp=K_BAR_HP;S.fogoLos=1;","S.barHp=K_BAR_HP;S.fogoLos=1;S.zvolta=1;")
rep("if(HG&&kWag)kWag.forEach(function(w){w.ammo=Math.round(230*kDif().mun)});","if(HG&&kWag)kWag.forEach(function(w){w.ammo=Math.round(330*kDif().mun)});")
rep("kObjetivo(trL('Preparem a defesa: barricadas no portão norte e na brecha da sebe','Prepare the defence: barricade the north gate and the gap in the hedge'));",
    "kObjetivo(trL('Preparem a defesa: barricadas no portão norte e na brecha da sebe; o portão sul está fechado e escorado','Prepare the defence: barricade the north gate and the gap in the hedge; the south gate is shut and propped'));")
# ---- 3) os portões: o desenho e os acontecimentos
rep("function kBarCede(S,x,z,tp){","""// v107: OS PORTÕES que cedem (S.portoes): as folhas fechadas (t 5) ou arrombadas (t 6), desenhadas com as obras
function kPortDes(S){if(!kWorks||!S||!S.portoes)return;for(let k=kWorkM.length-1;k>=0;k--){const w=kWorkM[k];if(w.t===5||w.t===6){if(w.m){kWorks.remove(w.m);w.m.geometry.dispose()}kWorkM.splice(k,1)}}
  S.portoes.forEach(function(p){const g=Cenario.Geo(),q=p.hp>0?0:1;g.at(p.x,kHgt(p.x,p.z),p.z,p.ry,function(){Cenario.portaoHG(g,q)});const o=g.out(),m=cenMesh(kWorks,o.P,o.C,CEN_MAT,false);kWorkM.push({x:p.x,z:p.z,t:q?6:5,m:m})})}
let kPortAv=0;
function kPortCede(S,k){kPortDes(S);kDiz([trL('O portão sul cedeu! Estão entrando pelo arco!','The south gate is down! They are coming through the arch!')]);kToast(trL('O portão sul foi arrombado','The south gate has been broken down'));try{SND.play('madeira',1,.8,.5)}catch(e){}}
function kBarCede(S,x,z,tp){""")
rep("    else if(k===47)kBarCede(S,e[1],e[2],e[4]);","    else if(k===47){kBarCede(S,e[1],e[2],e[4]);if(e[4]===5)kPortCede(S,e[5])}else if(k===48&&e[4]===5){const t=performance.now();if(t-kPortAv>20000){kPortAv=t;kToast(trL('Estão batendo no portão sul: a madeira estala','They are pounding on the south gate: the wood is cracking'))}}")
rep("CampSim.indoors(kS,kMap.casas,K_ZT.length);kJanSync();","CampSim.indoors(kS,kMap.casas,K_ZT.length);kJanSync();kPortDes(kS);")
rep("kWorkM.forEach(function(w){w.x-=dx;w.z-=dz});kObras.forEach(function(o){o.x-=dx;o.z-=dz});","kWorkM.forEach(function(w){w.x-=dx;w.z-=dz});kPortDes(S);kObras.forEach(function(o){o.x-=dx;o.z-=dz});")
# o jogo guardado: a resistência de cada portão
rep("zb:zb,ca:ca,ob:ob,seen:","zb:zb,ca:ca,ob:ob,pt:(S.portoes||[]).map(function(p){return Math.round(p.hp)}),seen:")
rep("  (G.ob||[]).forEach(function(w){const x=w[0]-kOx,z=w[1]-kOz;if(!den(x,z))return;S.addWork(x,z,w[2],w[3]);",
    "  if(G.pt&&S.portoes){G.pt.forEach(function(hp,k){const p=S.portoes[k];if(!p)return;if(hp<=0)S.portaoAbre(k,1);else p.hp=Math.min(p.hp0,hp)});kPortDes(S)}\n  (G.ob||[]).forEach(function(w){const x=w[0]-kOx,z=w[1]-kOz;if(!den(x,z))return;S.addWork(x,z,w[2],w[3]);")
# ---- 4) ocupar
rep("      else if(S.garrisonN(hi)){S.ungarrison(hi);kToast('A guarnição sai da casa')}\n      else if(!S.H[hi].posts.length)kToast('Esta casa não tem janelas para atirar');else{const n=S.garrison(hi);kToast(n?'Ocupar a casa: '+n+(n>1?' homens':' homem')+(S.H[hi].andar?' (dois andares)':''):'Ninguém livre para ocupar a casa');",
    "      else if(!S.H[hi].posts.length)kToast(trL('Esta casa não tem janelas para atirar','This house has no windows to fire from'));\n"
    "      else if(S.garrisonN(hi)&&(S.sel<0&&S.man<0?true:S.man>=0?S.shs[S.man]===hi:S.garrisonSec(hi,S.sel)>0)){const n=S.sel>=0&&S.man<0?S.ungarrison(hi,S.sel):S.ungarrison(hi);kToast(trL('Saem da casa: ','Leaving the house: ')+n+trL(n>1?' homens':' homem',n>1?' men':' man'))}\n"
    "      else if(!S.garrisonLivres(hi))kToast(trL('A casa está cheia: ','The house is full: ')+S.garrisonN(hi)+trL(' homens lá dentro',' men inside'));\n"
    "      else{const n=S.garrison(hi),lv=S.garrisonLivres(hi);kToast(n?trL('Ocupar a casa: ','Occupy the house: ')+n+trL(n>1?' homens':' homem',n>1?' men':' man')+(lv?trL(' (ainda cabem ',' (room for ')+lv+trL(')',' more)'):trL(' (casa cheia)',' (house full)')):trL('Ninguém livre para ocupar a casa','Nobody free to occupy the house'));")
# 6) AS CARROÇAS NÃO TAPAM A PORTA DO CASTELO. Estacionavam em fila ao longo da parede norte do castelo, de ponta a ponta: quem era
#    mandado ocupar o castelo vindo do pátio de baixo ia para a porta norte e ficava parado atrás delas, para sempre. Agora só
#    a primeira fica junto do castelo (a oeste da porta); as outras vão para o canto sudeste do pátio de baixo, fora das passagens.
rep("w.park=[1.5+i*6.6,33.4];w.v=0","w.park=i<1?[1.5,33.4]:[24.5,37+(i-1)*2.5];w.v=0")
# a campanha (capítulo II): as carroças também trazem mais cartuchos
rep("if(!HG&&!res&&kWag){let deu=false;const m=Math.round(230*kDif().mun);","if(!HG&&!res&&kWag){let deu=false;const m=Math.round(330*kDif().mun);")
open('boneco/camp_page.js','w',encoding='utf-8').write(s)
print('p107_page: ok')
