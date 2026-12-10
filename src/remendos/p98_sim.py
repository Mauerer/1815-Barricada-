# v98: roda o p97_sim.py (que refaz boneco/camp_sim.js até a v97) e aplica por cima O TRÂNSITO NOS APERTOS:
# 1) a fila: antes de cada passo, quem anda olha o caminho logo à frente; atrás de um colega que vai para o mesmo lado, segue-o
#    sem empurrar (guarda uns 0,52 m; para, se for preciso); de frente com outro, os dois se afastam para lados opostos (a
#    regra da estrada: na dúvida, cada um para a sua direita; do lado da parede, não); um colega parado no caminho é contornado
#    pelo lado onde cabe um corpo; dois que vão se esbarrar ao se cruzar, passa primeiro quem já está mais adiante. Quem espera
#    parado mais de 3 s volta a abrir caminho (não há fila eterna) e quem espera num aperto pede de novo o caminho (talvez haja
#    outro). Quem espera a vez não conta como empacado (não dá o passo de lado)
# 2) o caminho pesa o aperto: a grade sabe, para cada célula, a largura do vão que passa por ela (os gargalos, até 3 m, são
#    os portões, as portas, os becos); quem pede um caminho paga mais pelos gargalos onde já há gente ou fila (os que têm um
#    caminho que ainda passa por ali): com outro portão perto e uma fila longa, parte da companhia vai pelo outro; um colega
#    só copia o caminho do outro se a passagem dele não estiver cheia
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p97_sim.py'): sys.exit('p98_sim: o p97_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p98_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# ---- 2) os gargalos (a largura do vão em cada célula) e o trânsito neles
rep("    navSujo=0;S.navV=(S.navV|0)+1}",
    "    navLargura();navSujo=0;S.navV=(S.navV|0)+1}\n"
    "  // v98: OS GARGALOS. Para cada célula livre, os trechos livres seguidos que a atravessam (de leste a oeste, de norte a sul e\n"
    "  // nas duas diagonais): onde um deles tem até 3 m é gargalo (portão, porta, beco, o vão entre duas carroças); a beira de um\n"
    "  // muro comprido não é (ao longo dele o trecho é longo)\n"
    "  const nEst=new Uint8Array(NQ),nTr=new Uint8Array(NQ),nRes=new Uint8Array(NQ),nResS=new Uint16Array(NQ),nTrL=new Int32Array(MAXS*2+8),nResL=[];let nTrN=0,navTrf=0,nResT=0,nResK=0;const TRW=.35;\n"
    "  // a conta é feita aos pedaços (umas linhas da grade por passo), para não engasgar quando uma obra muda o mapa; na primeira vez,\n"
    "  // inteira. Em cada um dos 4 sentidos: na ida, quantas células livres seguidas até aqui (nGA, até 255); na volta, as de depois, e\n"
    "  // marca em nGF o bit d (o trecho todo tem até 3 m) e o bit 4+d (há ao menos 1,5 m livres para cada lado); no fim, o gargalo\n"
    "  const GDX=[1,0,1,1],GDZ=[0,1,1,-1],GDL=[1,1,1.4142,1.4142],GPP=[1,0,3,2],nGA=new Uint8Array(NQ),nGF=new Uint8Array(NQ),nGB0=new Uint8Array(NN),nGB1=new Uint8Array(NN);let nEJ=-1,nEZ=0,nE1=1,nGB=nGB0,nGC=nGB1;\n"
    "  function navLargura(){nEJ=0;nEZ=0;nGF.fill(0);if(nE1){nE1=0;navGargAnda(1e12)}}\n"
    "  function navGargAnda(orc){while(nEJ>=0&&orc>0){\n"
    "      if(nEJ<8){const d=nEJ>>1,dx=GDX[d],dz=GDZ[d];\n"
    "        if(!(nEJ&1)){const z=dz>=0?nEZ:NN-1-nEZ,pz=z-dz,okz=pz>=0&&pz<NN;for(let x=0;x<NN;x++){const q=z*NN+x;if(nav[q]!==0){nGA[q]=0;continue}const px=x-dx,a=okz&&px>=0&&px<NN?nGA[pz*NN+px]+1:1;nGA[q]=a>255?255:a}}\n"
    "        else{const z=dz>=0?NN-1-nEZ:nEZ,okz=nEZ>0||dz===0,L=GDL[d]*NC,bn=1<<d,bo=16<<d;let run=0;\n"
    "          for(let x=NN-1;x>=0;x--){const q=z*NN+x;let b=0;if(nav[q]===0){if(dz===0)b=run+1;else{const nx=x+dx;b=okz&&nx>=0&&nx<NN?nGB[nx]+1:1}if(b>255)b=255;const a=nGA[q];\n"
    "              if(a<255&&b<255&&(a+b-1)*L<=3.01)nGF[q]|=bn;if(Math.min(a,b)*L>=1.5)nGF[q]|=bo}nGC[x]=b;run=b}\n"
    "          const t=nGB;nGB=nGC;nGC=t}\n"
    "        orc-=NN;if(++nEZ>=NN){nEZ=0;nEJ++;nGB.fill(0)}}\n"
    "      else{// gargalo: num dos sentidos o vão tem até 3 m e, no sentido de través, há chão livre dos dois lados (ao menos 1,5 m): é\n"
    "        // uma passagem entre dois lugares, não o canto entre um muro e uma casa\n"
    "        const z=nEZ;for(let x=0;x<NN;x++){const q=z*NN+x,f=nGF[q];let g=0;for(let d=0;d<4&&!g;d++)if((f&(1<<d))&&(f&(16<<GPP[d])))g=1;nEst[q]=g}\n"
    "        orc-=NN;if(++nEZ>=NN)nEJ=-1}}}\n"
    "  // o trânsito de agora: quantos soldados de pé em cada célula de gargalo (refeito a cada passo) e a fila: quantos têm um caminho\n"
    "  // que ainda vai passar por ela (refeita a cada meio segundo; quem acaba de pedir um caminho entra nela na hora)\n"
    "  function navTrafego(dt){for(let k=0;k<nTrN;k++)nTr[nTrL[k]]=0;nTrN=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=S_PIN||S.sin[i]||S.sdrv[i]||S.sbrd[i])continue;const q=navQ(S.sx[i],S.sz[i]);if(q<0||!nEst[q])continue;if(!nTr[q]&&nTrN<nTrL.length)nTrL[nTrN++]=q;if(nTr[q]<250)nTr[q]++}\n"
    "    nResT-=dt;if(nResT<=0){nResT=.5;for(let k=0;k<nResL.length;k++)nRes[nResL[k]]=0;nResL.length=0;\n"
    "      for(let i=0;i<S.nS;i++){if(!S.spn[i]||S.ss[i]>=S_PIN||S.sin[i]||S.sdrv[i]||S.sbrd[i])continue;const P=SPa[i];if(!P)continue;if(++nResK>65535){nResS.fill(0);nResK=1}let px=S.sx[i],pz=S.sz[i],L=0;\n"
    "        for(let k=S.spi[i];k<S.spn[i]&&L<25;k++){const qx=P[k*2],qz=P[k*2+1],d=Math.hypot(qx-px,qz-pz),m=Math.max(1,Math.ceil(d/(NC*.9)));\n"
    "          for(let j=1;j<=m;j++){const q=navQ(px+(qx-px)*j/m,pz+(qz-pz)*j/m);if(q<0||!nEst[q]||nResS[q]===nResK)continue;nResS[q]=nResK;if(!nRes[q])nResL.push(q);if(nRes[q]<250)nRes[q]++}L+=d;px=qx;pz=qz}}}}\n"
    "  // quanto o caminho P (do ponto k0 até n, a partir de x, z) passa por gargalos com gente ou reservados (até uns 25 m)\n"
    "  function navAperto(x,z,P,k0,n){let s=0,L=0,px=x,pz=z;for(let k=k0;k<n&&L<25;k++){const qx=P[k*2],qz=P[k*2+1],d=Math.hypot(qx-px,qz-pz),m=Math.max(1,Math.ceil(d/(NC*.9)));\n"
    "      for(let j=1;j<=m;j++){const q=navQ(px+(qx-px)*j/m,pz+(qz-pz)*j/m);if(q>=0&&nEst[q])s+=nTr[q]+nRes[q]}L+=d;px=qx;pz=qz}return s}\n"
    "  // reserva a passagem: os gargalos do último caminho achado (o PT, do destino até a saída)\n"
    "  function navReserva(n){for(let k=0;k<n;k++){const q=PT[k];if(!nEst[q])continue;if(!nRes[q])nResL.push(q);if(nRes[q]<250)nRes[q]++}}")
