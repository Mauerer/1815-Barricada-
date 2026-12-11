# v105: roda o p104_cen.py e aplica por cima OS PRÉDIOS DE HOUGOUMONT COMO CASAS (o cenário).
# Os cinco celeiros e estábulos (a estrebaria e escritório, as estrebarias, o celeiro grande, o estábulo grande das vacas e o
# estábulo das vacas) e a capela passam a ser casas que se ocupam: o mesmo desenho de antes (o celeiro de tijolo com contrafortes
# e o chão de terra batida por dentro, com o feno e os sacos; a capela com os bancos e o altar), mas com o telhado à parte (some
# quando alguém está dentro, como nas casas), as portas de verdade (as folhas abrem e fecham; o portão grande do celeiro tem duas)
# e os postos de tiro nas frestas: as seteiras da parede de trás, que dá para fora da fazenda, e as da frente, que dão para o
# pátio. Nos celeiros compridos as seteiras de trás ficam a cada 3,2 m (antes eram seis, juntas nas pontas). A capela ganha duas
# janelinhas em arco de cada lado (os postos dela). As frestas são postos, não vãos: ninguém entra por elas.
# Os prédios novos entram no fim da lista das casas (as três de antes continuam a ser 0, 1 e 2). A portinha do estábulo grande
# dava para a fresta de 30 cm entre ele e o estábulo das vacas: fica fechada (desenhada com a folha), e o estábulo usa o portão.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p104_cen.py'): sys.exit('p105_cen: o p104_cen falhou')
s=open('boneco/cenario.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p105_cen: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# ---- o celeiro como casa (o.casa): portas sem folha no desenho (o jogo põe as folhas que abrem), as seteiras e o que a casa pede
rep("vao(g,Fr,L/2,0,3.0,2.75,{aberto:1,arco:.42,mold:.22,mcor:TJ[2],folha:'duas',ang:1.75,fcor:HEX(0x5a4430)});vao(g,Fr,L/2+3.1,0,.94,1.98,{aberto:1,folha:'aberta',lw:.94,ang:1.9,fcor:HEX(0x4a3626),mold:.1});",
    "vao(g,Fr,L/2,0,3.0,2.75,{aberto:1,arco:.42,mold:.22,mcor:TJ[2],folha:o.casa?null:'duas',ang:1.75,fcor:HEX(0x5a4430)});vao(g,Fr,L/2+3.1,0,.94,1.98,o.semPortinha?{folha:'porta',fcor:HEX(0x4a3626),mold:.1}:{aberto:1,folha:o.casa?null:'aberta',lw:.94,ang:1.9,fcor:HEX(0x4a3626),mold:.1});")
rep("for(const u of [1.3,2.7,L-1.2])vao(g,Fr,u,1.7,.12,.75,{mold:.05,mcor:TJ[1]});for(const u of [1.3,3.3,5.3,L-1.3,L-3.3,L-5.3])vao(g,Bk,u,1.7,.12,.75,{mold:.05,mcor:TJ[1]});",
    """const SF=[1.3,2.7,L-1.2].filter(u=>!o.casa||(Math.abs(u-L/2)>1.85&&Math.abs(u-L/2-3.1)>.8)),SB=[];
  if(o.casa){for(let u=1.3;u<=L-1.3+1e-6;u+=3.2)if([2.2,L/2,L-2.2].every(c=>Math.abs(u-c)>.55))SB.push(u)}else SB.push(1.3,3.3,5.3,L-1.3,L-3.3,L-5.3);
  for(const u of SF)vao(g,Fr,u,1.7,.12,.75,{mold:.05,mcor:TJ[1]});for(const u of SB)vao(g,Bk,u,1.7,.12,.75,{mold:.05,mcor:TJ[1]});""")
rep("return {L,D,h,yr,portas:[[0,.5,3.0],[0,(L/2+3.1)/L,.94]]}}",
    """if(o.casa){const cor=HEX(0x5a4430),pl=(W,u0,u1,hh)=>{const c=W.P((u0+u1)/2,0,-E/2),hg=W.P(u0,0,.03),ot=W.P(u1,0,.03);return {x:c[0],z:c[2],nx:W.n[0],nz:W.n[2],w:Math.abs(u1-u0),h:hh,hx:hg[0],hz:hg[2],tx:ot[0]-hg[0],tz:ot[2]-hg[2],cor,sem:0}},
      jl=(W,u)=>{const c=W.P(u,0,-E/2);return {x:c[0],z:c[2],nx:W.n[0],nz:W.n[2],alto:0,set:1}};
    return {L,D,h,yr,E,portas:[[0,.5,3.0],[0,(L/2+3.1)/L,.94]],PL:[pl(Fr,L/2-1.5,L/2,2.75),pl(Fr,L/2+1.5,L/2,2.75)].concat(o.semPortinha?[]:[pl(Fr,L/2+3.1+.47,L/2+3.1-.47,1.98)]),JL:SB.map(u=>jl(Bk,u)).concat(SF.map(u=>jl(Fr,u)))}}
  return {L,D,h,yr,portas:[[0,.5,3.0],[0,(L/2+3.1)/L,.94]]}}""")
# ---- a capela como casa: o portal sem folhas no desenho, duas janelinhas em arco de cada lado; tudo girado para fora do g.at
rep("vao(g,F,D/2,0,1.1,2.0,{aberto:1,arco:.5,folha:'duas',ang:1.8,fcor:HEX(0x3e2c20),mold:.16});",
    """vao(g,F,D/2,0,1.1,2.0,{aberto:1,arco:.5,folha:o.casa?null:'duas',ang:1.8,fcor:HEX(0x3e2c20),mold:.16});
    if(o.casa){const ca=Math.cos(ry),sa=Math.sin(ry),R2=(x,z)=>[ca*x+sa*z,-sa*x+ca*z],cor=HEX(0x3e2c20);
      const pl=(W,u0,u1,hh)=>{const c=W.P((u0+u1)/2,0,-E/2),hg=W.P(u0,0,.03),ot=W.P(u1,0,.03),a=R2(c[0],c[2]),n=R2(W.n[0],W.n[2]),b=R2(hg[0],hg[2]),t=R2(ot[0]-hg[0],ot[2]-hg[2]);return {x:a[0],z:a[1],nx:n[0],nz:n[1],w:Math.abs(u1-u0),h:hh,hx:b[0],hz:b[1],tx:t[0],tz:t[1],cor,sem:0}};
      CAP_PL=[pl(F,D/2+.55,D/2-.55,2.0)];CAP_JL=[];
      for(const W of [S1,S2])for(const f of [.33,.7]){const u=W.L*f;vao(g,W,u,1.3,.42,.72,{arco:.21,mold:.07,mcor:CALC,fundo:HEX(0x2c2b29)});const c=W.P(u,0,-E/2),a=R2(c[0],c[2]),n=R2(W.n[0],W.n[2]);CAP_JL.push({x:a[0],z:a[1],nx:n[0],nz:n[1],alto:0,set:1})}}""")
rep("return {L:D,D:L+r,h,yr}}","return o.casa?{L:D,D:L,h,yr,E,PL:CAP_PL,JL:CAP_JL}:{L:D,D:L+r,h,yr}}")
rep("function capelaF(g,o,gr){","let CAP_PL=null,CAP_JL=null;\nfunction capelaF(g,o,gr){")
# ---- em Hougoumont: Hb, o prédio de desenho próprio que vira casa (como casaEm, com o desenho dele)
rep("        Hs=(u,v,rot,C,nome,id)=>{",
    """        Hb=(u,v,rot,fn,C,nome,id)=>{const q=L(u,v);if(!inW(q[0],q[1],Math.max(C.L,C.D)/2+2))return;R=rng(id);const ry=A.ry+rot,gr=Geo(),H={x:q[0],z:q[1],ry,nome,ruina:false},
            m=put(q[0],q[1],ry,(g,r)=>fn(g,r),{nome,gr,casa:H,hx:C.hx,hz:C.hz}),c=Math.cos(ry),s=Math.sin(ry),W=(lx,lz)=>[q[0]+c*lx+s*lz,q[1]-s*lx+c*lz],V=(lx,lz)=>[c*lx+s*lz,-s*lx+c*lz];
          H.janelas=(m.JL||[]).map(j=>{const a=W(j.x,j.z),n=V(j.nx,j.nz);return {x:a[0],z:a[1],nx:n[0],nz:n[1],alto:0,set:1}});H.andar=0;H.L=m.L;H.D=m.D;H.E=m.E||.3;H.h=m.h;H.roof=gr.out();
          H.portas=m.PL.map(p=>{const a=W(p.x,p.z),n=V(p.nx,p.nz),hg=W(p.hx,p.hz),t=V(p.tx,p.tz);return {x:a[0],z:a[1],nx:n[0],nz:n[1],w:p.w,h:p.h,hx:hg[0],hz:hg[1],tx:t[0],tz:t[1],cor:p.cor,sem:p.sem,lx:p.x,lz:p.z}});
          const r2=R();H.zumbis=0;H.loot=C.loot===null?null:r2<.55?['racoes',3+Math.floor(R()*5)]:['cartuchos',40+10*Math.floor(R()*5)];H.wid=id;H.key='hg'+id;casas.push(H)},
        Hs=(u,v,rot,C,nome,id)=>{""")
# ---- os seis prédios saem do lugar onde estavam (como obstáculos) e entram no fim, como casas
rep("P(23.7,3.2,Math.PI,g=>celeiroF(g,{L:9,D:6,H:3,mat:'telha',cor:CAL3},g),{hx:5.1,hz:3.1,nome:'estrebaria e escritório'});","")
rep("P(-13.7,17.3,Math.PI/2,g=>celeiroF(g,{L:22,D:6.6,H:3,mat:'telha',cor:CAL3},g),{hx:11,hz:3.4,nome:'estrebarias'});","")
rep("P(14.2,16.9,0,g=>capelaF(g,{cor:CAL3},g),{hx:2.9,hz:3.6,nome:'capela de Hougoumont'});","")
rep("P(-11.1,52.6,Math.PI/2,g=>celeiroF(g,{L:31,D:11.6,H:5.2,mat:'telha',cor:CAL3},g),{hx:15.5,hz:5.9,nome:'celeiro grande'});","")
rep("P(19.9,66.2,0,g=>celeiroF(g,{L:16.8,D:6.8,H:4,mat:'telha',cor:CAL3},g),{hx:8.4,hz:3.5,nome:'estábulo grande das vacas'});","")
rep("P(25.8,55.6,-Math.PI/2,g=>celeiroF(g,{L:13.2,D:6.4,H:3.4,mat:'telha',cor:CAL3},g),{hx:6.6,hz:3.3,nome:'estábulo das vacas'});","")
# entram depois da última casa de antes (a do fazendeiro): a ordem das casas de antes não muda
rep("'casa do fazendeiro',4712);",
    """'casa do fazendeiro',4712);
      // v105: os prédios de desenho próprio, agora casas (ocupáveis, com as seteiras como postos); a abside da capela, que fica fora
      // do retângulo da casa, vira um obstáculo à parte (do lado de fora do castelo)
      {const cel=(Lc,Dc,Hc,sp)=>(g,r)=>celeiroF(g,{L:Lc,D:Dc,H:Hc,mat:'telha',cor:CAL3,casa:1,semPortinha:sp},r);
        Hb(23.7,3.2,Math.PI,cel(9,6,3),{L:9,D:6,hx:4.65,hz:3.15},'estrebaria e escritório',4821);
        Hb(-13.7,17.3,Math.PI/2,cel(22,6.6,3),{L:22,D:6.6,hx:11.15,hz:3.45},'estrebarias',4822);
        Hb(14.2,16.9,0,(g,r)=>capelaF(g,{cor:CAL3,casa:1},r),{L:4.2,D:5.6,hx:2.25,hz:2.95,loot:null},'capela de Hougoumont',4823);P(14.2,20.2,0,g=>{},{hx:2.0,hz:.5,nome:'abside da capela'});
        Hb(-11.1,52.6,Math.PI/2,cel(31,11.6,5.2),{L:31,D:11.6,hx:15.65,hz:5.95},'celeiro grande',4824);
        Hb(19.9,66.2,0,cel(16.8,6.8,4,1),{L:16.8,D:6.8,hx:8.55,hz:3.55},'estábulo grande das vacas',4825);
        Hb(25.8,55.6,-Math.PI/2,cel(13.2,6.4,3.4),{L:13.2,D:6.4,hx:6.75,hz:3.35},'estábulo das vacas',4826)}""")
open('boneco/cenario.js','w',encoding='utf-8').write(s)
print('p105_cen: ok')
