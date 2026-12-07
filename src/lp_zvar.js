// ================= INFECTADOS: VARIANTES =================
// Além do infectado de casaca vermelha, doze outros: um soldado francês e um prussiano (uniformes de 1812-15) e dez civis
// (cinco homens e cinco mulheres) com roupa e cabelo da época. A receita é a das fardas: cada peça é uma casca sobre as faces
// do corpo (garment), pintada por regiões; saias, abas e aventais são panos pendurados da cintura (hang), com peso nos
// quadris e nos joelhos; chapéus e cabelos vão presos à cabeça. Tudo sujo, rasgado e manchado de sangue.
const ZVARS=[{id:'frances',nome:'Soldado francês'},{id:'prussiano',nome:'Soldado prussiano'},
  // v66: a linha francesa de 1815 e o batalhão Lützow, das pranchas de Alexis Cabaret (mont-saint-jean.com)
  {id:'frances_sgt',nome:'Sargento francês'},{id:'lutzow',nome:'Mosqueteiro prussiano'},{id:'lutzow_uffz',nome:'Unteroffizier prussiano'},{id:'lavrador',nome:'Lavrador'},{id:'cavalheiro',nome:'Cavalheiro'},{id:'ferreiro',nome:'Ferreiro'},
  {id:'padre',nome:'Padre'},{id:'dorminhoco',nome:'Homem de camisolão'},
  {id:'carroceiro',nome:'Carroceiro'},
  {id:'camponesa',nome:'Camponesa',fem:1},{id:'dama',nome:'Dama',fem:1},{id:'criada',nome:'Criada',fem:1},{id:'freira',nome:'Freira',fem:1},{id:'vivandeira',nome:'Vivandeira',fem:1},
  {id:'lavadeira',nome:'Lavadeira',fem:1},
  // v79: a guarnição de Hougoumont: o 95º de Fuzileiros (Rifles) e a Royal Regiment of Artillery, das pranchas de Alexis Cabaret
  {id:'rifle95',nome:'Fuzileiro do 95º'},{id:'rifle95_sgt',nome:'Sargento do 95º'},{id:'rifle95_ten',nome:'Tenente do 95º'},{id:'artilharia',nome:'Artilheiro'},{id:'artilharia_sgt',nome:'Sargento de artilharia'},{id:'artilharia_cap',nome:'Capitão de artilharia'}];
// ---------- paletas: as cores de roupa de cada civil. Tudo tinta natural da época, já desbotada pelo uso: linho cru ou
// alvejado, lã pisoada, anil (azuis), garança (vermelhos e ruivos), lírio-dos-tintureiros e gualda (amarelos e verdes,
// quando misturados com anil), casca de nogueira (castanhos) e preto de sumagre. A primeira é a original de cada um.
// O cabelo também varia. No jogo cada infectado sorteia uma; na vitrine, o botão "Roupa" passa de uma para a outra.
const ZPAL={
  // v66: o francês: pompom da companhia (1ª verde-escuro, 2ª celeste, 3ª aurora, 4ª violeta), placa (águia de 1812 ou losango
  // de 1810) ou a capa de pano cinzento na barretina (cv); cab = as duas divisas do caporal. v67: o capote bege saiu (o jogador
  // quer os franceses só de casaca azul); a barretina coberta virou a variante: 5 e 6, cabo de verde e soldado de aurora
  frances:[{pom:0x5b8fd0,pl:'aguia',hr:'castanho'},{pom:0x5b8fd0,cv:1,hr:'preto'},{pom:0x2e5a2e,pl:'losango',lg:1,hr:'loiroEscuro'},{pom:0xe8862e,pl:'aguia',hr:'preto'},{pom:0x8e5a9e,cv:1,hr:'castanho'},
    {pom:0x2e5a2e,cv:1,cab:1,hr:'loiroEscuro'},{pom:0xe8862e,cv:1,hr:'castanho'}],
  frances_sgt:[{pom:0x5b8fd0,pl:'aguia',hr:'preto'}],
  // o prussiano de Lützow: mochila (pk) ou capote enrolado a tiracolo (rl); barretina na capa (capa), boné (mutze) ou descoberta (nua)
  lutzow:[{pk:1,hd:'capa',hr:'loiro'},{rl:1,lg:1,hd:'capa',hr:'castanho'},{pk:1,hd:'mutze',hr:'loiroEscuro'}],
  lutzow_uffz:[{rl:1,hd:'nua',hr:'loiro'}],
  // v79: o 95º: calça verde (0, 3) ou cinza (1, 4), cabo (2, 3), corneteiro (5, de calça cinza); o tenente de calça cinza.
  // A artilharia: barretina descoberta (0, 2) ou na capa de oleado preto (1, 3); cabo (2, 3)
  rifle95:[{hr:'castanho'},{cinza:1,hr:'preto'},{cab:1,hr:'loiroEscuro'},{cab:1,hr:'ruivo'},{cinza:1,lg:1,hr:'castanho'},{bug:1,cinza:1,hr:'loiro'}],
  rifle95_sgt:[{hr:'preto'}],rifle95_ten:[{cinza:1,hr:'castanho'}],
  artilharia:[{hr:'castanho'},{cv:1,bt:1,hr:'loiroEscuro'},{cab:1,bt:1,hr:'preto'},{cab:1,cv:1,hr:'ruivo'}],
  artilharia_sgt:[{hr:'castanho'},{cv:1,hr:'preto'}],artilharia_cap:[{hr:'castanho'}],
  lavrador:[{sh:0xd9d2bf,wc:0x6c4b2e,br:0x5d5338,st:0x8b94a1,nk:0xa23b2e,ht:0x4c3b2a,hr:'castanho'},
    {sh:0xe0dccd,wc:0x7a3a26,br:0x3e3a34,st:0xd4cdbb,nk:0x34466e,ht:0x2a2724,hr:'loiro'},
    {sh:0xcdc5ae,wc:0x46523a,br:0x8a7a5a,st:0x6e6a62,nk:0xb08a3a,ht:0x5e564a,hr:'preto'},
    {sh:0xd6cfbb,wc:0x4b5466,br:0x4e3b2a,st:0x5a6a86,nk:0xdcd6c6,ht:0x3a2d22,hr:'ruivoEscuro'}],
  cavalheiro:[{co:0x2c4a39,wc:0xcdb67c,pt:0xcfc3a2,ht:0x25252a,hb:0x15151a,hr:'loiroEscuro'},
    {co:0x263050,wc:0xd9d3c4,pt:0xc6b07a,ht:0x25252a,hb:0x15151a,hr:'castanho'},
    {co:0x4a3426,wc:0x8e3a2c,pt:0x8a8679,ht:0x5a4636,hb:0x2a2018,hr:'preto'},
    {co:0x4b2733,wc:0xc9a84e,pt:0xd6d0c0,ht:0x25252a,hb:0x15151a,hr:'ruivoEscuro'},
    {co:0x24242a,wc:0xa8a49a,pt:0x5c5852,ht:0x25252a,hb:0x15151a,hr:'loiro'}],
  ferreiro:[{sh:0xb9b3a3,ap:0x80582f,tr:0x413c37,hr:'preto'},{sh:0xc9b8a0,ap:0x6a4527,tr:0x3a4258,hr:'castanho'},
    {sh:0x9ea4aa,ap:0x8f6a3e,tr:0x5a4a36,hr:'loiroEscuro'},{sh:0xd0c9b6,ap:0x5e4632,tr:0x2e2c2a,hr:'ruivo'}],
  padre:[{hr:0x8d8a84},{hr:'castanho'},{hr:'preto'}],
  dorminhoco:[{ns:0xdcd6c6,cp:0xd6d0c0,ts:0xa33a30,hr:0x8d8a84},{ns:0xe4e0d4,cp:0x8a2e26,ts:0xe2ded2,hr:'castanho'},
    {ns:0xcfc6b0,cp:0x3a4a70,ts:0x2c3858,hr:'preto'},{ns:0xc8cac6,cp:0xe0dccd,ts:0x2a3f86,hr:'loiroEscuro'}],
  carroceiro:[{sm:0x3c5585,tr:0x3e3b37,nk:0xa23b2e,ht:0x252322,hr:'castanho'},{sm:0x5d7096,tr:0x5a4632,nk:0xdcd6c6,ht:0x4c3b2a,hr:'loiroEscuro'},
    {sm:0xcfc6ae,tr:0x30384c,nk:0xa23b2e,ht:0x5e564a,hr:'ruivo'},{sm:0x5a6470,tr:0x2e2c2a,nk:0xb08a3a,ht:0x252322,hr:'preto'}],
  camponesa:[{bd:0x7c2f2b,sk:0x47557b,sk2:0x39446a,ap:0xcfc8b4,hr:'castanho'},{bd:0x2c3550,sk:0x7a3a2c,sk2:0x6a3226,ap:0xd8d2c0,hr:'loiro'},
    {bd:0x4a3424,sk:0x3c4a70,sk2:0xcdc4ac,ap:0x6d7ea0,hr:'ruivo'},{bd:0x3d4a33,sk:0x8a6a3a,sk2:0x7a5c30,ap:0xcfc8b4,hr:'preto'},
    {bd:0x262428,sk:0x5e5a50,sk2:0x524e46,ap:0x5d6c8a,hr:'loiroEscuro'}],
  dama:[{dr:0xaebfd2,dr2:0x9dafc4,sa:0x9c4a62,hr:'preto'},{dr:0xe2ded2,dr2:0xd6d1c3,sa:0x3a4f7a,hr:'castanho'},
    {dr:0xd8cc9c,dr2:0xcbbf8e,sa:0x3d5a3a,hr:'loiro'},{dr:0xd4b0aa,dr2:0xc8a49e,sa:0x5a2a36,hr:'ruivoEscuro'},{dr:0xb4a8c4,dr2:0xa89cb8,sa:0x2a2830,hr:'loiroEscuro'}],
  criada:[{dr:0x3f5140,dr2:0x35453a,hr:'ruivo'},{dr:0x4e3a2a,dr2:0x43311f,hr:'castanho'},{dr:0x2e3650,dr2:0x262d44,hr:'loiro'},
    {dr:0x55524c,dr2:0x4a4742,hr:'preto'},{dr:0x4a3040,dr2:0x3f2836,hr:'loiroEscuro'}],
  freira:[{hb:0x1e1d22,hb2:0x28272c,vl:0x1e1d22},{hb:0x4a3a2c,hb2:0x413326,vl:0x1e1d22},{hb:0x66645e,hb2:0x5c5a55,vl:0x1e1d22}],
  vivandeira:[{co:0x23346e,fc:0xa8322b,sk:0xa8322b,hr:'castanho'},{co:0x2f4a32,fc:0xa8322b,sk:0x2a3a6a,hr:'loiroEscuro'},{co:0x23346e,fc:0xd8d0bc,sk:0x5a4632,hr:'preto'}],
  lavadeira:[{ca:0x8a3a30,sk:0x3c4a70,sk2:0xcfc6b0,ap:0xd3ccb9,sc:0xe0dbcc,hr:'castanho'},{ca:0x3a4a6a,sk:0x8a3a30,sk2:0xd0c8b2,ap:0xcfc8b4,sc:0xa8402e,hr:'loiro'},
    {ca:0x6a5a3e,sk:0x5a4a3a,sk2:0xb8ab8e,ap:0x6d7ea0,sc:0xb8923e,hr:'ruivo'},{ca:0x4a5a3a,sk:0x4a4a4a,sk2:0xc8c0a8,ap:0xd3ccb9,sc:0x3a4f7a,hr:'preto'}]};
