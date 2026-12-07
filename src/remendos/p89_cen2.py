# v89 (2.ª parte, chamada pelo p89_cen.py): HOUGOUMONT COMO NA GRAVURA de antes de 1815 e na planta numerada que o autor mandou.
# Recebe o texto do cenário já com o eixo esticado e devolve-o com os prédios, o terraço, o jardim pequeno e o jardim formal refeitos
import sys,re
def aplica(s):
    def rep(a,b,n=1):
        nonlocal s
        c=s.count(a)
        if c!=n: sys.exit('p89_cen2: esperava %d, achei %d: %s'%(n,c,a[:90]))
        s=s.replace(a,b)
    def corpo(nome,fn):
        nonlocal s
        i=s.find('function '+nome+'(');j=s.find('\nfunction ',i+10)
        if i<0: sys.exit('p89_cen2: sem '+nome)
        s=s[:i]+fn(s[i:j])+s[j:]
    # --- as peças: a cal nos celeiros e na capela, a torre com a agulha, o arco aberto, e as peças novas
    corpo('celeiroF',lambda t:t.replace('esp:E','esp:E,cor:o.cor'))
    corpo('capelaF',lambda t:t.replace('esp:E','esp:E,cor:o.cor'))
    rep("function torreHG(g,h){const r=1.6,Q=PEDRA[2];box(g,[0,h/2,0],[r,h/2,r],{top:TJ[1],side:TJ[0],bot:TJ[3]});",
        "function torreHG(g,h,C,sp){C=C||TJ;sp=sp||2.7;const r=1.6,Q=PEDRA[2];box(g,[0,h/2,0],[r,h/2,r],{top:C[1],side:C[0],bot:C[C.length-1]});")
    rep("const t=[0,h+2.7,0],e=r+.28,","const t=[0,h+sp,0],e=r+.28,")
    rep("prism(g,[0,h+2.6,0],[0,h+3.3,0],.05,.02,5,FER);blob(g,[0,h+2.75,0],[.11,.11,.11],FER,3,.1)}","prism(g,[0,h+sp-.1,0],[0,h+sp+.9,0],.05,.02,5,FER);blob(g,[0,h+sp+.05,0],[.11,.11,.11],FER,3,.1)}")
    rep("function arcoHG(g){const W=3.2,D=6.2;for(const k of [-1,1])box(g,[k*(W/2+.3),1.6,0],[.3,1.6,D/2],TJ[(k+3)%4]);box(g,[0,3.55,0],[W/2+.6,.35,D/2],TJ[2]);\n  box(g,[0,4.6,0],[W/2+.6,.7,D/2],{top:TJ[1],side:TJ[0],bot:TJ[3]});",
        "function arcoHG(g,ab,C){C=C||TJ;const W=3.2,D=6.2,n=C.length;for(const k of [-1,1])box(g,[k*(W/2+.3),1.6,0],[.3,1.6,D/2],C[(k+3)%n]);box(g,[0,3.55,0],[W/2+.6,.35,D/2],C[2%n]);\n  box(g,[0,4.6,0],[W/2+.6,.7,D/2],{top:C[1],side:C[0],bot:C[n-1]});")
    rep("  for(const k of [-1,1]){g.at(k*W/2*.55,0,0,0,()=>box(g,[0,1.45,0],[W/4-.06,1.4,.05],MADF[1]),1,0,0)}}","  if(!ab)for(const k of [-1,1]){g.at(k*W/2*.55,0,0,0,()=>box(g,[0,1.45,0],[W/4-.06,1.4,.05],MADF[1]),1,0,0)}}")
    rep("// a balaustrada do terraço do jardim",
        "// v89: o teixo aparado em cone dos jardins formais; a porta de oeste, trancada; o arco da porta do jardim no muro; o alpendre\n// das carroças (telhado de duas águas sobre esteios)\nfunction topiaria(g,h,seed){box(g,[0,.14,0],[.07,.14,.07],MADF[1]);prism(g,[0,.22,0],[0,h,0],h*.27,.04,7,HEX(0x2a4423),1);blob(g,[0,.34,0],[h*.28,.15,h*.28],HEX(0x223a1d),seed||3,.12)}\nfunction portaTrancada(g){for(const z of [-.25,.25]){box(g,[0,1,z],[.6,1,.04],MADF[1]);for(const y of [.45,1.5])box(g,[0,y,z+Math.sign(z)*.05],[.6,.05,.015],FER)}box(g,[0,2.08,0],[.78,.09,.3],PEDRA[2])}\nfunction arcoMuro(g,W){for(const k of [-1,1]){box(g,[k*(W/2+.3),1.5,0],[.3,1.5,.3],CAL3[0]);box(g,[k*(W/2-.13),2.74,0],[.15,.16,.28],CAL3[1])}box(g,[0,3.2,0],[W/2+.6,.32,.3],CAL3[1]);box(g,[0,3.58,0],[W/2+.72,.07,.38],PEDRA[2])}\nfunction alpendreHG(g,L,D){for(const sx of [-1,0,1])for(const sz of [-1,1])box(g,[sx*(L/2-.2),1.25,sz*(D/2-.2)],[.12,1.25,.12],MADF[(sx+2)%3]);for(const sz of [-1,1])box(g,[0,2.45,sz*(D/2-.2)],[L/2,.09,.1],MADF[1]);telhadoF(g,L,D,2.5,2.5+D/2*.7,.35,{mat:'telha',tipo:'duas',seed:9})}\n// a balaustrada do terraço do jardim")
    # os muros dos pátios, caiados como os prédios (os do jardim continuam de tijolo vermelho)
    rep("c=TIJOLO[i%3],hh=o.ruina&&R()<.3?H*(.4+R()*.4):H;\n    box(g,[(x0+x1)/2,hh/2,0],[(x1-x0)/2+.005,hh/2,.22],{top:HEX(0x6e3a2c),side:K(c,.96+R()*.08),bot:c});",
        "c=o.cal?CAL3[i%2]:TIJOLO[i%3],hh=o.ruina&&R()<.3?H*(.4+R()*.4):H;\n    box(g,[(x0+x1)/2,hh/2,0],[(x1-x0)/2+.005,hh/2,.22],{top:o.cal?K(CAL3[1],.82):HEX(0x6e3a2c),side:K(c,.96+R()*.08),bot:c});")
    rep("muro(g,l,{seteira:o&&o.seteira?1:0,seed:sd,H:o&&o.H||2.6})","muro(g,l,{seteira:o&&o.seteira?1:0,seed:sd,H:o&&o.H||2.6,cal:o&&o.nome?0:1})")
    # --- a pintura do chão: o saibro do terraço e os canteiros desenhados do jardim formal (buxo, flores, relva)
    rep("function pintaChao(MP,N){",
        "const PJ={sai:HEX(0x8f866c),sai2:HEX(0x7d745c),bux:HEX(0x27401f),rel:HEX(0x4f6a36),ter:HEX(0x5a4836),fl:[HEX(0x8c3a36),HEX(0xa39248),HEX(0xb5ad9c),HEX(0x6d4a7a)]};\n"
        "function jardimCor(f,lx,lz,i,j,G1,G2){const gr=mix(PJ.sai,PJ.sai2,G2(i,j));\n"
        "  if(f.tipo==='terraco'){const a=Math.abs((((lx+200)%1.3)+1.3)%1.3-.65),b=Math.abs((((lz+200)%1.3)+1.3)%1.3-.65);return [K(gr,a>.58||b>.58?.84:1.03),0]}\n"
        "  const nx=lx/f.hx,nz=lz/f.hz,ax=Math.abs(nx),az=Math.abs(nz),m=Math.max(ax,az),r=Math.hypot(nx,nz),v=(f.vr||0)&3,E=.05;if(m>.94)return [PJ.rel,1];if(m>.885)return [PJ.bux,.6];\n"
        "  let bed=0;const reg=d=>{if(d>E)bed=2;else if(d>0&&bed<1)bed=1};\n"
        "  if(v===0){reg(.2-r);if(r>.34&&ax>.07&&az>.07)reg(Math.min(r-.34,ax-.07,az-.07,.84-m))}\n"
        "  else if(v===1){const e1=Math.hypot(nx/.52,nz/.34);reg(Math.min(1-e1,e1-.5)*.34);reg(.15-r);for(const sx of [-1,1])for(const sz of [-1,1])reg(Math.min(.27-Math.hypot(nx-sx*.62,nz-sz*.6),Math.hypot(nx-sx*.46,nz-sz*.4)-.2))}\n"
        "  else if(v===2){reg(.24-(ax+az));for(const sx of [-1,1])for(const sz of [-1,1])reg((1-Math.hypot((nx-sx*.52)/.3,(nz-sz*.52)/.3))*.3)}\n"
        "  else{reg(.17-r);if(ax>.08&&az>.08)reg(Math.min(ax-.08,az-.08,.84-m,r-.42))}\n"
        "  if(bed===2){const h=G1(i*3+7,j*3+1);return [h>.7?PJ.fl[(Math.floor(h*97)+v)%4]:h<.22?PJ.ter:mix(PJ.rel,PJ.bux,.4),.8]}if(bed===1)return [PJ.bux,.6];return [K(gr,.96+.08*G1(i,j)),0]}\n"
        "function pintaChao(MP,N){")
    rep("a=Math.min(f.hx-Math.abs(lx),f.hz-Math.abs(lz))+e;if(a<=0)return null;\n      let t;",
        "a=Math.min(f.hx-Math.abs(lx),f.hz-Math.abs(lz))+e;if(a<=0)return null;\n      if(f.tipo==='parterre'||f.tipo==='terraco'){const q=jardimCor(f,lx,lz,i,j,G1,G2);return [K(q[0],GK*(.92+.16*G1(i,j))),Math.min(1,a/.6),q[1]]}\n      let t;")
    # --- os prédios
    a="      // o pátio de cima (sul), o da casa\n";b="      // v86: os VESTÍGIOS DO ACAMPAMENTO."
    i=s.find(a);j=s.find(b)
    if i<0 or j<0 or j<i: sys.exit('p89_cen2: sem o bloco dos prédios')
    JAN="janelas:[[0,.7],[1,.2],[1,.5],[1,.8],[2,.5],[0,.3,2.95],[0,.7,2.95],[1,.2,2.95],[1,.5,2.95],[1,.8,2.95]]"
    novo='''      // v89: A FAZENDA COMO NA GRAVURA de antes de 1815 ("Château de Goumont") e na planta numerada: tudo caiado; telha nos prédios
      // da quinta, ardósia no castelo, na capela, na torre e na casa do jardineiro. Fila do sul: (13) o telheiro, o portão sul, (14)
      // a casa do jardineiro e (15) a estrebaria com o escritório. A oeste, (12) as estrebarias, a porta de oeste (trancada) e (3) o
      // celeiro grande, com (2) o alpendre das carroças junto do portão norte; entre os dois pátios, (8) a arcada. No meio, (9) o
      // castelo com (16) a torre da escada e (10) a capela; pegada a ele, a leste, (11) a casa do fazendeiro. Ao norte, (1) o
      // estábulo grande das vacas e, no canto, (5) o outro. Do pátio de cima sai-se para o terraço pela porta do jardim, em arco
      P(-7.9,3.2,Math.PI,g=>celeiroF(g,{L:17.4,D:6,H:3,mat:'telha',cor:CAL3},g),{hx:8.8,hz:3.1,nome:'telheiro'});
      P(5.1,3.15,0,g=>arcoHG(g,0,CAL3),{hx:2.6,hz:.5,nome:'portão sul (fechado e escorado)'});M(.9,3.15,2.9,3.15,{H:3});
      Hs(13,3.15,Math.PI,Object.assign({},CASAS.sobradoT,{L:11.6,D:6.2,H:5.4,k:1.25,cor:CAL3,mat:'ardosia',portas:[[0,.3]],JANELAS}),'casa do jardineiro',4801);
      P(23.7,3.2,Math.PI,g=>celeiroF(g,{L:9,D:6,H:3,mat:'telha',cor:CAL3},g),{hx:5.1,hz:3.1,nome:'estrebaria e escritório'});
      P(-13.7,17.3,Math.PI/2,g=>celeiroF(g,{L:22,D:6.6,H:3,mat:'telha',cor:CAL3},g),{hx:11,hz:3.4,nome:'estrebarias'});
      M(-17,28.3,-17,37.1,{H:2.8});P(-17,32.6,Math.PI/2,g=>portaTrancada(g),{});
      // a arcada entre os dois pátios (aberta) e os muros que a ligam às estrebarias e ao castelo
      P(-4.2,29.5,0,g=>arcoHG(g,1,CAL3),{});for(const k of [-1,1])P(-4.2+k*1.9,29.5,0,g=>{},{hx:.32,hz:3.1,nome:'arcada'});M(-10.4,29.5,-6.4,29.5,{H:3});M(-2,29.5,2.2,29.5,{H:3});
      Hs(9.5,25.5,0,{L:14.6,D:9.6,H:6.6,andar:1,k:1.3,mat:'ardosia',piso:'tabuas',portas:[[0,.5,1.3],[1,.4]],janelas:[[0,.15],[0,.32],[0,.8],[1,.12],[1,.65],[1,.85],[3,.5],[0,.15,3.2],[0,.5,3.2],[0,.8,3.2],[1,.12,3.2],[1,.5,3.2],[1,.85,3.2],[3,.5,3.2]],porta:HEX(0x4a3626),portadas:HEX(0x6a3a2c),seed:41},'castelo de Hougoumont',4711);
      P(18.4,25.5,0,g=>torreHG(g,12.6,CAL3,5.4),{hx:1.7,hz:1.7,nome:'torre do castelo'});
      P(14.2,16.9,CAPROT,g=>capelaF(g,{cor:CAL3},g),{hx:2.9,hz:3.6,nome:'capela de Hougoumont'});
      Hs(24.2,28.4,-Math.PI/2,Object.assign({},CASAS.casa,{L:12,D:8,H:3.4,portas:[[0,.78]],janelas:[[0,.2],[0,.5],[1,.3],[1,.7],[2,.5]]}),'casa do fazendeiro',4712);
      // o muro de leste do pátio de cima, com a porta do jardim em arco (aberta), por onde se sai para o terraço
      M(28.3,6.2,28.3,19,{H:2.8});M(28.3,21.5,28.3,22.4,{H:2.8});P(28.3,20.25,Math.PI/2,g=>arcoMuro(g,2.2),{passa:1,hx:.15,hz:.15,nome:'porta do jardim'});
      // o pátio de baixo (norte), a quinta
      P(-11.1,52.6,Math.PI/2,g=>celeiroF(g,{L:31,D:11.6,H:5.2,mat:'telha',cor:CAL3},g),{hx:15.5,hz:5.9,nome:'celeiro grande'});
      P(-1.6,65.9,0,g=>alpendreHG(g,7.2,7),{});for(const q of [[-5,62.6],[1.8,62.6]])P(q[0],q[1],0,g=>{},{r:.2,nome:'esteio'});M(-5.3,69.6,2.4,69.6,{H:3});M(-5.3,68.1,-5.3,69.6,{H:3});
      P(4.6,69.6,0,g=>portao(g,{W:3.6,aberto:1.25}),{passa:1,hx:.2,hz:.2,nome:'portão norte'});M(6.8,69.6,11.5,69.6,{H:3});
      P(19.9,66.2,0,g=>celeiroF(g,{L:16.8,D:6.8,H:4,mat:'telha',cor:CAL3},g),{hx:8.4,hz:3.5,nome:'estábulo grande das vacas'});
      P(25.8,55.6,-Math.PI/2,g=>celeiroF(g,{L:13.2,D:6.4,H:3.4,mat:'telha',cor:CAL3},g),{hx:6.6,hz:3.3,nome:'estábulo das vacas'});
      // o muro de leste do pátio de baixo, com a portinha para o jardim
      M(28.2,34.4,29,34.4,{H:2.8});M(29,34.4,29,43.4,{H:2.8});P(28.6,45,Math.PI/2,g=>portao(g,{W:2.8,aberto:1.3}),{passa:1,hx:.15,hz:.15,nome:'portão do jardim'});M(29,46.6,29,49,{H:2.8});
      P(12,46,0,g=>pombalHG(g),{r:1.5,nome:'poço e pombal'});P(17.5,41,.4,g=>carrocaF(g,{carga:'feno'}),{r:1.4,nome:'carroça'});P(6.5,58,0,g=>bebedouro(g),{hx:1,hz:.4,nome:'bebedouro'});
'''.replace('JANELAS',JAN)
    s=s[:i]+novo+s[j:]
    rep("lugares.push(['Hougoumont',x,z]);{const q=L(6,32);yards.push({x:q[0],z:q[1],r:40})}","lugares.push(['Hougoumont',x,z]);for(const y of [[5,49,24],[4,15,17]]){const q=L(y[0],y[1]);yards.push({x:q[0],z:q[1],r:y[2]})}")
    # --- os vestígios do acampamento, nos lugares novos
    rep("for(let k=0;k<8;k++)P(1.45+(k%2)*2.3,39.5+(k>>1)*2.3,0,g=>maca(g,60+k),{});","for(let k=0;k<8;k++)P(-3.15+(k%2)*2.3,39.5+(k>>1)*2.3,0,g=>maca(g,60+k),{});")
    rep("P(6.6,38.4,.2,g=>postoSocorro(g,6)","P(2.2,38.4,.2,g=>postoSocorro(g,6)")
    rep("for(let k=0;k<3;k++)P(21.3,48.4+k*2.6,0,","for(let k=0;k<3;k++)P(20.4,49.6+k*2.6,0,")
    rep("for(let k=0;k<5;k++)P(21.2,31.8+k*2.3,(k%2?.12:-.1),","for(let k=0;k<4;k++)P(25.6,36.3+k*2.2,(k%2?.12:-.1),")
    rep("P(13.2,62.6,.3,g=>mochilas(g,7),{});","P(13.2,60.4,.3,g=>mochilas(g,7),{});")
    rep("P(9.4,66.3,.4,g=>caixotes(g,9),{r:.5,nome:'caixotes'});P(10.4,65.5,0,g=>barril(g,[0,0,0],.8),{r:.35,nome:'barril de pólvora'});","P(-2.6,66.7,.4,g=>caixotes(g,9),{r:.5,nome:'caixotes'});P(-.9,67,0,g=>barril(g,[0,0,0],.8),{r:.35,nome:'barril de pólvora'});")
    rep("P(18.4,59.2,0,g=>fogueiraCozinha(g,31),{r:.55,nome:'fogueira do bivaque'});","P(18.4,59.2,0,g=>fogueiraCozinha(g,31),{r:.55,nome:'fogueira do bivaque'});P(8,12.5,0,g=>fogueiraCozinha(g,33),{r:.55,nome:'fogueira do bivaque'});P0(hgU(60),40,0,g=>fogueiraCozinha(g,34),{r:.55,nome:'fogueira do bivaque'});P0(hgU(60),10,0,g=>fogueiraCozinha(g,35),{r:.55,nome:'fogueira do bivaque'});")
    # --- o jardim: o muro do sul com a portinha, a sebe alta, o jardim pequeno, o terraço com a balaustrada e os teixos
    rep("M(28.3,-1,110,-1,{tijolo:1,seteira:1,H:2,nome:'muro do jardim'});","M(28.3,-1,30.1,-1,{tijolo:1,H:2,nome:'muro do jardim'});M(31.7,-1,110,-1,{tijolo:1,seteira:1,H:2,nome:'muro do jardim'});")
    rep("{const Lh=hgU(110)-28.3,nh=Math.ceil(Lh/11.7),l=Lh/nh;for(let k=0;k<nh;k++)P0(28.3+l*(k+.5),-3.5,","{const Lh=hgU(110)-34.7,nh=Math.ceil(Lh/11.7),l=Lh/nh;for(let k=0;k<nh;k++)P0(34.7+l*(k+.5),-3.5,")
    rep("for(const v of [15.1,25.1])P(40,v,Math.PI/2,g=>balaustradaHG(g,7.4),{hx:3.7,hz:.25,nome:'balaustrada'});",
        "// v89: o JARDIM PEQUENO (a horta murada ao sul da casa do jardineiro e da estrebaria, de canteiros direitos), o TERRAÇO ao longo\n      // do muro dos prédios, com a balaustrada aberta diante da porta do jardim, e os teixos aparados\n"
        "      M(7.6,.2,7.6,-11.6,{tijolo:1,H:1.9,nome:'muro do jardim pequeno'});M(7.6,-11.6,34,-11.6,{tijolo:1,H:1.9,nome:'muro do jardim pequeno'});M(34,-11.6,34,-1,{tijolo:1,H:1.9,nome:'muro do jardim pequeno'});\n"
        "      for(let k=0;k<6;k++){const q=L0(12.4+(k%3)*7.3,k<3?-3.6:-8.5),f=frame(q[0],q[1],A.ry,3.1,1.9);f.tipo='horta';f.ry=A.ry;fields.push(f)}\n"
        "      {const a=L0(8.4,-6.05),b=L0(33.2,-6.05);paths.push([a[0],a[1],b[0],b[1],1.2]);const c=L0(30.9,-.6),d=L0(30.9,-10.8);paths.push([c[0],c[1],d[0],d[1],1.2]);const e=L0(16.05,-.5),f2=L0(16.05,-6);paths.push([e[0],e[1],f2[0],f2[1],1])}\n"
        "      P(16.05,.05,0,g=>{portaTrancada(g);box(g,[0,.07,-.55],[.8,.07,.3],PEDRA[1]);box(g,[0,.07,.55],[.8,.07,.3],PEDRA[1])},{});   // a porta da casa para o jardim pequeno\n"
        "      {const q=L0(34.3,16.6),f=frame(q[0],q[1],A.ry,5.6,17.3);f.tipo='terraco';f.ry=A.ry;fields.push(f)}\n"
        "      P(40,9.1,Math.PI/2,g=>balaustradaHG(g,19.4),{hx:9.7,hz:.25,nome:'balaustrada'});P(40,27.7,Math.PI/2,g=>balaustradaHG(g,12.2),{hx:6.1,hz:.25,nome:'balaustrada'});P(34.6,33.9,0,g=>balaustradaHG(g,10.8),{hx:5.4,hz:.25,nome:'balaustrada'});\n"
        "      for(const v of [2.5,9,15.5,25,31])P(38.4,v,v,g=>topiaria(g,1.9,Math.round(v)),{r:.35,nome:'teixo aparado'});")
    # as groselheiras saem do terraço
    i=s.find("for(let k=0;k<18;k++){const u=30.6+(k%3)*3,");j=s.find("\n",i)
    if i<0: sys.exit('p89_cen2: sem as groselheiras')
    s=s[:i]+s[j+1:]
    # --- o JARDIM FORMAL: as duas colunas junto da casa são canteiros desenhados (a roda, as volutas, os ovais, a cruz), com
    # um teixo no meio e nos cantos; as duas de leste ficam de horta
    rep("f=frame(q[0],q[1],A.ry,c[1],12);f.tipo='horta';f.ry=A.ry;fields.push(f)}",
        "f=frame(q[0],q[1],A.ry,c[1],12);f.tipo=k<4?'parterre':'horta';f.vr=k;f.ry=A.ry;fields.push(f);if(k<4){const cv=k%2?50:17;P0(c[0],cv,k,g=>topiaria(g,2.5,20+k),{r:.4,nome:'teixo aparado'});for(const sx of [-1,1])for(const sz of [-1,1])P0(c[0]+sx*(c[1]-1.5),cv+sz*10.5,sx+sz,g=>topiaria(g,1.7,30+k*4+sx+sz*2),{r:.3,nome:'teixo aparado'})}}")
    # o caminho do portão norte passa pela arcada; o da porta do jardim atravessa o terraço
    rep("{const c0=L(4.6,30),c1=L(5.1,6);paths.push([c0[0],c0[1],c1[0],c1[1],2.6])}",
        "{const pl=[[4.6,69],[4.6,41],[-4.2,33.5],[-4.2,24.5],[5.1,7]];for(let k=0;k+1<pl.length;k++){const c0=L(pl[k][0],pl[k][1]),c1=L(pl[k+1][0],pl[k+1][1]);paths.push([c0[0],c0[1],c1[0],c1[1],2.6])}const g0=L(27,20.25),g1=L(41.5,20.1);paths.push([g0[0],g0[1],g1[0],g1[1],2.2])}")
    return s
