# (parte b do p107_sim.py: roda dentro dele, com s e rep)
# 1) NINGUÉM GOLPEIA ATRAVÉS DE PAREDE. Antes, quem guarnecia uma casa dava baionetadas (e o golpe de misericórdia, que puxava o
#    infectado para dentro) em quem estava do lado de fora, através da parede: a parede da própria casa não contava. Agora, entre um
#    homem dentro de uma casa e um infectado fora dela (ou o contrário) só há golpe por um vão aberto (a porta aberta ou arrombada,
#    a janela quebrada) que esteja a até 1,5 m dos dois; e o infectado não começa a bater num homem que está do outro lado de um muro.
rep("  S.muroPerto=muroPerto;\n","""  S.muroPerto=muroPerto;
  function muroPerto0(x0,z0,x1,z1){const o=FB_IGN;FB_IGN=-1;const r=muroPerto(x0,z0,x1,z1);FB_IGN=o;return r}
  function vaoEntre(i,zi){const a=S.sin[i],b=S.zin[zi];if(a&&b)return false;if(S.sup[i]>=.5)return false;const h=S.H[(a||b)-1];if(!h)return false;
    const sx=S.sx[i],sz=S.sz[i],zx=S.zx[zi],zz=S.zz[zi],um=function(d){if(!d.open)return false;const ax=d.x-sx,az=d.z-sz,bx=d.x-zx,bz=d.z-zz;return ax*ax+az*az<2.25&&bx*bx+bz*bz<2.25};
    for(let k=0;k<h.d.length;k++)if(um(h.d[k]))return true;for(let k=0;k<h.jw.length;k++)if(um(h.jw[k]))return true;return false}
""")
rep("let zi=nearestZ(S.sx[i],S.sz[i],C.reach,S.sf[i],PI);if(zi>=0&&S.fogoLos&&muroPerto(S.sx[i],S.sz[i],S.zx[zi],S.zz[zi]))zi=-1;",
    "let zi=nearestZ(S.sx[i],S.sz[i],C.reach,S.sf[i],PI);if(zi>=0&&S.fogoLos&&muroPerto(S.sx[i],S.sz[i],S.zx[zi],S.zz[zi]))zi=-1;if(zi>=0&&S.sin[i]!==S.zin[zi]&&!vaoEntre(i,zi))zi=-1;")
rep("if(d2<1.0&&S.sin[j]===S.zin[i]){S.zf[i]=Math.atan2(dx,dz);if(S.ss[j]===S_DOWN){",
    "if(d2<1.0&&S.sin[j]===S.zin[i]&&!(S.fogoLos&&!S.zin[i]&&muroPerto0(S.zx[i],S.zz[i],tx,tz))){S.zf[i]=Math.atan2(dx,dz);if(S.ss[j]===S_DOWN){")

