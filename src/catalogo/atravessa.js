// mede, em cada figura parada, quanto do mosquete fica tapado pelo corpo e pela roupa visto do lado dele e de três quartos:
// o mosquete é fotografado sozinho e depois com a figura inteira (pintado de uma cor só); a diferença é o que a roupa atravessa
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},deviceScaleFactor:1});const p=await ctx.newPage();await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await ev('(function(){kPause=true;return 1})()');
await ev(`(function(){const W=300,H=440,NEAR=10,FAR=18,DS=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,skinning:true}),DM=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),HID=new THREE.MeshBasicMaterial({visible:false});
  window.__atr=function(set){const T=kTabOf(set),U=kUnit(set,false),u=U.u,F=U.P.fn[(T.stand||T.idle)[0]];if(!u.musket||u.semArma)return null;
    if(u._hid){for(const o of u._hid)o.visible=true;u._hid=null}if(u._v0)for(const q of u._v0)q[0].visible=q[1];u.musket.visible=true;try{F[0](u)}catch(e){return 'ERRO '+e.message}
    if(u.hair)syncHair(u);u.fig.position.set(-u.root.position.x,0,-u.root.position.z);
    const cam=new THREE.OrthographicCamera(-1.3*W/H,1.3*W/H,1.3,-1.3,NEAR,FAR);cam.position.set(0,1.14,14);cam.lookAt(0,1.14,0);
    const rt=new THREE.WebGLRenderTarget(W,H),oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha(),M=[],O=[];u.fig.traverse(function(o){if(!o.isMesh)return;let m=false;for(let q=o;q;q=q.parent)if(q===u.musket)m=true;(m?M:O).push(o)});
    const prof=function(L,mat){const V=[];u.fig.traverse(function(o){if(o.isMesh){V.push([o,o.visible,o.material]);o.material=L.indexOf(o)<0?HID:o.isSkinnedMesh?DS:mat}});renderer.setRenderTarget(rt);renderer.setClearColor(0xffffff,1);renderer.clear();renderer.render(kBScene,cam);const buf=new Uint8Array(W*H*4);renderer.readRenderTargetPixels(rt,0,0,W,H,buf);V.forEach(function(q){q[0].visible=q[1];q[0].material=q[2]});
      const D=new Float32Array(W*H);for(let i=0;i<W*H;i++){const d=(buf[i*4+3]+buf[i*4+2]/256+buf[i*4+1]/65536)/256;D[i]=d>.995?-1:NEAR+d*(FAR-NEAR)}return D};
    let best=null;U.piv.visible=true;for(const a of [-1.5708,1.5708]){U.piv.rotation.y=a;const dm=prof(M,DM),db=prof(O,DM);let n=0,x=0,sm=0;const rows={};for(let i=0;i<W*H;i++){if(dm[i]<0)continue;n++;sm+=dm[i];if(db[i]>0&&db[i]-dm[i]<.03){x++;rows[(i/W)|0]=1}}
      if(n&&(!best||sm/n<best.m))best={m:sm/n,f:x/n,r:Object.keys(rows).length*2.6/H}}
    U.piv.visible=false;renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);rt.dispose();return best?[+best.f.toFixed(2),+best.r.toFixed(2)]:null};return 1})()`);
const out=[];for(const s of [0,51,2,3,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,37,38,39,40,41]){const r=await p.evaluate(s=>{try{return __atr(s)}catch(e){return 'ERRO '+e.message}},s);out.push(s+': '+(Array.isArray(r)?Math.round(r[0]*100)+'% ('+r[1]+' m)':JSON.stringify(r)))}
console.log(out.join(' | '));await b.close()})();
