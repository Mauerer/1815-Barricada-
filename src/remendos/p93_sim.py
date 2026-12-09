# v93: roda o p92_sim.py (que refaz boneco/camp_sim.js desde a v88 com as correções até a v92) e aplica por cima as da v93:
# 1) A MORDIDA QUE VIRA FEBRE. Cada golpe de infectado que fere tem uma chance de ser mordida (e quem escapa de um infectado
#    montado em cima quase sempre foi mordido). O mordido segue lutando; depois de um tempo vem a febre (anda e mira pior, tem
#    mais medo) e, mais tarde, ele cai e se levanta infectado, no meio da companhia. O cirurgião pode cauterizar: antes da febre
#    quase sempre cura, com febre raramente. O jogador pode mandá-lo deitar para o cirurgião (S.trata) ou mandar dar fim nele
#    (S.darFim: o sargento ou o oficial mais perto atira)
# 2) A BANDEIRA COMO CORAÇÃO DA COMPANHIA. Perto de um porta-bandeira de pé o medo pesa menos; se ele cai (ou é agarrado), a
#    bandeira fica no chão (S.band) e a companhia inteira sente; o fuzileiro mais perto vai buscá-la quando não há infectado em
#    cima dela, e quem pisa nela a ergue e vira o porta-bandeira; se a companhia se afasta, ela se perde para sempre
# 3) VETERANOS: S.svet (0, 1, 2), que a página dá pelos abates e lutas; mira e nervo melhores
# 4) O BERRADOR: o infectado com S.zgr, ao ver a companhia (21 m, dentro do alcance do mosquete), para, se prepara 2,2 s e berra:
#    acorda os infectados a 90 m; quem atira o escolhe primeiro (e mira um pouco mais longe que o normal)
# 5) CARTUCHOS DOS CAÍDOS: o corpo de quem levava mosquete tem cartuchos (S.camm); o homem mandado (S.saquear) vai até ele,
#    fica uns segundos abaixado e exposto, e a munição vai para a companhia
# 6) a causa de cada morte (S.smc: 1 devorado no chão, 2 agarrado e devorado, 3 sangrou, 4 virou infectado, 5 os companheiros
#    deram fim) e quantos infectados (S.smcN), para o Livro da Companhia
# Acontecimentos novos: 60 berrou, 61 começou a se preparar para berrar, 62 ergueu a bandeira, 63 a bandeira caiu, 64 recolheu
# cartuchos, 65 mordido, 66 febre, 67 virou infectado, 68 cauterização (1 curou, 0 não), 69 deram fim, 70 bandeira perdida
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p92_sim.py'): sys.exit('p93_sim: o p92_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p93_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# ---- estado novo
rep("S.skl=new Uint16Array(MAXS);",
    "S.skl=new Uint16Array(MAXS);"
    "S.sinf=U8(MAXS);S.sinT=F32(MAXS);S.sinN=F32(MAXS);S.sinD=F32(MAXS);S.scau=U8(MAXS);S.svira=U8(MAXS);S.smc=U8(MAXS);S.smcN=U8(MAXS);S.svet=U8(MAXS);"
    "S.saq=I32(MAXS,-1);S.saqT=F32(MAXS);S.ssaq=U8(MAXS);S.sbnd=U8(MAXS);S.band=[];S.bperd=0;S.pmord=.2;S.pmordP=.55;S.pcau1=.75;S.pcau2=.2;S.setMus=null;"
    "S.camm=U8(MAXC);S.zgr=U8(MAXZ);S.zgT=F32(MAXZ);S.zgD=U8(MAXZ);S.ngr=0;S.pgr=0;S.grR=90;")
rep("S.cpose[i]=pose||12;return i};",
    "S.cpose[i]=pose||12;S.camm[i]=(S.setMus&&S.setMus[set]&&kind)?2+Math.floor(rnd()*4):0;return i};")
