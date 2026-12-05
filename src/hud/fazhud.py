# Gera o kit do HUD em pixel art: molduras (9 fatias), selos, flâmulas, a bandeira do Rei, folhas de ícones e a fonte.
# Saída: hud_px.css (com tudo embutido) e folha.png (para revisar).
import base64,io,math,random,icones
from PIL import Image
P={'.':(0,0,0,0),'k':(26,17,10),'K':(43,29,18),'w':(59,40,23),'W':(82,56,34),'h':(107,74,44),'H':(135,96,58),
   'b':(107,82,38),'B':(168,130,63),'y':(214,178,94),'Y':(242,220,154),'p':(168,143,98),'P':(205,185,141),'q':(230,214,175),'Q':(245,234,208),
   'r':(90,20,15),'R':(142,31,26),'e':(184,53,43),'E':(223,106,85),'u':(20,32,71),'U':(34,60,124),'v':(55,87,166),'g':(232,200,96),'G':(184,148,58),
   'n':(54,82,31),'N':(106,154,58),'s':(74,79,85),'S':(138,144,153),'T':(201,206,212),'m':(21,18,15),'f':(217,164,124),'o':(241,234,217),'O':(154,146,134),'c':(176,40,31)}
def rgba(ch):
    c=P[ch];return c if len(c)==4 else c+(255,)
def img(rows):
    h=len(rows);w=len(rows[0]);im=Image.new('RGBA',(w,h));px=im.load()
    for y,r in enumerate(rows):
        for x,ch in enumerate(r):px[x,y]=rgba(ch)
    return im
def uri(im):
    b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def grid(w,h,ch='.'):return [[ch]*w for _ in range(h)]
def rows(G):return [''.join(r) for r in G]
R=random.Random(1815)
# ---------- moldura de madeira escura com filete de latão e rebites (24x24, fatia 6)
def madeira():
    n=24;G=grid(n,n,'W')
    for y in range(n):
        for x in range(n):
            # veio da madeira: tábuas horizontais de 5 px com o veio escuro e nós
            t=(y-3)%5
            if t==0:G[y][x]='w'
            elif R.random()<.10:G[y][x]='w'
            elif R.random()<.07:G[y][x]='h'
    for i in range(n):
        for (x,y) in [(i,0),(i,n-1),(0,i),(n-1,i)]:G[y][x]='k'
        for (x,y,c) in [(i,1,'y'),(1,i,'y'),(i,n-2,'b'),(n-2,i,'b')]:
            if 0<i<n-1:G[y][x]=c
        for (x,y) in [(i,2),(i,n-3),(2,i),(n-3,i)]:
            if 1<i<n-2:G[y][x]='k'
    G[1][1]='Y';G[n-2][n-2]='b'
    for (x,y) in [(0,0),(n-1,0),(0,n-1),(n-1,n-1)]:G[y][x]='.'
    for (cx,cy) in [(4,4),(n-6,4),(4,n-6),(n-6,n-6)]:
        G[cy][cx]='Y';G[cy][cx+1]='y';G[cy+1][cx]='y';G[cy+1][cx+1]='B';G[cy+2][cx+1]='k';G[cy+1][cx+2]='k';G[cy+2][cx+2]='k'
    return img(rows(G))
# ---------- pergaminho com a borda gasta (24x24, fatia 6)
def pergaminho(seed=3):
    r=random.Random(seed);n=24;G=grid(n,n,'q')
    for y in range(n):
        for x in range(n):
            if r.random()<.06:G[y][x]='P'
            elif r.random()<.05:G[y][x]='Q'
    for y in range(n):
        for x in range(n):
            e=min(x,y,n-1-x,n-1-y)
            if e<=2 and r.random()<(.9 if e==1 else .45):G[y][x]='p'
            if e==0:G[y][x]='K'
    for (x,y) in [(0,0),(n-1,0),(0,n-1),(n-1,n-1),(1,0),(0,1),(n-2,0),(n-1,1)]:G[y][x]='.'
    G[1][1]='K';G[1][n-2]='K';G[n-2][1]='K';G[n-2][n-2]='K'
    return img(rows(G))
# ---------- botões (12x12, fatia 4): madeira, ouro (marcado), lacre (ordem ligada)
def botao(top,mid,mid2,bot,bot2,hl):
    n=12;G=grid(n,n,mid)
    for y in range(n):
        for x in range(n):
            if (x+y)%2==0 and 3<y<8:G[y][x]=mid2
    for x in range(n):G[1][x]=top;G[2][x]=hl if x%3 else top;G[n-2][x]=bot;G[n-3][x]=bot2
    for y in range(n):G[y][1]=top if y<n-3 else bot;G[y][n-2]=bot2 if y>2 else top
    for i in range(n):
        for (x,y) in [(i,0),(i,n-1),(0,i),(n-1,i)]:G[y][x]='k'
    for (x,y) in [(0,0),(n-1,0),(0,n-1),(n-1,n-1)]:G[y][x]='.'
    return img(rows(G))
