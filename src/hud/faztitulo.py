# v66: a fonte dos títulos (nomes de lugar, capítulo, objetivo): a Bitstream Charter (licença livre da Bitstream/X
# Consortium: pode ser modificada e redistribuída) rasterizada sem suavização a 18 px, em negrito ou itálico, e montada de
# novo como fonte de pixels (cada pixel um quadrado), como a "Barricada Px": em font-size = 18 px de jogo, nítida
import base64
from PIL import Image,ImageDraw,ImageFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
SRC={'Barricada Titulo':'/usr/share/fonts/X11/Type1/c0632bt_.pfb','Barricada Titulo Italico':'/usr/share/fonts/X11/Type1/c0649bt_.pfb'}
S=18;U=64;EM=S*U;ASC=15;DESC=4          # em de 18 pixels; 15 acima da linha de base e 4 abaixo (cabem os acentos e o g)
CH=[chr(c) for c in range(33,127)]+list('ÀÁÂÃÄÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜàáâãäçèéêëìíîïñòóôõöùúûüßº ª·’‘“”–—…«»×')
def build(name,path,out):
    F=ImageFont.truetype(path,S);glyphs={};metrics={};cmap={32:'space'};order=['.notdef','space']
    pen=TTGlyphPen(None);pen.moveTo((0,0));pen.lineTo((0,10*U));pen.lineTo((6*U,10*U));pen.lineTo((6*U,0));pen.closePath();glyphs['.notdef']=pen.glyph();metrics['.notdef']=(8*U,0)
    glyphs['space']=TTGlyphPen(None).glyph();metrics['space']=(round(F.getlength(' '))*U,0)
    for c in CH:
        if c==' ':continue
        im=Image.new('1',(S*3,S*3),0);d=ImageDraw.Draw(im);d.fontmode='1';d.text((S,S),c,font=F,fill=1,anchor='ls')   # linha de base em y = S
        bb=im.getbbox();adv=max(1,round(F.getlength(c)));n='u%04X'%ord(c);p=TTGlyphPen(None);px=im.load()
        if bb:
            x0,y0,x1,y1=bb
            for y in range(y0,y1):
                x=x0
                while x<x1:
                    if px[x,y]:
                        xs=x
                        while x<x1 and px[x,y]:x+=1
                        # o pixel (x, y) da imagem vira o quadrado [x-S, x+1-S] x [S-y-1, S-y] em unidades
                        a=(xs-S)*U;b=(x-S)*U;yb=(S-y-1)*U;yt=(S-y)*U;p.moveTo((a,yb));p.lineTo((a,yt));p.lineTo((b,yt));p.lineTo((b,yb));p.closePath()
                    else:x+=1
        glyphs[n]=p.glyph();metrics[n]=(adv*U,((bb[0]-S)*U) if bb else 0);cmap[ord(c)]=n;order.append(n)
    fb=FontBuilder(EM,isTTF=True);fb.setupGlyphOrder(order);fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs);fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=ASC*U,descent=-DESC*U);fb.setupNameTable({'familyName':name,'styleName':'Regular'})
    fb.setupOS2(sTypoAscender=ASC*U,sTypoDescender=-DESC*U,sTypoLineGap=0,usWinAscent=ASC*U,usWinDescent=DESC*U,sxHeight=8*U,sCapHeight=12*U);fb.setupPost()
    fb.font.flavor='woff';fb.font.save(out);b=open(out,'rb').read();print(name,len(CH),'glifos',len(b),'bytes');return base64.b64encode(b).decode()
open('titulo_b64.txt','w').write(build('Barricada Titulo',SRC['Barricada Titulo'],'barricada_titulo.woff'))
open('titulo_it_b64.txt','w').write(build('Barricada Titulo Italico',SRC['Barricada Titulo Italico'],'barricada_titulo_it.woff'))
