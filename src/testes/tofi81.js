// v81: o corneteiro (42) e o tenente (43) do 95º como figuras de oficial: todos os quadros da tabela posam sem erro; fotos das
// poses principais (de pé, marcha, golpe de sabre, pistola); e, no jogo, o tenente atira de pistola e os dois lutam de sabre
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('!!kCap2&&kReady&&!kBakeQ'),null,{timeout:300000});
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kPause=false;1');
// (1) todos os quadros das duas tabelas
console.log('quadros:',await ev(`(function(){const R={};for(const set of [42,43]){const U=kUnit(set,false),u=U.u,T=kTabOf(set);let n=0,bad=[];for(const nm in T){const q=T[nm];if(!q||q.length<2)continue;for(let k=0;k<q[1];k++){const F=U.P.fn[q[0]+k];if(!F){if(bad.indexOf(nm+':sem')<0&&['kn','heal','dig1','dig2','build'].indexOf(nm)<0&&(set===43?['drum','drumw'].indexOf(nm)<0:['aim','fire','load'].indexOf(nm)<0))bad.push(nm+':sem');continue}
    if(u._hid){for(const o of u._hid)o.visible=true;u._hid=null}if(u._v0)for(const o of u._v0)o[0].visible=o[1];try{F[0](u);n++}catch(e){bad.push(nm+k+': '+e.message)}}}
  R[set]={tabela:T===K_TE?'figuras':'fuzileiro',posados:n,erros:bad.slice(0,8),oficial:!!u.officer,sabre:!!(u.sabre&&u.sabre.isMesh),pistola:!!(u.pistol&&u.pistol.isMesh),bainha:!!(u.scab&&u.scab.isMesh),len:u.scabLen||0}}return JSON.stringify(R)})()`));
// (2) fotos de poses
const foto=async(set,L,file)=>{const urls=JSON.parse(await ev(`(function(){const R=[],N=380,set=${set},U=kUnit(set,false),u=U.u,T=kTabOf(set);if(!kFaceRT||kFaceRT.width!==N){if(kFaceRT)kFaceRT.dispose();kFaceRT=new THREE.WebGLRenderTarget(N,N,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false})}
  for(const q of ${JSON.stringify(L)}){const t=T[q[0]],F=U.P.fn[t[0]+Math.min(t[1]-1,Math.round(q[1]*(t[1]-1)))];if(u._hid){for(const o of u._hid)o.visible=true;u._hid=null}if(u._v0)for(const o of u._v0)o[0].visible=o[1];try{F[0](u)}catch(e){}if(u.hair)syncHair(u);u.fig.position.set(-u.root.position.x,0,-u.root.position.z);U.piv.rotation.y=q[2];
    const h=1.25,cy=1.0,oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();kBCam.left=-h;kBCam.right=h;kBCam.top=h;kBCam.bottom=-h;kBCam.updateProjectionMatrix();kBCam.position.set(0,cy+12*Math.sin(.12),12*Math.cos(.12));kBCam.lookAt(0,cy,0);renderer.setClearColor(0x3c3a33,1);U.piv.visible=true;renderer.setRenderTarget(kFaceRT);renderer.render(kBScene,kBCam);U.piv.visible=false;
    const px=new Uint8Array(N*N*4);renderer.readRenderTargetPixels(kFaceRT,0,0,N,N,px);renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);const c=document.createElement('canvas');c.width=N;c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N);for(let y=0;y<N;y++)im.data.set(px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4);x.putImageData(im,0,0);
    x.fillStyle='#e9dcb8';x.font='600 15px sans-serif';x.fillText(q[3],8,20);R.push(c.toDataURL())}return JSON.stringify(R)})()`));
  const q=await b.newPage({viewport:{width:380*urls.length,height:380},deviceScaleFactor:1});await q.setContent('<body style="margin:0;background:#3c3a33;display:flex">'+urls.map(u=>'<img src="'+u+'" style="width:380px;height:380px">').join('')+'</body>');await q.screenshot({path:file});await q.close()};
await foto(43,[['stand',0,.5,'tenente: de pé'],['walk',.3,.9,'marcha'],['aim',1,.9,'pistola: aponta'],['fire',.4,.9,'atira'],['load',.5,.6,'recarrega'],['melee',.55,.7,'golpe de sabre'],['guard',0,.6,'guarda']],'fig/v81_tenente_poses.png');
await foto(42,[['stand',0,.5,'corneteiro: de pé'],['walk',.3,.9,'marcha'],['run',.3,.9,'corrida'],['melee',.3,.7,'saca o sabre'],['melee',.55,.7,'golpe'],['guard',0,.6,'guarda'],['g1',.5,.7,'finalização']],'fig/v81_corneteiro_poses.png');
// (3) no jogo: infectados em volta do pátio de cima; o tenente atira e os dois lutam
console.log('antes:',await ev(`(function(){const S=kS;const o={};for(let i=0;i<S.nS;i++){if(S.sset[i]===42)o.corneteiro={i:i,kind:S.kind[i],fc:S.sfc[i]};if(S.sset[i]===43)o.tenente={i:i,kind:S.kind[i],fc:S.sfc[i]}}window.__o=o;return JSON.stringify(o)})()`));
const r=await ev(`(function(){const S=kS,ST=CampSim.ST,o=window.__o,T=o.tenente.i,C=o.corneteiro.i;kCap2.t=9999;const est={},nomes={};let tiros=0;
  for(let k=0;k<10;k++){const a=k/10*6.283;const zi=S.addZombie(S.sx[T]+Math.cos(a)*9,S.sz[T]+Math.sin(a)*9,1,ST.Z_CHASE,.3,0);if(zi>=0){S.ztg[zi]=k%2?T:C;S.zth[zi]=5}}
  const z0=S.kills;for(let q=0;q<1400;q++){S.step(.05);for(const i of [T,C]){const st=S.ss[i];est[i+':'+st]=(est[i+':'+st]||0)+1}S.events.forEach(function(e){if(e[0]===9)tiros++});S.events.length=0;kDlgQ.length=0;if(S.ss[T]>=ST.S_DOWN&&S.ss[C]>=ST.S_DOWN)break}
  const nm=function(i){const K=S.kind[i],st=S.ss[i];return 'estado '+st+' vida '+S.shp[i]+' fin '+S.sfin[i]};
  return JSON.stringify({tirosDePistola:tiros,abates:S.kills-z0,tenente:nm(T),corneteiro:nm(C),estados:est,AIM:ST.S_AIM,FIRE:ST.S_FIRE,LOAD:ST.S_LOAD,MELEE:ST.S_MELEE,GUARD:ST.S_GUARD})})()`);
console.log('luta:',r);
await p.waitForTimeout(3000);console.log('erros de pose:',await ev('JSON.stringify(kPoseErr.slice(0,8))'));
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
