// ---------- v93: AS MECÂNICAS NOVAS NA PÁGINA (o simulador está em rel/p93_sim.py). A mordida que vira febre (avisos, o anel
// esverdeado debaixo do mordido, a ficha com Cirurgião e Dar fim), a bandeira no chão (o pano caído no mapa, avisos, tocar nela
// manda alguém buscá-la), os veteranos com apelido (contados aqui: abates de tiro e de golpe, lutas, escapadas), o berrador
// (pálido; o grito e a onda), o Livro da Companhia (os caídos e as bandeiras perdidas), os conhecidos do 2º batalhão (um escocês
// reconhece um infectado de casaca vermelha) e os cartuchos dos caídos (sozinhos com a companhia calma; por ordem, tocando no corpo)
const K_MUS=(function(){const M=new Uint8Array(64);[0,51,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,37,38,39,40,41].forEach(function(s){M[s]=1});return M})();
let kLivro=[],kNick=new Int16Array(CampSim.MAXS).fill(-1),kVetS=new Uint16Array(CampSim.MAXS),kVetM=new Uint16Array(CampSim.MAXS),kVetL=new Uint16Array(CampSim.MAXS),kVetE=new Uint16Array(CampSim.MAXS),
  kBandCai=new Int8Array(CampSim.MAXS),kMordR=null,kBerroO=[],kBandM=new Map(),kConZ=new Map(),kSaqAc=0,kSaqT=0,kDicas93={},kDfimT=0,kAutoSaqT=0,kV93T=0,kV93C=0;
function kV93Reset(){kLivro=[];kNick.fill(-1);kVetS.fill(0);kVetM.fill(0);kVetL.fill(0);kVetE.fill(0);kBandCai.fill(0);kConZ.clear();kSaqAc=0;kSaqT=0;kDfimT=0;kAutoSaqT=0;
  kBandM.forEach(function(m){if(m.parent)m.parent.remove(m)});kBandM.clear();const L=document.getElementById('klivro');if(L)L.hidden=true}
// a dica que aparece uma vez só (e fica mais tempo na tela que um aviso comum)
function kDica93(k,pt,en,atraso){if(kDicas93[k])return;kDicas93[k]=1;setTimeout(function(){kToast(trL(pt,en));kToastT=6},atraso||0)}
// a fala fora de hora: as ocasiões graves (mordida, virou, bandeira) não esperam a folga de 9 s entre uma fala e outra
function kBarkF(S,cat,x,z,quem){const B=kBk;if(!B)return false;const t=B.t;B.t=0;const r=kBark(S,cat,x,z,quem);if(!r)B.t=t;return r}
// o companheiro de pé mais perto de i (o que vê e grita)
function kViz(S,i,r){const ST=CampSim.ST;let b=-1,bd=(r||14)*(r||14);for(let j=0;j<S.nS;j++){if(j===i||j===S.cap||S.ss[j]>=ST.S_PIN||S.sdrv[j])continue;const dx=S.sx[j]-S.sx[i],dz=S.sz[j]-S.sz[i],d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=j}}return b}
// onde: em Hougoumont ou a caminho do próximo lugar
function kOnde(){return kCap2||window.FSQ_HG?{hg:1}:{l:kNext||''}}
function kOndeTxt(o){return !o?'':o.hg?trL('em Hougoumont','at Hougoumont'):o.l?trL('a caminho de ','on the way to ')+o.l:''}
// ---- os APELIDOS dos veteranos (os colegas dão pelo jeito de lutar de cada um)
const K_NICK=[['o Sortudo','Lucky'],['Sete Vidas','Nine Lives'],['o Gato','the Cat'],['o Açougueiro','Butcher'],['Mão de Ferro','Ironhand'],['o Cutelo','Cleaver'],
  ['Olho de Águia','Hawkeye'],['Mira Certa','Deadeye'],['o Atirador','the Marksman'],['o Lenhador','Woodsman'],['Machadinha','Hatchet'],['o Velho','Old Man'],['Vovô','Grandad'],
  ['o Menino','the Lad'],['o Fedelho','the Whelp'],['o Ruivo','Ginger'],['o Muro','the Wall'],['Rocha','Rock'],['o Teimoso','Stubborn'],['Tambor de Ferro','Iron Drum'],
  ['o Escocês','the Scot'],['o Calado','Quiet'],['o Francês','Frenchie'],['o Prussiano','the Prussian'],['o Diabo','the Devil'],['o Padre','the Parson']];
