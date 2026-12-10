# v103: roda o p102_sim.py e aplica por cima O FOGO POR FILEIRAS E A RETAGUARDA.
# 1) FOGO POR FILEIRAS, SÓ CONTRA HORDAS ENORMES. A linha parada (a companhia, ou um pelotão com ordem própria, com pelo menos duas
#    fileiras) passa a atirar por fileiras quando vem pela frente uma horda enorme para o tamanho dela: a menos de 60 m, na largura
#    da linha e mais 15 m de cada lado (sem muro no meio, em Hougoumont), pelo menos 50 infectados e não menos que 1,25 por fuzileiro
#    da unidade, ainda longe (o mais perto a mais de 8 m da fileira da frente). Então:
#    - ninguém atira antes da hora: a primeira salva sai quando o mais perto está a menos de 14 m (de perto o tiro acerta muito mais:
#      ~47% a 10-15 m contra ~26% a 15-20 m e ~11% a mais de 20 m, no teste);
#    - as fileiras pares (a da frente, a terceira...) e as ímpares se revezam: cada uma atira junta, na sua vez (1,4 s para todos
#      mirarem), assim que metade dela está carregada (ou 2,5 s depois da salva anterior, com alguém carregado);
#    - quem atirou recarrega de joelho e CONFIA NA OUTRA FILEIRA: só larga a recarga e fica em guarda se um infectado está para chegar
#      nele (em menos de 1,5 s). Fora do fogo por fileiras ele larga a recarga se o primeiro infectado chega antes de ela acabar, e
#      contra uma horda grande a linha inteira acabava em guarda, de arma vazia, com os infectados ainda a 5-15 m;
#    - quem tem um infectado a menos de 5 m atira sem esperar a vez; com os infectados na linha (a menos de 4 m da fileira da frente)
#      cada um atira à vontade (e recarrega de pé);
#    - com menos de 8 infectados a menos de 35 m por 3 s, ou a linha andando, volta ao fogo à vontade.
#    Teste (rel/_diag_tiro103.js, 6 sementes, a companhia de 87 homens e 72 fuzileiros parada em linha, 90 s), v102 -> v103:
#    150 andando em bloco: abates 126 -> 123, 0 caídos nos dois, cartuchos 499 -> 415; 250 andando: abates 170 -> 191, caídos 1,8 -> 0;
#    200 vindo pela frente: abates 173 -> 178, caídos 2,3 -> 0; 160 com 60% de corredores: caídos 2,7 -> 0,3, mortos 0,7 -> 0;
#    250 com 60% de corredores: caídos 8,8 -> 8,3, mortos 4,8 -> 4,0. Hordas de 80 ou menos (e os cenários do tia90) não ativam.
# 2) A RETAGUARDA. Em forma, cada um olha para a frente: vê a frente toda até o alcance do tiro e os lados até 12 m; para trás, só
#    percebe de perto: 8 m quem está na última fileira (e os sargentos e o estado-maior, que ficam atrás da linha), 3 m quem tem gente
#    atrás de si. Quem mira num infectado pelas costas avisa quem está a menos de 2,6 m: por 3 s eles procuram em volta, até 14 m; o
#    aviso corre da última fileira para a frente. A linha atacada por trás fica mais vulnerável (no tia90, o tempo com gente parada
#    carregada e infectado por perto, atacada por trás, sobe de 162 para 270 homem·s), mas quem percebe primeiro são os de trás.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p102_sim.py'): sys.exit('p103_sim: o p102_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p103_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

