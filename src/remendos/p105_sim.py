# v105: roda o p104_sim.py e aplica por cima A ESCALADA DOS INFECTADOS E OS PRÉDIOS COMO CASAS (a simulação).
# 1) MAIS MONTES, MAIS ESCALADA. Na v104 quase ninguém subia: o monte pedia muita gente (6 no muro do jardim, 7 na sebe alta),
#    quem estava sozinho desistia em segundos e os de um mesmo muro ficavam espalhados. Agora:
#    - o monte pede menos corpos: 3 até 1,5 m, 4 no muro de 2 a 2,4 m, 5 na sebe alta de 2,9 m, 6 nos muros de pedra de 3 m;
#    - quanto maior o monte, mais depressa sobem (com o dobro da gente, num pouco mais da metade do tempo); escorregam menos;
#    - quem empurra um muro sozinho ou em dois vai para o monte maior do mesmo muro, a até 10 m (do mesmo lado);
#    - em Hougoumont, a paciência: sozinho, 8 a 12 s; em dois, o dobro; num monte que ainda não chega para subir, mais de um minuto;
#      no monte que já sobe, não desiste; e força o muro quem vê o alvo a até 22 m (antes, 14);
#    - quem passa por cima fica 1,2 a 1,7 s subindo (as mãos no alto, o corpo por cima, a queda do outro lado) antes de seguir:
#      o desenho mostra a escalada inteira (o acontecimento 51 leva a altura do muro e o tempo).
# 2) JANELAS-SETEIRA nas casas (set: 1, as frestas dos celeiros e da capela): são postos para atirar, mas não são vãos por onde se
#    entra (os infectados não as quebram).
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p104_sim.py'): sys.exit('p105_sim: o p104_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p105_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# quantos corpos o monte pede para a altura h
rep("const ZMB=S.zmb=new Int32Array(MAXZ).fill(-1),",
    "const pNeed=function(h){return Math.max(3,Math.min(8,Math.round(h*1.75+.3)))},ZSB=S.zsb=F32(MAXZ);S.obstArr=obst;\n  const ZMB=S.zmb=new Int32Array(MAXZ).fill(-1),")
rep("need=Math.max(3,Math.min(10,Math.round(h*2.6-.4)))","need=pNeed(h)")
rep("need=Math.max(3,Math.min(10,Math.round(hh*2.6-.4)))","need=pNeed(hh)")
# o monte maior sobe mais depressa
rep("if(n<need){PIL.delete(key);return}const t=(PIL.get(key)||0)+dt;if(t<2.2+h*.3){PIL.set(key,t);return}PIL.set(key,0);",
    "if(n<need){PIL.delete(key);return}const t=(PIL.get(key)||0)+dt;if(t<(1.6+h*.25)*Math.max(.4,Math.min(1,need/n))){PIL.set(key,t);return}PIL.set(key,0);")
# escorregam menos (e quebram menos o pescoço)
rep("if(rnd()<Math.min(.45,.08+.11*h)){","if(rnd()<Math.min(.3,.05+.075*h)){")
rep("if(h>1.6&&rnd()<.125)killZ(i,1);else{S.zs[i]=Z_HIT;S.zt[i]=-.8}return}","if(h>1.6&&rnd()<.08)killZ(i,1);else{S.zs[i]=Z_HIT;S.zt[i]=-.8}return}")
# quem passa: virado para onde vai, fica um tempo subindo; o acontecimento leva a altura do muro, o tempo e o rumo
rep("{const h0=ZPL[i];ZPL[i]=0;ZMB[i]=-1;S.zdt[i]=0;S.events.push([51,S.zx[i],S.zz[i],i,ex+b.x,ez+b.z,h0])}})}",
    "{const h0=ZPL[i],sx=ex+b.x,sz=ez+b.z,du=.9+h*.25;ZPL[i]=0;ZMB[i]=-1;S.zdt[i]=0;S.zf[i]=Math.atan2(S.zx[i]-sx,S.zz[i]-sz);ZSB[i]=du;S.events.push([51,S.zx[i],S.zz[i],i,sx,sz,h0,+h.toFixed(2),+du.toFixed(2),+S.zf[i].toFixed(3)])}})}")