# o berrador só sai dos bandos novos (a página decide quantos, por S.pgr); nunca dois a mais de três acordados de uma vez
rep("S.zsur[i]=0;if(S.zmb){S.zmb[i]=-1;S.zpl[i]=0}if(viral)S.zsp[i]=3.6+rnd()*.6;return i};",
    "S.zsur[i]=0;if(S.zmb){S.zmb[i]=-1;S.zpl[i]=0}if(viral)S.zsp[i]=3.6+rnd()*.6;S.zgT[i]=0;S.zgD[i]=0;S.zgr[i]=(S.pgr>0&&!viral&&state!==Z_EAT&&S.ngr<3&&rnd()<S.pgr)?1:0;if(S.zgr[i]){S.ngr++;S.zsp[i]=Math.min(S.zsp[i],1.3)}return i};")

# ---- 1) a mordida
rep("S.shp[i]--;S.shu[i]=.35;S.events.push([5,S.sx[i],S.sz[i],0,i]);",
    "S.shp[i]--;S.shu[i]=.35;S.events.push([5,S.sx[i],S.sz[i],0,i]);if(!S.sinf[i]&&rnd()<S.pmord)morde(i);",2)
rep("S.events.push([20,S.sx[g],S.sz[g],g])","S.events.push([20,S.sx[g],S.sz[g],g]);if(!S.sinf[g]&&rnd()<S.pmordP)morde(g)")
rep("S.events.push([20,S.sx[i],S.sz[i],i]);continue}","S.events.push([20,S.sx[i],S.sz[i],i]);if(!S.sinf[i]&&rnd()<S.pmordP)morde(i);continue}")
# as causas da morte
rep("if(S.st[i]>PIN_T){S.sgz[i]=-1;S.spr[i]=2;S.events.push([21,S.sx[i],S.sz[i],i]);die(i)}",
    "if(S.st[i]>PIN_T){S.sgz[i]=-1;S.spr[i]=2;S.events.push([21,S.sx[i],S.sz[i],i]);if(!S.smc[i]){S.smc[i]=2;S.smcN[i]=Math.max(1,S.snat[i])}die(i)}")
# deitado para o cirurgião (S.trata) não sangra até morrer (mas pode ser devorado)
rep("S.st[i]+=dt;S.seat[i]+=dt*S.snea[i];","S.st[i]+=dt;if(S.scau[i]&&S.st[i]>BLEED*.6)S.st[i]=BLEED*.6;S.seat[i]+=dt*S.snea[i];")
rep("if(S.st[i]>BLEED||S.seat[i]>10)die(i);continue}",
    "if(S.st[i]>BLEED||S.seat[i]>10){if(!S.smc[i]){S.smc[i]=S.seat[i]>10?1:3;S.smcN[i]=Math.max(1,S.snea[i])}die(i)}continue}")
# morto: o corpo (com os cartuchos de quem levava mosquete); quem virou não deixa corpo: levanta-se infectado (e corre)
rep("{const ci=S.addCorpse(S.sx[i],S.sz[i],S.sf[i],S.sset[i]||(K===K_BN2?K_BAN:K),1,60,S.spr[i]===2?40:(S.sdw[i]?30:20)+(S.sdk[i]||1));if(ci>=0)S.csrc[ci]=i+1}",
    "if(S.svira[i]){const zi=S.addZombie(S.sx[i],S.sz[i],S.snac[i]===1?1:S.snac[i]===2?2:0,Z_CHASE,0,0);if(zi>=0){S.zf[zi]=S.sf[i];S.zsp[zi]=2.3+rnd()*.4;S.zgr[zi]=0;S.zth[zi]=0}S.events.push([67,S.sx[i],S.sz[i],i,zi])}"
    "else{const ci=S.addCorpse(S.sx[i],S.sz[i],S.sf[i],S.sset[i]||(K===K_BN2?K_BAN:K),1,60,S.spr[i]===2?40:(S.sdw[i]?30:20)+(S.sdk[i]||1));if(ci>=0){S.csrc[ci]=i+1;S.camm[ci]=CLS[K].gun===1&&K===K_FUZ?3+Math.floor(rnd()*4):0}}")