# ---------- etiqueta de couro dos contadores (12x12, fatia 4)
def etiqueta():
    n=12;G=grid(n,n,'K')
    for y in range(n):
        for x in range(n):
            if R.random()<.12:G[y][x]='w'
    for i in range(n):
        for (x,y) in [(i,0),(i,n-1),(0,i),(n-1,i)]:G[y][x]='k'
        if 0<i<n-1:G[1][i]='B';G[i][1]='B';G[n-2][i]='b';G[i][n-2]='b'
    G[1][1]='y'
    for (x,y) in [(0,0),(n-1,0),(0,n-1),(n-1,n-1)]:G[y][x]='.'
    return img(rows(G))
# ---------- a fita do lugar: pergaminho com as pontas em rabo de andorinha (32x16; fatias 3/10/3/10)
def fita():
    w,h=32,16;G=grid(w,h,'q')
    for y in range(h):
        for x in range(w):
            if R.random()<.05:G[y][x]='P'
            if y in (2,h-3):G[y][x]='P'
            if y in (1,h-2):G[y][x]='p'
            if y in (0,h-1):G[y][x]='k'
    mid=h/2
    for y in range(h):
        d=abs(y+.5-mid);cut=int(max(0,4.5-d))   # entalhe de 4 px no meio de cada ponta
        for x in range(cut):G[y][x]='.';G[y][w-1-x]='.'
        if y not in (0,h-1):G[y][cut]='k';G[y][w-1-cut]='k'
        if 0<y<h-1 and cut+1<w:
            G[y][cut+1]='p';G[y][w-2-cut]='p'
    # dobras: uma sombra a 7 px das pontas
    for y in range(1,h-1):G[y][8]='P';G[y][w-9]='P'
    return img(rows(G))
# ---------- selo redondo das ordens (30x30), madeira ou lacre, com a borda serrilhada de botão de farda
def selo(on):
    n=30;c=(n-1)/2;im=Image.new('RGBA',(n,n));px=im.load()
    face=['r','R','e','E'] if on else ['K','w','W','h']
    for y in range(n):
        for x in range(n):
            dx,dy=x-c,y-c;d=math.hypot(dx,dy);a=math.atan2(dy,dx);lit=(-dx-dy)/(d+1e-6)
            if d>14.7:continue
            if d>13.6:
                if (int((a+math.pi)/(2*math.pi)*32))%2==0:px[x,y]=rgba('k' if d>14.2 else ('Y' if on else 'B'))
                continue
            if d>12.6:px[x,y]=rgba(('Y' if on else 'y') if lit>.35 else ('B' if lit>-.3 else 'b'));continue
            if d>11.6:px[x,y]=rgba('k');continue
            v=.5+.5*lit*(d/11.6)+(.25 if d<5 else 0)*0;v+=(.12 if (x+y)%2 else -.12)
            k=0 if v<.25 else 1 if v<.55 else 2 if v<.85 else 3
            px[x,y]=rgba(face[k])
    return im
