# v92: roda o p91_page.py (que refaz boneco/camp_page.js a partir da v88 com as correções da v89 e da v91) e aplica por cima as
# da v92: o cabelo que aparecia por cima do chapéu, o ponto salvo que guarda cada homem como ele é (nome, cara, cabelo, atributos,
# abates, onde está), salvar a qualquer momento e as falas que dependem do que está acontecendo
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p91_page.py'): sys.exit('p92_page: o p91_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p92_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

# ---- O CABELO POR CIMA DO CHAPÉU. As figuras são fotografadas pequenas (64 px para 2,6 m: a cabeça tem uns 6 px) com o cabelo em
# duas cores-chave: verde (o curto, que todos têm) e azul (o que só o comprido cobre). Para o verde ganhar do azul, que fica por
# fora dele, o verde era puxado para a frente com um deslocamento de profundidade proporcional à inclinação; nesse tamanho, de
# lado, o puxão passava de vários centímetros e o cabelo aparecia através da barretina, do bicorne e da gola. Agora não há puxão:
# o azul é desenhado primeiro, sem gravar profundidade, e o verde por cima; os dois só são escondidos pelo que está de verdade
# na frente (o chapéu, a gola, a arma)
rep("const K_HK1=new THREE.MeshLambertMaterial({vertexColors:true,color:0x00ff00,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-6}),K_HK2=new THREE.MeshLambertMaterial({vertexColors:true,color:0x0000ff});",
    "const K_HK1=new THREE.MeshLambertMaterial({vertexColors:true,color:0x00ff00}),K_HK2=new THREE.MeshLambertMaterial({vertexColors:true,color:0x0000ff,depthWrite:false});")
rep("function kKeyHair(u){if(!u.hair)return;u.hair.st='curto';u.hair.m.material=K_HK1;syncHair(u);const m2=new THREE.Mesh(geoHair('comprido',u.hair.hat),K_HK2);m2.frustumCulled=false;u.head.add(m2);u.hair2=m2}",
    "function kKeyHair(u){if(!u.hair)return;u.hair.st='curto';u.hair.m.material=K_HK1;u.hair.m.renderOrder=2;syncHair(u);const m2=new THREE.Mesh(geoHair('comprido',u.hair.hat),K_HK2);m2.frustumCulled=false;m2.renderOrder=1;u.head.add(m2);u.hair2=m2}")

# ---- AS FALAS DOS SOLDADOS QUE DEPENDEM DO QUE ESTÁ ACONTECENDO (o testador: "são dezenas" com dois infectados; conversa no meio
# do tiroteio). A luta agora vale enquanto houver infectados acordados (correndo, atacando, pulando, montados) a menos de 70 m da
# companhia, e não só enquanto alguém mira ou bate: a recarga não "acaba" a luta (antes, 5 s recarregando davam o "acabou" e a
# conversa da marcha no meio dela). Quantos estão acordados por perto decide a fala: uma dúzia ou mais, "são dezenas"; uns trinta ou mais (uma horda), "são centenas";
# poucos, "lá vêm eles". Com a companhia atirando sem parar, um sargento perto do fogo grita as ordens do fogo; no corpo a corpo,
# mais falas e o grito de esforço de quem bate (acontecimento 59 do simulador). As falas da baioneta não saem da boca de quem não
# tem baioneta (os Rifles, os pioneiros, os sargentos, os oficiais)
rep("let kFight=false;const kDrumL={},kZPulo=new Map();",
    "let kFight=false,kAmeaca=0;const kDrumL={},kZPulo=new Map();")
rep("  if(!(kFrame%10)){kFight=false;for(let i=0;i<S.nS&&!kFight;i++){const s=S.ss[i];if(s===ST.S_AIM||s===ST.S_FIRE||s===ST.S_MELEE||s===ST.S_GUARD)kFight=true}}",
    "  if(!(kFrame%10)){kFight=false;for(let i=0;i<S.nS&&!kFight;i++){const s=S.ss[i];if(s===ST.S_AIM||s===ST.S_FIRE||s===ST.S_MELEE||s===ST.S_GUARD)kFight=true}\n"
    "    // v92: quantos infectados acordados (correndo, atacando, pulando, montados) estão a menos de 70 m da companhia\n"
    "    kAmeaca=0;for(let z=0;z<S.nZ;z++){const s=S.zs[z];if(s<ST.Z_CHASE||s>ST.Z_FIN||s===ST.Z_EAT||s===ST.Z_EATW)continue;const dx=S.zx[z]-S.ax,dz=S.zz[z]-S.az;if(dx*dx+dz*dz<4900)kAmeaca++}}")