J=r'''
  // v103: O FOGO POR FILEIRAS (veja o rel/p103_sim.py). SFI: a fileira de cada um (0 = a da frente); SFU: está na última (ou atrás da
  // linha); FFon: a unidade (0 a 15, o pelotão com ordem própria; 16, a companhia) atira por fileiras; FFg: a vez (0, as fileiras
  // pares; 1, as ímpares); FFw: a salva em curso (segundos que faltam); FFesp: desde a última salva; FFlow: há quanto tempo há poucos
  // infectados; FFn: quantos vêm pela frente a menos de 35 m; FFm: a menos de 60 m; FFd: a que distância da fileira da frente está o
  // mais perto (dentro da largura da linha); FFsus: os infectados chegaram na linha, cada um atira à vontade. S.sajo: recarrega de joelho
  const SFI=new Uint8Array(MAXS),SFU=new Uint8Array(MAXS),FFon=new Uint8Array(17),FFg=new Uint8Array(17),FFw=new Float32Array(17),FFesp=new Float32Array(17),FFlow=new Float32Array(17),FFn=new Uint16Array(17),FFm=new Uint16Array(17),FFd=new Float32Array(17).fill(99),FFtem=new Uint8Array(17),FFfz=new Uint16Array(17),FFsus=new Uint8Array(17),SAV=new Float32Array(MAXS);let ffT=0,avT=0;
  const FFP={ati:1.25,min:50,dv:14,jan:1.4,sus:4,eu:5,car:.5,esp:2.5,joelho:1,eta:1.5};
  S.sajo=new Uint8Array(MAXS);S.ffon=FFon;S.ffg=FFg;S.ffw=FFw;S.ffsus=FFsus;S.ffm=FFm;S.sfi=SFI;S.sfu=SFU;S.ffp=FFP;
  function ffUnid(i){const k=S.sec[i];return k<0?-1:(S.secOwn[k]?k:16)}
  // recarrega confiando na outra fileira: fuzileiro na linha de uma unidade que atira por fileiras
  function ffRecarga(i,K){if(K!==K_FUZ||!ffNaLinha(i))return false;const u=ffUnid(i);return u>=0&&FFon[u]===1}
  // segura o fogo: fuzileiro de uma unidade que atira por fileiras, fora da vez da fileira dele, sem infectado perto e sem alvo próprio
  function ffNaLinha(i){return up(i)&&!S.sown[i]&&S.shs[i]<0&&!S.sdrv[i]&&!S.sbrd[i]}
  function ffSegura(i,K){if(K!==K_FUZ||!ffNaLinha(i))return false;const u=ffUnid(i);if(u<0||!FFon[u]||FFsus[u]||S.satk[i]>=0)return false;if((SFI[i]&1)===FFg[u]&&FFw[u]>0)return false;return nearestZ(S.sx[i],S.sz[i],FFP.eu,0,PI)<0}
  function fileiras(dt){ffT-=dt;const conta=ffT<=0;if(conta)ffT=.25;for(let i=0;i<S.nS;i++)if(SAV[i]>0)SAV[i]-=dt;
    if(conta){const rm=new Int8Array(16).fill(-1);FFtem.fill(0);FFfz.fill(0);
      for(let i=0;i<S.nS;i++){const k=S.sec[i];if(k<0||!up(i))continue;const r=Math.max(0,Math.min(15,Math.round(-SOV[i]/RANK)));SFI[i]=r;if(S.kind[i]!==K_SGT&&r>rm[k])rm[k]=r}
      for(let i=0;i<S.nS;i++){const k=S.sec[i];SFU[i]=k<0||S.kind[i]===K_SGT||SFI[i]>=rm[k]?1:0;if(k>=0&&S.kind[i]===K_FUZ&&ffNaLinha(i)){const u=S.secOwn[k]?k:16;FFfz[u]++;if(SFI[i]>=1)FFtem[u]=1}}}
    for(let u=0;u<17;u++){let ax,az,f,mov,linha;
      if(u===16){ax=S.ax;az=S.az;f=GFW?GFC:S.gf;mov=S.amv&&S.atr;linha=S.form==='linha'}
      else{if(u>=S.nSec||!S.secOwn[u]){FFon[u]=0;continue}ax=S.sax[u];az=S.saz[u];f=SFW[u]?SFC[u]:S.secf[u];mov=S.samv[u]&&S.str[u];linha=secLinha(u)}
      if(conta){const F=fwd(f);let lo=1e9,hi=-1e9,n=0,m=0,dm=99;
        for(let i=0;i<S.nS;i++){if(!ffNaLinha(i)||ffUnid(i)!==u)continue;const l=(S.sx[i]-ax)*F[1]-(S.sz[i]-az)*F[0];if(l<lo)lo=l;if(l>hi)hi=l}
        if(lo<=hi)for(let q=0;q<S.nZ;q++){const zs=S.zs[q];if(zs>=Z_DYING||zs===Z_FIN||S.zin[q])continue;const dx=S.zx[q]-ax,dz=S.zz[q]-az,fw=dx*F[0]+dz*F[1],l=dx*F[1]-dz*F[0];
          if(fw<-3||fw>60||l<lo-15||l>hi+15||(S.fogoLos&&fogoBarrado(ax,az,S.zx[q],S.zz[q])))continue;m++;if(fw<=35&&l>=lo-10&&l<=hi+10)n++;if(l>=lo-3&&l<=hi+3&&fw<dm)dm=Math.max(0,fw)}
        FFn[u]=n;FFm[u]=m;FFd[u]=dm}
      if(!FFon[u]){if(conta&&linha&&!mov&&FFtem[u]&&FFfz[u]>=6&&FFm[u]>=Math.max(FFP.min,FFfz[u]*FFP.ati)&&FFd[u]>8){FFon[u]=1;FFg[u]=0;FFw[u]=0;FFesp[u]=0;FFlow[u]=0;FFsus[u]=0;S.events.push([73,ax,az,u,1])}continue}
      if(FFn[u]<8)FFlow[u]+=dt;else FFlow[u]=0;
      if(FFlow[u]>3||mov||!linha||!FFtem[u]){FFon[u]=0;FFsus[u]=0;S.events.push([73,ax,az,u,0]);continue}
      if(conta)FFsus[u]=FFd[u]<FFP.sus?1:FFd[u]>FFP.sus+3?0:FFsus[u];
      if(FFw[u]>0){FFw[u]-=dt;if(FFw[u]<=0){FFg[u]^=1;FFesp[u]=0}continue}
      FFesp[u]+=dt;let tot=0,car=0;
      for(let i=0;i<S.nS;i++){if(S.kind[i]!==K_FUZ||!ffNaLinha(i)||ffUnid(i)!==u||(SFI[i]&1)!==FFg[u])continue;const st=S.ss[i];if(st!==S_FORM&&st!==S_AIM&&st!==S_LOAD&&st!==S_GUARD&&st!==S_FIRE)continue;tot++;if(S.sld[i])car++}
      if(!tot){FFg[u]^=1;FFesp[u]=0;continue}
      if(FFd[u]<FFP.dv&&(car>=tot*FFP.car||(FFesp[u]>FFP.esp&&car>0))){FFw[u]=FFP.jan;S.events.push([74,ax,az,u,FFg[u]]);
        for(let i=0;i<S.nS;i++)if(S.kind[i]===K_FUZ&&S.sld[i]&&(S.ss[i]===S_FORM||S.ss[i]===S_GUARD)&&ffUnid(i)===u&&(SFI[i]&1)===FFg[u])S.sth[i]=Math.min(S.sth[i],rnd()*.12)}}}
  // v103: quem mira num infectado pelas costas avisa os vizinhos (a menos de 2,6 m): por 3 s eles procuram em volta, até 14 m (SAV)
  function avisaTras(i){const x=S.sx[i],z=S.sz[i];for(let j=0;j<S.nS;j++){if(j===i||S.ss[j]>=S_PIN)continue;const dx=S.sx[j]-x,dz=S.sz[j]-z;if(dx*dx+dz*dz<6.76)SAV[j]=3}
    if(avT<=0){avT=4;S.events.push([75,x,z,i])}}
'''
rep("  // liga o desfile da âncora a, se houver gargalo à frente e a formação não couber nele\n",J+"  // liga o desfile da âncora a, se houver gargalo à frente e a formação não couber nele\n")
# a conta das fileiras, a cada passo, depois das âncoras
rep("  function ancVel(dt){ESP.fill(0);","  function ancVel(dt){ESP.fill(0);if(dt>0){fileiras(dt);avT-=dt}")
# segura o fogo fora da vez
rep("if(S.sld[i]){if((st===S_FORM||st===S_GUARD||st===S_LOAD)&&(S.fire||S.satk[i]>=0)){let t=-1;const fr=S.fire;",
    "if(S.sld[i]){if((st===S_FORM||st===S_GUARD||st===S_LOAD)&&(S.fire||S.satk[i]>=0)){let t=-1;const fr=S.fire&&!ffSegura(i,K);")
