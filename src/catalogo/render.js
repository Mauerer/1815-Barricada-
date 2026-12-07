// fotografa a biblioteca: cada tipo de figura (frente, lado, costas) e cada peça de cenário (duas vistas), dos modelos do jogo
const {chromium}=require('playwright'),fs=require('fs'),PROPS=require('./props.js');
const SO=process.argv[2]||'tudo';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await p.waitForTimeout(1500);
await p.addScriptTag({path:'cat/cen_all.js'});await ev('(function(){kPause=true;return 1})()');
await ev(`(function(){
  const foto=function(rt,W,H){const buf=new Uint8Array(W*H*4);renderer.readRenderTargetPixels(rt,0,0,W,H,buf);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d'),im=cx.createImageData(W,H);for(let y=0;y<H;y++)im.data.set(buf.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);cx.putImageData(im,0,0);return cv.toDataURL('image/png')};
  window.__sold=function(set,ang,W,H,half,cy){const T=kTabOf(set),U=kUnit(set,false),u=U.u,fr=(T.stand||T.idle)[0],F=U.P.fn[fr];
    if(u._hid){for(const o of u._hid)o.visible=true;u._hid=null}if(u._v0)for(const q of u._v0)q[0].visible=q[1];if(u.musket&&!u.musket.visible&&!u.semArma)u.musket.visible=true;try{F[0](u)}catch(e){return 'ERRO '+e.message}
    if(u.hair)syncHair(u);if(u.hair2)u.hair2.geometry=geoHair('comprido',u.hair.hat);u.fig.position.set(-u.root.position.x,0,-u.root.position.z);if(u.prop&&u.prop.fig.visible)u.prop.fig.position.copy(u.fig.position);U.piv.rotation.y=ang;
    const hk=K_HK1.color.getHex();K_HK1.color.set(0x5a3826);const h2=u.hair2?u.hair2.visible:false;if(u.hair2)u.hair2.visible=false;
    const cam=new THREE.OrthographicCamera(-half*W/H,half*W/H,half,-half,.1,60),el=.17;cam.position.set(0,cy+14*Math.sin(el),14*Math.cos(el));cam.lookAt(0,cy,0);
    const rt=new THREE.WebGLRenderTarget(W,H),oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();renderer.setClearColor(0xd8d1c2,1);
    U.piv.visible=true;renderer.setRenderTarget(rt);renderer.clear();renderer.render(kBScene,cam);U.piv.visible=false;const url=foto(rt,W,H);renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);rt.dispose();K_HK1.color.setHex(hk);if(u.hair2)u.hair2.visible=h2;return url};
  const MAT=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95,metalness:0,side:THREE.DoubleSide}),CHAO=new THREE.ShadowMaterial({opacity:.3});
  window.__prop=function(nm,args,az,W,H){const C=CenAll,g=C.Geo(),gr=C.Geo(),A=args.map(function(a){return a==='$g'?g:a==='$gr'?gr:typeof a==='string'&&a.indexOf('$CASA:')===0?C.CASAS[a.slice(6)]:a===null?undefined:a});
    let L;if(nm==='vitrine'){const r=C.vitrine(A[0]);L=[r.g,r.roof]}else{C[nm].apply(null,A);L=[g.out(),gr.out()]}
    const sc=new THREE.Scene(),mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];let n=0;L.forEach(function(o){if(!o||!o.P||!o.P.length)return;const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(o.P,3));ge.setAttribute('color',new THREE.BufferAttribute(o.C,3));ge.computeVertexNormals();const m=new THREE.Mesh(ge,MAT);m.castShadow=true;m.receiveShadow=true;sc.add(m);
      for(let i=0;i<o.P.length;i+=3)for(let k=0;k<3;k++){const v=o.P[i+k];if(v<mn[k])mn[k]=v;if(v>mx[k])mx[k]=v}n+=o.P.length/9});
    if(!n)return JSON.stringify({erro:'vazia'});const cx=(mn[0]+mx[0])/2,cy=(mn[1]+mx[1])/2,cz=(mn[2]+mx[2])/2,R=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]);
    const s=lights(sc,new THREE.Vector3(cx,0,cz),R*.9+1);if(s&&s.shadow){s.shadow.camera.far=60+R*2;s.shadow.camera.updateProjectionMatrix()}
    const ch=new THREE.Mesh(new THREE.CircleGeometry(R*4+6,40),CHAO);ch.rotation.x=-Math.PI/2;ch.position.set(cx,Math.min(0,mn[1])-.012,cz);ch.receiveShadow=true;sc.add(ch);
    const el=.5,D=40+R*2,cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,D*3);cam.position.set(cx+Math.sin(az)*Math.cos(el)*D,cy+Math.sin(el)*D,cz+Math.cos(az)*Math.cos(el)*D);cam.lookAt(cx,cy,cz);cam.updateMatrixWorld();
    const inv=cam.matrixWorldInverse.copy(cam.matrixWorld).invert(),v=new THREE.Vector3();let hx=0,hy=0;for(let k=0;k<8;k++){v.set(k&1?mx[0]:mn[0],k&2?mx[1]:mn[1],k&4?mx[2]:mn[2]).applyMatrix4(inv);hx=Math.max(hx,Math.abs(v.x));hy=Math.max(hy,Math.abs(v.y))}
    let hh=Math.max(hy,hx*H/W)*1.12+.12;cam.left=-hh*W/H;cam.right=hh*W/H;cam.top=hh;cam.bottom=-hh;cam.updateProjectionMatrix();
    const rt=new THREE.WebGLRenderTarget(W,H),oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();renderer.setClearColor(0xd8d1c2,1);renderer.setRenderTarget(rt);renderer.clear();renderer.render(sc,cam);const url=foto(rt,W,H);renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);rt.dispose();
    sc.traverse(function(o){if(o.geometry)o.geometry.dispose()});return JSON.stringify({url:url,ppm:H/(2*hh),tri:n,dim:[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]].map(function(q){return +q.toFixed(2)})})};return 1})()`);
