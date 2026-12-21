# v108: roda o p107_page.py e aplica por cima:
# 1) OS INFECTADOS NO ANDAR DE CIMA: são desenhados à altura em que estão na escada (S.zup) e o soalho de cima aparece com eles lá.
# 2) O PESO POR QUADRO:
#    - os pedaços do cenário (agora de 25 m, veja o p108_cen) só são desenhados quando a caixa deles toca o que a câmera vê (antes
#      o teste era por uma esfera em volta do pedaço, mais folgada);
#    - DESEMPENHO AUTOMÁTICO (opção nova, ligada): passados 8 s do carregamento, com menos de 26 quadros por segundo durante 3 s, a imagem interna encolhe um
#      degrau (88%, 76%, 64%, 52% do lado); com 36 ou mais durante 20 s volta a subir um degrau (até três quedas; depois fica);
#    - assar figuras novas gasta menos tempo por quadro quando os quadros por segundo estão baixos;
#    - QUADROS POR SEGUNDO na tela (opção nova, desligada): o número e a escala da imagem, no canto de baixo.
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p107_page.py'): sys.exit('p108_page: o p107_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p108_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
# ---- 1) a altura dos infectados
rep("zin=S.zin[z]?kHin(S.zin[z]):undefined;out.x=","zin=S.zin[z]?kHin(S.zin[z])+(S.zup?S.zup[z]*K_ANDAR:0):undefined;out.x=")
rep("const zin=S.zin[i]?kHin(S.zin[i]):undefined,gy=zy+","const zin=S.zin[i]?kHin(S.zin[i])+(S.zup?S.zup[i]*K_ANDAR:0):undefined,gy=zy+")
rep("if(S.sup[i]>.5)cima=true;else baixo=true}pz.visible=cima;","if(S.sup[i]>.5)cima=true;else baixo=true}if(a<.5&&!cima&&S.zup)for(let i=0;i<S.nZ;i++)if(S.zin[i]===k+1&&S.zup[i]>.5&&S.zs[i]<ST.Z_DYING){cima=true;break}pz.visible=cima;")
# ---- 2) os pedaços do cenário: a névoa diz se o pedaço já foi visto (on); a câmera, se está à vista
rep("if(X[r+i]>0){on=true;break}}c.visible=on}}","if(X[r+i]>0){on=true;break}}c.userData.on=on}}")
rep("function kRender(){const W=kPixW,H=kPixH;","""const kCullF=new THREE.Frustum(),kCullM=new THREE.Matrix4(),kCullI=new THREE.Matrix4(),kCullB=new THREE.Box3();
function kChunkCull(){if(!kChunks.length)return;camK.updateMatrixWorld();kCullM.multiplyMatrices(camK.projectionMatrix,kCullI.copy(camK.matrixWorld).invert());kCullF.setFromProjectionMatrix(kCullM);
  for(let q=0;q<kChunks.length;q++){const c=kChunks[q];if(c.userData.on===false){c.visible=false;continue}const bb=c.geometry.boundingBox;if(!bb){c.visible=true;continue}c.frustumCulled=false;kCullB.copy(bb);const p=c.parent&&c.parent.position;if(p&&(p.x||p.y||p.z))kCullB.translate(p);c.visible=kCullF.intersectsBox(kCullB)}}
function kRender(){kChunkCull();const W=kPixW,H=kPixH;""")
# ---- o desempenho automático e os quadros por segundo na tela
rep("function stepCamp(dt){","""let kAutoK=1,kAutoLo=0,kAutoHi=0,kAutoDn=0,kAutoG=0,kFpsEl=null;
function kAutoPasso(stall){if(stall||kBakeQ||kLoading)kAutoG=0;else kAutoG++;
  if(CFG.auto&&kAutoG>=16&&!stall&&kReady&&!kPause&&!kBakeQ&&!kBuildQ&&!kLoading&&!kCtxLost&&!document.hidden&&kFps>0&&(!window.K_TESTE||window.K_AUTO_T)){
    if(kFps<26){kAutoLo++;kAutoHi=0}else if(kFps>=36){kAutoHi++;kAutoLo=0}else{kAutoLo=Math.max(0,kAutoLo-1);kAutoHi=0}
    if(kAutoLo>=6&&kAutoK>.53){kAutoK=Math.max(.52,+(kAutoK-.12).toFixed(2));kAutoLo=0;kAutoDn++}
    else if(kAutoHi>=40&&kAutoK<1&&kAutoDn<=3){kAutoK=Math.min(1,+(kAutoK+.12).toFixed(2));kAutoHi=0}}
  else if(!CFG.auto&&kAutoK!==1){kAutoK=1;kAutoLo=kAutoHi=kAutoDn=0}
  if(CFG.fps){if(!kFpsEl){kFpsEl=document.createElement('div');kFpsEl.id='kfps';kFpsEl.style.cssText='position:absolute;left:50%;bottom:2px;transform:translateX(-50%);z-index:7;pointer-events:none;font:600 11px monospace;color:#efe3c8;text-shadow:0 1px 2px #000,0 0 3px #000;white-space:nowrap';stage.appendChild(kFpsEl)}
    kFpsEl.hidden=false;kFpsEl.textContent=kFps+trL(' qps',' fps')+(kAutoK<1?' · '+Math.round(kAutoK*100)+'%':'')+' · '+kPixW+'×'+kPixH}
  else if(kFpsEl)kFpsEl.hidden=true}
window.kAutoDbg=function(){return {k:kAutoK,lo:kAutoLo,hi:kAutoHi,dn:kAutoDn,fps:kFps}};
function stepCamp(dt){""")
rep("if(nw-kFpsT>500){kFps=Math.round(kFpsN*1000/(nw-kFpsT));kFpsT=nw;kFpsN=0}}","if(nw-kFpsT>500){const stall=nw-kFpsT>1500;kFps=Math.round(kFpsN*1000/(nw-kFpsT));kFpsT=nw;kFpsN=0;kAutoPasso(stall)}}")
rep("if(CFG.pix){const rows=2*kHalf*PPM;H=Math.max(64,Math.round(Math.min(rows,rmax)/2)*2);hh=rows<=rmax?H/(2*PPM):kHalf}else{H=cv.height&~1;hh=kHalf}",
    "if(CFG.pix){const rows=2*kHalf*PPM;H=Math.max(64,Math.round(Math.min(rows,rmax)*kAutoK/2)*2);hh=rows<=rmax&&kAutoK>=1?H/(2*PPM):kHalf}else{H=Math.max(64,Math.round(cv.height*kAutoK)&~1);hh=kHalf}")
