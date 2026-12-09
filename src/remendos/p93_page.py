# v93: roda o p92_page.py (que refaz boneco/camp_page.js a partir da v88 com as correções da v89, v91 e v92) e aplica por cima as
# mecânicas novas da v93 na página (o simulador está em rel/p93_sim.py): a mordida que vira febre, a bandeira no chão, os
# veteranos com apelido, o berrador, o Livro da Companhia, os conhecidos do 2º batalhão e os cartuchos dos caídos. O bloco de
# funções novas está em rel/p93_page.js; aqui ficam os encaixes nos lugares de sempre (desenho, toques, ficha, falas, ponto salvo)
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p92_page.py'): sys.exit('p93_page: o p92_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p93_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# ---- o bloco novo, antes do "jogo deitado"
J=open('rel/p93_page.js',encoding='utf-8').read()
rep('// v73: o jogo se joga deitado',J+'// v73: o jogo se joga deitado')

# ---- a campanha nova: quais figuras levam mosquete (os cartuchos do corpo), a chance do berrador e a da mordida por dificuldade;
# tudo o que a v93 guarda na página volta a zero (o ponto salvo, se houver, põe de volta logo depois)
rep('kS.pfalha=D.falha;','kS.pfalha=D.falha;kS.setMus=K_MUS;kS.pgr=[.015,.025,.035][CFG.dif]||.025;kS.pmord=[.14,.2,.26][CFG.dif]||.2;')
rep('kCasaG=null;if(kCarga){kCargaAplica(kS,kCarga);kCarga=null}','kCasaG=null;kV93Reset();if(kCarga){kCargaAplica(kS,kCarga);kCarga=null}')

# ---- o desenho: o anel esverdeado debaixo do mordido (pulsa com a febre), o homem ajoelhado recolhendo cartuchos e o berrador
# (claro, pálido; ao se preparar para berrar, joga a cabeça para trás e pisca)
rep('kHurt=kFlat(r2,CampSim.MAXS,0xd23a2a,.9);','kHurt=kFlat(r2,CampSim.MAXS,0xd23a2a,.9);kMordR=kFlat(r2,CampSim.MAXS,0x8fbf3a,.8);')
rep('kFrame++;let n=0,nr=0,nh=0;const L=kLive,SA=kSh.A,RA=kRing.A,HA=kHurt.A,man=S.man;',
    'kFrame++;let n=0,nr=0,nh=0,nmr=0;const L=kLive,SA=kSh.A,RA=kRing.A,HA=kHurt.A,MA=kMordR.A,man=S.man;')
rep("if(sel||K===1){const b=i===man?1.5:1;RA[nr*16]=RA[nr*16+10]=b;kOnGnd(RA,nr*16,S.sx[i],S.sz[i],.04);nr++}}",
    "if(sel||K===1){const b=i===man?1.5:1;RA[nr*16]=RA[nr*16+10]=b;kOnGnd(RA,nr*16,S.sx[i],S.sz[i],.04);nr++}\n"
    "    if(S.sinf[i]&&st<ST.S_DYING&&!S.sin[i]&&!drv){const r=S.sinf[i]===2?.92+.14*Math.sin(S.time*6+i):.8;MA[nmr*16]=MA[nmr*16+10]=r;kOnGnd(MA,nmr*16,S.sx[i],S.sz[i],.05);nmr++}}")
rep('kHurt.m.count=nh;kHurt.m.instanceMatrix.needsUpdate=true;','kHurt.m.count=nh;kHurt.m.instanceMatrix.needsUpdate=true;kMordR.m.count=nmr;kMordR.m.instanceMatrix.needsUpdate=true;')
rep("const drv=S.sdrv[i]&&st<ST.S_GRAB;if(drv){nm='sit';k=S.time%3<.4?1:0;face=S.sf[i]}",
    "const drv=S.sdrv[i]&&st<ST.S_GRAB;if(drv){nm='sit';k=S.time%3<.4?1:0;face=S.sf[i]}else if(S.saq[i]>=0&&S.saqT[i]>0&&st<ST.S_PIN){nm='rise';k=2}")
