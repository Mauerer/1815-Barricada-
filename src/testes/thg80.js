// v80: Hougoumont sozinho (window.FSQ_HG). Começa na vereda ao norte, monta a defesa, e tira fotos de cima (planta) da fazenda,
// com os contornos do OSM (vermelho) por cima, para conferir a reconstrução; depois roda as primeiras ondas e mede o tempo
const {chromium}=require('playwright');const fs=require('fs');
const ARG=process.argv.slice(2),SO_FOTO=ARG.includes('foto'),TAG=(ARG.find(a=>a.startsWith('tag='))||'tag=v80').slice(4);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await p.waitForFunction(()=>__ev('!!kCap2'),null,{timeout:120000}).catch(()=>{});
console.log('início:',await ev('JSON.stringify({cap2:!!kCap2,gancho:kS.cap2Hook,s0:Math.round(kS0),prog:Math.round(kProg),half:kMap.half,HALF:kS.HALF,V:kCap2&&kCap2.V.map(Math.round),evs:kEvs.length,cia:kS.alive,secs:kS.nSec,fra:kS.fraSec,pru:kS.pruSec,rif:kS.rifSec})'));
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kPause=false;window.__dl=[];window.__g45=0;1');
// a planta: render de cima para uma textura, lida de volta; por cima, os contornos de hoje (OSM) e a grade do eixo da fazenda
const topo=async(u0,v0,half,W,file)=>{const url=await ev(`(function(){const V=kCap2.V,C=Math.cos(HG_RY),Sn=Math.sin(HG_RY),G=function(u,v){return [V[0]+u*C-v*Sn,V[1]-u*Sn-v*C]},c0=G(${u0},${v0}),half=${half},W=${W};
  const rt=new THREE.WebGLRenderTarget(W,W);const cam=new THREE.OrthographicCamera(-half,half,half,-half,1,3000);cam.position.set(c0[0],900,c0[1]);cam.up.set(0,0,-1);cam.lookAt(c0[0],0,c0[1]);cam.updateMatrixWorld();
  const fog=kScene.fog;kScene.fog=null;renderer.setRenderTarget(rt);renderer.render(kScene,cam);const px=new Uint8Array(W*W*4);renderer.readRenderTargetPixels(rt,0,0,W,W,px);renderer.setRenderTarget(null);kScene.fog=fog;rt.dispose();
  const cn=document.createElement('canvas');cn.width=W;cn.height=W;const x=cn.getContext('2d'),im=x.createImageData(W,W);for(let y=0;y<W;y++)im.data.set(px.subarray((W-1-y)*W*4,(W-y)*W*4),y*W*4);x.putImageData(im,0,0);
  const P=function(u,v){const g=G(u,v);return [(g[0]-c0[0])/half*W/2+W/2,(g[1]-c0[1])/half*W/2+W/2]};
  x.lineWidth=1.5;x.strokeStyle='rgba(255,40,40,.9)';[[-17,2,36.4,68.6],[11.6,17.6,17.6,25.1],[-16.7,28.3,0,6.3],[7.1,13,-4.9,.2],[24,28.3,.2,16.3],[-18,-5,15.2,37.4]].forEach(function(r){x.beginPath();[[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]].forEach(function(q,k){const s=P(q[0],q[1]);k?x.lineTo(s[0],s[1]):x.moveTo(s[0],s[1])});x.closePath();x.stroke()});
  x.strokeStyle='rgba(255,255,0,.35)';x.lineWidth=1;for(let u=-200;u<=300;u+=50){const a=P(u,-350),b=P(u,250);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}for(let v=-350;v<=250;v+=50){const a=P(-200,v),b=P(300,v);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
  x.fillStyle='#ff0';x.font='bold 13px sans-serif';const o=P(0,0);x.fillRect(o[0]-3,o[1]-3,6,6);x.fillText('V',o[0]+5,o[1]-5);
  const S=kS;x.fillStyle='rgba(0,160,255,.9)';for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_DYING)continue;const s=[(S.sx[i]-c0[0])/half*W/2+W/2,(S.sz[i]-c0[1])/half*W/2+W/2];x.fillRect(s[0]-1.5,s[1]-1.5,3,3)}
  x.fillStyle='rgba(255,30,30,.9)';for(let i=0;i<S.nZ;i++){if(S.zs[i]>=CampSim.ST.Z_DYING)continue;const s=[(S.zx[i]-c0[0])/half*W/2+W/2,(S.zz[i]-c0[1])/half*W/2+W/2];x.fillRect(s[0]-1.5,s[1]-1.5,3,3)}
  x.fillStyle='rgba(255,140,0,.95)';(kWag||[]).forEach(function(w){const s=[(w.x-c0[0])/half*W/2+W/2,(w.z-c0[1])/half*W/2+W/2];x.fillRect(s[0]-3,s[1]-3,6,6)});
  x.fillStyle='rgba(0,255,0,.95)';const gl=[(S.goal[0]-c0[0])/half*W/2+W/2,(S.goal[1]-c0[1])/half*W/2+W/2];x.beginPath();x.arc(gl[0],gl[1],4,0,7);x.fill();
  return cn.toDataURL('image/png')})()`);if(!url.startsWith('data:'))console.log('topo falhou:',url.slice(0,200));else fs.writeFileSync(file,Buffer.from(url.split(',')[1],'base64'))};