# 2) OS PORTÕES QUE CEDEM. O obstáculo com a marca gate (a resistência; em Hougoumont, o portão sul) é um portão fechado: os homens
#    não passam nem atiram por ele; para os infectados é como uma barricada (o caminho deles pode passar por ali, a um custo): quem
#    chega nele bate (até 6 de cada vez gastam a resistência; o acontecimento 34 é a pancada, o 48 a madeira que estala a cada quarto)
#    e, quando cede, o obstáculo sai e a passagem abre (o acontecimento 47 com o tipo 5 e o número do portão). Não se escala.
rep("const obra=b.hx===1.55&&(b.hz===.5||b.hz===.45),","const obra=!!b.gate||(b.hx===1.55&&(b.hz===.5||b.hz===.45)),")
rep("if(m<.28||m>=.8||L<2||(b.hx===1.55&&(b.hz===.5||b.hz===.45)))continue;const ex=S.zx[i]-b.x","if(m<.28||m>=.8||L<2||b.gate||(b.hx===1.55&&(b.hz===.5||b.hz===.45)))continue;const ex=S.zx[i]-b.x")
rep("if(m<.28||m>=.8||L<2||(o.hx===1.55&&(o.hz===.5||o.hz===.45)))continue;const R=","if(m<.28||m>=.8||L<2||o.gate||(o.hx===1.55&&(o.hz===.5||o.hz===.45)))continue;const R=")
rep("  function barDano(dt){","""  S.portoes=[];
  function portoesIni(dx,dz){const old=S.portoes;S.portoes=[];for(let k=0;k<obst.length;k++){const b=obst[k];if(!b.gate||Math.abs(b.x)>1e6)continue;let hp=b.gate;for(let q=0;q<old.length;q++){const p=old[q];if(Math.abs(p.x-(dx||0)-b.x)<.5&&Math.abs(p.z-(dz||0)-b.z)<.5)hp=p.hp}
      if(hp<=0){S.portoes.push({x:b.x,z:b.z,ry:b.ry||0,hx:b.hx,hz:b.hz,hp:0,hp0:b.gate,o:b});b.x=1e7;b.z=1e7;continue}S.portoes.push({x:b.x,z:b.z,ry:b.ry||0,hx:b.hx,hz:b.hz,hp:hp,hp0:b.gate,o:b})}}
  portoesIni(0,0);
  // o portão k cede (ou já vem cedido de um jogo guardado)
  S.portaoAbre=function(k,quieto){const g=S.portoes[k];if(!g||!(g.hp>0))return;g.hp=0;g.o.x=1e7;g.o.z=1e7;navSujo=1;if(!quieto){S.events.push([47,g.x,g.z,g.ry,5,k]);noise(g.x,g.z,60)}};
  function portDano(dt){for(let k=0;k<S.portoes.length;k++){const g=S.portoes[k];if(!(g.hp>0))continue;const c=Math.cos(g.ry),sn=Math.sin(g.ry),R2=(g.hx+.7)*(g.hx+.7)+(g.hz+1.1)*(g.hz+1.1);let n=0;
      for(let i=0;i<S.nZ&&n<8;i++){const st=S.zs[i];if(st>=Z_DYING||st===Z_EAT||st===Z_EATW||S.zin[i])continue;const ex=S.zx[i]-g.x,ez=S.zz[i]-g.z;if(ex*ex+ez*ez>R2)continue;if(Math.abs(ex*c-ez*sn)<g.hx+.5&&Math.abs(ex*sn+ez*c)<g.hz+.95)n++}
      g.n=n;if(!n)continue;const q0=Math.ceil(g.hp/g.hp0*4);g.hp-=Math.min(n,5)*dt;S.events.push([34,g.x,g.z,-1-k]);
      if(g.hp<=0){g.hp=1;S.portaoAbre(k)}else if(Math.ceil(g.hp/g.hp0*4)<q0)S.events.push([48,g.x,g.z,Math.ceil(g.hp/g.hp0*4),5])}}
  function barDano(dt){""")
rep("if(S._bt>=.5){if(S.works.length)barDano(S._bt);pilha(S._bt);S._bt=0}","if(S._bt>=.5){if(S.works.length)barDano(S._bt);if(S.portoes.length)portDano(S._bt);pilha(S._bt);if(S.garRes)reservaSobe();S._bt=0}")
rep("    for(let i=0;i<ogrid.length;i++)ogrid[i]=null;for(let k=0;k<obst.length;k++)oAdd(k);setFaz();","    portoesIni(dx,dz);for(let i=0;i<ogrid.length;i++)ogrid[i]=null;for(let k=0;k<obst.length;k++)oAdd(k);setFaz();")
# quem empurra uma barricada ou um portão (andando também, não só perseguindo) aparece batendo nele
rep("if(hb>=0&&!zh2&&(s2===Z_CHASE||apt)){const Bq=obst[hb];if(Bq.r===undefined){const mq=Math.min(Bq.hx,Bq.hz);if(((Bq.hx===1.55&&(Bq.hz===.5||Bq.hz===.45))||(mq>=.28&&mq<.8&&Math.max(Bq.hx,Bq.hz)>=2))&&(S.zx[i]-ox)*dx+(S.zz[i]-oz)*dz<sp*dt*.5)S.zpr[i]=1}}",
    "if(hb>=0&&!zh2){const Bq=obst[hb];if(Bq.r===undefined){const mq=Math.min(Bq.hx,Bq.hz),ob2=Bq.gate||(Bq.hx===1.55&&(Bq.hz===.5||Bq.hz===.45));if((ob2||((s2===Z_CHASE||apt)&&mq>=.28&&mq<.8&&Math.max(Bq.hx,Bq.hz)>=2))&&(S.zx[i]-ox)*dx+(S.zz[i]-oz)*dz<sp*dt*.5)S.zpr[i]=ob2?2:1}}")

