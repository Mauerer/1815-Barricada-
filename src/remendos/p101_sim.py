# v101: roda o p100_sim.py e aplica por cima O MOVIMENTO DA FORMAÇÃO.
# 1) A LINHA GIRA COMO TROPA DE VERDADE. Antes, ao mudar de frente, a âncora pulava para a frente nova e as vagas eram redistribuídas
#    pela posição de cada um na frente nova: a linha se desfazia em dois rios de gente cortando caminho e se refazia lá adiante.
#    Agora, até 150 graus, a linha gira inteira em volta do meio (a ponta de fora a uns 1,3 m/s a mais que o meio), cada um na sua
#    vaga de sempre, e a âncora anda devagar enquanto gira (no começo de um giro grande, um quarto do passo). Meia-volta (mais de 150
#    graus) é como antes: cada um vira no lugar e a fileira de trás vira a da frente. A coluna (que segue o rastro da cabeça) vira
#    pela cabeça, como cobra: a cabeça faz a curva e cada um passa pelo mesmo lugar (antes a coluna se refazia reta na frente nova).
# 2) A VAGA DO OUTRO LADO DO MURO. Quando a vaga de alguém cai do outro lado de um muro comprido (dentro de um cercado, atrás de um
#    muro de jardim) e o caminho até ela é muito mais comprido que a reta (ele ia dar a volta toda, ou entrar no cercado pelo
#    portão), a vaga vem para o lado da âncora, encostada no muro, enquanto a reta da âncora até ela passar pela parede. Atrás de
#    uma casa pequena, não: dar a volta nela é o natural (a linha se abre em volta da casa e se fecha do outro lado).
# 3) ULTRAPASSAR. Quem anda atrás de um colega bem mais lento (menos de 70% do passo que ele quer), com o alvo mais adiante que o
#    colega, passa pelo lado em que houver lugar (sem muro nem gente), em vez de ficar no passo dele. Na coluna do desfile, não.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p100_sim.py'): sys.exit('p101_sim: o p100_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p101_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# --- as variáveis (antes de place, que as usa)
rep("  function place(){const F=fwd(S.gf),Rx=F[1],Rz=-F[0],cc=TCC[16];",
r'''  // v101: O GIRO. GFW: a companhia está girando; GFC: a frente dela agora (a do desenho das vagas; S.gf é a frente pedida); GFR: o
  // raio do giro (meia frente). SFW, SFC, SFR: o mesmo para cada pelotão com ordem própria. PJT: a fração da reta da âncora à vaga
  // que fica deste lado do muro (1: a vaga inteira); pjK: o passo (para refazer a conta de 4 em 4 passos)
  let GFW=0,GFC=0,GFR=10,pjK=0;const SFW=new Uint8Array(16),SFC=new Float32Array(16),SFR=new Float32Array(16).fill(5),PJT=new Float32Array(MAXS).fill(1),PJF=new Uint8Array(MAXS);
  S.giro=function(){return {gfw:GFW,gfc:GFC,gf:S.gf}};
  function secLinha(k){const sf=S.sform[k];return sf===1||(sf===0&&S.form==='linha')}
  // a vaga de i vem do rastro (a coluna que segue a cabeça, como cobra)
  function rastroDe(i){const ks=S.sec[i];return ks<0?!!TCC[16]&&!S.eon[i]:!!(S.secOwn[ks]?TCC[ks]:TCC[16])&&!(S.sqm[i]&&!S.secOwn[ks])}
  // gira a frente atual para a pedida. Andando, no máximo no passo da âncora (a ponta de dentro nunca anda para trás: o giro é
  // pelo meio, e a âncora vai para a frente pelo menos tão depressa quanto a ponta de dentro voltaria); parada (ou quase chegando),
  // a ponta de fora a 0,95 m/s
  function giroW(R,a,gx,gz,ax,az){const v=Math.hypot(AVX[a],AVZ[a]),anda=Math.hypot(gx-ax,gz-az)>1.2&&v>.15;return Math.min(1.2,(anda?Math.min(.95,v):.95)/R)}
  function giro(dt){if(GFW){if(S.form!=='linha'){GFW=0}else{const d=wrap(S.gf-GFC),w=giroW(GFR,16,S.gx,S.gz,S.ax,S.az)*dt;if(Math.abs(d)<=w){GFC=S.gf;GFW=0}else GFC=wrap(GFC+(d>0?w:-w))}}
    for(let k=0;k<S.nSec;k++)if(SFW[k]){if(!S.secOwn[k]||!secLinha(k)){SFW[k]=0;continue}const d=wrap(S.secf[k]-SFC[k]),w=giroW(SFR[k],k,S.secx[k],S.secz[k],S.sax[k],S.saz[k])*dt;if(Math.abs(d)<=w)SFW[k]=0;else SFC[k]=wrap(SFC[k]+(d>0?w:-w))}}
  // a vaga de i (já posta em S.slx, S.slz) vista da referência (rx, rz) da formação. Se o caminho que ele segue até ela é muito
  // mais comprido que a reta (a vaga caiu do outro lado de um muro comprido, dentro de um cercado: ele ia dar a volta toda), PJF
  // liga: enquanto a reta da âncora à vaga passar por parede, a vaga vem para o lado da âncora, encostada no que estiver no meio.
  // Atrás de uma casa pequena, não (dar a volta nela é o natural: a linha se abre em volta e se fecha do outro lado)
  function vagaLado(i,rx,rz){if(SDA[i]||S.sown[i]||S.shs[i]>=0){PJF[i]=0;return}const q0=navQ(rx,rz);if(q0<0||nav[q0]!==0){PJF[i]=0;return}const sx=S.slx[i],sz=S.slz[i],dx=sx-rx,dz=sz-rz,L=Math.sqrt(dx*dx+dz*dz);if(L<1){PJF[i]=0;return}
    if(((i+pjK)&3)===0){if(!PJF[i]&&S.spn[i]&&SPa[i]){const P=SPa[i];let px=S.sx[i],pz=S.sz[i],Lc=0;for(let k=S.spi[i];k<S.spn[i];k++){Lc+=Math.hypot(P[k*2]-px,P[k*2+1]-pz);px=P[k*2];pz=P[k*2+1]}Lc+=Math.hypot(S.spgx[i]-px,S.spgz[i]-pz);
        if(Lc>1.6*Math.hypot(S.spgx[i]-S.sx[i],S.spgz[i]-S.sz[i])+6)PJF[i]=1}
      if(PJF[i]){if(navLos(rx,rz,sx,sz,2))PJF[i]=0;else{let a=0,b=1;for(let it=0;it<7;it++){const m=(a+b)/2;if(navLos(rx,rz,rx+dx*m,rz+dz*m,2))a=m;else b=m}PJT[i]=Math.max(0,a-.35/L)}}}
    if(PJF[i]){const t=PJT[i];S.slx[i]=rx+dx*t;S.slz[i]=rz+dz*t;if(S.spn[i]){S.spn[i]=0;S.spt[i]=0}}}
  function place(){pjK++;const GC=GFW?GFC:S.gf,F=fwd(GC),Rx=F[1],Rz=-F[0],cc=TCC[16];''')