const K_NICKG={sorte:[0,1,2],golpe:[3,4,5],tiro:[6,7,8],pio:[9,10],velho:[11,12],novo:[13,14],ruivo:[15],muro:[16,17,18],tambor:[19],esc:[20,21,24,25],fr:[22],pr:[23]};
function kNickTxt(i){const q=kNick[i];return q>=0&&K_NICK[q]?trL(K_NICK[q][0],K_NICK[q][1]):''}
function kNomeV(i){const n=kNome(i),a=kNickTxt(i);return a?n+' “'+a+'”':n}
function kNickEscolhe(S,i){const ST=CampSim.ST,usados={};for(let j=0;j<S.nS;j++)if(kNick[j]>=0&&S.ss[j]<ST.S_DYING)usados[kNick[j]]=1;
  const tot=kVetS[i]+kVetM[i],a=kAppOf(i),ruivo=a&&a[0]>.42&&a[0]>a[1]*1.45&&a[0]>a[2]*1.9,K=S.kind[i],G=[];
  if(kVetE[i]>=1)G.push('sorte');if(K===CampSim.K.PIO&&kVetM[i]>=3)G.push('pio');if(tot>=5&&kVetM[i]>=tot*.6)G.push('golpe');if(tot>=5&&kVetS[i]>=tot*.7)G.push('tiro');
  if(K===CampSim.K.TAM)G.push('tambor');if(S.sage[i]>=38)G.push('velho');if(S.sage[i]<=18)G.push('novo');if(ruivo)G.push('ruivo');if(kVetL[i]>=3)G.push('muro');
  G.push(S.snac[i]===1?'fr':S.snac[i]===2?'pr':'esc');for(const g of G){const L=K_NICKG[g].filter(function(q){return !usados[q]});if(L.length)return L[Math.floor(Math.random()*L.length)]}return -1}
// o nível de veterano: 1 (veterano, ganha apelido) com 8 abates, ou 3 lutas e 3 abates, ou duas escapadas; 2 (calejado) com 20
// abates ou 5 lutas e 10 abates. Cada nível: mira e nervo melhores (no simulador)
function kVetVe(S,i){if(i<0||i>=S.nS||S.ss[i]>=CampSim.ST.S_DYING||S.kind[i]===CampSim.K.CAP)return;const tot=S.skl[i],L=kVetL[i],E=kVetE[i];
  const n=(tot>=20||(L>=5&&tot>=10))?2:(tot>=8||(L>=3&&tot>=3)||E>=2)?1:0;if(n<=S.svet[i])return;const v0=S.svet[i];S.svet[i]=n;
  if(v0===0){kNick[i]=kNickEscolhe(S,i);const a=kNickTxt(i);if(a)kToast(trL('Os homens agora chamam '+tr(kPat(i))+' '+kNome(i)+' de “'+a+'”','The men now call '+tr(kPat(i))+' '+kNome(i)+' “'+a+'”'));
    kDica93('vet','Veteranos atiram melhor e têm menos medo. Toque num homem para ver a ficha dele','Veterans shoot better and fear less. Tap a man to see his record',3500)}
  else kToast(trL(kNomeV(i)+' agora é um calejado: atira e aguenta ainda melhor',kNomeV(i)+' is now hardened: he shoots and holds even better'))}
