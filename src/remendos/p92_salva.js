// v92: O PONTO SALVO GUARDA CADA HOMEM COMO ELE É E A COMPANHIA ONDE ESTÁ. Antes iam só o nome, a patente, a idade e os anos de
// serviço: os abates sumiam e os que se juntaram pelo caminho voltavam com outra cara (a cara sai do número do homem na lista, que
// muda) e, sem o tipo, com outros atributos. Agora vão também a figura, os abates, o rifle, os golpes, a cara (cor e corte do
// cabelo), onde cada um está e para onde olha, quem estava caído, a formação da companhia e de cada pelotão, as obras dos pioneiros,
// as janelas com tábuas, as casas revistadas e os infectados que ainda estavam dentro delas, os infectados vivos por perto e os
// bandos que já tinham aparecido (para não voltarem do nada). Tudo em coordenadas do mundo, que não mudam com a parte montada do mapa
let kAppG=[],kCargaSeen=null,kCasaG=null,kCargaCam=null;
function kSalva(S,lug){if(!kMap.real||!kWP||!S||S.over||window.FSQ_HG)return false;const ST=CampSim.ST,sold=[],r2=function(v){return Math.round(v*100)/100},
    X=function(x){return r2(x+kOx)},Z=function(z){return r2(z+kOz)};
  for(let i=0;i<S.nS;i++){const a=kAppOf(i),st=S.ss[i],so=S.sown[i]&&!S.sres[i]&&!(S.satk[i]>=0)&&!(S.shs[i]>=0)&&!(S.sbk[i]>=0)&&!S.sdrv[i]&&!S.sbrd[i];
    sold.push([S.kind[i],S.sec8[i],S.snm[i],S.ssn[i],S.sor[i],S.srk[i],S.sage[i],S.syr[i],S.sset[i],S.snac[i],S.shp[i],st<ST.S_DYING?1:0,
      S.skl[i],S.srif[i],S.sfc[i],[(Math.round(a[0]*255)<<16)|(Math.round(a[1]*255)<<8)|Math.round(a[2]*255),a[3]],
      [X(S.sx[i]),Z(S.sz[i]),r2(S.sf[i]),st===ST.S_DOWN||st===ST.S_PIN?1:0,S.sin[i]?1:0,kCap2&&kCap2.casa&&kCap2.casa.indexOf(i)>=0?1:0,so?1:0,X(S.slx[i]),Z(S.slz[i]),r2(S.slf[i])]])}
  const c=kCapDe(kProg),sec=[];for(let k=0;k<S.nSec;k++)sec.push([S.secOwn[k]?1:0,X(S.sax[k]),Z(S.saz[k]),r2(S.secf[k]),S.sform[k],S.sfil[k]]);
  const zb=[];for(let i=0;i<S.nZ;i++)if(S.zs[i]<ST.Z_DYING&&!S.zin[i])zb.push([X(S.zx[i]),Z(S.zz[i]),S.ztype[i],r2(S.zsp[i]),S.zv[i]?1:0]);
  const ca=[];(S.H||[]).forEach(function(h,k){let n=0;for(let i=0;i<S.nZ;i++)if(S.zin[i]===k+1&&S.zs[i]<ST.Z_DYING)n++;const tb=[];(h.jw||[]).forEach(function(w,q){if(w.tab)tb.push([q,r2(w.hp)])});ca.push([X(h.x),Z(h.z),h.looted?1:0,n,tb])});
  const ob=(S.works||[]).map(function(w){return [X(w[0]),Z(w[1]),r2(w[2]),w[3],w[4]===undefined?-1:r2(w[4]),w[5]===undefined?-1:r2(w[5])]});
  const G={v:1,v2:2,t:Date.now(),dif:CFG.dif,s:Math.round(kProg),lug:lug||'',pt:kWP.PT[c]?kWP.PT[c].n:'',cap:c,n0:S._n0,div:kDiv,ammo:S.ammo,food:S.food,time:S.time||0,lost:S.lost||0,kills:S.kills||0,
    co:{x:X(S.ax),z:Z(S.az),f:r2(S.gf),form:S.form,ranks:S.ranks,sec:sec},zb:zb,ca:ca,ob:ob,seen:kSeen?Array.from(kSeen):[],
    sold:sold,vivos:sold.filter(function(d){return d[11]}).length,wag:kWag?kWag.map(function(w){return [w.alive?1:0,w.hp,w.ammo,w.food,(w.pas||[]).map(function(q){return q.set})]}):[],evs:kEvs.map(function(e){return [e.s,e.t,e.on?1:0]}),said:Object.keys(kSaid),marcha:kMarcha.F?{F:kMarcha.F,on:kMarcha.on?1:0}:null,cap2:kCap2&&!kCap2.fim?{onda:kCap2.onda,fk:kCap2.fk}:null};
  try{localStorage.setItem(K_SAVE,JSON.stringify(G));return true}catch(e){return false}}
