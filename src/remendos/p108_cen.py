# v108: roda o p107_cen.py e aplica por cima OS PEDAÇOS DO CENÁRIO MENORES.
# O cenário é desenhado em pedaços (quadrados do mapa), e só os que a câmera vê vão para a placa de vídeo. Com pedaços de 50 m, uma
# câmera a 15 m que via um canto de quatro deles desenhava os quatro inteiros. Com pedaços de 25 m desenha-se bem menos por quadro.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p107_cen.py'): sys.exit('p108_cen: o p107_cen falhou')
s=open('boneco/cenario.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p108_cen: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
# os pedaços de desenho (CG = 25 m) deixam de ser os quadrados do mundo (CH = 50 m, que semeiam árvores, bandos e festins: não mudam)
rep("TEXT=REAL?EXT:HALF+22,CH=50,NC=Math.ceil(2*EXT/CH),","TEXT=REAL?EXT:HALF+22,CH=50,NC=Math.ceil(2*EXT/CH),CG=25,NG=Math.ceil(2*EXT/CG),")
rep("for(let i=0;i<NC*NC;i++)G.push(Geo());const gc=(x,z)=>G[Math.min(NC-1,Math.max(0,Math.floor((z+EXT)/CH)))*NC+Math.min(NC-1,Math.max(0,Math.floor((x+EXT)/CH)))];",
    "for(let i=0;i<NG*NG;i++)G.push(Geo());const gc=(x,z)=>G[Math.min(NG-1,Math.max(0,Math.floor((z+EXT)/CG)))*NG+Math.min(NG-1,Math.max(0,Math.floor((x+EXT)/CG)))];")
# o capim e as miudezas de cada quadrado do mundo, repartidos pelos quatro pedaços de desenho dele
rep("capim(G[cz*NC+cx],{mat:()=>'grass',h:()=>0},[x0,x0+CH,z0,z0+CH],o.capim||330,REAL?Math.floor(hash2(Math.round((CX+x0)/CH)+31,Math.round((CZ+z0)/CH)+57)*1e5):cz*7+cx,{avoid:(x,z)=>chao(x,z)!=='grass'||naCasa(x,z)});miudezas(G[cz*NC+cx],[x0,x0+CH,z0,z0+CH],o.flores||190,REAL?Math.floor(hash2(Math.round((CX+x0)/CH)+71,Math.round((CZ+z0)/CH)+13)*1e5):cz*11+cx+3,(x,z)=>chao(x,z)!=='grass'||naCasa(x,z))}",
    "for(let q=0;q<4;q++){const xa=x0+(q&1)*CG,za=z0+(q>>1)*CG,gq=gc(xa+CG/2,za+CG/2);capim(gq,{mat:()=>'grass',h:()=>0},[xa,xa+CG,za,za+CG],Math.round((o.capim||330)/4),(REAL?Math.floor(hash2(Math.round((CX+x0)/CH)+31,Math.round((CZ+z0)/CH)+57)*1e5):cz*7+cx)+q*7919,{avoid:(x,z)=>chao(x,z)!=='grass'||naCasa(x,z)});miudezas(gq,[xa,xa+CG,za,za+CG],Math.round((o.flores||190)/4),(REAL?Math.floor(hash2(Math.round((CX+x0)/CH)+71,Math.round((CZ+z0)/CH)+13)*1e5):cz*11+cx+3)+q*7919,(x,z)=>chao(x,z)!=='grass'||naCasa(x,z))}}")
open('boneco/cenario.js','w',encoding='utf-8').write(s)
print('p108_cen: ok')
