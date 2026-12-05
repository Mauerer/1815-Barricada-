# Marco B (primeiro passo): transforma os dados de base em arquivos que o jogo lê.
#   game/mapa/mundo.json  — coordenadas locais em metros (x para leste, y para norte), vias, água, bosques, lugares,
#                           relevo, os cinco pontos da marcha e a rota medida pela malha de caminhos de hoje
#   game/mapa/ferraris.jpg — a carta de Ferraris (1777) num só mosaico
# As vias e os edifícios são os de HOJE (OpenStreetMap): servem de régua para traçar o mapa de 1815, não são o mapa.
import json,gzip,math,heapq,os,sys
from PIL import Image
D='dados';O='game/mapa';os.makedirs(O,exist_ok=True)
osm=json.load(gzip.open(D+'/osm_regiao.json.gz','rt'));rel=json.load(gzip.open(D+'/relevo_30m.json.gz','rt'));BB=osm['bbox']
LAT0=(BB['s']+BB['n'])/2;LON0=(BB['w']+BB['e'])/2;KX=111320*math.cos(math.radians(LAT0));KY=110574
def xy(p):return ((p[1]-LON0)*KX,(p[0]-LAT0)*KY)
W=[BB['w'],BB['e']];X0,Y0=xy((BB['s'],BB['w']));X1,Y1=xy((BB['n'],BB['e']))
# ---- mosaico da Ferraris
t=[[Image.open('%s/ferraris_%d_%d.jpg'%(D,ix,iy)) for ix in range(2)] for iy in range(2)]
w,h=t[0][0].size;M=Image.new('RGB',(2*w,2*h));
for iy in range(2):
    for ix in range(2):M.paste(t[iy][ix],(ix*w,(1-iy)*h))
M=M.resize((2600,int(2600*2*h/(2*w))),Image.LANCZOS);M.save(O+'/ferraris.jpg',quality=70,optimize=True)
# ---- relevo
Z=rel['z'];NR=len(Z);NC=len(Z[0])
def alt(x,y):
    u=(x-X0)/(X1-X0)*(NC-1);v=(Y1-y)/(Y1-Y0)*(NR-1);u=min(NC-1.001,max(0,u));v=min(NR-1.001,max(0,v));i=int(u);j=int(v);fu=u-i;fv=v-j
    return (Z[j][i]*(1-fu)+Z[j][i+1]*fu)*(1-fv)+(Z[j+1][i]*(1-fu)+Z[j+1][i+1]*fu)*fv
# ---- simplificação (Douglas-Peucker)
def dp(P,eps):
    if len(P)<3:return P
    keep=[False]*len(P);keep[0]=keep[-1]=True;st=[(0,len(P)-1)]
    while st:
        a,b=st.pop();ax,ay=P[a];bx,by=P[b];dx=bx-ax;dy=by-ay;L=math.hypot(dx,dy) or 1e-9;md=0;mi=-1
        for i in range(a+1,b):
            d=abs((P[i][0]-ax)*dy-(P[i][1]-ay)*dx)/L
            if d>md:md=d;mi=i
        if md>eps:keep[mi]=True;st.append((a,mi));st.append((mi,b))
    return [p for p,k in zip(P,keep) if k]
def dpf(P,eps):      # contorno fechado: parte no ponto mais longe do primeiro, senão a corda tem comprimento zero
    if len(P)<5 or P[0]!=P[-1]:return dp(P,eps)
    k=max(range(len(P)),key=lambda i:(P[i][0]-P[0][0])**2+(P[i][1]-P[0][1])**2);return dp(P[:k+1],eps)[:-1]+dp(P[k:],eps)
def area(P):return abs(sum(P[i][0]*P[i+1][1]-P[i+1][0]*P[i][1] for i in range(len(P)-1)))/2
flat=lambda P:[int(round(v)) for p in P for v in p]
CL={'motorway':0,'motorway_link':0,'trunk':0,'trunk_link':0,'primary':1,'primary_link':1,'secondary':2,'secondary_link':2,'tertiary':2,'tertiary_link':2,'unclassified':2,'residential':3,'living_street':3,'pedestrian':3,'track':4,'path':5,'footway':5,'bridleway':5}
vias=[];G={};
def node(p):return (round(p[0],6),round(p[1],6))
for v in osm['vias']:
    c=CL.get(v['t'])
    if c is None:continue
    P=[xy(p) for p in v['g']]
    if c<=4:vias.append({'c':c,'n':v.get('n') if c<=2 else None,'p':flat(dp(P,2.5))})
    if c>=1:      # grafo da rota: tudo menos autoestradas
        for a,b in zip(v['g'],v['g'][1:]):
            na,nb=node(a),node(b);xa,ya=xy(a);xb,yb=xy(b);d=math.hypot(xb-xa,yb-ya)*(1.15 if c==5 else 1)
            G.setdefault(na,[]).append((nb,d));G.setdefault(nb,[]).append((na,d))
agua=[]
for a in osm['agua']:
    P=[xy(p) for p in a['g']];f=len(P)>3 and P[0]==P[-1]
    if f and area(P)<60:continue
    if a['t'] in('pressurised','fish_pass','dam'):continue
    agua.append({'t':a['t'],'f':1 if f else 0,'p':flat(dpf(P,2.5))})
