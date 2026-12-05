// v66: o resgate dos franceses e os prussianos na casa, só na simulação: quantos aliados sobrevivem até a companhia chegar
const CampSim=require('../boneco/camp_sim.js'),ST=CampSim.ST;const ACT=+(process.argv[2]||52),NB=+(process.argv[3]||12);
let tot=0,vivosT=0,mortosC=0;const R=[];
for(const sd of [1,2,3,4,5,6,7,8,9,10]){const S=CampSim({half:120,seed:sd});CampSim.company(S,0,0,Math.PI,8);S.step(.05);
  const cx=0,cz=-75,P=[];for(let j=0;j<5;j++){const a=j/5*6.283,q=S.addPerson(cx+Math.cos(a)*1.1,cz+Math.sin(a)*1.1,Math.atan2(Math.cos(a),Math.sin(a)),ST.P_ALI,22,{nac:1,rk:j===4?2:0});S.pinfo[q]=1;P.push(q)}
  const Z=[];for(let k=0;k<NB;k++){const a=k/NB*6.283,r=25+((k*7)%6),zi=S.addZombie(cx+Math.cos(a)*r,cz+Math.sin(a)*r,k%7,ST.Z_IDLE,.25,0);S.zit[zi]=99;S.zf[zi]=a+Math.PI;Z.push(zi)}
  let ativo=false,t0=0,fim=-1;const L0=S.alive;
  for(let t=0;t<30*90;t++){if(t%10===0){const dx=cx-S.ax,dz=cz-S.az,L=Math.hypot(dx,dz);if(L>16)S.order(S.ax+dx/L*(L-14),S.az+dz/L*(L-14));
      if(!ativo&&L<ACT){ativo=true;t0=t;P.forEach(p=>S.pinfo[p]=0);Z.forEach((zi,j)=>{if(S.zs[zi]<ST.Z_DYING){S.zs[zi]=ST.Z_CHASE;S.ztg[zi]=-100-P[j%5];S.zth[zi]=2+((j*13)%20)/10;S.zit[zi]=0}})}
      if(ativo){let perto=0;for(let i=0;i<S.nZ;i++)if(S.zs[i]<ST.Z_DYING&&Math.hypot(S.zx[i]-cx,S.zz[i]-cz)<34)perto++;if(!perto&&L<38&&fim<0)fim=(t-t0)/30;if(!P.some(p=>S.pk[p]===ST.P_ALI&&S.ps[p]<ST.P_DYING)&&fim<0)fim=(t-t0)/30}}
    S.step(1/30);S.events.length=0;if(fim>=0)break}
  const v=P.filter(p=>S.pk[p]===ST.P_ALI&&S.ps[p]<ST.P_DYING).length;vivosT+=v;tot+=5;mortosC+=L0-S.alive;R.push(v+'/5 em '+(fim<0?'—':fim.toFixed(0)+'s'))}
console.log('ativa a',ACT,'m, bando',NB,':',R.join(' | '),'→ aliados vivos',vivosT+'/'+tot,'| homens da companhia perdidos',mortosC);
