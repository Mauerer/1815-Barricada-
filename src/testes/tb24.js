// menu, configurações, som, casas (revista, porta, saque) e zoom de perto
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push('CON '+m.text())});
await p.goto('file://'+process.cwd()+'/tb.html');await p.waitForTimeout(800);await p.waitForFunction(()=>document.getElementById('busy').hidden,null,{timeout:120000});
const ev=c=>p.evaluate(x=>__ev(x),c);
console.log('menu:',await ev("tab+' pronto '+mnReady+' visível '+!document.getElementById('menu').hidden+' classe '+document.body.classList.contains('menu')+' tela '+renderer.domElement.width+'x'+renderer.domElement.height"));
await p.mouse.click(200,300);await p.waitForTimeout(1500);console.log('som: ligado',await ev('SND.ready()'),'música',await ev('SND.playing()'),'| rodapé:',await p.evaluate(()=>document.getElementById('mn-foot').textContent));
await p.waitForTimeout(1500);console.log('cena: partículas',await ev('MNP.N'),'nuvens',await ev('mnClouds.length'),'chamas',await ev('mnFlames.length'));
await p.click('#mn-main button[data-a="config"]');for(const [k,v] of [['musica','0'],['musica','1'],['efeitos','0.35'],['res','720'],['figs','64'],['res','360']]){await p.click('#mn-cfg .grp[data-k="'+k+'"] button[data-v="'+v+'"]');await p.waitForTimeout(150)}
console.log('config:',await ev('JSON.stringify(CFG)'),'guardado',await p.evaluate(()=>localStorage.getItem('barricada-cfg2')),'tela',await ev("renderer.domElement.width+'x'+renderer.domElement.height"),'música',await ev('SND.playing()'));
await p.click('#mn-cfg button[data-a="voltar"]');await p.click('#mn-main button[data-a="campanha"]');await p.waitForTimeout(400);await p.click('#mn-dif button[data-d="1"]');   // v70: Campanha abre a escolha da dificuldade
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ'),null,{timeout:300000});await p.waitForTimeout(800);
console.log('campanha:',await ev("tab+' cheia '+document.body.classList.contains('kfull')+' célula '+K_CW+' atlas '+kRT[0].width+' lugares '+kCap+' kRes '+kRes+' música '+SND.playing()+' poses '+kPoseErr.length+' casas '+kS.H.length+' telhados '+kRoofs.length+' portas '+kDoors.length+' cartuchos '+kS.ammo"));
await p.mouse.move(195,250);await p.mouse.wheel(0,-3000);await p.waitForTimeout(600);console.log('zoom mínimo:',await ev('kHalfT'));await p.mouse.wheel(0,900);
// revistar a casa mais perto: põe a companhia ao lado e toca na casa
console.log('revista:',await ev("(function(){const h=kS.H[1];kS.gx=kS.ax=h.x+h.d[0].nx*14;kS.gz=kS.az=h.z+h.d[0].nz*14;kS.reslot();for(let i=0;i<kS.nS;i++){kS.sx[i]=kS.slx[i];kS.sz[i]=kS.slz[i]}kTx=h.x;kTz=h.z;kHalf=kHalfT=14;return 'zumbis dentro '+[...Array(kS.nZ).keys()].filter(i=>kS.zin[i]===2).length})()"));await p.waitForTimeout(400);
const box=await p.locator('#stage').boundingBox();await p.mouse.click(box.x+box.width/2,box.y+box.height/2);await p.waitForTimeout(300);
console.log('toque na casa:',await ev("[...Array(kS.nS).keys()].filter(i=>kS.shs[i]===1).length+' homens | aviso: '+phaseEl.textContent"));
console.log('depois:',await ev("(function(){let ev={};for(let i=0;i<30*60&&!kS.H[1].looted;i++){kS.step(1/30);kS.events.forEach(e=>{ev[e[0]]=(ev[e[0]]||0)+1;if(e[0]===12||e[0]===13)window._e=(window._e||[]).concat([e])});}return 'porta '+kS.H[1].d[0].open+' revistada '+kS.H[1].looted+' cartuchos '+kS.ammo+' rações '+kS.food+' t '+kS.time.toFixed(0)})()"));
await p.waitForTimeout(1200);console.log('telhado visível:',await ev('kRoofs[1].visible'),'porta girada:',await ev("kDoors.filter(q=>q.h===1).map(q=>(q.a-q.a0).toFixed(2)).join(',')"));
await p.click('#k-menu');await p.waitForTimeout(150);await p.click('#ktempo button[data-o="menu"]');await p.waitForTimeout(800);console.log('de volta ao menu:',await ev("tab+' '+document.body.classList.contains('menu')+' kfull '+document.body.classList.contains('kfull')"));
console.log('botão da oficina no menu:',await p.evaluate(()=>!!document.querySelector('#mn-main button[data-a="oficina"]')));await p.evaluate(()=>{location.hash='#modelos'});await p.waitForTimeout(1500);await p.waitForFunction(()=>document.getElementById('busy').hidden,null,{timeout:120000});console.log('oficina:',await ev('tab'),'menu escondido',await p.evaluate(()=>document.getElementById('menu').hidden));
console.log(errs.length?[...new Set(errs)].slice(0,8).join('\n'):'sem erros');await b.close()})();
