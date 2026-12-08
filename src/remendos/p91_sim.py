# v91: OS DEFEITOS DE MOVIMENTO QUE O TESTADOR VIU (medidos em rel/tv91.js). Roda o p90_sim.py (que refaz boneco/camp_sim.js a
# partir da v88 com as correções da v89 e da v90) e aplica por cima as da v91
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p90_sim.py'): sys.exit('p91_sim: o p90_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p91_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
# estado novo: rumo e "a formação está a andar de lado" da companhia e de cada pelotão; vagas do estado-maior na formação de
# marcha; quanto tempo cada homem está parado e a folga do "a formação anda"
rep("S.amv=0;S.samv=U8(16);",
    "S.amv=0;S.samv=U8(16);S.ahd=0;S.atr=0;S.shd=F32(16);S.str=U8(16);S.sflf=U8(MAXS);S.sfh=F32(MAXS);S.sfz=F32(MAXS).fill(9);"
    "S.eon=U8(MAXS);S.eox=F32(MAXS);S.eoz=F32(MAXS);S.eof=F32(MAXS);")
# (1) A COMPANHIA E O PELOTÃO GUARDAM O RUMO EM QUE ANDAM e se estão de fato a deslocar-se (mais de 1,2 m por andar; para
# abaixo de 0,5 m). É isso que diz ao homem se ele deve virar o corpo para onde vai (marcha de flanco) ou manter a frente
rep("if(d>1e-3){const q=Math.min(1,stp/d);S.ax+=dx*q;S.az+=dz*q}",
    "if(d>1e-3){const q=Math.min(1,stp/d);S.ax+=dx*q;S.az+=dz*q;if(q*d>stp*.3)S.ahd=Math.atan2(dx,dz)}{const dg=Math.hypot(S.gx-S.ax,S.gz-S.az);if(S.amv&&dg>1.2)S.atr=1;else if(!S.amv||dg<.5)S.atr=0}")
rep("if(d>1e-3){const q=Math.min(1,(S.secOwn[s]===2?(S.run?2.95:1.8):(S.run?2.7:1.4))*dt*(1-.18*S.chuva)/d);S.sax[s]+=dx*q;S.saz[s]+=dz*q}}",
    "if(S.secOwn[s]===2&&d>.005)S.samv[s]=1;if(d>1e-3){const vq=(S.secOwn[s]===2?(S.run?2.95:1.8):(S.run?2.7:1.4))*dt*(1-.18*S.chuva),q=Math.min(1,vq/d);S.sax[s]+=dx*q;S.saz[s]+=dz*q;if(q*d>vq*.3)S.shd[s]=Math.atan2(dx,dz)}"
    "{const dg=Math.hypot(S.secx[s]-S.sax[s],S.secz[s]-S.saz[s]);if(S.samv[s]&&dg>1.2)S.str[s]=1;else if(!S.samv[s]||dg<.5)S.str[s]=0}}")
# (2) NÃO ANDAR DE LADO NEM DE COSTAS. Com a formação a deslocar-se e o homem na vaga, ele mantinha a frente da formação: mandada
# 25 m para o lado, a companhia ia toda de lado (97 % do tempo) e, para trás, de costas. Agora, quando o rumo da formação passa de
# 45 graus da frente da vaga dele, ele vira o corpo para onde anda (como na marcha de flanco e no meia-volta da época) e, quando a
# formação para, volta a encarar a frente. Na marcha para a frente nada muda. Em combate (alerta) não: recua e passa de lado virado
# para a ameaça, sem dar as costas
rep("if(mv){S.sf[i]+=wrap((fm&&d<.5?S.slf[i]:Math.atan2(dx,dz))-S.sf[i])*Math.min(1,dt*8);",
    "if(mv){let fa=fm&&d<.5?S.slf[i]:Math.atan2(dx,dz);if(fm&&d<.5){const ks=S.sec[i],ow=ks>=0&&S.secOwn[ks];if((ow?S.str[ks]:S.atr)&&!(S.sal[i]>0)){const hd=ow?S.shd[ks]:S.ahd,of=Math.abs(wrap(hd-S.slf[i]));if(of>.8)S.sflf[i]=1;else if(of<.5)S.sflf[i]=0;if(S.sflf[i])fa=hd}else S.sflf[i]=0}"
    "S.sf[i]+=wrap(fa-S.sf[i])*Math.min(1,dt*8);")
