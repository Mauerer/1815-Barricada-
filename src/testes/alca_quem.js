// v72: o que cobre as correias no alto do corpo: para os triângulos de cima da correia (de frente para fora), o raio que sai
// para a câmera da frente (ou de cima, no ombro) e a cor do primeiro pedaço que ele encontra. node rel/alca_quem.js variante
const path=require('path'),LP=require(path.resolve(__dirname,process.argv[3]||'../boneco/lowpoly.js')),V=process.argv[2]||'frances';
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  nrm=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]},add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
function hitT(o,d,a,b,c){const e1=sub(b,a),e2=sub(c,a),p=crs(d,e2),det=dot(e1,p);if(Math.abs(det)<1e-12)return -1;const iv=1/det,s=sub(o,a),u=dot(s,p)*iv;if(u<0||u>1)return -1;const q=crs(s,e1),v=dot(d,q)*iv;if(v<0||u+v>1)return -1;return dot(e2,q)*iv}
const tri=(g)=>{const L=[];for(let f=0;f<g.tris;f++){const P=[0,1,2].map(j=>[g.pos[(3*f+j)*3],g.pos[(3*f+j)*3+1],g.pos[(3*f+j)*3+2]]),C=[g.col[f*9],g.col[f*9+1],g.col[f*9+2]];L.push({a:P[0],b:P[1],c:P[2],col:C})}return L};
const S=tri(LP.build('infectado',{variant:V,only:['correia']})),R=tri(LP.build('infectado',{variant:V,drop:['correia']}));
const hex=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('');
const tally={},samp=[];let tot=0,occ=0;
for(const t of S){const c=mul(add(add(t.a,t.b),t.c),1/3);if(c[1]<1.25||c[2]<-.02)continue;let nv=nrm(crs(sub(t.b,t.a),sub(t.c,t.a)));const rad=nrm([c[0],c[1]>1.42?1:0,c[2]]);
  if(dot(nv,rad)<0)nv=mul(nv,-1);if(dot(nv,rad)<.5)continue;tot++;
  const d=nrm([0,.27,1]);let best=1e9,bc=null;for(const u of R){const h=hitT(add(c,mul(d,.0005)),d,u.a,u.b,u.c);if(h>0&&h<best){best=h;bc=u}}
  if(bc){occ++;const k=hex(bc.col);tally[k]=(tally[k]||0)+1;if(samp.length<6)samp.push(c.map(v=>v.toFixed(3)).join(',')+' coberto por '+k+' a '+best.toFixed(3))}}
console.log(V+': correias de frente acima de 1,25 m: '+tot+' triângulos, '+occ+' cobertos (vistos da câmera da frente). Quem cobre:',JSON.stringify(tally));samp.forEach(x=>console.log('  '+x));