function kVetLuta(S){const ST=CampSim.ST;for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_PIN||S.sdrv[i])continue;const dx=S.sx[i]-S.ax,dz=S.sz[i]-S.az;if(dx*dx+dz*dz>4900)continue;kVetL[i]++;kVetVe(S,i)}}
// o estado do mordido na ficha
function kInfTxt(S,i){return S.sinf[i]===2?trL('com febre · ','feverish · '):S.sinf[i]===1?trL('mordido · ','bitten · '):''}
// ---- o LIVRO DA COMPANHIA: cada caído (nome, apelido, patente, idade, abates, como e onde) e cada bandeira perdida
function kLivroMorte(S,i){kLivro.push({n:kNome(i),a:kNick[i],p:tr(kPat(i)),i:S.sage[i],k:S.skl[i],c:S.smc[i]|0,cn:S.smcN[i]|0,b:kBandCai[i]|0,o:kOnde(),t:Math.round(S.time||0)})}
function kNumTxt(n){const P=['','um','dois','três','quatro','cinco','seis'],E=['','one','two','three','four','five','six'];return n<=6?trL(P[n],E[n]):String(n)}
function kCausaTxt(e){const n=Math.max(1,e.cn||1);switch(e.c){case 1:return n>1?trL('devorado por '+kNumTxt(n)+' infectados onde estava caído','devoured by '+kNumTxt(n)+' infected where he lay'):trL('devorado onde estava caído','devoured where he lay');
  case 2:return n>1?trL('agarrado e devorado por '+kNumTxt(n)+' infectados','pulled down and devoured by '+kNumTxt(n)+' infected'):trL('agarrado e devorado por um infectado','pulled down and devoured by one of them');
  case 3:return trL('sangrou até morrer antes de chegar ao cirurgião','bled to death before reaching the surgeon');case 4:return trL('mordido, virou um deles','bitten; he turned');
  case 5:return trL('mordido, os companheiros o pouparam de virar','bitten; his comrades spared him from turning');default:return trL('caiu em combate','fell in battle')}}
function kLivroUi(){const el=document.getElementById('klivro'),L=document.getElementById('kl-l');if(!el||!L)return;L.textContent='';const mortos=kLivro.filter(function(e){return !e.bp}).length,bp=kLivro.length-mortos;
  document.getElementById('kl-s').textContent=(mortos?(mortos===1?trL('1 homem caído','1 man fallen'):trL(mortos+' homens caídos',mortos+' men fallen')):trL('Nenhum homem caiu até agora','No man has fallen so far'))+
    (bp?' · '+(bp===1?trL('1 bandeira perdida','1 colour lost'):trL(bp+' bandeiras perdidas',bp+' colours lost')):'');
  kLivro.slice().reverse().forEach(function(e){const li=document.createElement('li');
    if(e.bp){li.className='bp';li.textContent=(e.bp===7?trL('A bandeira do rei','The King’s colour'):trL('A bandeira do regimento','The regimental colour'))+trL(' ficou para trás',' was left behind')+(kOndeTxt(e.o)?', '+kOndeTxt(e.o):'')+'.';L.appendChild(li);return}
    const b=document.createElement('b'),a=e.a>=0&&K_NICK[e.a]?trL(K_NICK[e.a][0],K_NICK[e.a][1]):'';b.textContent=tr(e.p)+' '+e.n+(a?' “'+a+'”':'');li.appendChild(b);
    const s=document.createElement('span');s.textContent=', '+e.i+trL(' anos',' years old')+', '+(e.k===1?trL('1 abate','1 kill'):e.k+trL(' abates',' kills'))+'. '+kCausaTxt(e).replace(/^./,function(c){return c.toUpperCase()})+
      (e.b?(e.b===7?trL(', depois de cair com a bandeira do rei',', after falling with the King’s colour'):trL(', depois de cair com a bandeira do regimento',', after falling with the regimental colour')):'')+(kOndeTxt(e.o)?', '+kOndeTxt(e.o):'')+'.';li.appendChild(s);L.appendChild(li)})}