# 3) OS INFECTADOS SABEM POR ONDE ENTRAR (S.zvolta, que Hougoumont liga). Antes, quem não era escalador ia até o muro entre ele e os
#    homens, ficava ali a forçá-lo, desistia e só então dava a volta por um anel de pontos até o portão norte ou a brecha. Agora, quem
#    não é escalador vai sempre pelo caminho (o campo de distâncias até os homens, que passa pelas entradas abertas e, a um custo,
#    pelas barricadas e pelos portões fechados): chega à entrada mais perto pelo caminho, bate na barricada ou no portão até ceder e
#    entra. Vê os homens de longe (80 m), como os escaladores.
rep("      S.zpr[i]=0;\n      if(S.navOn&&!S.zin[i]&&((s2===Z_CHASE","      S.zpr[i]=0;if(S.zvolta&&!ZAS[i]&&!S.zin[i]&&ZRT[i]<20)ZRT[i]=20;\n      if(S.navOn&&!S.zin[i]&&((s2===Z_CHASE")
rep("(S.fogoLos&&ZAS[i]?80:24);if(ZAS[i]===2&&!S.zin[i])","(S.fogoLos&&(ZAS[i]||S.zvolta)?80:24);if(ZAS[i]===2&&!S.zin[i])")

# 4) OCUPAR AS CASAS. Antes: no máximo 10 homens por ordem; e tocar de novo numa casa já ocupada fazia a guarnição inteira sair, mesmo
#    que o jogador quisesse pôr mais gente lá com outro pelotão. Agora: a ordem enche todos os postos livres (S.garMax, se a página
#    disser; senão 10); S.garrisonSec diz quantos do pelotão escolhido estão na casa e S.ungarrison(hi, sec) tira só os dele; e cada
#    casa tem 4 lugares de RESERVA (S.garRes): homens de pé lá dentro, que não atiram (não têm fresta), lutam com quem entra e
#    tomam o posto de quem cai numa janela.
rep("h.d.forEach(function(d){d.hp=30;d.que=0});","h.d.forEach(function(d){d.hp=30;d.que=0});h.nJan=h.posts.length;")
rep("    return h}\n  const hmem=new Map();","""    if(S.garRes&&h.posts.length&&h.d.length){const d0=h.d[0],nR=Math.min(4,Math.floor(h.hx*h.hz*4/12));h.slots.forEach(function(q,k){if(k<nR)h.posts.push({x:q[0],z:q[1],f:Math.atan2(d0.x-q[0],d0.z-q[1]),alto:0,res:1})})}
    return h}
  const hmem=new Map();""")
rep("    kills:0,lost:0,shots:0,","    garRes:o.garRes?1:0,garMax:o.garMax||0,kills:0,lost:0,shots:0,")
rep("livres.sort(function(a,b){return h.posts[b].alto-h.posts[a].alto||a-b});\n    const N=Math.min(10,livres.length);",
    "livres.sort(function(a,b){return (h.posts[a].res?1:0)-(h.posts[b].res?1:0)||h.posts[b].alto-h.posts[a].alto||a-b});\n    const N=Math.min(S.garMax||10,livres.length);")
