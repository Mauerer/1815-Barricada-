# v99: roda o p98_sim.py e aplica por cima O DESFILE. Na v98 os soldados faziam fila no portão: ninguém mais se atropelava, mas
# a companhia demorava mais para passar e parava aos solavancos (e a coluna comprida empacava no portão). Agora, como se fazia na
# época para passar um desfiladeiro: com um portão, uma porta ou um beco (os gargalos da grade) mais estreito que a formação no
# caminho da âncora, a menos de 12 m, a companhia (ou o pelotão com ordem própria) entra em coluna de 1 a 8 filas (quantas cabem
# no vão: três num portão de 1,8 m, seis no de 3,7 m de Hougoumont) pelo rastro da âncora e passa o vão andando no passo de coluna, sem esperar a coluna se formar
# (os das pontas se encaixam andando). A ordem: numa linha, primeiro as pontas (que do outro lado têm mais chão a andar), cada um
# na fila do seu lado; numa coluna, a ordem da própria coluna, com o mesmo comprimento (cada um só dá um passo de lado). Do outro
# lado, quem passou volta à sua vaga (a linha se refaz enquanto a coluna sai). Com a âncora parada depois do vão, a coluna segue
# sozinha até passarem todos os que têm a vaga do lado de lá; quem tem a vaga no vão ou antes dele vai direto para ela. Dois
# desfiles em sentidos opostos no mesmo vão: cada um usa a metade dele, pela sua direita. Com outro vão perto (dois portões), quem
# está mais perto do outro vai por ele. Uma ordem nova ou o quadrado desfazem a coluna; parar para atirar, não.
# E também: as vagas que caem dentro de um muro (empurradas para a beira, uma em cima da outra) vão para o lugar livre mais perto;
# a reta que raspa a ponta de um muro pede caminho; quem bate num muro sem caminho pede o caminho em vez de um desvio de 7 s
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p98_sim.py'): sys.exit('p99_sim: o p98_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p99_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# os gargalos do desfile vão até 6 m de vão (o portão norte de Hougoumont tem 3,7 m; uma rua de vila, uns 5): mais estreitos que
# qualquer linha, que tem dezenas de metros de frente. O trânsito (o peso da fila no caminho de cada um) continua só nos de até
# 3 m: numa rua comprida, contar a fila em cada célula dela pesaria demais. nEst: bit 1, gargalo de até 3 m; bit 2, de até 6 m
rep("const GDX=[1,0,1,1],GDZ=[0,1,1,-1],GDL=[1,1,1.4142,1.4142],GPP=[1,0,3,2],nGA=new Uint8Array(NQ),nGF=new Uint8Array(NQ),",
    "const GDX=[1,0,1,1],GDZ=[0,1,1,-1],GDL=[1,1,1.4142,1.4142],GPP=[1,0,3,2],nGA=new Uint8Array(NQ),nGF=new Uint8Array(NQ),nGF3=new Uint8Array(NQ),")
rep("function navLargura(){nEJ=0;nEZ=0;nGF.fill(0);","function navLargura(){nEJ=0;nEZ=0;nGF.fill(0);nGF3.fill(0);")
rep("if(a<255&&b<255&&(a+b-1)*L<=3.01)nGF[q]|=bn;","if(a<255&&b<255){const w=(a+b-1)*L;if(w<=6.01)nGF[q]|=bn;if(w<=3.01)nGF3[q]|=bn}")
rep("let g=0;for(let d=0;d<4&&!g;d++)if((f&(1<<d))&&(f&(16<<GPP[d])))g=1;nEst[q]=g}",
    "let g=0;const f3=nGF3[q];for(let d=0;d<4;d++)if(f&(16<<GPP[d])){if(f&(1<<d))g|=2;if(f3&(1<<d))g|=1}nEst[q]=g}")
