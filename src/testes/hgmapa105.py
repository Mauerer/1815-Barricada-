# desenha Hougoumont visto de cima (coordenadas da fazenda u, v) com os infectados e os soldados de cada instante gravado pelo
# rel/thg104z.js (v105: rel/thg105z.js, com os escaladores e os encostados). Uso: python3 rel/hgmapa104.py exp104/z.json exp104/mapa [u0 u1 v0 v1]
import json,sys,math
from PIL import Image,ImageDraw,ImageFont
d=json.load(open(sys.argv[1]));pre=sys.argv[2]
M=d['mapa'];C,S=M['C'],M['S']
u0,u1,v0,v1=[float(x) for x in sys.argv[3:7]] if len(sys.argv)>6 else (-35,160,-30,90)
K=float(sys.argv[7]) if len(sys.argv)>7 else 7.0;W=int((u1-u0)*K);H=int((v1-v0)*K)
def P(u,v):return ((u-u0)*K,(v1-v)*K)
def off(dx,dz):return (dx*C-dz*S,-dx*S-dz*C)
try:F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
except Exception:F=ImageFont.load_default()
def base():
    im=Image.new('RGB',(W,H),(46,58,40));g=ImageDraw.Draw(im)
    for o in M['ob']:
        if 'r' in o:
            if o['r']>.45:x,y=P(o['u'],o['v']);r=o['r']*K;g.ellipse((x-r,y-r,x+r,y+r),fill=(38,70,36))
            continue
        c,s=math.cos(o['ry']),math.sin(o['ry']);pts=[]
        for a,b in ((1,1),(1,-1),(-1,-1),(-1,1)):
            dx=a*o['hx']*c+b*o['hz']*s;dz=-a*o['hx']*s+b*o['hz']*c;du,dv=off(dx,dz);pts.append(P(o['u']+du,o['v']+dv))
        h=o.get('h',0);m=min(o['hx'],o['hz'])
        col=(150,90,70) if m>=1 else ((200,200,190) if h>=2.2 else (170,170,150) if h>=1.5 else (120,140,90))
        g.polygon(pts,fill=col)
    for cs in M['casas']:
        c,s=math.cos(cs['ry']),math.sin(cs['ry']);pts=[]
        for a,b in ((1,1),(1,-1),(-1,-1),(-1,1)):
            dx=a*cs['L']/2*c+b*cs['D']/2*s;dz=-a*cs['L']/2*s+b*cs['D']/2*c;du,dv=off(dx,dz);pts.append(P(cs['u']+du,cs['v']+dv))
        g.polygon(pts,fill=(90,90,150),outline=(230,230,255))
        for q in cs['portas']:x,y=P(q[0],q[1]);g.rectangle((x-3,y-3,x+3,y+3),fill=(255,255,0))
    an=M['anel'];g.line([P(a[0],a[1]) for a in an]+[P(an[0][0],an[0][1])],fill=(90,110,80),width=1)
    for e in M['entradas']:x,y=P(e[0],e[1]);g.ellipse((x-8,y-8,x+8,y+8),outline=(255,255,255),width=2)
    for gn in M['guns']:x,y=P(gn[0],gn[1]);g.rectangle((x-6,y-6,x+6,y+6),fill=(0,0,0),outline=(255,255,255))
    return im
cor={'WALK':(90,230,90),'CHASE':(255,60,60),'IDLE':(200,200,200),'ATK':(255,160,0),'CLIMB':(255,0,255)}
for s in d['snaps']:
    im=base();g=ImageDraw.Draw(im)
    for so in s['So']:x,y=P(so[0],so[1]);g.ellipse((x-2.5,y-2.5,x+2.5,y+2.5),fill=(70,140,255) if not so[5] else (160,200,255))
    for z in s['Z']:
        x,y=P(z[0],z[1]);c=cor.get(z[2],(255,0,255));r=3.2
        g.ellipse((x-r,y-r,x+r,y+r),fill=c)
        if z[5]:g.ellipse((x-6,y-6,x+6,y+6),outline=(255,255,0),width=1)
        if len(z)>7 and z[7]>0:g.ellipse((x-8,y-8,x+8,y+8),outline=(0,230,255),width=1)
        if len(z)>12 and z[12]:g.ellipse((x-1.3,y-1.3,x+1.3,y+1.3),fill=(0,0,0))
        if len(z)>13 and z[13]:g.rectangle((x-5,y-5,x+5,y+5),outline=(255,255,255),width=1)
    hist={}
    for z in s['Z']:hist[z[2]]=hist.get(z[2],0)+1
    ne=sum(1 for z in s['Z'] if len(z)>12 and z[12]);nm=sum(1 for z in s['Z'] if len(z)>13 and z[13])
    g.text((10,10),'t %d s  onda %d  infectados %d  %s  escaladores %d, encostados %d (ponto preto: escalador; quadrado: encostado num muro)'%(s['t'],s['onda'],len(s['Z']),hist,ne,nm),fill=(255,255,255),font=F)
    im.save('%s_%03d.png'%(pre,s['t']))
print('ok',len(d['snaps']))
