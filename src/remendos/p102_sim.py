# v102: roda o p101_sim.py e aplica por cima A FORMAÇÃO QUE CABE NO LUGAR.
# Mandada para um pátio, uma rua ou um canto entre muros, a linha da companhia inteira (uns 70 m de frente em duas fileiras) não
# cabia: metade das vagas caía atrás dos prédios, e quem as tinha ficava espremido contra a parede ou dava a volta pelo lado de fora.
# Agora, na ordem, a companhia mede o lugar de destino (de través à frente, da primeira fileira até o fundo da formação): se a linha
# não cabe, ela se desloca de lado até caber (sem sair do lugar livre) e, se nem assim, engrossa: mais fileiras (até 8), até a frente
# caber. Uma ordem nova (ou mudar a formação, ou as fileiras) refaz a conta; em campo aberto nada muda.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p101_sim.py'): sys.exit('p102_sim: o p101_sim falhou')
s=open('boneco/camp_sim.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p102_sim: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# A LINHA SEM BURACOS: cada pelotão na linha com a largura dele (as filas que os homens DELE pedem), lado a lado; antes todos tinham a
# largura do maior (o pelotão de 9 franceses ocupava o mesmo que o de 40, numa fileira só, com buracos dos dois lados), e a linha da
# companhia de Hougoumont tinha 77 m de frente. E as fileiras: as pedidas pelo jogador ou as que o lugar pede (S.rkFit), o que for mais
rep("function files(col,s){const mx=secN(),rk=(s!==undefined&&s>=0&&S.sfil[s])||S.ranks;return col?Math.min(mx,rk+1):Math.ceil(mx/rk)}",
    "function secNk(k){let n=0;for(let i=0;i<S.nS;i++)if(S.sec[i]===k&&up(i)&&!S.sown[i]&&S.kind[i]!==K_SGT)n++;return n}\n"
    "function files(col,s){const mx=secN(),rk=(s!==undefined&&s>=0&&S.sfil[s])||(col?S.ranks:Math.max(S.ranks,S.rkFit||0));return col?Math.min(mx,rk+1):Math.max(1,Math.ceil((s!==undefined&&s>=0?secNk(s):mx)/rk))}")
rep("S.secW=function(){return files(false)*FILE+.45}",
    "S.secW=function(s){if(s!==undefined&&s>=0)return files(false,s)*FILE+.45;let m=0,t=0;for(let k=0;k<S.nSec;k++)if(!S.secOwn[k]){m++;t+=files(false,k)*FILE+.45}return m?t/m:files(false)*FILE+.45}")
rep("const m=own.length,P=[];let back=S.ranks*RANK+1.5;","const m=own.length,P=[];let back=Math.max(S.ranks,S.form==='linha'?S.rkFit||0:0)*RANK+1.5;")
rep("if(S.form==='linha'){for(let k=0;k<m;k++)P.push([(k-(m-1)/2)*W,0,0]);own.sort(function(a,b){return a[1]-b[1]||a[0]-b[0]})}",
    "if(S.form==='linha'){own.sort(function(a,b){return a[1]-b[1]||a[0]-b[0]});let tot=0;const ws=[];for(let k=0;k<m;k++){const w=files(false,own[k][0])*FILE+.45;ws.push(w);tot+=w}let acc=-tot/2;for(let k=0;k<m;k++){P.push([acc+ws[k]/2,0,0]);acc+=ws[k]}}")
rep("S.setForm=function(n){S.form=n;","S.setForm=function(n){S.form=n;S.rkFit=0;")
rep("S.setRanks=function(n){S.ranks=Math.max(1,Math.min(3,n|0));","S.setRanks=function(n){S.rkFit=0;S.ranks=Math.max(1,Math.min(3,n|0));")
# a conta, na ordem da companhia em linha
rep("S.order=function(x,z,f){x=Math.max(-HALF,Math.min(HALF,x));z=Math.max(-HALF,Math.min(HALF,z));",
r'''// v102: O LUGAR LIVRE no destino (x, z) da frente de uma formação virada para f, com fundo D: em cada palmo de fundo (de 0,5 em 0,5 m),
  // quanto chão livre há para cada lado (até 45 m). Devolve [o meio possível mais perto do ponto pedido (de lado, + = direita), a meia
  // largura que cabe ali], ou null se nenhuma largura cabe
  const LUG=[0,0];
  // o chão livre de (x, z) no sentido (dx, dz), até mx metros, passando por cima das coisas pequenas (um poste, um poço, um toco: o que
  // tem menos de 3 m no sentido do raio e chão livre a 2 m dos dois lados de través); um muro (fino ou grosso) ou um prédio param o raio
  function livreQ(x,z){const q=navQ(x,z);return q>=0&&nav[q]===0}
  function raioLongo(x,z,dx,dz,mx){let t=.25;while(t<=mx){if(livreQ(x+dx*t,z+dz*t)){t+=.25;continue}let t2=t;while(t2<=mx&&!livreQ(x+dx*t2,z+dz*t2))t2+=.25;if(t2-t>3)return t-.25;
      const tm=(t+t2)/2,px=x+dx*tm,pz=z+dz*tm;if(!(livreQ(px+dz*2,pz-dx*2)&&livreQ(px-dz*2,pz+dx*2)))return t-.25;t=t2}return mx}
  function lugarLivre(x,z,f,D,h){const F=fwd(f),Rx=F[1],Rz=-F[0];let lo=-1e9,hi=1e9;
    for(let v=0;v<=D+.01;v+=.5){const px=x-F[0]*v,pz=z-F[1]*v,q=navQ(px,pz);if(q<0||nav[q]!==0)continue;const r=raioLongo(px,pz,Rx,Rz,45),l=raioLongo(px,pz,-Rx,-Rz,45);
      if(-l+h>lo)lo=-l+h;if(r-h<hi)hi=r-h}
    if(lo>hi+1e-6)return null;LUG[0]=lo>0?lo:hi<0?hi:0;return LUG}
  // a companhia em linha mandada para (x, z), virada para f: se não cabe, desloca de lado ou engrossa. Devolve o ponto (talvez
  // deslocado)
  function cabeNoLugar(x,z,f){S.rkFit=0;if(S.form!=='linha')return [x,z];let m=0;for(let k=0;k<S.nSec;k++)if(!S.secOwn[k])m++;if(!m)return [x,z];
    const F=fwd(f),Rx=F[1],Rz=-F[0],NK=[];for(let k=0;k<S.nSec;k++)NK.push(S.secOwn[k]?-1:secNk(k));
    for(let R=S.ranks;R<=8;R++){let W=.8;for(let k=0;k<S.nSec;k++)if(NK[k]>=0)W+=Math.max(1,Math.ceil(NK[k]/R))*FILE+.45;const Dp=R*RANK+2.2,L=lugarLivre(x,z,f,Dp,W/2);
      if(L){if(R>S.ranks)S.rkFit=R;return [x+Rx*L[0],z+Rz*L[0]]}}
    S.rkFit=8;return [x,z]}
  S.order=function(x,z,f){x=Math.max(-HALF,Math.min(HALF,x));z=Math.max(-HALF,Math.min(HALF,z));''')
# a companhia: depois de decidir a frente f (e antes de mudar o destino), cabe no lugar?
rep("{const dg=Math.abs(wrap(f-(GFW?GFC:S.gf))),tv=Math.atan2(x-S.ax,z-S.az),ct=Math.hypot(x-S.ax,z-S.az)<2||Math.abs(wrap(tv-f))<.75;",
    "{const cn=cabeNoLugar(x,z,f);x=cn[0];z=cn[1]}\n"
    "      {const dg=Math.abs(wrap(f-(GFW?GFC:S.gf))),tv=Math.atan2(x-S.ax,z-S.az),ct=Math.hypot(x-S.ax,z-S.az)<2||Math.abs(wrap(tv-f))<.75;")
open('boneco/camp_sim.js','w',encoding='utf-8').write(s)
print('p102_sim: ok')
