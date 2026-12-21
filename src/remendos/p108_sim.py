# v108: roda o p107_sim.py e aplica por cima OS INFECTADOS QUE SOBEM A ESCADA.
# Antes, quem estava no andar de cima de uma casa era intocável: os infectados não o viam, não o escolhiam como presa e não subiam.
# Agora o infectado tem a sua altura na escada (S.zup, de 0 a 1, como o S.sup dos homens): vê e persegue quem está em cima, entra na
# casa, vai ao pé da escada, sobe e ataca lá em cima; desce quando a presa está em baixo ou fora. Só há golpe entre quem está no
# mesmo andar (dos dois lados). Os homens de baixo não atiram nem golpeiam quem está em cima; os de cima golpeiam só quem está em cima.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p107_sim.py'): sys.exit('p108_sim: o p107_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p108_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
rep("  const ZAS=S.zass=new Uint8Array(MAXZ),","  const ZUP=S.zup=F32(MAXZ);let NZM=0,sobeF=0;\n  const ZAS=S.zass=new Uint8Array(MAXZ),")
rep("  S.addZombie=function(x,z,type,state,fast,viral){const i=S.zfree.length?S.zfree.pop():","  S.addZombie=function(x,z,type,state,fast,viral){const i=S.addZombie0(x,z,type,state,fast,viral);if(i>=0)ZUP[i]=0;return i};\n  S.addZombie0=function(x,z,type,state,fast,viral){const i=S.zfree.length?S.zfree.pop():")
# quem procura um infectado: 0 = não vê os de cima (o normal); 1 = vê todos (o homem de cima a atirar); 2 = só os de cima (o golpe dele)
rep("for(let i=head[a*GN+b];i>=0;i=next[i]){if(S.zs[i]>=Z_DYING)continue;\n        const dx=S.zx[i]-x,dz=S.zz[i]-z,d2=dx*dx+dz*dz;if(d2>=bd)continue;",
    "for(let i=head[a*GN+b];i>=0;i=next[i]){if(S.zs[i]>=Z_DYING)continue;if(NZM===2?ZUP[i]<.5:(NZM===0&&ZUP[i]>=.5))continue;\n        const dx=S.zx[i]-x,dz=S.zz[i]-z,d2=dx*dx+dz*dz;if(d2>=bd)continue;",2)
rep("FB_H=hq&&S.sup[i]>=1?3.7:1.45}","FB_H=hq&&S.sup[i]>=1?3.7:1.45;NZM=S.sup[i]>=.5?1:0}")
rep("let zi=nearestZ(S.sx[i],S.sz[i],C.reach,S.sf[i],PI);","if(NZM)NZM=2;let zi=nearestZ(S.sx[i],S.sz[i],C.reach,S.sf[i],PI);if(NZM)NZM=1;")
rep("    let za=0;const frame=(S.frame=(S.frame|0)+1),","    NZM=0;let za=0;const frame=(S.frame=(S.frame|0)+1),")
# o campo de distâncias volta a contar quem está em cima (a porta da casa dele): agora há como chegar lá
rep("for(let i=0;i<S.nS;i++){if(S.ss[i]>=S_PIN||S.sup[i]>=1)continue;if(S.sin[i]){const h=S.H[S.sin[i]-1];","for(let i=0;i<S.nS;i++){if(S.ss[i]>=S_PIN)continue;if(S.sin[i]){const h=S.H[S.sin[i]-1];")
# ver: quem está em cima também é presa (um pouco menos apetecível para quem está noutro andar)
rep("if(sj>=S_DYING||sj===S_PIN||S.sup[j]>=1)continue;if(sj===S_DOWN&&S.snea[j]>=4)continue;const dx=S.sx[j]-S.zx[i],dz=S.sz[j]-S.zz[i],d2=(dx*dx+dz*dz)*(sj===S_DOWN?.8:1+S.snat[j]*.9)*(S.sin[j]!==S.zin[i]?cw7:1);",
    "if(sj>=S_DYING||sj===S_PIN)continue;if(sj===S_DOWN&&S.snea[j]>=4)continue;const dx=S.sx[j]-S.zx[i],dz=S.sz[j]-S.zz[i],d2=(dx*dx+dz*dz)*(sj===S_DOWN?.8:1+S.snat[j]*.9)*(S.sin[j]!==S.zin[i]?cw7:1)*((S.sup[j]>=.5)!==(ZUP[i]>=.5)?1.6:1);")
