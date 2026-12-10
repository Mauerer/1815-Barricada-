# v100: roda o p99_sim.py e aplica por cima O ANDAR NATURAL EM FORMAÇÃO (cada um decide o seu passo, de acordo com a formação).
# 1) NINGUÉM ANDA PARA TRÁS. Na v99, para formar a coluna do desfile, quem estava na linha voltava de costas (ou dava meia-volta)
#    até a vaga dele na coluna, que ficava atrás. Agora, com a formação andando, quem tem a vaga atrás de si (ela vem vindo) não
#    volta: espera no lugar, virado para a frente, e só sai quando a vaga está para chegar (o tempo que ele leva até o lado dela é o
#    tempo que ela leva até ele): entra de lado, na sua vez, logo atrás dos que já passaram. Fora do desfile vale o mesmo (quem ficou
#    à frente da vaga não dá meia-volta: acerta o lado e deixa a vaga chegar). Só não espera quem está em perigo (infectado perto,
#    fugindo): esse corre para os colegas, como antes. Quem espera conta como formado (a marcha não para por ele).
# 2) A COLUNA SE FORMA PELO MEIO: primeiro entram os do meio da linha, que já estão no caminho do vão; depois os de cada lado, até
#    as pontas; o estado-maior e os sargentos (atrás da linha) por último. Do outro lado, quem sai primeiro vai mais longe: as vagas
#    da linha vão na ordem da coluna, fileira por fileira (a da frente primeiro) e, na fileira, de fora para dentro; ninguém
#    atravessa quem já está no lugar e o último a passar tem o caminho mais curto.
# 3) O CAMINHO MAIS LARGO. Antes de passar por um vão mais estreito que a formação, a âncora olha o outro caminho (com esse vão
#    fechado), afastado das quinas meia frente e passando pelo meio do vão que tiver: se a formação chega mais cedo por ele, ou quase
#    tão cedo e por um vão mais largo, vai por ele. A conta do tempo: cabendo a formação, o caminho na marcha dela; senão, em
#    coluna pelo vão, na marcha da coluna, mais o que a coluna tiver de mais comprida que a formação e o tempo de as pontas virem
#    para o meio. Uma ordem nova faz a conta de novo.
# 4) DOIS PORTÕES: quem fica de fora da coluna por estar mais perto do outro vão vai POR ELE (antes seguia a vaga, que andava com a
#    âncora para o primeiro portão, e ia esperar a coluna lá para depois voltar ao outro).
# 5) A coluna funda cabe no vão se a frente dela couber (pelo desenho, não pelas curvas do rastro); com o vão repartido entre dois
#    sentidos, a coluna mais fina não estica à toa; e quem ficou a mais de 6 m da vaga com a formação parada vem em trote curto.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p99_sim.py'): sys.exit('p100_sim: o p99_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p100_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# 2) a coluna se forma pelo meio
rep("  // a ordem na coluna: primeiro os que vão mais longe para o lado quando a linha se refizer do outro lado (as pontas, em faixas de\n"
    "  // 1,5 m) e, na mesma faixa, os da frente; de K em K, uma fileira, e na fileira cada um na fila do seu lado (os da esquerda à\n"
    "  // esquerda). Assim os que saem primeiro têm mais chão a andar e os últimos a passar ficam perto da vaga; numa coluna, que é toda\n"
    "  // uma faixa só, a ordem é a da própria coluna. de=1: só muda o número de filas (na ordem que tinham)",
    "  // a ordem na coluna (v100): primeiro os do meio (em faixas de 1,5 m para cada lado) e, na mesma faixa, os da frente (o estado-maior\n"
    "  // e os sargentos, que ficam atrás da linha, por último: esperam e vão no fim da coluna); de K em K,\n"
    "  // uma fileira, e na fileira cada um na fila do seu lado (os da esquerda à esquerda). Os do meio já estão no caminho do vão e entram\n"
    "  // logo; os dos lados esperam e vão caindo atrás, até as pontas; numa coluna, que é toda uma faixa só, a ordem é a da própria\n"
    "  // coluna. de=1: só muda o número de filas (na ordem que tinham)")
rep("DFL.sort(function(p,q){return (Math.floor(Math.abs(q[1])/fx)-Math.floor(Math.abs(p[1])/fx))||(q[2]-p[2])});",
    "DFL.sort(function(p,q){return (fx<1e9?p[3]-q[3]:0)||(Math.floor(Math.abs(p[1])/fx)-Math.floor(Math.abs(q[1])/fx))||(q[2]-p[2])});")
