# v89: HOUGOUMONT MAIOR. O jardim e o pomar grande esticam para leste (o jardim passa de 82 para uns 178 m de comprido, mais perto do
# que era); os prédios ficam do tamanho da planta. Lê boneco/cenario.js.v88 (o estado da v88) e escreve boneco/cenario.js
import sys
s=open('boneco/cenario.js.v88',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p89_cen: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
# o eixo esticado: trechos rígidos (o jardim baixo junto da casa, a brecha da sebe com a peça, o muro de leste) e trechos que esticam
rep("const HG_RY=28*Math.PI/180;",
    "const HG_RY=28*Math.PI/180;\n// v89: Hougoumont maior. O eixo leste-oeste da fazenda estica por trechos (de, até, quanto): o que fica entre eles não muda de\n// forma (os prédios, o jardim baixo, a brecha da sebe com a sua peça, o muro de leste); o resto do jardim e o pomar crescem\nconst HG_U=[[44,54,3.4],[72,106,1.676],[118,1e9,1.8]],hgU=u=>{let m=u;for(const z of HG_U)if(u>z[0])m+=(Math.min(u,z[1])-z[0])*(z[2]-1);return m};")
rep("u>-30-m&&u<224+m&&v>-6-m&&v<114+m};",
    "u>-30-m&&u<hgU(220)+4+m&&v>-6-m&&v<114+m},\n      hgJ=(x,z)=>{if(!WP.V)return false;const dx=x+CX-WP.V.x,dz=z+CZ-WP.V.z,c=Math.cos(HG_RY),s=Math.sin(HG_RY),u=dx*c-dz*s,v=-dx*s-dz*c;return (u>14&&u<hgU(110)+14&&v>-15&&v<82)||(u>hgU(112)-14&&u<hgU(220)+14&&v>-24&&v<124)};")
rep("HB.forEach(function(p,i){q[i*2]=V.x+p[0]*Math.cos(HG_RY)-p[1]*Math.sin(HG_RY);q[i*2+1]=V.z-p[0]*Math.sin(HG_RY)-p[1]*Math.cos(HG_RY)});addW(q)}",
    "HB.forEach(function(p,i){const u=hgU(p[0]);q[i*2]=V.x+u*Math.cos(HG_RY)-p[1]*Math.sin(HG_RY);q[i*2+1]=V.z-u*Math.sin(HG_RY)-p[1]*Math.cos(HG_RY)});addW(q)}")
# o bloco de Hougoumont: L e P no eixo esticado; L0 e P0 em metros de verdade (para o que tem comprimento: muros, sebes, fiadas)
rep("const A={x,z,ry:HG_RY},L=(u,v)=>loc(A,u,-v),\n        P=(u,v,rot,fn,ob)=>{const q=L(u,v);if(Math.abs(q[0])>GEN-3||Math.abs(q[1])>GEN-3)return null;put(q[0],q[1],A.ry+rot,fn,Object.assign({naEstrada:1,junto:1},ob||{}));return q},",
    "const A={x,z,ry:HG_RY},L0=(u,v)=>loc(A,u,-v),L=(u,v)=>loc(A,hgU(u),-v),\n        P0=(u,v,rot,fn,ob)=>{const q=L0(u,v);if(Math.abs(q[0])>GEN-3||Math.abs(q[1])>GEN-3)return null;put(q[0],q[1],A.ry+rot,fn,Object.assign({naEstrada:1,junto:1},ob||{}));return q},P=(u,v,rot,fn,ob)=>P0(hgU(u),v,rot,fn,ob),")
rep("M=(u0,v0,u1,v1,o)=>{const len=Math.hypot(u1-u0,v1-v0);if(len<.3)return;","M=(u0,v0,u1,v1,o)=>{u0=hgU(u0);u1=hgU(u1);const len=Math.hypot(u1-u0,v1-v0);if(len<.3)return;")
rep("          P(cu,cv,rot,g=>o&&o.tijolo?muroTijolo(","          P0(cu,cv,rot,g=>o&&o.tijolo?muroTijolo(")
rep("S=(u0,v0,u1,v1,sd)=>{const len=Math.hypot(u1-u0,v1-v0),n=Math.max(1,Math.ceil(len/12)),du=(u1-u0)/n,dv=(v1-v0)/n,rot=Math.atan2(dv,du);for(let k=0;k<n;k++)P(u0+du*(k+.5),",
    "S=(u0,v0,u1,v1,sd)=>{u0=hgU(u0);u1=hgU(u1);const len=Math.hypot(u1-u0,v1-v0),n=Math.max(1,Math.ceil(len/12)),du=(u1-u0)/n,dv=(v1-v0)/n,rot=Math.atan2(dv,du);for(let k=0;k<n;k++)P0(u0+du*(k+.5),")
# os bivaques do jardim: no meio das colunas de canteiros
rep("for(const c of [[58,33.5,51],[90,33.5,52]]){P(c[0],c[1],0,g=>fogueiraCozinha(g,c[2]),{r:.55,nome:'fogueira do bivaque'});for(let k=0;k<5;k++){const a=k*1.2566+.4;P(c[0]+Math.cos(a)*3.4,c[1]+Math.sin(a)*3.4,-a,g=>palhaCama(g,c[2]+k),{})}\n        P(c[0]+5.4,c[1]-1.2,0,g=>ensarilhadas(g,[0,0,0]),{r:.3,nome:'armas ensarilhadas'});P(c[0]+5.4,c[1]+1.4,0,g=>ensarilhadas(g,[0,0,0]),{r:.3,nome:'armas ensarilhadas'});P(c[0]-5.2,c[1]+.4,1.4,g=>mochilas(g,c[2]+9),{})}",
    "for(const c of [[63,33.5,51],[140,33.5,52]]){P0(c[0],c[1],0,g=>fogueiraCozinha(g,c[2]),{r:.55,nome:'fogueira do bivaque'});for(let k=0;k<5;k++){const a=k*1.2566+.4;P0(c[0]+Math.cos(a)*3.4,c[1]+Math.sin(a)*3.4,-a,g=>palhaCama(g,c[2]*3+k),{})}\n        P0(c[0]+5.4,c[1]-1.2,0,g=>ensarilhadas(g,[0,0,0]),{r:.3,nome:'armas ensarilhadas'});P0(c[0]+5.4,c[1]+1.4,0,g=>ensarilhadas(g,[0,0,0]),{r:.3,nome:'armas ensarilhadas'});P0(c[0]-5.2,c[1]+.4,1.4,g=>mochilas(g,c[2]+9),{})}")
# a sebe alta por fora do muro do sul: no comprimento novo
rep("for(let k=0;k<7;k++){const l=81.7/7;P(28.3+l*(k+.5),-3.5,0,g=>g.at(0,0,0,0,()=>sebe(g,l/1.8,150+k),1.8),{hx:l/2+.4,hz:.75,nome:'sebe alta'})}",
    "{const Lh=hgU(110)-28.3,nh=Math.ceil(Lh/11.7),l=Lh/nh;for(let k=0;k<nh;k++)P0(28.3+l*(k+.5),-3.5,0,g=>g.at(0,0,0,0,()=>sebe(g,l/1.8,150+k),1.8),{hx:l/2+.4,hz:.75,nome:'sebe alta'})}")
# os canteiros: quatro colunas de dois, com os caminhos entre elas (um deles sai da brecha da sebe)
rep("for(let k=0;k<4;k++){const c=[[58,17],[90,17],[58,50],[90,50]][k],q=L(c[0],c[1]),f=frame(q[0],q[1],A.ry,13,12);f.tipo='horta';f.ry=A.ry;fields.push(f)}",
    "for(let k=0;k<6;k++){const c=[[63,15],[104,15],[139,13]][k>>1],q=L0(c[0],k%2?50:17),f=frame(q[0],q[1],A.ry,c[1],12);f.tipo='horta';f.ry=A.ry;fields.push(f)}")
rep("const c=L(74,.5),d=L(74,67);paths.push([c[0],c[1],d[0],d[1],2.4])}",
    "for(const um of [hgU(60),122.5]){const c=L0(um,.5),d=L0(um,67);paths.push([c[0],c[1],d[0],d[1],2.4])}}")
rep("for(let k=0;k<8;k++){const u=[46,102][k%2],v=[6,30,40,62][k>>1];P(u,v,k,g=>macieira(g,760+k),{r:.3,nome:'pereira'})}",
    "for(let k=0;k<8;k++){const u=[46.7,hgU(110)-2.6][k%2],v=[6,30,37,62][k>>1];P0(u,v,k,g=>macieira(g,760+k),{r:.3,nome:'pereira'})}")
# árvores de fruta por dentro, ao longo da sebe do norte (menos diante da brecha) e do muro de leste
rep("P0(u,v,k,g=>macieira(g,760+k),{r:.3,nome:'pereira'})}",
    "P0(u,v,k,g=>macieira(g,760+k),{r:.3,nome:'pereira'})}\n      for(let um=50;um<hgU(110)-5;um+=15.2){if(Math.abs(um-hgU(60))<8)continue;P0(um,64.6,um,g=>macieira(g,790+Math.round(um)),{r:.3,nome:'macieira'})}\n      for(let k=0;k<4;k++)P0(hgU(110)-4,12+k*14.5,k*2,g=>macieira(g,800+k),{r:.3,nome:'macieira'});")
# o pomar grande: as fiadas no espaçamento de sempre, no comprimento novo
rep("for(let i=0;i<14;i++)for(let j=0;j<15;j++){const u=118+i*7.6+(j%2)*2,v=-4+j*7.8;P(u,v,hash2(i,j)*6,g=>macieira(g,700+i*15+j),{r:.3,nome:'macieira'})}",
    "for(let i=0;hgU(118)+i*7.6<hgU(220)-3;i++)for(let j=0;j<15;j++){const u=hgU(118)+i*7.6+(j%2)*2,v=-4+j*7.8;P0(u,v,hash2(i,j)*6,g=>macieira(g,700+(i%14)*15+j),{r:.3,nome:'macieira'})}")
# a manta de retalhos não entra no jardim nem no pomar
rep("if(WP.nucAt(wx,wz)>.42||Math.hypot(wx-V.x,wz-V.z)<56||!longeCamp(x,z,46))continue;","if(WP.nucAt(wx,wz)>.42||Math.hypot(wx-V.x,wz-V.z)<56||!longeCamp(x,z,46)||hgJ(x,z))continue;")
# os caminhos do jardim passam por entre os canteiros (não por cima): da porta do jardim à alameda de oeste, e o eixo entre as fiadas
rep("const a=L(41.5,20.1),b=L(109,20.1);paths.push([a[0],a[1],b[0],b[1],2.4]);",
    "const pl=[[40.5,20.1],[44,20.1],[44,33.5],[hgU(110)-1.5,33.5]];for(let k=0;k+1<pl.length;k++){const a=L0(pl[k][0],pl[k][1]),b=L0(pl[k+1][0],pl[k+1][1]);paths.push([a[0],a[1],b[0],b[1],2.2])}{const a=L0(44,3),b=L0(44,65);paths.push([a[0],a[1],b[0],b[1],2.2])}")
import os;sys.path.insert(0,'rel');import p89_cen2;s=p89_cen2.aplica(s).replace('CAPROT',os.environ.get('CAPROT','0'))
open('boneco/cenario.js','w',encoding='utf-8').write(s);print('cenario v89 ok',len(s))