@@SALVOSTEP@@
// a companhia salva volta: os mesmos homens (os mortos fora, os feridos com o que restou de vida), os aliados de volta ao pelotão
// misto, as carroças como estavam, os acontecimentos que faltavam e as falas já ditas (para não se repetirem). v92: cada homem
// como era (figura, abates, rifle, golpes, cara) e, com kCargaMundo, onde estava
function kCargaAplica(S,G){const ST=CampSim.ST,n0=S._n0,usado=new Uint8Array(CampSim.MAXS),pos=[];kAppG=[];kCasaG=null;kCargaCam=null;
  G.sold.forEach(function(d,i){let j=-1;
    if(i<G.n0){// os da companhia e os carroceiros: o mesmo lugar na lista; se o tipo não bate, o primeiro livre do mesmo tipo e seção
      if(i<n0&&!usado[i]&&S.kind[i]===d[0]&&S.sec8[i]===d[1])j=i;else for(let q=0;q<n0;q++)if(!usado[q]&&S.kind[q]===d[0]&&S.sec8[q]===d[1]){j=q;break}
      if(j<0)return}
    else{// os que se juntaram pelo caminho (e o 95º, se foi salvo em Hougoumont): o mesmo tipo, seção, rifle e golpes
      if(!d[11]||(d[1]===10&&!G.cap2))return;j=S.recruit(S.ax,S.az,S.gf,d[8],d[9],d[5],d[12]===undefined?undefined:{kind:d[0],sec8:d[1],rif:d[13]?1:0,fc:d[14]});if(j<0)return}
    usado[j]=1;S.snm[j]=d[2];S.ssn[j]=d[3];S.sor[j]=d[4];S.srk[j]=d[5];S.sage[j]=d[6];S.syr[j]=d[7];S.sset[j]=d[8];
    if(d[12]!==undefined){S.skl[j]=d[12];S.srif[j]=d[13]?1:0}if(d[15]&&d[15].length===2){const c=new THREE.Color(d[15][0]);kAppG[j]=new Float32Array([c.r,c.g,c.b,d[15][1]])}
    if(!d[11]){S.ss[j]=ST.S_DEAD;S.sdrv[j]=0}else{S.shp[j]=Math.max(1,d[10]);if(d[16])pos.push([j,d[16]])}});
  if(G.ammo!==undefined)S.ammo=G.ammo;if(G.food!==undefined)S.food=G.food;S.time=G.time||0;S.lost=G.lost||0;if(G.kills)S.kills=G.kills;
  if(kWag)(G.wag||[]).forEach(function(q,i){const w=kWag[i];if(!w)return;w.hp=q[1];w.ammo=q[2];w.food=q[3];if(q[0]&&q[4])q[4].forEach(function(st){kSenta(w,st)});const W=S.W[i];if(W&&W.w===w)W.hp=q[1];
    if(!q[0]){w.alive=false;w.dead=99;if(W&&W.w===w)W.alive=false;w.root.visible=false;if(w.drv>=0){S.sdrv[w.drv]=0;w.drv=-1}}});
  kEvs=(G.evs||[]).filter(function(e){return !e[2]}).map(function(e){return {s:e[0],t:e[1],on:false}});
  kDiv=G.div||kDiv;S.setDiv(kDiv);kCargaS=G.said||[];if(G.marcha&&G.marcha.F){kMarcha.F=G.marcha.F;kMarcha.on=!!G.marcha.on}for(let i=0;i<S.nS;i++)if(S.sec8[i]===10&&S.kind[i]===CampSim.K.FUZ)S.srif[i]=1;if(G.cap2){S.cap2Hook=2;kCap2Res=G.cap2}
  kCargaSeen=G.seen||null;if(G.co)try{kCargaMundo(S,G,pos)}catch(e){kPoseErr.push('carga: '+e.message)}}