# o estado-maior e os sargentos (que ficam atrás da linha) entram por último: esperam a coluna passar e vão no fim dela; do outro
# lado, são os últimos a sair e vão para trás da linha, sem atravessar o caminho de ninguém
rep("else{const ex=S.slx[i]-ax,ez=S.slz[i]-az;DFL.push([i,ex*Rx+ez*Rz,ex*F[0]+ez*F[1]])}}",
    "else{const ex=S.slx[i]-ax,ez=S.slz[i]-az;DFL.push([i,ex*Rx+ez*Rz,ex*F[0]+ez*F[1],S.sec[i]<0||S.kind[i]===K_SGT?1:0])}}")

# do outro lado, quem sai primeiro vai mais longe (as vagas da linha, de fora para dentro, na ordem da coluna)
rep("      for(let f=0;f<G.length;f++){const i=G[f][0];SDA[i]=a+1;SDR[i]=r;SDF[i]=f+(de?0:o)}}\n    return n}",
    "      for(let f=0;f<G.length;f++){const i=G[f][0];SDA[i]=a+1;SDR[i]=r;SDF[i]=f+(de?0:o)}}\n    if(!de&&fx<1e9)dfTroca(a);\n    return n}")

# com menos filas (o vão repartido com quem vem no sentido contrário), a mesma coluna fica mais comprida: o espaço entre as fileiras
# encolhe na mesma conta (até 0,64 m), para a coluna não esticar à toa (e os do fim não esperarem a vaga mais do que precisam)
rep("function dfArruma(a,ax,az,hd,de){const F=fwd(hd),Rx=F[1],Rz=-F[0],K=DFk[a];DFL.length=0;","function dfArruma(a,ax,az,hd,de){const F=fwd(hd),Rx=F[1],Rz=-F[0],K=DFk[a];DFL.length=0;let r0=0;")
rep("if(de)DFL.push([i,0,-(SDR[i]*8+SDF[i])]);","if(de){DFL.push([i,0,-(SDR[i]*8+SDF[i])]);if(SDR[i]+1>r0)r0=SDR[i]+1}")
rep("const n=DFL.length;if(n<2)return 0;","const n=DFL.length;if(n<2)return 0;if(de&&r0)DFr[a]=Math.max(DFRW,Math.min(1.2,DFr[a]*r0/Math.ceil(n/K)));")

# OS DOIS PORTÕES: quem fica de fora da coluna por estar mais perto do outro vão vai POR ELE (o alvo é logo depois da saída dele),
# em vez de seguir a vaga de sempre, que anda com a âncora para o primeiro (e o levava para lá, para esperar a coluna e voltar)
rep("if(garg(navQ(x,z))){dfG2=1;dfG2x=x;dfG2z=z;dfG1x=ix;dfG1z=iz;return}","if(garg(navQ(x,z))){dfG2=1;dfG2x=x;dfG2z=z;dfG1x=ix;dfG1z=iz;dfG2fim(ax,az,gx,gz,n);return}")
rep("if(!de&&dfG2&&Math.hypot(S.sx[i]-dfG2x,S.sz[i]-dfG2z)+2<Math.hypot(S.sx[i]-dfG1x,S.sz[i]-dfG1z))continue;",
    "if(!de&&dfG2&&Math.hypot(S.sx[i]-dfG2x,S.sz[i]-dfG2z)+2<Math.hypot(S.sx[i]-dfG1x,S.sz[i]-dfG1z)){SG2[i]=a+1;continue}")
rep("const era=SDA[i]===a+1;if(!de&&era)SDA[i]=0;","const era=SDA[i]===a+1;if(!de&&era)SDA[i]=0;if(!de&&SG2[i]===a+1)SG2[i]=0;")
rep("function dfDesliga(a){DFon[a]=0;for(let i=0;i<S.nS;i++)if(SDA[i]===a+1)SDA[i]=0}","function dfDesliga(a){DFon[a]=0;for(let i=0;i<S.nS;i++){if(SDA[i]===a+1)SDA[i]=0;if(SG2[i]===a+1)SG2[i]=0}}")
rep("trReset(DFT+a,ax,az,hd);dfOutro(ax,az,gx,gz,mx,mz,DFQ[1],DFQ[2]);if(!dfArruma(a,ax,az,hd))DFon[a]=0;dfG2=0}",
    "trReset(DFT+a,ax,az,hd);dfOutro(ax,az,gx,gz,mx,mz,DFQ[1],DFQ[2]);if(dfG2){const b=a*6;DG2[b]=dfG2x;DG2[b+1]=dfG2z;DG2[b+2]=dfG2ox;DG2[b+3]=dfG2oz;DG2[b+4]=dfG2dx;DG2[b+5]=dfG2dz}if(!dfArruma(a,ax,az,hd))dfDesliga(a);dfG2=0}")
