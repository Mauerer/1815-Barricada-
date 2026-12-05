// folha de figuras do atlas: node tfig.js saida.png "tipo:anim:k0-k1:lado,lado;..." [px por célula] [js extra antes]
// (fotografa cada quadro do jeito que o jogo fotografa as células: o mesmo boneco, a mesma luz, a mesma câmera)
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:600,height:400},deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.goto('file://'+process.cwd()+'/real.html#modelos');await p.waitForTimeout(2500);
const spec=process.argv[3],cw=+(process.argv[4]||96),pre=process.argv[5]||'';
const code=pre+`;(function(spec,cw){const rows=[];spec.split(';').forEach(s=>{const a=s.split(':'),set=+a[0],T=kTabOf(set),q=T[a[1]];if(!q)throw new Error('sem '+a[1]+' no tipo '+set);const ks=a[2].split('-').map(Number);a[3].split(',').forEach(d=>rows.push({set,fr0:q[0],k0:ks[0],k1:ks[1]===undefined?ks[0]:ks[1],d:+d}))});
 const ncol=Math.max(...rows.map(r=>r.k1-r.k0+1)),W=ncol*cw,H=rows.length*cw,rt=new THREE.WebGLRenderTarget(W,H),oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();renderer.setClearColor(0x56604c,1);renderer.setRenderTarget(rt);renderer.clear();
 rows.forEach((r,iy)=>{for(let k=r.k0;k<=r.k1;k++){const fr=r.fr0+k,set=r.set,T=kTabOf(set);let dead=false;for(const nm in K_DEATH){const a=T[nm];if(a&&fr>=a[0]&&fr<a[0]+a[1])dead=true}
   const U=kUnit(set,dead),u=U.u,F=U.P.fn[fr];if(u._hid){for(const o of u._hid)o.visible=true;u._hid=null}if(u.musket)u.musket.visible=true;F[0](u);if(u.hair)syncHair(u);u.fig.position.set(-u.root.position.x,0,-u.root.position.z);U.piv.rotation.y=r.d*2*Math.PI/K_ND;
   kBCam.left=-K_HALF;kBCam.right=K_HALF;kBCam.top=K_HALF;kBCam.bottom=-K_HALF;kBCam.updateProjectionMatrix();kBCam.position.set(0,K_CY+12*Math.sin(K_EL),12*Math.cos(K_EL));kBCam.lookAt(0,K_CY,0);
   const x=(k-r.k0)*cw,y=H-(iy+1)*cw;rt.viewport.set(x,y,cw,cw);rt.scissor.set(x,y,cw,cw);rt.scissorTest=true;U.piv.visible=true;renderer.setRenderTarget(rt);renderer.render(kBScene,kBCam);U.piv.visible=false}});
 const px=new Uint8Array(W*H*4);renderer.readRenderTargetPixels(rt,0,0,W,H,px);renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);rt.dispose();
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H);for(let y=0;y<H;y++)im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);g.putImageData(im,0,0);
 g.strokeStyle='rgba(0,0,0,.35)';for(let x=0;x<=W;x+=cw){g.beginPath();g.moveTo(x+.5,0);g.lineTo(x+.5,H);g.stroke()}for(let y=0;y<=H;y+=cw){g.beginPath();g.moveTo(0,y+.5);g.lineTo(W,y+.5);g.stroke()}return c.toDataURL()})(${JSON.stringify(spec)},${cw})`;
let url;try{url=await p.evaluate(c=>window.__ev(c),code)}catch(e){console.log('falhou:',e.message.slice(0,500))}
if(url)fs.writeFileSync(process.argv[2],Buffer.from(url.split(',')[1],'base64'));
const pe=await p.evaluate(()=>window.__ev('kPoseErr.slice(0,10).join(" | ")')).catch(()=>'');if(pe)console.log('poses com erro:',pe);
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