rep("SOL_VE_3:'SOL_VE_2',", "SOL_VE_3:'SOL_VE_2',SOL_CEN_2:'SOL_R_CEN_2',")
rep("const K_BARKW={ve:35,cai:16,car:25,fim:45,rec:40,fal:30,mor:30,per:35,mun:150,cmu:25,cra:25,cna:40,civ:60,mat:45,arr:45,fer:50,cor:150};",
    "const K_BARKW={ve:35,cai:16,car:25,fim:45,rec:40,fal:30,mor:30,per:18,mun:150,cmu:25,cra:25,cna:40,civ:60,mat:45,arr:45,fer:50,cor:150,dez:60,cen:90,tir:14},K_BARKBAI={SOL_PER_1:1,SOL_PER_4:1};")
rep("let M=L.filter(function(q){return q[2+k]>0});if(!M.length&&k){i=kBarkQuem(S,px,pz,0);k=0;M=L.filter(function(q){return q[2]>0})}if(i<0)return false;if(!M.length)M=L;",
    "let M=L.filter(function(q){return q[2+k]>0});if(!M.length&&k){i=kBarkQuem(S,px,pz,0);k=0;M=L.filter(function(q){return q[2]>0})}if(i<0)return false;if(!M.length)M=L;\n"
    "  // v92: quem não tem baioneta (Rifles, pioneiros, sargentos, oficiais) não fala dela\n"
    "  if(S.srif[i]||S.kind[i]!==0){const M2=M.filter(function(q){return !K_BARKBAI[q[0]]});if(M2.length)M=M2;else return false}")
rep("    if(kAmmo0>=200&&S.ammo<kAmmo0*.2&&kBark(S,'mun'))return;\n    if(!kFight){B.co=",
    "    if(kAmmo0>=200&&S.ammo<kAmmo0*.2&&kBark(S,'mun'))return;\n"
    "    // v92: o fogo. Tiros seguidos (3 ou mais a cada meio segundo, ou uma descarga inteira): um sargento perto de quem atira (ou quem atira) grita\n"
    "    {const dn=S.shots-(B.sh0===undefined?S.shots:B.sh0);B.sh0=S.shots;B.fogo=dn>=3?(B.fogo||0)+.5*Math.min(3,dn/3):Math.max(0,(B.fogo||0)-.5);\n"
    "      if(B.fogo>=1.5){let cx=0,cz=0,n=0;for(let i=0;i<S.nS;i++){const st=S.ss[i];if(st===ST.S_FIRE||st===ST.S_AIM||st===ST.S_LOAD){cx+=S.sx[i];cz+=S.sz[i];n++}}\n"
    "        if(n){cx/=n;cz/=n;let q=-1,qd=1e9;for(let i=0;i<S.nS;i++){if(i===S.cap||S.sec8[i]<0||S.ss[i]>=ST.S_PIN)continue;const st=S.ss[i],sg=S.kind[i]===CampSim.K.SGT;if(!sg&&st!==ST.S_FIRE&&st!==ST.S_AIM&&st!==ST.S_LOAD)continue;\n"
    "          const d=Math.hypot(S.sx[i]-cx,S.sz[i]-cz)-(sg?25:0)+Math.random()*4;if(d<qd){qd=d;q=i}}if(q>=0&&kBark(S,'tir',S.sx[q],S.sz[q],q))return}}}\n"
    "    if(!kFight&&!kAmeaca){B.co=")