// cor suja e apagada (o pano de quem morreu há dias)
const zdirt=(h,k)=>{const c=typeof h==='number'?HEX(h):h,g=(c[0]+c[1]+c[2])/3;k=k||.8;return [(c[0]*.82+g*.18)*k+.022,(c[1]*.82+g*.18)*k+.03,(c[2]*.82+g*.18)*k+.02]};
// v65: a mesma roupa em gente viva (civis, milicianos, o francês ferido): só gasta do uso, sem a sujeira da morte
const vdirt=(h,k)=>{const c=typeof h==='number'?HEX(h):h,g=(c[0]+c[1]+c[2])/3;k=k?Math.min(1,k*1.12):.93;return [(c[0]*.92+g*.08)*k+.008,(c[1]*.92+g*.08)*k+.01,(c[2]*.92+g*.08)*k+.006]};
function dressZ(M,vn,opt){LASTX={};const V=ZVARS.find(v=>v.id===vn)||ZVARS[0],FEM=!!V.fem,info=vinfo(M),ysL=M.ref.ysL,nB=M.P.length/3,VIVO=!!(opt&&opt.vivo),D=VIVO?vdirt:zdirt;vn=V.id;
  const PL=ZPAL[vn]||[{}],Q=PL[(((opt&&opt.cor)|0)%PL.length+PL.length)%PL.length],HC=k=>typeof k==='number'?k:HAIR_COLORS[k];
  const armT=p=>{const k=p[0]>0?'L':'R';return dot(sub(p,J['sh'+k]),J['dir'+k])},isArm=p=>Math.abs(p[0])>.21&&armT(p)>.1;
  const bodyTris=[];for(let f=0;f<nB;f++){const t=M.T[f];if((t.part==='torso'||t.part==='leg')&&!t.cap)bodyTris.push([M.P[3*f],M.P[3*f+1],M.P[3*f+2]])}
  const WH=D(0xe8e3d4),BK=D(0x1c1c20,.9),BR=D(0xc9a04a,.9),SHOE=D(0x3a2a1e),WOUND=PAL.wound;
  const sec=c=>Math.min(7,Math.floor(Math.abs(Math.atan2(c[0],c[2]+.003))/(Math.PI/8)));
  const H=list=>VIVO?null:c=>list.some(h=>Math.hypot(c[0]-h[0],c[1]-h[1],c[2]-h[2])<h[3]);
  const wUp=y=>y<.94?wb(B.root,1):y<1.08?wb(B.root,1-sm(.94,1.08,y),B.torso,sm(.94,1.08,y)):wb(B.torso,1);
  // ---------- cascas
  const bust=p=>FEM&&p[2]>0?.027*Math.exp(-(Math.pow(Math.abs(p[0])-.075,2)+Math.pow(p[1]-1.275,2))/.0026):0;
  // de cima: tronco da faixa i0 à i1, ombros (fan) e mangas até a face sl (torn: [lado, até onde] = a manga rasgada)
  const upper=(name,o)=>garment(M,info,{name,band:o.band,
    sel:(t,c)=>{if(t.cap)return false;if(o.holes&&o.holes(c))return false;if(o.skip&&o.skip(t,c))return false;
      if(t.part==='torso')return t.i>=o.i0&&(o.i1===undefined||t.i<=o.i1);if(t.part==='neckfan')return o.fan!==false;
      if(t.part==='arm'){const sl=o.torn&&t.side===o.torn[0]?o.torn[1]:o.sl;return sl!==undefined&&t.i<=sl&&(o.sl0===undefined||t.i>=o.sl0)}return false},
    off:p=>{if(isArm(p)){const t=armT(p);return (o.offA||.013)+(o.puff?o.puff(t):0)+(t>.445&&o.cuff?.008:0)}let f=o.off||.014;if(p[1]<.99)f+=.007*sm(.99,.93,p[1]);return f+bust(p)},
    col:o.col});
  // de baixo: bacia (até a faixa iw do tronco) e pernas até a altura y1
  const lower=(name,o)=>garment(M,info,{name,sel:t=>!t.cap&&((t.part==='torso'&&t.i<=o.iw)||(t.part==='leg'&&ysL[t.i+1]>=o.y1)),off:p=>p[1]>.8?(o.offW||.011):p[1]>.5?.015:o.boca&&p[1]<.26?.013+(.26-p[1])*.1:.012,col:o.col});
  const hose=(name,y0,col,off)=>garment(M,info,{name,sel:t=>t.part==='leg'&&(t.cap||ysL[t.i]<=y0||ysL[t.i+1]<y0),off:()=>off||.012,col:()=>col,band:off>.015});
  const shoes=col=>garment(M,info,{name:'sapato',sel:t=>t.part==='foot',off:()=>.015,col:()=>col,band:false});
  // a boca da calça: um canudo curto em volta do tornozelo, mais largo embaixo, que cobre o calcanhar e o peito do pé
  const calcaLonga=(iw,col,o)=>{const t=lower('calca',Object.assign({iw:iw,y1:0,col:()=>col,boca:1},o||{})),c2=col.map(v=>v*.93);
    for(const sd of [1,-1]){let cx=0,cz=0,n=0,r=0;const T=[];for(let f=0;f<nB;f++){if(M.T[f].part!=='leg')continue;for(let k=0;k<3;k++){const q=M.P[3*f+k];if(q[0]*sd>0&&q[1]<.1&&q[1]>.08)T.push(q)}}
      if(!T.length)continue;for(const q of T){cx+=q[0];cz+=q[2]}cx/=T.length;cz/=T.length;for(const q of T)r=Math.max(r,Math.hypot(q[0]-cx,q[2]-cz));
      const w=wb(sd>0?B.kneeL:B.kneeR,1),R=(y,g,gz,dz)=>{const A=[];for(let k=0;k<8;k++){const th=Math.PI/8+2*Math.PI*k/8;A.push([cx+Math.cos(th)*(r+g),y,cz+dz+Math.sin(th)*(r+gz)])}return A};
      M.tag={g:'calca'};M.tube([R(.14,.028,.028,0),R(.088,.034,.04,.008),R(.036,.038,.058,.022)],[w,w,w],c2,null,null)}return t};
  const neck=(name,i1,col,off,sel)=>garment(M,info,{name,sel:(t,c)=>t.part==='neck'&&t.i<=i1&&!t.cap&&(!sel||sel(c)),off:()=>off||.015,col:()=>col});
  // ---------- pano pendurado: colunas por ângulo (graus a partir da frente; + = o lado esquerdo dele), linhas por altura
  const AX=-.01,rc=new Map();
  const rAt=(deg,y)=>{const k=deg.toFixed(2)+'_'+y.toFixed(3);if(rc.has(k))return rc.get(k);const th=deg*Math.PI/180+.0011,d=[Math.sin(th),0,Math.cos(th)],h=ray(bodyTris,add([0,y,AX],mul(d,.7)),mul(d,-1)),r=h?Math.hypot(h.p[0],h.p[2]-AX):0;rc.set(k,r);return r};
  const SAIAS=[],aperta=deg=>{const q=Math.abs(Math.sin(deg*Math.PI/180));return 1-.85*Math.max(0,Math.min(1,(q-.34)/.36))};
  const saiaEm=(deg,y)=>{let ex=0;const dn=((deg+180)%360+360)%360-180;for(const q of SAIAS){if(y>q.y0+.02||y<q.y1-.02)continue;const f=v=>typeof v==='function'?v(y):v,A=f(q.a0),Bq=f(q.a1);if(!q.closed&&(dn<Math.min(A,Bq)-5||dn>Math.max(A,Bq)+5))continue;
      const t=Math.max(0,Math.min(1,(q.y0-y)/(q.y0-q.y1)));ex=Math.max(ex,(q.gap===undefined?.013:q.gap)+(q.th||.009)+(q.flare?q.flare(t,dn)*(q.lados?aperta(dn):1):0))}return ex};
  const hang=o=>{SAIAS.push(o);const R=o.nr,NC=o.nc,rows=[],fn=v=>typeof v==='function'?v:()=>v,a0=fn(o.a0),a1=fn(o.a1),ncol=o.closed?NC:NC-1,O=[],I=[],Wt=[],DG=[];
    for(let r=0;r<R;r++)rows.push(o.y0+(o.y1-o.y0)*r/(R-1));
    rows.forEach((y,r)=>{const t=r/(R-1),Or=[],Ir=[],Dr=[],Wr=[];
      for(let c=0;c<NC;c++){const u=o.closed?c/NC:c/(NC-1),deg=a0(y)+(a1(y)-a0(y))*u,th=deg*Math.PI/180,d=[Math.sin(th),0,Math.cos(th)];
        let m=rAt(deg,y);{const m0=m;for(let yy=o.y0;yy>y+1e-6;yy-=.03)m=Math.max(m,rAt(deg,yy));if(o.lados)m=m0+(m-m0)*aperta(deg)}
        const rad=m+(o.gap===undefined?.013:o.gap)+(o.flare?o.flare(t,deg)*(o.lados?aperta(deg):1):0),p=add([0,y,AX],mul(d,rad));
        Ir.push(p);Or.push(add(p,mul(d,o.th||.009)));Dr.push(d);Wr.push(o.w(y,deg))}
      O.push(Or);I.push(Ir);DG.push(Dr);Wt.push(Wr)});
    M.tag={g:o.name};const cut=o.cut||(()=>false),isCut=(r,c)=>r<R&&cut(r,o.closed?(c+NC)%NC:c);
    for(let r=0;r<R-1;r++)for(let c=0;c<ncol;c++){if(isCut(r+1,c))continue;const c2=(c+1)%NC,ax=[0,(rows[r]+rows[r+1])/2,AX],far=add(ax,mul(DG[r][c],1.5));
      const col=o.col(r,c,(c+.5)/ncol,(r+.5)/(R-1)),ci=o.colIn?o.colIn(r,c):col;
      const A=O[r][c],Bq=O[r+1][c],Cq=O[r+1][c2],Dq=O[r][c2],a=I[r][c],b=I[r+1][c],cc=I[r+1][c2],dd=I[r][c2],wA=Wt[r][c],wB=Wt[r+1][c],wC=Wt[r+1][c2],wD=Wt[r][c2];
      M.tri(A,Bq,Cq,wA,wB,wC,col,ax);M.tri(A,Cq,Dq,wA,wC,wD,col,ax);M.tri(a,b,cc,wA,wB,wC,ci,far);M.tri(a,cc,dd,wA,wC,wD,ci,far);
      if(r===R-2||isCut(r+2,c)){const m=add(lerp(a,dd,.5),[0,.04,0]);M.tri(Bq,b,cc,wB,wB,wC,ci,m);M.tri(Bq,cc,Cq,wB,wC,wC,ci,m)}
      [[c,c-1,0],[c2,c+1,1]].forEach(([k,nb,e])=>{const edge=(!o.closed&&(e?c===ncol-1:c===0))||((o.closed||(nb>=0&&nb<ncol))&&isCut(r+1,nb));if(!edge)return;const m=lerp(a,dd,.5);
        M.tri(O[r][k],I[r][k],I[r+1][k],Wt[r][k],Wt[r][k],Wt[r+1][k],ci,m);M.tri(O[r][k],I[r+1][k],O[r+1][k],Wt[r][k],Wt[r+1][k],Wt[r+1][k],ci,m)})}};
  // pesos: a saia acompanha as coxas (cada lado a sua) e, mais embaixo, as canelas; as abas, só um pouco as coxas
  const wSkirt=(kf,kg)=>(y,deg)=>{if(y>=.93)return wUp(y);const f=kf*sm(.93,.62,y),g=kg*sm(.56,.3,y),wL=.5+.5*Math.max(-1,Math.min(1,Math.sin(deg*Math.PI/180)*1.7));
    return wb(B.root,1-f,B.hipL,f*wL*(1-g),B.kneeL,f*wL*g,B.hipR,f*(1-wL)*(1-g),B.kneeR,f*(1-wL)*g)};
  const wTail=(y,deg)=>{const f=sm(.94,.68,y)*.5;return f>0?wb(B.root,1-f,deg>0?B.hipL:B.hipR,f):wUp(y)};
  const tails=(y0,y1,nr,col,turn,rag)=>{for(const s of [1,-1])hang({name:'abas',y0,y1,nr,nc:5,a0:s*177.5,a1:y=>s*(92+62*Math.pow((y0-y)/(y0-y1),.85)),w:wTail,
    col:(r,c)=>c===3&&r>0&&turn?turn:col,colIn:()=>col,cut:(r,c)=>rag&&r>=nr-2&&prng(17+c*11+r*5+(s>0?70:0))()<.4})};
  // ---------- correias, rolos e botões colados no pano
  const proj=(tris,x,y,from)=>{x+=.0013;const o=from==='f'?[x,y,.6]:from==='b'?[x,y,-.6]:[x,2,y],d=from==='f'?[0,0,-1]:from==='b'?[0,0,1]:[0,-1,0];return ray(tris,o,d)};
  const lin=(a,b,n,f)=>{const L=[];for(let i=0;i<=n;i++)L.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,f]);return L};
  // a tiracolo: do ombro (s = +1 o esquerdo) ao quadril oposto, pela frente, e de volta pelas costas
  // A volta é inteira: passa por cima do ombro (raios em leque no plano do ombro) e contorna o quadril de lado (raios em
  // leque à altura do quadril), para a correia não sumir entre a frente e as costas
  let LOOP_XS=.112;   // v72: a correia passa pelo ombro mais perto da gola, onde a manga não a cobre quando o braço se mexe
  const loop=(s,xs,yh)=>{xs=xs||LOOP_XS;yh=yh||1.0;const R=Math.PI/180,L=[],sh=a=>{const c=Math.cos(a*R),n=Math.sin(a*R);return {o:[s*xs,1.3+.5*n,.5*c],d:[0,-n,-c]}},
      hp=a=>{const c=Math.cos(a*R),n=Math.sin(a*R);return {o:[-s*.6*n,yh,AX+.6*c],d:[s*n,0,-c]}};
    for(const a of [90,66,44])L.push(sh(a));                                    // do alto do ombro para a frente
    const f0=[s*xs,1.385],f1=[-s*.07,yh+.03];for(let i=1;i<=7;i++)L.push([f0[0]+(f1[0]-f0[0])*i/8,f0[1]+(f1[1]-f0[1])*i/8,'f']);   // a diagonal da frente
    for(const a of [40,64,90,116,140])L.push(hp(a));                               // a volta do quadril
    for(let i=1;i<=7;i++)L.push([f1[0]+(f0[0]-f1[0])*i/8,f1[1]+(f0[1]-f1[1])*i/8,'b']);          // a diagonal das costas
    for(const a of [136,114,90])L.push(sh(a));return L};
  // v72: no alto do peito, nas costas e por cima do ombro a manga cobre o tronco: ali a correia vai sobre o pano de fora (a
  // manga, quando ela está mais para fora), e não sobre o tronco, onde sumia debaixo dela
  const strap=(tris,list,wd,th,col,fat)=>{const tAll=tris;tris=tris.filter(t=>!t[3]||t[3].part!=='arm');const P=[],N=[],wm=new Map();
    for(const q of list){const at=T=>Array.isArray(q)?proj(T,q[0],q[1],q[2]):ray(T,q.o,q.d);let h=at(tris);
      if(tAll.length!==tris.length&&(!h||h.p[1]>1.2)){const h2=at(tAll);if(h2&&h2.p[1]>1.2&&(!h||h2.t<h.t-.0015))h=h2}
      if(h){P.push(h.p);N.push(h.n);wm.set(h.p,h.w||wUp(h.p[1]))}}
    if(P.length<2)return;M.tag={g:'correia'};if(!fat)return ribbon(M,P,N,wd,th,col,p=>wm.get(p));
    const secs=P.map((p,i)=>{const T=nrm(sub(P[Math.min(i+1,P.length-1)],P[Math.max(i-1,0)])),u=nrm(crs(N[i],T));return {c:add(p,mul(N[i],th*.75)),u,v:nrm(crs(T,u)),a:wd/2,b:th}});
    sloft(M,secs,6,i=>wm.get(P[i]),col)};
  const btn=(tris,x,y,col,r)=>{const h=proj(tris,x,y,'f');if(!h)return;const n=h.n,u=nrm(crs([0,1,0],n)),v=crs(n,u);M.tag={g:'botao'};
    sloft(M,[{c:add(h.p,mul(n,.004)),u,v,a:r,b:r},{c:add(h.p,mul(n,.0078)),u,v,a:r*.7,b:r*.7}],6,h.w||wb(B.torso,1),col)};
  // remendo colado no pano: uma grade (x, y) projetada de frente (ou de trás) sobre o pano e levantada 'lift'. O contorno é o
  // da função x(y) = [esquerda, direita], e não o dos triângulos da malha: plastrões, peitilhos e cruzes saem de borda limpa
  const patch=(tris,o)=>{tris=tris.filter(t=>!t[3]||t[3].part!=='arm');const ny=o.ny,nx=o.nx,G=[],sg=o.from==='b'?1:-1;M.tag={g:o.name||'vivo'};
    for(let j=0;j<=ny;j++){const y=o.y0+(o.y1-o.y0)*j/ny,xr=o.x(y),R=[];for(let i=0;i<=nx;i++){const x=xr[0]+(xr[1]-xr[0])*i/nx,h=proj(tris,x,y,o.from||'f');R.push(h?{p:add(h.p,mul(h.n,o.lift||.004)),w:h.w||wUp(h.p[1])}:null)}G.push(R)}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=G[j][i],b=G[j][i+1],c=G[j+1][i+1],d=G[j+1][i];if(!a||!b||!c||!d)continue;const col=o.col((i+.5)/nx,(j+.5)/ny),ref=add(avg([a.p,b.p,c.p,d.p]),[0,0,sg*.3]);
      M.tri(a.p,b.p,c.p,a.w,b.w,c.w,col,ref);M.tri(a.p,c.p,d.p,a.w,c.w,d.w,col,ref)}};
  // ponto no quadril: a 'deg' graus da frente, na altura y, afastado 'e' do corpo; e a base (para fora, tangente)
  const hipAt=(deg,y,e)=>{const th=deg*Math.PI/180,d=[Math.sin(th),0,Math.cos(th)];let m=0;for(let yy=y-.06;yy<=y+.061;yy+=.03)m=Math.max(m,rAt(deg,+yy.toFixed(3)));e+=Math.max(0,saiaEm(deg,y)-.011);return {p:add([0,y,AX],mul(d,m+e)),d,t:[Math.cos(th),0,-Math.sin(th)]}};
  // caixa pendurada no quadril (patrona, bornal): meia largura, meia altura, meia espessura
  const hipBox=(deg,y,hw,hh,hd,col,e)=>{const q=hipAt(deg,y,(e||.016)+hd);M.tag={g:'bolsa'};box(M,q.p,mul(q.t,hw),[0,hh,0],mul(q.d,hd),col,wUp(y));return q};
  // ---------- cabeça: cabelo e chapéus
  const hv=headVerts(M),hy=hv.map(p=>p[1]),top=Math.max(...hy),bot=Math.min(...hy),HH=top-bot,yb=bot+.6*HH,upv=hv.filter(p=>p[1]>yb-.01),
    rx=Math.max(...upv.map(p=>Math.abs(p[0])))+.013,hz0=Math.min(...upv.map(p=>p[2])),hz1=Math.max(...upv.map(p=>p[2])),zc=(hz0+hz1)/2,rz=(hz1-hz0)/2+.013,wH=wb(B.head,1),hc=avg(hv);
  const HR=(y,g,N,dz,tilt)=>{const R=[];for(let k=0;k<N;k++){const th=Math.PI/2+2*Math.PI*k/N;R.push([Math.cos(th)*(rx+g),y+(tilt||0)*Math.sin(th),zc+(dz||0)+Math.sin(th)*(rz+g)])}return R};
  const hair=(style,hex,hat)=>{const c=D(hex,.86),n0=M.P.length;
    for(let f=0;f<nB;f++){const t=M.T[f];if(t.part!=='head')continue;const q=avg([M.P[3*f],M.P[3*f+1],M.P[3*f+2]]);if((q[2]<hc[2]+.012&&q[1]>hc[1]-.055)||q[1]>hc[1]+.075)M.C[3*f]=M.C[3*f+1]=M.C[3*f+2]=c}
    hairMesh(M,M,style,!!hat);for(let i=n0;i<M.P.length;i+=3){const k=M.C[i][0];M.C[i]=M.C[i+1]=M.C[i+2]=[c[0]*k,c[1]*k,c[2]*k]}return c};
  const brim=(y,n,th0,th1,wd,droop,col)=>{const In=[],Out=[],e=[0,-.006,0],up=[0,y+1,zc],dn=[0,y-1,zc],F=v=>typeof v==='function'?v:()=>v;wd=F(wd);droop=F(droop);
    for(let k=0;k<=n;k++){const th=th0+(th1-th0)*k/n,w=wd(th),cy=Math.cos(th),sy=Math.sin(th);In.push([cy*(rx+.004),y,zc+sy*(rz+.004)]);Out.push([cy*(rx+.004+w),y-droop(th),zc+sy*(rz+.004+w)])}
    for(let k=0;k<n;k++){const a=In[k],b=Out[k],c=Out[k+1],d=In[k+1],a2=add(a,e),b2=add(b,e),c2=add(c,e),d2=add(d,e),mid=avg([a,b,c,d]);
      M.tri(a,b,c,wH,wH,wH,col,dn);M.tri(a,c,d,wH,wH,wH,col,dn);M.tri(a2,b2,c2,wH,wH,wH,col,up);M.tri(a2,c2,d2,wH,wH,wH,col,up);M.tri(b,c,c2,wH,wH,wH,col,mid);M.tri(b,c2,b2,wH,wH,wH,col,mid)}};
  const shako=o=>{M.tag={g:'chapeu'};const N=12,yT=yb+o.h,gz=y=>y<yb+.02?.008:.008+(o.flare-.008)*(y-yb-.02)/(o.h-.032);
    const rings=[HR(yb-.006,.006,N),HR(yb+.02,.008,N),HR(yT-.012,o.flare,N),HR(yT,o.flare+.003,N)];M.tube(rings,rings.map(()=>wH),o.col,null,[0,yT-.007,zc]);
    if(o.band)M.tube([HR(yb-.007,.0095,N),HR(yb+.016,.011,N)],[wH,wH],o.band,null,null);
    brim(yb-.003,6,Math.PI/2-1.15,Math.PI/2+1.15,th=>.06*Math.pow(Math.max(0,Math.cos((th-Math.PI/2)/1.15*Math.PI/2)),.6),th=>.022*Math.pow(Math.max(0,Math.cos((th-Math.PI/2)/1.15*Math.PI/2)),.6),BK);
    const F=(x,y,e)=>[x,y,zc+(rz+gz(y))*Math.sqrt(Math.max(0,1-x*x/((rx+gz(y))*(rx+gz(y)))))+e];
    if(o.plate){const c=F(0,yb+.085,.006),L=[F(0,yb+.143,.004),F(.045,yb+.085,.004),F(0,yb+.03,.004),F(-.045,yb+.085,.004)];for(let i=0;i<4;i++)M.tri(c,L[i],L[(i+1)%4],wH,wH,wH,o.plate,hc)}
    if(o.cock){const y=yT-.032,disc=(r,e,col)=>{const c=F(0,y,e+.001),P=[];for(let k=0;k<8;k++){const a=2*Math.PI*k/8,x=Math.cos(a)*r,yy=y+Math.sin(a)*r;P.push(F(x,yy,e))}for(let k=0;k<8;k++)M.tri(c,P[k],P[(k+1)%8],wH,wH,wH,col,hc)};
      disc(.021,.004,D(0xe6e1d4,.9));disc(.014,.0055,D(0xb5312b,.9));disc(.007,.007,D(0x2a3f86,.9))}
    if(o.pom)blob(M,[0,yT+.026,zc+rz*.8],[.025,.028,.025],6,4,o.pom,wH);
    // v79: a barretina britânica: o penacho (o tufo verde do 95º, o branco da artilharia) no alto da frente, a corneta de caça
    // (o distintivo do 95º) e a cocarda preta; a capa de oleado (cv) cobre tudo
    if(o.plume){blob(M,[0,yT+.045,zc+rz*.88],[.014,.046,.014],6,4,o.plume,wH);blob(M,[0,yT+.008,zc+rz*.9],[.011,.012,.011],6,4,o.plume,wH)}
    if(o.horn){const c=F(0,yb+.085,.007);blob(M,c,[.026,.016,.005],6,4,o.horn,wH);blob(M,F(.026,yb+.1,.007),[.008,.008,.004],6,4,o.horn,wH)}
    if(o.cockB){const y=yT-.03,c=F(-.05,y,.005);blob(M,c,[.014,.014,.004],6,4,D(0x121214,.95),wH)}
    // v81: a barretina do 95º como na prancha: a cocarda preta no alto da frente, o tufo verde alto que sai dela, a corneta de caça
    // de metal branco no meio e, no sargento, no corneteiro e no oficial, os cordões em festão com as borlas do lado direito dele
    if(o.cockC){const y=yT-.03,c=F(0,y,.0068),P=[];for(let k=0;k<8;k++){const a=2*Math.PI*k/8;P.push(F(Math.cos(a)*.018,y+Math.sin(a)*.018,.0052))}for(let k=0;k<8;k++)M.tri(c,P[k],P[(k+1)%8],wH,wH,wH,o.cockC,hc)}
    if(o.tuft){const h=o.tuft.h||.1,r=o.tuft.r||.019,z=zc+(rz+o.flare)*.9;blob(M,[0,yT+h*.5-.006,z],[r,h*.56,r],7,5,o.tuft.col,wH);blob(M,[0,yT-.006,z+.003],[r*.6,.013,r*.6],6,3,o.tuft.col2||o.tuft.col,wH)}
    if(o.hornS){const y0=yb+.092,r0=.02,q=(a,r)=>F(Math.cos(a)*r,y0+Math.sin(a)*r*.92,.0064),A0=Math.PI-.5,A1=2*Math.PI+.55,n=7;
      for(let k=0;k<n;k++){const a=A0+(A1-A0)*k/n,b=A0+(A1-A0)*(k+1)/n,wa=.003+.0042*k/n,w2=.003+.0042*(k+1)/n,p0=q(a,r0-wa),p1=q(a,r0+wa),p2=q(b,r0+w2),p3=q(b,r0-w2);M.tri(p0,p1,p2,wH,wH,wH,o.hornS,hc);M.tri(p0,p2,p3,wH,wH,wH,o.hornS,hc)}
      const kn=F(0,y0+r0+.012,.0064),e0=q(A0,r0),e1=q(A1,r0);for(const e of [e0,e1]){const a=[e[0],e[1],e[2]],b=[kn[0],kn[1],kn[2]];M.tri(a,[a[0]+.004,a[1],a[2]],b,wH,wH,wH,o.hornS,hc);M.tri([a[0]+.004,a[1],a[2]],[b[0]+.004,b[1],b[2]],b,wH,wH,wH,o.hornS,hc)}}
    if(o.cord){const xm=(rx+gz(yT-.05))*.92,ya=yT-.034,qd=(x0,y0,x1,y1,wd)=>{const a=F(x0,y0-wd,.0058),b=F(x0,y0+wd,.0058),c=F(x1,y1+wd,.0058),d=F(x1,y1-wd,.0058);M.tri(a,b,c,wH,wH,wH,o.cord,hc);M.tri(a,c,d,wH,wH,wH,o.cord,hc)};
      for(const dr of [.036,.064]){const n=8;for(let k=0;k<n;k++){const u0=-1+2*k/n,u1=-1+2*(k+1)/n;qd(u0*xm,ya-dr*(1-u0*u0),u1*xm,ya-dr*(1-u1*u1),.0042)}}
      for(const [dz,dy] of [[.018,-.05],[.036,-.082]])blob(M,[-(rx+o.flare*.5+.012),ya+dy,zc+dz],[.0085,.018,.0085],6,4,o.cord,wH)}
    // v66: a cocarda prussiana (branca com o miolo preto), no alto da frente, e a jugular de couro preto
    if(o.cockP){const y=yT-.034,disc=(r,e,col)=>{const c=F(0,y,e+.001),P=[];for(let k=0;k<8;k++){const a=2*Math.PI*k/8;P.push(F(Math.cos(a)*r,y+Math.sin(a)*r,e))}for(let k=0;k<8;k++)M.tri(c,P[k],P[(k+1)%8],wH,wH,wH,col,hc)};
      disc(.02,.004,D(0xe6e1d4,.9));disc(.012,.0055,D(0x18181a,.95))}
    // placa de 1812: a águia sobre o crescente (soubassement), em latão
    if(o.eagle){const E=[[0,.026],[.03,.03],[.047,.046],[.04,.066],[.021,.07],[.05,.112],[.026,.098],[.014,.128],[0,.142]],L=E.concat(E.slice(1,-1).reverse().map(q=>[-q[0],q[1]])),c=F(0,yb+.082,.0075);
      for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length];M.tri(c,F(a[0],yb+a[1],.0045),F(b[0],yb+b[1],.0045),wH,wH,wH,o.eagle,hc)}}
    // jugulares de escamas de latão presas por cima da pala, com as rosetas dos lados
    if(o.jug){const n=8,a=1.32,P=[];for(let k=0;k<=n;k++){const th=Math.PI/2-a+2*a*k/n,g=.0125,x=Math.cos(th)*(rx+g),z=zc+Math.sin(th)*(rz+g);P.push([[x,yb+.004,z],[x,yb+.024,z]])}
      for(let k=0;k<n;k++){M.tri(P[k][0],P[k+1][0],P[k+1][1],wH,wH,wH,o.jug,[0,yb,zc]);M.tri(P[k][0],P[k+1][1],P[k][1],wH,wH,wH,o.jug,[0,yb,zc])}
      for(const s of [1,-1])blob(M,[s*(rx+.012),yb+.016,zc+.012],[.006,.014,.014],6,4,o.jug,wH)}
    // pompom-lentilha da companhia
    if(o.lent)blob(M,[0,yT+.02,zc+(rz+o.flare)*.86],[.027,.027,.012],8,4,o.lent,wH);
    if(o.rim)M.tube([HR(yT-.022,o.flare+.002,N),HR(yT+.001,o.flare+.0055,N)],[wH,wH],o.rim,null,null)};
  const topHat=(col,bandC)=>{M.tag={g:'chapeu'};const N=12,rings=[HR(yb-.004,.004,N),HR(yb+.055,-.001,N),HR(yb+.16,.013,N)];M.tube(rings,rings.map(()=>wH),col,null,[0,yb+.154,zc]);
    M.tube([HR(yb-.003,.0075,N),HR(yb+.024,.0055,N)],[wH,wH],bandC,null,null);
    brim(yb-.003,12,0,2*Math.PI,th=>.04+.014*Math.abs(Math.sin(th)),th=>-.02*Math.cos(th)*Math.cos(th)+.008*Math.sin(th)*Math.sin(th),col)};
  const feltHat=(col,flat)=>{M.tag={g:'chapeu'};const N=10,rings=[HR(yb-.004,.004,N),HR(yb+.06,.004,N),HR(yb+.106,-.012,N)];M.tube(rings,rings.map(()=>wH),col,null,[0,yb+.126,zc]);
    if(flat)brim(yb-.003,12,0,2*Math.PI,flat,th=>-.012*Math.cos(th)*Math.cos(th),col);else brim(yb-.003,12,0,2*Math.PI,th=>.085+.008*Math.sin(th*2+1),th=>.022+.014*Math.sin(th*3+.5),col)};
  // barrete de dormir: um cone mole que tomba para o lado, com a borla na ponta
  const nightCap=(col,col2)=>{M.tag={g:'chapeu'};M.tube([HR(yb-.012,.012,10),HR(yb+.02,.013,10)],[wH,wH],col2,null,null);
    const P=[[0,yb+.015,zc],[0,yb+.07,zc-.005],[.025,yb+.13,zc-.012],[.075,yb+.165,zc-.02],[.125,yb+.14,zc-.024],[.15,yb+.085,zc-.026]],R=[[rx+.011,rz+.011],[rx*.93,rz*.93],[rx*.62,rz*.62],[.036,.036],[.022,.022],[.012,.012]];
    pathLoft(M,P,i=>R[i],8,wH,col,[0,0,1]);blob(M,[.152,yb+.062,zc-.026],[.021,.023,.021],6,4,col2,wH)};
  // véu: touca justa e o pano caindo pelas costas
  const veil=(col,yEnd)=>{M.tag={g:'chapeu'};const N=10,R=[HR(yb+.004,.017,N,-.008,.022),HR(yb+.06,.03,N,-.028,.012),HR(yb+.108,.004,N,-.034,0)];M.tube(R,[wH,wH,wH],col,null,[0,yb+.134,zc-.034]);tresses(col,yEnd,.03,1.5)};
  const mobCap=(col,frill)=>{M.tag={g:'chapeu'};const N=10,R=[HR(yb-.016,.03,N,-.012,.024),HR(yb+.0,.011,N,-.012,.024),HR(yb+.05,.032,N,-.03,.012),HR(yb+.1,.0,N,-.036,0)];
    M.tube([R[0],R[1]],[wH,wH],frill,null,null);M.tube([R[1],R[2],R[3]],[wH,wH,wH],col,null,[0,yb+.128,zc-.034])};
  // cabelo solto caindo pelas costas (até yEnd), com as pontas desiguais; em cima segue a cabeça, embaixo as costas
  const tresses=(c,yEnd,g,ar)=>{g=g||.018;ar=ar||1.3;M.tag={g:'cabelo'};const NC=8,ROW=[yb-.03,1.5,1.45,1.4,1.34,yEnd],O=[],I=[],W=[],dk=[c[0]*.62,c[1]*.62,c[2]*.62],back=bodyTris.filter(t=>t[0][1]>1.05);
    ROW.forEach((y0,r)=>{const Or=[],Ir=[],Wr=[];for(let k=0;k<NC;k++){const th=-Math.PI/2-ar+2*ar*k/(NC-1),e=r===ROW.length-1?(k%2?.035:-.02)+(k%3?0:.03):0,y=y0+e,t=r/(ROW.length-1);
        let x=Math.cos(th)*(rx+g)*(1+.12*t),z=zc+Math.sin(th)*(rz+g+.002);if(y<1.5){const h=ray(back,[x,y,-.6],[0,0,1]);if(h)z=Math.min(z,h.p[2]-.03)}
        const d=nrm([Math.cos(th)*.5,0,-1]);Or.push([x,y,z]);Ir.push([x-d[0]*.012,y,z-d[2]*.012]);const kh=sm(1.38,1.5,y);Wr.push(wb(B.head,kh,B.torso,1-kh))}O.push(Or);I.push(Ir);W.push(Wr)});
    for(let r=0;r<ROW.length-1;r++)for(let k=0;k<NC-1;k++){const ref=[0,(ROW[r]+ROW[r+1])/2,.2],far=[0,ROW[r],-1],sh=.85+.15*((r+k)%2),cc=[c[0]*sh,c[1]*sh,c[2]*sh];
      M.tri(O[r][k],O[r+1][k],O[r+1][k+1],W[r][k],W[r+1][k],W[r+1][k+1],cc,ref);M.tri(O[r][k],O[r+1][k+1],O[r][k+1],W[r][k],W[r+1][k+1],W[r][k+1],cc,ref);
      M.tri(I[r][k],I[r+1][k],I[r+1][k+1],W[r][k],W[r+1][k],W[r+1][k+1],dk,far);M.tri(I[r][k],I[r+1][k+1],I[r][k+1],W[r][k],W[r+1][k+1],W[r][k+1],dk,far);
      if(r===ROW.length-2){M.tri(O[r+1][k],I[r+1][k],I[r+1][k+1],W[r+1][k],W[r+1][k],W[r+1][k+1],dk,[0,ROW[r],-.1]);M.tri(O[r+1][k],I[r+1][k+1],O[r+1][k+1],W[r+1][k],W[r+1][k+1],W[r+1][k+1],dk,[0,ROW[r],-.1])}
      for(const kk of [0,NC-1])if(k===kk||k+1===kk){const m=avg([O[r][k],O[r+1][k+1],I[r][k],I[r+1][k+1]]);M.tri(O[r][kk],I[r][kk],I[r+1][kk],W[r][kk],W[r][kk],W[r+1][kk],dk,m);M.tri(O[r][kk],I[r+1][kk],O[r+1][kk],W[r][kk],W[r+1][kk],W[r+1][kk],dk,m)}}};
  // v66: mochila de couro de bezerro nas costas (por cima da casaca), com o capote enrolado em cima se vier a cor dele
  const mochila=(tris,PKc,RLc)=>{const h=proj(tris,0,1.25,'b'),zb=h?h.p[2]:-.15,pz=zb-.003,PD=.092,PY=1.235,PW=.142,PH=.132,X=[1,0,0],Yv=[0,1,0],Zv=[0,0,1],wT=wb(B.torso,1);M.tag={g:'mochila'};
    sloft(M,[[0,.9],[.006,1],[PD-.006,1],[PD,.92]].map(([dz,k])=>({c:[0,PY,pz-dz],u:X,v:Yv,a:PW*k,b:PH*k,n:7})),16,wT,PKc);
    if(RLc){const ry=PY+PH+.038,rz=pz-PD/2,rl=.148,R=[[-rl,0],[-rl+.006,.034],[-.1,.044],[0,.046],[.1,.044],[rl-.006,.034],[rl,0]];sloft(M,R.map(([x,r])=>({c:[x,ry,rz],u:Yv,v:Zv,a:r,b:r*.86})),10,wT,RLc,{capA:false,capB:false})}};
  // boné de quartel (Feldmütze): faixa justa, copa mole um pouco mais larga, e a cocarda na frente da faixa
  const mutze=(band,crown,ck)=>{M.tag={g:'chapeu'};const N=12;M.tube([HR(yb-.01,.008,N),HR(yb+.03,.009,N)],[wH,wH],band,null,null);
    M.tube([HR(yb+.03,.012,N),HR(yb+.062,.03,N,-.004,.004),HR(yb+.1,.037,N,-.014,.012),HR(yb+.128,.004,N,-.024,.02),HR(yb+.14,-.04,N,-.03,.02)],[wH,wH,wH,wH,wH],crown,null,[.006,yb+.146,zc-.034]);
    if(ck){const y=yb+.012,z=zc+rz+.012;blob(M,[0,y,z],[.011,.011,.004],8,3,ck[0],wH);blob(M,[0,y,z+.003],[.006,.006,.003],6,3,ck[1],wH)}};
  let holes=null,stains=[[0,1.36,.1,.05]];
  // =====================================================================================================================
  if(vn==='frances'||vn==='frances_capote'||vn==='frances_sgt'){
    // v66: a infantaria de linha francesa de 1815, como na prancha: habit-veste azul de 1812 com o plastrão branco debruado de
    // vermelho, gola e canhões vermelhos, platinas azuis debruadas, calça branca e polainas cinzentas abaixo do joelho; ou o
    // capote gris-bege até a barriga da perna, trespassado; duas bandoleiras brancas em cruz, a patrona preta atrás do quadril
    // direito, a baioneta (o sargento, também o sabre-briquet) no esquerdo, a mochila de couro de bezerro com o capote enrolado
    // em cima; barretina com a águia de 1812 ou o losango de 1810, a cocarda tricolor, as jugulares de latão e o pompom da
    // companhia, ou dentro da capa de pano cinzento. O sargento leva a divisa dourada no antebraço; o caporal, duas
    const CAP=vn==='frances_capote',SGT=vn==='frances_sgt',BL=D(0x2a3378),RD=D(0xb81c18),GA=D(0x82836f),BEG=D(0xbab183),BEG2=D(0x9c9468),GT=D(0xd9a232,.98),
      LE=D(0x2a2a2e),CALF=D(0x8a6646,.9),POM=D(Q.pom||0x5b8fd0,.95),TRC=D(Q.tr||0xe0dbd0);
    holes=H(CAP?[[-.1,1.18,.1,.045]]:[[-.12,1.3,-.09,.05],[.165,1.12,.02,.04]]);
    const stripe=(t,c)=>t.part==='arm'&&((SGT&&t.i===8)||(Q.cab&&(t.i===7||t.i===9)));
    let coat,trou;
    if(CAP){coat=upper('capote',{i0:2,sl:10,torn:VIVO?undefined:[1,7],holes,cuff:1,offA:.016,col:t=>stripe(t)?GT:BEG});neck('gola',1,BEG,.021);
      for(let i=0;i<6;i++){const y=1.0+i*.066;for(const sd of [1,-1])btn(coat,sd*(.048+.022*sm(1.0,1.36,y)),y,BR,.0058)}
      for(const sd of [1,-1])strap(coat,[.088,.12,.152,.184].map(x=>[sd*x,-.012,'t']),.04,.006,BEG);
      hang({name:'aba',closed:true,lados:1,y0:1.03,y1:.34,nr:9,nc:14,a0:-180,a1:180,flare:t=>.02+.075*t,w:wSkirt(.93,.85),col:(r,c)=>c===0||c===13?BEG2:BEG,colIn:()=>BEG2,cut:(r,c)=>!VIVO&&r===8&&(c===4||c===9)});
      trou=lower('calca',{iw:3,y1:.12,col:()=>TRC});hose('polaina',.12,GA,.019);shoes(BK)}
    else{coat=upper('coat',{i0:3,sl:10,torn:VIVO?undefined:[-1,6],holes,cuff:1,col:t=>t.part==='arm'&&t.i>=10?RD:stripe(t)?GT:BL});
      neck('gola',0,RD,.017);{const LG=SGT||!!Q.lg;trou=LG?calcaLonga(3,WH):lower('calca',{iw:3,y1:.4,col:()=>WH});if(!LG)hose('polaina',.4,GA,.02);shoes(BK)}
      tails(1.03,.77,6,BL,WH,!VIVO);
      const lw=y=>y>1.36?.112-(y-1.36)*.95:.058+(y-1.05)*.174;
      patch(coat,{name:'plastrao',y0:1.045,y1:1.405,ny:18,nx:14,lift:.0056,x:y=>[-lw(y),lw(y)],col:()=>WH});
      for(const sd of [1,-1])strap(coat,[0,1,2,3,4,5,6,7,8].map(i=>{const y=1.04+.37*i/8;return [sd*(lw(y)+.004),y,'f']}),.011,.0078,RD);
      strap(coat,lin([-.066,1.039],[.066,1.039],4,'f'),.011,.0078,RD);
      for(let i=0;i<7;i++){const y=1.072+i*.046;for(const sd of [1,-1])btn(coat,sd*(lw(y)-.017),y,BR,.0062)}
      for(const sd of [1,-1]){const L=[.088,.12,.152,.184].map(x=>[sd*x,-.012,'t']);strap(coat,L,.042,.004,RD);strap(coat,L,.027,.0065,BL)}}
    const all=coat.concat(trou);strap(all,loop(1),.038,.0095,WH);strap(all,loop(-1),.038,.0095,WH);
    hipBox(-150,.965,.072,.052,.026,BK);
    // a baioneta na bainha (e o sabre-briquet do sargento, com o punho de latão) no quadril esquerdo
    {const a=hipAt(118,.99,.022),b2=hipAt(121,.6,.03);M.tag={g:'bolsa'};cylinder(M,a.p,b2.p,.011,6,D(0x2b2019),wb(B.root,1),.007);
      if(SGT){const a2=hipAt(104,1.0,.034),b3=hipAt(110,.62,.05),up=nrm(sub(a2.p,b3.p)),wR=wb(B.root,1);cylinder(M,a2.p,b3.p,.015,6,D(0x241b15),wR,.01);cylinder(M,a2.p,add(a2.p,mul(up,.1)),.012,6,BR,wR,.014)}}
    if(VIVO)mochila(coat,CALF,CAP?null:BEG);
    if(Q.cv)shako({h:.19,flare:.016,col:D(0x4a4a48),pom:POM});
    else shako({h:.19,flare:.016,col:BK,band:LE,rim:LE,eagle:Q.pl==='losango'?null:BR,plate:Q.pl==='losango'?BR:null,cock:1,jug:BR,pom:POM});
    hair('curto',HC(Q.hr||'preto'),true);stains.push([.04,1.22,.12,.04])}
  // v66: o batalhão do corpo de Lützow (25º de Infantaria, 1815), como na prancha: litewka preta trespassada até o joelho,
  // canhões debruados de vermelho, botões de latão; calça escura com polainas cinzentas; correame de couro castanho em cruz
  // com a tira do peito, a mochila de bezerro preto (ou o capote cinza enrolado a tiracolo), a patrona atrás e o bornal de pão
  // no quadril esquerdo; barretina na capa de oleado cinza-escuro, ou o boné preto de faixa vermelha. O Unteroffizier tem a
  // barretina descoberta com a cocarda, o cinturão de fivela de latão e o sabre curto
  else if(vn==='lutzow'||vn==='lutzow_uffz'){const UF=vn==='lutzow_uffz',LI=D(0x2b2b2e,.95),LI2=D(0x252528,.95),PIP=D(0xb52a2a),TR=D(0x2c2c2e,.95),GS=D(0x5c6062),
      BRw=D(0x4e3022),ROLL=D(0x85857a),CV=D(0x3a3a3a),BKs=D(0x18181a,.98),BAG=D(0x9a9890);
    holes=H([[.13,1.2,-.1,.045],[-.15,1.05,.05,.04]]);
    const coat=upper('litewka',{i0:2,sl:10,torn:VIVO?undefined:[1,7],holes,cuff:1,offA:.015,col:t=>t.part==='arm'?(t.i===9?PIP:t.i>=10?LI2:LI):LI});neck('gola',1,LI,.02);
    for(let i=0;i<6;i++){const y=1.0+i*.066;for(const sd of [1,-1])btn(coat,sd*(.046+.024*sm(1.0,1.36,y)),y,BR,.0056)}
    for(const sd of [1,-1])strap(coat,[.088,.12,.152,.184].map(x=>[sd*x,-.012,'t']),.04,.006,LI);
    hang({name:'aba',closed:true,lados:1,y0:1.03,y1:.5,nr:7,nc:14,a0:-180,a1:180,flare:t=>.018+.05*t,w:wSkirt(.93,.85),col:(r,c)=>c===0||c===13?LI2:LI,colIn:()=>D(0x1c1c1e),cut:(r,c)=>!VIVO&&r===6&&(c===3||c===10)});
    const LG=UF||!!Q.lg,trou=LG?calcaLonga(2,TR):lower('calca',{iw:2,y1:.13,col:()=>TR,boca:1});if(!LG)hose('polaina',.13,GS,.018);shoes(BKs);const all=coat.concat(trou);
    strap(all,loop(1),.032,.0045,BRw);strap(all,loop(-1),.032,.0045,BRw);strap(coat,lin([-.115,1.3],[.115,1.3],6,'f'),.016,.004,BRw);
    if(Q.rl||UF)strap(all,loop(1,.122,1.03),.07,.034,ROLL,true);
    if(UF){strap(all,lin([-.17,1.0],[.17,1.0],10,'f'),.026,.005,BRw);M.tag={g:'botao'};const q=proj(coat,0,1.0,'f');if(q)box(M,add(q.p,mul(q.n,.008)),[.016,0,0],[0,.012,0],mul(q.n,.004),BR,wUp(1.0));
      const a2=hipAt(104,1.0,.034),b3=hipAt(110,.62,.05),up=nrm(sub(a2.p,b3.p)),wR=wb(B.root,1);M.tag={g:'bolsa'};cylinder(M,a2.p,b3.p,.015,6,D(0x241b15),wR,.01);cylinder(M,a2.p,add(a2.p,mul(up,.1)),.012,6,BR,wR,.014)}
    hipBox(-150,.95,.074,.052,.027,BKs);hipBox(128,.9,.06,.066,.018,BAG);
    if(VIVO&&Q.pk)mochila(coat,D(0x2a2522,.95),null);
    if(Q.hd==='mutze')mutze(D(0xc0262a),BKs,[D(0xe6e1d4,.9),BKs]);
    else if(Q.hd==='nua'||UF)shako({h:.19,flare:.012,col:BKs,cockP:1});
    else{shako({h:.2,flare:.02,col:CV});blob(M,[0,yb+.212,zc+rz*.72],[.019,.015,.019],6,4,CV,wH)}
    {const nH=M.P.length;hair('curto',HC(Q.hr||'loiro'),true);if(Q.hd==='mutze')for(let i=nH;i<M.P.length;i++){const q=M.P[i];if(q[1]>yb+.015){q[0]*=.84;q[2]=zc+(q[2]-zc)*.84;if(q[1]>yb+.07)q[1]=yb+.07+(q[1]-yb-.07)*.25}}}stains.push([.05,1.2,.12,.04])}
  // v81: o 95º DE FUZILEIROS (Rifles), 1815, refeito pela prancha de Alexis Cabaret: jaqueta verde curta, gola e canhões pretos
  // debruados de branco, três fileiras de botões de metal branco, platinas pretas com o rolo; a bandoleira preta da patrona, a alça
  // branca do bornal e a correia do cantil azul em cruz com ela, o cinturão preto de fecho de serpente com o sabre-baioneta (bainha
  // preta, punho e ponteira de latão) à esquerda; calça verde ou cinza, polainas pretas até a barriga da perna; barretina com a
  // cocarda preta, o tufo verde alto e a corneta de caça de metal branco; mochila cinza com o capote enrolado. O sargento: faixa
  // carmesim, três divisas brancas no braço direito e cordões verdes na barretina; o cabo, duas divisas; o corneteiro: gola,
  // canhões e rolos vermelhos, cordões verdes e a corneta de latão; o tenente: dólmã de alamares pretos com três fileiras de
  // botões de prata, bandoleira com o apito, faixa carmesim de borlas, luvas brancas, calça cinza, e o sabre e a pistola (peças à parte)
  else if(vn==='rifle95'||vn==='rifle95_sgt'||vn==='rifle95_ten'){const SGT=vn==='rifle95_sgt',TEN=vn==='rifle95_ten',BUG=!!Q.bug,GR=D(0x275532),GR2=D(0x244f2f),
      BKf=D(0x161618,.95),PIP=D(0xe6e2d4),SIL=D(0xc9ccd0,.95),RD=D(0xb02a24),CRIM=D(0x9a1c2e),GREY=D(0x8e9092),TRc=Q.cinza?GREY:GR2,HAV=D(0xd9d4c4),CANT=D(0x3c5ca6),CSTR=D(0x6a4a30),
      PACK=D(0x5c5e60,.95),ROLL=D(0x8a8c8e),TUFT=D(0x2f6a34),CORD=D(0x3a7a3e),FAC=BUG?RD:BKf;
    holes=H([[.12,1.22,-.1,.045],[-.14,1.06,.06,.04]]);
    const coat=upper('jaqueta',{i0:3,sl:10,torn:VIVO?undefined:[1,6],holes,cuff:1,col:t=>t.part==='arm'&&t.i>=10?FAC:GR});
    const gola=neck('gola',0,FAC,.017),LG=TEN||!!Q.lg,trou=LG?calcaLonga(3,TRc):lower('calca',{iw:3,y1:.31,col:()=>TRc});if(!LG)hose('polaina',.31,BKf,.018);shoes(BK);
    // fitas no braço: [t ao longo do braço, ângulo em volta dele (0 = para fora, + = para a frente)]
    const armAx=sd=>{const k=sd>0?'L':'R',sh=J['sh'+k],d=J['dir'+k],out=nrm(sub([sd,0,0],mul(d,dot([sd,0,0],d))));let fw=nrm(crs(out,d));if(fw[2]<0)fw=mul(fw,-1);return {sh,d,out,fw,T:coat.filter(t=>t[3]&&t[3].part==='arm'&&t[3].side===sd)}},
      armLine=(A,pts,wd,th,col)=>{const P=[],N=[],W=new Map();for(const [t,a] of pts){const dv=add(mul(A.out,Math.cos(a)),mul(A.fw,Math.sin(a))),h=ray(A.T,add(add(A.sh,mul(A.d,t)),mul(dv,.3)),mul(dv,-1));if(h){P.push(h.p);N.push(h.n);W.set(h.p,h.w||wb(B.torso,1))}}
        if(P.length>1){M.tag={g:'divisa'};ribbon(M,P,N,wd,th,col,q=>W.get(q))}},
      ringY=(tris,y,wd,th,col)=>{const P=[],N=[],W=new Map();for(let k=0;k<=12;k++){const a=2*Math.PI*k/12,dv=[Math.sin(a),0,Math.cos(a)],h=ray(tris,[dv[0]*.3,y,-.012+dv[2]*.3],mul(dv,-1));if(h){P.push(h.p);N.push(h.n);W.set(h.p,h.w||wb(B.torso,1))}}
        if(P.length>2){M.tag={g:'vivo'};ribbon(M,P,N,wd,th,col,q=>W.get(q))}};
    // o debrum branco da gola e dos canhões (o do oficial é de cordão preto: não leva)
    if(!TEN){ringY(gola,1.512,.0055,.0035,PIP);for(const sd of [1,-1]){const A=armAx(sd),L=[];for(let k=0;k<=10;k++)L.push([.468,-Math.PI+2*Math.PI*k/10]);armLine(A,L,.006,.0035,PIP)}}
    // as divisas brancas em V no braço direito: três do sargento, duas do cabo
    {const n=SGT?3:Q.cab?2:0,A=n?armAx(-1):null;for(let q=0;q<n;q++){const L=[];for(let k=0;k<=8;k++){const a=-.5+1.9*k/8;L.push([.105+q*.031+.036*(1-Math.abs(a-.45)/.95),a])}armLine(A,L,.011,.0035,PIP)}}
    if(TEN){// o dólmã do oficial: alamares de cordão preto de lado a lado, com três fileiras de botões de prata
      for(let i=0;i<9;i++){const y=1.055+i*.041,e=.012*sm(1.055,1.38,y);strap(coat,lin([-.07-e,y],[.07+e,y],6,'f'),.0075,.004,BKf);for(const x of [-.07-e,0,.07+e])btn(coat,x,y,SIL,.0048)}
      for(const sd of [1,-1])strap(coat,[.088,.12,.152,.184].map(x=>[sd*x,-.012,'t']),.02,.006,BKf)}
    else{// três fileiras de botões de metal branco; platinas pretas com o rolo na ponta (vermelho no corneteiro)
      for(let i=0;i<9;i++){const y=1.06+i*.04,e=.014*sm(1.06,1.38,y);for(const x of [-.066-e,0,.066+e])btn(coat,x,y,SIL,.0058)}
      for(const sd of [1,-1]){strap(coat,[.088,.12,.152,.184].map(x=>[sd*x,-.012,'t']),.036,.005,BKf);const hs=proj(coat,sd*.186,-.012,'t');M.tag={g:'ombro'};blob(M,hs?add(hs.p,[sd*.014,.006,0]):[sd*.2,1.43,-.012],[.028,.021,.05],6,4,FAC,wb(sd>0?B.shL:B.shR,.5,B.torso,.5))}}
    const all=coat.concat(trou),wR=wb(B.root,1);
    // a bandoleira preta da patrona (do ombro esquerdo ao quadril direito); a alça branca do bornal e a correia do cantil, ao contrário
    strap(all,loop(1),TEN?.034:.032,.0045,BKf);
    if(!TEN){strap(all,loop(-1,.116),.024,.004,HAV);strap(all,loop(-1,.134),.01,.0062,CSTR)}
    // a faixa carmesim (sargento e oficial) por baixo do cinturão preto de fecho de serpente
    if(SGT||TEN)strap(all,lin([-.17,.985],[.17,.985],10,'f'),TEN?.056:.05,.004,CRIM);
    strap(all,lin([-.17,TEN?.962:.992],[.17,TEN?.962:.992],10,'f'),TEN?.016:.025,.0062,BKf);
    {const q=proj(coat,0,TEN?.962:.992,'f')||proj(all,0,TEN?.962:.992,'f');if(q){M.tag={g:'botao'};box(M,add(q.p,mul(q.n,.0095)),[.014,0,0],[0,.011,0],mul(q.n,.004),SIL,wUp(.99))}}
    hipBox(-150,.965,.07,.05,.025,BKf);
    if(TEN){// o apito de prata com a corrente na bandoleira, as borlas da faixa caindo na frente da coxa esquerda e as luvas brancas
      const b0=proj(coat,.03,1.275,'f'),b1=proj(coat,-.012,1.19,'f');M.tag={g:'botao'};if(b0)blob(M,add(b0.p,mul(b0.n,.009)),[.012,.012,.006],6,4,SIL,b0.w||wb(B.torso,1));if(b1)blob(M,add(b1.p,mul(b1.n,.009)),[.006,.014,.006],6,4,SIL,b1.w||wb(B.torso,1));
      strap(coat,lin([.03,1.275],[-.012,1.19],3,'f'),.0045,.0085,SIL);
      for(const [dg,y1,e] of [[38,.8,.02],[50,.77,.024]]){const a=hipAt(dg-4,.975,.014),c=hipAt(dg,y1,e),wS=wb(B.root,.7,B.hipL,.3);M.tag={g:'faixa'};cylinder(M,a.p,c.p,.0055,5,CRIM,wS);blob(M,add(c.p,[0,-.022,0]),[.011,.026,.011],6,4,CRIM,wS)}
      for(let f=0;f<nB;f++){const t=M.T[f];if(t.part==='hand'||t.part==='thumb')M.C[3*f]=M.C[3*f+1]=M.C[3*f+2]=D(0xeeeae0)}}
    else{// o bornal branco e o cantil azul no quadril esquerdo
      hipBox(132,.905,.06,.066,.018,HAV);{const q=hipAt(118,.93,.058),w2=wUp(.93);M.tag={g:'bolsa'};sloft(M,[{c:add(q.p,mul(q.d,-.014)),u:q.t,v:[0,1,0],a:.043,b:.043},{c:add(q.p,mul(q.d,.014)),u:q.t,v:[0,1,0],a:.043,b:.043}],10,w2,CANT)}}
    // o sabre-baioneta ("coutelas": toda a tropa leva) na bainha preta de ponteira de latão, punho de latão, no quadril esquerdo. No
    // corneteiro e no oficial a arma é peça à parte (sai da bainha no corpo a corpo): aqui não se desenha
    if(!TEN&&!(BUG&&opt&&opt.semSabre)){const a=hipAt(104,1.0,.032),b2=hipAt(112,.5,.05),up=nrm(sub(a.p,b2.p)),wS=wb(B.root,.75,B.hipL,.25);M.tag={g:'bolsa'};
      cylinder(M,a.p,b2.p,.0115,6,BKf,wS,.0075);cylinder(M,lerp(a.p,b2.p,.9),b2.p,.0098,6,BR,wS,.0055);cylinder(M,a.p,add(a.p,mul(up,.105)),.011,6,BR,wS,.0125);
      const g0=add(add(a.p,mul(up,.012)),mul(a.t,-.004)),fz=nrm(crs(up,a.d));box(M,add(g0,mul(a.d,.0)),mul(fz,.026),mul(up,.006),mul(a.d,.012),BR,wS)}
    // a corneta do corneteiro: de latão, com o cordão verde, pendurada atrás do quadril direito
    if(BUG){const q=hipAt(-46,.86,.052),wS=wb(B.root,.55,B.hipR,.45),P=[],Rr=[],n=9;for(let k=0;k<=n;k++){const a=(205-250*k/n)*Math.PI/180;P.push(add(q.p,add(mul(q.t,Math.cos(a)*.075),[0,Math.sin(a)*.075,0])));Rr.push(k<n-2?.006+.006*k/(n-2):k===n-1?.022:.034)}
      M.tag={g:'bolsa'};pathLoft(M,P,i=>[Rr[i],Rr[i]],7,wS,D(0xc9a04a,.95),q.d);strap(all,loop(1,.126),.008,.0075,CORD);for(const dy of [-.06,-.1])blob(M,add(q.p,add(mul(q.t,.05),[0,dy-.06,0])),[.008,.02,.008],6,4,CORD,wS)}
    if(VIVO&&!TEN)mochila(coat,PACK,ROLL);
    shako({h:TEN?.2:.19,flare:.012,col:BKf,cockC:D(0x101012,.95),hornS:SIL,tuft:{h:TEN?.135:.115,r:TEN?.02:.023,col:TEN?D(0x24502a):TUFT},cord:TEN?D(0x24482b):(SGT||BUG)?CORD:null});
    hair('curto',HC(Q.hr||'castanho'),true);stains.push([.05,1.2,.12,.04])}
  // v79: a ROYAL ARTILLERY, 1815: casaca azul-escura de abas curtas, gola e canhões vermelhos, as presilhas amarelas no peito;
  // bandoleiras brancas em cruz; calça cinza e polainas pretas; barretina preta com a placa de latão e o penacho branco, ou na
  // capa de oleado preto. O sargento: a faixa carmesim e três divisas amarelas; o cabo, duas; o capitão, a dragona dourada, a
  // faixa, o sabre e as botas
  else if(vn==='artilharia'||vn==='artilharia_sgt'||vn==='artilharia_cap'){const SGT=vn==='artilharia_sgt',CAP=vn==='artilharia_cap',BL=D(0x1e2542),RD=D(0xa9241f),
      YL=D(0xd4aa3c,.95),GREY=D(0x76777b),CRIM=D(0x8e1b2c),STEEL=D(0x8a8d90),CASE=D(0x2a2522,.95);
    holes=H([[-.12,1.25,-.09,.05],[.15,1.05,.05,.04]]);
    const stripe=t=>t.part==='arm'&&((SGT&&(t.i>=6&&t.i<=8))||(Q.cab&&(t.i===7||t.i===8)));
    const coat=upper('casaca',{i0:3,sl:10,torn:VIVO?undefined:[1,6],holes,cuff:1,col:t=>t.part==='arm'&&t.i>=10?RD:stripe(t)?YL:BL});
    neck('gola',0,RD,.017);const BT=!!Q.bt&&!CAP,trou=BT?lower('calca',{iw:3,y1:.4,col:()=>GREY}):calcaLonga(3,GREY);if(BT)hose('polaina',.4,BK,.02);shoes(BK);
    tails(1.03,.82,5,BL,RD,!VIVO);
    for(let i=0;i<8;i++){const y=1.06+i*.042;for(const sd of [1,-1]){strap(coat,lin([sd*.022,y],[sd*.068,y],3,'f'),.0068,.004,YL);btn(coat,sd*.07,y,YL,.005)}}
    for(const sd of [1,-1])strap(coat,[.088,.12,.152,.184].map(x=>[sd*x,-.012,'t']),.036,.005,CAP&&sd>0?YL:BL);
    const all=coat.concat(trou);if(!CAP){strap(all,loop(1),.034,.0045,WH);strap(all,loop(-1),.034,.0045,WH)}
    if(SGT||CAP)strap(all,lin([-.17,.99],[.17,.99],10,'f'),.026,.005,CRIM);
    if(CAP)blob(M,[.165,1.415,0],[.042,.012,.036],6,4,YL,wb(B.torso,1));
    hipBox(-150,.965,.07,.05,.025,BK);
    {const a=hipAt(112,1.0,.03),b2=hipAt(118,CAP?.42:.68,.04),up=nrm(sub(a.p,b2.p)),wR=wb(B.root,1);M.tag={g:'bolsa'};cylinder(M,a.p,b2.p,CAP?.013:.011,6,CAP?D(0x2b2019):BK,wR,.008);cylinder(M,a.p,add(a.p,mul(up,CAP?.1:.07)),.011,6,CAP?BR:STEEL,wR,.012)}
    if(VIVO&&!CAP)mochila(coat,CASE,D(0x6a7080));
    if(Q.cv)shako({h:.19,flare:.012,col:D(0x0e0e10,.98)});else shako({h:.19,flare:.014,col:BK,plate:BR,plume:WH,cockB:1});
    hair('curto',HC(Q.hr||'castanho'),true);stains.push([.05,1.2,.12,.04])}
  else if(vn==='prussiano'){
    // mosqueteiro prussiano de linha, 1813-15: Kollet azul-escuro trespassado, duas fileiras de oito botões de latão, gola
    // fechada e canhões vermelhos (Brandemburgo), platinas brancas, abas curtas de forro vermelho; calça cinza de campanha por
    // cima das polainas; correame branco em cruz (patrona preta com a placa redonda atrás do quadril direito, sabre curto no
    // esquerdo), o capote cinza enrolado a tiracolo sobre o ombro esquerdo e a barretina dentro da capa de oleado preto
    const BL=D(0x162142),RD=D(0xb2332c),GR=D(0x7b7d83),ROLL=D(0x77786f),CV=D(0x15161a,.95);holes=H([[.13,1.2,-.1,.045],[-.175,1.1,.0,.04]]);
    const coat=upper('coat',{i0:2,sl:10,torn:[1,7],holes,cuff:1,col:t=>t.part==='arm'&&t.i>=10?RD:BL});
    neck('gola',0,RD,.017);const trou=lower('calca',{iw:2,y1:.45,col:()=>GR});hose('polaina',.45,BK,.02);shoes(BK);
    tails(.99,.8,5,BL,RD,true);const all=coat.concat(trou);
    for(let i=0;i<8;i++){const y=1.055+i*.044;for(const sd of [1,-1])btn(coat,sd*(.04+.05*sm(1.055,1.36,y)),y,BR,.0064)}
    for(const sd of [1,-1])strap(coat,[.088,.12,.152,.184].map(x=>[sd*x,-.012,'t']),.036,.0055,WH);
    strap(all,loop(-1),.036,.0045,WH);strap(all,loop(1),.036,.0045,WH);
    strap(all,loop(1,.122,1.03),.072,.035,ROLL,true);
    const cb=hipBox(-150,.95,.076,.054,.028,BK);M.tag={g:'botao'};{const c=add(cb.p,mul(cb.d,.03));const u=cb.t,v=[0,1,0];sloft(M,[{c,u,v,a:.024,b:.024},{c:add(c,mul(cb.d,.004)),u,v,a:.017,b:.017}],8,wUp(.95),BR)}
    // sabre curto de infantaria no quadril esquerdo: bainha de couro com ponteira, punho e guarda de latão
    {const a=hipAt(104,1.0,.03),b=hipAt(122,.56,.05),up=nrm(sub(a.p,b.p)),wR=wb(B.root,1);M.tag={g:'bolsa'};cylinder(M,a.p,b.p,.016,6,D(0x241b15),wR,.011);cylinder(M,b.p,add(b.p,mul(up,-.05)),.011,6,BR,wR,.006);
      cylinder(M,a.p,add(a.p,mul(up,.105)),.013,6,BR,wR,.015);box(M,add(a.p,mul(up,.006)),mul(a.t,.034),mul(up,.006),mul(a.d,.014),BR,wR)}
    shako({h:.2,flare:.018,col:CV});blob(M,[0,yb+.212,zc+rz*.72],[.019,.015,.019],6,4,CV,wH);hair('brutus',HAIR_COLORS.loiro,true);stains.push([.05,1.2,.12,.04])}
  else if(vn==='lavrador'){
    // homem do campo: camisa de linho, colete de lã aberto, lenço no pescoço, calção até o joelho, meias de lã e chapéu de feltro
    const SH=D(Q.sh),WC=D(Q.wc),BC=D(Q.br),ST=D(Q.st),NK=D(Q.nk);holes=H([[.08,1.14,.11,.04],[-.11,1.28,-.09,.05]]);
    upper('camisa',{i0:3,sl:10,torn:[-1,7],holes,col:()=>SH});
    upper('colete',{i0:3,off:.022,holes,skip:(t,c)=>t.part==='neckfan'?c[2]>.0&&Math.abs(c[0])<.09:sec(c)===0||(t.i>=8&&sec(c)<=1),col:()=>WC});
    neck('lenco',0,NK,.02);lower('calca',{iw:2,y1:.41,col:()=>BC});hose('meia',.41,ST);shoes(SHOE);
    feltHat(D(Q.ht));hair('comprido',HC(Q.hr),true);stains.push([.04,1.2,.12,.045])}
  else if(vn==='cavalheiro'){
    // burguês da cidade: casaca verde-garrafa de abas compridas aberta sobre o colete claro, gravata branca alta,
    // pantalonas claras, botas pretas de cano alto e cartola
    const GC=D(Q.co),WC=D(Q.wc),PT=D(Q.pt);holes=H([[.11,1.22,.1,.04],[-.08,1.3,-.1,.05]]);
    upper('colete',{i0:3,fan:false,off:.012,col:()=>WC});neck('gravata',1,WH,.017);
    const coat=upper('coat',{i0:2,sl:10,off:.021,offA:.015,cuff:1,holes,torn:[-1,8],
      skip:(t,c)=>(t.part==='torso'&&(sec(c)===0||(t.i>=8&&sec(c)<=1)||(t.i<4&&sec(c)<=2)))||(t.part==='neckfan'&&c[2]>.03&&Math.abs(c[0])<.07),col:()=>GC});
    neck('gola',0,GC,.025,c=>c[2]<.0);lower('calca',{iw:2,y1:.41,col:()=>PT});hose('bota',.41,BK,.021);shoes(BK);
    tails(1.0,.52,9,GC,null,true);for(const y of [1.11,1.17,1.23,1.29])for(const s of [1,-1])btn(coat,s*.085,y,BR,.0066);
    topHat(D(Q.ht),D(Q.hb));hair('repartido',HC(Q.hr),true);stains.push([0,1.25,.12,.06])}
  else if(vn==='ferreiro'){
    // ferreiro: camisa de mangas arregaçadas, avental de couro (peitilho e saia até o joelho) atado na cintura, calça escura
    const SH=D(Q.sh),AP=D(Q.ap),AP2=D(Q.ap,.62),TR=D(Q.tr);holes=H([[-.1,1.27,-.09,.05]]);
    upper('camisa',{i0:3,sl:5,holes,puff:t=>.009*sm(.2,.26,t),col:t=>t.part==='arm'&&t.i===5?D(Q.sh,.7):SH});
    lower('calca',{iw:2,y1:0,col:()=>TR});hose('polaina',0,TR);shoes(SHOE);
    garment(M,info,{name:'avental',sel:(t,c)=>t.part==='torso'&&t.i>=3&&t.i<=7&&sec(c)<=1,off:p=>.024,col:()=>AP});
    garment(M,info,{name:'avental',sel:t=>t.part==='torso'&&t.i===3,off:p=>.021,col:()=>AP2});
    hang({name:'avental',y0:1.035,y1:.5,nr:7,nc:7,a0:-80,a1:80,gap:.018,flare:t=>.012*t,w:wSkirt(.75,0),col:(r,c)=>r===0?AP2:AP,colIn:()=>AP2,cut:(r,c)=>r===6&&(c===0||c===4)});
    hair('curto',HC(Q.hr),false);stains.push([.03,1.2,.13,.06],[-.05,.9,.14,.07])}
  else if(vn==='camponesa'){
    // camponesa: camisa branca de manga até o cotovelo, corpete atado na frente, saia azul comprida com avental e touca
    const CH=D(0xddd6c4),BD=D(Q.bd),SK=D(Q.sk),SK2=D(Q.sk2),AP=D(Q.ap);holes=H([[.1,1.36,-.09,.045]]);
    upper('camisa',{i0:3,sl:6,holes,puff:t=>.014*sm(0,.1,t)*(1-sm(.2,.3,t)),col:()=>CH});
    upper('corpete',{i0:3,i1:9,fan:false,off:.023,skip:(t,c)=>t.i>=8&&(sec(c)<=1||sec(c)>=5),col:()=>BD});
    lower('anagua',{iw:2,y1:.45,col:()=>CH});hose('meia',.9,D(0xb5ae9c));shoes(SHOE);
    hang({name:'saia',closed:true,y0:1.05,y1:.13,nr:10,nc:16,a0:-180,a1:180,flare:t=>.018+.1*t,w:wSkirt(.93,.85),
      col:(r,c,u)=>Math.abs(u-.5)<.15&&r<7?AP:(c%2?SK:SK2),colIn:()=>D(Q.sk,.66),cut:(r,c)=>r===9&&(c===2||c===3||c===11)});
    mobCap(D(0xe3ddcd),D(0xcbc5b4));hair('curto',HC(Q.hr),true);stains.push([0,1.2,.13,.06])}
  else if(vn==='dama'){
    // dama: vestido império de cintura alta com faixa sob o busto, manga curta bufante, luvas compridas e o cabelo preso no alto
    const DR=D(Q.dr),DR2=D(Q.dr2),SA=D(Q.sa),GL=D(0xe2ddd0);holes=H([[-.09,1.12,.11,.04]]);
    upper('vestido',{i0:3,i1:9,fan:false,sl:2,holes,puff:t=>.024*sm(0,.06,t)*(1-sm(.1,.16,t)),skip:(t,c)=>t.part==='torso'&&t.i===9&&(sec(c)<=1||sec(c)>=6),col:t=>t.part==='torso'&&t.i===6?SA:DR});
    upper('luva',{i0:99,fan:false,sl:11,sl0:7,torn:[-1,-1],col:()=>GL});
    for(let f=0;f<nB;f++){const t=M.T[f];if((t.part==='hand'||t.part==='thumb')&&t.side>0)M.C[3*f]=M.C[3*f+1]=M.C[3*f+2]=GL}
    lower('anagua',{iw:2,y1:.45,col:()=>WH});hose('meia',.9,WH);shoes(D(0xb9a98a));
    hang({name:'saia',closed:true,y0:1.215,y1:.11,nr:11,nc:14,a0:-180,a1:180,gap:.011,flare:t=>.008+.075*t,w:wSkirt(.93,.85),
      col:(r,c)=>r===9?WH:(c%2?DR:DR2),colIn:()=>D(Q.dr,.7),cut:(r,c)=>r===10&&(c===4||c===9||c===10)});
    const hcl=hair('repartido',HC(Q.hr),false);M.tag={g:'cabelo'};blob(M,[0,top-.012,zc-.05],[.045,.04,.045],7,5,hcl,wH);blob(M,[0,top+.03,zc-.06],[.026,.024,.026],6,4,[hcl[0]*.85,hcl[1]*.85,hcl[2]*.85],wH);
    for(const s of [1,-1])blob(M,[s*(rx-.004),yb-.05,zc+.035],[.016,.04,.018],5,4,hcl,wH);stains.push([.02,1.25,.12,.07],[0,1.1,.12,.05])}
  else if(vn==='padre'){
    // padre de aldeia: batina preta até os pés com faixa na cintura, cabeção branco de duas tiras, crucifixo ao peito e
    // chapéu preto de aba larga
    const CK=D(0x1d1c22,.92),CK2=D(0x27252d,.92),SA=D(0x3b2f4c),WD=D(0x9a7a3a);holes=H([[-.11,1.27,-.09,.045]]);
    const co=upper('batina',{i0:3,sl:10,torn:[1,8],holes,cuff:1,col:t=>t.part==='torso'&&t.i===3?SA:CK});neck('gola',0,CK,.016);
    for(const sd of [1,-1])patch(co,{name:'cabecao',y0:1.35,y1:1.428,ny:2,nx:1,x:()=>sd>0?[.004,.034]:[-.034,-.004],col:()=>WH});
    strap(co,[[-.075,1.41,'f'],[-.04,1.33,'f'],[0,1.268,'f'],[.04,1.33,'f'],[.075,1.41,'f']],.007,.004,D(0x3a2d20));
    patch(co,{name:'cruz',y0:1.165,y1:1.268,ny:2,nx:1,x:()=>[-.0095,.0095],col:()=>WD,lift:.0055});patch(co,{name:'cruz',y0:1.218,y1:1.238,ny:1,nx:2,x:()=>[-.032,.032],col:()=>WD,lift:.0065});
    lower('calca',{iw:2,y1:0,col:()=>CK2});hose('polaina',0,CK2);shoes(BK);
    hang({name:'saia',closed:true,y0:1.045,y1:.1,nr:10,nc:14,a0:-180,a1:180,flare:t=>.012+.06*t,w:wSkirt(.93,.85),col:(r,c)=>c%2?CK:CK2,colIn:()=>D(0x121116),cut:(r,c)=>r===9&&(c===5||c===6||c===12)});
    feltHat(D(0x1a1a1e,.92),th=>.078);hair('curto',HC(Q.hr),true);stains.push([.03,1.3,.12,.05])}
  else if(vn==='dorminhoco'){
    // apanhado na cama: camisolão de linho até a canela, barrete de dormir com borla, pernas e pés nus
    const NS=D(Q.ns),NS2=D(Q.ns,.94);holes=H([[.1,1.15,.11,.04],[-.1,1.3,-.09,.045]]);
    upper('camisolao',{i0:3,sl:10,torn:[-1,6],holes,off:.016,col:()=>NS});lower('ceroula',{iw:2,y1:.74,col:()=>NS2});
    hang({name:'saia',closed:true,y0:1.045,y1:.4,nr:7,nc:14,a0:-180,a1:180,gap:.008,flare:t=>.055*t,w:wSkirt(.93,.5),col:(r,c)=>c%2?NS:NS2,colIn:()=>D(Q.ns,.78),cut:(r,c)=>r===6&&(c===3||c===8||c===9)});
    nightCap(D(Q.cp),D(Q.ts));hair('curto',HC(Q.hr),true);stains.push([-.02,1.25,.12,.07],[.03,1.05,.13,.05])}
  else if(vn==='freira'){
    // freira: hábito preto de mangas largas até os pés, cordão na cintura, touca e peitilho brancos, véu preto pelas costas
    const HB=D(Q.hb,.92),HB2=D(Q.hb2,.92),VL=D(Q.vl,.92),WW=D(0xe6e2d6),CO=D(0xa39270);holes=H([[.12,1.2,-.1,.04]]);
    const co=upper('habito',{i0:3,sl:10,torn:[-1,8],holes,puff:t=>.016*sm(.22,.5,t),col:(t,c)=>t.part==='neckfan'||(t.part==='torso'&&t.i>=9)?WW:t.part==='torso'&&t.i===3?CO:HB});
    neck('touca',1,WW,.016);patch(co,{name:'peitilho',y0:1.27,y1:1.4,ny:4,nx:6,x:y=>{const w=.045+Math.sqrt(Math.max(0,y-1.27))*.21;return [-w,w]},col:()=>WW});
    lower('anagua',{iw:2,y1:.45,col:()=>HB2});hose('meia',.9,D(0x2a2a2e));shoes(BK);
    hang({name:'saia',closed:true,y0:1.05,y1:.1,nr:10,nc:16,a0:-180,a1:180,flare:t=>.015+.08*t,w:wSkirt(.93,.85),col:(r,c)=>c%2?HB:HB2,colIn:()=>D(0x121116),cut:(r,c)=>r===9&&(c===3||c===10||c===11)});
    for(let f=0;f<nB;f++){const t=M.T[f];if(t.part!=='head')continue;const q=avg([M.P[3*f],M.P[3*f+1],M.P[3*f+2]]);if(!(q[2]>hc[2]+.04&&q[1]<hc[1]+.062))M.C[3*f]=M.C[3*f+1]=M.C[3*f+2]=WW}
    veil(VL,1.2);stains.push([0,1.33,.12,.07])}
  else if(vn==='vivandeira'){
    // vivandeira do exército: jaqueta curta azul de corte militar com gola e canhões vermelhos, saia vermelha até a canela
    // por cima da calça, avental, chapéu redondo e o barrilete de aguardente tricolor a tiracolo
    const BL=D(Q.co),RD=D(Q.fc),SKR=D(Q.sk),TB=D(0x2a3a6a),AP=D(0xd3ccb9);holes=H([[.12,1.25,-.1,.045]]);
    const co=upper('coat',{i0:3,sl:10,torn:[1,7],holes,cuff:1,col:t=>t.part==='arm'&&t.i>=10?RD:BL});neck('gola',0,RD,.017);
    strap(co,lin([.016,1.045],[.016,1.4],6,'f'),.008,.0042,RD);for(let i=0;i<7;i++)btn(co,0,1.07+i*.05,BR,.0062);
    const trou=lower('calca',{iw:2,y1:0,col:()=>TB});hose('polaina',0,BK);shoes(BK);
    hang({name:'saia',closed:true,y0:1.05,y1:.33,nr:8,nc:16,a0:-180,a1:180,flare:t=>.02+.11*t,w:wSkirt(.93,.6),
      col:(r,c,u)=>Math.abs(u-.5)<.13&&r<5?AP:r===6?TB:SKR,colIn:()=>D(Q.sk,.6),cut:(r,c)=>r===7&&(c===1||c===2||c===13)});
    strap(co.concat(trou),loop(-1),.03,.0045,WH);
    {const q=hipAt(98,.985,.066),a=add(q.p,mul(q.t,-.09)),k=i=>add(a,mul(q.t,.06*i)),w=wb(B.root,1);M.tag={g:'bolsa'};
      cylinder(M,k(0),k(1),.056,8,D(0x2a3f86),w,.06);cylinder(M,k(1),k(2),.06,8,D(0xe6e1d4),w,.06);cylinder(M,k(2),k(3),.06,8,D(0xb5312b),w,.056);
      for(const i of [.14,1,2,2.86])cylinder(M,add(k(i),mul(q.t,-.006)),add(k(i),mul(q.t,.006)),.0625,8,BR,w)}
    const hcl=hair('repartido',HC(Q.hr),true);M.tag={g:'cabelo'};blob(M,[0,yb-.035,hz0-.012],[.04,.036,.036],7,5,hcl,wH);
    feltHat(D(0x1c1c20,.92),th=>.058);stains.push([-.02,1.28,.12,.06])}
  else if(vn==='carroceiro'){
    // carroceiro: a blusa azul de carreteiro (o guarda-pó de algodão até o meio da coxa, franzido no peito e nos punhos),
    // lenço no pescoço, calça comprida, tamancos de pau e chapéu redondo de aba curta
    const SM=D(Q.sm),SM2=D(Q.sm,.86),TR=D(Q.tr),NK=D(Q.nk),WD=D(0x8a6a44),ST=D(0xe6e1d4,.86);holes=H([[.1,1.18,.11,.045],[-.12,1.3,-.08,.045]]);
    const bl=upper('blusa',{i0:2,sl:10,torn:[-1,8],holes,off:.02,offA:.017,cuff:1,puff:t=>.012*sm(.05,.3,t)*(1-sm(.36,.46,t)),col:t=>t.part==='arm'&&t.i>=10?SM2:SM});
    neck('lenco',0,NK,.024);lower('calca',{iw:2,y1:0,col:()=>TR});
    garment(M,info,{name:'sapato',sel:t=>t.part==='foot',off:()=>.021,col:()=>WD,band:false});
    hang({name:'saia',closed:true,lados:1,y0:1.0,y1:.64,nr:5,nc:16,a0:-180,a1:180,gap:.014,flare:t=>.01+.036*t,w:wSkirt(.9,0),col:(r,c)=>c%2?SM:SM2,colIn:()=>D(Q.sm,.6),cut:(r,c)=>r===4&&(c===2||c===9)});
    // bordado branco do peitilho (o franzido): duas fileiras de pontos em zigue-zague
    for(const y of [1.3,1.36])strap(bl,lin([-.075,y],[.075,y],8,'f').map((q,i)=>[q[0],q[1]+(i%2?.012:-.012),'f']),.005,.0045,ST);
    feltHat(D(Q.ht),th=>.05);hair('curto',HC(Q.hr),true);stains.push([.03,1.24,.12,.06],[-.04,.84,.13,.05])}
  else if(vn==='lavadeira'){
    // lavadeira: caraco (jaqueta justa com fralda curta sobre os quadris) de mangas arregaçadas até o cotovelo, saia listrada
    // até o tornozelo, avental, tamancos e um lenço amarrado na cabeça com o nó na nuca
    const CA=D(Q.ca),CA2=D(Q.ca,.88),SK=D(Q.sk),SK2=D(Q.sk2),AP=D(Q.ap),SC=D(Q.sc),CH=D(0xddd6c4),WD=D(0x8a6a44);holes=H([[-.1,1.16,.11,.04],[.11,1.28,-.09,.045]]);
    upper('camisa',{i0:3,sl:6,col:()=>CH});
    upper('caraco',{i0:3,sl:5,off:.02,offA:.018,holes,puff:t=>.012*sm(.18,.26,t),col:(t,c)=>t.part==='arm'&&t.i===5?CH:CA});
    lower('anagua',{iw:2,y1:.45,col:()=>CH});hose('meia',.9,D(0x6e6a62));
    garment(M,info,{name:'sapato',sel:t=>t.part==='foot',off:()=>.021,col:()=>WD,band:false});
    hang({name:'fralda',closed:true,y0:1.06,y1:.93,nr:3,nc:16,a0:-180,a1:180,gap:.03,flare:t=>.02+.05*t,w:wSkirt(.3,0),col:(r,c)=>c%2?CA:CA2,colIn:()=>D(Q.ca,.6),cut:(r,c)=>false});
    hang({name:'saia',closed:true,y0:1.04,y1:.13,nr:10,nc:16,a0:-180,a1:180,flare:t=>.017+.095*t,w:wSkirt(.93,.85),
      col:(r,c,u)=>Math.abs(u-.5)<.12&&r<6?AP:(c%2?SK:SK2),colIn:()=>D(Q.sk,.6),cut:(r,c)=>r===9&&(c===4||c===10||c===11)});
    // o lenço: justo na cabeça, baixo na testa, e o nó com as duas pontas na nuca
    {M.tag={g:'chapeu'};const N=10,R=[HR(yb-.006,.014,N,-.016,.03),HR(yb+.05,.026,N,-.03,.014),HR(yb+.1,.004,N,-.036,0)];M.tube(R,[wH,wH,wH],SC,null,[0,yb+.124,zc-.036]);
      const k=[c=>c,c=>[c[0]*.82,c[1]*.82,c[2]*.82]];blob(M,[0,yb-.015,hz0-.03],[.032,.024,.022],6,4,k[1](SC),wH);
      for(const s of [1,-1])blob(M,[s*.024,yb-.06,hz0-.026],[.014,.036,.009],5,4,SC,wb(B.head,.6,B.torso,.4))}
    hair('curto',HC(Q.hr),true);stains.push([.02,1.22,.12,.06])}
  else{
    // criada da cidade: vestido escuro de manga comprida, lenço branco cruzado no peito, punhos brancos, cabelo ruivo solto
    const DR=D(Q.dr),DR2=D(Q.dr2),FI=D(0xe1dccd);holes=H([[.09,1.1,.11,.04],[-.1,1.2,-.1,.045]]);
    const fichu=(t,c)=>t.part==='neckfan'||t.i>=9||(t.i===8&&sec(c)<=2)||(t.i===7&&sec(c)<=1)||(t.i===6&&sec(c)===0);
    upper('vestido',{i0:3,sl:10,torn:[1,4],holes,col:(t,c)=>t.part==='arm'?(t.i>=10?FI:DR):fichu(t,c)?FI:DR});
    lower('anagua',{iw:2,y1:.45,col:()=>FI});hose('meia',.9,D(0x2f2f33));shoes(BK);
    hang({name:'saia',closed:true,y0:1.05,y1:.12,nr:10,nc:16,a0:-180,a1:180,flare:t=>.015+.085*t,w:wSkirt(.93,.85),
      col:(r,c)=>c%2?DR:DR2,colIn:()=>D(Q.dr,.66),cut:(r,c)=>(r>=8&&c>=5&&c<=7)||(r===9&&(c===12||c===13||c===0))});
    const hcl=hair('comprido',HC(Q.hr),false);tresses(hcl,1.26);stains.push([-.03,1.3,.12,.07])}
  // ---------- feridas (o corpo nos rasgos), sangue na boca e no queixo, manchas na roupa
  for(let f=0;f<nB;f++){const t=M.T[f],c=avg([M.P[3*f],M.P[3*f+1],M.P[3*f+2]]);
    if(t.part==='torso'&&holes&&holes(c))M.C[3*f]=M.C[3*f+1]=M.C[3*f+2]=WOUND;
    if(!VIVO&&t.part==='head'&&c[2]>hc[2]+.045&&c[1]<hc[1]-.035)M.C[3*f]=M.C[3*f+1]=M.C[3*f+2]=lerp(PAL.zskin,WOUND,.7)}
  if(!VIVO)for(let f=nB;f<M.P.length/3;f++){const t=M.T[f];if(!t.g||t.g==='chapeu'||t.g==='cabelo'||t.g==='botao')continue;const c=avg([M.P[3*f],M.P[3*f+1],M.P[3*f+2]]);
    let k=0;for(const s of stains){const d=Math.hypot(c[0]-s[0],c[1]-s[1],c[2]-s[2]);k=Math.max(k,1-sm(s[3]*.55,s[3],d))}
    if(k>0){const o=M.C[3*f];M.C[3*f]=M.C[3*f+1]=M.C[3*f+2]=lerp(o,lerp(WOUND,o,.25),k*.85)}}}
