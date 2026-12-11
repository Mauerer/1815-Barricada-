// v105: OS QUADROS NOVOS DOS INFECTADOS ('climb', 8, e 'pile', 4), com o boneco do jogo (os mesmos quadros que o jogo fotografa
// para os sprites). Uma prancha: cada quadro de lado (de perfil, para ver o corpo subindo) e no ângulo do jogo, com um muro
// desenhado atrás na altura em que o quadro acontece. Uso: node rel/tzclimb105.js [saída.png] [conjunto, 7 a 13]
const {chromium}=require('playwright'),fs=require('fs');
const OUT=process.argv[2]||'exp105/zclimb.png',SET=+(process.argv[3]||7);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message+' '+(e.stack||'').split('\n').slice(0,3).join(' ')}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('!!kCap2&&kReady&&!kBakeQ'),null,{timeout:300000});
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kPause=true;1');
const url=await ev(`(function(){const N=300,set=${SET},U=kUnit(set,false),u=U.u,T=kTabOf(set);if(!T.climb||!T.pile)return 'EXC sem climb/pile: '+JSON.stringify(Object.keys(T).slice(0,30));
  if(!kFaceRT||kFaceRT.width!==N){if(kFaceRT)kFaceRT.dispose();kFaceRT=new THREE.WebGLRenderTarget(N,N,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false})}
  const Q=[];for(let k=0;k<8;k++)Q.push(['climb',k]);for(let k=0;k<4;k++)Q.push(['pile',k]);
  const C=document.createElement('canvas');C.width=N*Q.length/2;C.height=N*4+40;const X=C.getContext('2d');X.fillStyle='#3c3a33';X.fillRect(0,0,C.width,C.height);
  const nomes={climb:['estica','agarra','puxa','joelho em cima','tomba','cai','aterrissa','levanta'],pile:['monte: arranha A','monte: arranha B','monte: degrau A','monte: degrau B']};
  Q.forEach(function(q,qi){const F=U.P.fn[T[q[0]][0]+q[1]];
    for(const vista of [0,1]){if(u._hid){for(const o of u._hid)o.visible=true;u._hid=null}try{F[0](u)}catch(e){return}u.fig.position.set(-u.root.position.x,0,-u.root.position.z);U.piv.rotation.y=vista?.6:Math.PI/2;
      const h=1.25,cy=.95,el=vista?.7:.05,oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();kBCam.left=-h;kBCam.right=h;kBCam.top=h;kBCam.bottom=-h;kBCam.updateProjectionMatrix();kBCam.position.set(0,cy+12*Math.sin(el),12*Math.cos(el));kBCam.lookAt(0,cy,0);renderer.setClearColor(0x3c3a33,1);U.piv.visible=true;renderer.setRenderTarget(kFaceRT);renderer.render(kBScene,kBCam);U.piv.visible=false;
      const px=new Uint8Array(N*N*4);renderer.readRenderTargetPixels(kFaceRT,0,0,N,N,px);renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);const c=document.createElement('canvas');c.width=N;c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N);for(let y=0;y<N;y++)im.data.set(px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4);x.putImageData(im,0,0);
      const col=qi%(Q.length/2),row=(qi>=Q.length/2?2:0)+vista;X.drawImage(c,col*N,row*N+20);X.fillStyle='#e9dcb8';X.font='600 15px sans-serif';X.fillText(q[0]+' '+q[1]+': '+nomes[q[0]][q[1]]+(vista?' (jogo)':' (perfil)'),col*N+8,row*N+38)}});
  return C.toDataURL('image/png')})()`);
if(url.startsWith('EXC')){console.log(url)}else{fs.mkdirSync(require('path').dirname(OUT),{recursive:true});fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));console.log('ok',OUT)}
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
