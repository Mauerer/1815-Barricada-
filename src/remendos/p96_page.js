// ---------- v96: O TUTORIAL QUE MOSTRA. Uma mãozinha de pixel aparece em cima do que é para tocar e faz o gesto: o toque (com a
// onda), o segurar e arrastar (com a seta) e o quadro de Escolher; com uma etiqueta curta ("Toque", "Segure e arraste"). Ela
// acompanha o alvo (um ponto do chão perto da companhia, um homem, um cartão, uma casa, uma carroça, um botão), em cada fala do
// tutorial e nas dicas que aparecem na hora do uso (ferido, obras, mordido, bandeira caída). O alvo no mundo só vale onde o toque
// chega mesmo ao jogo (nada da interface por cima, nem a caixa de fala) e onde ele faz o que a fala pede (o homem que o toque escolhe,
// a casa que ele acerta). Em Ajuda, "Como jogar" virou uma lista de assuntos com um vídeo curto de cada um (gravados do próprio
// jogo); a fala do tutorial que tem vídeo ganha o botão "Ver como"
const K_MAO_IMG="__MAO__";
let kMaoE=null,kMaoK=null,kMaoT0=0,kMaoDS=null,kMaoDT=0,kMaoDemo=null,kMaoW={k:'',t:0,v:null};
function kMaoIni(){if(kMaoE)return;const e=document.createElement('div');e.id='kmao';e.hidden=true;e.setAttribute('aria-hidden','true');
  e.innerHTML='<svg><path class="km-ln"/><path class="km-ar"/><rect class="km-qd"/></svg><i class="km-on"></i><i class="km-hd"></i><i class="km-d"></i><b class="km-t"></b>';
  e.querySelector('.km-d').style.backgroundImage='url("'+K_MAO_IMG+'")';document.body.appendChild(e);const q=function(s){return e.querySelector(s)};
  kMaoE={el:e,ln:q('.km-ln'),ar:q('.km-ar'),qd:q('.km-qd'),on:q('.km-on'),hd:q('.km-hd'),d:q('.km-d'),t:q('.km-t'),txt:null,w:0,h:0,tw:0,th:0}}
// onde fica, na tela, um ponto do mundo (h metros acima do chão) ou o meio de um elemento da página; null se não aparece
function kMaoMundo(x,z,h){const r=stage.getBoundingClientRect();kBV.set(x,(h||0)+kHgt(x,z),z).project(camK);if(kBV.z>1)return null;const sx=r.left+(kBV.x*.5+.5)*r.width,sy=r.top+(.5-kBV.y*.5)*r.height;
  if(sx<r.left+10||sx>r.right-10||sy<r.top+10||sy>r.bottom-10)return null;return [sx,sy]}
