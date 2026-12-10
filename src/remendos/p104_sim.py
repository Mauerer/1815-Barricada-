# v104: roda o p103_sim.py e aplica por cima A DEFESA DE HOUGOUMONT, PARTE 1 (o tiro, os infectados, os canhões, as passagens).
# 1) NINGUÉM ATIRA POR CIMA DE MURO (a regra do jogo: só pelas frestas das janelas). Em Hougoumont (S.fogoLos) a linha de tiro é
#    barrada pelos prédios (como antes) e também pelos muros e sebes com 1,5 m ou mais; cercas, muretas, balaustradas e as
#    barricadas dos pioneiros não barram (por cima delas se atira). Quem está numa janela atira de dentro da própria casa (a parede
#    dela não conta). Quem mira num infectado que, na hora do tiro, passou para trás de um muro ou de uma casa abaixa a arma
#    carregada e procura outro. E ninguém dá baionetada através de muro. Antes, nas 3 primeiras ondas, quase todos os tiros dos
#    soldados do pátio passavam por cima do muro, nos infectados do lado de fora.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p103_sim.py'): sys.exit('p104_sim: o p103_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p104_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# 1) a linha de tiro
rep("""  // v82: em Hougoumont (S.fogoLos) não se atira através das casas e dos celeiros (por cima de muro, sebe, cerca e barricada, sim)
  function fogoBarrado(x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,d=Math.sqrt(dx*dx+dz*dz);if(d<2)return false;const n=Math.ceil(d/.5);
    for(let k=1;k<n;k++){const t=k/n,x=x0+dx*t,z=z0+dz*t,gx=Math.floor((x-O0)/OC),gz=Math.floor((z-O0)/OC);if(gx<0||gz<0||gx>=ON||gz>=ON)continue;const L=ogrid[gz*ON+gx];if(!L)continue;
      for(let q=0;q<L.length;q++){const b=obst[L[q]];if(b.r!==undefined)continue;const m=b.hx<b.hz?b.hx:b.hz;if(m<1)continue;""",
"""  // v82: em Hougoumont (S.fogoLos) não se atira através das casas e dos celeiros. v104: nem por cima de muro ou sebe de 1,5 m ou
  // mais (só pelas frestas das janelas); por cima de cerca, mureta, balaustrada e barricada, sim. FB_IGN: o obstáculo da casa de
  // quem atira (de uma janela, a parede da própria casa não conta)
  let FB_IGN=-1;
  function fogoBarrado(x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,d=Math.sqrt(dx*dx+dz*dz);if(d<2)return false;const n=Math.ceil(d/.5);
    for(let k=1;k<n;k++){const t=k/n,x=x0+dx*t,z=z0+dz*t,gx=Math.floor((x-O0)/OC),gz=Math.floor((z-O0)/OC);if(gx<0||gz<0||gx>=ON||gz>=ON)continue;const L=ogrid[gz*ON+gx];if(!L)continue;
      for(let q=0;q<L.length;q++){const b=obst[L[q]];if(b.r!==undefined||L[q]===FB_IGN)continue;const m=b.hx<b.hz?b.hx:b.hz;
        if(m<1){const M=b.hx<b.hz?b.hz:b.hx;if(M<.6||(b.hx===1.55&&(b.hz===.5||b.hz===.45))||(b.h>0?b.h:1.6)<1.5)continue}""")
# quem pensa (o soldado i): a parede da casa em que ele está não barra o tiro dele
rep("""      S.sth[i]-=dt;
      if(S.sth[i]<=0){S.sth[i]=.28+rnd()*.22;const zi=nearestZ(S.sx[i],S.sz[i],C.reach,S.sf[i],PI);
        if(zi>=0){""",
"""      S.sth[i]-=dt;{const hq=S.sin[i]?S.H[S.sin[i]-1]:null;FB_IGN=hq&&hq.ob>=0?hq.ob:-1}
      if(S.sth[i]<=0){S.sth[i]=.28+rnd()*.22;let zi=nearestZ(S.sx[i],S.sz[i],C.reach,S.sf[i],PI);if(zi>=0&&S.fogoLos&&muroPerto(S.sx[i],S.sz[i],S.zx[zi],S.zz[zi]))zi=-1;
        if(zi>=0){""")