# (3) O INSTANTE PARA ARRANCAR NÃO PODE PRENDER NINGUÉM. Cada homem esperava um instante (até 0,42 s) a cada vez que a formação
# "começava a andar"; na formação de marcha a âncora do pelotão alcançava o alvo, parava um passo e arrancava de novo a cada quarto
# de segundo, e o instante recomeçava sempre: metade dos homens ficava parada e o pelotão ficava 20 m para trás. Agora o instante só
# vale depois de a formação ter estado parada quase um segundo; e o pelotão da formação de marcha conta como andando a partir de
# 0,1 m/s (a companhia que vai devagar, à espera dos atrasados, não faz os homens pararem e arrancarem)
rep("const fm=(S.sown[i]||S.shs[i]>=0||carry)?0:(S.sec[i]>=0&&S.secOwn[S.sec[i]]?S.samv[S.sec[i]]:S.amv);",
    "const fm=(S.sown[i]||S.shs[i]>=0||carry)?0:(S.sec[i]>=0&&S.secOwn[S.sec[i]]?S.samv[S.sec[i]]:S.amv);")
rep("if(fm){if(!S.sfm0[i])S.smt[i]=S.tre[i];S.smw[i]=Math.min(1,S.smw[i]+dt*1.5)}else S.smw[i]=Math.max(0,S.smw[i]-dt*(.5+S.tre[i]));",
    "if(fm){if(!S.sfm0[i]&&S.sfz[i]>.8)S.smt[i]=S.tre[i];S.sfz[i]=0;S.smw[i]=Math.min(1,S.smw[i]+dt*1.5)}else{S.sfz[i]+=dt;S.smw[i]=Math.max(0,S.smw[i]-dt*(.5+S.tre[i]))}")
# (4) PRENDER UM PELOTÃO NA FORMAÇÃO DE MARCHA SEM O MEXER. A âncora dele recomeçava no centro dos homens (meio pelotão atrás da
# frente) e virava para a estrada: as vagas pulavam para trás e giravam. Agora começa onde a frente dele já está, virada como está
rep("S.secPrende=function(k,x,z,f){const nov=!S.secOwn[k];ownSec(k);S.secOwn[k]=2;S.secx[k]=x;S.secz[k]=z;S.secf[k]=f;return nov};",
    "S.secPrende=function(k,x,z,f){const nov=!S.secOwn[k];if(nov){S.sax[k]=SCX[k];S.saz[k]=SCZ[k];S.secf[k]=SFF[k];S.secOwn[k]=1}S.secOwn[k]=2;S.secx[k]=x;S.secz[k]=z;S.secf[k]=f;return nov};\n"
    "  S.secFace=function(k){return SFF[k]};\n"
    "  // v91: as vagas do estado-maior na formação de marcha (a página põe cada um onde estava quando se salvou); soltas com a formação\n"
    "  S.estVaga=function(i,x,z,f){S.eon[i]=1;S.eox[i]=x;S.eoz[i]=z;S.eof[i]=f};S.estSolta=function(){S.eon.fill(0)};")
rep("S.secSolta=function(){for(let k=0;k<16;k++){S.secOwn[k]=0;S.secSolto[k]=0;S.sform[k]=0;S.sfil[k]=0}S.reslot()};",
    "S.secSolta=function(){for(let k=0;k<16;k++){S.secOwn[k]=0;S.secSolto[k]=0;S.sform[k]=0;S.sfil[k]=0}S.eon.fill(0);S.reslot()};")