mato=[]
for a in osm['mato']:
    P=[xy(p) for p in a['g']]
    if len(P)>3 and P[0]==P[-1] and area(P)>=400:mato.append({'t':a['t'][0],'p':flat(dpf(P,5))})
uso=[]
for a in osm['uso']:
    P=[xy(p) for p in a['g']]
    if a['t'] in('orchard','meadow','farmyard','vineyard','cemetery') and len(P)>3 and P[0]==P[-1] and area(P)>=400:uso.append({'t':a['t'][0],'p':flat(dpf(P,5))})
# ---- os cinco pontos da marcha (I a V) e a rota pela malha de hoje
PT=[('I','Bois-Seigneur-Isaac','The Morning After',(50.643949,4.322928),'igreja de Notre-Dame-et-Saint-Sang (OSM)'),('II','Ophain','The Silent Village',(50.666022,4.348555),'igreja de Sainte-Aldegonde (OSM)'),
    ('III','Braine-l’Alleud','No Man Left Behind',(50.682474,4.370299),'igreja de Saint-Étienne (OSM)'),('IV','Merbe-Braine','The Remnants',(50.6835,4.3885),'lido na carta de Ferraris; sem ponto no OSM'),('V','Hougoumont','The Last Line',(50.670398,4.394892),'fazenda de Hougoumont (OSM)')]
N=list(G.keys())
def perto(p):
    x,y=xy(p);return min(N,key=lambda n:(xy(n)[0]-x)**2+(xy(n)[1]-y)**2)
def rota(a,b):
    dist={a:0};prev={};pq=[(0,a)]
    while pq:
        d,u=heapq.heappop(pq)
        if u==b:break
        if d>dist.get(u,1e18):continue
        for v,wt in G[u]:
            nd=d+wt
            if nd<dist.get(v,1e18):dist[v]=nd;prev[v]=u;heapq.heappush(pq,(nd,v))
    if b not in dist:return None,None
    path=[b]
    while path[-1]!=a:path.append(prev[path[-1]])
    return dist[b],[xy(n) for n in reversed(path)]
pernas=[];linha=[];tot=0;perfil=[]
for A,B in zip(PT,PT[1:]):
    d,P=rota(perto(A[3]),perto(B[3]))
    xa,ya=xy(A[3]);xb,yb=xy(B[3]);reta=math.hypot(xb-xa,yb-ya)
    pernas.append({'de':A[0],'para':B[0],'m':int(round(d)) if d else None,'reta':int(round(reta)),'p':flat(dp(P,2)) if P else []})
    if P:
        for (x0,y0),(x1,y1) in zip(P,P[1:]):
            L=math.hypot(x1-x0,y1-y0);n=max(1,int(L/25))
            for k in range(n):
                f=k/n;perfil.append([int(round(tot+L*f)),round(alt(x0+(x1-x0)*f,y0+(y1-y0)*f),1)])
            tot+=L
print('rota',[(p['de'],p['para'],p['m'],p['reta']) for p in pernas],'total',int(tot),'m; a 4 km/h:',round(tot/4000*60),'min')
# ---- edifícios de hoje perto dos cinco pontos (só o centro e o tamanho, para dar a escala das povoações)
ed=[]
for e in osm['edificios']:
    g=e['g'];cx=sum(p[1] for p in g)/len(g);cy=sum(p[0] for p in g)/len(g);x,y=xy((cy,cx))
    if any(math.hypot(x-xy(p[3])[0],y-xy(p[3])[1])<900 for p in PT):ed+= [int(round(x)),int(round(y))]
lug=[{'n':l['nome'],'t':l['tipo'],'p':[int(v) for v in xy(l['p'])]} for l in osm['lugares'] if l['nome'] and l['tipo'] in('town','village','hamlet','locality','suburb','neighbourhood')]
his=[];seen=set()
for h in osm['historico']+osm['igrejas']:
    n=h.get('nome')
    if n and n not in seen and h.get('tipo','igreja') not in('wayside_shrine','memorial','wayside_cross'):seen.add(n);his.append({'n':n,'p':[int(v) for v in xy(h['p'])]})
step=2;rz=[[int(round(Z[j][i]*2)) for i in range(0,NC,step)] for j in range(0,NR,step)]
out={'origem':{'lat0':LAT0,'lon0':LON0,'kx':KX,'ky':KY},'bbox':[int(X0),int(Y0),int(X1),int(Y1)],'vias':vias,'agua':agua,'mato':mato,'uso':uso,'lugares':lug,'historico':his,'edificios':ed,
     'pontos':[{'k':p[0],'n':p[1],'cap':p[2],'p':[int(v) for v in xy(p[3])],'fonte':p[4],'alt':round(alt(*xy(p[3])),1)} for p in PT],'pernas':pernas,'total':int(tot),'perfil':perfil[::2],
     'relevo':{'nc':len(rz[0]),'nr':len(rz),'z2':rz,'min':rel['min'],'max':rel['max']}}
json.dump(out,open(O+'/mundo.json','w'),ensure_ascii=False,separators=(',',':'))
print('mundo.json',os.path.getsize(O+'/mundo.json')//1024,'KB; ferraris.jpg',os.path.getsize(O+'/ferraris.jpg')//1024,'KB; vias',len(vias),'água',len(agua),'bosques',len(mato),'edifícios',len(ed)//2,'nós do grafo',len(G))
