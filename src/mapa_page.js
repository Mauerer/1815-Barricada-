// ================= o mapa da campanha em escala real (marco B, primeiro passo) =================
// Mostra, na mesma régua (metros), a carta de Ferraris de 1777, o relevo, as vias e os edifícios de HOJE (só como régua
// de posição) e os cinco pontos da marcha, com a rota medida pela malha de caminhos. É a base para traçar o mapa de 1815.
(function(){const el=document.getElementById('mapa'),cv=document.getElementById('mp-cv'),cx=cv.getContext('2d'),info=document.getElementById('mp-info'),pf=document.getElementById('mp-prof');
  let W=null,img=null,imgOk=false,vx=0,vy=0,sc=.1,need=true,hill=null,raf=0;const lay={ferraris:1,relevo:0,vias:1,casas:0};
  const km=function(m){return (m/1000).toFixed(m<10000?1:0).replace('.',',')+' km'};
  function load(){if(W!==null)return;W=0;const x=new XMLHttpRequest();x.open('GET','mapa/mundo.json');x.onload=function(){try{W=JSON.parse(x.responseText)}catch(e){W=0;info.textContent='Não consegui ler os dados do mapa.';return}size();fit();mkHill();side();prof();need=true};
    x.onerror=function(){info.textContent='Não consegui carregar os dados do mapa (mapa/mundo.json).'};try{x.send()}catch(e){info.textContent='Não consegui carregar os dados do mapa.'}img=new Image();img.onload=function(){imgOk=true;need=true};img.src='mapa/ferraris.jpg'}
  function size(){const d=Math.min(2,window.devicePixelRatio||1),r=cv.getBoundingClientRect(),w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));if(cv.width!==w||cv.height!==h){const k=cv.width?w/cv.width:1;cv.width=w;cv.height=h;sc*=k}need=true}
  function fit(){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;W.pontos.forEach(function(p){x0=Math.min(x0,p.p[0]);x1=Math.max(x1,p.p[0]);y0=Math.min(y0,p.p[1]);y1=Math.max(y1,p.p[1])});vx=(x0+x1)/2;vy=(y0+y1)/2;sc=Math.min(cv.width/(x1-x0+1500),cv.height/(y1-y0+1500))}
  const SX=function(x){return (x-vx)*sc+cv.width/2},SY=function(y){return cv.height/2-(y-vy)*sc};
  // relevo: cor pela altitude e sombra do sol a noroeste
  function mkHill(){const R=W.relevo,c=document.createElement('canvas');c.width=R.nc;c.height=R.nr;const g=c.getContext('2d'),im=g.createImageData(R.nc,R.nr),z=function(i,j){return R.z2[Math.max(0,Math.min(R.nr-1,j))][Math.max(0,Math.min(R.nc-1,i))]/2};
    for(let j=0;j<R.nr;j++)for(let i=0;i<R.nc;i++){const t=(z(i,j)-R.min)/(R.max-R.min),dx=(z(i+1,j)-z(i-1,j))/120,dy=(z(i,j-1)-z(i,j+1))/120,sh=Math.max(.45,Math.min(1.35,1+(-dx+dy)*3.2)),o=(j*R.nc+i)*4;
      im.data[o]=(196+40*t)*sh*.92;im.data[o+1]=(188+22*t)*sh*.92;im.data[o+2]=(150-20*t)*sh*.92;im.data[o+3]=255}g.putImageData(im,0,0);hill=c}
  function line(p,close){cx.beginPath();for(let i=0;i<p.length;i+=2){const x=SX(p[i]),y=SY(p[i+1]);if(i)cx.lineTo(x,y);else cx.moveTo(x,y)}if(close)cx.closePath()}
  function label(t,x,y,f,col,al){cx.font=f;cx.textAlign=al||'center';cx.lineJoin='round';cx.lineWidth=Math.max(3,cv.width/360);cx.strokeStyle='#efe3c8e6';cx.strokeText(t,x,y);cx.fillStyle=col||'#2a1c10';cx.fillText(t,x,y)}
  function draw(){need=false;const w=cv.width,h=cv.height,u=w/420*(w>h?.62:1),B=W.bbox;cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.fillStyle='#d9caa6';cx.fillRect(0,0,w,h);if(!W)return;
    const rx=SX(B[0]),ry=SY(B[3]),rw=(B[2]-B[0])*sc,rh=(B[3]-B[1])*sc;cx.imageSmoothingEnabled=true;
    if(lay.relevo&&hill)cx.drawImage(hill,rx,ry,rw,rh);
    if(lay.ferraris&&imgOk){cx.globalAlpha=lay.relevo?.72:1;cx.drawImage(img,rx,ry,rw,rh);cx.globalAlpha=1}
    if(!lay.ferraris){cx.fillStyle='#6f8a4a55';W.mato.forEach(function(m){line(m.p,true);cx.fill()});cx.strokeStyle='#3d6f8a';cx.lineWidth=1.2*u;W.agua.forEach(function(a){line(a.p);cx.stroke()})}
    // grade de 1 km
    cx.strokeStyle='#2a1c1026';cx.lineWidth=1;cx.beginPath();for(let x=Math.ceil(B[0]/1000)*1000;x<B[2];x+=1000){cx.moveTo(SX(x),ry);cx.lineTo(SX(x),ry+rh)}for(let y=Math.ceil(B[1]/1000)*1000;y<B[3];y+=1000){cx.moveTo(rx,SY(y));cx.lineTo(rx+rw,SY(y))}cx.stroke();
    if(lay.casas&&sc>.05*u){cx.fillStyle='#2a1c10aa';const E=W.edificios,s=Math.max(1.5,9*sc);for(let i=0;i<E.length;i+=2){const x=SX(E[i]),y=SY(E[i+1]);if(x>-4&&x<w+4&&y>-4&&y<h+4)cx.fillRect(x-s/2,y-s/2,s,s)}}
    if(lay.vias){const ST=[['#8e1f1a',2.2,[6,5]],['#3a2412',2.4,null],['#4a3018',1.6,null],['#5a4028',1,null],['#5a4028',.8,[3,3]]];for(let c=4;c>=0;c--){if(c>=3&&sc<.06*u)continue;cx.strokeStyle=ST[c][0];cx.lineWidth=ST[c][1]*u;cx.setLineDash(ST[c][2]?ST[c][2].map(function(v){return v*u}):[]);cx.globalAlpha=lay.ferraris?.55:.9;cx.beginPath();
        W.vias.forEach(function(v){if(v.c!==c)return;const p=v.p;for(let i=0;i<p.length;i+=2){const x=SX(p[i]),y=SY(p[i+1]);if(i)cx.lineTo(x,y);else cx.moveTo(x,y)}});cx.stroke()}cx.setLineDash([]);cx.globalAlpha=1}
    // o tamanho do mapa atual do jogo, para comparar
    {const kp=window.kPos&&window.kPos();if(kp){const x=SX(kp[0]),y=SY(kp[1]),s=300*sc;cx.strokeStyle='#1c3a6e';cx.lineWidth=1.5*u;cx.setLineDash([4*u,3*u]);cx.strokeRect(x-s/2,y-s/2,s,s);cx.setLineDash([]);cx.beginPath();cx.arc(x,y,5*u,0,7);cx.fillStyle='#1c3a6e';cx.fill();cx.strokeStyle='#efe3c8';cx.lineWidth=1.5*u;cx.stroke();label('a companhia',x,y-9*u,'italic 600 '+Math.round(11*u)+'px Georgia,serif','#1c3a6e')}}
    // a rota
    cx.lineCap='round';cx.lineJoin='round';W.pernas.forEach(function(L){if(!L.p.length)return;line(L.p);cx.strokeStyle='#efe3c8';cx.lineWidth=6*u;cx.stroke();line(L.p);cx.strokeStyle='#b9362e';cx.lineWidth=3*u;cx.setLineDash([9*u,6*u]);cx.stroke();cx.setLineDash([]);
      const m=Math.floor(L.p.length/4)*2;label(km(L.m),SX(L.p[m]),SY(L.p[m+1])-7*u,'600 '+Math.round(11*u)+'px Georgia,serif','#7c1a16')});
    W.pontos.forEach(function(p){const x=SX(p.p[0]),y=SY(p.p[1]),r=11*u;cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle='#8e1f1a';cx.fill();cx.strokeStyle='#efe3c8';cx.lineWidth=2*u;cx.stroke();cx.fillStyle='#fff';cx.font='600 '+Math.round(11*u)+'px Georgia,serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(p.k,x,y+.5*u);cx.textBaseline='alphabetic';
      label(p.n,x,y-r-5*u,'600 '+Math.round(13*u)+'px Georgia,serif');if(sc>.07*u)label(p.cap,x,y+r+13*u,'italic '+Math.round(10.5*u)+'px Georgia,serif','#5a4630')});
    // escala e norte
    {const L=sc*1000>w*.5?250:1000,x=14*u,y=h-16*u;cx.fillStyle='#2a1c10';cx.fillRect(x,y,L*sc,3*u);cx.fillRect(x,y-4*u,1.5*u,10*u);cx.fillRect(x+L*sc-1.5*u,y-4*u,1.5*u,10*u);label(L===1000?'1 km':'250 m',x+L*sc/2,y-6*u,Math.round(11*u)+'px Georgia,serif');
      const nx=w-22*u,ny=h-22*u;cx.beginPath();cx.moveTo(nx,ny-16*u);cx.lineTo(nx-6*u,ny);cx.lineTo(nx,ny-4*u);cx.lineTo(nx+6*u,ny);cx.closePath();cx.fillStyle='#2a1c10';cx.fill();label('N',nx,ny+12*u,'600 '+Math.round(11*u)+'px Georgia,serif')}}
  function side(){const P=W.pontos;let s='<b>'+km(W.total)+'</b> pelos caminhos de hoje · cerca de <b>'+Math.round(W.total/4000*60)+' min</b> de marcha a 4 km/h<ol>';
    W.pernas.forEach(function(L,i){s+='<li><b>'+P[i].k+' → '+P[i+1].k+'</b> '+P[i].n+' a '+P[i+1].n+': '+km(L.m)+' <i>(em linha reta '+km(L.reta)+')</i></li>'});
    let acc=0;const go=P.slice(0,4).map(function(p,i){const b='<button type="button" data-s="'+acc+'">'+p.k+' · '+p.n+'</button>';acc+=W.pernas[i].m;return b}).join('');
    info.innerHTML=s+'</ol><p class="mp-go">Marchar a partir de: '+go+'</p><p>Altitudes: '+P.map(function(p){return p.k+' '+Math.round(p.alt)+' m'}).join(' · ')+'. A campanha já corre sobre este mapa, em escala real: as vias, os bosques e a água são os de hoje (as autoestradas ficam de fora); o traçado de 1815 sai da carta de Ferraris.</p>'}
  // perfil de altitude ao longo da rota
  function prof(){const d=Math.min(2,window.devicePixelRatio||1),r=pf.getBoundingClientRect();pf.width=Math.max(2,Math.round(r.width*d));pf.height=Math.max(2,Math.round(r.height*d));const g=pf.getContext('2d'),w=pf.width,h=pf.height,Q=W.perfil;let a0=1e9,a1=-1e9;Q.forEach(function(q){a0=Math.min(a0,q[1]);a1=Math.max(a1,q[1])});a0-=4;a1+=6;
    const X=function(m){return 6*d+m/W.total*(w-12*d)},Y=function(a){return h-14*d-(a-a0)/(a1-a0)*(h-30*d)};g.clearRect(0,0,w,h);g.beginPath();g.moveTo(X(0),h-14*d);Q.forEach(function(q){g.lineTo(X(q[0]),Y(q[1]))});g.lineTo(X(W.total),h-14*d);g.closePath();g.fillStyle='#8a755055';g.fill();
    g.beginPath();Q.forEach(function(q,i){if(i)g.lineTo(X(q[0]),Y(q[1]));else g.moveTo(X(q[0]),Y(q[1]))});g.strokeStyle='#5a4028';g.lineWidth=1.5*d;g.stroke();let m=0;g.font=Math.round(10*d)+'px Georgia,serif';g.textAlign='center';
    W.pontos.forEach(function(p,i){const x=X(m);g.fillStyle='#8e1f1a';g.fillRect(x-.75*d,10*d,1.5*d,h-24*d);g.fillText(p.k+' · '+Math.round(p.alt)+' m',Math.max(22*d,Math.min(w-24*d,x)),9*d);if(W.pernas[i])m+=W.pernas[i].m});g.fillStyle='#5a4630';g.textAlign='left';g.fillText(Math.round(a0)+' m',6*d,h-3*d);g.textAlign='right';g.fillText(km(W.total),w-6*d,h-3*d)}
  // arrastar move, dois dedos (ou a roda) aproximam
  const PT={};let pin=null;const pos=function(e){const r=cv.getBoundingClientRect(),k=cv.width/r.width;return [(e.clientX-r.left)*k,(e.clientY-r.top)*k]},zoom=function(f,px,py){const wx=(px-cv.width/2)/sc+vx,wy=(cv.height/2-py)/sc+vy,mn=Math.min(cv.width/(W.bbox[2]-W.bbox[0]),cv.height/(W.bbox[3]-W.bbox[1]))*.8;sc=Math.max(mn,Math.min(4,sc*f));vx=wx-(px-cv.width/2)/sc;vy=wy-(cv.height/2-py)/sc;need=true};
  cv.addEventListener('pointerdown',function(e){if(!W)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}PT[e.pointerId]=pos(e);const k=Object.keys(PT);if(k.length===2){const a=PT[k[0]],b=PT[k[1]];pin=Math.hypot(a[0]-b[0],a[1]-b[1])||1}});
  cv.addEventListener('pointermove',function(e){const o=PT[e.pointerId];if(!o||!W)return;const p=pos(e),k=Object.keys(PT);if(k.length>=2&&pin){PT[e.pointerId]=p;const a=PT[k[0]],b=PT[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1])||1;zoom(d/pin,(a[0]+b[0])/2,(a[1]+b[1])/2);pin=d}else{vx-=(p[0]-o[0])/sc;vy+=(p[1]-o[1])/sc;PT[e.pointerId]=p;need=true}});
  ['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(e){delete PT[e.pointerId];if(Object.keys(PT).length<2)pin=null})});
  cv.addEventListener('wheel',function(e){if(!W)return;e.preventDefault();const p=pos(e);zoom(Math.exp(-e.deltaY*.0015),p[0],p[1])},{passive:false});
  info.addEventListener('click',function(e){const b=e.target.closest('button[data-s]');if(b&&window.kMarchar)window.kMarchar(+b.dataset.s)});
  document.getElementById('mp-lay').addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;const k=b.dataset.l;if(k==='enq'){if(W){fit();need=true}return}lay[k]=lay[k]?0:1;b.setAttribute('aria-pressed',lay[k]?'true':'false');need=true});
  document.getElementById('mp-volta').addEventListener('click',function(){location.hash='#menu'});
  function tick(){raf=0;if(el.hidden)return;if(need&&W)draw();raf=requestAnimationFrame(tick)}
  window.mapaShow=function(on){el.hidden=!on;if(!on)return;load();if(W){size();prof()}need=true;if(!raf)raf=requestAnimationFrame(tick)};
  window.addEventListener('resize',function(){if(!el.hidden&&W){size();prof()}});window.mapaDbg=function(){return W?{total:W.total,sc:sc,vx:vx,vy:vy,img:imgOk,w:cv.width,h:cv.height}:null};
})();