rep('kCell(L,n,zx,zz,7+S.ztype[i],nm,k,S.zf[i],1,gy,zb,S.zv[i]);',
    "let tz=1;if(S.zgr[i]&&!S.zgD[i]&&st<ST.Z_DYING){tz=1.45;if(S.zgT[i]>0){tz=1.55+.5*Math.abs(Math.sin(S.time*9));nm='hit';k=Math.min(5,S.zgT[i]/2.2*6)}}kCell(L,n,zx,zz,7+S.ztype[i],nm,k,S.zf[i],tz,gy,zb,S.zv[i]);")

# ---- os acontecimentos novos (60 a 70) e as contas dos veteranos e do livro (todos os acontecimentos passam por kEv93b)
rep('let nsh=0;S.events.forEach(function(e){const k=e[0];','let nsh=0;S.events.forEach(function(e){const k=e[0];kEv93b(S,e);')
rep("    else if(k===59){if(Math.random()<.4)kGrito(S,'gr_gol',e[3],e[1],e[2])}",
    "    else if(k===59){if(Math.random()<.4)kGrito(S,'gr_gol',e[3],e[1],e[2])}\n    else if(k>=60&&k<=70)kEv93(S,e);")
rep('kAvEv(S);kBarkStep(sim,dt,S);kSalvoStep(dt,S);','kAvEv(S);kBarkStep(sim,dt,S);kSalvoStep(dt,S);kV93Step(S,sim);')
# o fim de uma luta de verdade (mais de 15 s) conta para os veteranos
rep("if(B.calmo>6){B.luta=false;B.mar=Math.max(B.mar,30);if(B.lt>15)kBark(S,'fim')}",
    "if(B.calmo>6){B.luta=false;B.mar=Math.max(B.mar,30);if(B.lt>15){kBark(S,'fim');kVetLuta(S)}}")
# as falas novas: o intervalo mínimo de cada ocasião (s)
rep('cen:90,tir:14}','cen:90,tir:14,mrd:25,arh:30,feb:40,vir:15,prd:30,bcai:20,bpe:30,bra:60,con:100,saq:40,gri:20,gr2:30}')

# ---- os toques: na bandeira caída (alguém vai buscá-la) e, com um homem escolhido, num caído com cartuchos (ele vai recolhê-los)
rep('      else if(hi>=0&&!S.H[hi].looted){const n=S.search(hi);',
    '      else if(S.band.length&&kBandToque(S,p[0],p[1])){}\n      else if(S.man>=0&&kSaqToque(S,S.pickCorpo(p[0],p[1],.9))){}\n      else if(hi>=0&&!S.H[hi].looted){const n=S.search(hi);')

# ---- a ficha: o apelido, veterano ou calejado, mordido ou com febre; os botões Cirurgião e Dar fim só para o mordido
rep("kHudSet('kc-rank',kPat(i));kHudSet('kc-name',kNome(i));",
    "kHudSet('kc-rank',tr(kPat(i))+(S.svet[i]===2?trL(' · calejado',' · hardened'):S.svet[i]===1?trL(' · veterano',' · veteran'):''));kHudSet('kc-name',kNomeV(i));")
rep("kHudSet('kc-state',S.sgar[i]&&","kHudSet('kc-state',kInfTxt(S,i)+tr(S.sgar[i]&&")
rep(":K_EST[st]||'');",":K_EST[st]||''));")
rep("kHudSet('kc-d-nome',kNome(i));","kHudSet('kc-d-nome',kNomeV(i));")
rep("el.hidden=false;const K=S.kind[i],sec=S.sec[i],st=S.ss[i],fs=S.sset[i]||(K===7?14:K);",
    "el.hidden=false;const K=S.kind[i],sec=S.sec[i],st=S.ss[i],fs=S.sset[i]||(K===7?14:K);"
    "{const inf=!!S.sinf[i]&&st<CampSim.ST.S_DYING,a=document.getElementById('k-cirg'),b=document.getElementById('k-dfim');if(a&&a.hidden===inf)a.hidden=!inf;if(b&&b.hidden===inf)b.hidden=!inf}")
