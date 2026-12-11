// ---------- v105.1: O RECHEIO DOS CELEIROS E ESTÁBULOS DE HOUGOUMONT (os que se ocupam). No quadro do celeiroF: x ao comprido (de
// x0 a x1), z de fundo (z0, a parede de trás) à frente (z1, a das portas). Ficam livres os corredores ao longo das duas paredes
// compridas (1,55 m: é por eles que os homens vão até as frestas) e os vãos das portas, de uma parede à outra (a eira, no
// celeiro). O resto se enche conforme o prédio (o.tipo):
//  celeiro: a eira de tábuas entre as portas, com o mangual e a palha; numa ponta o feno até o alto; o jirau com feno em cima, a
//    escada e, por baixo, os feixes de trigo deitados em pilha, o crivo e o arado; na outra ponta a carroça de feno, os sacos de
//    grão, os barris, o carrinho de mão, as ferramentas e mais feno; as caixas de cartuchos da guarnição junto da eira;
//  cavalos: as baias (a parede da manjedoura, o cocho, a grade do feno, as divisórias de tábuas com o esteio na ponta, a cama de
//    palha), com dois cavalos de tiro; num canto as selas no cavalete, os arreios na parede, a arca e o balde; na outra ponta o feno com o forcado;
//  vacas: a manjedoura corrida de pedra com o feno, as divisórias baixas (duas vacas por baia), a vala do estrume e a palha; as
//    vacas de pé na manjedoura; o banquinho de ordenha e os baldes; o monte de estrume com o forcado e o carrinho; o feno numa ponta;
//  escritorio: a escrivaninha com o livro de contas, o tinteiro e os papéis; a cadeira; o armário; a arca; os arreios na parede.
const FENO=[HEX(0x7e6f48),HEX(0x736540),HEX(0x88784d)];
function interiorHG(g,o,L,D,h,E,x0,x1,z0,z1){
  const R=rng(((L*131+D*17)|0)+7),T=o.tipo,pd=o.semPortinha?0:1,zm0=z0+1.55,zm1=z1-1.55,xa=-1.95,xb=pd?4.0:1.95,ESC=HEX(0x3a2e22),
    // palha solta no chão (rasa: pisa-se por cima)
    palha=(xA,xB,zA,zB,n)=>{for(let k=0;k<n;k++)blob(g,[xA+R()*(xB-xA),.035,zA+R()*(zB-zA)],[.18+R()*.25,.018,.13+R()*.18],K(FENO[k%3],.62+R()*.22),k+11,.3)},
    // monte de feno solto: uma malha de alturas (as bordas no chão, a subida em ~1 m e o alto ondulado) e o que caiu ao pé
    feno=(xA,xB,zA,zB,H,sd,y0)=>{y0=y0||0;const nx=Math.max(2,Math.round((xB-xA)/.45)),nz=Math.max(2,Math.round((zB-zA)/.45)),dx=(xB-xA)/nx,dz=(zB-zA)/nz,Rr=rng(sd*97+5),V=[];
      for(let i=0;i<=nx;i++){const C=[];for(let j=0;j<=nz;j++){const e=Math.min(Math.min(i,nx-i)*dx,Math.min(j,nz-j)*dz),ed=!i||!j||i===nx||j===nz,f=Math.min(1,e/1.0),
          hh=ed?0:H*Math.sin(f*Math.PI/2)*(.94+Rr()*.08);C.push([xA+i*dx+(ed?0:(Rr()-.5)*dx*.18),y0+.03+hh,zA+j*dz+(ed?0:(Rr()-.5)*dz*.18)])}V.push(C)}
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=V[i][j],b=V[i+1][j],c=V[i+1][j+1],d=V[i][j+1];g.quad(a,b,c,d,K(FENO[(i*7+j*3+sd)%3],.86+Rr()*.18),[(a[0]+c[0])/2,y0-6,(a[2]+c[2])/2])}
      if(!y0)palha(xA-.35,xB+.35,zA-.35,zB+.35,Math.round((xB-xA+zB-zA)*1.1))},
    // feixes de trigo deitados em pilha, com as espigas para +z (n na camada de baixo, cam camadas)
    feixes=(cx,cz,ry,n,cam)=>g.at(cx,0,cz,ry,()=>{for(let c=0;c<cam;c++)for(let i=0;i<n-c;i++){const x=(i-(n-c-1)/2)*.31,y=.15+c*.27;
        prism(g,[x,y,-.44],[x,y,.36],.15,.12,6,K(FENO[(i+c)%3],.85+R()*.25),true);blob(g,[x,y,.47],[.14,.12,.13],K(HEX(0x9c8650),.85+R()*.2),i*5+c+1,.35);
        prism(g,[x,y,-.05],[x,y,.04],.158,.158,6,HEX(0x5e4e34),false)}}),
    esteio=(x,z,y)=>viga(g,[x,0,z],[x,y,z],.2,.2,MADF[1]),
    // o mangual (o cabo e o malho), deitado
    mangual=(x,z,ry)=>g.at(x,.06,z,ry,()=>{prism(g,[0,0,-.75],[0,0,.55],.025,.022,5,MADF[0],true);prism(g,[.04,0,.62],[.1,0,1.3],.034,.034,5,MADF[2],true);viga(g,[0,0,.55],[.04,0,.62],.02,.02,ESC)}),
    // forcado de pé no chão, com o alto inclinado de ang (rx; negativo: para -z do quadro girado de ry), encostado no feno
    forcado=(x,z,ry,ang)=>g.at(x,0,z,ry,()=>{prism(g,[0,0,0],[0,1.4,0],.022,.018,5,MADF[1]);viga(g,[-.1,1.42,0],[.1,1.42,0],.02,.02,FER);for(const dx of [-.08,0,.08])viga(g,[dx,1.42,0],[dx*1.1,1.74,-.03],.012,.012,FER)},1,ang||0),
    balde=(x,z)=>{prism(g,[x,0,z],[x,.32,z],.15,.18,8,HEX(0x7a6244),true);prism(g,[x,.2,z],[x,.23,z],.184,.184,8,FER,false);prism(g,[x,.3,z],[x,.31,z],.15,.15,8,HEX(0x3c4a4e),true)},
    // a sela no cavalete
    sela=(x,z,ry)=>g.at(x,0,z,ry,()=>{for(const s of [-1,1])for(const q of [-1,1])viga(g,[s*.36,0,q*.22],[s*.3,.8,0],.04,.04,MADF[1]);viga(g,[-.34,.82,0],[.34,.82,0],.07,.07,MADF[0]);
      blob(g,[0,.95,0],[.36,.1,.25],HEX(0x5e3822),3,.15);for(const s of [-1,1])box(g,[0,.74,s*.27],[.24,.19,.02],HEX(0x4a2a18));box(g,[0,.6,.31],[.03,.16,.01],FER)}),
    // arreios pendurados (a coalheira e as correias) numa ripa; o quadro de g.at: a parede em z=0, para dentro +z
    arreios=(x,z,ry)=>g.at(x,0,z,ry,()=>{viga(g,[-.6,1.8,.03],[.6,1.8,.03],.05,.06,MADF[0]);
      for(let k=0;k<12;k++){const a=k*.5236,b=(k+1)*.5236;viga(g,[-.32+Math.cos(a)*.2,1.48+Math.sin(a)*.28,.1],[-.32+Math.cos(b)*.2,1.48+Math.sin(b)*.28,.1],.06,.06,HEX(0x3e2616))}
      for(const dx of [.1,.17,.38,.45])viga(g,[dx,1.78,.08],[dx+.02,.95+R()*.2,.1],.035,.008,HEX(0x4a2c1a));prism(g,[.27,1.78,.06],[.27,1.4,.08],.012,.012,4,FER)}),
    // o carrinho de mão (o de cá não tem carga) com estrume, se pedir
    carrinho=(x,z,ry,est)=>g.at(x,0,z,ry,()=>{carrinhoMao(g);if(est)blob(g,[0,.5,0],[.26,.12,.36],HEX(0x3e3020),9,.35)}),
    // piso de tábuas (a eira), rente ao chão
    tabuas=(xA,xB,zA,zB)=>{const n=Math.max(1,Math.round((xB-xA)/.26)),w=(xB-xA)/n;for(let i=0;i<n;i++){const x=xA+i*w,c=K(MADF[i%3],1.08+.1*hash2(i,3));g.quad([x,.045,zA],[x+w-.012,.045,zA],[x+w-.012,.045,zB],[x,.045,zB],c)}};
  // ======================= CELEIRO
  if(T==='celeiro'){const yB=Math.min(h-.8,3.6);
    tabuas(-1.95,1.95,z0,z1);palha(-1.8,1.8,z0+.2,z1-.2,10);mangual(-1.45,-1.2,.35);
    // a estrutura: os esteios no meio das duas naves e a viga de cumeeira baixa (por cima do jirau)
    viga(g,[x0,yB,0],[x1,yB,0],.18,.22,MADF[1]);for(const x of [-L/4,L/4])esteio(x,0,yB);
    // a ponta de cá (x < 0): o feno até o alto, junto da empena
    const xf=Math.max(x0+.2,-L/2+5.8);feno(x0+.15,xf,zm0+.1,zm1-.1,Math.min(h-.4,3.6),1);forcado(xf+.45,zm1-.9,Math.PI/2,-.38);
    // o jirau, de xf+.3 até a eira: o estrado de tábuas a 2,5 m, os esteios, o feno em cima e a escada do lado da eira
    {const jA=xf+.3,jB=xa-.25,y=2.5,zA=zm0+.1,zB=Math.min(zm1-.1,zm0+5.4);
      box(g,[(jA+jB)/2,y,(zA+zB)/2],[(jB-jA)/2,.05,(zB-zA)/2],{top:MADF[2],side:MADF[0],bot:MADF[1]});
      for(let x=jA+.1;x<jB;x+=Math.max(1.2,(jB-jA)/4))viga(g,[x,y-.12,zA],[x,y-.12,zB],.1,.14,MADF[0]);
      for(const x of [jA+.12,jB-.12])for(const z of [zA+.12,zB-.12])esteio(x,z,y);
      feno(jA+.25,jB-.6,zA+.2,zB-.25,1.3,2,y+.05);
      g.at(jB,0,zA+1.0,Math.PI/2,()=>escada(g,y+.25));
      // por baixo: as pilhas de feixes, o crivo e o arado
      feixes(jA+1.3,zA+.75,Math.PI/2,5,3);feixes(jA+1.3,zA+2.55,Math.PI/2,4,3);if(jB-jA>4.5)feixes(jA+3.0,zA+.75,Math.PI/2,4,2);
      g.at(jB-.75,0,zB-.75,0,()=>{prism(g,[0,0,0],[0,.08,0],.42,.42,10,HEX(0x8a7448),true);prism(g,[0,.08,0],[0,.13,0],.44,.44,10,K(HEX(0x8a7448),.75),false)});
      // o arado: a rabiça, o timão e a relha, deitado de lado
      g.at(jA+2.4,0,zB-.9,.2,()=>{viga(g,[-1.1,.25,0],[.9,.45,0],.08,.1,MADF[0]);viga(g,[.9,.45,0],[1.3,.1,0],.06,.08,FER);viga(g,[-1.1,.25,0],[-1.6,.9,-.2],.05,.05,MADF[1]);viga(g,[-1.1,.25,0],[-1.6,.9,.2],.05,.05,MADF[1]);viga(g,[.6,.42,0],[.75,.05,0],.05,.05,MADF[1])});
      // entre o jirau e a parede da frente, mais feixes e um balde
      if(zm1-zB>1.2)feixes((jA+jB)/2,(zB+zm1)/2,Math.PI/2,5,2);balde(jB-.4,zA+2.2)}
    // a outra ponta (x > 0): a carroça de feno com os varais para a eira, os sacos de grão, os barris, o carrinho, as ferramentas, o feno
    {const cA=xb+.2,cx=cA+4.3,cz=Math.min(zm1-1.1,zm0+5.45);g.at(cx,0,cz,-Math.PI/2,()=>carrocaF(g,{carga:'feno',seed:7}));
      const xF=Math.min(x1-.2,cx+3.2);feno(xF,x1-.15,zm0+.1,zm1-.1,Math.min(h-1,3.0),3);forcado(xF-.45,zm0+1.2,-Math.PI/2,-.38);
      g.at(xF-.25,0,zm0+2.6,-Math.PI/2,()=>ferramentas(g));
      for(let i=0;i<7;i++)saco(g,[cA+.5+(i%4)*.48,(i>3?.36:0),zm0+.45+(i%2)*.12+(i>3?.25:0)],i+2);
      barril(g,[cA+2.6,0,zm0+.5],.75,{r:.3});barril(g,[cA+3.25,0,zm0+.65],.75,{r:.3});carrinho(cA+3.0,zm0+2.0,.6,0);
      feixes(cA+1.2,zm0+1.9,Math.PI/2,4,2);
      // as caixas da guarnição, junto da eira
      caixaMosquete(g,[cA+.75,.15,cz-1.4],Math.PI/2);caixaCartuchos(g,[cA+.45,.15,cz+1.1],.3);caixaCartuchos(g,[cA+.95,.15,cz+1.35],-.2);
      palha(cA,xF,zm0,zm1,18)}
    return}
  // ======================= CAVALOS (as estrebarias)
  if(T==='cavalos'){const zc=zm0,dd=Math.min(2.3,zm1-zm0-.35);
    const baias=(xA,xB,n,cav)=>{const w=(xB-xA)/n;(cav||[]).forEach((k,q)=>{if(k<n)g.at(xA+(k+.5)*w,0,zc+1.9,Math.PI,()=>cavalo(g,{seed:11+k+q*3,pelo:q+k,cab:-.35}),.95)});
      // a parede da manjedoura (tábuas até 1,35 m), o cocho (escuro por dentro) e a grade do feno inclinada, com feno
      const MB=[K(MADF[0],1.3),K(MADF[1],1.3),K(MADF[2],1.3)];box(g,[(xA+xB)/2,.68,zc],[(xB-xA)/2,.68,.04],{top:MB[2],side:MB[1],bot:MB[0]});for(let x=xA+.2;x<xB-.1;x+=.2)box(g,[x,.68,zc+.042],[.004,.66,.002],K(MADF[0],.7));
      box(g,[(xA+xB)/2,.82,zc+.24],[(xB-xA)/2,.1,.2],{top:ESC,side:MADF[0],bot:MADF[0]});
      for(let x=xA+.08;x<xB-.04;x+=.16)viga(g,[x,1.0,zc+.05],[x,1.62,zc+.46],.022,.022,MADF[2]);viga(g,[xA,1.62,zc+.46],[xB,1.62,zc+.46],.05,.05,MADF[1]);
      for(let k=0;k<n;k++){const cx=xA+(k+.5)*w;blob(g,[cx,1.28,zc+.22],[w*.32,.2,.12],K(FENO[k%3],.95),k+3,.3);blob(g,[cx+.2,.95,zc+.26],[w*.22,.06,.12],K(FENO[(k+1)%3],.9),k+9,.3)}
      // as divisórias: tábuas de 1,45 (na cabeça) a 1,15 (no fundo) e o esteio na ponta; a cama de palha
      for(let k=0;k<=n;k++){const x=xA+k*w;if((k===0&&xA<=x0+.05)||(k===n&&xB>=x1-.05))continue;
        for(const s of [-1,1])g.quad([x+s*.03,0,zc],[x+s*.03,0,zc+dd],[x+s*.03,1.15,zc+dd],[x+s*.03,1.45,zc],K(MB[(k+1)%3],s>0?1:.92),[x-s,.7,zc+1]);
        viga(g,[x,1.45,zc],[x,1.15,zc+dd],.07,.05,MADF[0]);prism(g,[x,0,zc+dd],[x,1.5,zc+dd],.065,.06,6,MADF[0],true)}
      for(let k=0;k<n;k++)palha(xA+k*w+.15,xA+(k+1)*w-.15,zc+.5,zc+dd-.1,8)};
    // de cá: o canto dos arreios (selas, arreios na parede da empena, a arca, o balde) e três baias até a porta
    const xt=Math.min(xa-3*2.1,x0+2.1);sela(x0+.75,zm0+.7,Math.PI/2);sela(x0+.75,zm0+1.75,Math.PI/2);g.at(x0+.02,0,zm1-.75,Math.PI/2,()=>arreios(0,0,0));
    bau(g,[xt-.55,0,zm1-.45],0);balde(xt-.3,zm0+.35);baias(xt,xa,Math.max(1,Math.round((xa-xt)/2.1)),[1]);
    // de lá: as baias e, na ponta, o feno com o forcado
    const xh=Math.max(xb+2.1,x1-1.9);baias(xb,xh,Math.max(1,Math.round((xh-xb)/2.1)),[0]);feno(xh+.2,x1-.12,zm0+.1,zm1-.1,1.9,4);forcado(xh-.1,zm1-.35,-Math.PI/2,-.3);
    return}
  // ======================= VACAS (os estábulos)
  if(T==='vacas'){const zc=zm0,zg=Math.min(zm1-.35,zc+2.35);
    // a vaca de pé, de cabeça para a manjedoura (no quadro: a cabeça para +z): as pernas, o corpo (o barril, a anca e a cernelha),
    // a malhada branca, o pescoço baixo, a cabeça com o focinho rosado, as orelhas, os chifres, o rabo e o úbere
    const vaca=(x,z,ry,sd)=>g.at(x,0,z,ry,()=>{const C=[HEX(0x6a4630),HEX(0x5a3a28),HEX(0x7a5a3e)][sd%3],B=HEX(0xd6cec0),CH=HEX(0x2a2420);
      for(const q of [-1,1])for(const zz of [-.62,.6]){prism(g,[q*.21,.06,zz],[q*.22,.7,zz],.055,.075,6,K(C,.85),true);prism(g,[q*.21,0,zz],[q*.21,.08,zz],.06,.06,6,CH,true)}
      blob(g,[0,.98,0],[.36,.34,.8],C,sd+1,.06);blob(g,[0,1.02,-.6],[.34,.32,.32],C,sd+2,.08);blob(g,[0,1.05,.55],[.32,.35,.32],C,sd+3,.08);
      blob(g,[sd%2?.14:-.14,1.04,(sd%3-1)*.25],[.25,.3,.36],B,sd+4,.08);
      blob(g,[0,1.0,.92],[.19,.23,.25],C,sd+5,.08);blob(g,[0,.86,1.2],[.15,.17,.26],sd%2?C:B,sd+6,.08);blob(g,[0,.78,1.42],[.12,.1,.1],HEX(0xb89a8a),sd+7,.1);
      for(const q of [-1,1]){blob(g,[q*.2,.98,1.08],[.09,.04,.05],C,sd+8,.1);prism(g,[q*.07,1.03,1.1],[q*.2,1.12,1.14],.026,.01,5,HEX(0xd8d0b8),true)}
      prism(g,[0,1.2,-.9],[0,.5,-1.0],.025,.02,5,K(C,.8),true);blob(g,[0,.48,-1.0],[.05,.09,.05],CH,sd+9,.2);blob(g,[0,.62,-.32],[.15,.1,.17],HEX(0xd4a49a),sd+10,.15)});
    // a fila: a manjedoura corrida de pedra com o feno, as divisórias baixas a cada 2,4 m (duas vacas por baia) com o esteio, as
    // argolas de prender, a palha e, atrás, a vala do estrume; devolve as baias [de, até]
    const fila=(xA,xB)=>{const cx=(xA+xB)/2,hw=(xB-xA)/2,B=[];
      box(g,[cx,.35,zc],[hw,.35,.09],{top:PEDRA[2],side:PEDRA[0],bot:PEDRA[1]});box(g,[cx,.2,zc+.32],[hw,.06,.23],{top:ESC,side:PEDRA[1],bot:PEDRA[1]});
      box(g,[cx,.22,zc+.6],[hw,.22,.06],{top:PEDRA[2],side:PEDRA[0],bot:PEDRA[1]});for(let x=xA+.5;x<xB-.3;x+=.9)blob(g,[x,.3,zc+.32],[.42,.1,.17],K(FENO[Math.abs(x*3|0)%3],.95),Math.abs(x*7|0)+1,.3);
      let x0b=xA;for(let x=xA+2.4;x<xB-.8;x+=2.4){B.push([x0b,x]);x0b=x;for(const q of [-1,1])g.quad([x+q*.03,0,zc+.7],[x+q*.03,0,zc+1.95],[x+q*.03,.95,zc+1.95],[x+q*.03,1.15,zc+.7],K(MADF[1],q>0?1.3:1.2),[x-q,.5,zc+1]);
        viga(g,[x,1.15,zc+.7],[x,.95,zc+1.95],.06,.05,MADF[0]);prism(g,[x,0,zc+1.95],[x,1.2,zc+1.95],.06,.055,6,MADF[0],true)}B.push([x0b,xB]);
      for(let x=xA+.6;x<xB-.3;x+=1.2)prism(g,[x,.62,zc+.1],[x,.62,zc+.16],.05,.05,6,FER,false);
      palha(xA+.2,xB-.2,zc+.75,zg-.1,Math.round(hw*4));g.quad([xA,.04,zg],[xB,.04,zg],[xB,.04,zg+.32],[xA,.04,zg+.32],HEX(0x3b3022));
      for(let x=xA+.4;x<xB-.2;x+=1.3+R())blob(g,[x,.05,zg+.16],[.2,.025,.1],HEX(0x2e271c),Math.abs(x*5|0)+1,.3);return B};
    const BL=fila(x0+.15,xa);let BR_=[];
    // de lá: mais uma fila se couber; senão o feno
    if(x1-xb>3.2){const xh=Math.max(xb+2.6,x1-2.0);BR_=fila(xb,xh);feno(xh+.2,x1-.12,zm0+.1,zm1-.1,1.6,5)}else feno(xb+.1,x1-.12,zm0+.1,zm1-.1,1.6,5);
    // na primeira baia de cá, o monte de estrume com o forcado e o carrinho; as vacas nas outras (as de lá primeiro, até três);
    // numa baia que sobrar, o banquinho de ordenha e os baldes
    {const b=BL[0],xe=b[0]+.75;blob(g,[xe,.28,zg+.02],[.7,.3,.38],HEX(0x3b2f20),17,.35);forcado(xe+.9,zg+.05,Math.PI/2,-.42);carrinho(Math.min(b[1]-.5,xe+1.45),zg-.25,-1.3,1)}
    const livres=BR_.concat(BL.slice(1));let nv=0;const sobra=[];
    livres.forEach((b,k)=>{if(nv<3&&b[1]-b[0]>=1.6){vaca((b[0]+b[1])/2+(R()-.5)*.3,zc+1.45,Math.PI+(R()-.5)*.12,k+nv*5);nv++}else sobra.push(b)});
    if(sobra.length){const b=sobra[0],cx=(b[0]+b[1])/2;g.at(cx,0,zc+1.4,0,()=>{prism(g,[0,.32,0],[0,.36,0],.16,.16,7,MADF[2],true);for(let k=0;k<3;k++){const a=k*2.094;viga(g,[Math.cos(a)*.1,.33,Math.sin(a)*.1],[Math.cos(a)*.2,0,Math.sin(a)*.2],.03,.03,MADF[1])}});balde(cx+.35,zc+1.0);balde(cx-.3,zc+1.75)}
    return}
  // ======================= ESCRITÓRIO (na estrebaria e escritório)
  if(T==='escritorio'){const cx=(x0+xa)/2+.1,cz=(zm0+zm1)/2;
    // a escrivaninha: o tampo, as gavetas, o livro de contas aberto, o tinteiro com a pena, os papéis e o castiçal
    g.at(cx,0,cz,Math.PI/2,()=>{box(g,[0,.76,0],[.62,.03,.33],MADF[2]);for(const s of [-1,1])box(g,[s*.5,.37,0],[.1,.37,.3],{top:MADF[0],side:MADF[1],bot:MADF[0]});box(g,[0,.66,.29],[.38,.07,.02],MADF[0]);
      box(g,[-.15,.8,.02],[.2,.012,.14],HEX(0xd8cfb6));box(g,[-.15,.805,.02],[.006,.014,.14],HEX(0x6a4a2a));box(g,[.25,.795,-.12],[.12,.006,.09],HEX(0xcfc6ad),.3);box(g,[.3,.8,.12],[.1,.005,.08],HEX(0xd6cdb4),-.2);
      prism(g,[.42,.79,-.2],[.42,.85,-.2],.035,.03,6,HEX(0x1c1a18),true);viga(g,[.42,.85,-.2],[.36,.98,-.24],.006,.006,HEX(0xe6e0d0));prism(g,[-.5,.79,-.22],[-.5,.81,-.22],.06,.06,7,HEX(0xa08040),true);prism(g,[-.5,.81,-.22],[-.5,.98,-.22],.018,.018,6,HEX(0xe8e0c8),true)});
    cadeira(g,[cx+.62,0,cz+.05],-Math.PI/2);
    armario(g,[x0+.25,0,zm0+.55],Math.PI/2);bau(g,[x0+.3,0,zm1-.35],Math.PI/2);prateleira(g,[x0+.02,0,zm1-.62],Math.PI/2);
    // do outro lado da porta, na empena: os arreios e uma sela (rente à parede)
    g.at(x1-.02,0,cz,-Math.PI/2,()=>arreios(0,0,0));palha(xa+.2,x1-.2,zm0,zm1,4);
    return}}
