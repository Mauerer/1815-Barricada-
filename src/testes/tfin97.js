// v97: a tabela das finalizações (CampSim.FIN) e os eventos de cada cena (sangue 'sg', pó 'po')
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>typeof __ev==='function'&&__ev('typeof kFinTable')==='function',null,{timeout:300000});
const r=await p.evaluate(()=>__ev(`(function(){const T=kFinTable(),out=[];for(const K in T){const set=+K,u=kUnit(set,false).u,W=cqWeapon(u);T[K].forEach(function(F){const SC=kFinScene(u,F[0]);out.push(['K'+K,W.wk||W.cls,'n'+F[0],SC.nome,'TE '+F[1].toFixed(2),'HT '+F[2].toFixed(2),'dk '+F[3]+' '+(ZDEATH[F[3]].nome||''),'cut '+JSON.stringify(ZDEATH[F[3]].cut||null),'fim '+ZDEATH[F[3]].fim,'D '+F[4].toFixed(2),'X '+F[5].toFixed(2),'ev '+JSON.stringify(SC.ev)].join(' | '))})}return out.join('\\n')})()`));
console.log(r);await b.close()})();