rep("      if(st===Z_HIT){S.zt[i]+=dt;const F=fwd(S.zf[i]);","      if(ZSB[i]>0&&st<Z_DYING){ZSB[i]-=dt;continue}\n      if(st===Z_HIT){S.zt[i]+=dt;const F=fwd(S.zf[i]);")
rep("S.zgT[i]=0;S.zgD[i]=0;","S.zgT[i]=0;S.zgD[i]=0;if(S.zsb)S.zsb[i]=0;")
# o ajuntamento: os de um trecho com menos gente vão para o monte maior do mesmo muro e do mesmo lado, a até dois trechos (10 m)
rep("    PIL.forEach(function(v,k){if(!M.has(k))PIL.delete(k)});\n",
    """    PIL.forEach(function(v,k){if(!M.has(k))PIL.delete(k)});
    {const B=new Map();M.forEach(function(q,key){const k2=Math.floor(key/64)*2+(key&1),n=q.length/2,o=B.get(k2);if(!o||n>o[1])B.set(k2,[(key%64)>>1,n])});
      M.forEach(function(q,key){const hb=Math.floor(key/64),sd=key&1,bin=(key%64)>>1,n=q.length/2,o=B.get(hb*2+sd);if(!o||o[0]===bin||o[1]<Math.max(2,n+1)||Math.abs(o[0]-bin)>2||n>2)return;
        const b=obst[hb],fz=b.hz<=b.hx,m=fz?b.hz:b.hx,L=fz?b.hx:b.hz,la=o[0]*5+2.5-L,lt=(sd?1:-1)*(m+.5);let gx,gz;if(fz){gx=b.x+la*b.c+lt*b.s;gz=b.z-la*b.s+lt*b.c}else{gx=b.x+lt*b.c+la*b.s;gz=b.z-lt*b.s+la*b.c}
        for(let k=0;k<n;k++){const i=q[k*2];if(S.fogoLos&&ZRT[i]>0)continue;S.zdx[i]=gx+(rnd()-.5)*1.6;S.zdz[i]=gz+(rnd()-.5)*1.6;S.zdt[i]=1.1}})}
""")
# Hougoumont: mais paciência com o muro
rep("ZPT[i]+=dt*(nh>=need?0:nh>=3?.3:1);if(ZPT[i]>4.5+((i*.618)%1)*3)","ZPT[i]+=dt*(nh>=need?0:nh>=3?.15:nh>=2?.5:1);if(ZPT[i]>8+((i*.618)%1)*4)")
rep("(tx-S.zx[i])*(tx-S.zx[i])+(tz-S.zz[i])*(tz-S.zz[i])<196;","(tx-S.zx[i])*(tx-S.zx[i])+(tz-S.zz[i])*(tz-S.zz[i])<(S.fogoLos?484:196);")
# as janelas-seteira: postos, não vãos
rep("if(!c.ruina&&c.portas.length)(c.janelas||[]).forEach(function(q){if(q.alto||h.jw.length>=20)return;",
    "if(!c.ruina&&c.portas.length)(c.janelas||[]).forEach(function(q){if(q.alto||q.set||h.jw.length>=20)return;")
