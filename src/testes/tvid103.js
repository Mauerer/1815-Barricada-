// v103: a recarga de joelho, quadro a quadro, com o boneco do jogo (os quadros 'kload' e 'load' da tabela do fuzileiro, os mesmos
// que o jogo fotografa para os sprites). Quatro vistas por quadro (de pé e de joelho; de perto, na altura dos olhos, e de cima, no
// ângulo do jogo) num quadro de 960x960, para o vídeo. Uso: node rel/tvid103.js [pasta] [conjunto]
const {chromium}=require('playwright'),fs=require('fs');
const OUT=process.argv[2]||'exp103/vid',SET=+(process.argv[3]||0);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message+' '+(e.stack||'').split('\n').slice(0,3).join(' ')}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('!!kCap2&&kReady&&!kBakeQ'),null,{timeout:300000});
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kPause=true;1');
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
const info=await ev(`(function(){const T=kTabOf(${SET});return JSON.stringify({load:T.load,kload:T.kload})})()`);console.log('tabela:',info);
for(let k=0;k<64;k++){const url=await ev(`(function(){const N=480,set=${SET},U=kUnit(set,false),u=U.u,T=kTabOf(set);if(!kFaceRT||kFaceRT.width!==N){if(kFaceRT)kFaceRT.dispose();kFaceRT=new THREE.WebGLRenderTarget(N,N,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false})}
  const C=document.createElement('canvas');C.width=960;C.height=960;const X=C.getContext('2d');X.fillStyle='#3c3a33';X.fillRect(0,0,960,960);
  const V=[['load',.75,.14,1.15,.92,0,0,'de pé (fogo à vontade)'],['kload',.75,.14,1.15,.92,480,0,'de joelho (fogo por fileiras)'],['load',.45,.7,1.3,.8,0,480,'de pé, no ângulo do jogo'],['kload',.45,.7,1.3,.8,480,480,'de joelho, no ângulo do jogo']];
  for(const v of V){const q=T[v[0]],F=U.P.fn[q[0]+${k}];if(u._hid){for(const o of u._hid)o.visible=true;u._hid=null}if(u._v0)for(const o of u._v0)o[0].visible=o[1];if(u.musket&&!u.musket.visible&&!u.semArma)u.musket.visible=true;try{F[0](u)}catch(e){return 'EXC '+e.message}
    if(u.hair)syncHair(u);u.fig.position.set(-u.root.position.x,0,-u.root.position.z);U.piv.rotation.y=v[1];
    const h=v[3],cy=v[4],el=v[2],oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();kBCam.left=-h;kBCam.right=h;kBCam.top=h;kBCam.bottom=-h;kBCam.updateProjectionMatrix();kBCam.position.set(0,cy+12*Math.sin(el),12*Math.cos(el));kBCam.lookAt(0,cy,0);renderer.setClearColor(0x3c3a33,1);U.piv.visible=true;renderer.setRenderTarget(kFaceRT);renderer.render(kBScene,kBCam);U.piv.visible=false;
    const px=new Uint8Array(N*N*4);renderer.readRenderTargetPixels(kFaceRT,0,0,N,N,px);renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);const c=document.createElement('canvas');c.width=N;c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N);for(let y=0;y<N;y++)im.data.set(px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4);{const D=im.data;for(let j=0;j<D.length;j+=4){const r=D[j],g=D[j+1],bb=D[j+2];if(r<60&&(g>1.6*Math.max(r,bb,24)||bb>1.6*Math.max(r,g,24))){const k=.55+.45*Math.max(g,bb)/255;D[j]=74*k;D[j+1]=46*k;D[j+2]=30*k}}}x.putImageData(im,0,0);
    X.drawImage(c,v[5],v[6]);X.fillStyle='#e9dcb8';X.font='600 19px sans-serif';X.fillText(v[7],v[5]+14,v[6]+28)}
  X.strokeStyle='#22211c';X.lineWidth=3;X.beginPath();X.moveTo(480,0);X.lineTo(480,960);X.moveTo(0,480);X.lineTo(960,480);X.stroke();
  X.fillStyle='rgba(233,220,184,.85)';X.font='500 16px sans-serif';X.fillText('recarga: '+(${k}/64*8).toFixed(1)+' s de 8 s',14,950);return C.toDataURL('image/jpeg',.92)})()`);
  if(url.startsWith('EXC')){console.log(url);break}fs.writeFileSync(OUT+'/q'+String(k).padStart(3,'0')+'.jpg',Buffer.from(url.split(',')[1],'base64'))}
console.log('erros de pose:',await ev('JSON.stringify(kPoseErr.slice(0,5))'));console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
