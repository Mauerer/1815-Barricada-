// v66: ocupar uma casa de dois andares (na página): entram, sobem, atiram pelas janelas; um bando bate na porta
const {chromium}=require('playwright');
(async()=>{const S0=+(process.argv[2]||5600);const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:process.env.LAND?{width:915,height:412}:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))errs.push('CON '+m.text().slice(0,200))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(1500);await ev('kEvs=[];kDlgQ.length=0;kObjQ.length=0;kAvQ.length=0;1');
const run=async(n)=>{await ev('(function(){for(let i=0;i<'+n+';i++)kS.step(.05);return 1})()');await p.waitForTimeout(300)};
// a casa de dois andares mais perto da companhia, sem infectados dentro; a companhia vai para diante da porta
let hi=+(await ev('(function(){const S=kS;let b=-1,bd=1e9;for(let k=0;k<S.H.length;k++){const h=S.H[k],c=kMap.casas[k];if(!h.andar||!h.posts.length)continue;const d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<bd){bd=d;b=k}}return b})()'));
if(hi<0){await b.close();return}
const KEY=await ev('kS.H['+hi+'].key');const H='kS.H[kS.H.findIndex(h=>h.key==="'+KEY+'")]',HI='kS.H.findIndex(h=>h.key==="'+KEY+'")';
console.log('casa',hi,await ev('(function(){const h='+H+';return kMap.casas['+hi+'].nome+" postos "+h.posts.length+" em cima "+h.posts.filter(q=>q.alto).length+" a "+Math.round(Math.hypot(h.x-kS.ax,h.z-kS.az))+" m"})()'));
await ev('(function(){for(let i=0;i<kS.nZ;i++)if(kS.zin[i]==='+HI+'+1){kS.zs[i]=11;kS.zin[i]=0;kS.zfree.push(i)}return 1})()');
await ev('(function(){const h='+H+',d=h.d[0];kS.order(d.x+d.nx*12,d.z+d.nz*12);return 1})()');for(let k=0;k<30;k++){await run(20);const d=+(await ev('(function(){const h='+H+';return Math.hypot(h.x-kS.ax,h.z-kS.az)})()'));if(d<16)break}
// o botão Ocupar e o toque na casa (pelo mesmo caminho do jogo)
await p.screenshot({path:'fig/tgar_botao.png'});
await ev('kArm="ocupar";kUi();1');await p.waitForTimeout(200);await p.screenshot({path:'fig/tgar_armado.png'});
console.log('ocupar:',await ev('(function(){const h='+H+';kArm=null;const n=kS.garrison('+HI+');return n})()'));
const cam=async(h)=>{await ev('(function(){const h='+H+';kTx=h.x;kTz=h.z;kHalfT='+h+'})();1');await p.waitForTimeout(1500)};
for(let k=0;k<6;k++)await run(30);await cam(9);await p.screenshot({path:'fig/tgar_entrando.png'});
for(let k=0;k<20;k++){await run(30);const st=JSON.parse(await ev('(function(){let n=0,c=0,t=0;for(let i=0;i<kS.nS;i++)if(kS.sgar[i]){t++;if(kS.sst[i]===2)n++;if(kS.sup[i]>=1)c++}return JSON.stringify([n,c,t])})()'));if(st[0]===st[2])break}
console.log('postos/cima/total',await ev('(function(){let n=0,c=0,t=0;for(let i=0;i<kS.nS;i++)if(kS.sgar[i]){t++;if(kS.sst[i]===2)n++;if(kS.sup[i]>=1)c++}return n+"/"+c+"/"+t})()'),'| porta',await ev(''+H+'.d.map(d=>d.open?"aberta":"fechada").join(",")'));
await cam(7);await p.screenshot({path:'fig/tgar_janelas.png'});
// a companhia recua 45 m e um bando vem para a casa
await ev('(function(){const h='+H+',dx=kS.ax-h.x,dz=kS.az-h.z,L=Math.hypot(dx,dz);kS.order(h.x+dx/L*62,h.z+dz/L*62);return 1})()');for(let k=0;k<30;k++){await run(30);if(+(await ev('(function(){const h='+H+';return Math.hypot(h.x-kS.ax,h.z-kS.az)})()'))>52)break}
console.log('companhia a',await ev('(function(){const h='+H+';return Math.round(Math.hypot(h.x-kS.ax,h.z-kS.az))})()'),'m da casa');
await ev('(function(){const h='+H+',d=h.d[0];for(let k=0;k<24;k++){const a=Math.atan2(d.nx,d.nz)+(k/24-.5)*1.6,r=7+(k%6);kS.addZombie(h.x+Math.sin(a)*r,h.z+Math.cos(a)*r,k%7,CampSim.ST.Z_CHASE,.4,0)}return 1})()');
await ev('kS.fire=false;1');for(let k=0;k<16;k++){await run(20);const bt=+(await ev('(function(){let n=0;for(let i=0;i<kS.nZ;i++)if(kS.zs[i]===3&&kS.ztg[i]===-1000)n++;return n})()'));if(bt>=4)break}
console.log('batendo na porta:',await ev('(function(){let n=0;for(let i=0;i<kS.nZ;i++)if(kS.zs[i]===3&&kS.ztg[i]===-1000)n++;return n})()'));
await ev('(function(){const h='+H+',d=h.d[0];kTx=d.x+d.nx*2.5;kTz=d.z+d.nz*2.5;kHalfT=8;kAzT=Math.atan2(d.nx,d.nz)+Math.PI})();1');await p.waitForTimeout(1800);await ev('kPause=true;1');await p.waitForTimeout(300);await p.screenshot({path:'fig/tgar_porta.png'});await ev('kPause=false;1');
await ev('kS.fire=true;1');for(let k=0;k<30;k++){await run(30);if(await ev(''+H+'.d.some(d=>d.que)'))break}
console.log('arrombada:',await ev(''+H+'.d.some(d=>d.que)'),'| resistência',await ev(''+H+'.d.map(d=>d.hp).join(",")'),'| abates',await ev('kS.kills'),'| guarnição de pé',await ev('(function(){let n=0;for(let i=0;i<kS.nS;i++)if(kS.sgar[i]&&kS.ss[i]<13)n++;return n})()'));
await cam(9);await p.screenshot({path:'fig/tgar_dentro.png'});
console.log([...new Set(errs)].slice(0,8).join('\n')||'sem erros');await b.close()})();
