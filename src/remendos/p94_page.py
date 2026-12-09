# v94: roda o p93_page.py e aplica por cima: os conhecidos também para os franceses (reconhecem um do 45º de Linha) e os prussianos
# (um do batalhão de Lützow, de Ligny), cada um na própria língua, e nunca em Hougoumont (sitiados, não há tempo para isso); e as
# falas de Hougoumont: a conversa calma de lá no lugar da de marcha (que falava do pão "em Hougoumont") e da dos corpos na estrada
# ("continue andando"), o fim de uma onda no lugar do "acabou" (ainda vêm mais), infectados pulando o muro, a barricada estalando
# e infectados no pátio
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p93_page.py'): sys.exit('p94_page: o p93_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p94_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
def troca(ini,fim,novo):
    global s
    a=s.find(ini);b=s.find(fim,a)
    if a<0 or b<0 or s.count(ini)!=1: sys.exit('p94_page: não achei o trecho '+ini[:60])
    s=s[:a]+novo+s[b:]

# ---- em Hougoumont? (o capítulo da campanha, desde a chegada ao portão norte, ou o jogo de Hougoumont sozinho)
NOVO_CON=r'''// ---- em Hougoumont? (o capítulo da campanha, desde a chegada ao portão norte, ou o jogo de Hougoumont sozinho)
function kNoHG(){return !!(kCap2||kHgEsp||window.FSQ_HG)}
// ---- os conhecidos (v94: também franceses e prussianos; nunca em Hougoumont, onde, sitiados, não há tempo para isso): um soldado vê de
// perto (16 m) um infectado da própria gente e, às vezes, reconhece quem era. O escocês, um de casaca vermelha (o 2º batalhão, o flanco
// que fugiu em Quatre-Bras); o francês, um de casaca azul (o 45º de Linha); o prussiano, um do batalhão de Lützow (Ligny). O medo dos
// que estão perto dele sobe. Cada infectado só é olhado uma vez
const K_CONCAT=['con','cof','cop'],K_CONDICA=[['Esse infectado de casaca vermelha era um dos homens do 2º batalhão, o flanco que fugiu em Quatre-Bras','That red-coated infected was one of the 2nd battalion, the flank that broke at Quatre-Bras'],
  ['Esse infectado de casaca azul era um dos franceses do 45º de Linha, que lutaram ao lado dos escoceses em Quatre-Bras','That blue-coated infected was one of the French 45th of the Line, who fought beside the Scots at Quatre-Bras'],
  ['Esse infectado era um dos prussianos do batalhão de Lützow, desfeito em Ligny','That infected was one of the Prussians of Lützow’s battalion, broken at Ligny']];
function kConStep(S){const ST=CampSim.ST,B=kBk;if(kNoHG()||!B||B.t>0||!kBarkLivre())return false;
  for(let z=0;z<S.nZ;z++){const tz=S.ztype[z];if(tz>2||S.zs[z]>=ST.Z_DYING||S.zin[z])continue;const cat=K_CONCAT[tz];if((B.c[cat]||0)>0)continue;if(kConZ.has(z)&&kConZ.get(z)>S.time-600)continue;
    let j=-1,jd=256;for(let i=0;i<S.nS;i++){if((S.snac[i]|0)!==tz||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sin[i]||i===S.cap)continue;const dx=S.sx[i]-S.zx[z],dz=S.sz[i]-S.zz[z],d2=dx*dx+dz*dz;if(d2<jd){jd=d2;j=i}}if(j<0)continue;
    kConZ.set(z,S.time);if(kFogVis(S.zx[z],S.zz[z])<.3||Math.random()>.35)continue;
    if(kBark(S,cat,S.sx[j],S.sz[j],j)){for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_PIN)continue;const dx=S.sx[i]-S.sx[j],dz=S.sz[i]-S.sz[j];if(dx*dx+dz*dz<100){const T=S.traco(i);S.sme[i]=Math.min(1,S.sme[i]+.22*(1.2-T[2]))}}
      kDica93(cat,K_CONDICA[tz][0],K_CONDICA[tz][1],4200);return true}}return false}
// ---- v94: as falas de Hougoumont que vêm de um acontecimento: quem está mais perto dele fala (as urgentes passam na frente)
function kHgBark(S,cat,x,z,forca){const j=kBarkQuem(S,x,z);if(j<0)return false;return forca?kBarkF(S,cat,x,z,j):kBark(S,cat,x,z,j)}
// infectados no pátio (dentro dos muros da fazenda, fora das casas): o primeiro que entra faz alguém gritar
let kHgDen=0,kHgT=0,kHgPend=0,kHgPx=0,kHgPz=0;
function kHgDentro(S){const C=kCap2;if(!C||!C.V)return null;const ST=CampSim.ST;let n=0,x=0,z=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING||S.zin[i])continue;const dx=S.zx[i]-C.V[0],dz=S.zz[i]-C.V[1];
    if(!kHgFora(dx*HG_C-dz*HG_S,-dx*HG_S-dz*HG_C)){if(!n){x=S.zx[i];z=S.zz[i]}n++}}return [n,x,z]}
'''
troca('// ---- os conhecidos: um escocês vê de perto (16 m)','// ---- À bandeira!: na luta,',NOVO_CON)
# o passo de cada segundo: infectados no pátio de Hougoumont
rep("kV93T=1;kV93C++;if(kConStep(S))return;",
    "kV93T=1;kV93C++;if(kConStep(S))return;")