rep("  S.ungarrison=function(hi){let n=0;for(let i=0;i<S.nS;i++){if(!S.sgar[i]||S.shs[i]<0||(hi>=0&&S.shs[i]!==hi))continue;",
    "  S.garrisonSec=function(hi,sec){let n=0;for(let i=0;i<S.nS;i++)if(S.sgar[i]&&S.shs[i]===hi&&up(i)&&(sec<0||S.sec[i]===sec))n++;return n};\n  S.garrisonLivres=function(hi){const h=S.H[hi];if(!h)return 0;let n=h.posts.length;for(let i=0;i<S.nS;i++)if(S.sgar[i]&&S.shs[i]===hi&&up(i))n--;return Math.max(0,n)};\n"
    "  function reservaSobe(){for(let hi=0;hi<S.H.length;hi++){const h=S.H[hi];if(!h.nJan||h.posts.length===h.nJan)continue;let usado=null,r=-1;for(let i=0;i<S.nS;i++){if(!S.sgar[i]||S.shs[i]!==hi||!up(i))continue;if(!usado)usado=new Uint8Array(h.posts.length);usado[S.spost[i]]=1;const p=h.posts[S.spost[i]];if(p&&p.res&&S.sin[i]&&r<0)r=i}\n"
    "      if(r<0)continue;for(let k=0;k<h.nJan;k++)if(!usado[k]){S.spost[r]=k;if(S.sst[r]===2)S.sst[r]=1;break}}}\n"
    "  S.ungarrison=function(hi,sec){let n=0;for(let i=0;i<S.nS;i++){if(!S.sgar[i]||S.shs[i]<0||(hi>=0&&S.shs[i]!==hi)||(sec>=0&&S.sec[i]!==sec))continue;")
# o homem na reserva não atira (está no meio da casa, sem fresta)
rep("        if(C.gun&&!mv){const range=","        const hq2=S.sgar[i]&&S.shs[i]>=0?S.H[S.shs[i]]:null,pq2=hq2?hq2.posts[S.spost[i]]:null;\n        if(C.gun&&!mv&&!(pq2&&pq2.res)){const range=")

# 5) O CAMPO DE DISTÂNCIAS dos infectados não conta quem está no andar de cima (eles não o alcançam nem o escolhem como presa):
#    antes, a porta de uma casa só com gente em cima era um sorvedouro, onde os que iam pelo caminho ficavam parados aos montes
rep("for(let i=0;i<S.nS;i++){if(S.ss[i]>=S_PIN)continue;if(S.sin[i]){const h=S.H[S.sin[i]-1];","for(let i=0;i<S.nS;i++){if(S.ss[i]>=S_PIN||S.sup[i]>=1)continue;if(S.sin[i]){const h=S.H[S.sin[i]-1];")

# 6) SÓ OS ESCALADORES FAZEM MONTE. Quem vai pelo caminho e roça num muro (a multidão que corre ao longo dele) não conta para o monte
#    nem é levantado por cima do muro
rep("ZPL[i]=0;ZPN[i]=0;const hb=ZMB[i];if(hb<0)continue;","ZPL[i]=0;ZPN[i]=0;const hb=ZMB[i];if(hb<0||(S.zvolta&&!ZAS[i]))continue;")