rep("        const c=gq+(k<4?NC:1.4142*NC)+c0;if(nSt[pp]!==st||c<nG[pp])",
    "        const c=gq+(k<4?NC:1.4142*NC)+c0+(navTrf&&nEst[pp]?(nTr[pp]+nRes[pp])*TRW:0);if(nSt[pp]!==st||c<nG[pp])")
# o caminho achado devolve quantas células tem o PT (para a reserva)
rep("    navIt=it;if(!ok)return 0;navCusto=nG[g];let n=0;for(let q=g;q>=0&&n<8192;q=nPa[q])PT[n++]=q;",
    "    navIt=it;if(!ok)return 0;navCusto=nG[g];let n=0;for(let q=g;q>=0&&n<8192;q=nPa[q])PT[n++]=q;navPTn=n;")
rep("  const NVX=[1,-1,0,0,1,1,-1,-1],NVZ=[0,0,1,-1,1,-1,1,-1],PT=new Int32Array(8192);",
    "  const NVX=[1,-1,0,0,1,1,-1,-1],NVZ=[0,0,1,-1,1,-1,1,-1],PT=new Int32Array(8192);let navPTn=0;")
# o colega só empresta o caminho se a passagem dele não estiver cheia e se do fim dele se vê o destino de quem pede (antes, dois
# destinos a menos de 5,5 m um do outro, mas com um muro no meio, davam o caminho errado: um que ia para o canto de dentro do
# cercado, e os outros copiavam dele uns dos outros, para sempre)
rep("      const k0=S.spi[j],A=SPa[j];if(!navLos(sx,sz,A[k0*2],A[k0*2+1],2))continue;",
    "      const k0=S.spi[j],A=SPa[j],ke=(S.spn[j]-1)*2;if(!navLos(sx,sz,A[k0*2],A[k0*2+1],2))continue;if(!navLos(A[ke],A[ke+1],tx,tz,2))continue;if(navAperto(sx,sz,A,k0,S.spn[j])>=24)continue;")
