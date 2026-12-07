# compõe as pranchas: figuras (frente, lado, costas) e peças (duas vistas, com a barra de escala)
import json,os
from PIL import Image,ImageDraw,ImageFont
B='cat/raw/';O='cat/site/img/';BG=(216,209,194)
try:F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
except Exception:F=ImageFont.load_default()
SETS=[0,1,2,3,4,5,6,14,7,8,9,10,11,12,13]+list(range(17,52));tot=0
for s in SETS:
    r=[Image.open(B+'s%d_%s.png'%(s,k)).convert('RGB') for k in 'flc']
    if s in (6,14):r=[i.crop((60,40,840,1500)).resize((390,730),Image.LANCZOS) for i in r]
    else:r=[i.crop((150,40,570,1040)) for i in r]   # 420 x 1000 cada
    c=Image.new('RGB',(sum(i.width for i in r),r[0].height),BG);x=0
    for i in r:c.paste(i,(x,0));x+=i.width
    if s not in (6,14):c=c.resize((int(c.width*.8),int(c.height*.8)),Image.LANCZOS)
    c.save(O+'s%d.jpg'%s,quality=88,optimize=True);tot+=os.path.getsize(O+'s%d.jpg'%s)
M=json.load(open('cat/meta.json'))
for k,m in M.items():
    r=[Image.open(B+'p_%s_%s.png'%(k,v)).convert('RGB').resize((960,720),Image.LANCZOS) for v in 'ab']
    c=Image.new('RGB',(1920,720),BG);c.paste(r[0],(0,0));c.paste(r[1],(960,0));d=ImageDraw.Draw(c);ppm=m['ppm']*.75
    L=next((q for q in (.25,.5,1,2,5,10,20) if q*ppm>=70),20);w=L*ppm;x0,y0=28,720-30
    d.rectangle([x0,y0-6,x0+w,y0],fill=(40,36,30));d.rectangle([x0,y0-14,x0+2,y0],fill=(40,36,30));d.rectangle([x0+w-2,y0-14,x0+w,y0],fill=(40,36,30))
    d.text((x0+w+10,y0-24),(('%g m'%L) if L>=1 else '%d cm'%(L*100)),fill=(40,36,30),font=F)
    c.save(O+'p_%s.jpg'%k,quality=86,optimize=True);tot+=os.path.getsize(O+'p_%s.jpg'%k)
print(len(os.listdir(O)),'imagens,',round(tot/1e6,1),'MB')