rep("  if(kFight&&!B.luta){B.luta=true;B.lt=0;B.calmo=0;kBark(S,'ve');return}\n"
    "  if(B.luta){B.lt+=sim;if(!kFight){B.calmo+=sim;if(B.calmo>5){B.luta=false;B.mar=Math.max(B.mar,30);if(B.lt>15)kBark(S,'fim')}}else B.calmo=0;return}",
    "  // v92: a luta começa com quem mira ou bate, ou com infectados acordados por perto; a fala da chegada depende de quantos são\n"
    "  // (no teste: 26 infectados de uma vez dão uns 15 acordados ao mesmo tempo; uma horda de 70, uns 45)\n  const luta=kFight||kAmeaca>0,nz=kAmeaca,K_DEZ=12,K_CEN=30;\n"
    "  if(luta&&!B.luta){B.luta=true;B.lt=0;B.calmo=0;B.dez=nz>=K_DEZ;B.cen=nz>=K_CEN;if(!kBark(S,nz>=K_CEN?'cen':nz>=K_DEZ?'dez':'ve'))kBark(S,'ve');return}\n"
    "  if(B.luta){B.lt+=sim;if(nz>=K_CEN&&!B.cen){if(kBark(S,'cen')){B.cen=true;B.dez=true;return}}else if(nz>=K_DEZ&&!B.dez){if(kBark(S,'dez')){B.dez=true;return}}\n"
    "    if(!luta){B.calmo+=sim;if(B.calmo>6){B.luta=false;B.mar=Math.max(B.mar,30);if(B.lt>15)kBark(S,'fim')}}else B.calmo=0;return}")
rep("const K_GRL=['en','de','fr'],kGrT={},K_GRGAP={gr_dor:.45,gr_cai:.7,gr_mor:.9,gr_mord:.8};",
    "const K_GRL=['en','de','fr'],kGrT={},K_GRGAP={gr_dor:.45,gr_cai:.7,gr_mor:.9,gr_mord:.8,gr_gol:.7};")
rep("    else if(k===40)kFalha(e);",
    "    else if(k===40)kFalha(e);\n    else if(k===59){if(Math.random()<.4)kGrito(S,'gr_gol',e[3],e[1],e[2])}")

def troca(ini,fim,novo):
    global s
    a=s.find(ini);b=s.find(fim)
    if a<0 or b<0 or b<a or s.count(ini)!=1 or s.count(fim)!=1: sys.exit('p92_page: não achei o trecho '+ini[:60])
    s=s[:a]+novo+s[b:]
# ---- O PONTO SALVO (rel/p92_salva.js): kSalva e kCargaAplica novos, kCargaMundo; o kSalvoStep (salvar sozinho) fica entre eles
J=open('rel/p92_salva.js',encoding='utf-8').read()
a=s.find('function kSalvoStep(dt,S){');b=s.find('function kCargaAplica(S,G){')
passo=s[a:b];passo=passo[:passo.rfind('}')+1]
ini=s.find('function kSalva(S,lug){');fim=s.find('// v73: o jogo se joga deitado')
if ini<0 or fim<0 or not(ini<a<b<fim): sys.exit('p92_page: a ordem kSalva / kSalvoStep / kCargaAplica mudou')
s=s[:ini]+J.replace('@@SALVOSTEP@@',passo)+s[fim:]
rep("const K_PELE=[.886,.722,.588],kApps=[];function kAppOf(i){const S=kS;if(!kApps[i])kApps[i]=kAppMake(",
    "const K_PELE=[.886,.722,.588],kApps=[];function kAppOf(i){const S=kS;if(!kApps[i])kApps[i]=kAppG[i]||kAppMake(")
rep("kS._n0=kS.nS;kEvPlan();if(kCarga){kCargaAplica(kS,kCarga);kCarga=null}",
    "kS._n0=kS.nS;kEvPlan();kAppG=[];kCargaSeen=null;kCargaCam=null;kCasaG=null;if(kCarga){kCargaAplica(kS,kCarga);kCarga=null}")
