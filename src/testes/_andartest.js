// v66: as casas de dois andares do mundo real: quantas há, as janelas (de baixo e de cima), a escada e o soalho de cima
const C=require('./cenario.js'),fs=require('fs');const W=JSON.parse(fs.readFileSync(__dirname+'/../mapa/mundo.json','utf8')),WP=C.mundoPrep(W),snap=v=>Math.round(v/50)*50;
let ok=true;const ver=(c,m)=>{console.log((c?'ok   ':'FALHA ')+m);if(!c)ok=false};
for(const s of [3100,5700,7400,9700]){const q=WP.rotaEm(s),M=C.mapaCampanha({real:{wp:WP,cx:snap(q[0]),cz:snap(q[1])},half:100});const T={};let jan=0,alto=0,esc=0,piso=0,and=0;
  M.casas.forEach(c=>{T[c.nome]=(T[c.nome]||0)+1;jan+=(c.janelas||[]).length;alto+=(c.janelas||[]).filter(j=>j.alto).length;if(c.andar){and++;if(c.esc)esc++;if(c.piso)piso++}});
  console.log('s',s,'casas',M.casas.length,JSON.stringify(T),'| janelas',jan,'(em cima',alto+') | dois andares',and,'escada',esc,'soalho',piso,'| erros',M.erros.length);
  ver(and===esc&&and===piso,'s '+s+': toda casa de dois andares tem escada e soalho');
  // a escada fica dentro da casa e as janelas nas paredes (a meia espessura), com a normal para fora
  M.casas.forEach(c=>{const cs=Math.cos(c.ry),sn=Math.sin(c.ry),L=(x,z)=>[(x-c.x)*cs-(z-c.z)*sn,(x-c.x)*sn+(z-c.z)*cs];
    (c.janelas||[]).forEach(j=>{const a=L(j.x,j.z),b=L(j.x+j.nx,j.z+j.nz),na=[b[0]-a[0],b[1]-a[1]];const nax=Math.abs(a[0])/(c.L/2),naz=Math.abs(a[1])/(c.D/2);if(!(Math.max(nax,naz)>.9&&a[0]*na[0]+a[1]*na[1]>0)){ok=false;console.log('janela estranha',c.nome,a,na)}});
    if(c.esc){for(const k of [0,2]){const a=L(c.esc[k],c.esc[k+1]);if(Math.abs(a[0])>c.L/2-.2||Math.abs(a[1])>c.D/2-.2){ok=false;console.log('escada fora',c.nome,a)}}}})}
console.log(ok?'tudo certo':'HÁ FALHAS');