# 3) MAIS BERRADORES: o teto de berradores vivos ao mesmo tempo passa a ser S.ngrMax (3 se não disserem; Hougoumont põe 6)
rep("S.ngr<3&&rnd()<S.pgr","S.ngr<(S.ngrMax||3)&&rnd()<S.pgr")
# 4) OS ESCALADORES (Hougoumont). Na v104 a maior parte de cada onda andava a volta da fazenda até as entradas e quase ninguém
#    encostava nos muros. Agora a página marca uma parte de cada onda como escaladores (S.zass): eles veem os homens a até 80 m
#    (90 quando já perseguem), vão direto ao muro ou à sebe entre eles e os homens e ficam lá (sozinhos, 25 a 35 s; em dois, quase
#    um minuto; num monte que ainda não sobe, vários minutos) até o monte crescer e subir
rep("const pNeed=function(h){","const ZAS=S.zass=new Uint8Array(MAXZ),pNeed=function(h){")
rep("const sight=st===Z_EAT?11:st===Z_CHASE?(S.fogoLos&&ZRT[i]>0?90:34):24;","const sight=st===Z_EAT?11:st===Z_CHASE?(S.fogoLos&&(ZRT[i]>0||ZAS[i])?90:34):(S.fogoLos&&ZAS[i]?80:24);")
rep("ZPT[i]+=dt*(nh>=need?0:nh>=3?.15:nh>=2?.5:1);","ZPT[i]+=dt*(nh>=need?0:nh>=3?(ZAS[i]?.05:.15):nh>=2?(ZAS[i]?.2:.5):(ZAS[i]?.35:1));")
rep("(tx-S.zx[i])*(tx-S.zx[i])+(tz-S.zz[i])*(tz-S.zz[i])<(S.fogoLos?484:196);","(tx-S.zx[i])*(tx-S.zx[i])+(tz-S.zz[i])*(tz-S.zz[i])<(S.fogoLos?(ZAS[i]?8100:484):196);")
rep("S.zgT[i]=0;S.zgD[i]=0;if(S.zsb)S.zsb[i]=0;","S.zgT[i]=0;S.zgD[i]=0;if(S.zsb){S.zsb[i]=0;S.zass[i]=0}")
# 5) OS PONTOS DE ASSALTO (Hougoumont). Mesmo com os escaladores, cada um forçava o muro no ponto entre ele e o seu alvo: espalhados
#    ao longo de 100 m de muro, de dois em dois, e o monte não se formava (110 subidas em seis ondas, 80 delas na última). Agora a
#    página dá a cada onda alguns pontos de assalto por lado (S.assalto acha o par de pontos, fora e dentro, no meio de um trecho de
#    5 m de cada muro ou sebe que o caminho cruza) e manda para eles a maior parte dos escaladores (S.zass 2; S.zax/S.zaz é o ponto
#    de dentro). O escalador de ponto: no caminho até lá, só se distrai com quem passa a até 7 m; a até 14 m do ponto de dentro, força o muro
#    rumo ao ponto de dentro (mesmo perseguindo alguém do outro lado) e não desiste; sem ninguém à vista, volta ao ponto em vez de
#    ficar parado; passando a sebe, força o muro de trás; do outro lado (a 2,5 m do ponto de dentro) vira escalador comum
rep("const ZAS=S.zass=new Uint8Array(MAXZ),pNeed=function(h){","const ZAS=S.zass=new Uint8Array(MAXZ),ZAX=S.zax=F32(MAXZ),ZAZ=S.zaz=F32(MAXZ),pNeed=function(h){")
rep("const sight=st===Z_EAT?11:st===Z_CHASE?","let sight=st===Z_EAT?11:st===Z_CHASE?")
rep("let best=-1,bd=sight*sight;","if(ZAS[i]===2&&!S.zin[i]){const ex=S.zx[i]-ZAX[i],ez=S.zz[i]-ZAZ[i];if(ex*ex+ez*ez>196)sight=Math.min(sight,7)}let best=-1,bd=sight*sight;")
rep("else if(st===Z_CHASE){S.zs[i]=Z_IDLE;S.ztg[i]=-1}","else if(st===Z_CHASE){S.ztg[i]=-1;if(ZAS[i]===2){S.zs[i]=Z_WALK;S.zit[i]=30}else S.zs[i]=Z_IDLE}")
rep("else if(st===Z_IDLE&&S.zit[i]<=0&&rnd()<.5){","else if(st===Z_IDLE&&ZAS[i]===2&&!S.zin[i]){S.zs[i]=Z_WALK;S.zit[i]=30}\n        else if(st===Z_IDLE&&S.zit[i]<=0&&rnd()<.5){")
rep("if(dx*dx+dz*dz<.5||S.zit[i]<=0){const c=S.zc[i];S.zit[i]=0;","if((dx*dx+dz*dz<.5||S.zit[i]<=0)&&ZAS[i]!==2){const c=S.zc[i];S.zit[i]=0;")
rep("      // andar: para o alvo, afastando-se dos vizinhos",
    """      // v105: o escalador de ponto, a até 14 m do ponto de dentro, força o muro rumo a ele (salvo um homem a até 6 m do mesmo lado)
      let apt=0;if(ZAS[i]===2&&!S.zin[i]&&ZRT[i]<=0){const ex=S.zx[i]-ZAX[i],ez=S.zz[i]-ZAZ[i],e2=ex*ex+ez*ez;if(e2<6.25)ZAS[i]=1;else{let ok=e2<196;
          if(ok&&s2===Z_CHASE&&S.ztg[i]>=0){const j=S.ztg[i],jx=S.sx[j]-S.zx[i],jz=S.sz[j]-S.zz[i];if(jx*jx+jz*jz<36&&S.sin[j]===S.zin[i]&&!muroEntre(S.zx[i],S.zz[i],S.sx[j],S.sz[j]))ok=false}
          if(ok){tx=ZAX[i];tz=ZAZ[i];tgt=false;apt=1;S.zdt[i]=0;if(S.zit[i]<20)S.zit[i]=20}}}
      // andar: para o alvo, afastando-se dos vizinhos""")