# o pátio, a cada quarto de segundo: quando entram (os de dentro costumam cair logo, a guarnição atira neles), alguém grita, mesmo
# que já tenham caído, se a fala puder sair nos 5 s seguintes; uma vez por invasão (o pátio tem de esvaziar antes da próxima)
rep("if(dt<=0)return;kAutoSaq(S,dt);kV93T-=dt;",
    "if(dt<=0)return;kAutoSaq(S,dt);if(kCap2&&kCap2.V){kHgT-=dt;if(kHgT<=0){kHgT=.25;const d=kHgDentro(S);if(d){if(d[0]&&!kHgDen){kHgDen=1;kHgPend=5;kHgPx=d[1];kHgPz=d[2]}else if(!d[0]&&kHgPend<=0)kHgDen=0}"
    "if(kHgPend>0){kHgPend-=.25;if(kHgBark(S,'hgd',kHgPx,kHgPz,true))kHgPend=0}}}kV93T-=dt;")
# os acontecimentos: a barricada estala (48) e um infectado pula o muro (51), em qualquer lugar onde haja barricada e muro
rep("else if(k===3&&e[4]>=0)kLivroMorte(S,e[4]);",
    "else if(k===3&&e[4]>=0)kLivroMorte(S,e[4]);else if(k===48)kHgBark(S,'hgb',e[1],e[2]);else if(k===51)kHgBark(S,'hgm',e[1],e[2],true);")
# ---- a conversa: em Hougoumont, a calma de lá (e não a de marcha nem a dos corpos na estrada) e o fim de uma onda (e não "acabou")
rep("if(n>=4&&kBark(S,'cor',S.ax,S.az))return","if(n>=4&&!kNoHG()&&kBark(S,'cor',S.ax,S.az))return")
rep("if(B.lt>15){kBark(S,'fim');kVetLuta(S)}","if(B.lt>15){if(kNoHG())kBarkF(S,'hgo');else kBark(S,'fim');kVetLuta(S)}")
rep("B.mar=kBark(S,kChuva>.5&&Math.random()<.5?'chu':'mar')?70+Math.random()*80:6",
    "B.mar=kBark(S,kChuva>.5&&Math.random()<.5?'chu':kNoHG()?'hgc':'mar')?70+Math.random()*80:6")
# os intervalos mínimos das ocasiões novas (s), a resposta à pergunta do amanhecer e as falas que só saem na língua de quem fala
rep("bra:60,con:100,saq:40,gri:20,gr2:30}","bra:60,con:100,saq:40,gri:20,gr2:30,cof:100,cop:100,hgo:45,hgm:25,hgb:20,hgd:40},K_BARKSO={cof:1,cop:1}")
rep("SOL_VE_3:'SOL_VE_2',SOL_CEN_2:'SOL_R_CEN_2',","SOL_VE_3:'SOL_VE_2',SOL_CEN_2:'SOL_R_CEN_2',SOL_HGC_4:'SOL_R_HGC_4',")
rep("if(!M.length&&k){i=kBarkQuem(S,px,pz,0);k=0;M=L.filter(function(q){return q[2]>0})}",
    "if(!M.length&&k&&!K_BARKSO[cat]){i=kBarkQuem(S,px,pz,0);k=0;M=L.filter(function(q){return q[2]>0})}")
open('boneco/camp_page.js','w',encoding='utf-8').write(s);print('page v94 ok',len(s))