rep("      if(!n)DFon[a]=0}","      n+=dfG2Anda(a);if(!n)DFon[a]=0}")

# a formação funda (a coluna, que segue o rastro da âncora) cabe no vão se a frente dela couber (a largura das filas, pelo desenho
# dela), chegue em que ângulo chegar e por mais que o rastro faça curva (a conta pelas vagas, de través ao vão, via uma coluna de
# 30 m chegando de lado como larga, e ela virava oito filas à toa); a rasa (a linha, rígida), pelas vagas de través ao vão
rep("{const px=dz,pz=-dx;let u0=1e9,u1=-1e9,n=0;for(let i=0;i<S.nS;i++){if(!dfPode(i,a))continue;const u=(S.slx[i]-mx)*px+(S.slz[i]-mz)*pz;if(u<u0)u0=u;if(u>u1)u1=u;n++}if(n<2||u1-u0<=(K-1)*DFE+.25)return}",
    "{const px=dz,pz=-dx;let u0=1e9,u1=-1e9,n=0;for(let i=0;i<S.nS;i++){if(!dfPode(i,a))continue;const u=(S.slx[i]-mx)*px+(S.slz[i]-mz)*pz;if(u<u0)u0=u;if(u>u1)u1=u;n++}frente(a);if(n<2||(FR[1]>FR[0]?FR[0]:u1-u0)<=(K-1)*DFE+.25)return}")

# a coluna que anda sozinha (âncora parada depois do vão): a que passo, para quem espera a vaga
rep("if(mv<.6*dt&&(ax-DFex[a])*DFdx[a]+(az-DFez[a])*DFdz[a]>0)DFsh[a]+=1.2*dt;",
    "DFv[a]=mv<.6*dt&&(ax-DFex[a])*DFdx[a]+(az-DFez[a])*DFdz[a]>0?1.2:0;DFsh[a]+=DFv[a]*dt;")