rep("ZPT[i]+=dt*(nh>=need?0:nh>=3?(ZAS[i]?.05:.15)","ZPT[i]+=dt*(ZAS[i]===2||nh>=need?0:nh>=3?(ZAS[i]?.05:.15)")
rep("if(hb>=0&&!zh2&&s2===Z_CHASE){const Bq=obst[hb];","if(hb>=0&&!zh2&&(s2===Z_CHASE||apt)){const Bq=obst[hb];")
rep("pr=s2===Z_CHASE&&!(S.fogoLos&&ZRT[i]>0)&&mp>=.28","pr=apt||s2===Z_CHASE&&!(S.fogoLos&&ZRT[i]>0)&&mp>=.28")
rep("  S.addWork=function(x,z,f,t){",
    """  // v105: o par de pontos de um assalto: do ponto de fora (x, z) ao de dentro (ix, iz), os muros e sebes escaláveis que o caminho
  // cruza; desliza o par de lado (até 6 m, de meio em meio metro) para que caia longe das divisas dos trechos de 5 m de cada um deles
  // e das pontas. Devolve [fora x, fora z, dentro x, dentro z, quantos cruza] ou null
  S.assalto=function(x,z,ix,iz){const dx=ix-x,dz=iz-z,d=Math.hypot(dx,dz)||1,px=-dz/d,pz=dx/d,C=[];
    for(let k=0;k<obst.length;k++){const o=obst[k];if(o.r!==undefined)continue;const fz=o.hz<=o.hx,m=fz?o.hz:o.hx,L=fz?o.hx:o.hz;if(m<.28||m>=.8||L<2||(o.hx===1.55&&(o.hz===.5||o.hz===.45)))continue;const R=o.hx+o.hz+d+7;if(Math.abs(o.x-x)<R&&Math.abs(o.z-z)<R)C.push(k)}
    let best=null,bs=-1e9;for(let s=0;s<=24;s++){const sh=(s&1?1:-1)*Math.ceil(s/2)*.5,ax=x+px*sh,az=z+pz*sh,vis=new Set();let mg=1e9;
      for(let t=0;t<=1.0001;t+=.1/d){const qx=ax+dx*t,qz=az+dz*t;for(const k of C){if(vis.has(k))continue;const o=obst[k],ex=qx-o.x,ez=qz-o.z,lx=ex*o.c-ez*o.s,lz=ex*o.s+ez*o.c;
          if(Math.abs(lx)<o.hx&&Math.abs(lz)<o.hz){vis.add(k);const fz=o.hz<=o.hx,L=fz?o.hx:o.hz,la=fz?lx:lz,f=((la+L)/5)%1;mg=Math.min(mg,Math.min(f,1-f)*5,L-Math.abs(la))}}}
      if(!vis.size)continue;const sc=Math.min(mg,1.6)-Math.abs(sh)*.05;if(sc>bs){bs=sc;best=[ax,az,ix+px*sh,iz+pz*sh,vis.size]}}
    return best};
  S.addWork=function(x,z,f,t){""")
