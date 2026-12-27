# v109: roda o p108_page.py e aplica por cima
#  1. AS COPAS DE GALHOS COM FOLHAS: cada pedaço do mapa traz, além da malha, os cartões das copas (F posições, FU textura, FC cor).
#     A página desenha-os numa malha à parte com o material do cenário mais a textura recortada dos galhos (boneco/folhas_tex.js,
#     pintada por rel/folhas_png.py). A malha dos cartões entra na névoa e no corte por câmera como qualquer pedaço.
#  2. O CORPO ONDE CAIU: o corpo desenha-se no piso da casa em que a pessoa ou o infectado morreu (S.cin, S.cup), e no andar de cima
#     quando foi lá (só aparece quando o andar de cima está à vista). O infectado a morrer no andar de cima segura o andar à vista.
#  3. OS FERIDOS DE HOUGOUMONT são homens do 95º (antes: três franceses, três prussianos e dois do 95º).
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p108_page.py'): sys.exit('p109_page: o p108_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p109_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
tex=open('boneco/folhas_tex.js',encoding='utf-8').read().strip()
if "const K_FOLHA_PNG='data:image/png;base64," not in tex: sys.exit('p109_page: folhas_tex.js estranho')
# ---- 1. os cartões das copas
rep("function kMesh(parent,P,C){",tex+"""
// v109: as copas. O material é o do cenário (mesma luz, corte das casas, pontilhado) com a textura dos galhos e recorte pelo alfa
let K_FOL_MAT=null;
function kFolMat(){if(!K_FOL_MAT){const t=new THREE.TextureLoader().load(K_FOLHA_PNG);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;
    K_FOL_MAT=CEN_MAT.clone();K_FOL_MAT.map=t;K_FOL_MAT.alphaTest=.5;K_FOL_MAT.onBeforeCompile=CEN_MAT.onBeforeCompile}return K_FOL_MAT}
function kMeshF(parent,c){if(!c.F||!c.F.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(c.F,3));g.setAttribute('uv',new THREE.BufferAttribute(c.FU,2));
  g.setAttribute('color',c.FC instanceof Uint8Array?new THREE.BufferAttribute(c.FC,3,true):new THREE.BufferAttribute(c.FC,3));const m=new THREE.Mesh(g,kFolMat());m.userData.fol=1;parent.add(m);return m}
function kMesh(parent,P,C){""")
rep("chunks:M.chunks.map(function(c){tr.push(c.P.buffer);return {P:c.P,C:u8(c.C)}}),",
    "chunks:M.chunks.map(function(c){tr.push(c.P.buffer);if(c.F&&c.F.length){tr.push(c.F.buffer);tr.push(c.FU.buffer);return {P:c.P,C:u8(c.C),F:c.F,FU:c.FU,FC:u8(c.FC)}}return {P:c.P,C:u8(c.C)}}),")
rep("map.chunks.forEach(function(c){kChunkReg(kMesh(kWorld,c.P,c.C))});","map.chunks.forEach(function(c){kChunkReg(kMesh(kWorld,c.P,c.C));kChunkReg(kMeshF(kWorld,c))});")
rep("Q.ch.push(kMesh(Q.g,c.P,c.C))}","Q.ch.push(kMesh(Q.g,c.P,c.C));Q.ch.push(kMeshF(Q.g,c))}")
# ---- 2. o corpo onde caiu
rep("let kFog=null,kPRT=null,kPMat=null,kChunks=[],kVisZ=0;","let kFog=null,kPRT=null,kPMat=null,kChunks=[],kVisZ=0;const kCimaV=new Uint8Array(4096);")
rep("kDeadOn[i]=1;mud=true;const cp=S.cpose[i];kCell(kDead,i,","const cin=S.cin?S.cin[i]:0;if(cin&&S.cup[i]>=.5&&!kCimaV[cin-1]){if(kDeadOn[i]){kDeadOn[i]=0;P[i*3+1]=-9999;mud=true}continue}\n        kDeadOn[i]=1;mud=true;const cp=S.cpose[i];kCell(kDead,i,")
rep("S.ckind[i]===0?.92:1,kHgt(S.cx[i],S.cz[i]),0,0,S.ckind[i]===0?null:kAppCorpo(i))}","S.ckind[i]===0?.92:1,cin?kHin(cin)+S.cup[i]*K_ANDAR:kHgt(S.cx[i],S.cz[i]),0,0,S.ckind[i]===0?null:kAppCorpo(i))}")
rep("if(S.zin[i]===k+1&&S.zup[i]>.5&&S.zs[i]<ST.Z_DYING){cima=true;break}pz.visible=cima;","if(S.zin[i]===k+1&&S.zup[i]>.5&&S.zs[i]<ST.Z_DEAD){cima=true;break}pz.visible=cima;kCimaV[k]=cima?1:0;")
# ---- 3. os feridos são do 95º
rep("[[22,1],[27,2],[37,0],[23,1],[28,2],[38,0],[24,1],[29,2]].forEach(function(d,k){","[[37,0],[38,0],[37,0],[38,0],[37,0],[38,0],[37,0],[38,0]].forEach(function(d,k){")
rep("// v85: são soldados caídos (franceses, prussianos e do 95º), não figurantes:","// v85: são soldados caídos (desde a v109, todos do 95º), não figurantes:")
open('boneco/camp_page.js','w',encoding='utf-8').write(s)
print('p109_page: ok')