J=r'''
  // v100: A VELOCIDADE DE CADA ÂNCORA (AVX, AVZ; alisada em 0,25 s), para quem espera a vaga saber se ela vem e em quanto tempo
  // chega; DFv: a coluna do desfile andando sozinha; ESP: o soldado está esperando a vaga (conta como formado, a marcha não para por ele)
  const AVX=new Float32Array(17),AVZ=new Float32Array(17),AVP=new Float32Array(34).fill(NaN),DFv=new Float32Array(17),ESP=new Uint8Array(MAXS);S.esp=ESP;
  function ancVel(dt){ESP.fill(0);if(!(dt>0))return;for(let a=0;a<17;a++){if(a<16&&a>=S.nSec)continue;const x=a===16?S.ax:S.sax[a],z=a===16?S.az:S.saz[a],px=AVP[a*2],pz=AVP[a*2+1];AVP[a*2]=x;AVP[a*2+1]=z;if(px!==px)continue;
      const vx=(x-px)/dt,vz=(z-pz)/dt,f=Math.min(1,dt/.25);if(vx*vx+vz*vz>36){AVX[a]=0;AVZ[a]=0;continue}AVX[a]+=(vx-AVX[a])*f;AVZ[a]+=(vz-AVZ[a])*f}}
  // v100: DO OUTRO LADO DO VÃO, QUEM SAI PRIMEIRO VAI MAIS LONGE. Os do meio entram primeiro na coluna (e saem primeiro); se fossem
  // para as vagas de sempre (no meio da linha), as pontas sairiam por último e ainda teriam a linha inteira para atravessar. Então,
  // entre os do mesmo pelotão e do mesmo lado, as vagas da linha (fileira por fileira, a da frente primeiro; na fileira, de fora
  // para dentro) vão na ordem da coluna: quem sai primeiro abre para a ponta da frente, os seguintes ficam cada vez mais perto do
  // meio, depois a fileira de trás se enche do mesmo jeito; ninguém atravessa quem já está no lugar e o último a passar tem o
  // caminho mais curto. Os sargentos (atrás da linha) e o estado-maior ficam com as suas. Só na formação rasa (a linha); a coluna
  // refaz a coluna na mesma ordem
  function dfTroca(a){for(let k=0;k<S.nSec;k++){if(a<16?k!==a:S.secOwn[k])continue;const off=a===16?S.spu[k]:0;
      for(let lado=-1;lado<=1;lado+=2){const M=[],V=[];for(let i=0;i<S.nS;i++){if(SDA[i]!==a+1||S.sec[i]!==k||S.kind[i]===K_SGT)continue;const u=off+SOU[i];if((u<0?-1:1)!==lado)continue;M.push(i);V.push([SOU[i],SOV[i],u])}
        if(M.length<2)continue;M.sort(function(p,q){return SDR[p]-SDR[q]||(SDF[q]-SDF[p])*lado});V.sort(function(p,q){return (q[1]-p[1])||Math.abs(q[2])-Math.abs(p[2])});
        for(let j=0;j<M.length;j++){SOU[M[j]]=V[j][0];SOV[M[j]]=V[j][1]}}}}
  // v100: OS DOIS PORTÕES. SG2: o desfile (a+1) de que o soldado ficou de fora por estar mais perto do outro vão; DG2 (6 por
  // âncora): a entrada, a saída e o sentido da passagem pelo outro vão. Enquanto não passa da saída, o alvo dele é logo depois
  // dela (o caminho dele vai pelo outro vão)
  const SG2=new Uint8Array(MAXS),DG2=new Float32Array(17*6);let dfG2ox=0,dfG2oz=0,dfG2dx=0,dfG2dz=0;S.sg2=SG2;
  function dfG2fim(ax,az,gx,gz,n){let ent=0,sai=0;dfG2ox=dfG2x;dfG2oz=dfG2z;dfG2dx=0;dfG2dz=0;
    rotaAnda(DFP,n,0,ax,az,gx,gz,200,function(x,z,dx,dz){const g=garg(navQ(x,z));if(!ent){if(g){ent=1;dfG2dx=dx;dfG2dz=dz}}else if(!g){dfG2ox=x;dfG2oz=z;dfG2dx=dx;dfG2dz=dz;sai=1;return true}return false});
    if(!sai){dfG2ox=dfG2x+dfG2dx*2;dfG2oz=dfG2z+dfG2dz*2}}
  function dfG2Anda(a){const b=a*6,ox=DG2[b+2],oz=DG2[b+3],dx=DG2[b+4],dz=DG2[b+5];let m=0;
    for(let i=0;i<S.nS;i++){if(SG2[i]!==a+1)continue;if(!up(i)||S.sown[i]||S.shs[i]>=0||S.sin[i]||(dx===0&&dz===0)){SG2[i]=0;continue}
      if((S.sx[i]-ox)*dx+(S.sz[i]-oz)*dz>.3){SG2[i]=0;continue}S.slx[i]=ox+dx*1.2;S.slz[i]=oz+dz*1.2;S.slf[i]=Math.atan2(dx,dz);SPU[i]=0;m++}
    return m}
  // v100: O CAMINHO MAIS LARGO (veja o rel/p100_sim.py). APfix: a âncora segue o caminho escolhido mesmo vendo o destino em linha reta
  // (a reta passaria pelo vão apertado); APevx, APevz: o destino da última conta (uma por ordem); APQ: [x, z do meio, x, z da
  // entrada] do vão mais estreito achado
  const APfix=new Uint8Array(17),APevx=new Float32Array(17).fill(1e9),APevz=new Float32Array(17).fill(1e9),APP=new Float32Array(48),APQ=new Float32Array(6);
  // anda pelo caminho (P, n pontos, do k0 em diante; sem pontos, a reta) de (x0, z0) até (gx, gz), até lim metros: chama f(x, z, dx,
  // dz) a cada 0,25 m (f devolve true para parar); devolve os metros andados
  function rotaAnda(P,n,k0,x0,z0,gx,gz,lim,f){let px=x0,pz=z0,L=0;for(let k=n?k0:0;k<=n;k++){const qx=k<n?P[k*2]:gx,qz=k<n?P[k*2+1]:gz,d=Math.hypot(qx-px,qz-pz);if(d<1e-3)continue;const ux=(qx-px)/d,uz=(qz-pz)/d,m=Math.ceil(d/.25);
      for(let j=1;j<=m;j++){const t=Math.min(d,j*.25);if(L+t>lim)return L+t;if(f&&f(px+ux*t,pz+uz*t,ux,uz))return L+t}L+=d;px=qx;pz=qz}return L}
  // o eixo do vão em (x, z): de 16 sentidos, o de parede a parede mais curto; em VE [meio x, z, sentido da passagem x, z (de través
  // ao eixo, para o lado de (ux, uz))]
  const VE=new Float32Array(4);
  function vaoEixo(x,z,ux,uz){let b=1e9,bx=0,bz=1,o=0;for(let d=0;d<16;d++){const an=d*PI/16,cx=Math.sin(an),cz=Math.cos(an),r1=raio(x,z,cx,cz,6.5),r2=raio(x,z,-cx,-cz,6.5);if(r1+r2<b){b=r1+r2;bx=cx;bz=cz;o=(r1-r2)/2}}
    VE[0]=x+bx*o;VE[1]=z+bz*o;let px=bz,pz=-bx;if(px*ux+pz*uz<0){px=-px;pz=-pz}VE[2]=px;VE[3]=pz}
  // a largura do vão mais estreito ao longo do caminho (nos primeiros 60 m; os de mais de 6 m de través não contam, como no desfile);
  // 99, sem vão. Em APQ [x, z do meio dele, x, z da entrada, sentido da passagem x, z]
  function rotaVao(P,n,k0,x0,z0,gx,gz){let w=99,dentro=0,ix=0,iz=0,ux=0,uz=0,lx=x0,lz=z0;const fecha=function(x,z){dentro=0;const mx=(ix+x)/2,mz=(iz+z)/2,l=dfLarg(mx,mz,ux,uz);if(l<=6&&l<w){w=l;vaoEixo(mx,mz,ux,uz);APQ[0]=VE[0];APQ[1]=VE[1];APQ[2]=ix;APQ[3]=iz;APQ[4]=VE[2];APQ[5]=VE[3]}};
    rotaAnda(P,n,k0,x0,z0,gx,gz,60,function(x,z,dx,dz){lx=x;lz=z;const g=garg(navQ(x,z));if(g&&!dentro){dentro=1;ix=x;iz=z;ux=dx;uz=dz}else if(!g&&dentro)fecha(x,z);return false});
    if(dentro)fecha(lx,lz);return w}
  // afasta das quinas os pontos do caminho P (n pontos): cada um vai para longe dos muros que tem a menos de c metros, até ficar a c
  // deles, enquanto ainda se vê dele o ponto de antes e o de depois (o último, se é o destino, fica). Devolve a largura livre (duas
  // vezes a folga) no ponto mais apertado
  function rotaFolga(P,n,x0,z0,gx,gz,c){const folga=function(x,z){let m=c;for(let d=0;d<16;d++){const an=d*PI/8,r=raio(x,z,Math.sin(an),Math.cos(an),c);if(r<m)m=r}return m};let wa=99;
    for(let k=0;k<n;k++){const ult=k===n-1;if(ult&&Math.hypot(P[k*2]-gx,P[k*2+1]-gz)<.6)break;const x=P[k*2],z=P[k*2+1];let rx=0,rz=0;
      for(let d=0;d<16;d++){const an=d*PI/8,cx=Math.sin(an),cz=Math.cos(an),r=raio(x,z,cx,cz,c);rx-=cx*(c-r);rz-=cz*(c-r)}
      const rl=Math.hypot(rx,rz);if(rl>=.5){rx/=rl;rz/=rl;const px=k?P[k*2-2]:x0,pz=k?P[k*2-1]:z0,nx=ult?gx:P[k*2+2],nz=ult?gz:P[k*2+3];
        for(let t=.5;t<=c+.01;t+=.5){const qx=x+rx*t,qz=z+rz*t,q=navQ(qx,qz);if(q<0||nav[q]!==0||!navLos(px,pz,qx,qz,2)||!navLos(qx,qz,nx,nz,2))break;P[k*2]=qx;P[k*2+1]=qz;if(folga(qx,qz)>=c-.3)break}}
      const f2=2*folga(P[k*2],P[k*2+1]);if(f2<wa)wa=f2}
    return wa}
  // põe no caminho P (n pontos) o vão de APQ: 2 m antes do meio, o meio e 2 m depois, no sentido da passagem, no trecho que passa
  // mais perto dele (se de cada ponto se vê o seguinte); devolve quantos pontos ficaram
  function rotaMeio(P,n,ax,az,gx,gz){if(n+3>24)return n;const cx=APQ[0],cz=APQ[1],ux=APQ[4],uz=APQ[5];let bk=-1,bd=1e9;
    for(let k=0;k<=n;k++){const x0=k?P[k*2-2]:ax,z0=k?P[k*2-1]:az,x1=k<n?P[k*2]:gx,z1=k<n?P[k*2+1]:gz,vx=x1-x0,vz=z1-z0,L2=vx*vx+vz*vz,t=L2>1e-6?Math.max(0,Math.min(1,((cx-x0)*vx+(cz-z0)*vz)/L2)):0,d=Math.hypot(x0+vx*t-cx,z0+vz*t-cz);if(d<bd){bd=d;bk=k}}
    if(bk<0||bd>4)return n;const Q=[cx-ux*2,cz-uz*2,cx,cz,cx+ux*2,cz+uz*2],x0=bk?P[bk*2-2]:ax,z0=bk?P[bk*2-1]:az,x1=bk<n?P[bk*2]:gx,z1=bk<n?P[bk*2+1]:gz;
    if(!navLos(x0,z0,Q[0],Q[1],2)||!navLos(Q[0],Q[1],Q[2],Q[3],2)||!navLos(Q[2],Q[3],Q[4],Q[5],2)||!navLos(Q[4],Q[5],x1,z1,2))return n;
    for(let k=n-1;k>=bk;k--){P[(k+3)*2]=P[k*2];P[(k+3)*2+1]=P[k*2+1]}for(let j=0;j<6;j++)P[bk*2+j]=Q[j];return n+3}
  // a frente e o fundo da formação da âncora a pelo desenho dela (as vagas de cada um em relação à âncora, sem as curvas do rastro):
  // em FR [largura, fundo, quantos]
  const FR=new Float32Array(3);
  function frente(a){let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9,n=0;for(let i=0;i<S.nS;i++){if(!dfPode(i,a))continue;const k=S.sec[i],so=a<16||k<0,u=SOU[i]+(so?0:S.spu[k]),v=SOV[i]+(so?0:S.spv[k]);n++;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v}
    FR[0]=n?u1-u0:0;FR[1]=n?v1-v0:0;FR[2]=n;return FR}
  function ancPassagem(a,ax,az,gx,gz){const n1=APn[a]||0;if(!n1&&!navLos(ax,az,gx,gz,2))return;APevx[a]=gx;APevz[a]=gz;
    // a frente da formação (de través à frente dela) e quantos andam com ela
    frente(a);const n=FR[2],sp=FR[0],fu=FR[1];if(n<6||sp<1.7)return;
    // quanto tempo leva por um caminho de L metros cujo vão mais estreito tem w metros (um vão em que a formação cabe, como no
    // desfile, não conta) e cuja largura livre é wa: cabendo, na marcha da formação, mais o aperto das pontas, se ela for mais larga
    // que wa; senão, em coluna pelo vão, na marcha da coluna (mais o que a coluna tiver de mais comprida que a formação) e o tempo
    // de as pontas virem para o meio
    const Kw=function(w){return Math.max(1,Math.min(8,Math.floor((w+.06)/DFE)+1))},cabe=function(w){return w>6||sp<=(Kw(w)-1)*DFE+.25},
      Vl=a===16?(S.form==='coluna'?1.55:1.25)*.94:1.4,Vc=a===16?1.55*.94:1.4,
      T=function(L,w,wa){return cabe(w)?L/Vl+2+Math.max(0,sp-wa)/2.4:(L+Math.max(0,Math.ceil(n/Kw(w))*DFRW-fu))/Vc+2+Math.max(0,sp-(Kw(w)-1)*DFE)/3};
    const P1=n1?AP[a]:null,k1=n1?APi[a]:0,w1=rotaVao(P1,n1,k1,ax,az,gx,gz);if(cabe(w1))return;
    const L1=rotaAnda(P1,n1,k1,ax,az,gx,gz,1e9,null),T1=T(L1,w1,99);
    // o outro caminho: com as células do vão mais estreito fechadas por um instante; e longe das quinas
    let q0=navQ(APQ[0],APQ[1]);if(!garg(q0))q0=navQ(APQ[2],APQ[3]);if(!garg(q0))return;DFB.length=0;DFB.push(q0);const vis=new Set([q0]);
    for(let k=0;k<DFB.length&&DFB.length<900;k++){const q=DFB[k],qx=q%NN,qz=(q/NN)|0;for(let d=0;d<8;d++){const x=qx+NVX[d],z=qz+NVZ[d];if(x<0||z<0||x>=NN||z>=NN)continue;const pp=z*NN+x;if(!vis.has(pp)&&garg(pp)){vis.add(pp);DFB.push(pp)}}}
    for(let k=0;k<DFB.length;k++)nav[DFB[k]]=2;const n2=navPath(ax,az,gx,gz,APP,16);for(let k=0;k<DFB.length;k++)nav[DFB[k]]=0;if(!n2)return;
    const wa=rotaFolga(APP,n2,ax,az,gx,gz,sp/2+.6),w2=rotaVao(APP,n2,0,ax,az,gx,gz),n3=w2<99?rotaMeio(APP,n2,ax,az,gx,gz):n2,L2=rotaAnda(APP,n3,0,ax,az,gx,gz,1e9,null),T2=T(L2,w2,wa);
    let vai=T2<T1-1||(w2>w1+.5&&T2<T1+1.5);if(S._passa!==undefined)vai=!!S._passa;
    S._pass={a:a,w1:+w1.toFixed(2),L1:+L1.toFixed(1),T1:+T1.toFixed(1),w2:+w2.toFixed(2),wa:+wa.toFixed(1),L2:+L2.toFixed(1),T2:+T2.toFixed(1),frente:+sp.toFixed(1),fundo:+fu.toFixed(1),n:n,vai:vai,P:Array.prototype.slice.call(APP,0,n3*2).map(function(v){return +v.toFixed(1)})};
    if(vai){if(!AP[a]||AP[a].length<n3*2)AP[a]=new Float32Array(48);AP[a].set(APP.subarray(0,n3*2));APn[a]=n3;APi[a]=0;APgx[a]=gx;APgz[a]=gz;APfix[a]=1;APt[a]=.5}}
'''
rep("  // liga o desfile da âncora a, se houver gargalo à frente e a formação não couber nele\n",J+"  // liga o desfile da âncora a, se houver gargalo à frente e a formação não couber nele\n")
# a conta do caminho mais largo: uma vez por ordem, antes de ver se liga o desfile (que então segue o caminho escolhido)
rep("      if(!DFon[a]){if(busca&&vai&&!(a===16&&S.form==='quadrado')&&!(a<16&&S.sform[a]===3))dfLiga(a,ax,az,gx,gz,hd);continue}",
    "      if(!DFon[a]){if(vai&&(Math.abs(gx-APevx[a])>1||Math.abs(gz-APevz[a])>1)&&!(a===16&&S.form==='quadrado')&&!(a<16&&S.sform[a]===3))ancPassagem(a,ax,az,gx,gz);\n"
    "        if(busca&&vai&&!(a===16&&S.form==='quadrado')&&!(a<16&&S.sform[a]===3))dfLiga(a,ax,az,gx,gz,hd);continue}")