rep("kSeen=new Set();","kSeen=new Set(kCargaSeen||[]);kCargaSeen=null;")
rep("kTx=st[0]+st[2]*6;kTz=st[1]+st[3]*6;","kTx=st[0]+st[2]*6;kTz=st[1]+st[3]*6;if(kCargaCam){kTx=kCargaCam[0];kTz=kCargaCam[1];kCargaCam=null}")
# Hougoumont retomado: o 95º e os feridos já voltaram com o ponto salvo (não se criam de novo), os que estavam na casa voltam para
# ela, e o parapeito de cada canhão não se duplica
rep("ten:-1,casa:[]};","ten:-1,casa:[]};if(res&&kCasaG)kCap2.casa=kCasaG.slice();kCasaG=null;")
rep("  {const ev0=S.events.length;[[22,1],[27,2],[37,0]","  if(!res){const ev0=S.events.length;[[22,1],[27,2],[37,0]")
rep("S.addWork(q[0]+Math.sin(g0[2])*2.3,q[1]+Math.cos(g0[2])*2.3,g0[2],1);",
    "{const wx=q[0]+Math.sin(g0[2])*2.3,wz=q[1]+Math.cos(g0[2])*2.3;if(!S.works.some(function(w){return Math.abs(w[0]-wx)<.5&&Math.abs(w[1]-wz)<.5}))S.addWork(wx,wz,g0[2],1)}")
# ---- SALVAR A QUALQUER MOMENTO: a pausa diz que dá para salvar a qualquer hora e que o jogo volta exatamente dali; a confirmação diz
# onde ficou; o salvar sozinho (de tempos em tempos, longe da luta) diz que foi sozinho, para não parecer que só se salva assim
rep("kEl('kp-ok').hidden=true}}",
    "{const q=kEl('kp-ok');q.hidden=!!window.FSQ_HG;q.textContent=trL('Pode salvar a qualquer momento: a campanha continua exatamente daqui.','You can save at any moment: the campaign carries on from exactly here.')}}}")
rep("const ok=kSalva(kS,kNext?trL('a caminho de ','toward ')+kNext:'');const q=kEl('kp-ok');q.hidden=false;q.textContent=ok?trL('Progresso salvo','Progress saved'):trL('Aqui não dá para salvar','Cannot save here')",
    "const ok=kSalva(kS,kNext?trL('a caminho de ','toward ')+kNext:'');const q=kEl('kp-ok');q.hidden=false;q.textContent=ok?trL('Salvo neste ponto','Saved right here')+(kNext?trL(', a caminho de ',', on the way to ')+kNext:'')+'. '+trL('Ao continuar, a companhia volta exatamente aqui.','When you continue, the company comes back exactly here.'):trL('Aqui não dá para salvar','Cannot save here')")
rep("if(k>=0){kCk.k=k;kCk.s=kProg;if(kSalva(S,kWP.PT[k].n))kToast('Progresso salvo · '+kWP.PT[k].n);return}",
    "if(k>=0){kCk.k=k;kCk.s=kProg;if(kSalva(S,kWP.PT[k].n))kToast(trL('Salvo sozinho · ','Autosaved · ')+kWP.PT[k].n);return}")
rep("if(kProg-kCk.s>700){kCk.s=kProg;if(kSalva(S,''))kToast('Progresso salvo')}}",
    "if(kProg-kCk.s>700){kCk.s=kProg;if(kSalva(S,kNext?trL('a caminho de ','toward ')+kNext:''))kToast(trL('Salvo sozinho','Autosaved'))}}")
rep("if(kFight||kDlgC||kDlgQ.length||kLoadOn","if(kFight||kAmeaca>0||kDlgC||kDlgQ.length||kLoadOn")
# ---- o ponto salvo monta o mapa em volta de onde a companhia estava (e não do ponto da estrada mais perto dela, que numa estrada
# com curvas pode ficar a dezenas de metros): assim ela sempre cabe na parte montada e volta exatamente ao lugar. Só se ela estava a
# menos de 60 m da estrada; mais longe, as carroças (que voltam na estrada) ficariam fora do mapa, e vale o ponto da estrada
rep("cx=HG?Hc[0]:kSnap(q[0]),cz=HG?Hc[1]:kSnap(q[1]),tok=kTok;",
    "cg=!HG&&kCarga&&kCarga.co&&Math.hypot(kCarga.co.x-q[0],kCarga.co.z-q[1])<60?[kCarga.co.x,kCarga.co.z]:null,cx=HG?Hc[0]:kSnap(cg?cg[0]:q[0]),cz=HG?Hc[1]:kSnap(cg?cg[1]:q[1]),tok=kTok;")
open('boneco/camp_page.js','w',encoding='utf-8').write(s);print('page v92 ok',len(s))