rep("const q=navQ(S.sx[i],S.sz[i]);if(q<0||!nEst[q])continue;","const q=navQ(S.sx[i],S.sz[i]);if(q<0||!(nEst[q]&1))continue;")
rep("if(q<0||!nEst[q]||nResS[q]===nResK)continue;","if(q<0||!(nEst[q]&1)||nResS[q]===nResK)continue;")
rep("if(q>=0&&nEst[q])s+=nTr[q]+nRes[q]}","if(q>=0&&(nEst[q]&1))s+=nTr[q]+nRes[q]}")
rep("const q=PT[k];if(!nEst[q])continue;","const q=PT[k];if(!(nEst[q]&1))continue;")
rep("(navTrf&&nEst[pp]?(nTr[pp]+nRes[pp])*TRW:0)","(navTrf&&(nEst[pp]&1)?(nTr[pp]+nRes[pp])*TRW:0)")
# os rastros 17 a 33 são os dos desfiles (da âncora de cada pelotão, 0 a 15, e da companhia, 16)
rep("const TN=256,TRX=S.trx=F32(17*TN),TRZ=S.trz=F32(17*TN),TRH=new Int32Array(17),TRL=new Int32Array(17),",
    "const TN=256,TRX=S.trx=F32(34*TN),TRZ=S.trz=F32(34*TN),TRH=new Int32Array(34),TRL=new Int32Array(34),")