# ---------- flâmula da seção (14x20): azul real com filete de ouro e rabo de andorinha
def flamula(kind):
    w,h=14,20;G=grid(w,h,'U')
    fill={'n':('U','v','u','g'),'on':('R','e','r','Y'),'luta':('U','v','u','g')}[kind];F,L,D,T=fill
    for y in range(h):
        for x in range(w):
            G[y][x]=F
            if y<3 or x<2:G[y][x]=L
            if y>14 or x>w-3:G[y][x]=D
    for y in range(h):
        d=y-14
        if d>0:
            for x in range(7-d,7+d):
                if 0<=x<w:G[y][x]='.'
    # contorno e filete
    def inside(x,y):return 0<=x<w and 0<=y<h and G[y][x]!='.'
    E=[[False]*w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            if inside(x,y) and not all(inside(x+a,y+b) for a,b in ((1,0),(-1,0),(0,1),(0,-1))):E[y][x]=True
    for y in range(h):
        for x in range(w):
            if E[y][x]:G[y][x]='k'
    for y in range(h):
        for x in range(w):
            if G[y][x] not in '.k' and any(0<=x+a<w and 0<=y+b<h and E[y+b][x+a] for a,b in ((1,0),(-1,0),(0,1),(0,-1))):G[y][x]=T
    if kind=='luta':
        for y in (2,3,4):
            for x in range(2,w-2):G[y][x]='e' if y<4 else 'R'
    return img(rows(G))
# ---------- a bandeira do Rei (Union flag de 1801) no pique, com a ponta de lança dourada (20x22)
def bandeira_rei(on):
    w,h=20,22;G=grid(w,h)
    for y in range(3,h):G[y][2]='h' if y%3 else 'W';G[y][1]='k' if y>3 else '.';G[y][3]='k' if y>12 else G[y][3]
    G[0][2]='g';G[1][1]='g';G[1][2]='Y';G[1][3]='g';G[2][2]='G';G[h-1][1]='k';G[h-1][2]='k';G[h-1][3]='k'
    fx0,fy0,fw,fh=3,3,15,10
    for y in range(fh):
        for x in range(fw):
            X,Y=fx0+x,fy0+y;u=x/(fw-1);v=y/(fh-1)
            c='U'
            if abs(u-v)<.09 or abs(u-(1-v))<.09:c='o'
            if abs(u-v)<.03 or abs(u-(1-v))<.03:c='e'
            if abs(x-(fw-1)/2)<=1.6 or abs(y-(fh-1)/2)<=1.6:c='o'
            if abs(x-(fw-1)/2)<=.6 or abs(y-(fh-1)/2)<=.6:c='e'
            wave=int(round(math.sin(u*3.2)*0.8))   # o pano ondula
            YY=Y+wave
            if 0<=YY<h:G[YY][X]=c
    # contorno do pano
    H=[[G[y][x]!='.' and x>=fx0 for x in range(w)] for y in range(h)]
    for y in range(h):
        for x in range(fx0,w):
            if not H[y][x] and any(0<=x+a<w and 0<=y+b<h and H[y+b][x+a] for a,b in ((1,0),(-1,0),(0,1),(0,-1))):G[y][x]='Y' if on else 'k'
    return img(rows(G))
# ---------- folhas de ícones (13x13 cada: o desenho e a sombra de 1 px)
def folha_mono(cor,sombra):
    names=list(icones.MONO);im=Image.new('RGBA',(13*len(names),13));px=im.load()
    for i,nm in enumerate(names):
        rr=icones.MONO[nm]
        if sombra:
            for y,r in enumerate(rr):
                for x,ch in enumerate(r):
                    if ch=='#':px[i*13+x+1,y+1]=sombra
        for y,r in enumerate(rr):
            for x,ch in enumerate(r):
                if ch=='#':px[i*13+x,y]=cor
    return im,names
def folha_cor():
    names=list(icones.COR);im=Image.new('RGBA',(12*len(names),12))
    for i,nm in enumerate(names):im.paste(img(icones.COR[nm]),(i*12,0))
    return im,names
def setas():
    E=['.............','......Q......','......QQ.....','......QeQ....','.QQQQQQeeQ...','.QEEEEEEeeQ..','.QeeeeeeeeeQ.','.QRRRRRReeQ..','.QQQQQQeRQ...','......QRQ....','......QQ.....','......Q......','.............']
    SE=['.............','.QQ..........','.QeQ.........','..QeQ........','...QeQ...QQ..','....QeQ.QeQ..','.....QeQQeQ..','......QeeeQ..','...QQQQeeeQ..','...QEEEEeeQ..','...QQQQQQQQ..','.............','.............']
    def rot(r):return [''.join(r[len(r)-1-j][i] for j in range(len(r))) for i in range(len(r[0]))]   # 90° no sentido do relógio
    out=[E,SE];a,b=E,SE
    for k in range(3):a=rot(a);b=rot(b);out+= [a,b]
    im=Image.new('RGBA',(13*8,13))
    for i,q in enumerate(out):im.paste(img(q),(i*13,0))
    return im
A={}
A['setas']=setas()
A['madeira']=madeira();A['pergaminho']=pergaminho();A['papel']=pergaminho(9)
A['bt']=botao('H','W','h','K','w','h');A['bt_on']=botao('Y','y','B','b','B','Y');A['bt_lacre']=botao('E','e','R','r','R','E')
A['etiqueta']=etiqueta();A['fita']=fita();A['selo']=selo(False);A['selo_on']=selo(True)
A['flam']=flamula('n');A['flam_on']=flamula('on');A['flam_luta']=flamula('luta');A['rei']=bandeira_rei(False);A['rei_on']=bandeira_rei(True)
ML,mn=folha_mono((233,220,192,255),(20,13,8,255));MD,_=folha_mono((42,28,16,255),None);MR,_=folha_mono((255,240,214,255),(60,10,8,255));CO,cn=folha_cor()
# ---------- folha de revisão
items=list(A.items())+[('mono',ML),('mono_d',MD),('cor',CO)]
S=4;W=max(im.size[0] for _,im in items)*S+20;H=sum(im.size[1]*S+12 for _,im in items)+10
sheet=Image.new('RGBA',(W,H),(70,74,60,255));y=6
for nm,im in items:
    big=im.resize((im.size[0]*S,im.size[1]*S),Image.NEAREST);sheet.alpha_composite(big,(10,y));y+=big.size[1]+12
sheet.save('folha.png');print('folha',sheet.size)
U={k:uri(v) for k,v in A.items()};U['mono']=uri(ML);U['mono_d']=uri(MD);U['mono_r']=uri(MR);U['cor']=uri(CO)
import json;json.dump({'U':U,'mono':mn,'cor':cn},open('kit.json','w'));print('kit',sum(len(v) for v in U.values()),'bytes de imagens')