# 7) A MARCA DE "DENTRO DA CASA" DADA DO LADO ERRADO. Quem ia entrar numa casa ganhava a marca ao ficar alinhado com o vão aberto
#    (a 26 cm para o lado) e "a menos de 1,5 m à frente dele" - sem limite para trás: um infectado do outro lado da casa (ou do muro
#    atrás dela, a 15 m), alinhado com uma janela quebrada, ganhava a marca de dentro, deixava de seguir o caminho e ficava a
#    empurrar a parede ou o muro para sempre. Agora a marca só vem entre 1,5 m à frente do vão e 1,6 m para dentro; e quem tem a
#    marca mas está a mais de 1,8 m fora das paredes da casa perde-a.
rep("if(lat<.26&&sd<1.5){FL[i]=h.id+1;out[0]=d.x-d.nx*1.0;out[1]=d.z-d.nz*1.0}","if(lat<.26&&sd<1.5&&sd>-1.6){FL[i]=h.id+1;out[0]=d.x-d.nx*1.0;out[1]=d.z-d.nz*1.0}")
rep("      S.zth[i]-=h;if(S.zth[i]<=0&&st!==Z_ATK&&st!==Z_EATW&&st!==Z_LEAP&&st!==Z_MOUNT){",
    "      S.zth[i]-=h;if(S.zth[i]<=0&&S.zin[i]){const hz0=S.H[S.zin[i]-1];if(hz0){loc(hz0,S.zx[i],S.zz[i]);if(Math.abs(LX)>hz0.hx+1.8||Math.abs(LZ)>hz0.hz+1.8)S.zin[i]=0}}\n      if(S.zth[i]<=0&&st!==Z_ATK&&st!==Z_EATW&&st!==Z_LEAP&&st!==Z_MOUNT){")

# 8) NÃO FICAM TODOS NA MESMA PORTA. Arrombado o portão, centenas iam atrás dos homens da casa mais perto e ficavam amontoados diante
#    da porta dela (só três batem nela, e por ela passa um de cada vez). Agora, quem está no meio de um aperto (5 ou mais no seu
#    quadrado de 3 m) e não está batendo dá preferência a quem está fora de casa: os de trás seguem para os outros homens
rep("let best=-1,bd=sight*sight;\n        if(!far||st===Z_CHASE)for(let j=0;j<S.nS;j++){","let best=-1,bd=sight*sight;const cw7=S.zvolta&&!S.zin[i]&&crowd(i)>=5?400:2.2;\n        if(!far||st===Z_CHASE)for(let j=0;j<S.nS;j++){")
rep("d2=(dx*dx+dz*dz)*(sj===S_DOWN?.8:1+S.snat[j]*.9)*(S.sin[j]!==S.zin[i]?2.2:1);if(d2<bd){bd=d2;best=j}}","d2=(dx*dx+dz*dz)*(sj===S_DOWN?.8:1+S.snat[j]*.9)*(S.sin[j]!==S.zin[i]?cw7:1);if(d2<bd){bd=d2;best=j}}")

# 9) A PORTA APINHADA DEIXA DE CHAMAR. O campo de distâncias leva cada infectado à fonte mais perto pelo caminho; a porta de uma casa
#    com gente dentro é uma fonte, e passa um de cada vez por ela: arrombado o portão, centenas ficavam parados diante da primeira
#    porta, mesmo perseguindo homens que estavam noutro lugar. Agora a porta com 5 ou mais infectados a até 5 m dela entra no campo
#    com um custo (10 m por infectado a mais, até 200 m): os que chegam depois seguem para as outras portas e para os homens de fora
rep("function zCampoIni(){zFn.fill(65535);zH=zT=zH2=zT2=0;const poe=function(x,z){const q=navLado(x,z,null);if(q>=0&&zFn[q]!==0&&zT<NQ+4096){zFn[q]=0;zQ[zT++]=q}};",
    "function zCampoIni(){zFn.fill(65535);zH=zT=zH2=zT2=0;const PEND=[],poe=function(x,z,off){const q=navLado(x,z,null);if(q<0)return;if(off>0){PEND.push([off,q]);return}if(zFn[q]!==0&&zT<NQ+4096){zFn[q]=0;zQ[zT++]=q}},\n"
    "      cheio=function(d){const fx=d.x+d.nx*1.15,fz=d.z+d.nz*1.15;let n=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=Z_DYING||S.zin[i])continue;const ex=S.zx[i]-fx,ez=S.zz[i]-fz;if(ex*ex+ez*ez<25)n++}return n<5?0:Math.min(400,20*(n-4))};")