function kLivroAbre(){const el=document.getElementById('klivro');if(!el)return;kLivroUi();el.hidden=false;const l=document.getElementById('kl-l');if(l)l.scrollTop=0}
// ---- os acontecimentos: contas dos veteranos e o livro (todos), e as reações às coisas novas
function kEv93b(S,e){const k=e[0];if(k===2&&e[4]>=0&&e[4]<S.nS){if(e[3]===1)kVetM[e[4]]++;else kVetS[e[4]]++;kVetVe(S,e[4])}
  else if(k===3&&e[4]>=0)kLivroMorte(S,e[4]);else if(k===20&&e[3]>=0){kVetE[e[3]]++;kVetVe(S,e[3])}else if(k===11&&e[4]>=0){kVetE[e[4]]++;kVetVe(S,e[4])}}
function kEv93(S,e){const k=e[0],x=e[1],z=e[2],i=e[3],V=kVol(x,z);
  if(k===65){// mordido
    kToast(trL(kNomeV(i)+' foi mordido! Toque nele: Cirurgião ou Dar fim',kNomeV(i)+' has been bitten! Tap him: Surgeon or End it'));
    kDica93('mord','Quem é mordido vira infectado em poucos minutos. Antes da febre, o cirurgião quase sempre cauteriza a mordida; depois dela, quase nunca','A bitten man turns within minutes. Before the fever the surgeon nearly always cauterises the bite; after it, hardly ever',3400);
    if(i!==S.cap&&Math.random()<.5)kBarkF(S,'arh',x,z,i);else{const j=kViz(S,i);if(j>=0)kBarkF(S,'mrd',x,z,j)}}
  else if(k===66){kToast(trL(kNomeV(i)+' está com febre: anda e mira pior. Sem tratamento, vai virar',kNomeV(i)+' has the fever: he walks and aims worse. Untreated, he will turn'));if(i!==S.cap)kBarkF(S,'feb',x,z,i)}
  else if(k===67){kToast(trL(kNomeV(i)+' virou infectado!',kNomeV(i)+' has turned!'));const j=kViz(S,i,18);if(j>=0)kBarkF(S,'vir',x,z,j);SND.play('zumbi'+(1+Math.floor(Math.random()*3)),Math.min(1,V*1.2),1.1,.3)}
  else if(k===68){kToast(e[4]?trL('O cirurgião cauterizou a mordida de '+kNomeV(i)+': ele vai ficar bem','The surgeon cauterised '+kNomeV(i)+'’s bite: he will be all right'):trL('O cirurgião não conseguiu: a mordida de '+kNomeV(i)+' continua','The surgeon could not save it: '+kNomeV(i)+'’s bite festers on'))}
  else if(k===69){const b=e[4];if(b>=0&&b!==S.cap)kBarkF(S,'prd',S.sx[b],S.sz[b],b)}
  else if(k===63){const kb=e[4];kBandCai[i]=kb;kToast(kb===7?trL('A bandeira do rei caiu!','The King’s colour is down!'):trL('A bandeira do regimento caiu!','The regimental colour is down!'));const j=kViz(S,i,20);if(j>=0)kBarkF(S,'bcai',x,z,j);
    kDica93('band','Com a bandeira no chão, a companhia tem mais medo. Um homem vai buscá-la sozinho; toque nela para mandar outro','With the colour on the ground the company is more afraid. A man goes for it on his own; tap it to send another',3200)}
  else if(k===62){kToast(trL(tr(kPat(i))+' '+kNomeV(i)+' ergueu a '+(e[4]===7?'bandeira do rei':'bandeira do regimento'),tr(kPat(i))+' '+kNomeV(i)+' raised the '+(e[4]===7?'King’s colour':'regimental colour')));kBarkF(S,'bpe',x,z,i);kVetE[i]++;kVetVe(S,i)}
  else if(k===70){kLivro.push({bp:e[3],o:kOnde(),t:Math.round(S.time||0)});kToast(e[3]===7?trL('A bandeira do rei ficou para trás: está perdida','The King’s colour was left behind: it is lost'):trL('A bandeira do regimento ficou para trás: está perdida','The regimental colour was left behind: it is lost'))}
  else if(k===64){kSaqAc+=e[4]|0;if(Math.random()<.35)kBark(S,'saq',x,z,i)}
  else if(k===61){if(kFogVis(x,z)>.3){const j=kBarkQuem(S,x,z);if(j>=0)kBarkF(S,'gri',x,z,j);kDica93('grita','Um berrador! O infectado pálido: se ele berrar, acorda todos em volta. Derrube-o antes','A screamer! The pale infected: if he screams, he wakes everything around. Drop him first',600)}}
  else if(k===60){if(!SND.play('berro',Math.min(1,V*1.6+.25),1,.5))SND.play('zumbi3',Math.min(1,V*1.5+.2),1.32,.5);kBerro(x,z);setTimeout(function(){if(kS===S&&!S.over)kBarkF(S,'gr2',x,z)},900)}}