function kMaoEl(sel){const el=typeof sel==='string'?document.querySelector(sel):sel;if(!el)return null;const r=el.getBoundingClientRect();if(r.width<2||r.height<2)return null;return [r.left+r.width*.5,r.top+r.height*.5]}
function kMaoElG(g,sel){const p=kMaoEl(sel);return p?{g:g,p0:p}:null}
// o ponto da tela está livre para o dedo? (nada da interface por cima: o toque chega ao chão do jogo)
function kMaoLivre(p){if(!p)return false;const e=document.elementFromPoint(p[0],p[1]);return e===cv||e===stage}
// ...e com folga: em volta do dedo e onde a mão fica (embaixo à direita; em cima, se ela vier de ponta-cabeça) também
function kMaoLivreZ(p){if(!kMaoLivre(p))return false;const x=p[0],y=p[1],u=y+(kMaoE&&kMaoE.h||50)+30>innerHeight?-1:1;return kMaoLivre([x-22,y-16])&&kMaoLivre([x+22,y-16])&&kMaoLivre([x-14,y+20])&&kMaoLivre([x+30,y+u*42])&&kMaoLivre([x+8,y+u*62])}
function kMaoDentro(p){if(!p)return false;const r=stage.getBoundingClientRect();return p[0]>r.left+10&&p[0]<r.right-10&&p[1]>r.top+10&&p[1]<r.bottom-10}
// o alvo do mundo escolhido (um ponto do chão, um homem, uma casa, um quadro) fica o mesmo enquanto continuar bom (conferido a
// cada 0,3 s): a mãozinha não pula de um lugar para outro
function kMaoGuarda(k,ok,acha){const now=performance.now(),C=kMaoW;if(C.k===k){if(now-C.t<300)return C.v;if(C.v!==null&&ok(C.v)){C.t=now;return C.v}}const v=acha();kMaoW={k:k,t:now,v:v};return v}
// um ponto do chão perto da companhia onde um toque vira ordem de marcha: na tela, sem nada da interface por cima, sem homem nem casa
const K_MAO_CH=[[12,0],[12,-7],[12,7],[8,-11],[8,11],[16,-5],[16,5],[4,-14],[4,14],[-7,-7],[-7,7],[-11,0],[0,-18],[0,18],[20,0],[-15,-10],[-15,10]];
function kMaoChaoOk(S,x,z){const p=kMaoMundo(x,z,0);return !!p&&kMaoLivreZ(p)&&kPickMan(p[0],p[1])<0&&S.houseAt(x,z)<0}
function kMaoChao(S,k){const v=kMaoGuarda(k,function(v){return kMaoChaoOk(S,v[0],v[1])},function(){const s=Math.sin(S.gf),c=Math.cos(S.gf);
  for(const q of K_MAO_CH){const x=S.ax+s*q[0]+c*q[1],z=S.az+c*q[0]-s*q[1];if(kMaoChaoOk(S,x,z))return [x,z]}return null});return v&&kMaoMundo(v[0],v[1],0)}
// segurar e arrastar: de um ponto livre do chão para o lado (a ponta da seta também na tela)
function kMaoArr(S,k){const v=kMaoGuarda(k,function(v){return kMaoChaoOk(S,v[0],v[1])&&kMaoLivreZ(kMaoMundo(v[2],v[3],0))},function(){const s=Math.sin(S.gf),c=Math.cos(S.gf);
    for(const q of K_MAO_CH){const x=S.ax+s*q[0]+c*q[1],z=S.az+c*q[0]-s*q[1];if(!kMaoChaoOk(S,x,z))continue;for(const l of [11,-11,7,-7]){const x1=x+s*3+c*l,z1=z+c*3-s*l,p1=kMaoMundo(x1,z1,0);if(kMaoDentro(p1)&&kMaoLivreZ(p1))return [x,z,x1,z1]}}return null});
  if(!v)return null;const a=kMaoMundo(v[0],v[1],0),b=kMaoMundo(v[2],v[3],0);return a&&b?{g:'arrasto',p0:a,p1:b}:null}
// um homem da tropa que o toque escolhe mesmo (nada por cima dele, nenhum outro na frente), o mais perto do meio da tela
function kMaoHomemOk(S,j){const ST=CampSim.ST;if(j<0||j>=S.nS||S.ss[j]>=ST.S_PIN||S.sdrv[j]||S.sin[j]||S.sec8[j]<0||j===S.man)return false;const p=kMaoMundo(S.sx[j],S.sz[j],.9);return !!p&&kMaoLivreZ(p)&&kPickMan(p[0],p[1])===j}
function kMaoPerto(S,f){const r=stage.getBoundingClientRect(),cx=r.left+r.width*.5,cy=r.top+r.height*.6,L=[];for(let j=0;j<S.nS;j++){if(!f(j))continue;const p=kMaoMundo(S.sx[j],S.sz[j],.9);if(p)L.push([Math.hypot(p[0]-cx,p[1]-cy),j,p])}return L.sort(function(a,b){return a[0]-b[0]})}
function kMaoHomem(S,k){const j=kMaoGuarda(k,function(j){return kMaoHomemOk(S,j)},function(){const L=kMaoPerto(S,function(j){return S.kind[j]===0});for(let n=0;n<L.length&&n<40;n++)if(kMaoHomemOk(S,L[n][1]))return L[n][1];return null});
  return j===null?null:kMaoMundo(S.sx[j],S.sz[j],.9)}
