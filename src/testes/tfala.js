// fotografa uma conversa já com o texto inteiro (deixa digitar e só então fotografa): node rel/tfala.js nome
const {chromium}=require('playwright');
(async()=>{const N=process.argv[2]||'fala';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await ev('kStart({s:3350});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(1200);await ev('kIntroDone=true;kDlgQ.length=0;kDlgC=null;kDlgEnd&&kDlgEnd(true);kEvs=[];1');await p.waitForTimeout(600);
const FR=process.env.FR,who=FR?'{n:"Sergent Barbier",s:26}':'{n:"Unteroffizier Braun",s:30}';
if(FR)await ev('kConversa([['+who+',"Sergent Barbier, 45º de Linha. O que sobrou dele."],['+who+',"Temos pólvora e pernas. Levem-nos a Hougoumont."],[null,"Ninguém aqui pergunta de que lado estava ontem. Para a coluna."]],true);1');
else await ev('kConversa([['+who+',"Danke, Engländer. Mais uma hora e entravam pelo telhado."],['+who+',"Somos do batalhão de Lützow. O resto ficou em Ligny, ou no que Ligny virou."],[null,"Entrem na coluna. Atirem quando eu mandar."]],true);1');
for(let k=0;k<3;k++){for(let w=0;w<40;w++){await p.waitForTimeout(250);if(+(await ev('kDlgC&&kDlgN>=kDlgC.t.length?1:0')))break}await p.waitForTimeout(300);await p.screenshot({path:'fig/'+N+'_'+k+'.png'});console.log(k,await ev('kDlgC?kDlgC.t:""'));await ev('kDlgNext(false);1')}
console.log(errs.join('\n')||'sem erros');await b.close()})();