# o cirurgião: a cura de quem caiu; se o homem estava mordido, cauteriza (antes da febre quase sempre resolve)
rep("S.events.push([11,S.sx[w],S.sz[w],0])}",
    "S.events.push([11,S.sx[w],S.sz[w],0,w]);if(S.sinf[w]){const ok=rnd()<(S.sinf[w]===1?S.pcau1:S.pcau2);S.events.push([68,S.sx[w],S.sz[w],w,ok?1:0]);if(ok){S.sinf[w]=0;S.sinT[w]=0}else S.sinD[w]=Math.max(S.sinD[w],S.sinT[w]+25)}S.scau[w]=0}")
# a febre corre o tempo todo (de pé ou no chão); na hora, vira (esperando o cirurgião terminar, se está nas mãos dele)
rep("for(let i=0;i<S.nS;i++){const st=S.ss[i];if(st===S_DEAD)continue;const K=S.kind[i],C=CLS[K];",
    "for(let i=0;i<S.nS;i++){const st=S.ss[i];if(st===S_DEAD)continue;const K=S.kind[i],C=CLS[K];"
    "if(S.sinf[i]&&st<S_DYING){S.sinT[i]+=dt;if(S.sinf[i]===1&&S.sinT[i]>=S.sinN[i]){S.sinf[i]=2;S.events.push([66,S.sx[i],S.sz[i],i])}"
    "if(S.sinT[i]>=S.sinD[i]){const hb=S.sby[i];if((hb>=0&&S.ss[hb]===S_HEAL)||st===S_PIN)S.sinD[i]=S.sinT[i]+.5;else{S.svira[i]=1;S.smc[i]=4;S.sinf[i]=0;S.scau[i]=0;S.saq[i]=-1;if(S.sbnd[i]){S.sbnd[i]=0}soltaBand(i);die(i);continue}}}")
rep("sp=(S.run||S.satk[i]>=0?2.7:S.form==='coluna'?1.55:1.25)*bm,carry=false;",
    "sp=(S.run||S.satk[i]>=0?2.7:S.form==='coluna'?1.55:1.25)*bm,carry=false;if(S.sinf[i]===2)sp*=.85;")

# ---- 3) veteranos e a febre na mira e no medo; 2) a bandeira no medo
rep("*(S.swd[i]?.85:1):1};","*(S.swd[i]?.85:1)*(1+.08*S.svet[i])*(S.sinf[i]===2?.85:1):1};")
rep("let c5=0,lead=0,sm=0;","let c5=0,lead=0,sm=0,bnd=0;")
rep("if(kj===K_CAP||(kj===K_SGT&&d2<81)||((kj===K_BAN||kj===K_BN2)&&d2<144))lead=1;",
    "if(kj===K_CAP||(kj===K_SGT&&d2<81)||((kj===K_BAN||kj===K_BN2)&&d2<144))lead=1;if(kj===K_BAN||kj===K_BN2)bnd=1;")
rep("-(lead?.15:0)-(S.sdrum[i]?.05:0)",
    "-(lead?.15:0)-(bnd?.06:0)+(S.band.length?.1*Math.min(2,S.band.length):0)+.04*Math.min(3,S.bperd)+(S.sinf[i]===2?.08:0)-(S.sdrum[i]?.05:0)")
rep("raw=Math.max(0,Math.min(1,raw))*(1.35-S.tne[i]);","raw=Math.max(0,Math.min(1,raw))*(1.35-Math.min(.95,S.tne[i]+.1*S.svet[i]));")

