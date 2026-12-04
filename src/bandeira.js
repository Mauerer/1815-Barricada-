// ---------- bandeiras do 1º Regimento (Royal Scots), 3º batalhão, 1815: pintadas num canvas.
// kind 'regimental' = campo azul com a União no cantão (o "Regimental Colour"); 'rei' = a União inteira (o "King's Colour").
// x vai da tralha (lado da haste) para o batente; rev = o verso olhado de trás: o desenho fica espelhado (o cantão continua
// junto da haste), mas os letreiros e a cifra continuam legíveis, como nas bandeiras de verdade ("avers et revers identiques").
function paintColour(cv,kind,rev){const W=cv.width,H=cv.height,g=cv.getContext('2d'),U=W/1000;
  const X=function(f){return rev?W-f*W:f*W},Yp=function(f){return f*H};
  const BLUE='#263e6b',UB='#22357f',RED='#d8231b',WH='#f6f4ee',GOLD='#f1c232',GOLD2='#b8860b',DK='#2a1c08',GRN='#2f8a3c',GRN2='#1e5f2a';
  const FONT=function(px,it){return (it?'italic ':'')+'bold '+Math.round(px*U)+'px Georgia, "Times New Roman", serif'};
  g.save();g.lineJoin='round';g.lineCap='round';
  // ---- a União (Union Flag de 1801) num retângulo; o braço vermelho de S. Patrício é deslocado (contratrocado)
  function union(x0,y0,w,h,mir){g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();
    if(mir){g.translate(x0+w,y0);g.scale(-1,1)}else g.translate(x0,y0);
    const u=h/30,cx=w/2,cy=h/2;g.fillStyle=UB;g.fillRect(-1,-1,w+2,h+2);
    function band(ax,ay,bx,by,o1,o2,col){const dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy),nx=dy/l,ny=-dx/l,ex=dx/l*w,ey=dy/l*w;
      g.fillStyle=col;g.beginPath();g.moveTo(ax+nx*o1-ex,ay+ny*o1-ey);g.lineTo(bx+nx*o1+ex,by+ny*o1+ey);g.lineTo(bx+nx*o2+ex,by+ny*o2+ey);g.lineTo(ax+nx*o2-ex,ay+ny*o2-ey);g.closePath();g.fill()}
    band(0,0,w,h,-3*u,3*u,WH);band(0,h,w,0,-3*u,3*u,WH);
    [[0,0],[w,0],[w,h],[0,h]].forEach(function(k){const dx=k[0]-cx,dy=k[1]-cy,l=Math.hypot(dx,dy),nx=dy/l,ny=-dx/l,ex=dx/l*w*.6,ey=dy/l*w*.6;
      g.fillStyle=RED;g.beginPath();g.moveTo(cx,cy);g.lineTo(k[0]+ex,k[1]+ey);g.lineTo(k[0]+ex+nx*2*u,k[1]+ey+ny*2*u);g.lineTo(cx+nx*2*u,cy+ny*2*u);g.closePath();g.fill()});
    g.fillStyle=WH;g.fillRect(-1,cy-5*u,w+2,10*u);g.fillRect(cx-5*u,-1,10*u,h+2);
    g.fillStyle=RED;g.fillRect(-1,cy-3*u,w+2,6*u);g.fillRect(cx-3*u,-1,6*u,h+2);g.restore()}
  // ---- coroa imperial: barrete vermelho, arcos e aro dourados com pedras, arminho embaixo, orbe e cruz em cima
  function crown(x,y,s){g.save();g.translate(x,y);g.scale(s/100,s/100);g.lineWidth=3;g.strokeStyle=DK;
    g.fillStyle='#b3121a';g.beginPath();g.moveTo(-44,10);g.bezierCurveTo(-50,-46,50,-46,44,10);g.closePath();g.fill();
    g.fillStyle=GOLD;g.strokeStyle=GOLD2;g.lineWidth=7;
    [[-44,10,-46,-30,-6,-48],[44,10,46,-30,6,-48]].forEach(function(a){g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(a[2],a[3],a[4],a[5]);g.stroke()});
    g.beginPath();g.moveTo(0,10);g.lineTo(0,-50);g.stroke();
    // pérolas nos arcos
    g.fillStyle='#fffbe8';[[-40,-14],[-34,-30],[-22,-41],[22,-41],[34,-30],[40,-14],[0,-22],[0,-36]].forEach(function(p){g.beginPath();g.arc(p[0],p[1],3.6,0,7);g.fill()});
    // orbe e cruz
    g.fillStyle=GOLD;g.strokeStyle=DK;g.lineWidth=2;g.beginPath();g.arc(0,-56,9,0,7);g.fill();g.stroke();
    g.fillRect(-3.5,-82,7,22);g.fillRect(-10,-75,20,7);g.strokeRect(-3.5,-82,7,22);g.strokeRect(-10,-75,20,7);
    // aro com pedras e arminho
    g.fillStyle=GOLD;g.strokeStyle=DK;g.lineWidth=2.5;g.beginPath();g.rect(-48,6,96,16);g.fill();g.stroke();
    [['#c0161d',-32],['#1d6a2c',-12],['#1f3fa0',8],['#c0161d',28]].forEach(function(p){g.fillStyle=p[0];g.beginPath();g.ellipse(p[1]+2,14,5,4.5,0,0,7);g.fill()});
    g.fillStyle='#fbf7ee';g.beginPath();g.rect(-50,22,100,12);g.fill();g.stroke();
    g.fillStyle='#222';for(let i=-42;i<=42;i+=14){g.fillRect(i-1.5,25,3,6)}
    g.restore()}
  // ---- cifra real "GR" em letra cursiva dourada
  function cipher(x,y,s){g.save();g.translate(x,y);g.font=FONT(s,true);g.textAlign='center';g.textBaseline='middle';
    g.lineWidth=Math.max(2,s*U*.1);g.strokeStyle='#5a3a06';g.strokeText('GR',0,s*U*.04);g.fillStyle=GOLD;g.fillText('GR',0,s*U*.04);g.restore()}
  // ---- medalhão pequeno dos cantos: coroa, anel escuro com friso dourado e centro vermelho com a cifra
  function roundel(x,y,r){g.save();g.lineWidth=3*U;
    g.fillStyle='#1c2430';g.strokeStyle=GOLD;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();
    g.fillStyle='#b3121a';g.beginPath();g.arc(x,y,r*.74,0,7);g.fill();g.strokeStyle=GOLD2;g.stroke();
    cipher(x,y,r/U*.72);crown(x,y-r*1.22,r*1.08);g.restore()}
  // ---- fita (pergaminho) dourada com as pontas dobradas para trás e o letreiro escuro
  function scroll(x,y,w,h,text,arch){g.save();g.translate(x,y);const a=arch*h;
    // pontas
    [-1,1].forEach(function(s){g.fillStyle=GOLD2;g.strokeStyle=DK;g.lineWidth=2*U;g.beginPath();
      g.moveTo(s*w*.44,h*.1+a*.2);g.lineTo(s*w*.58,h*.35+a*.2);g.lineTo(s*w*.52,h*.62+a*.2);g.lineTo(s*w*.6,h*.95+a*.2);g.lineTo(s*w*.42,h*.82+a*.2);g.closePath();g.fill();g.stroke()});
    g.fillStyle=GOLD;g.strokeStyle=DK;g.lineWidth=2.5*U;g.beginPath();
    g.moveTo(-w/2,-h/2+a*.6);g.quadraticCurveTo(0,-h/2-a,w/2,-h/2+a*.6);g.lineTo(w/2,h/2+a*.6);g.quadraticCurveTo(0,h/2-a,-w/2,h/2+a*.6);g.closePath();g.fill();g.stroke();
    // letreiro acompanhando o arco
    g.fillStyle=DK;g.font=FONT(h/U*.62);g.textAlign='center';g.textBaseline='middle';const n=text.length,tw=g.measureText(text).width,sc=Math.min(1,w*.86/tw);
    let cx=-tw*sc/2;for(let i=0;i<n;i++){const cw=g.measureText(text[i]).width*sc,mx=cx+cw/2,t=mx/(w/2),yy=-a*(1-t*t)+a*.6*t*t,ang=Math.atan(2*a*t/(w/2)*.5);
      g.save();g.translate(mx,yy+h*.04);g.rotate(ang);g.scale(sc,1);g.fillText(text[i],0,0);g.restore();cx+=cw}
    g.restore()}
  // ---- folhinha
  function leaf(x,y,l,ang,col){g.save();g.translate(x,y);g.rotate(ang);g.fillStyle=col||GRN;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-l*.32,l,0);g.quadraticCurveTo(l*.5,l*.32,0,0);g.fill();g.restore()}
  function rose(x,y,r){g.save();g.translate(x,y);g.fillStyle='#f4dbe6';for(let i=0;i<5;i++){const a=i*Math.PI*2/5;g.beginPath();g.arc(Math.cos(a)*r*.5,Math.sin(a)*r*.5,r*.55,0,7);g.fill()}
    g.fillStyle='#d6336c';g.beginPath();g.arc(0,0,r*.5,0,7);g.fill();g.fillStyle='#fbe9f0';g.beginPath();g.arc(0,0,r*.32,0,7);g.fill();g.fillStyle=GOLD;g.beginPath();g.arc(0,0,r*.14,0,7);g.fill();g.restore()}
  function thistle(x,y,r,ang){g.save();g.translate(x,y);g.rotate(ang);g.fillStyle='#b0143c';g.beginPath();g.ellipse(0,-r*.55,r*.55,r*.6,0,0,7);g.fill();
    g.fillStyle='#e04a6a';g.fillRect(-r*.3,-r*1.05,r*.6,r*.3);g.fillStyle=GRN2;g.beginPath();g.ellipse(0,r*.12,r*.5,r*.42,0,0,7);g.fill();g.restore()}
  // ---- grinalda de rosas e cardos: dois ramos que nascem embaixo, cruzam e sobem pelos lados do medalhão
  function wreath(cx,cy,R){g.save();g.strokeStyle='#6b4a2a';g.lineWidth=3.2*U;
    [-1,1].forEach(function(s){const P=[];for(let i=0;i<=30;i++){const t=i/30,a=Math.PI*(.6-1.08*t),rr=R*(1+.1*Math.sin(Math.PI*t));P.push([cx+s*Math.cos(a)*rr*1.18+(-s)*R*.4*Math.pow(1-t,3),cy+Math.sin(a)*rr+R*.22*Math.pow(1-t,2)])}
      g.beginPath();g.moveTo(cx-s*R*.5,cy+R*1.3);P.forEach(function(p){g.lineTo(p[0],p[1])});g.stroke();
      P.forEach(function(p,i){if(i<2)return;const q=P[i-1],ang=Math.atan2(p[1]-q[1],p[0]-q[0]);
        if(i%2===0){leaf(p[0],p[1],R*.27,ang+s*.95,i%4?GRN:GRN2);leaf(p[0],p[1],R*.22,ang-s*1.05+Math.PI,GRN)}
        if(i%7===3)rose(p[0]+s*R*.15,p[1],R*.13);
        if(i%7===6)thistle(p[0]-s*R*.12,p[1],R*.12,ang+s*1.5);
        if(i%7===0&&i<29)thistle(p[0]+s*R*.16,p[1]-R*.04,R*.1,ang-s*.3)})});
    g.restore()}
  // ---- medalhão central: anel azul-escuro com o lema "NEMO ME IMPUNE LACESSIT", centro vermelho com a cifra, coroa em cima
  function badge(cx,cy,R){wreath(cx,cy-R*.05,R*1.45);
    g.save();g.lineWidth=4*U;g.fillStyle='#141c33';g.strokeStyle=GOLD;g.beginPath();g.arc(cx,cy,R,0,7);g.fill();g.stroke();
    g.fillStyle='#b3121a';g.beginPath();g.arc(cx,cy,R*.66,0,7);g.fill();g.lineWidth=3*U;g.stroke();
    // lema em volta, lido de fora, começando à esquerda embaixo e subindo
    const txt='NEMO ME IMPUNE LACESSIT';g.font=FONT(R/U*.21);g.fillStyle=GOLD;g.textAlign='center';g.textBaseline='middle';
    const span=Math.PI*1.66,a0=Math.PI*.67;for(let i=0;i<txt.length;i++){const a=a0+span*(i+.5)/txt.length;g.save();g.translate(cx+Math.cos(a)*R*.83,cy+Math.sin(a)*R*.83);g.rotate(a+Math.PI/2);g.fillText(txt[i],0,0);g.restore()}
    // fivela da jarreteira embaixo
    g.fillStyle=GOLD;g.fillRect(cx-R*.16,cy+R*.86,R*.32,R*.2);g.strokeStyle=DK;g.lineWidth=2*U;g.strokeRect(cx-R*.16,cy+R*.86,R*.32,R*.2);
    cipher(cx,cy,R/U*.62);crown(cx,cy-R*1.3,R*1.08);g.restore()}
  // ---- grinalda de louro com a esfinge sobre o pedestal e "EGYPT"
  function sphinx(cx,cy,R){g.save();
    for(let i=0;i<22;i++){const t=i/21,a=Math.PI*(.62+1.78*t)+Math.PI/2*0,ang=a+Math.PI/2;const px=cx+Math.cos(a+Math.PI/2)*R,py=cy+Math.sin(a+Math.PI/2)*R;
      if(t>.42&&t<.58)continue;leaf(px,py,R*.34,ang+.5,i%2?GRN:GRN2);leaf(px,py,R*.3,ang-.5+Math.PI,GRN)}
    g.font=FONT(R/U*.3);g.fillStyle=WH;g.textAlign='center';g.textBaseline='middle';const t2='EGYPT';
    for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.3;g.save();g.translate(cx+Math.cos(a)*R*.7,cy+Math.sin(a)*R*.7);g.rotate(a+Math.PI/2);g.fillText(t2[i],0,0);g.restore()}
    // pedestal e esfinge deitada (de perfil, olhando para a tralha no anverso)
    const s=R/100,d=rev?-1:1;g.translate(cx,cy+R*.12);g.scale(s*(rev?1:1),s);
    g.fillStyle=WH;g.strokeStyle='#3a3a3a';g.lineWidth=2.4;g.beginPath();g.rect(-52,8,104,16);g.fill();g.stroke();g.beginPath();g.rect(-44,24,88,10);g.fill();g.stroke();
    g.beginPath();g.moveTo(-40,8);g.lineTo(-40,-6);g.quadraticCurveTo(-30,-16,0,-14);g.lineTo(18,-14);g.lineTo(22,-36);g.quadraticCurveTo(30,-44,38,-36);g.lineTo(42,-12);g.lineTo(46,-6);g.lineTo(50,8);g.closePath();g.fill();g.stroke();
    g.beginPath();g.moveTo(30,-38);g.lineTo(30,-14);g.stroke();g.fillStyle='#3a3a3a';g.beginPath();g.arc(33,-30,2.2,0,7);g.fill();
    g.restore()}
  // ================= desenho
  g.fillStyle=kind==='rei'?UB:BLUE;g.fillRect(0,0,W,H);
  if(kind==='rei')union(0,0,W,H,rev);
  else{const cw=.31*W,ch=.31*H;union(rev?W-cw:0,0,cw,ch,rev);
    g.font=FONT(30);g.fillStyle='#e9e4d6';g.textAlign='center';g.textBaseline='middle';g.fillText('THIRD BATT',X(.155),Yp(.345));
    [[.92,.15],[.08,.875],[.92,.875]].forEach(function(p){roundel(X(p[0]),Yp(p[1]),.058*W)})}
  const bx=W/2,by=Yp(.47),R=.105*W;
  scroll(bx,Yp(.15),.36*W,.058*W,'1ST OR ROYALS',.22);
  badge(bx,by,R);
  scroll(bx,Yp(.745),.33*W,.052*W,'PENINSULA',-.18);
  sphinx(bx,Yp(.875),.085*W);
  g.restore();return cv}