# 6) SEM IMPASSE. Na batalha inteira de teste, montes de 4 e 5 na sebe alta (que pede 5 ou 6) e de 3 no muro (que pede 4) ficavam
#    parados até o fim, a poucos metros um do outro: os montes empatados nunca se juntavam (o ajuntamento só levava grupos de 1 ou 2
#    a um monte maior) e o escalador de ponto não desistia. Agora:
#    - todo monte com menos do que o muro pede vai para o maior do mesmo muro e do mesmo lado, a até 15 m (no empate, o de índice
#      menor); o escalador de ponto leva o seu ponto junto (o ponto de dentro e o de fora deslizam ao longo do muro até o monte);
#    - o escalador de ponto num monte que não chega para subir perde a paciência devagar: em uns 23 s vira escalador comum
rep("if(!o||n>o[1])B.set(k2,[(key%64)>>1,n])});","const bn=(key%64)>>1;if(!o||n>o[1]||(n===o[1]&&bn<o[0]))B.set(k2,[bn,n])});")
rep("if(!o||o[0]===bin||o[1]<Math.max(2,n+1)||Math.abs(o[0]-bin)>2||n>2)return;",
    "if(!o||o[0]===bin||o[1]<Math.max(2,n)||(o[1]===n&&o[0]>bin)||Math.abs(o[0]-bin)>3)return;{const b0=obst[hb];if(n>=pNeed((b0&&b0.h)||1.9))return}")
rep("for(let k=0;k<n;k++){const i=q[k*2];if(S.fogoLos&&ZRT[i]>0)continue;S.zdx[i]=gx+(rnd()-.5)*1.6;S.zdz[i]=gz+(rnd()-.5)*1.6;S.zdt[i]=1.1}})}",
    "const mv=function(X,Z,i){const ex=X[i]-b.x,ez=Z[i]-b.z;let lx=ex*b.c-ez*b.s,lz=ex*b.s+ez*b.c;if(fz)lx=la;else lz=la;X[i]=b.x+lx*b.c+lz*b.s;Z[i]=b.z-lx*b.s+lz*b.c};\n        for(let k=0;k<n;k++){const i=q[k*2];if(S.fogoLos&&ZRT[i]>0)continue;S.zdx[i]=gx+(rnd()-.5)*1.6;S.zdz[i]=gz+(rnd()-.5)*1.6;S.zdt[i]=1.1;if(ZAS[i]===2){mv(ZAX,ZAZ,i);mv(S.zix,S.ziz,i)}}})}")
rep("ZPT[i]+=dt*(ZAS[i]===2||nh>=need?0:nh>=3?(ZAS[i]?.05:.15):nh>=2?(ZAS[i]?.2:.5):(ZAS[i]?.35:1));if(ZPT[i]>8+((i*.618)%1)*4){",
    "ZPT[i]+=dt*(nh>=need?0:ZAS[i]===2?.3:nh>=3?(ZAS[i]?.05:.15):nh>=2?(ZAS[i]?.2:.5):(ZAS[i]?.35:1));if(ZAS[i]===2){if(ZPT[i]>7){ZAS[i]=1;ZPT[i]=0}}else if(ZPT[i]>8+((i*.618)%1)*4){")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s)
print('p105_sim: ok')