rep("if(k<0||(S.sqm[i]&&!S.secOwn[k])){S.slx[i]=S.ax+Rx*SOU[i]+F[0]*SOV[i];",
    "if(k<0&&S.eon[i]){S.slx[i]=S.eox[i];S.slz[i]=S.eoz[i];S.slf[i]=S.eof[i]}else if(k<0||(S.sqm[i]&&!S.secOwn[k])){S.slx[i]=S.ax+Rx*SOU[i]+F[0]*SOV[i];")
# (5) VIRAR ANTES DE ANDAR. Quem tinha de ir para trás ou para o lado arrancava logo, de costas ou de lado, enquanto o corpo ainda
# virava (na troca de formação, um quarto de segundo de cada homem, e no quadrado, a maioria). Agora, enquanto o corpo está a mais de
# 75 graus de para onde ele vai, ele quase não anda (vira no lugar) e, entre 45 e 75 graus, anda devagar. Em alerta ou fugindo,
# arranca logo
rep("if(S.iaOn&&S.swd[i]&&v>1.75)v=1.75;const stp=Math.min(d,v*dt),ox=S.sx[i],oz=S.sz[i];",
    "if(S.iaOn&&S.swd[i]&&v>1.75)v=1.75;if(!carry&&st!==S_DRAG&&!(S.sal[i]>0)&&!S.sfg[i]&&(d>=.5||(fm&&S.sflf[i]))){const ks=S.sec[i],ft=d>=.5?Math.atan2(dx,dz):(ks>=0&&S.secOwn[ks]?S.shd[ks]:S.ahd),ad=Math.abs(wrap(ft-S.sf[i]));if(ad>1.3)v*=.2;else if(ad>.78)v*=.55}"
    "const stp=Math.min(d,v*dt),ox=S.sx[i],oz=S.sz[i];")
# (6) A COLUNA SEGUE O CAMINHO DA CABEÇA. A coluna era uma régua presa à cabeça: na curva da estrada a cauda cortava pelo campo e
# pelas sebes, e quando a cabeça contornava uma casa a cauda passava por dentro dela. Agora a cabeça deixa um rasto (um ponto a cada
# meio metro) e cada fileira ocupa o ponto do rasto à distância dela da cabeça, virada para onde o rasto vai: a coluna faz a curva
# como uma coluna de gente. Vale para a companhia em coluna e para cada pelotão em coluna (também na formação de marcha). Andando
# de lado ou para trás de frente mantida, a coluna volta a ser a régua de antes
rep("  function place(){",
    "  // v91: o rasto de cada âncora (0..15 os pelotões, 16 a companhia): pontos a cada 0,5 m, o mais novo em TRH; trAt dá o ponto (e o\n"
    "  // rumo, para a frente) à distância s atrás da âncora, seguindo o rasto (para lá do fim, em linha reta)\n"
    "  const TN=256,TRX=S.trx=F32(17*TN),TRZ=S.trz=F32(17*TN),TRH=new Int32Array(17),TRL=new Int32Array(17),TQ=new Float32Array(4),TCC=new Uint8Array(17),TRR=new Uint8Array(17);S.cobra=o.cobra===undefined?1:o.cobra;S.ctr=1;\n"
    "  function trReset(a,x,z,f){const F=fwd(f),b=a*TN;TRH[a]=0;TRL[a]=TN;for(let k=0;k<TN;k++){TRX[b+k]=x-F[0]*.5*k;TRZ[b+k]=z-F[1]*.5*k}}\n"
    "  function trAnda(a,x,z,f){if(!TRL[a]){trReset(a,x,z,f);return}const b=a*TN;let h=TRH[a],px=TRX[b+h],pz=TRZ[b+h],d=Math.hypot(x-px,z-pz);if(d>3){trReset(a,x,z,f);return}\n"
    "    while(d>=.5){const nx=px+(x-px)/d*.5,nz=pz+(z-pz)/d*.5;h=(h+TN-1)%TN;TRX[b+h]=nx;TRZ[b+h]=nz;px=nx;pz=nz;d=Math.hypot(x-px,z-pz)}TRH[a]=h}\n"
    "  function trAt(a,ax,az,s,out){const b=a*TN,h=TRH[a],L=TRL[a],px=TRX[b+h],pz=TRZ[b+h],d0=Math.hypot(ax-px,az-pz);\n"
    "    if(d0>=.05&&s<=d0){const ux=(ax-px)/d0,uz=(az-pz)/d0;out[0]=ax-ux*s;out[1]=az-uz*s;out[2]=ux;out[3]=uz;return out}\n"
    "    const e=d0<.05?0:d0,r=(s-e)/.5,k=Math.max(0,Math.min(L-2,Math.floor(r))),t=r-k,i0=b+(h+k)%TN,i1=b+(h+k+1)%TN;let dx=TRX[i0]-TRX[i1],dz=TRZ[i0]-TRZ[i1];const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;\n"
    "    out[0]=TRX[i0]-dx*t*.5;out[1]=TRZ[i0]-dz*t*.5;out[2]=dx;out[3]=dz;return out}\n"
    "  function place(){")