// o quadro de Escolher: em volta de três a seis homens juntos perto do meio da tela, começando num canto livre
function kMaoQBox(S,m,c){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,n=0;for(const j of m){if(S.ss[j]>=CampSim.ST.S_DOWN)continue;const p=kMaoMundo(S.sx[j],S.sz[j],.9);if(!p)continue;n++;
    if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]}
  if(n<2)return null;x0-=16;x1+=16;y0-=22;y1+=14;const C=c===0?[x0,y0,x1,y1]:c===1?[x1,y1,x0,y0]:c===2?[x0,y1,x1,y0]:[x1,y0,x0,y1];return {g:'quadro',p0:[C[0],C[1]],p1:[C[2],C[3]]}}
function kMaoQLivre(b){const P=b.p0,Q=b.p1;return kMaoLivreZ(P)&&kMaoDentro(Q)&&kMaoLivre(Q)&&kMaoLivre([P[0],Q[1]])&&kMaoLivre([Q[0],P[1]])&&kMaoLivre([(P[0]+Q[0])/2,(P[1]+Q[1])/2])}
function kMaoQuadro(S,k){const ST=CampSim.ST,v=kMaoGuarda(k,function(v){const b=kMaoQBox(S,v.m,v.c);return !!b&&kMaoQLivre(b)},function(){
    const L=kMaoPerto(S,function(j){return S.ss[j]<ST.S_DOWN&&!S.sdrv[j]&&!S.sbrd[j]&&!(S.shs[j]>=0)&&!S.sin[j]}).filter(function(q){return kMaoLivre(q[2])});
    for(let n=0;n<L.length&&n<40;n++){const s=L[n][2];if(!kMaoLivreZ(s))continue;const V=L.filter(function(q){return Math.hypot(q[2][0]-s[0],q[2][1]-s[1])<55}).sort(function(a,b){return Math.hypot(a[2][0]-s[0],a[2][1]-s[1])-Math.hypot(b[2][0]-s[0],b[2][1]-s[1])}).slice(0,6);
      if(V.length<3)continue;const m=V.map(function(q){return q[1]});for(let c=0;c<4;c++){const b=kMaoQBox(S,m,c);if(b&&kMaoQLivre(b))return {m:m,c:c}}}return null});
  return v&&kMaoQBox(S,v.m,v.c)}
// a casa ainda não revistada mais perto da companhia que o toque acerta (nada por cima, nenhum homem na frente)
function kMaoCasaOk(S,v){const h=S.H[v[0]];if(!h||h.looted)return false;const p=kMaoMundo(h.x,h.z,v[1]);if(!p||!kMaoLivreZ(p)||kPickMan(p[0],p[1])>=0)return false;const g=kRay(p[0],p[1]);return S.houseAt(g[0],g[1])===v[0]}
function kMaoCasa(S,k){const v=kMaoGuarda(k,function(v){return kMaoCasaOk(S,v)},function(){const L=[];for(let i=0;i<S.H.length;i++){const h=S.H[i];if(h.looted)continue;const d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<250)L.push([d,i])}
    L.sort(function(a,b){return a[0]-b[0]});for(let n=0;n<L.length&&n<8;n++)for(const hh of [1.2,.4,2.4])if(kMaoCasaOk(S,[L[n][1],hh]))return [L[n][1],hh];return null});
  return v&&kMaoMundo(S.H[v[0]].x,S.H[v[0]].z,v[1])}