// a onda do berro: um anel claro que cresce e some
function kBerro(x,z){let o=kBerroO.find(function(q){return q.t>=1.2});if(!o){if(kBerroO.length>=3)return;const g=new THREE.RingGeometry(.92,1,40);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xe6eadc,transparent:true,opacity:.6,depthWrite:false}));kScene.add(m);o={m:m,t:9};kBerroO.push(o)}
  o.t=0;o.m.position.set(x,kHgt(x,z)+.08,z);o.m.visible=true}
function kBerroStep(dt){kBerroO.forEach(function(o){if(o.t>=1.2){o.m.visible=false;return}o.t+=dt;const u=Math.min(1,o.t/1.2),r=1.5+u*34;o.m.scale.set(r,1,r);o.m.material.opacity=.55*(1-u)})}
// ---- a bandeira no chão: o pano caído e a haste, no lugar onde caiu (some quando alguém a ergue ou quando se perde)
function kBandMesh(B){const g=new THREE.Group(),haste=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,3.0,6),new THREE.MeshStandardMaterial({color:0x4a3320,roughness:.85,flatShading:true}));haste.rotation.z=Math.PI/2;haste.position.set(0,.05,0);g.add(haste);
  const ponta=new THREE.Mesh(new THREE.OctahedronGeometry(.07,0),new THREE.MeshStandardMaterial({color:0xc9a23a,roughness:.5,metalness:.5,flatShading:true}));ponta.position.set(1.55,.06,0);g.add(ponta);
  const pg=new THREE.PlaneGeometry(1.62,1.5,6,5);pg.rotateX(-Math.PI/2);const P=pg.attributes.position;for(let q=0;q<P.count;q++){P.setY(q,.03+Math.random()*.07+Math.max(0,.12-Math.abs(P.getX(q))*.05)*Math.random())}pg.computeVertexNormals();
  const pano=new THREE.Mesh(pg,flagMat(B.k===7?'rei':'regimental',false));pano.position.set(.62,0,.78);pano.rotation.y=.12;pano.receiveShadow=true;g.add(pano);g.rotation.y=(B.f||0)-Math.PI/2;return g}
function kBandStep(S){if(!S.band.length&&!kBandM.size)return;const vivos=new Set(S.band);kBandM.forEach(function(m,B){if(!vivos.has(B)){if(m.parent)m.parent.remove(m);kBandM.delete(B)}});
  S.band.forEach(function(B){let m=kBandM.get(B);if(!m){m=kBandMesh(B);kScene.add(m);kBandM.set(B,m)}m.position.set(B.x,kHgt(B.x,B.z),B.z);m.visible=kFogVis(B.x,B.z)>.05})}