function kCargaMundo(S,G,pos){const ST=CampSim.ST,H=(kMap.half||K_RH)-6,den=function(x,z){return Math.abs(x)<=H&&Math.abs(z)<=H},ev0=S.events.length;
  // a companhia e os pelotões onde estavam (se o lugar cabe na parte montada do mapa; senão ficam na estrada, como antes)
  const co=G.co,ax=co.x-kOx,az=co.z-kOz,ok=den(ax,az);
  if(ok){S.ax=S.gx=ax;S.az=S.gz=az;S.gf=co.f;S.setForm(co.form||S.form);if(co.ranks)S.setRanks(co.ranks);kCargaCam=[ax,az];
    (co.sec||[]).forEach(function(q,k){if(k>=S.nSec)return;S.sform[k]=q[4]||0;S.sfil[k]=q[5]||0;if(!q[0])return;const x=q[1]-kOx,z=q[2]-kOz;if(!den(x,z))return;
      S.secOwn[k]=1;S.secSolto[k]=1;S.sax[k]=S.secx[k]=x;S.saz[k]=S.secz[k]=z;S.secf[k]=q[3]});S.reslot()}
  // cada homem onde estava e para onde olhava (quem estava dentro de uma casa sai para o lugar dele na formação); quem estava
  // mandado sozinho para um lugar continua lá; quem estava caído cai de novo (e precisa ser levado ao cirurgião)
  const casa=[];pos.forEach(function(p){const j=p[0],q=p[1],x=q[0]-kOx,z=q[1]-kOz;
    if(ok&&!q[4]&&!S.sdrv[j]&&den(x,z)){S.sx[j]=x;S.sz[j]=z;S.sf[j]=q[2];if(q[6]||q[5]){const lx=q[7]-kOx,lz=q[8]-kOz;if(den(lx,lz)){S.sown[j]=1;S.slx[j]=lx;S.slz[j]=lz;S.slf[j]=q[9]}}}
    if(q[5])casa.push(j);if(q[3]&&S.ss[j]<ST.S_DOWN)S.wound(j)});
  if(casa.length)kCasaG=casa;
  // as obras dos pioneiros (barricadas, parapeitos, estacas) com a vida que tinham
  (G.ob||[]).forEach(function(w){const x=w[0]-kOx,z=w[1]-kOz;if(!den(x,z))return;S.addWork(x,z,w[2],w[3]);const n=S.works[S.works.length-1];if(n&&n.length>4&&w[4]>=0){n[4]=w[4];if(w[5]>0)n[5]=w[5]}kWork(x,z,w[2],w[3])});
  // as casas: as revistadas continuam vazias; dos infectados de dentro, só voltam os que estavam vivos; as janelas com tábuas
  const fora=new Set();(G.ca||[]).forEach(function(c){const x=c[0]-kOx,z=c[1]-kOz;let k=-1;(S.H||[]).forEach(function(h,q){if(k<0&&Math.abs(h.x-x)<.6&&Math.abs(h.z-z)<.6)k=q});if(k<0)return;const h=S.H[k];if(c[2])h.looted=1;
    let n=0;for(let i=0;i<S.nZ;i++)if(S.zin[i]===k+1&&S.zs[i]<ST.Z_DYING&&++n>c[3])fora.add(i);
    (c[4]||[]).forEach(function(t){const w=h.jw&&h.jw[t[0]];if(w){w.tab=1;w.hp=t[1];w.open=0;w.que=0}})});
  if(fora.size)S.zLimpa(function(i){return fora.has(i)});kJanT=.05;
  // os infectados vivos que estavam fora das casas, também os que já tinham passado da borda da parte montada do mapa (como
  // estavam); só os muito longe dela não voltam
  (G.zb||[]).forEach(function(q){const x=q[0]-kOx,z=q[1]-kOz;if(Math.abs(x)>H+46||Math.abs(z)>H+46)return;const i=S.addZombie(x,z,q[2],ST.Z_IDLE,false,!!q[4]);if(i>=0&&q[3])S.zsp[i]=q[3]});
  S.events.length=ev0}