const grava=(f,url)=>fs.writeFileSync('cat/raw/'+f,Buffer.from(url.split(',')[1],'base64'));const meta={};
if(SO==='tudo'||SO==='sold'){let SETS=[0,1,2,3,4,5,6,14,7,8,9,10,11,12,13];for(let s=17;s<=51;s++)SETS.push(s);if(process.argv[3])SETS=process.argv[3].split(',').map(Number);
  for(const s of SETS){const ban=s===6||s===14,W=ban?900:720,H=ban?1500:1040,half=ban?2.15:1.3,cy=ban?1.95:1.14;for(const [k,a] of [['f',.5],['l',1.5708],['c',Math.PI+.5]]){const r=await p.evaluate(([s,a,W,H,half,cy])=>{try{return __sold(s,a,W,H,half,cy)}catch(e){return 'ERRO '+e.message}},[s,a,W,H,half,cy]);if(r.startsWith('data:'))grava('s'+s+'_'+k+'.png',r);else{console.log('set',s,k,r);break}}}
  console.log('figuras feitas')}
if(SO==='tudo'||SO==='prop'){let L=PROPS.concat([['vitrine',['terreno'],'vit:terreno'],['vitrine',['centeio'],'vit:centeio'],['vitrine',['mata'],'vit:mata']]);
  if(process.argv[3]){const so=process.argv[3].split(',');L=L.filter(q=>so.includes((q[2]||q[0]).replace(':','_')));try{Object.assign(meta,JSON.parse(fs.readFileSync('cat/meta.json')))}catch(e){}}
  for(const q of L){const id=(q[2]||q[0]).replace(':','_');for(const [k,az] of [['a',.65],['b',.65+Math.PI]]){const r=await p.evaluate(([nm,args,az])=>{try{return __prop(nm,args,az,1280,960)}catch(e){return JSON.stringify({erro:e.message})}},[q[0],q[1],az]);const o=JSON.parse(r);if(o.erro){console.log(id,k,'ERRO',o.erro);break}grava('p_'+id+'_'+k+'.png',o.url);meta[id]={ppm:o.ppm,tri:o.tri,dim:o.dim}}}
  fs.writeFileSync('cat/meta.json',JSON.stringify(meta));console.log('peças feitas',Object.keys(meta).length)}
console.log(errs.length?errs.slice(0,5).join('\n'):'sem erros');await b.close()})();