rep("if(S.sin[i]){const h=S.H[S.sin[i]-1];if(h)for(let k=0;k<h.d.length;k++){const d=h.d[k];poe(d.x+d.nx*1.15,d.z+d.nz*1.15)}continue}poe(S.sx[i],S.sz[i])}\n    zJob=zT?1:0;",
    "if(S.sin[i]){const h=S.H[S.sin[i]-1];if(h&&h._zv!==S.time){h._zv=S.time;for(let k=0;k<h.d.length;k++){const d=h.d[k];poe(d.x+d.nx*1.15,d.z+d.nz*1.15,S.zvolta?cheio(d):0)}}continue}poe(S.sx[i],S.sz[i],0)}\n"
    "    PEND.sort(function(a,b){return a[0]-b[0]});for(let k=0;k<PEND.length&&zT2<NQ;k++){zQ2[zT2]=PEND[k][1];zD2[zT2]=PEND[k][0];zT2++}\n    zJob=(zT||zT2)?1:0;")

# 10) QUEM VAI OCUPAR UMA CASA CONTORNA AS CARROÇAS. O desvio em volta de uma carroça parada só valia para quem não ia para uma casa:
#     o grupo mandado ocupar o castelo ou a capela, com as carroças no caminho, ficava espetado na quina de uma delas para sempre
rep("if(hb<0&&hm>=0&&S.sdt[i]<=0&&!dsv&&!hin&&S.shs[i]<0&&!carry){","if(hb<0&&hm>=0&&S.sdt[i]<=0&&!dsv&&!hin&&!carry){")

# 11) A ENTRADA APINHADA TAMBÉM DEIXA DE CHAMAR. Sem isto, quase todos os que vêm do sul iam para o portão sul e ficavam às centenas
#     diante dele (onde quase ninguém os alcança com tiro), e o portão norte e a brecha da sebe, com as peças e as linhas à espera,
#     viam pouca gente. Agora, com mais de 8 infectados a até 7 m de um portão fechado ou de uma barricada, atravessá-lo custa mais
#     no campo de distâncias (6 m por infectado a mais, até 300 m): os que chegam depois dão a volta para as outras entradas
rep("  function zCampoIni(){zFn.fill(65535);","  const zX=new Uint16Array(NQ),zXL=[];\n  function zCampoIni(){zFn.fill(65535);")
rep("    PEND.sort(function(a,b){return a[0]-b[0]});","""    for(let k=0;k<zXL.length;k++)zX[zXL[k]]=0;zXL.length=0;
    if(S.zvolta){const conta=function(x,z){let n=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=Z_DYING||S.zin[i])continue;const ex=S.zx[i]-x,ez=S.zz[i]-z;if(ex*ex+ez*ez<49)n++}return n},
        marca=function(x,z,r,n){if(n<=8)return;const ext=Math.min(600,Math.round(6*(n-8)/NC));for(let a=-r;a<=r;a+=NC*.5)for(let b=-r;b<=r;b+=NC*.5){const q=navQ(x+a,z+b);if(q>=0&&nav[q]===3&&!zX[q]){zX[q]=ext;zXL.push(q)}}};
      for(let k=0;k<S.portoes.length;k++){const g=S.portoes[k];if(g.hp>0)marca(g.x,g.z,g.hx+1,conta(g.x,g.z))}
      for(let k=0;k<S.works.length;k++){const w=S.works[k];if((w[3]===0||w[3]===3)&&w[4]>0)marca(w[0],w[1],2.6,conta(w[0],w[1]))}}
    PEND.sort(function(a,b){return a[0]-b[0]});""")
rep("if(v===3){const nd=d+ZW;if(zFn[pp]>nd&&zT2<NQ)","if(v===3){const nd=Math.min(64000,d+ZW+zX[pp]);if(zFn[pp]>nd&&zT2<NQ)")