# o caminho escolhido não cai porque a reta enxerga o destino; outra ordem ou o fim do caminho o soltam
rep("  function ancVia(k,ax,az,gx,gz,dt){AW[0]=gx;AW[1]=gz;const e2=(gx-ax)*(gx-ax)+(gz-az)*(gz-az);APt[k]-=dt;if(APn[k]&&(e2<1||(gx-APgx[k])*(gx-APgx[k])+(gz-APgz[k])*(gz-APgz[k])>2.25))APn[k]=0;\n"
    "    if(APt[k]<=0){APt[k]=.5;const los=e2<1||navLos(ax,az,gx,gz,2);if(APn[k]){if(los)APn[k]=0}",
    "  function ancVia(k,ax,az,gx,gz,dt){AW[0]=gx;AW[1]=gz;const e2=(gx-ax)*(gx-ax)+(gz-az)*(gz-az);APt[k]-=dt;if(APn[k]&&(e2<1||(gx-APgx[k])*(gx-APgx[k])+(gz-APgz[k])*(gz-APgz[k])>2.25))APn[k]=0;if(!APn[k])APfix[k]=0;\n"
    "    if(APt[k]<=0){APt[k]=.5;const los=e2<1||navLos(ax,az,gx,gz,2);if(APn[k]){if(los&&!APfix[k])APn[k]=0}")