# o lugar: as seções da companhia em coluna e o estado-maior pelo rasto da companhia; o pelotão preso em coluna pelo rasto dele
rep("function place(){const F=fwd(S.gf),Rx=F[1],Rz=-F[0];for(let k=0;k<S.nSec;k++){let f;if(S.secOwn[k]){SCX[k]=S.sax[k];SCZ[k]=S.saz[k];f=S.secf[k]}else{",
    "function place(){const F=fwd(S.gf),Rx=F[1],Rz=-F[0],cc=TCC[16];for(let k=0;k<S.nSec;k++){let f;if(S.secOwn[k]){SCX[k]=S.sax[k];SCZ[k]=S.saz[k];f=S.secf[k]}else if(cc){trAt(16,S.ax,S.az,-S.spv[k],TQ);SCX[k]=TQ[0]+TQ[3]*S.spu[k];SCZ[k]=TQ[1]-TQ[2]*S.spu[k];f=Math.atan2(TQ[2],TQ[3])+S.srot[k]}else{")
rep("else if(k<0||(S.sqm[i]&&!S.secOwn[k])){S.slx[i]=S.ax+Rx*SOU[i]+F[0]*SOV[i];",
    "else if(cc&&k<0){trAt(16,S.ax,S.az,-SOV[i],TQ);S.slx[i]=TQ[0]+TQ[3]*SOU[i];S.slz[i]=TQ[1]-TQ[2]*SOU[i];S.slf[i]=Math.atan2(TQ[2],TQ[3])}\n"
    "      else if((S.secOwn[k]?TCC[k]:cc)&&!(S.sqm[i]&&!S.secOwn[k])){const so=S.secOwn[k];trAt(so?k:16,so?S.sax[k]:S.ax,so?S.saz[k]:S.az,so?-SOV[i]:-(S.spv[k]+SOV[i]),TQ);const u=SOU[i]+(so?0:S.spu[k]);S.slx[i]=TQ[0]+TQ[3]*u;S.slz[i]=TQ[1]-TQ[2]*u;S.slf[i]=Math.atan2(TQ[2],TQ[3])}\n"
    "      else if(k<0||(S.sqm[i]&&!S.secOwn[k])){S.slx[i]=S.ax+Rx*SOU[i]+F[0]*SOV[i];")
# o rasto anda com a âncora (no anchors, antes do place)
rep("{const dg=Math.hypot(S.gx-S.ax,S.gz-S.az);if(S.amv&&dg>1.2)S.atr=1;else if(!S.amv||dg<.5)S.atr=0}",
    "{const dg=Math.hypot(S.gx-S.ax,S.gz-S.az);if(S.amv&&dg>1.2)S.atr=1;else if(!S.amv||dg<.5)S.atr=0}\n"
    "    {if(TRR[16]){TRR[16]=0;TCC[16]=0}const cc=S.cobra&&S.form==='coluna'&&S.ctr?1:0;if(cc&&!TCC[16])trReset(16,S.ax,S.az,S.gf);TCC[16]=cc;if(cc)trAnda(16,S.ax,S.az,S.gf)}")
