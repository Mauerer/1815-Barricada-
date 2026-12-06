// v72: quanto das correias (bandoleiras) aparece na parte de cima do corpo: para cada triângulo de correia acima da cintura,
// um raio sai dele para fora (pela normal) e procura outro pedaço do modelo na frente. node rel/alca_vis.js [lowpoly.js]
const path=require('path'),f=process.argv[2]||'../boneco/lowpoly.js';
const LP=require(path.resolve(__dirname,f));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  nrm=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]},add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
function hitT(o,d,a,b,c){const e1=sub(b,a),e2=sub(c,a),p=crs(d,e2),det=dot(e1,p);if(Math.abs(det)<1e-12)return -1;const iv=1/det,s=sub(o,a),u=dot(s,p)*iv;if(u<0||u>1)return -1;const q=crs(s,e1),v=dot(d,q)*iv;if(v<0||u+v>1)return -1;return dot(e2,q)*iv}
for(const [kind,o] of [['frances',{}],['frances',{vivo:true}],['lutzow',{}],['prussiano',{}]]){
  const tri=(g,tag)=>{const L=[];for(let f=0;f<g.tris;f++){const P=[0,1,2].map(j=>[g.pos[(3*f+j)*3],g.pos[(3*f+j)*3+1],g.pos[(3*f+j)*3+2]]);L.push({a:P[0],b:P[1],c:P[2],g:tag})}return L};
  const T=tri(LP.build('infectado',Object.assign({variant:kind,only:['correia']},o)),'correia').concat(tri(LP.build('infectado',Object.assign({variant:kind,drop:['correia']},o)),'resto'));
  const zonas={ombro:[0,0],peito:[0,0],costas:[0,0]};
  for(const t of T){if(t.g!=='correia')continue;const c=mul(add(add(t.a,t.b),t.c),1/3);if(c[1]<1.2)continue;let nv=nrm(crs(sub(t.b,t.a),sub(t.c,t.a)));
    // a normal para fora do corpo (o eixo do corpo passa por x=0,z=0)
    if(dot(nv,[c[0],0,c[2]])<0&&nv[1]<.5)nv=mul(nv,-1);const area=Math.hypot(...crs(sub(t.b,t.a),sub(t.c,t.a)))/2;if(area<1e-7)continue;
    const z=c[1]>1.43?'ombro':c[2]>0?'peito':'costas';zonas[z][0]+=area;
    const o2=add(c,mul(nv,.0006));let occ=false;for(const u of T){if(u===t||u.g==='correia')continue;const h=hitT(o2,nv,u.a,u.b,u.c);if(h>0&&h<.3){occ=true;break}}if(occ)zonas[z][1]+=area}
  console.log(kind+(o.vivo?' (vivo)':' (infectado)')+':',Object.entries(zonas).map(([k,[a,b]])=>k+' '+(a?Math.round(100*(1-b/a)):'-')+'% à vista').join(' · '))}