# na hora do tiro: o alvo passou para trás de um muro ou de uma casa? abaixa a arma carregada e pensa de novo
rep("""      else if(s2===S_AIM){S.st[i]+=dt;const zi=S.stg[i];if(zi<0||S.zs[zi]>=Z_DYING){S.ss[i]=S_FORM;S.sth[i]=0;continue}const ex=S.zx[zi]-S.sx[i],ez=S.zz[zi]-S.sz[i];S.sf[i]+=wrap(Math.atan2(ex,ez)-S.sf[i])*Math.min(1,dt*7);
        if(S.st[i]>(C.gun===2?.6:.85)+S.sph[i]%.3){""",
"""      else if(s2===S_AIM){S.st[i]+=dt;const zi=S.stg[i];if(zi<0||S.zs[zi]>=Z_DYING){S.ss[i]=S_FORM;S.sth[i]=0;continue}const ex=S.zx[zi]-S.sx[i],ez=S.zz[zi]-S.sz[i];S.sf[i]+=wrap(Math.atan2(ex,ez)-S.sf[i])*Math.min(1,dt*7);
        if(S.st[i]>(C.gun===2?.6:.85)+S.sph[i]%.3){if(S.fogoLos&&fogoBarrado(S.sx[i],S.sz[i],S.zx[zi],S.zz[zi])){S.ss[i]=S_FORM;S.sth[i]=0;S.stg[i]=-1;S.nBarr=(S.nBarr||0)+1;continue}""")
# os canhões e a contagem do fogo por fileiras não estão em casa nenhuma
rep("function gunsStep(dt){for(let g=0;g<S.guns.length;g++){","function gunsStep(dt){FB_IGN=-1;for(let g=0;g<S.guns.length;g++){")
rep("      if(conta){const F=fwd(f);let lo=1e9,hi=-1e9,n=0,m=0,dm=99;","      if(conta){FB_IGN=-1;const F=fwd(f);let lo=1e9,hi=-1e9,n=0,m=0,dm=99;")
# baionetada através de muro: entre os dois há muro, sebe ou parede de casa (com 1,2 m ou mais; cerca, mureta e barricada, não)?
rep("  S.fogoBarrado=fogoBarrado;\n",
"""  S.fogoBarrado=fogoBarrado;
  function muroPerto(x0,z0,x1,z1){for(let k=1;k<6;k++){const x=x0+(x1-x0)*k/6,z=z0+(z1-z0)*k/6,gx=Math.floor((x-O0)/OC),gz=Math.floor((z-O0)/OC);if(gx<0||gz<0||gx>=ON||gz>=ON)continue;const L=ogrid[gz*ON+gx];if(!L)continue;
      for(let q=0;q<L.length;q++){const b=obst[L[q]];if(b.r!==undefined||L[q]===FB_IGN)continue;const M=b.hx<b.hz?b.hz:b.hx;if(M<.6||(b.hx===1.55&&(b.hz===.5||b.hz===.45))||(b.h>0?b.h:1.6)<1.2)continue;
        const ex=x-b.x,ez=z-b.z;if(Math.abs(ex)>b.R||Math.abs(ez)>b.R)continue;if(Math.abs(ex*b.c-ez*b.s)<b.hx&&Math.abs(ex*b.s+ez*b.c)<b.hz)return true}}return false}
  S.muroPerto=muroPerto;
""")
# 2) OS INFECTADOS ACHAM AS ENTRADAS. Em Hougoumont, quem persegue um homem do outro lado de um muro ficava a forçar o muro para
#    sempre quando a volta era longa (o caminho só valia até 2x a distância + 50 m). Agora: forçar o muro é para quem tem companhia
#    no mesmo trecho (o monte que sobe); sozinho ou em dois, desiste em 4,5 a 7,5 s; num monte pequeno que não cresce, em uns 15 a
#    25 s; e então vai pelo caminho, por longo que seja, até a entrada (o portão norte ou a brecha da sebe), por até 70 a 90 s,
#    sem largar a caça (vê os homens a até 90 m); vendo o alvo a menos de 20 m com o caminho livre, volta a ir direto. Anda até a
#    célula mais adiante do caminho que ele vê (sem cortar a quina do muro)
rep("const ZMB=S.zmb=new Int32Array(MAXZ).fill(-1),ZPL=S.zpl=F32(MAXZ),PIL=new Map();",
    "const ZMB=S.zmb=new Int32Array(MAXZ).fill(-1),ZPL=S.zpl=F32(MAXZ),PIL=new Map(),ZPN=S.zpn=new Uint8Array(MAXZ),ZRT=S.zrt=F32(MAXZ),ZPT=S.zpt=F32(MAXZ);")