rep("if(S.secOwn[k]){SCX[k]=S.sax[k];SCZ[k]=S.saz[k];f=S.secf[k]}","if(S.secOwn[k]){SCX[k]=S.sax[k];SCZ[k]=S.saz[k];f=SFW[k]?SFC[k]:S.secf[k]}")
rep("f=S.gf+S.srot[k]}SFF[k]=f;","f=GC+S.srot[k]}SFF[k]=f;")
rep("else if(k<0||(S.sqm[i]&&!S.secOwn[k])){S.slx[i]=S.ax+Rx*SOU[i]+F[0]*SOV[i];S.slz[i]=S.az+Rz*SOU[i]+F[1]*SOV[i];S.slf[i]=S.gf+(k<0?0:S.srt[i])}",
    "else if(k<0||(S.sqm[i]&&!S.secOwn[k])){S.slx[i]=S.ax+Rx*SOU[i]+F[0]*SOV[i];S.slz[i]=S.az+Rz*SOU[i]+F[1]*SOV[i];S.slf[i]=GC+(k<0?0:S.srt[i]);vagaLado(i,S.ax,S.az)}")
rep("      else{S.slx[i]=SCX[k]+SFZ[k]*SOU[i]+SFX[k]*SOV[i];S.slz[i]=SCZ[k]-SFX[k]*SOU[i]+SFZ[k]*SOV[i];S.slf[i]=SFF[k]+(S.secOwn[k]&&S.sform[k]===3?S.srt[i]:0)}",
    "      else{S.slx[i]=SCX[k]+SFZ[k]*SOU[i]+SFX[k]*SOV[i];S.slz[i]=SCZ[k]-SFX[k]*SOU[i]+SFZ[k]*SOV[i];S.slf[i]=SFF[k]+(S.secOwn[k]&&S.sform[k]===3?S.srt[i]:0);if(S.secOwn[k])vagaLado(i,S.sax[k],S.saz[k]);else vagaLado(i,S.ax,S.az)}")

