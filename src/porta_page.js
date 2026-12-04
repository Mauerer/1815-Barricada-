// ---------- bandeira na página: texturas pintadas (anverso e verso) e a malha do pano, presa no grupo do mundo
const FLAG_TEX={};
function flagTex(kind,rev){const k=kind+(rev?'_v':'');if(!FLAG_TEX[k]){const a=document.createElement('canvas');a.width=1024;a.height=Math.round(1024*FLC.hoist/FLC.fly);paintColour(a,kind,rev);
    const b=document.createElement('canvas');b.width=b.height=1024;b.getContext('2d').drawImage(a,0,0,1024,1024);   // quadrada (potência de 2) para ter mipmaps
    const t=new THREE.CanvasTexture(b);t.anisotropy=4;FLAG_TEX[k]=t}return FLAG_TEX[k]}
const FLAG_MAT={};
function flagMat(kind,rev){const k=kind+(rev?'_v':'');if(!FLAG_MAT[k])FLAG_MAT[k]=new THREE.MeshStandardMaterial({map:flagTex(kind,rev),roughness:.9,metalness:0,flatShading:true,side:rev?THREE.BackSide:THREE.FrontSide});return FLAG_MAT[k]}
function flagMeshes(u,parent,kind){const F=flagNew(kind);F.space=parent;const n=FL_NC*FL_NR,idx=[],uv=new Float32Array(n*2),uv2=new Float32Array(n*2),nr=new Float32Array(n*3);
  for(let r=0;r<FL_NR;r++)for(let c=0;c<FL_NC;c++){const i=r*FL_NC+c,s=c/(FL_NC-1),t=1-r/(FL_NR-1);uv[i*2]=s;uv[i*2+1]=t;uv2[i*2]=1-s;uv2[i*2+1]=t;nr[i*3+1]=1;
    if(r<FL_NR-1&&c<FL_NC-1){const a=i,b=i+FL_NC,d=i+1,e=b+1;idx.push(a,b,d,d,b,e)}}
  const pos=new THREE.BufferAttribute(F.P,3),ix=new THREE.Uint16BufferAttribute(idx,1),nrm=new THREE.BufferAttribute(nr,3);
  const g1=new THREE.BufferGeometry();g1.setAttribute('position',pos);g1.setAttribute('normal',nrm);g1.setAttribute('uv',new THREE.BufferAttribute(uv,2));g1.setIndex(ix);
  const g2=new THREE.BufferGeometry();g2.setAttribute('position',pos);g2.setAttribute('normal',nrm);g2.setAttribute('uv',new THREE.BufferAttribute(uv2,2));g2.setIndex(ix);
  const m1=new THREE.Mesh(g1,flagMat(F.kind,false)),m2=new THREE.Mesh(g2,flagMat(F.kind,true));
  [m1,m2].forEach(function(m){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;parent.add(m)});
  F.mesh={pos:pos,front:m1,back:m2};u.flag=F;u.extra=(u.extra||[]).concat([m1,m2]);return F}
function flagMeshSync(F){F.mesh.pos.needsUpdate=true}
function setFlagKind(u,kind){if(!u.flag)return;u.flag.kind=kind;if(u.flag.mesh){u.flag.mesh.front.material=flagMat(kind,false);u.flag.mesh.back.material=flagMat(kind,true)}}
function dropUnit(u,parent){parent.remove(u.fig);(u.extra||[]).forEach(function(m){parent.remove(m)})}