rep("function pilha(dt){const M=new Map();for(let i=0;i<S.nZ;i++){ZPL[i]=0;",
    "function pilha(dt){const M=new Map();for(let i=0;i<S.nZ;i++){ZPL[i]=0;ZPN[i]=0;")
rep("M.forEach(function(q,key){const n=q.length/2,b0=obst[Math.floor(key/64)],h=(b0&&b0.h)||1.9,need=Math.max(3,Math.min(10,Math.round(h*2.6-.4))),deg=(h-.35)/Math.max(1,need-2);if(n<3){PIL.delete(key);return}",
    "M.forEach(function(q,key){const n=q.length/2,b0=obst[Math.floor(key/64)],h=(b0&&b0.h)||1.9,need=Math.max(3,Math.min(10,Math.round(h*2.6-.4))),deg=(h-.35)/Math.max(1,need-2);for(let k=0;k<n;k++)ZPN[q[k*2]]=Math.min(255,n);if(n<3){PIL.delete(key);return}")
rep("if(S.zmb){S.zmb[i]=-1;S.zpl[i]=0}","if(S.zmb){S.zmb[i]=-1;S.zpl[i]=0;S.zrt[i]=0;S.zpt[i]=0;S.zpn[i]=0}")
# a vista de quem dá a volta
rep("const sight=st===Z_EAT?11:st===Z_CHASE?34:24;","const sight=st===Z_EAT?11:st===Z_CHASE?(S.fogoLos&&ZRT[i]>0?90:34):24;")
# o caminho: quem desistiu do muro vai por ele, por longo que seja
rep("""          if(e2>16&&!navLos(zx,zz,tx,tz,0)){const q=navLado(zx,zz,zF),f0=q>=0?zF[q]:65535;
            // há caminho, e não é um despropósito diante da distância em linha reta: vai por ele (senão fica a forçar o muro)
            if(f0<65535&&f0>0&&f0*NC<=Math.sqrt(e2)*2+50){""",
"""          const volta=S.fogoLos&&ZRT[i]>0,vl=(e2>16||volta)&&!navLos(zx,zz,tx,tz,0);if(volta&&!vl&&e2<400)ZRT[i]=0;
          if(vl){const q=navLado(zx,zz,zF),f0=q>=0?zF[q]:65535;
            // há caminho, e não é um despropósito diante da distância em linha reta: vai por ele (senão fica a forçar o muro). v104: em
            // Hougoumont, quem desistiu do muro (volta) vai por ele por longo que seja
            if(f0<65535&&f0>0&&(volta||f0*NC<=Math.sqrt(e2)*2+50)){""")
rep("if(f0<65535&&f0>0&&(volta||f0*NC<=Math.sqrt(e2)*2+50)){const c=zDesce(q);","if(f0<65535&&f0>0&&(volta||f0*NC<=Math.sqrt(e2)*2+50)){const c=volta?zDesceV(q,zx,zz):zDesce(q);")
# a descida mais longa que ele vê (até 5 passos de célula), para não cortar a quina do muro
rep("  S.zCampo=function(x,z){","""  function zDesceV(q,x,z){let c=q,cf=zF[q],v=-1;for(let st=0;st<ZDS+2;st++){let b=-1,bf=cf;const cx=c%NN,cz=(c/NN)|0;for(let k=0;k<8;k++){const xx=cx+NVX[k],zz=cz+NVZ[k];if(xx<0||zz<0||xx>=NN||zz>=NN)continue;const pp=zz*NN+xx,w=nav[pp];if(w!==0&&w!==3)continue;
        if(k>=4){const a=nav[cz*NN+xx],b2=nav[zz*NN+cx];if((a!==0&&a!==3)||(b2!==0&&b2!==3))continue}if(zF[pp]<bf){bf=zF[pp];b=pp}}if(b<0)break;c=b;cf=bf;if(navLos(x,z,ncx(c),ncz(c),0))v=c;else if(v>=0)break}return v>=0?v:zDesce(q)}
  S.zCampo=function(x,z){""")