# o soldado pede o caminho pesando o aperto, e reserva a passagem
rep("          else if(!los&&!navCola(i,sx,sz,tx,tz)&&navOrc>0){if(!SPa[i])SPa[i]=new Float32Array(24);const n=navPath(sx,sz,tx,tz,SPa[i],12);",
    "          else if(!los&&!navCola(i,sx,sz,tx,tz)&&navOrc>0){if(!SPa[i])SPa[i]=new Float32Array(24);navTrf=1;const n=navPath(sx,sz,tx,tz,SPa[i],12);navTrf=0;if(n)navReserva(navPTn);")
rep("S.step=function(dt){if(S.over)return;S.time+=dt;if(S.navOn){if(navSujo)navFaz();navOrc=12000;",
    "S.step=function(dt){if(S.over)return;S.time+=dt;trafIni();if(S.navOn){if(navSujo)navFaz();if(nEJ>=0)navGargAnda(30000);navOrc=12000;navTrafego(dt);")

# ---- 1) a fila, a mão e o contorno
rep("  const SEPI=new Int16Array(MAXS);",
    "  const SEPI=new Int16Array(MAXS);\n"
    "  // v98: O TRÂNSITO. TVX, TVZ: para onde e quão depressa cada um quer andar (o passo que deu de vontade própria, suavizado; o\n"
    "  // empurrão dos outros não conta: quem espera a vez, mesmo empurrado, está parado); SESP: há quanto tempo espera atrás de alguém;\n"
    "  // SYL: está esperando agora (fica de pé, virado para onde vai); SRP: quando pediu o último caminho novo\n"
    "  const TIX=new Float32Array(MAXS),TIZ=new Float32Array(MAXS),TVX=new Float32Array(MAXS),TVZ=new Float32Array(MAXS),SESP=new Float32Array(MAXS),SYL=new Uint8Array(MAXS),SRP=new Float32Array(MAXS);let TUX=0,TUZ=0,TESP=0;\n"
    "  S.tvx=TVX;S.tvz=TVZ;S.sesp=SESP;S.syl=SYL;\n"
    "  function trafIni(){for(let i=0;i<S.nS;i++){TIX[i]=0;TIZ[i]=0}}\n"
    "  function trafFim(dt){if(dt<=0)return;const a=Math.min(1,dt*7);for(let i=0;i<S.nS;i++){TVX[i]+=(TIX[i]-TVX[i])*a;TVZ[i]+=(TIZ[i]-TVZ[i])*a}}\n"
    "  // há lugar para um corpo em (x, z)? (sem muro, casa ou cerca a menos de um palmo)\n"
    "  function trafLivre(x,z){return hitAt(x,z,.24,-2)<0}\n"
    "  // o passo do soldado i, que quer andar na direção (ux, uz) a distância stp: devolve quanto do passo dá (0 a 1) e, em TUX, TUZ,\n"
    "  // a direção de verdade (com o desvio para o lado)\n"
    "  function trafego(i,ux,uz,stp,dt){TUX=ux;TUZ=uz;TESP=0;const xi=S.sx[i],zi=S.sz[i],px=uz,pz=-ux;let esc=1,lat=0,espera=0;\n"
    "    for(let j=0;j<S.nS;j++){if(j===i)continue;const ax=S.sx[j]-xi;if(ax>1.4||ax<-1.4)continue;const az=S.sz[j]-zi;if(az>1.4||az<-1.4)continue;const sj=S.ss[j];if(sj>=S_PIN||S.sin[j]||S.sdrv[j]||S.sbrd[j])continue;\n"
    "      const fr=ax*ux+az*uz;if(fr<=.1||fr>1.35)continue;const sd=ax*px+az*pz,asd=sd<0?-sd:sd;if(asd>.56)continue;\n"
    "      const vx=TVX[j],vz=TVZ[j],vj=Math.sqrt(vx*vx+vz*vz);\n"
    "      if(vj>.3){const vf=vx*ux+vz*uz,c=vf/vj;\n"
    "        if(c>.4){// o mesmo sentido: atrás dele, na fila (folga de 0,52 m, contando o que ele anda neste passo); ombro a ombro, não\n"
    "          if(asd<.4){const f=fr-.52+vf*dt;if(f<stp){const e=f>0?f/Math.max(stp,1e-4):0;if(e<esc){esc=e;if(e<.5)espera=1}}}}\n"
    "        else if(c<-.4){// de frente: cada um para o lado oposto ao do outro (bem no meio, para a direita); se desse lado há parede, o outro\n"
    "          let s=asd<.06?1:sd>0?-1:1;if(!trafLivre(xi+px*s*.45+ux*fr*.5,zi+pz*s*.45+uz*fr*.5))s=-s;lat+=s*(1.35-fr)*(.6-asd)*2.2;if(fr<.6)esc=Math.min(esc,.45)}\n"
    "        else if(fr<1){// cruzando: só se, do jeito que os dois vão, chegarem a menos de 0,45 m um do outro no próximo segundo; aí passa\n"
    "          // primeiro quem está mais perto do cruzamento (fr: quanto o outro está à minha frente; pj: quanto eu estou à frente dele); se\n"
    "          // ele não vem para o meu lado, ele vai na frente; empatados, o de número menor\n"
    "          const mv=stp/Math.max(dt,1e-4),wx=vx-ux*mv,wz=vz-uz*mv,w2=wx*wx+wz*wz,ts=w2>1e-4?-(ax*wx+az*wz)/w2:0,qx=ax+wx*ts,qz=az+wz*ts;\n"
    "          if(ts>0&&ts<1.1&&qx*qx+qz*qz<.2){const pj=-(ax*vx+az*vz)/vj;if(pj<.1||fr>pj+.08||(fr>pj-.08&&j<i)){const e=Math.max(0,fr-.5)/1.2;if(e<esc){esc=e;espera=1}}}}}\n"
    "      else if(sj!==S_DOWN){// parado no caminho: contorna pelo lado de menor desvio, se ali cabe um corpo; senão pelo outro; sem lugar\n"
    "        // dos dois lados, espera (e, esperando, acaba pedindo outro caminho ou passando apertado)\n"
    "        let s=sd>0?-1:1;const bx=S.sx[j],bz=S.sz[j];if(!trafLivre(bx+px*s*.55,bz+pz*s*.55)){s=-s;if(!trafLivre(bx+px*s*.55,bz+pz*s*.55))s=0}\n"
    "        if(s){lat+=s*(1.35-fr)*(.6-asd)*2.6;if(fr<.55)esc=Math.min(esc,.55)}else if(fr<.7){const e=Math.max(0,fr-.56)/Math.max(stp,1e-4);if(e<esc){esc=Math.min(1,e);espera=1}}}}\n"
    "    if(lat){if(lat>1.6)lat=1.6;else if(lat<-1.6)lat=-1.6;let nx=ux+px*lat,nz=uz+pz*lat;const l=Math.sqrt(nx*nx+nz*nz)||1;TUX=nx/l;TUZ=nz/l}\n"
    "    if(espera){TESP=1;SESP[i]+=dt;if(SESP[i]>3){esc=Math.max(esc,.6);TESP=0}\n"
    "      // esperando num aperto com um caminho na mão: pede outro (talvez haja outra passagem), no máximo a cada 3 s\n"
    "      if(SESP[i]>1.2&&S.spn[i]&&S.time-SRP[i]>3){SRP[i]=S.time;S.spn[i]=0;S.spt[i]=0}}\n"
    "    else SESP[i]=Math.max(0,SESP[i]-dt*2);SYL[i]=esc<.15?1:0;return esc}")
