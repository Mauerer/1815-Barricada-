// v98: o rastro de cada soldado num cenário do taperto98 (para desenhar): grava as posições a cada 0,25 s em JSON
const C=require(process.env.SIM||'../boneco/camp_sim.js');const fs=require('fs');
const src=fs.readFileSync(__dirname+'/taperto98.js','utf8');const CEN=eval('(()=>{const muro=(x0,x1,z,h)=>({x:(x0+x1)/2,z:z,hx:(x1-x0)/2,hz:.25,ry:0,h:h||3});return '+src.match(/const CEN=(\{[\s\S]*?\n\});/)[1]+'})()');
const id=process.argv[2]||'portao',c=CEN[id],S=C({half:80,seed:11,obst:c.obst,casas:[],ammo:900});C.company(S,c.ini[0],c.ini[1],c.ini[2],c.sec);S.setForm(c.form);S.reslot();
if(c.contramao){S.sel=0;S.order(0,15,Math.PI);S.sel=1;S.order(0,-15,0);S.sel=-1;S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}for(let k=0;k<10;k++)S.step(.05);S.sel=0;S.order(0,-17,Math.PI);S.sel=1;S.order(0,17,0);S.sel=-1}
else{for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}for(let k=0;k<10;k++)S.step(.05);S.order(c.ordem[0],c.ordem[1],c.ordem[2])}
const R=[];for(let k=0;k<40/.05;k++){S.step(.05);S.events.length=0;if(k%5===0){const f=[];for(let i=0;i<S.nS;i++)f.push([+S.sx[i].toFixed(2),+S.sz[i].toFixed(2),S.sec[i]]);R.push(f)}}
fs.writeFileSync(process.argv[3]||'rel/rastro98.json',JSON.stringify({obst:c.obst,R:R}));console.log('quadros',R.length);