# a vaga trazida para o lado da âncora conta como empurrada (com a âncora parada, as que se encavalam vão para o lugar livre mais perto)
rep("SPU[i]=S.shs[i]<0&&pushOut(S.slx,S.slz,i,.3,-2)>=0?1:0","{const po=S.shs[i]<0&&pushOut(S.slx,S.slz,i,.3,-2)>=0;SPU[i]=po||PJF[i]?1:0}")

# --- as vagas distribuídas pela frente de agora (no giro, cada um fica com a sua)
rep("S.reslot=function(){const n=S.nSec,f=S.gf,F=fwd(f)","S.reslot=function(){const n=S.nSec,f=GFW?GFC:S.gf,F=fwd(f)")
rep("if(S.secOwn[k]){const sf=S.sform[k];if(sf===3)secSquare(k);else secAssign(k,S.secf[k],sf?sf===2:col)}",
    "if(S.secOwn[k]){const sf=S.sform[k];if(sf===3)secSquare(k);else secAssign(k,SFW[k]?SFC[k]:S.secf[k],sf?sf===2:col)}")

# --- a ordem: giro (linha), curva pela cabeça (coluna que segue o rastro) ou, na meia-volta, como antes
rep("if(Math.abs(wrap(f-S.gf))>.7){const q=frenteEm(f,-1,x,z);if(q){S.ax=q[0];S.az=q[1];APn[16]=0;TRR[16]=1}}S.gx=x;S.gz=z;S.gf=f;",
    "{const dg=Math.abs(wrap(f-(GFW?GFC:S.gf))),tv=Math.atan2(x-S.ax,z-S.az),ct=Math.hypot(x-S.ax,z-S.az)<2||Math.abs(wrap(tv-f))<.75;\n"
    "        if(S.form==='linha'&&dg>.05&&dg<=2.6){if(!GFW){GFW=1;GFC=S.gf}frente(16);GFR=Math.max(3,FR[0]/2)}\n"
    "        else{if(GFW){GFW=0;S.gf=GFC}if(!(S.form==='coluna'&&S.cobra&&ct&&TCC[16]&&dg<=2.6)&&Math.abs(wrap(f-S.gf))>.7){const q=frenteEm(f,-1,x,z);if(q){S.ax=q[0];S.az=q[1];APn[16]=0;TRR[16]=1}}}}S.gx=x;S.gz=z;S.gf=f;")
rep("if(!era||Math.abs(wrap(f-f0))>.7){const q=frenteEm(f,s,x,z);if(q){S.sax[s]=q[0];S.saz[s]=q[1];APn[s]=0;TRR[s]=1}}S.secx[s]=x;S.secz[s]=z;S.secf[s]=f}S.reslot();",
    "{const dg=Math.abs(wrap(f-(SFW[s]?SFC[s]:f0))),tv=Math.atan2(x-S.sax[s],z-S.saz[s]),ct=Math.hypot(x-S.sax[s],z-S.saz[s])<2||Math.abs(wrap(tv-f))<.75,col=S.sform[s]===2||(S.sform[s]===0&&S.form==='coluna');\n"
    "        if(era&&secLinha(s)&&dg>.05&&dg<=2.6){if(!SFW[s]){SFW[s]=1;SFC[s]=f0}frente(s);SFR[s]=Math.max(3,FR[0]/2)}\n"
    "        else{if(SFW[s]){SFW[s]=0}if(!era||!(col&&S.cobra&&ct&&TCC[s]&&dg<=2.6)&&Math.abs(wrap(f-f0))>.7){const q=frenteEm(f,s,x,z);if(q){S.sax[s]=q[0];S.saz[s]=q[1];APn[s]=0;TRR[s]=1}}}}S.secx[s]=x;S.secz[s]=z;S.secf[s]=f}S.reslot();")
# virar no lugar (o botão de girar): a linha gira
rep("S.turn=function(d){if(S.man>=0){S.slf[S.man]=wrap(S.slf[S.man]+d);return}if(S.sel<0)S.gf=wrap(S.gf+d);else{ownSec(S.sel);S.secf[S.sel]=wrap(S.secf[S.sel]+d)}S.reslot()}",
    "S.turn=function(d){if(S.man>=0){S.slf[S.man]=wrap(S.slf[S.man]+d);return}if(S.sel<0){if(S.form==='linha'&&Math.abs(d)<=2.6){if(!GFW){GFW=1;GFC=S.gf}frente(16);GFR=Math.max(3,FR[0]/2)}else if(GFW){GFW=0;S.gf=GFC}S.gf=wrap(S.gf+d)}\n"
    "    else{const s=S.sel,era=S.secOwn[s];ownSec(s);if(era&&secLinha(s)&&Math.abs(d)<=2.6){if(!SFW[s]){SFW[s]=1;SFC[s]=S.secf[s]}frente(s);SFR[s]=Math.max(3,FR[0]/2)}else SFW[s]=0;S.secf[s]=wrap(S.secf[s]+d)}S.reslot()}")