rep("const stp=Math.min(d,v*dt),ox=S.sx[i],oz=S.sz[i];",
    "let stp=Math.min(d,v*dt);const ox=S.sx[i],oz=S.sz[i];let TE=1;TUX=dx/d;TUZ=dz/d;TESP=0;SYL[i]=0;if(S.iaOn&&d>.35&&!carry&&st!==S_DRAG&&!S.sin[i]&&S.shs[i]<0){TE=trafego(i,dx/d,dz/d,stp,dt);stp*=TE}")
rep("S.sx[i]+=dx/d*stp;S.sz[i]+=dz/d*stp;S.sph[i]+=fm?Math.max(stp,sp*.94*dt*.8):stp;mv=(d>.5||fm)?1:0;",
    "S.sx[i]+=TUX*stp;S.sz[i]+=TUZ*stp;TIX[i]=TUX*stp/dt;TIZ[i]=TUZ*stp/dt;S.sph[i]+=fm&&TE>.5?Math.max(stp,sp*.94*dt*.8):stp;mv=SYL[i]?0:(d>.5||fm)?1:0;if(SYL[i])S.sf[i]+=wrap(Math.atan2(dx,dz)-S.sf[i])*Math.min(1,dt*5);")
# empacado conta só para quem não está esperando de propósito (quem espera a vez não dá o passo de lado)
rep("if(e0>.8&&e0-e1<stp*.3)S.sstk[i]+=dt;","if(e0>.8&&e0-e1<stp*.3&&!TESP)S.sstk[i]+=dt;")
rep("if(!mv&&st!==S_DRAG&&!busy&&st!==S_GUARD&&st!==S_AIM)S.sf[i]+=wrap(S.slf[i]-S.sf[i])*Math.min(1,dt*6);",
    "if(!mv&&!SYL[i]&&st!==S_DRAG&&!busy&&st!==S_GUARD&&st!==S_AIM)S.sf[i]+=wrap(S.slf[i]-S.sf[i])*Math.min(1,dt*6);")
rep("    sepSoldados();\n","    sepSoldados();trafFim(dt);\n")
# para os testes: o mapa dos gargalos sai junto no navDump
rep("return {NN:NN,N0:N0,NC:NC,nav:nav,zF:zF}}","return {NN:NN,N0:N0,NC:NC,nav:nav,zF:zF,est:nEst}}")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s)
print('p98_sim: ok')