# bater: só no mesmo andar
rep("if(dx*dx+dz*dz>2.0||S.sin[j]!==S.zin[i]||S.sup[j]>=.5){unAtk(i);S.zs[i]=Z_CHASE;continue}","if(dx*dx+dz*dz>2.0||S.sin[j]!==S.zin[i]||(S.sup[j]>=.5)!==(ZUP[i]>=.5)){unAtk(i);S.zs[i]=Z_CHASE;continue}")
rep("else if(s2===Z_CHASE){const j=S.ztg[i];if(j<0||S.ss[j]>=S_DYING||S.sup[j]>=1){S.zs[i]=Z_IDLE;","else if(s2===Z_CHASE){const j=S.ztg[i];if(j<0||S.ss[j]>=S_DYING){S.zs[i]=Z_IDLE;")
rep("if(d2<1.0&&S.sin[j]===S.zin[i]&&!(S.fogoLos&&!S.zin[i]&&muroPerto0(S.zx[i],S.zz[i],tx,tz))){","if(d2<1.0&&S.sin[j]===S.zin[i]&&(S.sup[j]>=.5)===(ZUP[i]>=.5)&&!(S.fogoLos&&!S.zin[i]&&muroPerto0(S.zx[i],S.zz[i],tx,tz))){")
# a escada: sobe atrás de quem está em cima na mesma casa; senão, quem está em cima (ou a meio) desce
rep("      // trincheiras: atravessa devagar\n","""      if(ZUP[i]>0&&!S.zin[i])ZUP[i]=0;
      sobeF=0;if(S.zin[i]){const hz=S.H[S.zin[i]-1],E=hz?hz.esc:null,j=s2===Z_CHASE?S.ztg[i]:-1,sobe=!!E&&j>=0&&S.sin[j]===S.zin[i]&&S.sup[j]>=.5;
        if(!E)ZUP[i]=0;
        // ainda no vão por onde entrou (a marca vem 1,5 m antes dele): primeiro acaba de entrar, a direito
        else if(ZUP[i]<=0&&!inside(hz,S.zx[i],S.zz[i])){if(sobe||(j>=0&&S.sin[j]===S.zin[i])){const dv=doorOf(hz,S.zx[i],S.zz[i],true);if(dv){const ex=S.zx[i]-dv.x,ez=S.zz[i]-dv.z,sd=ex*dv.nx+ez*dv.nz,lat=Math.abs(-ex*dv.nz+ez*dv.nx);tgt=false;S.zdt[i]=0;
              if(lat<.2||sd<-.3){tx=dv.x-dv.nx*1.0;tz=dv.z-dv.nz*1.0}else{const k=Math.max(.75,sd);tx=dv.x+dv.nx*k;tz=dv.z+dv.nz*k}}}}
        else if(sobe){if(ZUP[i]<1){tgt=false;if(ZUP[i]<=0){sobeF=1;tx=E[0];tz=E[1];const ex=tx-S.zx[i],ez=tz-S.zz[i];if(ex*ex+ez*ez<.25)ZUP[i]=.002}
            if(ZUP[i]>0){S.zdt[i]=0;tx=E[2];tz=E[3];const Le=Math.hypot(E[2]-E[0],E[3]-E[1])||1,r=Math.hypot(E[2]-S.zx[i],E[3]-S.zz[i]);ZUP[i]=r<.3?1:Math.max(.002,Math.min(.999,1-r/Le));sp*=.75}}}
        else if(ZUP[i]>0){S.zdt[i]=0;tgt=false;if(ZUP[i]>=1){tx=E[2];tz=E[3];const ex=tx-S.zx[i],ez=tz-S.zz[i];if(ex*ex+ez*ez<.25)ZUP[i]=.998}
          if(ZUP[i]<1){tx=E[0];tz=E[1];const Le=Math.hypot(E[2]-E[0],E[3]-E[1])||1,r=Math.hypot(E[0]-S.zx[i],E[1]-S.zz[i]);ZUP[i]=r<.3?0:Math.max(.001,Math.min(.998,r/Le));sp*=.75}}}
      // trincheiras: atravessa devagar
""")
# na escada e em cima, os móveis do andar de baixo não contam (só as paredes da casa)
rep("const zh2=S.zin[i]?S.H[S.zin[i]-1]:null,hb=pushOut(S.zx,S.zz,i,.3,zh2?zh2.ob:-2);","const zh2=S.zin[i]?S.H[S.zin[i]-1]:null,hb=zh2&&ZUP[i]>0?-1:pushOut(S.zx,S.zz,i,.3,zh2?zh2.ob:-2);")
# a medição dos testes passa a levar a altura do infectado
rep("S.zin[zi],S.sin[i],S.sup[i]]);","S.zin[zi],S.sin[i],S.sup[i],ZUP[zi]]);",2)
# o infectado contorna as carroças paradas (antes ficava espetado na ponta de uma delas, a caminho de uma porta)
rep("ZMB[i]=zh2?-1:hb;","ZMB[i]=zh2?-1:hb;if(!zh2&&hb<0&&S.mov.length&&MOVH>=0&&((s2===Z_CHASE&&(S.ztg[i]>=0||(S.ztg[i]<=-10&&S.ztg[i]>-100)))||s2===Z_WALK)&&(S.zx[i]-ox)*dx+(S.zz[i]-oz)*dz<sp*dt*.45){desvCarro(MOVH,S.zx[i],S.zz[i],tx,tz,DT);S.zdx[i]=DT[0];S.zdz[i]=DT[1];S.zdt[i]=2.5;S.znt[i]=2.5}")
# a caminho do pé da escada, o infectado contorna os móveis (dentro das casas não havia desvio: ficava espetado numa mesa)
rep("if(hb>=0&&S.zdt[i]<=0&&!zh2&&!(S.fogoLos&&ZRT[i]>0)){const Bp=obst[hb],mp=Bp.r===undefined?Math.min(Bp.hx,Bp.hz):9,pr=apt||s2===Z_CHASE&&",
    "if(hb>=0&&S.zdt[i]<=0&&(!zh2||sobeF)&&!(S.fogoLos&&ZRT[i]>0&&!zh2)){const Bp=obst[hb],mp=Bp.r===undefined?Math.min(Bp.hx,Bp.hz):9,pr=!zh2&&(apt||s2===Z_CHASE&&")
rep("<(S.fogoLos?(ZAS[i]?8100:484):196);const qx=S.zx[i]-ox,qz=S.zz[i]-oz;if(!pr&&qx*dx+qz*dz<sp*dt*.45){detour(hb,S.zx[i],S.zz[i],tx,tz,.3,DT);S.zdx[i]=DT[0];S.zdz[i]=DT[1];S.zdt[i]=6}}}",
    "<(S.fogoLos?(ZAS[i]?8100:484):196));const qx=S.zx[i]-ox,qz=S.zz[i]-oz;if(!pr&&qx*dx+qz*dz<sp*dt*.45){detour(hb,S.zx[i],S.zz[i],tx,tz,.3,DT);S.zdx[i]=DT[0];S.zdz[i]=DT[1];S.zdt[i]=zh2?1.5:6}}}")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s)
print('p108_sim: ok')