// a fala das casas leva a vista até a casa mais perto ainda não revistada (e só é dita se houver uma a até 250 m)
function kTutCasa(){const S=kS;if(!S)return null;let b=null,bd=250;for(let i=0;i<S.H.length;i++){const h=S.H[i];if(h.looted)continue;const d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<bd){bd=d;b=h}}return b?[b.x,b.z]:null}
// o alvo da mãozinha em cada fala do tutorial e em cada dica (recalculado a cada quadro: as coisas se mexem)
function kMaoAlvo(k){const S=kS;if(!S||!k)return null;let p;
  switch(k){case 'chao':p=kMaoChao(S,'chao');return p&&{g:'toque',p0:p};
    case 'frente':return kMaoArr(S,'frente');
    case 'pel':return kMaoElG('toque','#kros button.pel:not(.est)');
    case 'homem':p=kMaoHomem(S,'homem');return p&&{g:'toque',p0:p};
    case 'cia':return kMaoElG('toque','#kros button.cia');
    case 'esc':if(kGrp.length){p=kMaoChao(S,'esc-chao');return p&&{g:'toque',p0:p}}if(kSelM)return kMaoQuadro(S,'esc-quadro');return kMaoElG('toque','#k-esc');
    case 'casa':p=kMaoCasa(S,'casa');return p&&{g:'toque',p0:p};
    case 'f_quadrado':return kMaoElG('toque','#kform button[data-f="quadrado"]');
    case 'f_coluna':return kMaoElG('toque','#kform button[data-f="coluna"]');
    case 'fogo':return kMaoElG('aponta','#k-fogo');
    case 'ord':return kMaoElG('aponta','#k-ocup');
    case 'mapa':return kMaoElG('aponta','#kmini');
    case 'carro':{const c=kTutCarro();p=c&&kMaoMundo(c[0],c[1],1);return p&&kMaoLivreZ(p)?{g:'toque',p0:p}:null}
    case 'aju':return kMaoElG('aponta','#k-ajuda');
    case 'pio':return kMaoElG('toque','#kros button.pio');
    case 'barr':if(kArm)return kMaoArr(S,'barr');return kMaoElG('toque','#k-barr')}
  return null}
// alguma janela por cima do jogo (ajuda, pausa, livro, fim)? então a mãozinha some
function kMaoTampado(){for(const id of ['kajuda','kpausa','klivro','kfim']){const e=document.getElementById(id);if(e&&!e.hidden&&e.getClientRects().length)return true}return false}
function kMaoQual(){if(!kS||kLoadOn||kMaoTampado())return null;if(kMaoDemo)return kMaoDemo;if(kS.over)return null;
  if(kDlgC&&kDlgC.tut&&kDlgC.mao){const T=kDlgC.tt||kDlgC.t;if(kDlgN>=T.length*.35){const k=kDlgC.mao;return {k:'t:'+k,alvo:function(){return kMaoAlvo(k)}}}return null}
  if(kMaoDS&&performance.now()<kMaoDT)return kMaoDS;kMaoDS=null;return null}
// uma dica com a mãozinha por alguns segundos (a do tutorial tem a vez)
function kMaoDica(k,alvo,seg){kMaoDS={k:'d:'+k+':'+Math.round(performance.now()),alvo:alvo};kMaoDT=performance.now()+seg*1000}
const K_MAO_TXT={toque:['Toque','Tap'],arrasto:['Segure e arraste','Hold and drag'],quadro:['Arraste','Drag'],aponta:['','']};
function kMaoCirc(el,x,y,r,op){if(op<=0){if(el.style.opacity!=='0')el.style.opacity='0';return}el.style.width=el.style.height=(2*r)+'px';el.style.transform='translate('+(x-r)+'px,'+(y-r)+'px)';el.style.opacity=op}
// o aviso (o quadro de fase) desce para baixo da caixa de fala (e da aba "Ver como") quando os dois aparecem juntos
let kToastY=null;
function kToastPos(){const ph=phaseEl;if(!ph)return;let y=null;if(!ph.hidden&&document.body.classList.contains('kfala')){const d=kEl('kdlg');if(d&&!d.hidden){let b=d.getBoundingClientRect().bottom;const vb=kEl('kd-ver');if(vb&&!vb.hidden)b=Math.max(b,vb.getBoundingClientRect().bottom);
    const pr=(ph.offsetParent||document.body).getBoundingClientRect();y=Math.round(b-pr.top+6)}}if(y!==kToastY){kToastY=y;ph.style.top=y===null?'':y+'px'}}
