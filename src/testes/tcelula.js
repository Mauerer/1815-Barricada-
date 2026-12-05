// depuração: as células do atlas de um tipo, cruas (com as cores-chave do cabelo)
const {chromium}=require('playwright');
(async()=>{const SET=+(process.argv[2]||0);const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1200);
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const url=await ev(`(function(){const W=K_CW,cv=document.createElement('canvas');cv.width=W*8;cv.height=W;const g=cv.getContext('2d'),im=g.createImageData(W*8,W),buf=new Uint8Array(W*W*4);
  for(let d8=0;d8<8;d8++){const sl=kDef[${SET}*8+d8],x=(sl%kCols)*W,y=Math.floor(sl/kCols)*W;renderer.readRenderTargetPixels(kRT[0],x,y,W,W,buf);
    for(let yy=0;yy<W;yy++)for(let xx=0;xx<W;xx++){const s=((W-1-yy)*W+xx)*4,d=(yy*W*8+d8*W+xx)*4,a=buf[s+3];im.data[d]=a?Math.min(255,buf[s]*255/a):40;im.data[d+1]=a?Math.min(255,buf[s+1]*255/a):40;im.data[d+2]=a?Math.min(255,buf[s+2]*255/a):40;im.data[d+3]=255}}
  g.putImageData(im,0,0);return cv.toDataURL()})()`);
require('fs').writeFileSync('fig/celula_'+SET+'.png',Buffer.from(url.split(',')[1],'base64'));console.log(errs.join('\n')||'sem erros');await b.close()})();