// tocar na bandeira caída: quem está escolhido (ou o fuzileiro livre mais perto dela) vai buscá-la
function kBandToque(S,x,z){let B=null,bd=3.2;S.band.forEach(function(b){const d=(b.x-x)*(b.x-x)+(b.z-z)*(b.z-z);if(d<bd){bd=d;B=b}});if(!B)return false;const ST=CampSim.ST;
  let j=S.man>=0&&S.buscaBand(S.man)?S.man:-1;
  if(j<0){let jd=1e9;for(let i=0;i<S.nS;i++){if(S.kind[i]!==0||S.ss[i]>=ST.S_PIN||S.snac[i]||S.sdrv[i]||S.sin[i]||S.sbrd[i])continue;const d=Math.hypot(S.sx[i]-B.x,S.sz[i]-B.z);if(d<jd){jd=d;j=i}}if(j>=0&&!S.buscaBand(j))j=-1}
  kToast(j>=0?trL(kNomeV(j)+' vai buscar a bandeira',kNomeV(j)+' goes for the colour'):trL('Ninguém livre para buscar a bandeira','Nobody free to fetch the colour'));kMarkAt(B.x,B.z);return true}
// tocar num caído com cartuchos, com um homem escolhido: ele vai recolhê-los (fica uns segundos ajoelhado, exposto)
function kSaqToque(S,c){const i=S.man;if(c<0||!S.saquear(i,c))return false;kToast(trL(kNomeV(i)+': recolher os cartuchos do caído',kNomeV(i)+': take the cartridges from the fallen'));kMarkAt(S.cx[c],S.cz[c]);return true}
// ---- os conhecidos: um escocês vê de perto (16 m) um infectado de casaca vermelha (o flanco que fugiu em Quatre-Bras) e, às vezes,
// reconhece quem era; o medo dos que estão perto dele sobe. Cada infectado só é olhado uma vez
function kConStep(S){const ST=CampSim.ST,B=kBk;if(!B||B.t>0||(B.c.con||0)>0||!kBarkLivre())return false;
  for(let z=0;z<S.nZ;z++){if(S.ztype[z]!==0||S.zs[z]>=ST.Z_DYING||S.zin[z])continue;if(kConZ.has(z)&&kConZ.get(z)>S.time-600)continue;
    let j=-1,jd=256;for(let i=0;i<S.nS;i++){if(S.snac[i]||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sin[i]||i===S.cap)continue;const dx=S.sx[i]-S.zx[z],dz=S.sz[i]-S.zz[z],d2=dx*dx+dz*dz;if(d2<jd){jd=d2;j=i}}if(j<0)continue;
    kConZ.set(z,S.time);if(kFogVis(S.zx[z],S.zz[z])<.3||Math.random()>.35)continue;
    if(kBark(S,'con',S.sx[j],S.sz[j],j)){for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_PIN)continue;const dx=S.sx[i]-S.sx[j],dz=S.sz[i]-S.sz[j];if(dx*dx+dz*dz<100){const T=S.traco(i);S.sme[i]=Math.min(1,S.sme[i]+.22*(1.2-T[2]))}}
      kDica93('con','Esse infectado de casaca vermelha era um dos homens do 2º batalhão, o flanco que fugiu em Quatre-Bras','That red-coated infected was one of the 2nd battalion, the flank that broke at Quatre-Bras',2600);return true}}return false}
// ---- À bandeira!: na luta, com os homens perto de um porta-bandeira com medo, ele chama todos para ela
function kBraStep(S){const ST=CampSim.ST,K=CampSim.K;for(let i=0;i<S.nS;i++){const k=S.kind[i];if((k!==K.BAN&&k!==K.BN2)||S.ss[i]>=ST.S_PIN)continue;let m=0,n=0;
    for(let j=0;j<S.nS;j++){if(S.ss[j]>=ST.S_PIN)continue;const dx=S.sx[j]-S.sx[i],dz=S.sz[j]-S.sz[i];if(dx*dx+dz*dz<196){m+=S.sme[j];n++}}if(n>=4&&m/n>.42)return kBark(S,'bra',S.sx[i],S.sz[i],i)}return false}