// com a caixa de fala no alto (deitado), a vista que vai até alguma coisa a põe um pouco abaixo do meio da tela, longe da caixa
function kFocoDesce(q){if(innerHeight>innerWidth)return [q[0],q[1]];const dy=.17*stage.clientHeight,mpp=2*kHalf/Math.max(1,stage.clientHeight),se=Math.sin(K_EL);return [q[0]-Math.sin(kAz)*dy*mpp/se,q[1]-Math.cos(kAz)*dy*mpp/se]}
function kMaoStep(){kToastPos();const sp=kMaoQual();if(!sp){if(kMaoE&&!kMaoE.el.hidden)kMaoE.el.hidden=true;return}kMaoIni();const E=kMaoE,now=performance.now();
  if(sp.k!==kMaoK){kMaoK=sp.k;kMaoT0=sp.t0||now}const a=sp.alvo();if(!a){if(!E.el.hidden)E.el.hidden=true;return}if(E.el.hidden)E.el.hidden=false;
  if(!E.w){E.w=E.d.offsetWidth||34;E.h=E.d.offsetHeight||34}
  const tx=sp.txt||trL(K_MAO_TXT[a.g][0],K_MAO_TXT[a.g][1]);if(E.txt!==tx){E.txt=tx;E.t.textContent=tx;E.t.style.display=tx?'':'none';E.tw=E.t.offsetWidth;E.th=E.t.offsetHeight}
  // quando a mão (e a etiqueta) não cabem embaixo do dedo, ela vem de cima (de ponta-cabeça); perto da borda direita, vem da
  // esquerda (o dedo fica no lugar)
  const fy=a.p0[1]+E.h+(tx?E.th+4:0)+6>innerHeight?-1:1,fx=a.p0[0]>innerWidth-E.w*1.5?-1:1,hx=E.w*5.6/17,hy=E.h*.6/17,t=(now-kMaoT0)/1000;
  let x=a.p0[0],y=a.p0[1],s=1,op=1,on=0,onr=0,hd=0,hdr=0,ln=null,qd=null,seta=false;
  if(a.g==='toque'){const u=t%1.5;if(u<.35){const k=u/.35;x+=fx*(1-k)*16;y+=fy*(1-k)*20;op=k}else if(u<.55)s=.84;if(u>=.4&&u<1.1){const k=(u-.4)/.7;on=.95*(1-k);onr=5+k*22}if(u>1.15)op=Math.max(0,1-(u-1.15)/.3)}
  else if(a.g==='aponta'){const b=(1+Math.sin(t*6))*4;x+=fx*(b*.6+2);y+=fy*(b+3);op=Math.min(1,t*3)}
  else{const P=a.p0,Q=a.p1,u=t%2.8,arr=a.g==='arrasto';
    if(u<.3){const k=u/.3;x+=fx*(1-k)*16;y+=fy*(1-k)*20;op=k}
    else if(u<.75){s=.84;if(arr){hd=.85;hdr=24-(u-.3)/.45*14}}
    else if(u<1.75){s=.84;let k=(u-.75)/1;k=k*k*(3-2*k);x=P[0]+(Q[0]-P[0])*k;y=P[1]+(Q[1]-P[1])*k;if(arr)ln=[P[0],P[1],x,y];else qd=[P[0],P[1],x,y]}
    else{x=Q[0];y=Q[1];if(u>2.1)op=Math.max(0,1-(u-2.1)/.5);if(arr){ln=[P[0],P[1],x,y];seta=true}else qd=[P[0],P[1],x,y]}}
  E.d.style.transform='translate('+Math.round(x-hx)+'px,'+Math.round(y-hy)+'px) scale('+(s*fx)+','+(s*fy)+')';E.d.style.opacity=op;
  kMaoCirc(E.on,a.p0[0],a.p0[1],onr,on);kMaoCirc(E.hd,x,y,hdr,hd);
  if(ln){E.ln.setAttribute('d','M'+ln[0].toFixed(1)+' '+ln[1].toFixed(1)+'L'+ln[2].toFixed(1)+' '+ln[3].toFixed(1));E.ln.style.opacity=op}else E.ln.style.opacity=0;
  if(seta&&ln){const ang=Math.atan2(ln[3]-ln[1],ln[2]-ln[0]),L=13,W=8,ex=ln[2],ey=ln[3],c=Math.cos(ang),sn=Math.sin(ang);E.ar.setAttribute('d','M'+(ex+c*4).toFixed(1)+' '+(ey+sn*4).toFixed(1)+'L'+(ex-c*L-sn*W).toFixed(1)+' '+(ey-sn*L+c*W).toFixed(1)+'L'+(ex-c*L+sn*W).toFixed(1)+' '+(ey-sn*L-c*W).toFixed(1)+'Z');E.ar.style.opacity=op}else E.ar.style.opacity=0;
  if(qd){E.qd.setAttribute('x',Math.min(qd[0],qd[2]).toFixed(1));E.qd.setAttribute('y',Math.min(qd[1],qd[3]).toFixed(1));E.qd.setAttribute('width',Math.abs(qd[2]-qd[0]).toFixed(1));E.qd.setAttribute('height',Math.abs(qd[3]-qd[1]).toFixed(1));E.qd.style.opacity=op}else E.qd.style.opacity=0;
  // a etiqueta embaixo da mão (ou em cima, com a mão de ponta-cabeça)
  if(tx){const bx=(E.h-hy)*s,ty=fy>0?Math.round(y+bx+3):Math.round(y-bx-E.th-3),txx=Math.round(Math.max(4,Math.min(innerWidth-E.tw-4,x-E.tw*(fx>0?.35:.65))));E.t.style.transform='translate('+txx+'px,'+ty+'px)';E.t.style.opacity=op}}
