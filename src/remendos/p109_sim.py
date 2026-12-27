# v109: roda o p108_sim.py e aplica por cima O CORPO FICA ONDE CAIU DENTRO DA CASA.
# Cada corpo guarda a casa (S.cin, id+1) e a altura na escada (S.cup, 0 = térreo, 1 = andar de cima) de quem morreu: infectado ou
# soldado. A página desenha o corpo no piso da casa (e no andar de cima, se foi lá). Antes o corpo ia para a altura do terreno
# debaixo da casa: o infectado caía no andar de cima e o corpo aparecia no térreo, ou sumia debaixo do piso.
# Um infectado parado só vai comer um corpo do andar de cima se ele mesmo está lá em cima, na mesma casa.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p108_sim.py'): sys.exit('p109_sim: o p108_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p109_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
rep("cpose:U8(MAXC),ckind:U8(MAXC),","cpose:U8(MAXC),cin:new Uint16Array(MAXC),cup:F32(MAXC),ckind:U8(MAXC),")
rep("const i=S.nC++;S.csrc[i]=0;","const i=S.nC++;S.csrc[i]=0;S.cin[i]=0;S.cup[i]=0;")
rep("S.zs[i]=Z_DEAD;S.addCorpse(S.zx[i],S.zz[i],S.zf[i],7+S.ztype[i],0,0,50+S.zdk[i]);S.zfree.push(i)}",
    "S.zs[i]=Z_DEAD;{const ci=S.addCorpse(S.zx[i],S.zz[i],S.zf[i],7+S.ztype[i],0,0,50+S.zdk[i]);if(ci>=0&&S.zin[i]){S.cin[ci]=S.zin[i];S.cup[ci]=S.zup[i]}}S.zfree.push(i)}")
rep("if(ci>=0){S.csrc[ci]=i+1;S.camm[ci]=CLS[K].gun===1","if(ci>=0){S.csrc[ci]=i+1;if(S.sin[i]){S.cin[ci]=S.sin[i];S.cup[ci]=S.sup[i]}S.camm[ci]=CLS[K].gun===1")
# troca de janela: as casas mudam de número
rep("    for(let i=0;i<S.nS;i++){if(S.sin[i])S.sin[i]=map[S.sin[i]];","    for(let i=0;i<S.nC;i++)if(S.cin[i]){S.cin[i]=map[S.cin[i]];if(!S.cin[i])S.cup[i]=0}\n    for(let i=0;i<S.nS;i++){if(S.sin[i])S.sin[i]=map[S.sin[i]];")
rep("if(S.ckind[c]<1||S.cmeat[c]<=0)continue;const dx=S.cx[c]-S.zx[i],dz=S.cz[c]-S.zz[i],d2=(dx*dx+dz*dz)*(S.ckind[c]===9?.55:1);",
    "if(S.ckind[c]<1||S.cmeat[c]<=0)continue;if((S.cup[c]>=.5)!==(S.zup[i]>=.5)||(S.cup[c]>=.5&&S.cin[c]!==S.zin[i]))continue;const dx=S.cx[c]-S.zx[i],dz=S.cz[c]-S.zz[i],d2=(dx*dx+dz*dz)*(S.ckind[c]===9?.55:1);")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s)
print('p109_sim: ok')