# a velocidade das âncoras, depois de andarem
rep("    place();desfile(dt)}","    place();desfile(dt);ancVel(dt)}")
# quem espera a vaga conta como formado
rep("if(SDA[i]||ex*ex+ez*ez<2.6)ok++}","if(SDA[i]||ESP[i]||SG2[i]||ex*ex+ez*ez<2.6)ok++}")

# quem ficou longe da vaga (mais de 6 m) com a formação parada vem em trote curto (até 1,95 m/s, sem cansar): o fim de um desfile,
# as pontas que saem por último e abrem para os lados
rep("let v=sp*(d>3&&!carry?1.25:fm&&S.iaOn?1+Math.min(.22,d*.3):1)*(1-.18*S.chuva);if(S.iaOn&&S.swd[i]&&v>1.75)v=1.75;",
    "let v=sp*(d>3&&!carry?1.25:fm&&S.iaOn?1+Math.min(.22,d*.3):1)*(1-.18*S.chuva);\n"
    "        if(S.iaOn&&!fm&&!carry&&st!==S_DRAG&&S.shs[i]<0&&S.satk[i]<0&&!S.sown[i]&&v<1.95&&(S.slx[i]-S.sx[i])*(S.slx[i]-S.sx[i])+(S.slz[i]-S.sz[i])*(S.slz[i]-S.sz[i])>36)v=Math.min(1.95,v*1.24);if(S.iaOn&&S.swd[i]&&v>1.75)v=1.75;")

