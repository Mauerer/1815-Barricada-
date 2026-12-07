// v86: a grade não vaza (cercado fechado, em vários ângulos) e a porta estreita (1,2 m) fica aberta
const CampSim=require('../boneco/camp_sim.js');
function cerca(rot,vao,esp,ext){const c=Math.cos(rot),s=Math.sin(rot),P=(u,v)=>[u*c+v*s,-u*s+v*c],O=[],W=(u,v,hx,hz)=>{const q=P(u,v);O.push({x:q[0]+.37,z:q[1]-.21,hx:hx,hz:hz,ry:rot,h:3})},g=vao/2,e=ext;
  W(0,15,15+e,esp);W(-15,0,esp,15+e);W(15,0,esp,15+e);if(vao>0){W(-(15+g)/2-e/2,-15,(15-g)/2+e/2,esp);W((15+g)/2+e/2,-15,(15-g)/2+e/2,esp)}else W(0,-15,15+e,esp);return O}
function alaga(D,x,z){const NN=D.NN,q0=Math.floor((z-D.N0)/D.NC)*NN+Math.floor((x-D.N0)/D.NC),vis=new Uint8Array(NN*NN),Q=[q0];vis[q0]=1;let borda=false;
  while(Q.length){const q=Q.pop(),qx=q%NN,qz=(q/NN)|0;if(qx===0||qz===0||qx===NN-1||qz===NN-1)borda=true;const ok=(x,z)=>x>=0&&z>=0&&x<NN&&z<NN&&D.nav[z*NN+x]!==2&&D.nav[z*NN+x]!==3;
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=qx+dx,z=qz+dz;if(!ok(x,z)||vis[z*NN+x])continue;if(dx&&dz&&(!ok(qx+dx,qz)||!ok(qx,qz+dz)))continue;vis[z*NN+x]=1;Q.push(z*NN+x)}}return borda}
for(const [NE,NT] of [[.25,.9],[.2,.9],[.15,.9],[.2,.8],[.15,.75],[.1,.9]]){let vaza=0,fech=0,n=0;for(const esp of [.12,.3])for(const ext of [0,.3])for(let k=0;k<60;k++){const rot=k*Math.PI/120;n++;
  {const S=CampSim({half:60,seed:1,obst:cerca(rot,0,esp,ext),casas:[],navExt:NE,navT:NT});if(alaga(S.navDump(),.37,-.21))vaza++}
  {const S=CampSim({half:60,seed:1,obst:cerca(rot,1.2,esp,ext),casas:[],navExt:NE,navT:NT});if(!alaga(S.navDump(),.37,-.21))fech++}}
console.log('ext',NE,'esp mín',NT,'| casos:',n,'| cercado fechado que vaza:',vaza,'| porta de 1,2 m que fica fechada:',fech)
}
