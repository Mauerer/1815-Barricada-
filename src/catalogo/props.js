// a tabela das peças de cenário: [função, argumentos, nome, grupo]; '$g' e '$gr' são as malhas (corpo e telhado)
const fs=require('fs'),C=require('./cen_all.js'),SIG=JSON.parse(fs.readFileSync(__dirname+'/sig.json'));
const FORA=new Set('rng hash2 noise fbm Geo box prism blob Mapa terreno calcada sulcos pocas capim folhas galho copa ramo arvoreG parede janela porta telhado empena roda paredeF vao ancora cunhal contraforte telhadoF topoEmpena pisoG folhaPorta casaV casaF casa viga rodaF lonaDobrada toldo timao mosquete centeio campo pintaChao miudezas sombraChao loft cavaloPecas carroPecas mundoPrep mapaCampanha vitrine arvoreLeve'.split(' '));
const PAD={g:'$g',gr:'$gr',seed:7,c:[0,0,0],ry:0,o:{},len:6,w:2.4,h:3,H:3,ang:.5,n:3,quebrada:false,e:.28,s:.5,tipo:0,d:1.1,quebra:0,set:undefined,hh:undefined,cor:undefined,L:6};
const ESP={muro:['$g',8,{}],cancela:['$g',2.4,.5],barril:['$g',[0,0,0],.8],pedra:['$g',[0,0,0],.5,3],tronco:['$g',1.3,3],tapete:['$g',[0,0,0],1.6,1.1],torreHG:['$g',11.5],balaustradaHG:['$g',7.4],balas:['$g',[0,0,0],4],escada:['$g',3],banco:['$g',[0,0,0],0],
  celeiroF:['$g',{L:22,D:11.6,H:3.8,mat:'palha'},'$gr'],muroTijolo:['$g',8,7,1.9,1],janelaTabuas:['$g',[0,1.2,0],0,false,.28,7],moinho:['$g',.6],varal:['$g',4,7],sebe:['$g',8,7],cerca:['$g',6,7,0]};
const L=[];for(const nm in SIG){if(FORA.has(nm))continue;const a=ESP[nm]||SIG[nm].map(p=>p in PAD?PAD[p]:null);L.push([nm,a])}
// as casas da tabela CASAS (uma por tipo), as árvores leves da mata e as vitrines do chão e do centeio
for(const k in C.CASAS)L.push(['casaF',['$g','$CASA:'+k,'$gr'],'casa:'+k]);
if(require.main===module){const out=[];for(const q of L){const g=C.Geo(),gr=C.Geo();try{const A=q[1].map(a=>a==='$g'?g:a==='$gr'?gr:typeof a==='string'&&a.startsWith('$CASA:')?C.CASAS[a.slice(6)]:a);C[q[0]].apply(null,A);const o=g.out(),o2=gr.out();let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const P of [o.P,o2.P])for(let i=0;i<P.length;i+=3)for(let k=0;k<3;k++){if(P[i+k]<mn[k])mn[k]=P[i+k];if(P[i+k]>mx[k])mx[k]=P[i+k]}
    out.push((q[2]||q[0])+': '+((o.P.length+o2.P.length)/9|0)+' tri, '+mx.map((v,k)=>(v-mn[k]).toFixed(1)).join('x')+(o.P.constructor.name==='Array'?' ARRAY':''))}catch(e){out.push((q[2]||q[0])+': ERRO '+e.message.slice(0,60))}}
  console.log(out.length+' peças\n'+out.join(' | '))}
module.exports=L;