# 1) ninguém anda para trás
rep("      const dx=tx-S.sx[i],dz=tz-S.sz[i],d=Math.sqrt(dx*dx+dz*dz),busy=st===S_MELEE||st===S_FIRE||st===S_BUILD;let mv=0;",
    "      // v100: NINGUÉM ANDA PARA TRÁS. A vaga dele vem vindo (a formação anda; a coluna do desfile anda ou corre sozinha) e está atrás\n"
    "      // dele: não volta. Se ela demora a chegar mais do que ele levaria até o lado dela, espera parado (virado para a frente);\n"
    "      // senão, anda só de lado, até a linha dela, e a vaga chega junto. Fora do desfile, só com a vaga a menos de 8 m; em perigo\n"
    "      // (infectado perto, fugindo), corre para os colegas como antes\n"
    "      if((fm||SDA[i])&&!SG2[i]&&S.iaOn&&!S.spn[i]&&S.sdt[i]<=0&&!carry&&st!==S_DRAG&&st!==S_MELEE&&st!==S_FIRE&&st!==S_BUILD&&!S.sin[i]&&!S.sown[i]&&S.shs[i]<0&&!(S.sal[i]>0)&&!S.sfg[i]){\n"
    "        const ks=S.sec[i],a=SDA[i]?SDA[i]-1:(ks>=0&&S.secOwn[ks]?ks:16),vx=AVX[a],vz=AVZ[a],vs=Math.sqrt(vx*vx+vz*vz);let hx=0,hz=0,V=0;\n"
    "        if(SDA[i]){hx=Math.sin(S.slf[i]);hz=Math.cos(S.slf[i]);V=vs+DFv[a]}else if(vs>.2){hx=vx/vs;hz=vz/vs;V=vs}\n"
    "        if(V>.25){const ex=tx-S.sx[i],ez=tz-S.sz[i],al=ex*hx+ez*hz,la=ex*hz-ez*hx;\n"
    "          if(al<-.3&&(SDA[i]||ex*ex+ez*ez<64)){ESP[i]=1;if(-al/V>Math.abs(la)/Math.max(.6,sp*1.2)){tx=S.sx[i];tz=S.sz[i]}else{tx=S.sx[i]+hz*la;tz=S.sz[i]-hx*la}}}}\n"
    "      const dx=tx-S.sx[i],dz=tz-S.sz[i],d=Math.sqrt(dx*dx+dz*dz),busy=st===S_MELEE||st===S_FIRE||st===S_BUILD;let mv=0;")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s)
print('p100_sim: ok')