// ---- as dicas na hora do uso, com a mãozinha
// um homem caiu: toque num soldado perto dele (se ninguém estiver escolhido) e depois no ferido
function kMaoFerido(w){kMaoDica('ferido',function(){const S=kS,ST=CampSim.ST;if(w<0||w>=S.nS||S.ss[w]!==ST.S_DOWN)return null;
  if(S.man>=0){const p=kMaoMundo(S.sx[w],S.sz[w],.2);return p&&kMaoLivre(p)?{g:'toque',p0:p}:null}
  const j=kMaoGuarda('d:ferido:'+w,function(j){return kMaoHomemOk(S,j)},function(){const L=[];for(let j=0;j<S.nS;j++){if(j===w||S.kind[j]!==0)continue;L.push([Math.hypot(S.sx[j]-S.sx[w],S.sz[j]-S.sz[w]),j])}
    L.sort(function(a,b){return a[0]-b[0]});for(let n=0;n<L.length&&n<12;n++)if(kMaoHomemOk(S,L[n][1]))return L[n][1];return null});
  const p=j!==null&&kMaoMundo(S.sx[j],S.sz[j],.9);return p?{g:'toque',p0:p}:null},16)}
// o mordido: toque nele; com ele escolhido, o botão Cirurgião
// (some quando ele já espera o cirurgião; o dedo vai onde o toque escolhe ele mesmo, não o vizinho)
function kMaoMordido(i){kMaoDica('mord',function(){const S=kS;if(i<0||i>=S.nS||!S.sinf[i]||S.scau[i]||S.ss[i]>=CampSim.ST.S_PIN)return null;if(S.man===i)return kMaoElG('toque','#k-cirg');
  let q=null;for(const hh of [.9,.6,1.3,.3]){const p=kMaoMundo(S.sx[i],S.sz[i],hh);if(!p||!kMaoLivre(p))continue;if(kPickMan(p[0],p[1])===i)return {g:'toque',p0:p};if(!q)q=p}return q&&{g:'toque',p0:q}},10)}
