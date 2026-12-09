# v97: roda o p96_page.py e aplica por cima:
# 1) SANGUE (rel/p97_page.js): as gotas que voam e mancham o chão, o sangue de cada golpe das finalizações (também o segundo
#    golpe, o do chão, das finalizações de dois golpes), os cotos que jorram, as poças que crescem debaixo dos corpos, o rastro
#    de quem é arrastado; as manchas antigas (kSplat) passam de 900 para 1600
# 2) AS VOZES DOS SOLDADOS: o comentário toca alto o bastante em qualquer zoom (antes, de longe, ia a 45% e se perdia no tiroteio);
#    quem responde a um comentário pode ser francês ou prussiano e responde na própria língua
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p96_page.py'): sys.exit('p97_page: o p96_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p97_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)

J=open('rel/p97_page.js',encoding='utf-8').read()
rep('// v73: o jogo se joga deitado',J+'// v73: o jogo se joga deitado')

# ---- 1) sangue
rep('kBlood=kFlat(bg,900,0x4a0b0b,.8);','kBlood=kFlat(bg,K_BLOODMAX,0x4a0b0b,.8);kGoreInit();')
rep('function kSplat(x,z,r){const i=kBloodN%900','const K_BLOODMAX=1600;function kSplat(x,z,r){const i=kBloodN%K_BLOODMAX')
rep('kBloodN++;kBlood.m.count=Math.min(900,kBloodN);','kBloodN++;kBlood.m.count=Math.min(K_BLOODMAX,kBloodN);')
rep('{const A=kBlood.A;for(let k=0;k<900;k++){A[k*16+12]-=dx;A[k*16+14]-=dz}kBlood.m.instanceMatrix.needsUpdate=true}',
    '{const A=kBlood.A;for(let k=0;k<K_BLOODMAX;k++){A[k*16+12]-=dx;A[k*16+14]-=dz}kBlood.m.instanceMatrix.needsUpdate=true}kGoreShift(dx,dz);')
rep('kBloodN=0;kBlood.m.count=0;','kBloodN=0;kBlood.m.count=0;kGoreReset();')
rep('kAvEv(S);kBarkStep(sim,dt,S);','kAvEv(S);kBarkStep(sim,dt,S);kGoreStep(sim,dt,S);')
# a morte do infectado: o sangue sai de kGoreMorte (na finalização, da cena); o som fica
rep("else if(k===2){kFx.puff(new THREE.Vector3(e[1],1.1,e[2]),0x8a1414,5,1.2,.9,.05,9);kSplat(e[1],e[2],.4+Math.random()*.35);for(let q=0;q<3;q++)kSplat(e[1]+(Math.random()-.5)*1.6,e[2]+(Math.random()-.5)*1.6,.08+Math.random()*.16);",
    "else if(k===2){if(!kGoreMorte(S,e)){kFx.puff(new THREE.Vector3(e[1],1.1,e[2]),0x8a1414,5,1.2,.9,.05,9);kSplat(e[1],e[2],.4+Math.random()*.35);for(let q=0;q<3;q++)kSplat(e[1]+(Math.random()-.5)*1.6,e[2]+(Math.random()-.5)*1.6,.08+Math.random()*.16)}")
rep("else if(k===5){kFx.puff(new THREE.Vector3(e[1],1.2,e[2]),0xa01818,3,1.0,.7,.04,9);",
    "else if(k===5){kGoreHomem(S,e);kFx.puff(new THREE.Vector3(e[1],1.2,e[2]),0xa01818,3,1.0,.7,.04,9);")
rep("else if(k===3){kSplat(e[1],e[2],.8+Math.random()*.4)}else if(k===10){",
    "else if(k===3){kSplat(e[1],e[2],.8+Math.random()*.4);kGoreHomem(S,e)}else if(k===10){kGoreHomem(S,e);")

# ---- 2) as vozes dos comentários
rep("function kBarkLivre(){",
    "// v97: o volume do comentário: perto um pouco mais alto, mas audível de qualquer distância e em qualquer zoom (as vozes têm\n"
    "// todas a mesma sonoridade desde a v97; antes, de longe, iam a 45% e se perdiam no meio dos tiros)\n"
    "function kBarkGanho(x,z){return (.8+.32*Math.min(1,kVol(x,z)*1.4))*1.12}\n"
    "function kBarkLivre(){")
rep("const n=q[2+k];if(n&&CFG.voz&&SND.voz)B.a=SND.voz('sons/vozes/'+K_BARKL[k]+'/'+q[0]+'_'+(i%n+1)+'.mp3',Math.max(.45,kVol(S.sx[i],S.sz[i]))*1.1);",
    "const n=q[2+k];if(n&&CFG.voz&&SND.voz)B.a=SND.voz('sons/vozes/'+K_BARKL[k]+'/'+q[0]+'_'+(i%n+1)+'.mp3',kBarkGanho(S.sx[i],S.sz[i]));")
# nenhum balão sem voz: se ninguém ali tem a fala gravada na própria língua (os conhecidos dos franceses e dos prussianos na boca
# de outro), não fala
rep("if(i<0)return false;if(!M.length)M=L;","if(i<0||!M.length)return false;")
rep("B.rsp=k===0&&K_BARKR[q[0]]&&Math.random()<.75?{id:K_BARKR[q[0]],de:i}:null;",
    "B.rsp=K_BARKR[q[0]]&&Math.random()<.75?{id:K_BARKR[q[0]],de:i}:null;")
# quem responde: qualquer um (escocês, francês ou prussiano) que tenha a resposta gravada na própria língua; de preferência um da
# mesma gente de quem falou, e nunca com a mesma voz dele
a=s.find('function kBarkResp(S){');b=s.find('\nconst K_BARKW=',a)
if a<0 or b<0: sys.exit('p97_page: não achei o kBarkResp')
s=s[:a]+r"""function kBarkResp(S){const B=kBk,R=B.rsp;B.rsp=null;if(!R||!kBarkLivre())return;const ST=CampSim.ST,a=R.de;if(a<0||a>=S.nS||S.ss[a]>=ST.S_DYING)return;let q=null;for(const c in K_BARK){const f=K_BARK[c].find(function(x){return x[0]===R.id});if(f){q=f;break}}if(!q)return;
  const ka=kBarkLg(S,a),na=q[2+ka]||4;let b=-1,bd=81,bk=0;for(let j=0;j<S.nS;j++){if(j===a||j===S.cap||S.sec8[j]<0||S.ss[j]>=ST.S_PIN)continue;const kj=kBarkLg(S,j),n=q[2+kj];if(!n)continue;
    const d=(S.sx[j]-S.sx[a])*(S.sx[j]-S.sx[a])+(S.sz[j]-S.sz[a])*(S.sz[j]-S.sz[a])+(kj===ka?((j%na)===(a%na)?40:-10):0);if(d<bd){bd=d;b=j;bk=kj}}if(b<0)return;
  B.i=b;B.t=Math.max(B.t,7);const n=q[2+bk];if(n&&CFG.voz&&SND.voz)B.a=SND.voz('sons/vozes/'+K_BARKL[bk]+'/'+q[0]+'_'+(b%n+1)+'.mp3',kBarkGanho(S.sx[b],S.sz[b]));const t=tr(q[1]);B.el.firstChild.textContent='“'+t+'”';B.vt=Math.max(2.4,1.3+t.split(' ').length*.32);B.el.hidden=false;kBarkPos(S)}"""+s[b:]

open('boneco/camp_page.js','w',encoding='utf-8').write(s)
print('p97_page: ok')
