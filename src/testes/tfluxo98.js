// v98 (no Node): a linha do tempo de um cenário do taperto98 (portão, dois portões, aberto): quantos já passaram do muro (z<0), onde
// está a âncora, quantos esperando a vez (SYL) e quantos nas vagas. Uso: node rel/tfluxo98.js [caminho do camp_sim.js] [cenário]
const SIM=process.argv[2]||'../boneco/camp_sim.js',ID=process.argv[3]||'portao';
const C=require(SIM);
const muro=(x0,x1,z,h)=>({x:(x0+x1)/2,z:z,hx:(x1-x0)/2,hz:.25,ry:0,h:h||3});
const CEN={portao:{obst:[muro(-40,-.9,0),muro(.9,40,0)],ini:[0,14,Math.PI],form:'linha',ordem:[0,-18,Math.PI]},
 dois_portoes:{obst:[muro(-40,-6.9,0),muro(-5.1,7.1,0),muro(8.9,40,0)],ini:[1,14,Math.PI],form:'linha',ordem:[1,-18,Math.PI]},
 aberto:{obst:[],ini:[0,14,Math.PI],form:'linha',ordem:[0,-24,Math.PI]}};
const c=CEN[ID];const S=C({half:80,seed:11,obst:c.obst,casas:[],ammo:900});C.company(S,c.ini[0],c.ini[1],c.ini[2],2);S.setForm(c.form);S.reslot();
for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}for(let k=0;k<10;k++)S.step(.05);S.order(c.ordem[0],c.ordem[1],c.ordem[2]);
let t=0,lin=[];for(let k=0;k<50/.05;k++){S.step(.05);t+=.05;S.events.length=0;if(k%20===19){let pas=0,esp=0,ok=0;for(let i=0;i<S.nS;i++){if(S.sz[i]<0)pas++;if(S.syl&&S.syl[i])esp++;if(Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])<1)ok++}
 lin.push(t.toFixed(0)+'s anc '+S.az.toFixed(1)+' pas '+pas+' esp '+esp+' ok '+ok)}}
console.log(lin.join('\n'));
