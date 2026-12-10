# v104: HOUGOUMONT, AS CASAS SEM PEDAÇOS DE MURO DENTRO. Lê boneco/cenario.js.v103 (o estado da v103) e escreve boneco/cenario.js.
# Três muros entravam nas casas (o obstáculo de cada pedaço de muro passa 35 cm das pontas, para fechar as quinas):
#  - o muro de oeste do jardim pequeno entrava 50 cm na casa do jardineiro, bem no alto da escada: quem subia para as janelas de
#    cima ficava preso ali (4 dos 6 fuzileiros da casa, na v103);
#  - o portão sul (fechado e escorado) entrava 22 cm na ponta de oeste da mesma casa;
#  - o muro entre a arcada e o castelo entrava 7 cm no canto do castelo.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
s=open('boneco/cenario.js.v103',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p104_cen: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
rep("M(7.6,.2,7.6,-11.6,{tijolo:1,H:1.9,nome:'muro do jardim pequeno'})","M(7.6,-.02,7.6,-11.6,{tijolo:1,H:1.9,nome:'muro do jardim pequeno'})")
rep("P(5.1,3.15,0,g=>arcoHG(g,0,CAL3),{hx:2.6,hz:.5,nome:'portão sul (fechado e escorado)'})","P(5.1,3.15,0,g=>arcoHG(g,0,CAL3),{hx:2.08,hz:.5,nome:'portão sul (fechado e escorado)'})")
rep("M(-2,29.5,2.2,29.5,{H:3})","M(-2,29.5,1.83,29.5,{H:3})")
# a janela da ponta de oeste da casa do jardineiro dava para dentro do arco do portão sul (pegado à casa): os infectados batiam
# nela através do arco. Sai a janela (a casa fica com 9 postos: 4 embaixo, 5 em cima)
rep("janelas:[[0,.7],[1,.2],[1,.5],[1,.8],[2,.5],[0,.3,2.95],","janelas:[[0,.7],[1,.2],[1,.5],[1,.8],[0,.3,2.95],")
# a balaustrada do norte do terraço encostava no muro do pátio da quinta: quem ia do terraço para o portão do jardim (e daí para o
# pátio da quinta) tinha de pular a balaustrada bem na quina, entre a casa do fazendeiro, o muro e ela, e encalhava ali. Agora ela
# começa 1,6 m depois do muro: uma passagem (os degraus do terraço para os canteiros)
rep("P(34.6,33.9,0,g=>balaustradaHG(g,10.8),{hx:5.4,hz:.25,nome:'balaustrada'})","P(35.5,33.9,0,g=>balaustradaHG(g,9),{hx:4.5,hz:.25,nome:'balaustrada'})")
# AS SETEIRAS DO MURO DO JARDIM: o desenho já as tinha (38 em 1815, abertas pelos Coldstream em alturas desiguais); agora o muro
# de tijolo devolve onde cada uma ficou (x ao longo do pedaço, altura) e o obstáculo guarda a lista (set), para a simulação deixar
# atirar por elas. As sebes de Hougoumont ficam marcadas (sebe: folhagem, não pedra)
rep("function muroTijolo(g,len,seed,H,set){H=H||1.5;","function muroTijolo(g,len,seed,H,set){H=H||1.5;const SE=[];")
rep("const x=-len/2+(i+.3+R()*.4)*len/n2,y=Math.min(H-.35,.95+R()*.6);for(const z of [.142,-.142])","const x=-len/2+(i+.3+R()*.4)*len/n2,y=Math.min(H-.35,.95+R()*.6);SE.push([+x.toFixed(3),+y.toFixed(3)]);for(const z of [.142,-.142])")
rep("box(g,[0,H+.05,0],[len/2+.02,.05,.19],CALC);for(const k of [-1,1]){box(g,[k*len/2,(H+.2)/2,0],[.2,(H+.2)/2,.2],TJ[1]);box(g,[k*len/2,H+.26,0],[.25,.06,.25],CALC)}}",
    "box(g,[0,H+.05,0],[len/2+.02,.05,.19],CALC);for(const k of [-1,1]){box(g,[k*len/2,(H+.2)/2,0],[.2,(H+.2)/2,.2],TJ[1]);box(g,[k*len/2,H+.26,0],[.25,.06,.25],CALC)}return SE.length?{set:SE}:undefined}")
rep("if(!ob.passa){if(ob.r)obst.push({x,z,r:ob.r});else obst.push({x,z,hx,hz,ry,h:+(ob.H||alt).toFixed(2)})}",
    "if(!ob.passa){if(ob.r)obst.push({x,z,r:ob.r});else{const o2={x,z,hx,hz,ry,h:+(ob.H||alt).toFixed(2)};if(m&&m.set)o2.set=m.set;if(ob.sebe)o2.sebe=1;obst.push(o2)}}")
rep("{hx:len/n/2+.4,hz:.45,nome:'sebe'}","{hx:len/n/2+.4,hz:.45,nome:'sebe',sebe:1}")
rep("{hx:l/2+.4,hz:.75,nome:'sebe alta'}","{hx:l/2+.4,hz:.75,nome:'sebe alta',sebe:1}")
open('boneco/cenario.js','w',encoding='utf-8').write(s)
print('p104_cen: ok')