await p.waitForTimeout(4000);
await topo(60,-40,190,1400,'fig/'+TAG+'_planta_geral.png');
await topo(6,33,48,1400,'fig/'+TAG+'_planta_casas.png');
await topo(70,30,60,1200,'fig/'+TAG+'_planta_jardim.png');
// a vista do jogo, de cima do pátio
await ev('(function(){const V=kCap2.V;kTx=V[0]-4;kTz=V[1]-26;kHalfT=36;kHalf=36;return 1})()');await p.waitForTimeout(7000);await p.screenshot({path:'fig/'+TAG+'_jogo_geral.png'});
await ev('(function(){const V=kCap2.V,C=Math.cos(HG_RY),Sn=Math.sin(HG_RY);kTx=V[0]+6*C-20*Sn;kTz=V[1]-6*Sn-20*C;kHalfT=16;kHalf=16;return 1})()');await p.waitForTimeout(6000);await p.screenshot({path:'fig/'+TAG+'_jogo_patio.png'});
if(ARG.includes('defesa'))console.log('defesa:',await ev(`(function(){const S=kS,P=function(u,v){return kHg(kCap2.V,u,v)},o=S.sel;
  const ordem=function(k,u,v,f,form,rk){if(k<0)return;S.sel=k;S.man=-1;const q=P(u,v);S.order(q[0],q[1],f);S.setSecForm(k,form);S.setSecRanks(k,rk)};
  ordem(0,50,2.4,HG_SUL,'linha',2);ordem(1,85,2.4,HG_SUL,'linha',2);ordem(S.fraSec,5.1,9,HG_SUL,'linha',2);ordem(S.pruSec,4.6,64,HG_SUL+Math.PI,'linha',2);S.sel=o;if(S.cap>=0){S.man=S.cap;const q=P(8,13);S.order(q[0],q[1],HG_SUL);S.man=-1}return S.nSec})()`));
if(SO_FOTO){console.log(errs.slice(0,8).join('\n')||'sem erros');await b.close();return}
const bloco=T=>ev('(function(){const S=kS,dt=.05,t0=performance.now();let n=0;for(let q=0;q<'+T+'/dt;q++){S.step(dt);n++;kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];if(k===45)window.__g45++});kDlgQ.forEach(function(d){if(window.__dl.length<60)window.__dl.push(d.t.slice(0,70))});S.events.length=0;kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return Math.round((performance.now()-t0)/n*100)/100})()');
let r;for(let k=0;k<80;k++){const ms=await bloco(10);r=JSON.parse(await ev(`JSON.stringify((function(){const S=kS,ST=CampSim.ST,C=kCap2;let perto=0,vivos=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;vivos++;if(Math.hypot(S.zx[i]-C.V[0],S.zz[i]-C.V[1])<150)perto++}
    const nac=[0,0,0,0];for(let i=0;i<S.nS;i++)if(S.ss[i]<ST.S_DYING){const s=S.sec8[i];nac[s===8?1:s===9?2:s===10?3:0]++}return {t:Math.round(S.time),onda:C.onda,zVivos:vivos,perto:perto,nZ:S.nZ,cia:nac.join('/'),canhao:S.guns.map(function(g){return g.tiros+'/'+g.mortos+'('+g.vivos+')'}).join(' '),cart:S.ammo,fim:C.fim,won:S.won,over:S.over}})())`));
  r.msPasso=ms;if(k%2===0||r.over)console.log('  ',JSON.stringify(r));if(r.over)break;
  if(r.onda===3&&!globalThis.__s3){globalThis.__s3=1;await topo(40,-10,130,1200,'fig/'+TAG+'_planta_onda.png');await ev('(function(){const V=kCap2.V;kTx=V[0]+10;kTz=V[1]-10;kHalfT=40;kHalf=40;return 1})()');await p.waitForTimeout(6000);await p.screenshot({path:'fig/'+TAG+'_jogo_onda.png'})}}
console.log('fim:',JSON.stringify(r));console.log('falas:',await ev('JSON.stringify(window.__dl.slice(0,16))'));
console.log(errs.slice(0,8).join('\n')||'sem erros');await b.close()})();
