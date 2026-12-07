// v80: os modelos dos uniformes (franceses, prussianos, 95º Rifles, Royal Regiment of Artillery) em .glb (malha parada, de pé,
// com as cores nos vértices) e as pranchas (frente, lado, costas e três-quartos)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const OUT=process.argv[2]||'modelos';
const G=[['Franceses (45e de Ligne)','franceses',[[22,'fuzileiro_aguia','Fuzileiro (habit-veste, placa da águia)'],[23,'fuzileiro_losango','Fuzileiro (placa em losango)'],[24,'fuzileiro_capote','Fuzileiro de capote'],[25,'cabo_capote','Cabo de capote'],[26,'sargento','Sargento']]],
 ['Prussianos (batalhão de Lützow e linha)','prussianos',[[27,'lutzow_mochila','Lützow, de mochila'],[28,'lutzow_capote','Lützow, capote a tiracolo'],[29,'lutzow_bone','Lützow, de boné'],[30,'lutzow_unteroffizier','Lützow, Unteroffizier'],[31,'linha_casaca_azul','Prussiano de linha, casaca azul']]],
 ['95th Rifles','95th_rifles',[[37,'fuzileiro_calca_verde','Fuzileiro, calça verde'],[38,'fuzileiro_calca_cinza','Fuzileiro, calça cinza'],[39,'cabo','Cabo'],[40,'fuzileiro','Fuzileiro'],[41,'sargento','Sargento'],[42,'corneteiro','Corneteiro (sabre-baioneta)'],[43,'tenente','Tenente (sabre e pistola)']]],
 ['Royal Regiment of Artillery','royal_regiment_of_artillery',[[44,'artilheiro','Artilheiro'],[45,'artilheiro_barretina_coberta','Artilheiro, barretina coberta'],[46,'cabo','Cabo'],[47,'cabo_barretina_coberta','Cabo, barretina coberta'],[48,'sargento_1','Sargento'],[49,'sargento_2','Sargento (segundo)'],[50,'capitao','Capitão']]]];