# a retaguarda: os lados até 12 m; para trás, 8 m na última fileira e 3 m com gente atrás
rep("if(t<0&&!(S.sown[i]||K!==K_FUZ||S.sal[i]>0))t=nearestZA(S.sx[i],S.sz[i],Math.min(range,14),S.sf[i],PI);if(t>=0)ZAIM[t]++}",
    "if(t<0&&!(S.sown[i]||K!==K_FUZ||S.sal[i]>0)){t=nearestZA(S.sx[i],S.sz[i],Math.min(range,12),S.slf[i],2.1);if(t<0)t=nearestZA(S.sx[i],S.sz[i],SAV[i]>0?Math.min(range,14):SFU[i]?8:3,S.slf[i],PI)}if(t>=0)ZAIM[t]++}")
rep("if(t>=0||t<=-100){S.stg[i]=t;S.ss[i]=S_AIM;S.st[i]=0}else if(st===S_GUARD&&arrival(S.sx[i],S.sz[i])>6){S.ss[i]=S_FORM;S.st[i]=0}}}",
    "if(t>=0||t<=-100){S.stg[i]=t;S.ss[i]=S_AIM;S.st[i]=0;if(t>=0&&K===K_FUZ&&!S.sown[i]&&S.sec[i]>=0&&Math.abs(wrap(Math.atan2(S.zx[t]-S.sx[i],S.zz[t]-S.sz[i])-S.slf[i]))>1.75)avisaTras(i)}else if(st===S_GUARD&&arrival(S.sx[i],S.sz[i])>6){S.ss[i]=S_FORM;S.st[i]=0}}}")