// ---- cartuchos: com a companhia calma, os fuzileiros livres recolhem sozinhos os cartuchos dos corpos a até 18 m deles (dois de cada vez)
function kAutoSaq(S,dt){kAutoSaqT-=dt;kSaqT-=dt;if(kSaqAc&&kSaqT<=0){kToast(trL('Cartuchos recolhidos dos caídos: +'+kSaqAc,'Cartridges taken from the fallen: +'+kSaqAc));kSaqAc=0;kSaqT=3}
  if(kAutoSaqT>0)return;kAutoSaqT=1;if(kFight||kAmeaca>0||!S.nC||S.over)return;const ST=CampSim.ST;let ativos=0;for(let i=0;i<S.nS;i++)if(S.saq[i]>=0)ativos++;if(ativos>=2)return;
  for(let c=0;c<S.nC&&ativos<2;c++){if(!S.camm[c])continue;let ja=false;for(let i=0;i<S.nS;i++)if(S.saq[i]===c){ja=true;break}if(ja)continue;
    let b=-1,bd=324;for(let i=0;i<S.nS;i++){if(S.kind[i]!==0||S.ss[i]!==ST.S_FORM||S.sown[i]||S.smv[i]||S.sdrv[i]||S.sin[i]||S.sbrd[i]||S.saq[i]>=0)continue;const dx=S.sx[i]-S.cx[c],dz=S.sz[i]-S.cz[c],d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=i}}
    if(b>=0&&S.saquear(b,c)){ativos++;kDica93('saq','Os homens recolhem os cartuchos dos caídos. Na luta, escolha um homem e toque no corpo para mandá-lo (fica exposto uns segundos)','The men gather cartridges from the fallen. In a fight, pick a man and tap the body to send him (he is exposed for a few seconds)',1500)}}}
// ---- o passo de cada quadro (o tempo do jogo: parado na pausa)
function kV93Step(S,dt){if(!S)return;kBandStep(S);kBerroStep(dt);if(dt<=0)return;kAutoSaq(S,dt);kV93T-=dt;if(kV93T>0)return;kV93T=1;kV93C++;if(kConStep(S))return;if(kFight&&kV93C%2===0)kBraStep(S)}
// ---- o que vai no ponto salvo de cada homem (v93) e a volta dele
function kV93(i){const S=kS,r1=function(v){return Math.round(v*10)/10};return [S.sinf[i],r1(S.sinT[i]),r1(S.sinN[i]),r1(S.sinD[i]),S.svet[i],kNick[i],kVetS[i],kVetM[i],kVetL[i],kVetE[i],S.scau[i],kBandCai[i]]}
function kV93Aplica(S,j,v){S.sinf[j]=v[0]|0;S.sinT[j]=+v[1]||0;S.sinN[j]=+v[2]||0;S.sinD[j]=+v[3]||0;S.svet[j]=v[4]|0;kNick[j]=v[5]===undefined?-1:v[5];kVetS[j]=v[6]|0;kVetM[j]=v[7]|0;kVetL[j]=v[8]|0;kVetE[j]=v[9]|0;S.scau[j]=v[10]|0;kBandCai[j]=v[11]|0}
// ---- o Livro: os botões da pausa e do fim abrem; Fechar fecha; o toque não passa para o jogo
(function(){const L=document.getElementById('klivro');if(!L)return;document.body.appendChild(L);
  L.addEventListener('click',function(ev){const b=ev.target.closest('button');ev.stopPropagation();if(b&&b.dataset.o==='fechar')L.hidden=true});
  ['pointerdown','pointerup','pointermove','touchstart'].forEach(function(n){L.addEventListener(n,function(ev){ev.stopPropagation()})});
  ['kpausa','kfim'].forEach(function(id){const el=document.getElementById(id);if(el)el.addEventListener('click',function(ev){const b=ev.target.closest('button');if(b&&b.dataset.o==='livro')kLivroAbre()})})})();