function glb(name,pos,col){const n=pos.length/3,nor=new Float32Array(n*3);
  for(let t=0;t<n;t+=3){const a=t*3,b=a+3,c=a+6,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;for(let k=0;k<3;k++){nor[a+k*3]=x;nor[a+k*3+1]=y;nor[a+k*3+2]=z}}
  const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let k=0;k<3;k++){const v=pos[i*3+k];if(v<mn[k])mn[k]=v;if(v>mx[k])mx[k]=v}
  const bin=Buffer.concat([Buffer.from(pos.buffer,pos.byteOffset,pos.byteLength),Buffer.from(nor.buffer),Buffer.from(col.buffer,col.byteOffset,col.byteLength)]),L=n*12;
  const J={asset:{version:'2.0',generator:'Form Square! (v80)'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name:name}],meshes:[{name:name,primitives:[{attributes:{POSITION:0,NORMAL:1,COLOR_0:2},material:0,mode:4}]}],
    materials:[{name:'uniforme',pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:.9},doubleSided:true}],
    accessors:[{bufferView:0,componentType:5126,count:n,type:'VEC3',min:mn,max:mx},{bufferView:1,componentType:5126,count:n,type:'VEC3'},{bufferView:2,componentType:5126,count:n,type:'VEC3'}],
    bufferViews:[{buffer:0,byteOffset:0,byteLength:L,target:34962},{buffer:0,byteOffset:L,byteLength:L,target:34962},{buffer:0,byteOffset:2*L,byteLength:L,target:34962}],buffers:[{byteLength:bin.length}]};
  let js=Buffer.from(JSON.stringify(J));const pj=(4-js.length%4)%4;js=Buffer.concat([js,Buffer.alloc(pj,0x20)]);const pb=(4-bin.length%4)%4,bb=Buffer.concat([bin,Buffer.alloc(pb)]);
  const h=Buffer.alloc(12);h.writeUInt32LE(0x46546C67,0);h.writeUInt32LE(2,4);h.writeUInt32LE(12+8+js.length+8+bb.length,8);
  const c0=Buffer.alloc(8);c0.writeUInt32LE(js.length,0);c0.writeUInt32LE(0x4E4F534A,4);const c1=Buffer.alloc(8);c1.writeUInt32LE(bb.length,0);c1.writeUInt32LE(0x004E4942,4);
  return Buffer.concat([h,c0,js,c1,bb])}
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
console.log('saída de cor do renderizador:',await ev('renderer.outputEncoding+" (linear="+THREE.LinearEncoding+", sRGB="+THREE.sRGBEncoding+")"'));
const lin=await ev('renderer.outputEncoding===THREE.sRGBEncoding')===true;
const sheet=[];let tot=0;
for(const [gnome,pasta,L] of G){fs.mkdirSync(path.join(OUT,pasta),{recursive:true});
  for(const [set,arq,rot] of L){
    const r=JSON.parse(await ev(`(function(){const set=${set};kPrep(set);const U=kUnit(set,false),u=U.u,T=kTabOf(set),F=U.P.fn[(T.stand||T.idle)[0]];if(u._hid){for(const o of u._hid)o.visible=true;u._hid=null}if(u._v0)for(const q of u._v0)q[0].visible=q[1];if(u.musket&&!u.musket.visible&&!u.semArma)u.musket.visible=true;
      try{F[0](u)}catch(e){}if(u.hair)syncHair(u);u.fig.position.set(-u.root.position.x,0,-u.root.position.z);U.piv.rotation.y=0;U.piv.position.set(0,0,0);U.piv.visible=true;U.piv.updateMatrixWorld(true);
      const P=[],C=[],v=new THREE.Vector3(),cc=new THREE.Color();let ms=0;
      U.piv.traverse(function(o){if(!o.isMesh)return;let vis=true,q=o;while(q&&q!==U.piv.parent){if(!q.visible){vis=false;break}q=q.parent}if(!vis)return;ms++;const g=o.geometry,pa=g.attributes.position,ca=g.attributes.color,ix=g.index,m=Array.isArray(o.material)?o.material[0]:o.material,mc=m&&m.color?m.color:new THREE.Color(1,1,1),vc=m&&m.vertexColors&&ca;
        if(o.isSkinnedMesh&&o.skeleton)o.skeleton.update();const n=ix?ix.count:pa.count;
        for(let k=0;k<n;k++){const i=ix?ix.getX(k):k;if(o.isSkinnedMesh)o.boneTransform(i,v);else v.fromBufferAttribute(pa,i);v.applyMatrix4(o.matrixWorld);P.push(v.x,v.y,v.z);
          if(vc){cc.setRGB(ca.getX(i),ca.getY(i),ca.getZ(i))}else cc.setRGB(1,1,1);C.push(cc.r*mc.r,cc.g*mc.g,cc.b*mc.b)}});
      U.piv.visible=false;const enc=function(a){const f=new Float32Array(a),u8=new Uint8Array(f.buffer);let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s)};
      return JSON.stringify({ms:ms,n:P.length/3,P:enc(P),C:enc(C)})})()`));
    const pos=new Float32Array(Buffer.from(r.P,'base64').buffer.slice(0)),col=new Float32Array(Buffer.from(r.C,'base64').buffer.slice(0));
    // as cores da página são as de tela (o renderizador sai em linear sem conversão): no glTF a cor do vértice é linear
    if(!lin)for(let i=0;i<col.length;i++){const c=Math.max(0,Math.min(1,col[i]));col[i]=c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}
    // em pé, os pés no chão (y = 0)
    let y0=1e9;for(let i=1;i<pos.length;i+=3)y0=Math.min(y0,pos[i]);for(let i=1;i<pos.length;i+=3)pos[i]-=y0;
    const nome=pasta+'_'+arq;fs.writeFileSync(path.join(OUT,pasta,nome+'.glb'),glb(nome,pos,col));tot++;
    // as pranchas: frente, três-quartos, lado e costas
    const urls=JSON.parse(await ev(`(function(){const R=[];for(const rr of [0,.62,Math.PI/2,Math.PI]){const c=document.createElement("canvas");kFaceTo(${set},c,440,1.2,1.08,rr,.1);R.push(c.toDataURL())}return JSON.stringify(R)})()`));
    sheet.push({set,nome,rot,gnome,u:urls[1]});
    const q=await b.newPage({viewport:{width:1760,height:490},deviceScaleFactor:1});
    await q.setContent('<body style="margin:0;background:#2e2c27;font:600 20px sans-serif;color:#e9dcb8"><div style="display:flex">'+urls.map(u=>'<img src="'+u+'" style="width:440px;height:440px">').join('')+'</div><div style="padding:10px 16px">'+gnome+' · '+rot+'</div></body>');
    await q.screenshot({path:path.join(OUT,pasta,nome+'_pranchas.png')});await q.close();
    console.log(nome,'·',r.ms,'malhas ·',r.n/3,'triângulos')}}
// a folha de todos, de três-quartos
{const q=await b.newPage({viewport:{width:1500,height:1300},deviceScaleFactor:1});
  await q.setContent('<body style="margin:0;background:#2e2c27;font:600 13px sans-serif;color:#e9dcb8;display:flex;flex-wrap:wrap;width:1500px">'+sheet.map(s=>'<div style="width:250px;text-align:center"><img src="'+s.u+'" style="width:250px;height:250px;display:block"><div style="height:30px;padding:0 4px">'+s.rot+'</div></div>').join('')+'</body>');
  const h=await q.evaluate(()=>document.body.scrollHeight);await q.setViewportSize({width:1500,height:h});await q.screenshot({path:path.join(OUT,'todos_os_modelos.png')});await q.close()}
console.log(tot,'modelos ·',errs.slice(0,4).join(' | ')||'sem erros',await ev('JSON.stringify(kPoseErr.slice(0,4))'));await b.close()})();
