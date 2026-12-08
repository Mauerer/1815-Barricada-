// v91 (no Node): de onde vem o "andar de lado" na troca de quadrado para coluna (e de linha para quadrado)
const C=require('../boneco/camp_sim.js'),ST=C.ST;
function cia(){const S=C({half:120,seed:7,obst:[],casas:[],ammo:900});C.company(S,0,20,Math.PI,2);S.setForm('coluna');S.reslot();for(let i=0;i<S.nS;i++){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}return S}
function mede(S,T){const M={andando:0,deLado:0,longe:0,perto:0,emp:0,virando:0};const dt=.05;
  for(let k=0;k<T*20;k++){const X=Float32Array.from(S.sx),Z=Float32Array.from(S.sz),D=new Float32Array(S.nS),F0=Float32Array.from(S.sf);for(let i=0;i<S.nS;i++)D[i]=Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i]);
    S.step(dt);
    for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_PIN)continue;const vx=(S.sx[i]-X[i])/dt,vz=(S.sz[i]-Z[i])/dt,v=Math.hypot(vx,vz);if(v<.35)continue;M.andando+=dt;
      const a=Math.abs(((Math.atan2(vx,vz)-S.sf[i])%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);if(a<=.785)continue;M.deLado+=dt;
      if(D[i]>=.5)M.longe+=dt;else M.perto+=dt;if(!S.smv[i])M.emp+=dt;if(Math.abs(((S.sf[i]-F0[i])%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI)>.02)M.virando+=dt}}
  for(const k in M)M[k]=+M[k].toFixed(1);return M}
{const S=cia();S.setForm('linha');mede(S,20);S.setForm('quadrado');console.log('linha -> quadrado',JSON.stringify(mede(S,20)));S.setForm('coluna');console.log('quadrado -> coluna',JSON.stringify(mede(S,25)))}
