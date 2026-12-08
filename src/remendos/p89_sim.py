# v89: a janela do mundo pode mudar de tamanho no meio da campanha (a de Hougoumont é maior). As grades da simulação (vizinhos,
# obstáculos, navegação) nascem do tamanho maior (o.halfMax); HALF passa a ser o tamanho da janela de agora, e janela() troca-o.
# Lê boneco/camp_sim.js.v88 e escreve boneco/camp_sim.js
import sys
s=open('boneco/camp_sim.js.v88',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p89_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
rep("const HALF=o.half||150,GN=Math.ceil(2*(HALF+12)/CELL),G0=-(HALF+12),","let HALF=o.half||150;const HM=Math.max(HALF,o.halfMax||0),GN=Math.ceil(2*(HM+12)/CELL),G0=-(HM+12),")
rep("const ON=Math.ceil(2*(HALF+60)/OC),O0=-(HALF+60),","const ON=Math.ceil(2*(HM+60)/OC),O0=-(HM+60),")
rep("NN=Math.ceil(2*(HALF+12)/NC),N0=-(HALF+12),","NN=Math.ceil(2*(HM+12)/NC),N0=-(HM+12),")
rep("S.janela=function(dx,dz,ob,casas){","S.janela=function(dx,dz,ob,casas,half){if(half&&half<=HM){HALF=half;S.HALF=half}")
# ---- v89d. (1) VIRAR SEM DAR A VOLTA: a âncora de uma formação é a frente dela (na coluna, a cabeça). Numa ordem para o lado ou
# para trás, a formação girava em volta da frente antiga e os homens iam primeiro para trás dela, para longe do destino (numa
# ordem para trás, 86 de 87 homens se afastavam até 42 m antes de ir). Agora a frente passa para a ponta da formação que fica
# mais perto do destino (no quadrado, o meio) e só então a formação anda; o mesmo para um pelotão. (2) A REVISTA NÃO PRENDE
# NINGUÉM: se um homem não alcança o lugar dele lá dentro, depois de 30 s ela termina com quem está; se sobra infectado lá
# dentro que ninguém alcança ou ninguém consegue entrar, depois de 60 s todos saem e voltam; se a companhia se afasta mais de
# 70 m, também (evento 58)
rep("  // ordem de marcha: a companhia, a seção ou o homem escolhido vai para (x, z); a frente fica virada para onde vai (ou para f)\n",
    "  // v89d: a frente de uma formação virada para f: a ponta dela mais adiante nessa direção, no meio de lado (no quadrado, o centro).\n"
    "  // sec<0: a companhia (as seções que andam com ela); senão, essa seção. Devolve [x, z da frente, x, z do centro] ou null\n"
    "  // v89d: com o destino (tx, tz), a frente vai adiante o fundo da formação (o comprimento da coluna), sem passar do destino: a\n"
    "  // formação se refaz toda do lado de lá e ninguém anda para longe dele (só o que a própria vaga final pedir)\n"
    "  function frenteEm(f,sec,tx,tz){const ok=function(i){if(!up(i)||S.sown[i]||S.shs[i]>=0||S.sdrv[i]||S.sbrd[i])return false;const k=S.sec[i];return sec>=0?k===sec:(k>=0&&!S.secOwn[k])};let cx=0,cz=0,n=0;\n"
    "    for(let i=0;i<S.nS;i++)if(ok(i)){cx+=S.sx[i];cz+=S.sz[i];n++}if(!n)return null;cx/=n;cz/=n;const F=fwd(f);let vm=-1e9;for(let i=0;i<S.nS;i++)if(ok(i)){const v=(S.sx[i]-cx)*F[0]+(S.sz[i]-cz)*F[1];if(v>vm)vm=v}\n"
    "    if(sec>=0?S.sform[sec]===3:S.form==='quadrado')vm=0;\n"
    "    if(tx!==undefined){let D=0;if(sec>=0){for(let i=0;i<S.nS;i++)if(ok(i)){const v=(S.slx[i]-SCX[sec])*SFX[sec]+(S.slz[i]-SCZ[sec])*SFZ[sec];if(-v>D)D=-v}}else{const Fo=fwd(S.gf);for(let i=0;i<S.nS;i++)if(ok(i)){const v=(S.slx[i]-S.ax)*Fo[0]+(S.slz[i]-S.az)*Fo[1];if(-v>D)D=-v}}\n"
    "      const pt=(tx-cx)*F[0]+(tz-cz)*F[1];vm=Math.min(vm+Math.min(D,60),Math.max(vm,pt))}\n"
    "    return [cx+F[0]*vm,cz+F[1]*vm,cx,cz]}\n"
    "  // ordem de marcha: a companhia, a seção ou o homem escolhido vai para (x, z); a frente fica virada para onde vai (ou para f)\n")
rep("else if(S.sel<0){if(f===undefined){const dx=x-S.ax,dz=z-S.az;f=dx*dx+dz*dz>9?Math.atan2(dx,dz):S.gf}S.gx=x;S.gz=z;S.gf=f;S._og=7}",
    "else if(S.sel<0){const c0=frenteEm(S.gf,-1);if(f===undefined){const ox=c0?c0[2]:S.ax,oz=c0?c0[3]:S.az,dx=x-ox,dz=z-oz;f=dx*dx+dz*dz>9?Math.atan2(dx,dz):S.gf}\n"
    "      if(Math.abs(wrap(f-S.gf))>.7){const q=frenteEm(f,-1,x,z);if(q){S.ax=q[0];S.az=q[1];APn[16]=0}}S.gx=x;S.gz=z;S.gf=f;S._og=7}")
rep("else{const s=S.sel;ownSec(s);S.secOwn[s]=1;S.secSolto[s]=1;if(f===undefined){const dx=x-S.sax[s],dz=z-S.saz[s];f=dx*dx+dz*dz>4?Math.atan2(dx,dz):S.secf[s]}S.secx[s]=x;S.secz[s]=z;S.secf[s]=f}S.reslot();",
    "else{const s=S.sel,era=S.secOwn[s];ownSec(s);S.secOwn[s]=1;S.secSolto[s]=1;const f0=S.secf[s];if(f===undefined){const c0=frenteEm(f0,s),ox=c0?c0[2]:S.sax[s],oz=c0?c0[3]:S.saz[s],dx=x-ox,dz=z-oz;f=dx*dx+dz*dz>4?Math.atan2(dx,dz):f0}\n"
    "      if(!era||Math.abs(wrap(f-f0))>.7){const q=frenteEm(f,s,x,z);if(q){S.sax[s]=q[0];S.saz[s]=q[1];APn[s]=0}}S.secx[s]=x;S.secz[s]=z;S.secf[s]=f}S.reslot();")
rep("if(!nall){h.lt=0;continue}","if(!nall){h.lt=0;h.ts=0;continue}h.ts=(h.ts||0)+.4;")
rep("let zn=0;for(let i=0;i<S.nZ;i++)if(S.zin[i]===k+1&&S.zs[i]<Z_DYING)zn++;if(zn||nin<nall){h.lt=0;continue}h.lt+=.4;if(h.lt<3)continue;h.looted=1;",
    "let zn=0;for(let i=0;i<S.nZ;i++)if(S.zin[i]===k+1&&S.zs[i]<Z_DYING)zn++;const longe=Math.hypot(S.ax-h.x,S.az-h.z)>70;\n"
    "        if((h.ts>60&&(zn||!nin))||(longe&&h.ts>8)){h.lt=0;h.ts=0;for(let i=0;i<S.nS;i++){if(S.shs[i]!==k||!up(i))continue;if(S.sin[i])S.sst[i]=3;else leaveParty(i)}S.events.push([58,h.x,h.z,longe?2:zn?1:0]);continue}\n"
    "        if(zn||!nin||(nin<nall&&h.ts<30)){h.lt=0;continue}h.lt+=.4;if(h.lt<3)continue;h.looted=1;h.ts=0;")
# ---- v89d. (3) S.junta: o cartão da companhia chama de volta quem foi mandado sozinho e os pelotões destacados (a guarnição das
# casas, a revista, quem arrasta ou trata um ferido e quem constrói continuam no que estão); devolve quantos voltaram
rep("  S.setForm=function(n){S.form=n;S.sform.fill(0);S.reslot()};",
    "  S.junta=function(){let n=0;for(let s=0;s<16;s++)if(S.secOwn[s]===1){S.secOwn[s]=0;S.secSolto[s]=0;S.sform[s]=0;S.sfil[s]=0;n++}\n"
    "    for(let i=0;i<S.nS;i++){if(!up(i)||!S.sown[i]||S.shs[i]>=0||S.sdrv[i]||S.sbrd[i]||S.ss[i]===S_BUILD||S.ss[i]===S_DRAG||S.ss[i]===S_HEAL)continue;S.sown[i]=0;S.sbk[i]=-1;S.satk[i]=-1;n++}S.man=-1;S.reslot();return n};\n"
    "  S.setForm=function(n){S.form=n;S.sform.fill(0);S.reslot()};")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s);print('sim v89 ok',len(s))