# ---- 2) a bandeira cai com quem a leva (caído ou agarrado)
rep("function fall(i){choque(i);","function fall(i){soltaBand(i);choque(i);")
rep("S.ss[j]=S_PIN;S.st[j]=0;S.sgz[j]=i;S.sf[j]=fz;S.smv[j]=0;if(j===S.man)S.man=-1;",
    "soltaBand(j);S.ss[j]=S_PIN;S.st[j]=0;S.sgz[j]=i;S.sf[j]=fz;S.smv[j]=0;if(j===S.man)S.man=-1;")
rep("S.works.forEach(function(w){w[0]-=dx;w[1]-=dz});","S.works.forEach(function(w){w[0]-=dx;w[1]-=dz});S.band.forEach(function(b){b.x-=dx;b.z-=dz});")
rep("    // ----- soldados","    bandStep(dt);\n    // ----- soldados")

# ---- 5) o homem mandado recolher cartuchos: vai até o corpo, fica abaixado (sem atirar nem andar) e volta para o lugar dele
rep("      // para onde vai: a vaga; quem arrasta um ferido vai buscá-lo",
    "      // v93: recolhendo cartuchos de um corpo (larga se for atacado ou se o corpo já não tem nada)\n"
    "      {const c=S.saq[i];if(c>=0){if(c>=S.nC||!S.camm[c]||(st!==S_FORM&&st!==S_LOAD)){S.saq[i]=-1;S.saqT[i]=0;if(S.ssaq[i]){S.ssaq[i]=0;S.sown[i]=0;S._re=1}}"
    "else{if(st===S_LOAD){S.slt[i]=S.st[i];S.ss[i]=S_FORM;S.st[i]=0}const ex=S.cx[c]-S.sx[i],ez=S.cz[c]-S.sz[i],dd=Math.sqrt(ex*ex+ez*ez)||1;S.ssaq[i]=1;S.sown[i]=1;"
    "if(dd>1.0){S.slx[i]=S.cx[c]-ex/dd*.65;S.slz[i]=S.cz[c]-ez/dd*.65;S.slf[i]=Math.atan2(ex,ez);S.saqT[i]=0}"
    "else{S.smv[i]=0;S.sf[i]=Math.atan2(ex,ez);S.saqT[i]+=dt;if(S.saqT[i]>=2.6){const n=S.camm[c];S.ammo+=n;S.camm[c]=0;S.events.push([64,S.sx[i],S.sz[i],i,n]);S.saq[i]=-1;S.saqT[i]=0;S.ssaq[i]=0;S.sown[i]=0;S._re=1}continue}}}}\n"
    "      // para onde vai: a vaga; quem arrasta um ferido vai buscá-lo")

# ---- 4) o berrador: vê a companhia (26 m, sem muro no meio), para, se prepara e berra; quem já berrou vira um infectado comum
rep("    for(let i=0;i<S.nZ;i++){const st=S.zs[i];if(st===Z_DEAD)continue;",
    "    S.ngr=0;for(let i=0;i<S.nZ;i++){const st=S.zs[i];if(st===Z_DEAD)continue;")
rep("za++;const zh=S.zin[i]?S.H[S.zin[i]-1]:null;if(zh&&!zh.open)continue;",
    "za++;const zh=S.zin[i]?S.H[S.zin[i]-1]:null;if(zh&&!zh.open)continue;\n"
    "      if(S.zgr[i]&&!S.zgD[i]&&!S.zin[i]&&st!==Z_HIT&&st!==Z_LEAP&&st!==Z_MOUNT&&st!==Z_ATK){S.ngr++;"
    "if(S.zgT[i]>0){S.zgT[i]+=dt;S.zt[i]+=dt;const j=nearestUp(S.zx[i],S.zz[i],45);if(j>=0)S.zf[i]=Math.atan2(S.sx[j]-S.zx[i],S.sz[j]-S.zz[i]);"
    "if(S.zgT[i]>=2.2){S.zgD[i]=1;S.zgT[i]=0;S.events.push([60,S.zx[i],S.zz[i],i]);noise(S.zx[i],S.zz[i],S.grR);S.zs[i]=Z_CHASE;S.zth[i]=0;S.ztg[i]=-1}continue}"
    "if(((i+(S.time*4|0))&3)===0){const j=nearestUp(S.zx[i],S.zz[i],21);if(j>=0&&!muroEntre(S.zx[i],S.zz[i],S.sx[j],S.sz[j])){S.zgT[i]=.001;S.zt[i]=0;S.events.push([61,S.zx[i],S.zz[i],i]);continue}}}")
