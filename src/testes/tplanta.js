// v80: a planta de Hougoumont para mostrar: vista de cima, sem as marcas de depuração, com os nomes das partes
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('!!kCap2'),null,{timeout:300000});
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kPause=true;1');
// a câmera do jogo no meio da fazenda, para as árvores do bosque perto aparecerem; depois a foto de cima
await ev('(function(){const V=kCap2.V,q=kHg(V,45,20);kTx=q[0];kTz=q[1];kHalfT=50;kHalf=50;return 1})()');await p.waitForTimeout(5000);
const url=await ev(`(function(){const V=kCap2.V,G=function(u,v){return kHg(V,u,v)},c0=G(52,22),half=88,W=1800,H=1500,hz=half*H/W;
  const rt=new THREE.WebGLRenderTarget(W,H);const cam=new THREE.OrthographicCamera(-half,half,hz,-hz,1,3000);cam.position.set(c0[0],900,c0[1]);
  // a fazenda de pé (o eixo dela na vertical): a câmera gira junto
  const ang=-HG_RY;cam.up.set(Math.sin(ang),0,-Math.cos(ang));cam.lookAt(c0[0],0,c0[1]);cam.updateMatrixWorld();
  const fog=kScene.fog;kScene.fog=null;kLive.m&&(kLive.m.visible=false);renderer.setRenderTarget(rt);renderer.render(kScene,cam);const px=new Uint8Array(W*H*4);renderer.readRenderTargetPixels(rt,0,0,W,H,px);renderer.setRenderTarget(null);kScene.fog=fog;rt.dispose();
  const cn=document.createElement('canvas');cn.width=W;cn.height=H;const x=cn.getContext('2d'),im=x.createImageData(W,H);for(let y=0;y<H;y++)im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);x.putImageData(im,0,0);
  const P=function(u,v){const g=G(u,v),dx=g[0]-c0[0],dz=g[1]-c0[1],c=Math.cos(HG_RY),s=Math.sin(HG_RY);const rx=dx*c-dz*s,ry=dx*s+dz*c;return [W/2+rx/half*W/2,H/2+ry/hz*H/2]};
  const L=[[-10,52,'celeiro grande'],[-11.5,26,'celeiro de oeste'],[4,23,'castelo'],[-4.5,14.5,'torre'],[15,25.5,'capela'],[12,-2.6,'casa do jardineiro'],[4,-6.5,'portão sul'],[12,46,'poço e pombal'],[25.8,37,'estábulos'],[25.5,64,'casa do fazendeiro'],[4.6,73,'portão norte'],
    [33.5,26,'porta do jardim'],[40,30,'terraço (balaustrada)'],[70,-5.5,'muro sul, com as seteiras, e a sebe alta'],[74,40,'jardim (canteiros)'],[107,34,'muro de pedra'],[150,52,'pomar grande'],[100,81,'caminho fundo'],[60,-30,'BOSQUE (o de 1815)'],[-27,34,'vereda'],[-36,6,'hortas'],[-10,-15,'medas'],[5,100,'olmos'],[30,48,'portão'],[14,57,'pátio da quinta'],[8,12,'pátio do castelo']];
  x.font='600 21px sans-serif';x.textAlign='center';x.lineWidth=4;L.forEach(function(l){const q=P(l[0],l[1]);x.strokeStyle='rgba(0,0,0,.85)';x.strokeText(l[2],q[0],q[1]);x.fillStyle='#ffe9a8';x.fillText(l[2],q[0],q[1])});
  x.font='600 26px sans-serif';x.textAlign='left';x.strokeText('Hougoumont, junho de 1815 · norte para cima, girado 28°',24,40);x.fillStyle='#fff';x.fillText('Hougoumont, junho de 1815 · norte para cima, girado 28°',24,40);
  {const a=P(130,-40),b=P(180,-40);x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();x.font='600 20px sans-serif';x.fillStyle='#fff';x.fillText('50 m',a[0],a[1]-10)}
  return cn.toDataURL('image/png')})()`);
fs.writeFileSync('fig/v80_planta_hougoumont.png',Buffer.from(url.split(',')[1],'base64'));console.log(errs.slice(0,3).join('\n')||'sem erros');await b.close()})();