J=r'''
  // v99: O DESFILE (veja o rel/p99_sim.py). DFon: o desfile da âncora a (0 a 15, o pelotão; 16, a companhia) está ligado; DFk:
  // quantas filas; DFc: quanto o meio do vão fica para o lado do caminho da âncora; DFsd: o desvio para a direita (dois sentidos no
  // mesmo vão); DFex, DFez: um metro depois do vão; DFdx, DFdz: o sentido da passagem; DFmx, DFmz: o meio do vão; DFsh: quanto a
  // coluna já andou sozinha (âncora parada depois do vão); DFr: o espaço entre as fileiras; DFxx, DFxz: a saída do vão; DFgx,
  // DFgz: o destino quando ligou (outra ordem desliga); SDA: o desfile de que o soldado faz parte (a+1; 0, nenhum); SDR, SDF: a
  // fileira e a fila dele na coluna
  const DFT=17,DFon=new Uint8Array(17),DFk=new Uint8Array(17),DFc=new Float32Array(17),DFsd=new Float32Array(17),DFex=new Float32Array(17),DFez=new Float32Array(17),DFdx=new Float32Array(17),DFdz=new Float32Array(17),
    DFmx=new Float32Array(17),DFmz=new Float32Array(17),DFxx=new Float32Array(17),DFxz=new Float32Array(17),DFsh=new Float32Array(17),DFr=new Float32Array(17).fill(.64),DFt=new Float32Array(17),DFgx=new Float32Array(17),DFgz=new Float32Array(17),DFlx=new Float32Array(17),DFlz=new Float32Array(17),
    SDA=new Uint8Array(MAXS),SDR=new Uint16Array(MAXS),SDF=new Uint8Array(MAXS),DFQ=new Float32Array(10),DFA=new Float32Array(6),DFL=[],DFE=.55,DFRW=.64;let dfT=0;S.dfon=DFon;S.sda=SDA;S.dfk=DFk;
  // a âncora a: [x, z, destino x, destino z, rumo, anda para longe (1/0)]
  function dfAnc(a){if(a===16){DFA[0]=S.ax;DFA[1]=S.az;DFA[2]=S.gx;DFA[3]=S.gz;DFA[4]=isFinite(S.ahd)?S.ahd:S.gf;DFA[5]=S.amv&&S.atr?1:0}
    else{DFA[0]=S.sax[a];DFA[1]=S.saz[a];DFA[2]=S.secx[a];DFA[3]=S.secz[a];DFA[4]=isFinite(S.shd[a])?S.shd[a]:S.secf[a];DFA[5]=S.secOwn[a]===1&&S.samv[a]&&S.str[a]?1:0}return DFA}
  // o soldado i anda com a âncora a e pode entrar na coluna (de pé, sem ordem própria, fora de casas e carroças, sem tratar,
  // arrastar, construir ou abrir porta)
  function dfPode(i,a){if(!up(i)||S.sown[i]||S.shs[i]>=0||S.sdrv[i]||S.sbrd[i]||S.sin[i])return false;const st=S.ss[i];if(st===S_DRAG||st===S_HEAL||st===S_BUILD||st===S_OPEN)return false;const k=S.sec[i];
    return a===16?(k>=0?!S.secOwn[k]:!S.eon[i]):(k===a&&S.secOwn[a]===1)}
  // O GARGALO EM QUALQUER ÂNGULO. As corridas de célula em célula (leste-oeste, norte-sul e as diagonais) não acham o portão num
  // muro fino torto (o de Hougoumont está a 28 graus): a reta escapa pelo lado. Aqui, na hora, para a célula de (x, z): em 8 sentidos
  // (de 22,5 em 22,5 graus), a soma das distâncias até a parede para um lado e para o outro; algum sentido com até 6 m e, de
  // través, chão livre dos dois lados (1,5 m) é gargalo. A resposta fica guardada por célula até o mapa mudar
  const GMm=new Uint8Array(NQ);let GMv=-1;
  function raio(x,z,dx,dz,mx){for(let t=.25;t<=mx;t+=.25){const q=navQ(x+dx*t,z+dz*t);if(q<0||nav[q]!==0)return t-.25}return mx}
  function garg(q){if(q<0||nav[q]!==0)return false;if(GMv!==S.navV){GMm.fill(0);GMv=S.navV}if(GMm[q])return GMm[q]===2;const x=N0+(q%NN+.5)*NC,z=N0+(((q/NN)|0)+.5)*NC;let g=false;
    for(let d=0;d<8&&!g;d++){const a=d*PI/8,cx=Math.sin(a),cz=Math.cos(a);if(raio(x,z,cx,cz,6.5)+raio(x,z,-cx,-cz,6.5)>6)continue;if(raio(x,z,cz,-cx,1.5)>=1.5&&raio(x,z,-cz,cx,1.5)>=1.5)g=true}
    GMm[q]=g?2:1;return g}
  // o primeiro gargalo no caminho da âncora a (de x, z até gx, gz, pelos pontos do caminho dela, se houver) a menos de 12 m: em DFQ
  // [distância, x, z da entrada, x, z de um metro depois da saída, sentido x, z na entrada, -, x, z da saída]
  function dfBusca(a,ax,az,gx,gz){let px=ax,pz=az,L=0,ini=-1,ix=0,iz=0,dx=0,dz=0;const P=AP[a],n=APn[a]||0;
    for(let k=n?APi[a]:0;k<=n;k++){const qx=k<n?P[k*2]:gx,qz=k<n?P[k*2+1]:gz,d=Math.hypot(qx-px,qz-pz);if(d<1e-3)continue;const ux=(qx-px)/d,uz=(qz-pz)/d,m=Math.ceil(d/.25);
      for(let j=1;j<=m;j++){const t=Math.min(d,j*.25),x=px+ux*t,z=pz+uz*t,g=garg(navQ(x,z));
        if(ini<0){if(g){ini=L+t;ix=x;iz=z;dx=ux;dz=uz}else if(L+t>12)return false}
        else if(!g){DFQ[0]=ini;DFQ[1]=ix;DFQ[2]=iz;DFQ[3]=x+ux;DFQ[4]=z+uz;DFQ[5]=dx;DFQ[6]=dz;DFQ[8]=x;DFQ[9]=z;return true}}
      L+=d;px=qx;pz=qz}
    if(ini<0)return false;DFQ[0]=ini;DFQ[1]=ix;DFQ[2]=iz;DFQ[3]=px;DFQ[4]=pz;DFQ[5]=dx;DFQ[6]=dz;DFQ[8]=px;DFQ[9]=pz;return true}
  // a largura útil do vão em (x, z) de través ao sentido (dx, dz): onde cabe o centro de um corpo (a 0,3 m das paredes); em DFQ[7],
  // quanto o meio dele fica para a direita do ponto. Mais de 6 m de través ao caminho: não é passagem (o canto de dois muros)
  function dfLarg(x,z,dx,dz){const px=dz,pz=-dx;let l=0,r=0;while(l<3.5&&hitAt(x-px*(l+.05),z-pz*(l+.05),.3,-2)<0)l+=.05;while(r<3.5&&hitAt(x+px*(r+.05),z+pz*(r+.05),.3,-2)<0)r+=.05;DFQ[7]=(r-l)/2;return l+r}
  // a ordem na coluna: primeiro os que vão mais longe para o lado quando a linha se refizer do outro lado (as pontas, em faixas de
  // 1,5 m) e, na mesma faixa, os da frente; de K em K, uma fileira, e na fileira cada um na fila do seu lado (os da esquerda à
  // esquerda). Assim os que saem primeiro têm mais chão a andar e os últimos a passar ficam perto da vaga; numa coluna, que é toda
  // uma faixa só, a ordem é a da própria coluna. de=1: só muda o número de filas (na ordem que tinham)
  function dfArruma(a,ax,az,hd,de){const F=fwd(hd),Rx=F[1],Rz=-F[0],K=DFk[a];DFL.length=0;
    for(let i=0;i<S.nS;i++){const era=SDA[i]===a+1;if(!de&&era)SDA[i]=0;if(de?!era:!dfPode(i,a))continue;if(!de&&dfG2&&Math.hypot(S.sx[i]-dfG2x,S.sz[i]-dfG2z)+2<Math.hypot(S.sx[i]-dfG1x,S.sz[i]-dfG1z))continue;
      if(de)DFL.push([i,0,-(SDR[i]*8+SDF[i])]);else{const ex=S.slx[i]-ax,ez=S.slz[i]-az;DFL.push([i,ex*Rx+ez*Rz,ex*F[0]+ez*F[1]])}}
    const n=DFL.length;if(n<2)return 0;
    // o espaço entre as fileiras: a coluna do desfile tem o comprimento da formação (uma coluna que estreita fica onde estava, cada
    // um só dá um passo de lado); a linha, que é rasa, vira uma coluna cerrada (0,64 m)
    // (numa formação mais funda que larga, uma coluna, as faixas de lado não contam: a ordem é só a da frente para trás)
    let fx=1.5;if(!de){let v0=1e9,v1=-1e9,u0=1e9,u1=-1e9;for(let k=0;k<n;k++){const u=DFL[k][1],v=DFL[k][2];if(v<v0)v0=v;if(v>v1)v1=v;if(u<u0)u0=u;if(u>u1)u1=u}DFr[a]=Math.max(DFRW,Math.min(1.2,(v1-v0)/Math.ceil(n/K)));if(v1-v0>u1-u0)fx=1e9}
    DFL.sort(function(p,q){return (Math.floor(Math.abs(q[1])/fx)-Math.floor(Math.abs(p[1])/fx))||(q[2]-p[2])});
    for(let r=0;r*K<n;r++){const G=DFL.slice(r*K,Math.min(n,(r+1)*K));G.sort(function(p,q){return p[1]-q[1]});const o=(K-G.length)>>1;
      for(let f=0;f<G.length;f++){const i=G[f][0];SDA[i]=a+1;SDR[i]=r;SDF[i]=f+(de?0:o)}}
    return n}
  function dfDesliga(a){DFon[a]=0;for(let i=0;i<S.nS;i++)if(SDA[i]===a+1)SDA[i]=0}
  // OUTRO VÃO PERTO: com as células do primeiro gargalo fechadas por um instante, a âncora acharia caminho até o destino por outro,
  // não mais de 15 m mais longo? Então quem está mais perto da entrada do outro (2 m ou mais) não entra na coluna: vai pelo outro
  // vão, pelo seu caminho (com dois portões, cada ponta da linha passa pelo seu)
  const DFP=new Float32Array(40),DFB=[];let dfG2=0,dfG2x=0,dfG2z=0,dfG1x=0,dfG1z=0;
  function dfOutro(ax,az,gx,gz,mx,mz,ix,iz){dfG2=0;let q0=navQ(mx,mz);if(!garg(q0))q0=navQ(ix,iz);if(!garg(q0))return;
    if(!navPath(ax,az,gx,gz,DFP,20))return;const L1=navCusto;DFB.length=0;DFB.push(q0);const vis=new Set([q0]);
    for(let k=0;k<DFB.length&&DFB.length<900;k++){const q=DFB[k],qx=q%NN,qz=(q/NN)|0;for(let d=0;d<8;d++){const x=qx+NVX[d],z=qz+NVZ[d];if(x<0||z<0||x>=NN||z>=NN)continue;const pp=z*NN+x;if(!vis.has(pp)&&garg(pp)){vis.add(pp);DFB.push(pp)}}}
    for(let k=0;k<DFB.length;k++)nav[DFB[k]]=2;const n=navPath(ax,az,gx,gz,DFP,20),L2=navCusto;for(let k=0;k<DFB.length;k++)nav[DFB[k]]=0;if(!n||L2>L1+15)return;
    let px=ax,pz=az;for(let k=0;k<n;k++){const qx=DFP[k*2],qz=DFP[k*2+1],d=Math.hypot(qx-px,qz-pz),m=Math.max(1,Math.ceil(d/.25));
      for(let j=1;j<=m;j++){const x=px+(qx-px)*j/m,z=pz+(qz-pz)*j/m;if(garg(navQ(x,z))){dfG2=1;dfG2x=x;dfG2z=z;dfG1x=ix;dfG1z=iz;return}}px=qx;pz=qz}}
  // liga o desfile da âncora a, se houver gargalo à frente e a formação não couber nele
  function dfLiga(a,ax,az,gx,gz,hd){if(!dfBusca(a,ax,az,gx,gz))return;const ex=DFQ[3],ez=DFQ[4];let dx=ex-DFQ[1],dz=ez-DFQ[2];const L=Math.hypot(dx,dz);if(L<.5){dx=DFQ[5];dz=DFQ[6]}else{dx/=L;dz/=L}
    const mx=(DFQ[1]+DFQ[8])/2,mz=(DFQ[2]+DFQ[9])/2,w=dfLarg(mx,mz,dx,dz),cen=DFQ[7];if(w>6)return;let K=Math.max(1,Math.min(8,Math.floor((w+.06)/DFE)+1)),sd=0;
    {const px=dz,pz=-dx;let u0=1e9,u1=-1e9,n=0;for(let i=0;i<S.nS;i++){if(!dfPode(i,a))continue;const u=(S.slx[i]-mx)*px+(S.slz[i]-mz)*pz;if(u<u0)u0=u;if(u>u1)u1=u;n++}if(n<2||u1-u0<=(K-1)*DFE+.25)return}
    // outro desfile no mesmo vão, no sentido contrário: cada um com a metade, pela sua direita
    for(let b=0;b<17;b++){if(b===a||!DFon[b]||Math.hypot(DFmx[b]-mx,DFmz[b]-mz)>4||DFdx[b]*dx+DFdz[b]*dz>-.5)continue;const kh=Math.max(1,Math.floor(K/2)),off=Math.min(w/4,DFE);K=kh;sd=off;
      if(DFk[b]!==kh||Math.abs(DFsd[b]-off)>.01){DFk[b]=kh;DFsd[b]=off;const B=dfAnc(b);dfArruma(b,B[0],B[1],B[4],1)}}
    DFon[a]=1;DFk[a]=K;DFc[a]=cen;DFsd[a]=sd;DFex[a]=ex;DFez[a]=ez;DFxx[a]=DFQ[8];DFxz[a]=DFQ[9];DFdx[a]=dx;DFdz[a]=dz;DFmx[a]=mx;DFmz[a]=mz;DFsh[a]=0;DFt[a]=0;DFgx[a]=gx;DFgz[a]=gz;DFlx[a]=ax;DFlz[a]=az;
    trReset(DFT+a,ax,az,hd);dfOutro(ax,az,gx,gz,mx,mz,DFQ[1],DFQ[2]);if(!dfArruma(a,ax,az,hd))DFon[a]=0;dfG2=0}
  // a cada passo, depois das vagas de sempre: liga, acompanha e desliga os desfiles e põe cada um da coluna na sua vaga nela
  function desfile(dt){dfT-=dt;const busca=dfT<=0;if(busca)dfT=.3;
    for(let a=0;a<17;a++){const A=dfAnc(a),ax=A[0],az=A[1],gx=A[2],gz=A[3],hd=A[4],vai=A[5];
      if(!DFon[a]){if(busca&&vai&&!(a===16&&S.form==='quadrado')&&!(a<16&&S.sform[a]===3))dfLiga(a,ax,az,gx,gz,hd);continue}
      // outra ordem desfaz a coluna (e procura de novo); parar onde está (o tiroteio) não: a coluna termina de passar
      DFt[a]+=dt;const g2=Math.hypot(gx-DFgx[a],gz-DFgz[a]),alto=g2>2&&Math.hypot(gx-ax,gz-az)<.6,nova=g2>2&&!alto;if(alto){DFgx[a]=gx;DFgz[a]=gz}
      if(nova||(DFt[a]>150&&vai)||(a===16&&S.form==='quadrado')||(a<16&&(S.secOwn[a]!==1||S.sform[a]===3))){dfDesliga(a);if(nova&&vai)dfLiga(a,ax,az,gx,gz,hd);continue}
      trAnda(DFT+a,ax,az,hd);
      // a âncora já passou do vão e quase não anda (chegou): a coluna segue sozinha, um passo de homem por segundo
      const mv=Math.hypot(ax-DFlx[a],az-DFlz[a]);DFlx[a]=ax;DFlz[a]=az;if(mv<.6*dt&&(ax-DFex[a])*DFdx[a]+(az-DFez[a])*DFdz[a]>0)DFsh[a]+=1.2*dt;
      // quem passou do vão, se a vaga de sempre dele também já está do outro lado, volta a ela (quem não pode mais andar com a coluna
      // também); com a âncora parada, também quem tem a vaga de sempre no vão ou antes dele (o fim de uma coluna comprida): vai direto
      // para ela, sem atravessar e voltar; os outros, a vaga na coluna
      const K=DFk[a],u0=(K-1)/2;let n=0;
      for(let i=0;i<S.nS;i++){if(SDA[i]!==a+1)continue;if(!dfPode(i,a)){SDA[i]=0;continue}const alem=(S.slx[i]-DFxx[a])*DFdx[a]+(S.slz[i]-DFxz[a])*DFdz[a]>.35;
        if((alem&&(S.sx[i]-DFex[a])*DFdx[a]+(S.sz[i]-DFez[a])*DFdz[a]>0)||(!vai&&!alem)){SDA[i]=0;continue}n++;SPU[i]=0;
        trAt(DFT+a,ax,az,Math.max(.35,(SDR[i]+1)*DFr[a]-DFsh[a]),TQ);const u=(SDF[i]-u0)*DFE+DFc[a]+DFsd[a];S.slx[i]=TQ[0]+TQ[3]*u;S.slz[i]=TQ[1]-TQ[2]*u;S.slf[i]=Math.atan2(TQ[2],TQ[3])}
      if(!n)DFon[a]=0}
    vagasLivres(dt)}
  // v99: AS VAGAS QUE CAEM NO MURO. A vaga que fica dentro de um muro, de uma casa ou de uma cerca é empurrada para a beira, muitas
  // vezes por cima da de outro (o fim de uma coluna parada num portão, a linha encostada num muro): os dois nunca chegavam e ficavam
  // esperando. Com a âncora dele parada, quem tem a vaga empurrada e encavalada com outra vai para o lugar livre mais perto que não é
  // a vaga de ninguém (procura em anéis de 0,55 m, começando do lado da formação); a conta é refeita a cada meio segundo
  const SPU=new Uint8Array(MAXS),SRX=new Float32Array(MAXS),SRZ=new Float32Array(MAXS),SVP=new Float32Array(MAXS*2),SRK=new Uint8Array(MAXS),VLI=new Int16Array(MAXS);let vlT=0;
  function vlParado(i){const k=S.sec[i];return k>=0&&S.secOwn[k]?!S.samv[k]:!S.amv}
  function vlLivre(x,z,i,n){if(hitAt(x,z,.26,-2)>=0)return false;const q=navQ(x,z);if(q<0||nav[q]!==0)return false;for(let k=0;k<n;k++){const j=VLI[k];if(j===i)continue;const dx=S.slx[j]-x;if(dx>.5||dx<-.5)continue;const dz=S.slz[j]-z;if(dx*dx+dz*dz<.25)return false}return true}
  function vagasLivres(dt){vlT-=dt;const refaz=vlT<=0;if(refaz)vlT=.5;let n=0;
    for(let i=0;i<S.nS;i++){if(!up(i)||S.sown[i]||S.shs[i]>=0||S.sdrv[i]||S.sbrd[i]){SRK[i]=0;continue}VLI[n++]=i}
    for(let k=0;k<n;k++){const i=VLI[k];if(!SPU[i]||!vlParado(i)){SRK[i]=0;continue}
      // a vaga de sempre (empurrada) mudou desde a conta: refaz na próxima
      if(SRK[i]&&(Math.abs(SVP[i*2]-S.slx[i])>.05||Math.abs(SVP[i*2+1]-S.slz[i])>.05))SRK[i]=0;
      if(!refaz){if(SRK[i]===2){S.slx[i]=SRX[i];S.slz[i]=SRZ[i]}continue}
      SVP[i*2]=S.slx[i];SVP[i*2+1]=S.slz[i];SRK[i]=1;if(vlLivre(S.slx[i],S.slz[i],i,n))continue;
      const cx=S.sec[i]>=0&&S.secOwn[S.sec[i]]?S.sax[S.sec[i]]:S.ax,cz=S.sec[i]>=0&&S.secOwn[S.sec[i]]?S.saz[S.sec[i]]:S.az,a0=Math.atan2(cx-S.slx[i],cz-S.slz[i]);let ok=false;
      for(let r=1;r<=6&&!ok;r++){const m=6+r*4;for(let q=0;q<m&&!ok;q++){const da=(q+1>>1)*(q&1?1:-1)*TAU/m,x=S.slx[i]+Math.sin(a0+da)*r*.55,z=S.slz[i]+Math.cos(a0+da)*r*.55;
        if(vlLivre(x,z,i,n)){SRX[i]=x;SRZ[i]=z;SRK[i]=2;S.slx[i]=x;S.slz[i]=z;ok=true}}}}}
'''
rep("  function anchors(dt){let n=0,ok=0;",J+"  function anchors(dt){let n=0,ok=0;")
# quem está na coluna conta como no lugar (a âncora segue no passo de coluna enquanto os das pontas se encaixam no fim dela)
rep("const ex=S.slx[i]-S.sx[i],ez=S.slz[i]-S.sz[i];n++;if(ex*ex+ez*ez<2.6)ok++}\n    const k=n?Math.max(.2,Math.min(1,(ok/n-.3)/.42)):1,stp=(S.run?2.7:S.form==='coluna'?1.55:1.25)",
    "const ex=S.slx[i]-S.sx[i],ez=S.slz[i]-S.sz[i];n++;if(SDA[i]||ex*ex+ez*ez<2.6)ok++}\n    const k=n?Math.max(.2,Math.min(1,(ok/n-.3)/.42)):1,stp=(S.run?2.7:(S.form==='coluna'||DFon[16])?1.55:1.25)")