rep("if(t===-1&&fr&&!gar){t=nearestZA(",
    "if(t===-1&&fr&&!gar&&S.ngr){const q=grAlvo(S.sx[i],S.sz[i],range*1.3);if(q>=0){t=q;ZAIM[q]++}}\n              if(t===-1&&fr&&!gar){t=nearestZA(")

# ---- as funções novas
rep("  // ---------- v65: GENTE DA ESTRADA.",
'''  // ---------- v93: A MORDIDA, A BANDEIRA NO CHÃO, O BERRADOR E OS CARTUCHOS DOS CAÍDOS (o comentário inteiro está em rel/p93_sim.py)
  // mordido: a febre vem entre 1,5 e 2,5 minutos; ele vira entre 1 e 2 minutos depois dela
  function morde(i){if(S.ss[i]>=S_DYING)return;S.sinf[i]=1;S.sinT[i]=0;S.sinN[i]=90+rnd()*60;S.sinD[i]=S.sinN[i]+60+rnd()*55;S.events.push([65,S.sx[i],S.sz[i],i])}
  S.morde=morde;
  // quem leva a bandeira caiu ou foi agarrado: ela fica no chão; ele vira um fuzileiro qualquer (a figura de quem está no chão já
  // é a do fuzileiro), e quem ia buscá-la para de ir
  function soltaBand(i){const k=S.kind[i];if(k!==K_BAN&&k!==K_BN2)return;const F=fwd(S.sf[i]);S.band.push({k:k,set:k===K_BN2?14:6,x:S.sx[i]+F[0]*.9,z:S.sz[i]+F[1]*.9,f:S.sf[i],t:0,by:-1,de:i});
    S.kind[i]=K_FUZ;S.sset[i]=0;S.events.push([63,S.sx[i],S.sz[i],i,k]);S._re=1}
  S.soltaBand=soltaBand;
  // a bandeira no chão (fica pelo menos 2 s caída, mesmo no meio da formação): quem pisa nela (de pé, livre, da companhia) a ergue e
  // vira o porta-bandeira, no estado-maior; sem infectado
  // a 6 m dela, o fuzileiro livre mais perto (até 40 m) vai buscá-la; com a companhia a mais de 90 m, está perdida
  function bandStep(dt){if(!S.band.length)return;S._bdT=(S._bdT||0)-dt;const ver=S._bdT<=0;if(ver)S._bdT=.5;
    for(let k=S.band.length-1;k>=0;k--){const B=S.band[k];B.t+=dt;const ax=S.ax-B.x,az=S.az-B.z;
      if(ax*ax+az*az>8100){if(B.by>=0&&S.sbnd[B.by]){S.sbnd[B.by]=0;S.sown[B.by]=0;S._re=1}S.band.splice(k,1);S.bperd++;S.events.push([70,B.x,B.z,B.k]);continue}
      let pega=-1;if(B.t>=2)for(let j=0;j<S.nS;j++){if(!up(j)||S.sin[j]||S.sdrv[j]||S.sbrd[j]||S.snac[j])continue;const st=S.ss[j],kj=S.kind[j];if(st===S_GRAB||st===S_DRAG||st===S_HEAL||st===S_BUILD||st===S_MELEE)continue;
        if(kj===K_CAP||kj===K_CIR||kj===K_TAM||kj===K_PIO||kj===K_BAN||kj===K_BN2)continue;const dx=S.sx[j]-B.x,dz=S.sz[j]-B.z;if(dx*dx+dz*dz<1.4){pega=j;break}}
      if(pega>=0){const j=pega;if(S.sbnd[j]){S.sbnd[j]=0}S.sown[j]=0;S.saq[j]=-1;S.kind[j]=B.k;S.sset[j]=B.set;S.sec[j]=-1;S.sec8[j]=-1;S.sfc[j]=B.k;S.stg[j]=-1;S.ss[j]=S_FORM;S.st[j]=0;
        if(B.by>=0&&B.by!==j&&S.sbnd[B.by]){S.sbnd[B.by]=0;S.sown[B.by]=0}S.band.splice(k,1);S.events.push([62,S.sx[j],S.sz[j],j,B.k]);S._re=1;continue}
      if(!ver)continue;if(B.by>=0&&(!up(B.by)||!S.sbnd[B.by])){B.by=-1}
      if(B.by<0){let perto=false;for(let q=0;q<S.nZ&&!perto;q++){if(S.zs[q]>=Z_DYING||S.zin[q])continue;const dx=S.zx[q]-B.x,dz=S.zz[q]-B.z;if(dx*dx+dz*dz<36)perto=true}if(perto)continue;
        let b=-1,bd=1600;for(let j=0;j<S.nS;j++){if(!up(j)||S.sin[j]||S.sdrv[j]||S.sbrd[j]||S.sown[j]||S.sfg[j]||S.snac[j]||S.kind[j]!==K_FUZ)continue;const st=S.ss[j];if(st!==S_FORM&&st!==S_LOAD&&st!==S_GUARD)continue;
          const dx=S.sx[j]-B.x,dz=S.sz[j]-B.z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=j}}
        if(b>=0){B.by=b;S.sbnd[b]=1;S.sown[b]=1;if(S.ss[b]===S_LOAD){S.slt[b]=S.st[b];S.ss[b]=S_FORM;S.st[b]=0}S._re=1}}
      if(B.by>=0){S.slx[B.by]=B.x;S.slz[B.by]=B.z;S.slf[B.by]=Math.atan2(B.x-S.sx[B.by],B.z-S.sz[B.by])}}}
  // mandar alguém buscar a bandeira (o jogador tocou nela): o homem j vai até a mais perto
  S.buscaBand=function(j){if(!S.band.length||j<0||!up(j)||S.sin[j]||S.sdrv[j]||S.snac[j])return false;const kj=S.kind[j];if(kj===K_CAP||kj===K_CIR||kj===K_TAM||kj===K_PIO||kj===K_BAN||kj===K_BN2)return false;
    let b=null,bd=1e9;S.band.forEach(function(B){const dx=S.sx[j]-B.x,dz=S.sz[j]-B.z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=B}});if(!b)return false;if(b.by>=0&&b.by!==j&&S.sbnd[b.by]){S.sbnd[b.by]=0;S.sown[b.by]=0}
    b.by=j;S.sbnd[j]=1;S.sown[j]=1;S.saq[j]=-1;S.satk[j]=-1;if(S.ss[j]===S_LOAD){S.slt[j]=S.st[j];S.ss[j]=S_FORM;S.st[j]=0}S.slx[j]=b.x;S.slz[j]=b.z;S._re=1;return true};
  // o berrador que quem atira deve derrubar primeiro: o mais perto, ao alcance (30% mais longe que o normal), que ainda não berrou (até seis mosquetes nele)
  function grAlvo(x,z,range){let b=-1,bd=range*range;for(let i=0;i<S.nZ;i++){if(!S.zgr[i]||S.zgD[i]||S.zs[i]>=Z_DYING||S.zin[i]||ZAIM[i]>=6)continue;const dx=S.zx[i]-x,dz=S.zz[i]-z,d2=dx*dx+dz*dz;if(d2>=bd)continue;
      if(S.fogoLos&&fogoBarrado(x,z,S.zx[i],S.zz[i]))continue;bd=d2;b=i}return b}
  // o jogador manda o mordido deitar para o cirurgião (ele não sangra até morrer enquanto espera; pode ser devorado)
  S.trata=function(i){if(i<0||i>=S.nS||!S.sinf[i])return false;const st=S.ss[i];if(st===S_DOWN){S.scau[i]=1;S.ssafe[i]=1;return true}if(!up(i)||st===S_GRAB||S.sin[i]||S.sdrv[i]||S.sbrd[i])return false;
    soltaBand(i);dropCarry(i);if(st===S_HEAL){const w=S.srs[i];S.srs[i]=-1;if(w>=0&&S.sby[w]===i)S.sby[w]=-1}S.ss[i]=S_DOWN;S.st[i]=0;S.sdk[i]=1;S.sdw[i]=0;S.seat[i]=0;S.smv[i]=0;S.sown[i]=0;S.sbk[i]=-1;S.saq[i]=-1;S.ssaq[i]=0;
    if(S.sbnd[i])S.sbnd[i]=0;S.ssafe[i]=1;S.scau[i]=1;S.down++;if(i===S.man)S.man=-1;S._re=1;return true};
  // o jogador manda dar fim no mordido: o sargento ou o oficial mais perto (senão quem tem arma de fogo) atira; o tiro faz barulho
  S.darFim=function(i){if(i<0||i>=S.nS||S.ss[i]>=S_DYING)return -1;let b=-1,bd=1e9;for(let j=0;j<S.nS;j++){if(j===i||!up(j)||S.sin[j]||S.sdrv[j])continue;const kj=S.kind[j];if(!CLS[kj].gun)continue;
      const dx=S.sx[j]-S.sx[i],dz=S.sz[j]-S.sz[i],d2=(dx*dx+dz*dz)*(kj===K_SGT||kj===K_CAP?.35:1);if(d2<bd){bd=d2;b=j}}
    if(b>=0){S.sf[b]=Math.atan2(S.sx[i]-S.sx[b],S.sz[i]-S.sz[b]);S.events.push([CLS[S.kind[b]].gun===2?9:1,S.sx[b],S.sz[b],S.sf[b]]);noise(S.sx[b],S.sz[b],60)}
    soltaBand(i);S.smc[i]=5;S.sinf[i]=0;S.scau[i]=0;S.saq[i]=-1;if(S.sbnd[i])S.sbnd[i]=0;S.events.push([69,S.sx[i],S.sz[i],i,b]);die(i);if(i===S.man)S.man=-1;S._re=1;return b};
  // cartuchos: o corpo com cartuchos mais perto de (x, z), até r metros; mandar o homem i buscá-los
  S.pickCorpo=function(x,z,r){let b=-1,bd=r*r;for(let c=0;c<S.nC;c++){if(!S.camm[c])continue;const dx=S.cx[c]-x,dz=S.cz[c]-z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=c}}return b};
  S.saquear=function(i,c){if(i<0||i>=S.nS||!up(i)||c<0||c>=S.nC||!S.camm[c]||S.sin[i]||S.sdrv[i]||S.sbrd[i])return false;const st=S.ss[i];if(st!==S_FORM&&st!==S_LOAD&&st!==S_GUARD&&st!==S_AIM)return false;
    for(let j=0;j<S.nS;j++)if(j!==i&&S.saq[j]===c)return false;if(st===S_GUARD||st===S_AIM){S.ss[i]=S_FORM;S.st[i]=0;S.stg[i]=-1}S.saq[i]=c;S.saqT[i]=0;S.satk[i]=-1;if(S.sbnd[i]){S.sbnd[i]=0}return true};
  // ---------- v65: GENTE DA ESTRADA.''')
open('boneco/camp_sim.js','w',encoding='utf-8').write(s);print('sim v93 ok',len(s))
