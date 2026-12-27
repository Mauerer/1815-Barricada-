# v109: pinta o atlas dos GALHOS COM FOLHAS (os "cartões" das copas das árvores), em arte de pixel: 8 quadros de 64x64 num PNG de
# 256x128, com transparência de recorte (sem meio-tom). Os tons são neutros (claro no lado da luz, sombra azulada, galho castanho):
# a cor de cada espécie vem da cor do vértice, que multiplica a textura.
#   fila de cima: folha larga A, B, C; ramo ralo         fila de baixo: folha miúda A, B; moita; fios pendentes (salgueiro)
# Grava boneco/folhas.png e boneco/folhas_tex.js (o PNG em base64).  Uso: python3 rel/folhas_png.py [ampliado.png]
import math,random,base64,io,sys,os
import numpy as np
from PIL import Image
T=64
def quadro(tipo,seed):
    rnd=random.Random(seed)
    lum=np.zeros((T,T),np.float32);alfa=np.zeros((T,T),bool);gal=np.zeros((T,T),bool);ordem=np.zeros((T,T),np.int32)
    folhas=[];troncos=[]
    def ramo(x,y,ang,L,curva,passo,fl,fw,abre,nivel,esp):
        # anda L pixels a partir de (x, y) na direção ang (0 = para cima), curvando; planta folhas alternadas de passo em passo
        n=max(2,int(L));lado=rnd.choice((-1,1));prox=passo*(.4+rnd.random()*.5);pts=[]
        for i in range(n):
            t=i/(n-1);a=ang+curva*t;x+=math.sin(a);y-=math.cos(a);pts.append((x,y,a,t))
            if i>=prox:
                prox+=passo*(.8+rnd.random()*.4);lado=-lado
                la=a+lado*(abre*(.75+rnd.random()*.5));ll=fl*(.8+rnd.random()*.4)*(1-.25*t);lw=fw*(.85+rnd.random()*.3)
                folhas.append((x,y,la,ll,lw,rnd.random()))
        folhas.append((x,y,ang+curva+(rnd.random()-.5)*.4,fl*(.9+rnd.random()*.3),fw,rnd.random()))
        troncos.append((pts,esp));return pts
    if tipo in('larga','rala'):
        fl,fw,ps=(10.5,6.2,4.6) if tipo=='larga' else (9.5,5.4,7.5)
        P=ramo(32+(rnd.random()-.5)*3,63,(rnd.random()-.5)*.14,52,(rnd.random()-.5)*.3,ps,fl,fw,.95,0,1.6)
        nl=8 if tipo=='larga' else 5;lado=rnd.choice((-1,1))
        for k in range(nl):
            t=.13+.7*k/(nl-1)+(rnd.random()-.5)*.05;p=P[min(len(P)-1,int(t*len(P)))];lado=-lado
            Q=ramo(p[0],p[1],p[2]+lado*(.8+rnd.random()*.4),(1-t)*17+10,lado*(-.3-rnd.random()*.3),ps*.92,fl*.95,fw*.95,.95,1,1.0)
            if tipo=='larga' and k%2==0 and len(Q)>10:
                q=Q[len(Q)//2];ramo(q[0],q[1],q[2]-lado*(.7+rnd.random()*.3),8+rnd.random()*4,0,ps,fl*.9,fw*.9,.95,2,1.0)
    elif tipo=='miuda':
        P=ramo(32+(rnd.random()-.5)*3,63,(rnd.random()-.5)*.14,54,(rnd.random()-.5)*.3,3.1,6.0,4.2,1.0,0,1.5)
        lado=rnd.choice((-1,1))
        for k in range(12):
            t=.1+.78*k/11+(rnd.random()-.5)*.04;p=P[min(len(P)-1,int(t*len(P)))];lado=-lado
            Q=ramo(p[0],p[1],p[2]+lado*(.75+rnd.random()*.45),(1-t)*17+9,lado*(-.25-rnd.random()*.3),3.0,5.6,4.0,1.0,1,1.0)
            if k%2==0 and len(Q)>8:
                q=Q[len(Q)//2];ramo(q[0],q[1],q[2]-lado*(.6+rnd.random()*.3),7+rnd.random()*4,0,3.0,5.2,3.8,1.0,2,1.0)
    elif tipo=='moita':
        for k in range(7):
            a=-1.1+2.2*k/6+(rnd.random()-.5)*.2;L=40+rnd.random()*10-abs(a)*17
            Q=ramo(32+a*4,63,a*.82,L,(rnd.random()-.5)*.4-a*.15,3.6,7.4,4.8,1.0,0,1.3)
            for s in (-1,1):
                if len(Q)>12:
                    q=Q[int(len(Q)*(.35+rnd.random()*.3))];ramo(q[0],q[1],q[2]+s*(.7+rnd.random()*.4),9+rnd.random()*6,0,3.4,7.0,4.6,1.0,1,1.0)
    elif tipo=='fios':
        for k in range(6):
            a=-.42+.84*k/5+(rnd.random()-.5)*.1
            ramo(32+a*9+(rnd.random()-.5)*2,63,a*.75,50+rnd.random()*9-abs(a)*14,(rnd.random()-.5)*.3-a*.25,2.7,8.6,2.5,.42,0,1.0)
    # os galhos (por baixo das folhas)
    for pts,esp in troncos:
        for (x,y,a,t) in pts:
            r=esp*(1-.6*t)*.5+.35
            for yy in range(int(y-r-1),int(y+r+2)):
                for xx in range(int(x-r-1),int(x+r+2)):
                    if 1<=xx<T-1 and 1<=yy<T-1 and (xx+.5-x)**2+(yy+.5-y)**2<=r*r+.3: alfa[yy,xx]=True;gal[yy,xx]=True;lum[yy,xx]=.42+.12*((xx+yy)%2)
    # as folhas, das de trás (escuras) para as da frente (claras); a luz vem de cima e da esquerda
    folhas.sort(key=lambda f:f[5]);LX,LY=-.62,-.78
    for n,(x,y,a,ll,lw,q) in enumerate(folhas):
        dx,dy=math.sin(a),-math.cos(a);px,py=-dy,dx;base=.66+.34*(n/max(1,len(folhas)-1))+(rnd.random()-.5)*.08
        for yy in range(int(y-ll-2),int(y+ll+3)):
            for xx in range(int(x-ll-2),int(x+ll+3)):
                if not(1<=xx<T-1 and 1<=yy<T-1):continue
                ex,ey=xx+.5-x,yy+.5-y;u=(ex*dx+ey*dy)/ll;v=ex*px+ey*py
                if u<0 or u>1:continue
                w=lw*.5*((4*u*(1-u))**.62)*(1.08-.3*u)
                if abs(v)>w:continue
                luz=1.0 if (px*v*LX+py*v*LY)>0 else .8
                if abs(v)<.55 and u<.8:luz*=.9
                alfa[yy,xx]=True;gal[yy,xx]=False;lum[yy,xx]=min(1.0,base*luz);ordem[yy,xx]=n+1
    # o contorno de sombra: a borda de baixo e da direita de cada folha (contra o vazio ou contra outra folha de trás)
    out=lum.copy()
    for yy in range(1,T-1):
        for xx in range(1,T-1):
            if not alfa[yy,xx] or gal[yy,xx]:continue
            o=ordem[yy,xx]
            for (ax,ay) in ((1,0),(0,1)):
                if not alfa[yy+ay,xx+ax] or (ordem[yy+ay,xx+ax]!=o and ordem[yy+ay,xx+ax]<o):out[yy,xx]=lum[yy,xx]*.72;break
    rgb=np.zeros((T,T,4),np.uint8)
    for yy in range(T):
        for xx in range(T):
            if not alfa[yy,xx]:continue
            l=float(out[yy,xx])
            if gal[yy,xx]:c=(l*1.25,l*1.0,l*.8)
            elif l>.9:c=(l*1.0,l*1.0,l*.84)
            elif l>.72:c=(l*.95,l*1.0,l*.88)
            else:c=(l*.86,l*.98,l*1.0)
            rgb[yy,xx]=(min(255,int(c[0]*255)),min(255,int(c[1]*255)),min(255,int(c[2]*255)),255)
    return rgb
Q=[('larga',11),('larga',23),('larga',37),('rala',41),('miuda',53),('miuda',67),('moita',71),('fios',83)]
atlas=np.zeros((2*T,4*T,4),np.uint8)
for k,(tp,sd) in enumerate(Q):
    q=quadro(tp,sd);atlas[(k//4)*T:(k//4+1)*T,(k%4)*T:(k%4+1)*T]=q
    print(tp,'cobre %.0f%%'%(100*(q[:,:,3]>0).mean()))
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','boneco')
im=Image.fromarray(atlas,'RGBA');im.save(os.path.join(D,'folhas.png'))
b=io.BytesIO();im.save(b,'PNG');s=base64.b64encode(b.getvalue()).decode()
open(os.path.join(D,'folhas_tex.js'),'w').write("// v109: o atlas dos galhos com folhas (rel/folhas_png.py): 8 quadros de 64x64 em 256x128\nconst K_FOLHA_PNG='data:image/png;base64,"+s+"';\n")
print('PNG',len(b.getvalue()),'bytes')
if len(sys.argv)>1:
    big=Image.new('RGBA',(4*T*5,2*T*5),(70,82,96,255));up=im.resize((4*T*5,2*T*5),Image.NEAREST);big.alpha_composite(up)
    # o mesmo com a cor de uma copa (verde) por cima, para ver como fica no jogo
    cor=np.array(up).astype(np.float32);cor[:,:,0]*=.36*1.22;cor[:,:,1]*=.47*1.22;cor[:,:,2]*=.25*1.22;cz=Image.fromarray(cor.clip(0,255).astype(np.uint8),'RGBA')
    tot=Image.new('RGBA',(4*T*5,4*T*5),(70,82,96,255));tot.paste(big,(0,0));b2=Image.new('RGBA',(4*T*5,2*T*5),(96,88,70,255));b2.alpha_composite(cz);tot.paste(b2,(0,2*T*5));tot.convert('RGB').save(sys.argv[1])