rep("    place()}\n  // v89d: a frente de uma formação","    place();desfile(dt)}\n  // v89d: a frente de uma formação")
rep("      if(S.shs[i]<0)pushOut(S.slx,S.slz,i,.3,-2)}}","      SPU[i]=S.shs[i]<0&&pushOut(S.slx,S.slz,i,.3,-2)>=0?1:0}}")
# A QUINA DO MURO: a grade de 0,5 m via o caminho livre quando a reta raspava a ponta de um muro (o soldado escorregava na quina e
# ficava ali); agora, nos primeiros 3 m, a reta tem de deixar um corpo passar longe das paredes altas, senão ele pede o caminho
rep("        if(S.spt[i]<=0){S.spt[i]=.55+rnd()*.3;const los=e2<1.2||navLos(sx,sz,tx,tz,2);",
    "        if(S.spt[i]<=0){S.spt[i]=.55+rnd()*.3;const los=e2<1.2||(navLos(sx,sz,tx,tz,2)&&!quina(sx,sz,tx,tz));")
rep("  function vlParado(i){",
    "  // a reta de (x0, z0) para (x1, z1), nos primeiros 3 m, passa a menos de um corpo de um muro alto ou de uma casa?\n"
    "  function quina(x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,d=Math.sqrt(dx*dx+dz*dz);if(d<.3)return false;const L=Math.min(d,3),m=Math.ceil(L/.25);for(let k=1;k<=m;k++){const t=k*L/m/d,b=hitAt(x0+dx*t,z0+dz*t,.27,-2);if(b>=0&&(obst[b].h||1.6)>2.45)return true}return false}\n"
    "  function vlParado(i){")
# quem bate num muro sem caminho na mão não sai mais num desvio de 7 s em volta do muro (num muro comprido, para o lado errado do
# portão): com a grade ligada, pede o caminho já e desvia só um instante
rep("detour(hb,S.sx[i],S.sz[i],fx,fz,.3,DT);S.sdx[i]=DT[0];S.sdz[i]=DT[1];S.sdt[i]=S.spn[i]?1.1:7}",
    "detour(hb,S.sx[i],S.sz[i],fx,fz,.3,DT);S.sdx[i]=DT[0];S.sdz[i]=DT[1];S.sdt[i]=S.spn[i]||S.navOn?1.1:7;if(S.navOn&&!S.spn[i])S.spt[i]=0}")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s)
print('p99_sim: ok')