# a paciência no muro
rep("const zh2=S.zin[i]?S.H[S.zin[i]-1]:null,hb=pushOut(S.zx,S.zz,i,.3,zh2?zh2.ob:-2);ZMB[i]=zh2?-1:hb;",
    """const zh2=S.zin[i]?S.H[S.zin[i]-1]:null,hb=pushOut(S.zx,S.zz,i,.3,zh2?zh2.ob:-2);ZMB[i]=zh2?-1:hb;
      if(S.fogoLos&&!zh2){if(ZRT[i]>0)ZRT[i]-=dt;if(hb>=0&&(s2===Z_CHASE||s2===Z_WALK)&&ZRT[i]<=0){const Bh=obst[hb],nh=ZPN[i],hh=(Bh&&Bh.h)||1.9,need=Math.max(3,Math.min(10,Math.round(hh*2.6-.4)));
          ZPT[i]+=dt*(nh>=need?0:nh>=3?.3:1);if(ZPT[i]>4.5+((i*.618)%1)*3){ZPT[i]=0;ZRT[i]=70+rnd()*20;S.znt[i]=0;S.zdt[i]=0}}else if(ZPT[i]>0)ZPT[i]=Math.max(0,ZPT[i]-dt*.5)}""")
rep("pr=s2===Z_CHASE&&mp>=.28&&mp<.8&&Math.max(Bp.hx,Bp.hz)>=2&&!(Bp.hx===1.55&&(Bp.hz===.5||Bp.hz===.45))&&",
    "pr=s2===Z_CHASE&&!(S.fogoLos&&ZRT[i]>0)&&mp>=.28&&mp<.8&&Math.max(Bp.hx,Bp.hz)>=2&&!(Bp.hx===1.55&&(Bp.hz===.5||Bp.hz===.45))&&")
# 3) QUEM ESTÁ NO ANDAR DE CIMA atira por cima do muro baixo (o tiro de cima para baixo): a linha de tiro sai a 3,7 m (a janela de
#    cima) e desce até o peito do infectado (1,2 m); muro ou sebe só barram onde são mais altos do que ela. No chão (e no canhão),
#    como antes: muro ou sebe de 1,5 m ou mais barram sempre
rep("  let FB_IGN=-1;\n","  let FB_IGN=-1,FB_H=1.45;\n")
rep("        if(m<1){const M=b.hx<b.hz?b.hz:b.hx;if(M<.6||(b.hx===1.55&&(b.hz===.5||b.hz===.45))||(b.h>0?b.h:1.6)<1.5)continue}",
    "        if(m<1){const M=b.hx<b.hz?b.hz:b.hx,bh=b.h>0?b.h:1.6;if(M<.6||(b.hx===1.55&&(b.hz===.5||b.hz===.45))||bh<1.5||(FB_H>2&&bh<FB_H+(1.2-FB_H)*t))continue}")
rep("{const hq=S.sin[i]?S.H[S.sin[i]-1]:null;FB_IGN=hq&&hq.ob>=0?hq.ob:-1}","{const hq=S.sin[i]?S.H[S.sin[i]-1]:null;FB_IGN=hq&&hq.ob>=0?hq.ob:-1;FB_H=hq&&S.sup[i]>=1?3.7:1.45}")
rep("function gunsStep(dt){FB_IGN=-1;","function gunsStep(dt){FB_IGN=-1;FB_H=1.45;")
rep("      if(conta){FB_IGN=-1;","      if(conta){FB_IGN=-1;FB_H=1.45;")
# quem dá a volta atrás de um homem que está numa casa também vai pelo caminho (antes, a procura da porta apagava o desvio a cada
# quadro e ele ficava encostado no muro); e quem dá a volta não procura a quina do obstáculo (o caminho já o leva)
rep("if(a!==b){S.zdt[i]=0;if(a>0)","if(a!==b){if(!(S.fogoLos&&ZRT[i]>0&&!a))S.zdt[i]=0;if(a>0)")
rep("if(hb>=0&&S.zdt[i]<=0&&!zh2){const Bp=obst[hb]","if(hb>=0&&S.zdt[i]<=0&&!zh2&&!(S.fogoLos&&ZRT[i]>0)){const Bp=obst[hb]")
# 4) AS SETEIRAS. Os muros com seteiras (em Hougoumont, o muro de tijolo do sul do jardim) trazem a lista delas (o cenário: set =
#    [x ao longo do pedaço, altura]). Cada seteira tem um posto de cada lado do muro, a 66 cm do meio dele, virado para o outro lado.
#    Quem está num posto (até 50 cm ao lado da seteira, até 1,15 m do meio do muro) atira através daquele pedaço de muro, num leque
#    de uns 50 graus para cada lado da perpendicular. A sebe que fica a menos de 4,5 m de quem atira não barra (folhagem: o cano
#    passa por ela); mais longe, sim. Ocupar as seteiras: o pelotão escolhido (ou o homem escolhido) vai para as livres mais perto
#    do ponto tocado (até 16 m), do lado do muro em que a maioria está; uma ordem de andar ao pelotão tira-os de lá
rep("        if(m<1){const M=b.hx<b.hz?b.hz:b.hx,bh=b.h>0?b.h:1.6;if(M<.6||",
    "        if(b.sebe&&t*d<4.5)continue;if(b.set&&naSeteira(b,x0,z0,dx/d,dz/d))continue;\n        if(m<1){const M=b.hx<b.hz?b.hz:b.hx,bh=b.h>0?b.h:1.6;if(M<.6||")