rep("kBakeSome(kPause?12:muita?9:5,kPause?40:muita?26:14)","kBakeSome(kPause?12:muita?9:kFps<28?3:5,kPause?40:muita?26:kFps<28?6:14)")
open('boneco/camp_page.js','w',encoding='utf-8').write(s)
# ---- as duas opções novas no menu (o menu_page.js não é refeito pela cadeia: os remendos nele só se aplicam uma vez)
m=open('boneco/menu_page.js',encoding='utf-8').read()
if 'fps:0,auto:1' not in m:
    a="dif:1,tut:1,voz:1};"
    if m.count(a)!=1: sys.exit('p108_page: menu: os valores de fábrica')
    m=m.replace(a,"dif:1,tut:1,voz:1,fps:0,auto:1};")
    a="  const sync=function(){cfg.querySelectorAll('.grp').forEach("
    if m.count(a)!=1: sys.exit('p108_page: menu: sync')
    m=m.replace(a,"""  {const fg=cfg.querySelector('.grp[data-k="figs"]'),mk=function(k,nome,ops){const d=document.createElement('div');d.className='grp';d.dataset.k=k;const sp=document.createElement('span');sp.textContent=nome;d.appendChild(sp);ops.forEach(function(o){const b=document.createElement('button');b.dataset.v=o[0];b.textContent=o[1];d.appendChild(b)});return d};
    if(fg&&!cfg.querySelector('.grp[data-k="auto"]')){const L=function(pt,en){return CFG.lang===1?en:pt},a=mk('auto',L('Desempenho','Performance'),[[1,L('Automático','Automatic')],[0,L('Fixo','Fixed')]]),f=mk('fps',L('Quadros/s','Frame rate'),[[0,L('Ocultos','Hidden')],[1,L('Na tela','On screen')]]);fg.parentNode.insertBefore(a,fg.nextSibling);a.parentNode.insertBefore(f,a.nextSibling)}}
"""+a)
    open('boneco/menu_page.js','w',encoding='utf-8').write(m)
print('p108_page: ok')