// a bandeira no chão: toque nela
function kMaoBand(){kMaoDica('band',function(){const S=kS;if(!S.band.length)return null;const B=S.band[0],p=kMaoMundo(B.x,B.z,.1);return p&&kMaoLivre(p)?{g:'toque',p0:p}:null},8)}
// ---- "Como jogar": os assuntos, cada um com o vídeo curto (tutorial/<id>.mp4) e uma explicação
const K_COMO=[['marchar','Marchar','Marching','Toque no chão: quem está escolhido marcha para lá (a companhia, um pelotão, um grupo ou um homem).','Tap the ground: whoever is selected marches there (the company, a platoon, a group or one man).'],
  ['frente','Virar a frente','Facing','Segure o dedo no chão e arraste: a seta mostra para onde a formação vai olhar e a largura dela.','Hold your finger on the ground and drag: the arrow shows where the formation will face and how wide it is.'],
  ['pelotao','Pelotões','Platoons','Os cartões embaixo, à esquerda, escolhem um pelotão; as ordens vão só para ele. O cartão da bandeira chama a companhia inteira de volta.','The cards at the bottom left pick a platoon; orders go to it alone. The colour card calls the whole company back.'],
  ['homem','Um homem só','One man','Toque num soldado: a ficha dele aparece e as ordens vão só para ele. Voltar à fila o devolve ao pelotão.','Tap a soldier: his record appears and orders go to him alone. Back to the ranks returns him to his platoon.'],
  ['quadro','Escolher vários','Selecting several','Toque em Escolher, no alto, e arraste um quadro em volta dos homens; depois toque no chão para mandá-los.','Tap Select at the top and drag a box around the men; then tap the ground to send them.'],
  ['formacao','Formações','Formations','Linha: todos atiram. Coluna: marcham mais depressa. Quadrado: ninguém os pega pelas costas. Fileiras: uma, duas ou três.','Line: everyone fires. Column: they march faster. Square: nobody takes them from behind. Ranks: one, two or three.'],
  ['ferido','Feridos','Wounded','Um homem caiu: toque num soldado e depois no ferido; ele o arrasta até o cirurgião. Ferido deixado para trás é devorado.','A man is down: tap a soldier, then the wounded man; he drags him to the surgeon. A wounded man left behind is devoured.'],
  ['obra','Obras','Works','Toque no cartão do machado (os pioneiros), escolha a obra e segure o dedo no lugar, arrastando para a direção. Gastam suprimentos.','Tap the axe card (the pioneers), pick the work and hold your finger on the spot, dragging towards its facing. They cost supplies.'],
  ['casa','Casas','Houses','Toque numa casa para revistá-la. Com Ocupar, toque nela para pôr homens nas janelas. Tábuas reforçam as janelas.','Tap a house to search it. With Occupy, tap it to put men at the windows. Boards reinforce the windows.'],
  ['mordido','Mordidos','Bitten men','Toque no mordido: Cirurgião (antes da febre, costuma curar) ou Dar fim. Sem nada, ele vira infectado.','Tap the bitten man: Surgeon (before the fever, it usually works) or End it. Left alone, he turns.'],
  ['dicas','Outras dicas','Other tips','Fogo apagado: os homens seguram o fogo (o tiro atrai infectados). Carroças: toque numa para tirar cartuchos. Dois dedos aproximam a vista. Muro alto: ninguém atira por cima. A marcha acaba se o capitão cair.','Fire off: the men hold their fire (shots draw the infected). Wagons: tap one for cartridges. Two fingers zoom. High walls: no one fires over them. The march ends if the captain falls.']];
let kComoSel=null;
function kComoUi(){const L=document.getElementById('kaj-l');if(!L||L.childElementCount)return;K_COMO.forEach(function(c){const b=document.createElement('button');b.type='button';b.dataset.c=c[0];b.textContent=trL(c[1],c[2]);L.appendChild(b)})}
function kComoMostra(id){kComoUi();const c=K_COMO.find(function(q){return q[0]===id})||K_COMO[0];kComoSel=c[0];
  document.querySelectorAll('#kaj-l button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.c===c[0]?'true':'false')});
  const v=document.getElementById('kaj-vid'),tx=document.getElementById('kaj-txt'),sem=c[0]==='dicas';tx.textContent=trL(c[3],c[4]);const box=document.getElementById('kaj-v');box.classList.toggle('sem',sem);
  if(sem){v.pause();v.removeAttribute('src');v.load();return}const src='tutorial/'+c[0]+'.mp4';if(v.getAttribute('src')!==src){v.setAttribute('src',src);box.classList.remove('erro')}try{v.currentTime=0;const pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}catch(e){}}
function kComoAbre(id){kAjuda(true);kComoMostra(id||kComoSel||'marchar')}
(function(){const aj=document.getElementById('kajuda');if(aj&&aj.parentNode!==document.body)document.body.appendChild(aj);
  const L=document.getElementById('kaj-l'),v=document.getElementById('kaj-vid');if(!L||!v)return;
  L.addEventListener('click',function(e){const b=e.target.closest('button');if(b)kComoMostra(b.dataset.c)});
  v.addEventListener('error',function(){const box=document.getElementById('kaj-v');if(box&&v.getAttribute('src'))box.classList.add('erro')});
  const ver=document.getElementById('kd-ver');if(ver)ver.addEventListener('click',function(e){e.stopPropagation();if(kDlgC&&kDlgC.vid)kComoAbre(kDlgC.vid)})})();
