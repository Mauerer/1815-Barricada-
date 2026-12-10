// v103.1 (navegador): CONFERE A RECARGA DE JOELHO QUADRO A QUADRO: o alcance das mãos (o braço tem 0,62 m) e o mosquete atravessando o corpo
// (distância mínima do cano a cada parte do corpo), fase por fase. Uso: node rel/tjoelho103.js (STAND=1 confere a recarga de pé, para comparar)
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const P=process.argv[2]||'{}';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('!!kCap2&&kReady&&!kBakeQ'),null,{timeout:300000});
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kPause=true;1');
const r=await ev(`(function(){const U=kUnit(0,false),u=U.u,L=${process.env.STAND?'TL':'K_TLK'},V=THREE.Vector3,w=function(o,x,y,z){return o.localToWorld(new V(x,y,z))};
  function segd(p1,q1,p2,q2){const d1=q1.clone().sub(p1),d2=q2.clone().sub(p2),r=p1.clone().sub(p2),a=d1.dot(d1),e=d2.dot(d2),f=d2.dot(r);let s,t;if(a<1e-9&&e<1e-9)return p1.distanceTo(p2);
    if(a<1e-9){s=0;t=Math.min(1,Math.max(0,f/e))}else{const c=d1.dot(r);if(e<1e-9){t=0;s=Math.min(1,Math.max(0,-c/a))}else{const bb=d1.dot(d2),dn=a*e-bb*bb;s=dn?Math.min(1,Math.max(0,(bb*f-c*e)/dn)):0;t=(bb*s+f)/e;if(t<0){t=0;s=Math.min(1,Math.max(0,-c/a))}else if(t>1){t=1;s=Math.min(1,Math.max(0,(bb-c)/a))}}}
    return p1.clone().addScaledVector(d1,s).distanceTo(p2.clone().addScaledVector(d2,t))}
  const R=[];for(let t=.05;t<RT;t+=.05){runTL(u,L,t,t,undefined);u.fig.updateMatrixWorld(true);
    const sh=w(u.RA.sh,0,0,0),el=w(u.RA.el,0,0,0),ha=w(u.RA.el,0,-.32,0),sl=w(u.LA.sh,0,0,0),ell=w(u.LA.el,0,0,0),hl=w(u.LA.el,0,-.32,0);
    const bu=w(u.musket,0,0,0),mz=w(u.musket,0,1.53,0),hd=w(u.head,0,.1,.02),hip=w(u.torso,0,0,0),nk=w(u.torso,0,.5,0);
    const lh=w(u.LL.hip,0,0,0),lk=w(u.LL.knee,0,0,0),lf=w(u.LL.knee,0,-.45,0),rhp=w(u.RL.hip,0,0,0),rk=w(u.RL.knee,0,0,0),rf=w(u.RL.knee,0,-.45,0);
    const tgtR=FC&&H1?H1.clone():null;
    // alcance: distância do ombro ao alvo da mão (no espaço do tronco) contra 0,62
    const shT=u.RA.sh.position,dR=H1.distanceTo(shT),dL=H2.distanceTo(u.LA.sh.position);
    // o cano até a boca, sem os 12 cm junto de cada mão (a mão segura a arma)
    const arm=function(a,bq){return segd(bu,mz,a,bq)};
    R.push([+t.toFixed(2),+dR.toFixed(3),+dL.toFixed(3),+arm(sh,el).toFixed(3),+arm(el,el.clone().lerp(ha,.6)).toFixed(3),+arm(sl,ell).toFixed(3),+segd(bu,mz,hip,nk).toFixed(3),+Math.max(0,segd(bu,mz,hd,hd)).toFixed(3),+arm(lh,lk).toFixed(3),+arm(lk,lf).toFixed(3),+arm(rhp,rk).toFixed(3),+(mz.y).toFixed(2),+(sh.y).toFixed(2)])}
  return JSON.stringify(R)})()`);
const R=JSON.parse(r);const nm=['t','alcD','alcE','canoBraçoD','canoAntebD','canoBraçoE','canoTronco','canoCabeça','canoCoxaE','canoCanelaE','canoCoxaD','bocaY','ombroY'];
// limites: alcance > 0,62 (o braço não chega); cano a menos de: braço 6 cm, tronco 15 cm, cabeça 15 cm, coxa/canela 9 cm
const lim=[0,.62,.62,-.06,-.05,-.06,-.15,-.16,-.09,-.08,-.09];
const fases=[[0,1.3,'desce'],[1.3,3.6,'escorva'],[3.6,4.35,'vira'],[4.35,5.3,'carrega'],[5.3,7.1,'saca vareta'],[7.1,8.0,'soca'],[8.0,10.0,'guarda'],[10.0,11.65,'levanta']];
for(const f of fases){const q=R.filter(x=>x[0]>=f[0]&&x[0]<f[1]);const piores=[];for(let j=1;j<=10;j++){const v=lim[j]>0?Math.max(...q.map(x=>x[j])):Math.min(...q.map(x=>x[j]));const ruim=lim[j]>0?v>lim[j]:v<-lim[j];if(ruim)piores.push(nm[j]+'='+v.toFixed(2))}
  console.log(f[2].padEnd(12),piores.join('  ')||'ok','| boca do cano',Math.min(...q.map(x=>x[11])).toFixed(2)+'-'+Math.max(...q.map(x=>x[11])).toFixed(2),'ombro',Math.max(...q.map(x=>x[12])).toFixed(2))}
await b.close()})();