rep("if(o==='fila'){S.release(S.man);S.man=-1;kArm=null}",
    "if(o==='fila'){S.release(S.man);S.man=-1;kArm=null}\n"
    "    else if(o==='cirurg'){const i=S.man;if(S.trata(i)){kToast(trL(kNomeV(i)+' se deita à espera do cirurgião',kNomeV(i)+' lies down to wait for the surgeon'));S.man=-1;kArm=null}else kToast(trL('Agora não dá: ele está preso na luta','Not now: he is caught in the fight'))}\n"
    "    else if(o==='darfim'){const i=S.man,t=performance.now();if(!kDfimT||t-kDfimT>3500){kDfimT=t;kToast(trL('Dar fim em '+kNomeV(i)+'? Toque de novo em Dar fim para confirmar','End it for '+kNomeV(i)+'? Tap End it again to confirm'));return}kDfimT=0;S.darFim(i);S.man=-1;kArm=null}")

# ---- o ponto salvo: de cada homem, a mordida, o veterano, o apelido e as contas (d[17]); os infectados que eram berradores; as
# bandeiras no chão, as perdidas e o livro. Os homens do começo voltam pelo lugar na lista (o porta-bandeira novo volta com a
# bandeira, e o que a deixou cair, como fuzileiro)
rep('r2(S.slf[i])]])}','r2(S.slf[i])],kV93(i)])}')
rep('S.zv[i]?1:0]);','S.zv[i]?1:0,S.zgr[i]&&!S.zgD[i]?1:0]);')
rep('seen:kSeen?Array.from(kSeen):[],','seen:kSeen?Array.from(kSeen):[],band:S.band.map(function(B){return [B.k,X(B.x),Z(B.z),r2(B.f||0)]}),bperd:S.bperd||0,livro:kLivro,')
rep('if(i<n0&&!usado[i]&&S.kind[i]===d[0]&&S.sec8[i]===d[1])j=i;','if(i<n0&&!usado[i]&&((S.kind[i]===d[0]&&S.sec8[i]===d[1])||d[17]))j=i;')
rep('if(d[12]!==undefined){S.skl[j]=d[12];S.srif[j]=d[13]?1:0}',
    'if(d[12]!==undefined){S.skl[j]=d[12];S.srif[j]=d[13]?1:0}if(d[17]){if(S.kind[j]!==d[0]||S.sec8[j]!==d[1]){S.kind[j]=d[0];S.sec8[j]=d[1];if(d[1]<0)S.sec[j]=-1}if(d[14]!==undefined)S.sfc[j]=d[14];kV93Aplica(S,j,d[17])}')
rep('S.time=G.time||0;S.lost=G.lost||0;if(G.kills)S.kills=G.kills;','S.time=G.time||0;S.lost=G.lost||0;if(G.kills)S.kills=G.kills;S.bperd=G.bperd||0;if(G.livro)kLivro=G.livro.slice();')
rep('const i=S.addZombie(x,z,q[2],ST.Z_IDLE,false,!!q[4]);if(i>=0&&q[3])S.zsp[i]=q[3]',
    'const i=S.addZombie(x,z,q[2],ST.Z_IDLE,false,!!q[4]);if(i>=0&&q[3])S.zsp[i]=q[3];if(i>=0){const g=q[5]?1:0;if(S.zgr[i]!==g){S.ngr+=g?1:-1;S.zgr[i]=g;if(g)S.zsp[i]=Math.min(S.zsp[i],1.3)}}')
rep('  S.events.length=ev0}','  (G.band||[]).forEach(function(b){S.band.push({k:b[0],set:b[0]===7?14:6,x:b[1]-kOx,z:b[2]-kOz,f:b[3]||0,t:0,by:-1,de:-1})});\n  S.events.length=ev0}')
open('boneco/camp_page.js','w',encoding='utf-8').write(s);print('page v93 ok',len(s))