rep("function anchors(dt){let n=0,ok=0;","function anchors(dt){giro(dt);let n=0,ok=0;")

# --- quem espera a vaga (v100): na coluna que segue o rastro (como no desfile), a vaga anda ao longo do rastro, não no rumo da âncora
# (na curva da coluna, quem está no trecho de antes da curva esperava a vaga à toa, parando e andando)
rep("if(SDA[i]){hx=Math.sin(S.slf[i]);hz=Math.cos(S.slf[i]);V=vs+DFv[a]}else if(vs>.2){hx=vx/vs;hz=vz/vs;V=vs}",
    "if(SDA[i]||rastroDe(i)){hx=Math.sin(S.slf[i]);hz=Math.cos(S.slf[i]);V=vs+(SDA[i]?DFv[a]:0)}else if(vs>.2){hx=vx/vs;hz=vz/vs;V=vs}")
# e na coluna que segue o rastro cada um olha para onde o rastro vai (antes, na curva, olhava para o rumo da cabeça e andava de lado)
rep("if((ow?S.str[ks]:S.atr)&&!(S.sal[i]>0)){const hd=ow?S.shd[ks]:S.ahd,of=Math.abs(wrap(hd-S.slf[i]));",
    "if((ow?S.str[ks]:S.atr)&&!(S.sal[i]>0)&&!SDA[i]&&!rastroDe(i)){const hd=ow?S.shd[ks]:S.ahd,of=Math.abs(wrap(hd-S.slf[i]));")

# --- ultrapassar
rep("  function trafego(i,ux,uz,stp,dt){",
    "  // v101: TRD: a distância até o alvo de quem está andando (para saber se o alvo fica além do colega da frente)\n"
    "  let TRD=0;\n"
    "  function livreGente(x,z,i,j){for(let k=0;k<S.nS;k++){if(k===i||k===j||S.ss[k]>=S_PIN)continue;const dx=S.sx[k]-x;if(dx>.45||dx<-.45)continue;const dz=S.sz[k]-z;if(dx*dx+dz*dz<.2)return false}return true}\n"
    "  function trafego(i,ux,uz,stp,dt){")
rep("          if(asd<.4){const f=fr-.52+vf*dt;if(f<stp){const e=f>0?f/Math.max(stp,1e-4):0;if(e<esc){esc=e;if(e<.5)espera=1}}}}",
    "          if(asd<.4){const f=fr-.52+vf*dt;if(f<stp){\n"
    "            // v101: ULTRAPASSAR: ele anda bem mais devagar do que eu quero e o meu alvo fica além dele: passo pelo lado que tiver lugar\n"
    "            if(TRD>fr+1.2&&!SDA[i]&&vf<stp/dt*.7){let s=sd>0?-1:1;const bx=xi+ux*Math.min(fr,1),bz=zi+uz*Math.min(fr,1);\n"
    "              if(!trafLivre(bx+px*s*.6,bz+pz*s*.6)||!livreGente(bx+px*s*.6,bz+pz*s*.6,i,j)){s=-s;if(!trafLivre(bx+px*s*.6,bz+pz*s*.6)||!livreGente(bx+px*s*.6,bz+pz*s*.6,i,j))s=0}\n"
    "              if(s){lat+=s*(1.35-fr)*(.6-asd)*2.6;continue}}\n"
    "            const e=f>0?f/Math.max(stp,1e-4):0;if(e<esc){esc=e;if(e<.5)espera=1}}}}")
rep("TUX=dx/d;TUZ=dz/d;TESP=0;SYL[i]=0;if(S.iaOn&&d>.35&&!carry&&st!==S_DRAG&&!S.sin[i]&&S.shs[i]<0){TE=trafego(i,dx/d,dz/d,stp,dt);stp*=TE}",
    "TUX=dx/d;TUZ=dz/d;TESP=0;SYL[i]=0;if(S.iaOn&&d>.35&&!carry&&st!==S_DRAG&&!S.sin[i]&&S.shs[i]<0){TRD=d;TE=trafego(i,dx/d,dz/d,stp,dt);stp*=TE}")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s)
print('p101_sim: ok')
