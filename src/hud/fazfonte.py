# monta a TTF/WOFF da fonte de pixels e uma amostra em PNG
import fonte,base64,io
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from PIL import Image
F=fonte.build();U=100
def rects(top,rows):
    runs={}
    for r,row in enumerate(rows):
        x=0
        while x<len(row):
            if row[x]=='#':
                x1=x
                while x1<len(row) and row[x1]=='#':x1+=1
                runs.setdefault((x,x1),[]).append(top+r);x=x1
            else:x+=1
    out=[]
    for (x0,x1),rs in runs.items():
        rs.sort();s=rs[0];p=rs[0]
        for q in rs[1:]+[None]:
            if q is not None and q==p+1:p=q;continue
            out.append((x0,x1,s,p));
            if q is not None:s=p=q
    return out
order=['.notdef','space']+['u%04X'%ord(c) for c in F]
cmap={32:'space'};cmap.update({ord(c):'u%04X'%ord(c) for c in F})
glyphs={};metrics={}
pen=TTGlyphPen(None);pen.moveTo((0,0));pen.lineTo((0,700));pen.lineTo((400,700));pen.lineTo((400,0));pen.closePath();glyphs['.notdef']=pen.glyph();metrics['.notdef']=(500,0)
glyphs['space']=TTGlyphPen(None).glyph();metrics['space']=(400,0)
for c,(top,rows) in F.items():
    p=TTGlyphPen(None)
    for (x0,x1,r0,r1) in rects(top,rows):
        yb=(8-r1)*U;yt=(9-r0)*U;xa=(x0)*U;xb=(x1)*U
        p.moveTo((xa,yb));p.lineTo((xa,yt));p.lineTo((xb,yt));p.lineTo((xb,yb));p.closePath()   # sentido horário
    # v63: o lsb tem de ser a primeira coluna com tinta (com 0, o '1' e o '·' saíam encostados à esquerda da célula)
    R=rects(top,rows);n='u%04X'%ord(c);glyphs[n]=p.glyph();metrics[n]=((len(rows[0])+1)*U,min([q[0] for q in R])*U if R else 0)
fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(order);fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs);fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=900,descent=-300);fb.setupNameTable({'familyName':'Barricada Px','styleName':'Regular'})
fb.setupOS2(sTypoAscender=900,sTypoDescender=-300,sTypoLineGap=0,usWinAscent=900,usWinDescent=300,sxHeight=500,sCapHeight=700);fb.setupPost()
fb.font.save('barricada_px.ttf');fb.font.flavor='woff';fb.font.save('barricada_px.woff')
b=open('barricada_px.woff','rb').read();open('fonte_b64.txt','w').write(base64.b64encode(b).decode());print('woff',len(b),'bytes')
# amostra (desenhada direto dos bitmaps)
txt=['BARRICADA, 1815 — ROYAL SCOTS','Acampamento do 3º Batalhão · Ophain 3,0 km','Fogo à vontade  Correr  Parar  Reunir  Mais  Sair',
     'Um viral derrubou Joseph Leslie: 10 s para o salvarem','Coluna Linha Quadrado · Uma Duas Três · Cirurgião Tamborista',
     'Hougoumont: esperando as carroças (2 de 3) — Ç ç ã õ é ê í ó ú','0123456789 90/90 450 +1 ×3 [ok] 100% ‘aspas’ “duplas”',
     'abcdefghijklmnopqrstuvwxyz ABCDEFGHIJKLMNOPQRSTUVWXYZ']
S=4;W=0
def width(t):return sum(((len(F[c][1][0])+1) if c in F else 4) for c in t)
W=max(width(t) for t in txt)+4;H=len(txt)*13+4;im=Image.new('RGB',(W*S,H*S),(43,31,20))
px=im.load()
for li,t in enumerate(txt):
    x=2;y0=2+li*13
    for c in t:
        if c not in F:x+=4;continue
        top,rows=F[c]
        for r,row in enumerate(rows):
            for k,ch in enumerate(row):
                if ch=='#':
                    for a in range(S):
                        for b2 in range(S):px[(x+k)*S+a,(y0+top+r)*S+b2]=(233,220,192)
        x+=len(rows[0])+1
im.save('amostra_fonte.png');print('amostra',im.size)