rep("{const dg=Math.hypot(S.secx[s]-S.sax[s],S.secz[s]-S.saz[s]);if(S.samv[s]&&dg>1.2)S.str[s]=1;else if(!S.samv[s]||dg<.5)S.str[s]=0}}",
    "{const dg=Math.hypot(S.secx[s]-S.sax[s],S.secz[s]-S.saz[s]);if(S.samv[s]&&dg>1.2)S.str[s]=1;else if(!S.samv[s]||dg<.5)S.str[s]=0}\n"
    "      {if(TRR[s]){TRR[s]=0;TCC[s]=0}const sc=S.cobra&&(S.sform[s]===2||(S.sform[s]===0&&S.form==='coluna'))&&!(S.str[s]&&Math.abs(wrap(S.shd[s]-S.secf[s]))>.9)?1:0;if(sc&&!TCC[s])trReset(s,S.sax[s],S.saz[s],S.secf[s]);TCC[s]=sc;if(sc)trAnda(s,S.sax[s],S.saz[s],S.secf[s])}}")
# a seção não presa não tem rasto próprio
rep("for(let s=0;s<S.nSec;s++){S.samv[s]=0;if(!S.secOwn[s])continue;",
    "for(let s=0;s<S.nSec;s++){S.samv[s]=0;if(!S.secOwn[s]){TCC[s]=0;continue}")
# o pelotão preso na formação de marcha leva o pedaço do rasto da companhia em que estava (sem pular para uma reta)
rep("S.secPrende=function(k,x,z,f){const nov=!S.secOwn[k];if(nov){S.sax[k]=SCX[k];S.saz[k]=SCZ[k];S.secf[k]=SFF[k];S.secOwn[k]=1}",
    "S.secPrende=function(k,x,z,f){const nov=!S.secOwn[k];if(nov){S.sax[k]=SCX[k];S.saz[k]=SCZ[k];S.secf[k]=SFF[k];S.secOwn[k]=1;\n"
    "      if(TCC[16]&&S.cobra){const b=k*TN;for(let j=0;j<TN;j++){trAt(16,S.ax,S.az,-S.spv[k]+.5*j,TQ);TRX[b+j]=TQ[0]+TQ[3]*S.spu[k];TRZ[b+j]=TQ[1]-TQ[2]*S.spu[k]}TRH[k]=0;TRL[k]=TN;TCC[k]=1}}")
# ordens: a meia-volta (a frente refeita do outro lado) recomeça o rasto; andar de lado ou para trás de frente mantida é a régua
rep("if(Math.abs(wrap(f-S.gf))>.7){const q=frenteEm(f,-1,x,z);if(q){S.ax=q[0];S.az=q[1];APn[16]=0}}S.gx=x;S.gz=z;S.gf=f;S._og=7}",
    "if(Math.abs(wrap(f-S.gf))>.7){const q=frenteEm(f,-1,x,z);if(q){S.ax=q[0];S.az=q[1];APn[16]=0;TRR[16]=1}}S.gx=x;S.gz=z;S.gf=f;S._og=7;{const tv=Math.atan2(x-S.ax,z-S.az);S.ctr=Math.hypot(x-S.ax,z-S.az)<2||Math.abs(wrap(tv-f))<.75?1:0}}")
rep("if(!era||Math.abs(wrap(f-f0))>.7){const q=frenteEm(f,s,x,z);if(q){S.sax[s]=q[0];S.saz[s]=q[1];APn[s]=0}}",
    "if(!era||Math.abs(wrap(f-f0))>.7){const q=frenteEm(f,s,x,z);if(q){S.sax[s]=q[0];S.saz[s]=q[1];APn[s]=0;TRR[s]=1}}")