# recarrega de joelho no fogo por fileiras; de pé de novo ao acabar (ou se larga a recarga)
rep("else if(st!==S_LOAD){S.ss[i]=S_LOAD;S.st[i]=S.slt[i]}}}",
    "else if(st!==S_LOAD){S.ss[i]=S_LOAD;S.st[i]=S.slt[i];if(K===K_FUZ&&ffNaLinha(i)){const fu=ffUnid(i);if(fu>=0&&FFon[fu]&&!FFsus[fu]&&FFP.joelho)S.sajo[i]=1}}}}")
rep("if(S.st[i]>RELOAD*(S.srif[i]?1.3:1)){if(S.ammo>0){S.ammo--;S.sld[i]=1}S.slt[i]=0;S.ss[i]=S_FORM;S.st[i]=0}}}",
    "if(S.st[i]>RELOAD*(S.srif[i]?1.3:1)){if(S.ammo>0){S.ammo--;S.sld[i]=1}S.slt[i]=0;S.ss[i]=S_FORM;S.st[i]=0;S.sajo[i]=0}}}")
rep("      const s2=S.ss[i];","      if(S.sajo[i]&&S.ss[i]!==S_LOAD)S.sajo[i]=0;const s2=S.ss[i];")
# no fogo por fileiras, quem recarrega (de joelho) só larga a recarga e fica em guarda se um infectado está para chegar nele (em
# menos de FFP.eta s); fora dele, larga se o primeiro infectado chega antes de a recarga acabar (como sempre)
rep("else if(ta<left+.6){if(st!==S_GUARD){if(st===S_LOAD)S.slt[i]=S.st[i];S.ss[i]=S_GUARD;S.st[i]=0}if(ARR[1]>=0)S.stg[i]=ARR[1]}",
    "else if(ta<(ffRecarga(i,K)?Math.min(left+.6,FFP.eta):left+.6)){if(st!==S_GUARD){if(st===S_LOAD)S.slt[i]=S.st[i];S.ss[i]=S_GUARD;S.st[i]=0}if(ARR[1]>=0)S.stg[i]=ARR[1]}")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s)
print('p103_sim: ok')