rep("  S.muroPerto=muroPerto;\n","""  S.muroPerto=muroPerto;
  function naSeteira(b,x0,z0,ux,uz){const ex=x0-b.x,ez=z0-b.z,lz=ex*b.s+ez*b.c;if(Math.abs(lz)>b.hz+.85||Math.abs(lz)<b.hz)return false;const dn=ux*b.s+uz*b.c;if(dn*lz>=0||Math.abs(dn)<.64)return false;
    const lx=ex*b.c-ez*b.s;for(let j=0;j<b.set.length;j++)if(Math.abs(lx-b.set[j][0])<.5)return true;return false}
  const SPX=[],SPZ=[],SPF=[],SPB=[],SPL=[];S.sspt=new Int16Array(MAXS).fill(-1);
  function setFaz(){SPX.length=SPZ.length=SPF.length=SPB.length=SPL.length=0;for(let k=0;k<obst.length;k++){const b=obst[k];if(!b.set||Math.abs(b.x)>1e6)continue;const c=Math.cos(b.ry||0),s=Math.sin(b.ry||0);
      for(let j=0;j<b.set.length;j++){const lx=b.set[j][0];if(Math.abs(lx)>b.hx-.35)continue;for(const sd of [-1,1]){const lz=sd*(b.hz+.36);SPX.push(b.x+c*lx+s*lz);SPZ.push(b.z-s*lx+c*lz);SPF.push(Math.atan2(-sd*s,-sd*c));SPB.push(k);SPL.push(sd)}}}S.nSet=SPX.length}
  setFaz();S.setPostos=function(){const R=[];for(let k=0;k<SPX.length;k++)R.push([SPX[k],SPZ[k],SPF[k],SPB[k],SPL[k]]);return R};
  S.seteiraPerto=function(x,z,r){let b=-1,bd=(r||3)*(r||3);for(let k=0;k<SPX.length;k++){const e=(SPX[k]-x)*(SPX[k]-x)+(SPZ[k]-z)*(SPZ[k]-z);if(e<bd){bd=e;b=k}}return b};
  // os postos do mesmo muro (pedaços na mesma linha) do lado lado, a até r metros de (x, z)
  function setLinha(k0,lado,x,z,r){const b0=obst[SPB[k0]],L=[];for(let k=0;k<SPX.length;k++){const b=obst[SPB[k]];if(Math.abs(wrap((b.ry||0)-(b0.ry||0)))>.05||Math.abs((b.x-b0.x)*b0.s+(b.z-b0.z)*b0.c)>.3||SPL[k]!==lado)continue;const e=Math.hypot(SPX[k]-x,SPZ[k]-z);if(e<r)L.push([e,k])}L.sort(function(a,b){return a[0]-b[0]});return L}
  const nasSet=function(i){return S.sspt[i]>=0&&up(i)&&S.sown[i]&&Math.abs(S.slx[i]-SPX[S.sspt[i]])<.05&&Math.abs(S.slz[i]-SPZ[S.sspt[i]])<.05};
  S.seteiraN=function(x,z){const k0=S.seteiraPerto(x,z,4);if(k0<0)return 0;let n=0;for(let i=0;i<S.nS;i++){if(!nasSet(i))continue;if(S.sel>=0&&S.man<0&&S.sec[i]!==S.sel)continue;if(S.man>=0&&i!==S.man)continue;if(Math.hypot(SPX[S.sspt[i]]-x,SPZ[S.sspt[i]]-z)<20)n++}return n};
  S.seteiraSai=function(x,z){let n=0;for(let i=0;i<S.nS;i++){if(!nasSet(i))continue;if(S.sel>=0&&S.man<0&&S.sec[i]!==S.sel)continue;if(S.man>=0&&i!==S.man)continue;if(Math.hypot(SPX[S.sspt[i]]-x,SPZ[S.sspt[i]]-z)>=20)continue;S.sspt[i]=-1;S.sown[i]=0;n++}if(n)S.reslot();return n};
  S.seteiraOcupa=function(x,z,fil){const k0=S.seteiraPerto(x,z,4);if(k0<0)return 0;const L=[];
    if(S.man>=0){const i=S.man;if(up(i)&&!S.sdrv[i]&&!S.sbrd[i]&&S.shs[i]<0&&S.ss[i]<S_PIN)L.push(i)}
    else for(let i=0;i<S.nS;i++){const k=S.kind[i];if(!up(i)||S.sdrv[i]||S.sbrd[i]||S.shs[i]>=0||S.ss[i]>=S_PIN||(k!==K_FUZ&&k!==K_SGT)||nasSet(i)||(fil&&!fil(i)))continue;if(S.sel>=0?S.sec[i]!==S.sel:S.sown[i])continue;L.push(i)}
    if(!L.length)return 0;const b0=obst[SPB[k0]];let sd=0;for(const i of L)sd+=((S.sx[i]-b0.x)*b0.s+(S.sz[i]-b0.z)*b0.c)<0?-1:1;const lado=sd<0?-1:1;
    const usado=new Uint8Array(SPX.length);for(let i=0;i<S.nS;i++)if(nasSet(i))usado[S.sspt[i]]=1;
    const P=setLinha(k0,lado,x,z,16).filter(function(q){return !usado[q[1]]}),toma=new Uint8Array(L.length);let n=0;
    for(const q of P){const k=q[1];let bi=-1,bd=1e9;for(let a=0;a<L.length;a++){if(toma[a])continue;const i=L[a],e=(S.sx[i]-SPX[k])*(S.sx[i]-SPX[k])+(S.sz[i]-SPZ[k])*(S.sz[i]-SPZ[k]);if(e<bd){bd=e;bi=a}}if(bi<0)break;toma[bi]=1;const i=L[bi];
      S.sown[i]=1;S.slx[i]=SPX[k];S.slz[i]=SPZ[k];S.slf[i]=SPF[k];S.sspt[i]=k;S.satk[i]=-1;S.sbk[i]=-1;if(S.ss[i]===S_BUILD)S.ss[i]=S_FORM;n++}
    if(n)S.reslot();return n};
""")
# a lista refaz-se quando a janela do mundo anda (os obstáculos são outros)
rep("for(let i=0;i<ogrid.length;i++)ogrid[i]=null;for(let k=0;k<obst.length;k++)oAdd(k);S.spn.fill(0);","for(let i=0;i<ogrid.length;i++)ogrid[i]=null;for(let k=0;k<obst.length;k++)oAdd(k);setFaz();S.spn.fill(0);")
# a ordem de andar ao pelotão (ou ao homem) tira-os das seteiras
rep("else{const s=S.sel,era=S.secOwn[s];ownSec(s);S.secOwn[s]=1;S.secSolto[s]=1;","else{const s=S.sel,era=S.secOwn[s];for(let i=0;i<S.nS;i++)if(S.sspt[i]>=0&&S.sec[i]===s){S.sspt[i]=-1;S.sown[i]=0}ownSec(s);S.secOwn[s]=1;S.secSolto[s]=1;")
rep("if(S.man>=0&&up(S.man)){const i=S.man;S.satk[i]=-1;if(f===undefined)","if(S.man>=0&&up(S.man)){const i=S.man;S.satk[i]=-1;S.sspt[i]=-1;if(f===undefined)")
# quem persegue um artilheiro (ou outra gente que não é soldado) ou uma carroça também vai pelo caminho (antes, só quem perseguia
# soldado: os que viam a guarnição de uma peça do outro lado do muro ficavam encostados nele)
rep("if(S.navOn&&!S.zin[i]&&((s2===Z_CHASE&&S.ztg[i]>=0)||(s2===Z_WALK&&S.zsur[i])))","if(S.navOn&&!S.zin[i]&&((s2===Z_CHASE&&(S.ztg[i]>=0||S.fogoLos))||(s2===Z_WALK&&S.zsur[i])))")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s)
print('p104_sim: ok')