# trocar de formação endireita a coluna
rep("S.setForm=function(n){S.form=n;S.sform.fill(0);S.reslot()};","S.setForm=function(n){S.form=n;S.sform.fill(0);TRR.fill(1);S.ctr=1;S.reslot()};")
# a janela do mundo que anda leva o rasto e as vagas do estado-maior
rep("[[S.sx,S.sz],[S.slx,S.slz],","[[S.sx,S.sz],[S.slx,S.slz],[S.trx,S.trz],[S.eox,S.eoz],")
# (7) DAR A VOLTA À CARROÇA. A carroça (e os cavalos) só empurrava o homem para fora; ele não "via" que estava barrado e seguia
# contra ela, de lado, até o passo para o lado o soltar (na troca de formação com as carroças atrás, havia homens 15 a 20 m longe da
# vaga, presos atrás delas). Agora, barrado pela carroça, ele vai pela quina dela que dá o caminho mais curto
rep("function pushMov(X,Z,i,rad){for(let q=0;q<S.mov.length;q++){const b=S.mov[q],dx=X[i]-b.x,dz=Z[i]-b.z;if(Math.abs(dx)>b.R||Math.abs(dz)>b.R)continue;const lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c,ox=b.hx+rad-Math.abs(lx),oz=b.hz+rad-Math.abs(lz);if(ox<=0||oz<=0)continue;\n    let nx=lx,nz=lz;if(ox<oz)nx=(lx<0?-1:1)*(b.hx+rad);else nz=(lz<0?-1:1)*(b.hz+rad);X[i]=b.x+nx*b.c+nz*b.s;Z[i]=b.z-nx*b.s+nz*b.c}}",
    "let MOVH=-1;\n  function pushMov(X,Z,i,rad){MOVH=-1;for(let q=0;q<S.mov.length;q++){const b=S.mov[q],dx=X[i]-b.x,dz=Z[i]-b.z;if(Math.abs(dx)>b.R||Math.abs(dz)>b.R)continue;const lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c,ox=b.hx+rad-Math.abs(lx),oz=b.hz+rad-Math.abs(lz);if(ox<=0||oz<=0)continue;\n"
    "    let nx=lx,nz=lz;if(ox<oz)nx=(lx<0?-1:1)*(b.hx+rad);else nz=(lz<0?-1:1)*(b.hz+rad);X[i]=b.x+nx*b.c+nz*b.s;Z[i]=b.z-nx*b.s+nz*b.c;MOVH=q}}\n"
    "  // v91: a quina (afastada) da carroça ou da parelha q por onde a volta de (x, z) a (tx, tz) é mais curta, sem atravessar por cima\n"
    "  function desvCarro(q,x,z,tx,tz,out){const b=S.mov[q],m=.9;let best=1e9;out[0]=x;out[1]=z;\n"
    "    for(let a=-1;a<=1;a+=2)for(let e=-1;e<=1;e+=2){const lx=a*(b.hx+m),lz=e*(b.hz+m),cx=b.x+lx*b.c+lz*b.s,cz=b.z-lx*b.s+lz*b.c,mx=(x+cx)/2-b.x,mz=(z+cz)/2-b.z;\n"
    "      if(Math.abs(mx*b.c-mz*b.s)<b.hx&&Math.abs(mx*b.s+mz*b.c)<b.hz)continue;const c=Math.hypot(cx-x,cz-z)+Math.hypot(tx-cx,tz-cz);if(c<best){best=c;out[0]=cx;out[1]=cz}}}")
rep("if(hin)pushWalls(hin,S.sx,S.sz,i,.2);if(hb>=0&&S.sdt[i]<=0&&!dsv&&",
    "if(hin)pushWalls(hin,S.sx,S.sz,i,.2);const hm=S.mov.length?MOVH:-1;if(hb<0&&hm>=0&&S.sdt[i]<=0&&!dsv&&!hin&&S.shs[i]<0&&!carry){const px=S.sx[i]-ox,pz=S.sz[i]-oz;if(px*dx+pz*dz<stp*d*.45){desvCarro(hm,S.sx[i],S.sz[i],fx,fz,DT);S.sdx[i]=DT[0];S.sdz[i]=DT[1];S.sdt[i]=2.5}}if(hb>=0&&S.sdt[i]<=0&&!dsv&&")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s);print('sim v91 ok',len(s))
