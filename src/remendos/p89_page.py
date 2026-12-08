# v89: Hougoumont maior e a campanha numa peça só. Lê boneco/camp_page.js.v88 e escreve boneco/camp_page.js
import sys
s=open('boneco/camp_page.js.v88',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p89_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
# ---- a janela de Hougoumont: maior (300 m), a mesma na batalha sozinha e na chegada da marcha
rep("const K_RH=100,K_RN=2048,","const K_RH=100,K_RH_HG=140,K_RN=2048,")
rep("half:window.FSQ_HG?130:K_RH,N:K_RN}","half:kHgFixo()?K_RH_HG:K_RH,N:K_RN}")
rep("function kHgAbs(u,v){const V=kWP.V;return [V.x+u*HG_C-v*HG_S,V.z-u*HG_S-v*HG_C]}","function kHgAbsM(u,v){const V=kWP.V;return [V.x+u*HG_C-v*HG_S,V.z-u*HG_S-v*HG_C]}\nfunction kHgAbs(u,v){return kHgAbsM(kHgU(u),v)}")
rep("function kHgCentro(){return kHgAbs(39,8)}","function kHgCentro(){return kHgAbsM(72,26)}")
rep("function kHgFixo(){return !!(kReal&&kWP&&(window.FSQ_HG||(kCap2&&!kCap2.fim)))}","function kHgFixo(){return !!(kReal&&kWP&&(window.FSQ_HG||kCap2))}")
rep("kS=CampSim({half:kMap.half,","kS=CampSim({half:kMap.half,halfMax:kMap.real?K_RH_HG:0,")
rep("const nv=S.janela(dx,dz,m.obst,m.casas);","const nv=S.janela(dx,dz,m.obst,m.casas,m.half);")
rep("kJanT=.1;kGround();kFogShift(dx,dz);","kJanT=.1;kGround();if(kFog&&kFog.N!==Math.ceil(kMap.text)){kFog.tex.dispose();kFog=null;kFogInit()}else kFogShift(dx,dz);")
# ---- o eixo esticado da fazenda (o mesmo do cenário): kHg recebe as medidas antigas; kHgM, metros de verdade
rep("function kHg(V,u,v){return [V[0]+u*HG_C-v*HG_S,V[1]-u*HG_S-v*HG_C]}",
    "const K_HG_U=[[44,54,3.4],[72,106,1.676],[118,1e9,1.8]];\nfunction kHgU(u){let m=u;for(let k=0;k<K_HG_U.length;k++){const z=K_HG_U[k];if(u>z[0])m+=(Math.min(u,z[1])-z[0])*(z[2]-1)}return m}\nconst K_HG_E=kHgU(110),K_HG_G=kHgU(60);   // o muro de leste do jardim e a brecha da sebe\nfunction kHgM(V,u,v){return [V[0]+u*HG_C-v*HG_S,V[1]-u*HG_S-v*HG_C]}\nfunction kHg(V,u,v){return kHgM(V,kHgU(u),v)}")
# o anel por fora dos muros, em metros de verdade: quem chega ao muro do sul a oeste do meio dá a volta pelos prédios até o portão
# norte; a leste, pelo muro de leste até a brecha da sebe
rep("const K_ANEL=[[10,-7.5],[45,-9],[75,-9],[100,-9],[114,-5],[114.5,34],[113.5,72.5],[86,72.5],[60,72],[33,73.6],[14,74.5],[4.6,75],[-21,75],[-22,35],[-21,-7]],K_ANEL_NX=[14,0,3,4,5,6,7,8,-1,8,11,-2,11,12,13],K_ANEL_IN=[[60,65.4],[4.6,66]];",
    "const K_ANEL=[[10,-7.5],[47,-9],[80,-9],[110,-9],[145,-9],[180,-9],[K_HG_E+4,-5],[K_HG_E+4.5,34],[K_HG_E+3.5,72.5],[175,72.5],[140,72.5],[110,72.5],[82,72],[33,73.6],[14,74.5],[4.6,75],[-21,75],[-22,35],[-21,-7]],K_ANEL_NX=[18,0,1,4,5,6,7,8,9,10,11,12,-1,12,15,-2,15,16,17],K_ANEL_IN=[[82,65.4],[4.6,66]];")
rep("function kHgFora(u,v){return !((u>28&&u<110.3&&v>-1.3&&v<68.5)||","function kHgFora(u,v){return !((u>28&&u<K_HG_E+.3&&v>-1.3&&v<68.5)||")
rep("const q=kHg(V,A[0]+(Math.random()-.5)*2*j,A[1]+(Math.random()-.5)*2*j);S.zs[i]=ST.Z_WALK;","const q=kHgM(V,A[0]+(Math.random()-.5)*2*j,A[1]+(Math.random()-.5)*2*j);S.zs[i]=ST.Z_WALK;")
# as ondas, em metros de verdade
rep("function kCap2Onda(S,k){const ST=CampSim.ST,V=kCap2.V,O=kOndas(),n=Math.round(O[k]*kDif().z),H=S.HALF-4;let feitos=0;",
    "function kCap2Onda(S,k){const ST=CampSim.ST,V=kCap2.V,O=kOndas(),n=Math.round(O[k]*kDif().z*(kCap2.fk||1)),H=S.HALF-4,E=K_HG_E;let feitos=0;")
rep("if(lado==='s'){u=-60+Math.random()*180;v=-34-Math.random()*60}else if(lado==='l'){u=118+Math.random()*40;v=-6+Math.random()*74}",
    "if(lado==='s'){u=-60+Math.random()*(E+70);v=-34-Math.random()*60}else if(lado==='l'){u=E+11+Math.random()*40;v=-6+Math.random()*74}")
rep("let w=kHg(V,u,v);w=[Math.max(-H,Math.min(H,w[0])),Math.max(-H,Math.min(H,w[1]))];","let w=kHgM(V,u,v);w=[Math.max(-H,Math.min(H,w[0])),Math.max(-H,Math.min(H,w[1]))];")
rep("A=lado==='s'?[cl(u+j,-16,108),-6-Math.random()*4]:lado==='l'?[114+Math.random()*4,cl(v+j,0,66)]:lado==='o'?[-24-Math.random()*4,cl(v+j,4,66)]:[1+Math.random()*8,74+Math.random()*5],at=kHg(V,A[0],A[1]);",
    "A=lado==='s'?[cl(u+j,-16,E-2),-6-Math.random()*4]:lado==='l'?[E+4+Math.random()*4,cl(v+j,0,66)]:lado==='o'?[-24-Math.random()*4,cl(v+j,4,66)]:[1+Math.random()*8,74+Math.random()*5],at=kHgM(V,A[0],A[1]);")
# ---- UMA CAMPANHA SÓ: a marcha chega à mesma Hougoumont da batalha sozinha (a janela grande, as seis ondas, o mesmo tempo de
# preparação). As ondas pesam o que a companhia traz: quem chega inteiro enfrenta a batalha inteira; quem chega desfalcado, menos
rep("function kOndas(){return window.FSQ_HG?K_ONDAS_HG:K_ONDAS}","function kOndas(){return K_ONDAS_HG}")
rep("t:res?(onda0?30:150):(HG?K_PREP_HG:K_PREP),onda:onda0,","t:res?(onda0?30:150):K_PREP_HG,onda:onda0,")
rep("S.barHp=K_BAR_HP;S.fogoLos=1;kCap2Limpa(S);",
    "S.barHp=K_BAR_HP;S.fogoLos=1;kCap2Limpa(S);\n  {let nv=0;for(let i=0;i<S.nS;i++)if(S.ss[i]<ST.S_DYING&&S.sec8[i]!==10&&!S.sdrv[i])nv++;kCap2.fk=HG?1:res&&res.fk?res.fk:Math.max(.55,Math.min(1,nv/150))}\n  // na campanha, a guarnição reparte os cartuchos que tem: cada carroça fica pelo menos com o que teria na batalha sozinha\n  if(!HG&&!res&&kWag){let deu=false;const m=Math.round(150*kDif().mun);kWag.forEach(function(w){if(w.alive&&w.ammo<m){w.ammo=m;deu=true}});if(deu)setTimeout(function(){kToast(trL('A guarnição reparte os cartuchos com as carroças','The garrison shares its cartridges with the wagons'))},5000)}")
rep("C.t=C.onda<O.length?(window.FSQ_HG?K_ONDA_T_HG:K_ONDA_T)[C.onda]:25","C.t=C.onda<O.length?K_ONDA_T_HG[C.onda]:25")
rep("cap2:kCap2&&!kCap2.fim?{onda:kCap2.onda}:null}","cap2:kCap2&&!kCap2.fim?{onda:kCap2.onda,fk:kCap2.fk}:null}")
# a chegada: primeiro a janela do mundo passa para a de Hougoumont (grande, parada); só com ela no lugar começa o capítulo II
rep("let kCap2=null,kCap2Res=null;","let kCap2=null,kCap2Res=null,kHgEsp=null;")
rep("function kHgFixo(){return !!(kReal&&kWP&&(window.FSQ_HG||kCap2))}","function kHgFixo(){return !!(kReal&&kWP&&(window.FSQ_HG||kCap2||kHgEsp))}")
rep("else if(k===46){kCap2Start(S)}","else if(k===46){kHgEsp={res:null,t:0};kToast(trL('Hougoumont. A companhia chega ao portão norte','Hougoumont. The company reaches the north gate'))}")
rep("if(kCap2Res&&kS&&!kCap2&&!kBakeQ){const r=kCap2Res;kCap2Res=null;kCap2Start(kS,r)}else if(window.FSQ_HG&&kS&&!kCap2&&!kBakeQ&&kMap&&kMap.real&&!kS.over&&kIntroDone)kCap2Start(kS);",
    "if(kCap2Res&&kS&&!kCap2&&!kBakeQ){kHgEsp={res:kCap2Res,t:0};kCap2Res=null}else if(window.FSQ_HG&&kS&&!kCap2&&!kBakeQ&&kMap&&kMap.real&&!kS.over&&kIntroDone)kCap2Start(kS);\n  if(kHgEsp&&kS&&!kCap2&&!kBakeQ&&kMap&&kMap.real){kHgEsp.t+=kRdt;if((kMap.half===K_RH_HG&&!kGenBusy&&!kBuildQ)||kHgEsp.t>60){const r=kHgEsp.res;kHgEsp=null;kCap2Start(kS,r)}}")
rep("kTok++;if(kBuildQ&&kBuildQ.g)kDispose(kBuildQ.g);kBuildQ=null;kGenBusy=false;","kTok++;if(kBuildQ&&kBuildQ.g)kDispose(kBuildQ.g);kBuildQ=null;kGenBusy=false;kCap2=null;kHgEsp=null;")
# ---- a fazenda refeita pela gravura: os lugares de dentro (feridos, carroças, reserva), o que conta como dentro dos muros (os
# prédios todos e o jardim pequeno) e o anel por fora, que agora contorna o jardim pequeno ao sul
rep("const q=P(1.9+(k%2)*2.3,39.5+(k>>1)*2.3),i=S.recruit(","const q=P(-2.7+(k%2)*2.3,39.5+(k>>1)*2.3),i=S.recruit(")
rep("em(1.8,43)","em(-2.8,43)")
rep("w.park=[2+i*8,14.4];w.v=0}})}   // em fila, ao longo da parede sul do castelo","w.park=[1.5+i*6.6,33.4];w.v=0}})}   // em fila, ao longo da parede norte do castelo")
rep("if(kDiv>2)kCap2Posto(S,2,10.5,37,NORTE,2);","if(kDiv>2)kCap2Posto(S,2,10.5,41.5,NORTE,2);")
rep("[48,P(1.9,63.2),2,NORTE]","[48,P(-.6,61.6),2,NORTE]")
rep("||(u>-.6&&u<=29.2&&v>28&&v<69.3)||(u>-5&&u<=28.3&&v>6.3&&v<=16.2)||(u>-5.9&&u<=28.3&&v>16.2&&v<=28))}","||(u>-16.6&&u<=28.9&&v>.5&&v<69.2&&!(u>.6&&u<7.5&&v<2.9))||(u>7.4&&u<34.2&&v>-11.8&&v<=0))}")
rep("const K_ANEL=[[10,-7.5],[47,-9],[80,-9],[110,-9],[145,-9],[180,-9],[K_HG_E+4,-5],[K_HG_E+4.5,34],[K_HG_E+3.5,72.5],[175,72.5],[140,72.5],[110,72.5],[82,72],[33,73.6],[14,74.5],[4.6,75],[-21,75],[-22,35],[-21,-7]],K_ANEL_NX=[18,0,1,4,5,6,7,8,9,10,11,12,-1,12,15,-2,15,16,17],K_ANEL_IN=[[82,65.4],[4.6,66]];",
    "const K_ANEL=[[2,-15.5],[20,-15.5],[38,-13],[50,-9],[80,-9],[110,-9],[140,-9],[K_HG_E+4,-5],[K_HG_E+4.5,34],[K_HG_E+3.5,72.5],[142,72.5],[112,72.5],[K_HG_G,72],[60,72.5],[33,73.6],[14,74.5],[4.6,75],[-21,75],[-22,35],[-21,-7]],K_ANEL_NX=[19,0,1,2,3,6,7,8,9,10,11,12,-1,12,13,16,-2,16,17,18],K_ANEL_IN=[[K_HG_G,65.4],[4.6,66]];")
rep("A=lado==='s'?[cl(u+j,-16,E-2),-6-Math.random()*4]:","A=lado==='s'?(function(a){return [a,a>4&&a<36?-14.5-Math.random()*3:-6-Math.random()*4]})(cl(u+j,-16,E-2)):")
rep("[20.5,31.6],[20.5,26.4],[25.4,20.25]","[-4.2,34],[-4.2,25],[25.4,20.25]")
# ---- A HORA EM HOUGOUMONT: a companhia chega ao entardecer, a noite cai com as primeiras ondas e a última sai com a primeira
# luz; a vitória é ao amanhecer. A hora anda com a batalha (não com o relógio): 0 dia, 1 pôr do sol, 2 noite, 3 aurora. O
# acabamento da tela tinge e escurece tudo; à noite, as fogueiras do bivaque e os clarões dos tiros abrem poças de luz
rep("function kChuvaS(){",
    "let kHora=0,kHoraT=0;const K_HORAS=[[0,1,1,1,1,0],[1,1.13,.86,.64,.93,.12],[1.5,.88,.78,.9,.74,.6],[2,.64,.75,1,.6,1],[2.6,.74,.8,.98,.7,.72],[3,1.06,.9,.84,.9,.18],[3.5,1,1,1,1,0]],kHoraV=[1,1,1,1,0],K_FOGOS=[[18.4,59.2],[63,33.5],[140,33.5],[8,12.5],[K_HG_G,40],[K_HG_G,10]],kTiroL=[];\n"
    "function kHoraAlvo(){const C=kCap2;let a=0;if(C){const O=kOndas().length;a=C.fim?3.5:C.fase<2?.8:C.fase<3?.8+.3*(1-Math.max(0,Math.min(1,C.t/K_PREP_HG))):C.onda<=1?1.5:C.onda<O?2:(C.tf||0)>0?3:2.6}kHoraT=a}\n"
    "function kHoraStep(dt){kHoraAlvo();const v=dt/55;kHora+=Math.max(-v*4,Math.min(v,kHoraT-kHora));let k=0;while(k<K_HORAS.length-2&&kHora>K_HORAS[k+1][0])k++;const A=K_HORAS[k],B=K_HORAS[k+1],t=Math.max(0,Math.min(1,(kHora-A[0])/(B[0]-A[0])));for(let q=0;q<5;q++)kHoraV[q]=A[q+1]+(B[q+1]-A[q+1])*t}\n"
    "function kLuzTiro(x,z){kTiroL.push([x,z,performance.now()]);if(kTiroL.length>6)kTiroL.shift()}\n"
    "function kLuzes(L){for(let k=0;k<8;k++)L[k].set(0,0,1,0);if(!kCap2||kHoraV[4]<=.01)return;const V=kCap2.V,t=performance.now()*.001,F=K_FOGOS.map(function(f){const q=kHgM(V,f[0],f[1]);return [q[0],q[1],(q[0]-kTx)*(q[0]-kTx)+(q[1]-kTz)*(q[1]-kTz)]}).sort(function(a,b){return a[2]-b[2]});\n"
    "  for(let k=0;k<5&&k<F.length;k++)L[k].set(F[k][0],F[k][1],15+Math.sin(t*7+k*2)*.6+Math.sin(t*13.7+k)*.4,.92);\n"
    "  const now=performance.now();let n=5;for(let k=kTiroL.length-1;k>=0&&n<8;k--){const s=kTiroL[k],a=1-(now-s[2])/150;if(a>0)L[n++].set(s[0],s[1],8.5,a*.8)}}\n"
    "function kChuvaS(){")
rep("uRT:{value:0},uFlash:{value:0}}","uRT:{value:0},uFlash:{value:0},uHr:{value:new THREE.Vector4(1,1,1,1)},uNt:{value:0},uLz:{value:[0,1,2,3,4,5,6,7].map(function(){return new THREE.Vector4(0,0,1,0)})}}")
rep("uniform float uRT;uniform float uFlash;varying vec2 vUv;","uniform float uRT;uniform float uFlash;uniform vec4 uHr;uniform float uNt;uniform vec4 uLz[8];varying vec2 vUv;")
rep("'lu=dot(c,vec3(0.299,0.587,0.114));float red=clamp(",
    "'if(uNt>0.001||uHr.a<0.995||uHr.r>1.01){float Lf=0.0;for(int i=0;i<8;i++){vec4 q=uLz[i];Lf=max(Lf,q.w*(1.0-smoothstep(q.z*0.12,q.z,distance(w.xz,q.xy))));}Lf*=uNt;float l0=dot(c,vec3(0.299,0.587,0.114)),kp=smoothstep(0.82,1.0,c.r)*smoothstep(0.18,0.42,c.r-c.b);'+\n"
    "    'vec3 gd=mix(vec3(l0),c,1.0-0.42*uNt)*uHr.rgb*uHr.a;c=mix(mix(gd,c*vec3(1.08,0.86,0.6),Lf),c,kp*uNt);}'+\n"
    "    'lu=dot(c,vec3(0.299,0.587,0.114));float red=clamp(")
rep("U.uRT.value=kChuvaT;U.uFlash.value=kRaio;","U.uRT.value=kChuvaT;U.uFlash.value=kRaio;U.uHr.value.set(kHoraV[0],kHoraV[1],kHoraV[2],kHoraV[3]);U.uNt.value=kHoraV[4];kLuzes(U.uLz.value);")
rep("stamp(S.sx[i],S.sz[i],(S.kind[i]===1?K_VISC:K_VIS)*(1-.3*kChuva))","stamp(S.sx[i],S.sz[i],(S.kind[i]===1?K_VISC:K_VIS)*(1-.3*kChuva)*(1-.2*kHoraV[4]))")
rep("kChuvaStep(sim,S);","kChuvaStep(sim,S);kHoraStep(sim);")
rep("kShot(e[1],e[2],e[3],k===9)}","kShot(e[1],e[2],e[3],k===9);kLuzTiro(e[1],e[2])}")
rep("kGenBusy=false;kCap2=null;kHgEsp=null;","kGenBusy=false;kCap2=null;kHgEsp=null;kHora=0;")
rep("S.barHp=K_BAR_HP;S.fogoLos=1;kCap2Limpa(S);","S.barHp=K_BAR_HP;S.fogoLos=1;kCap2Limpa(S);if(HG||res){kHoraAlvo();kHora=kHoraT}")
# ---- com a fazenda maior a horda demora mais a dar a volta e chega junta às entradas: as ondas saem mais espaçadas (a batalha
# atravessa a noite) e as últimas são um pouco menores
rep("K_ONDAS_HG=[70,112,150,195,235,275],","K_ONDAS_HG=[45,75,100,120,140,160],")
rep("K_BAR_HP=215,","K_BAR_HP=320,")
# o 95º fica atrás do muro do sul diante do primeiro canteiro (como antes, a uns trinta metros dos prédios)

rep("K_ONDA_T_HG=[0,55,60,60,65,70],","K_ONDA_T_HG=[0,85,90,95,100,105],")
# ---- a conversa da chegada começa com a pergunta do capitão
rep("kConversa(HG?[[ten,'O duque levou","kConversa(HG?[[null,'Tenente! Onde estão todos os outros?',cap],[ten,'O duque levou")
rep(":[[ten,'Royal Scots! Achei que não sobrava ninguém do lado de lá.',pt],[ten,'Seguramos",":[[null,'Tenente! Onde estão todos os outros?',cap],[ten,'O duque levou o exército para Bruxelas. Ficamos de retaguarda, para cobrir a estrada.',pt],[ten,'Seguramos")
# ---- v89b. (1) O fuzileiro de calça comprida (tipo 51, desde a v87c) ficava fora da tabela de figuras (K_NSET era 51: tipos 0 a
# 50): nunca era fotografado no atlas e só se viam a sombra e o anel de uns 60% dos fuzileiros. (2) O painel Como jogar já não
# abre sozinho (abria por cima do tutorial do capitão e não havia como fechá-lo no celular); só pelo botão Ajuda, e fecha com
# um toque em qualquer lugar dele. (as quatro falas que a v89b pôs no tutorial do capitão saíram na v89c)
rep("K_NSET=51,","K_NSET=52,")
rep("function kGuide(dt,S){kAjudaAuto();","function kGuide(dt,S){")
rep("el.addEventListener('click',function(e){e.stopPropagation();if(e.target.closest('button'))kAjuda(false)});","el.addEventListener('click',function(e){e.stopPropagation();kAjuda(false)});")
# ---- v89c. (1) O QUADRO DE ESCOLHA escolhe só quem está dentro dele: o pelotão que estava escolhido deixa de estar (antes
# ficava aceso por inteiro, como se o quadro tivesse pegado o pelotão), e o cartão da companhia não acende com um grupo.
# (2) AS CARROÇAS: o cartão delas só acende quando o comboio está escolhido (acendia junto com o da companhia); tocar numa
# carroça tira cartuchos mesmo com o comboio escolhido (antes o toque mandava o comboio andar); na fala do tutorial sobre
# elas, o capitão mostra as carroças (anel embaixo delas e a câmera vai lá) e não o cartão do machado, que piscava junto.
# (3) MARCHA E SALVAR ganham ícone e voltam à grade das ordens (o molde arruma a grade em 6 x 2). (4) As instruções de
# construir aparecem na hora: na preparação de Hougoumont o cartão do machado pisca e duas dicas, uma de cada vez, explicam
# a obra; na primeira casa ocupada, a dica das tábuas
rep("if(kGrp.length){S.man=-1;kWagSel=false;kArm=null;kFort=null;kToast(kGrp.length+","if(kGrp.length){S.man=-1;S.sel=-1;kWagSel=false;kArm=null;kFort=null;kToast(kGrp.length+")
rep("cia=man<0&&S.sel<0&&!kWagSel","cia=man<0&&S.sel<0&&!kWagSel&&!kGrp.length")
rep("kRos.wag.setAttribute('aria-pressed',(kWagSel||cia)?'true':'false')","kRos.wag.setAttribute('aria-pressed',kWagSel?'true':'false')")
rep("b.setAttribute('aria-pressed',(b.dataset.w?(kWagSel||cia):","b.setAttribute('aria-pressed',(b.dataset.w?kWagSel:")
rep("if(kWagSel&&kWag&&kWP){const q=kWP.rotaPerto(","if(kWagSel&&kWag&&kWP&&kWagTap(p,-1)){kDrag=null;kUi();return}if(kWagSel&&kWag&&kWP){const q=kWP.rotaPerto(")
rep("kToast('Comboio: toque na estrada para mandar as carroças até lá; Reunir faz voltarem a seguir')","kToast(trL('Carroças escolhidas: toque na estrada e elas vão até lá. Reunir: voltam a seguir a companhia','Wagons selected: tap the road and they go there. Rally: they follow the company again'))")
rep("function kTutQueue(){kTutOn=true;K_TUT.forEach(function(q){kDlgQ.push({t:q[0],p:false,who:null,at:null,tut:1,w:q[1],alvo:q[2],wt:q[3]})})}",
    "function kTutQueue(){kTutOn=true;K_TUT.forEach(function(q){const wg=q[2]==='com';kDlgQ.push({t:q[0],p:false,who:null,at:wg?kTutCarro:null,foco:wg?1:0,tut:1,w:q[1],alvo:wg?'carro':q[2],wt:q[3]})})}\nfunction kTutCarro(){if(!kWag)return null;for(let i=0;i<kWag.length;i++){const w=kWag[i];if(w.alive)return [w.bx,w.bz2]}return null}")
rep("if(kWagSel&&kWag)kWag.forEach(function(w){RA[nr*16]=RA[nr*16+10]=2.4;","if((kWagSel||kTutSel==='carro')&&kWag)kWag.forEach(function(w){RA[nr*16]=RA[nr*16+10]=2.4;")
rep('K_PI={"linha":0,','K_PI={"marcha":23,"salvar":30,"linha":0,')
rep("if(el.hidden===on)el.hidden=!on;if(!on)return;if(prep&&!kFortDica){kFortDica=1;kToast(trL('Para fortificar, toque no machado (embaixo): o pioneiro faz barricada, parapeito, estacas e tábuas','To fortify, tap the axe (bottom): the pioneer builds barricades, breastworks, stakes and boards'))}",
    "if(!prep&&kFortDica===1&&!kTutOn&&document.body.dataset.tut==='pio')kTutAlvo(null);if(el.hidden===on)el.hidden=!on;if(!on)return;\n"
    "  if(prep&&!kFortDica){kFortDica=1;kToast(trL('Para fortificar, toque no cartão do machado, embaixo à esquerda: ele chama um pioneiro','To fortify, tap the axe card at the bottom left: it calls a pioneer'));if(!kTutOn)kTutAlvo('pio')}\n"
    "  if(prep&&kFortDica===1&&S.man>=0&&S.kind[S.man]===CampSim.K.PIO){kFortDica=2;if(!kTutOn)kTutAlvo(null);kToast(trL('Na ficha do pioneiro, escolha Barricada, Parapeito ou Estacas; depois segure o dedo no lugar da obra e arraste para a direção','On the pioneer card, pick Barricade, Breastwork or Stakes; then hold your finger where the work goes and drag towards its facing'))}")
rep("let kFort=null,kObras=[],","let kTabDica=0,kFort=null,kObras=[],")
rep("kToast(n?'Ocupar a casa: '+n+(n>1?' homens':' homem')+(S.H[hi].andar?' (dois andares)':''):'Ninguém livre para ocupar a casa');if(n)kMarkAt(S.H[hi].x,S.H[hi].z)}",
    "kToast(n?'Ocupar a casa: '+n+(n>1?' homens':' homem')+(S.H[hi].andar?' (dois andares)':''):'Ninguém livre para ocupar a casa');if(n)kMarkAt(S.H[hi].x,S.H[hi].z);if(n&&!kTabDica){kTabDica=1;setTimeout(function(){kToast(trL('Para reforçar as janelas: toque no cartão do machado, escolha Tábuas e toque na casa','To reinforce the windows: tap the axe card, pick Boards and tap the house'))},3200)}}")
# ---- v89d: o recado de quando a revista fica para depois (evento 58 da simulação)
rep("else if(k===45){kCanhaoFx(e[1],e[2],e[3])}","else if(k===58){kToast(e[3]===2?trL('A revista ficou para depois: a companhia se afastou','The search was called off: the company moved away'):e[3]===1?trL('A revista ficou para depois: ainda há infectados lá dentro','The search was called off: there are still infected inside'):trL('A revista ficou para depois: ninguém conseguiu entrar','The search was called off: nobody could get in'))}else if(k===45){kCanhaoFx(e[1],e[2],e[3])}")
# ---- v89d: o cartão da companhia faz o que o tutorial do capitão diz ("chama a companhia inteira de volta"): na marcha, quem foi
# mandado sozinho e os pelotões destacados voltam à formação; em Hougoumont só escolhe a companhia (os pelotões ficam nos postos)
rep("function kSelCia(){kGrpLimpa();if(!kS||kS.over)return;kS.sel=-1;kS.man=-1;kWagSel=false;kArm=null;if(kMarchaJunta(kS))kToast(trL('A companhia volta à formação de marcha','The company returns to the march formation'));kUi();kTutEv('cia')}",
    "function kSelCia(){kGrpLimpa();if(!kS||kS.over)return;kS.sel=-1;kS.man=-1;kWagSel=false;kArm=null;const nj=!kCap2&&kS.junta?kS.junta():0;if(kMarchaJunta(kS))kToast(trL('A companhia volta à formação de marcha','The company returns to the march formation'));else if(nj)kToast(trL('A companhia se reúne','The company regroups'));kUi();kTutEv('cia')}")
open('boneco/camp_page.js','w',encoding='utf-8').write(s);print('page v89 ok',len(s))
