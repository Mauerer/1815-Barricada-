// Boneco low poly: anéis de vértices (edge loops) postos ao longo de cada parte do corpo,
// com a forma tirada do corpo esculpido. Faces chapadas, pesos por anel (dobra limpa nas juntas).
(function(root){
const Bn=(typeof module!=='undefined'&&module.exports)?require('./boneco.js'):root.Boneco;
const {B,J,APOSE}=Bn,U=Bn._U;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>mul(a,1/Math.hypot(a[0],a[1],a[2]));
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// raio do eixo até a superfície
function hit(F,c,w,tmax){if(F(c[0],c[1],c[2])>0)return c;let t=0,st=.003;tmax=tmax||.4;
  while(t<tmax){const p=add(c,mul(w,t+st));if(F(p[0],p[1],p[2])>0)break;t+=st}
  let a=t,b=t+st;for(let i=0;i<10;i++){const m=(a+b)/2,p=add(c,mul(w,m));if(F(p[0],p[1],p[2])>0)b=m;else a=m}return add(c,mul(w,(a+b)/2))}
// anel: centro, eixos u,v do plano, N lados, deslocamento angular; escala opcional por direção (sx,sz) para afinar
function ring(F,c,u,v,N,off,o){o=o||{};const R=[];for(let k=0;k<N;k++){const a=off+2*Math.PI*k/N,w=nrm(add(mul(u,Math.cos(a)),mul(v,Math.sin(a))));let p=hit(F,c,w,o.tmax);
    if(o.push)p=add(p,mul(w,o.push));R.push(p)}return R}
// malha de saída (triângulos soltos, normal da face)
function Mesh(){return {P:[],W:[],C:[],T:[],tag:{},
  tri(a,b,c,wa,wb,wc,col,out){if(out){const n=crs(sub(b,a),sub(c,a));if(dot(n,sub(avg([a,b,c]),out))<0){const t=b;b=c;c=t;const u=wb;wb=wc;wc=u}}
    this.P.push(a,b,c);this.W.push(wa,wb,wc);this.C.push(col,col,col);this.T.push(this.tag)},
  tube(rings,ws,col,capA,capB,wA,wB){const tg=this.tag,cs=rings.map(avg),W=(i,k)=>Array.isArray(ws[i])?ws[i][k]:ws[i];for(let i=0;i<rings.length-1;i++){const A=rings[i],Bq=rings[i+1],N=A.length,o=lerp(cs[i],cs[i+1],.5);this.tag=Object.assign({},tg,{i});
      for(let k=0;k<N;k++){const k2=(k+1)%N;this.tri(A[k],Bq[k],Bq[k2],W(i,k),W(i+1,k),W(i+1,k2),col,o);this.tri(A[k],Bq[k2],A[k2],W(i,k),W(i+1,k2),W(i,k2),col,o)}}
    const cap=(R,i,pt,wp,o)=>{for(let k=0;k<R.length;k++){const k2=(k+1)%R.length;this.tri(pt,R[k],R[k2],wp||W(i,k),W(i,k),W(i,k2),col,o)}};
    const L=rings.length;this.tag=Object.assign({},tg,{cap:'A'});if(capA)cap(rings[0],0,capA,wA,L>1?cs[1]:cs[0]);this.tag=Object.assign({},tg,{cap:'B'});if(capB)cap(rings[L-1],L-1,capB,wB,L>1?cs[L-2]:cs[0]);this.tag=tg}}}
const avg=R=>mul(R.reduce((s,p)=>add(s,p),[0,0,0]),1/R.length);
const wb=(...a)=>{const o={};for(let i=0;i<a.length;i+=2)o[a[i]]=(o[a[i]]||0)+a[i+1];return o};
const sm=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};

// tubo que nasce de um laço já existente (cava do braço, abertura da perna): os anéis seguintes
// usam os mesmos ângulos do laço e vão se espalhando por igual
function loft(M,F,loop,loopW,cen,frm,ws,col,capEnd,o){o=o||{};const N=loop.length,c0=cen[0],f0=frm(0);
  let ph=loop.map(p=>{const q=sub(p,c0);return Math.atan2(dot(q,f0.v),dot(q,f0.u))});
  for(let j=1;j<N;j++){while(ph[j]-ph[j-1]>Math.PI)ph[j]-=2*Math.PI;while(ph[j]-ph[j-1]<-Math.PI)ph[j]+=2*Math.PI}
  const dir=Math.sign(ph[N-1]-ph[0])||1;let off=0;for(let j=0;j<N;j++)off+=ph[j]-(ph[0]+dir*2*Math.PI*j/N);off/=N;
  const even=ph.map((p,j)=>ph[0]+dir*2*Math.PI*j/N+off);
  const rings=[loop],W=[loopW];
  for(let i=1;i<cen.length;i++){const f=frm(i),b=Math.min(1,i/(o.spread||3)),R=[];
    for(let j=0;j<N;j++){const a=ph[j]+(even[j]-ph[j])*b,w=nrm(add(mul(f.u,Math.cos(a)),mul(f.v,Math.sin(a))));let p=hit(F,cen[i],w);if(o.push)p=add(p,mul(w,typeof o.push==='function'?o.push(i):o.push));R.push(p)}
    rings.push(R);W.push(ws[i])}
  M.tube(rings,W,col,null,capEnd,null,o.wEnd);return rings}

function bodyMesh(opt){opt=opt||{};const M=Mesh(),BP=Bn._body({gaunt:opt.gaunt||0}),col=opt.col||[.78,.71,.61],colH=opt.colHead||col,colHand=opt.colHand||col;
  const F=list=>{const u=U(list,.04);return (x,y,z)=>u.f(x,y,z)};
  const PUSH=opt.push||0;
  // ---- tronco: anéis de 16 vértices (0 = frente, 4 = lado direito, 8 = costas, 12 = lado esquerdo)
  const TF=(()=>{const u=U(BP.filter(p=>p.bone===B.root||p.bone===B.torso).map(p=>Object.assign({},p,{k:.075})),.075);return (x,y,z)=>u.f(x,y,z)+.006})();
  const ys=[.885,.93,.975,1.02,1.08,1.14,1.2,1.25,1.3,1.375,1.445],IA=8,IM=9,IS=10;
  const rings=ys.map(y=>ring(TF,[0,y,y>1.3?-.005:0],[1,0,0],[0,0,1],16,Math.PI/2,{push:.004+PUSH+(y>1.15&&y<1.38?.006:0)+(y<.95?.005:0)}));
  // pesos por vértice (o mesmo objeto é usado em toda face que toca o vértice: sem rachaduras)
  const armW=(i,k)=>{const side=k>=2&&k<=6?-1:k>=10&&k<=14?1:0;if(!side)return 0;const kk=side<0?k:16-k,core=kk>=3&&kk<=5;
    if(i===IS)return core?.45:.2;if(i===IM)return core?.4:.16;if(i===IA)return core?.3:.1;if(i===IA-1)return core?.1:.03;return 0};
  const TW=rings.map((R,i)=>R.map((p,k)=>{const y=ys[i];let o=y<.94?wb(B.root,1):y<1.08?wb(B.root,1-sm(.94,1.08,y),B.torso,sm(.94,1.08,y)):wb(B.torso,1);
    if(i===0&&k!==0&&k!==8)o=wb(B.root,.6,k<8?B.hipR:B.hipL,.4);if(i===0&&(k===0||k===8))o=wb(B.root,.85,B.hipL,.075,B.hipR,.075);
    const a=armW(i,k);if(a){const r=wb(B.torso,1-a);r[k<8?B.shR:B.shL]=a;o=r}return o}));
  for(const k of [11,12,13,3,4,5]){const p=rings[IS][k],e=(k===12||k===4)?1:.6;p[0]+=Math.sign(p[0])*.012*e;p[1]+=.006*e}
  M.pin=new Set([11,12,13,3,4,5].map(k=>rings[IS][k]));
  // faces do tronco, deixando as cavas abertas
  const skip=(i,k)=>(i===IA||i===IM)&&((k>=3&&k<=4)||(k>=11&&k<=12));
  for(let i=0;i<rings.length-1;i++){const A=rings[i],Bq=rings[i+1],o=avg(A.concat(Bq));M.tag={part:'torso',i};
    for(let k=0;k<16;k++){if(skip(i,k))continue;const k2=(k+1)%16;M.tri(A[k],Bq[k],Bq[k2],TW[i][k],TW[i+1][k],TW[i+1][k2],col,o);M.tri(A[k],Bq[k2],A[k2],TW[i][k],TW[i+1][k2],TW[i][k2],col,o)}}
  // ---- pescoço: base inclinada (mais baixa na frente, mais alta atrás), sobe até dentro da cabeça
  const NF=F(BP.filter(p=>p.bone===B.neck)),NB=[];
  for(let j=0;j<8;j++){const a=Math.PI/2+2*Math.PI*j/8,w=[Math.cos(a),0,Math.sin(a)],y=1.478-.022*Math.sin(a);NB.push(add(hit(NF,[0,y,-.012],w),mul(w,.016+.006*Math.abs(Math.cos(a))+PUSH)))}
  const NBW=wb(B.torso,.5,B.neck,.5);
  const S=rings[IS],cS=[0,1.36,-.01];M.tag={part:'neckfan'};
  for(let j=0;j<8;j++){const j2=(j+1)%8,a=2*j,b=2*j+1,c=(2*j+2)%16;
    M.tri(S[a],S[b],NB[j],TW[IS][a],TW[IS][b],NBW,col,cS);M.tri(S[b],S[c],NB[j2],TW[IS][b],TW[IS][c],NBW,col,cS);M.tri(S[b],NB[j2],NB[j],TW[IS][b],NBW,NBW,col,cS)}
  const nr=[NB],nw=[NBW];for(const y of [1.525,1.57]){nr.push(ring(NF,[0,y,y>1.55?.0:-.008],[1,0,0],[0,0,1],8,Math.PI/2,{push:.013+PUSH}));nw.push(y>1.55?wb(B.neck,.4,B.head,.6):wb(B.neck,1))}
  M.tag={part:'neck'};M.tube(nr,nw,col,null,null);
  // ---- cabeça: maior (escala em torno do alto do pescoço), sem rosto
  const hp=BP.filter(p=>p.bone===B.head);const HF=F([hp[0],hp[1],hp[2]]),hr=[],hw=[],HS=opt.headScale||1.14,PV=[0,1.565,.018],HD=[0,-.014,0];
  const hys=[1.528,1.552,1.58,1.615,1.65,1.685,1.715,1.736];
  for(const y of hys){const c=[0,y,y<1.6?.02:0];hr.push(ring(HF,c,[1,0,0],[0,0,1],10,Math.PI/2).map(p=>add(add(PV,mul(sub(p,PV),HS)),HD)));hw.push(wb(B.head,1))}
  M.tag={part:'head'};M.tube(hr,hw,colH,add(add(PV,mul(sub([0,1.516,.028],PV),HS)),HD),add(add(PV,mul(sub([0,1.747,-.008],PV),HS)),HD));
  // ---- braços: nascem da cava do tronco
  for(const s of [1,-1]){const k=s>0?'L':'R',sh=J['sh'+k],d=J['dir'+k],ba=B['sh'+k],bf=B['el'+k];
    const u=nrm(crs(d,[0,0,1])),v=nrm(crs(u,d));
    const AF=F(BP.filter(p=>(p.bone===ba||p.bone===bf)&&!p.hand));
    const K=s>0?[13,12,11]:[3,4,5];
    const loop=[rings[IA][K[0]],rings[IA][K[1]],rings[IA][K[2]],rings[IM][K[2]],rings[IS][K[2]],rings[IS][K[1]],rings[IS][K[0]],rings[IM][K[0]]];
    const loopW=[TW[IA][K[0]],TW[IA][K[1]],TW[IA][K[2]],TW[IM][K[2]],TW[IS][K[2]],TW[IS][K[1]],TW[IS][K[0]],TW[IM][K[0]]];
    const t0=dot(sub(avg(loop),sh),d),ts=[t0,.03,.08,.14,.2,.25,.29,.325,.37,.42,.47,.52,.55];
    const ws=ts.map(t=>t<.05?wb(B.torso,.25,ba,.75):t<.1?wb(B.torso,.07,ba,.93):t<.27?wb(ba,1):t<.31?wb(ba,.55,bf,.45):t<.34?wb(ba,.2,bf,.8):wb(bf,1));
    M.tag={part:'arm',side:s};loft(M,AF,loop,loopW,ts.map(t=>add(sh,mul(d,t))),()=>({u,v}),ws,col,add(sh,mul(d,.565)),{push:i=>.005+PUSH+(i===1?.011:i===2?.005:0),spread:3,wEnd:wb(bf,1)});
    // mão: luva (palma + dedos juntos) e polegar
    const HP=BP.filter(p=>p.hand),HFn=F(HP.slice(s>0?0:3,s>0?3:6).filter((p,i)=>i<2)),mr=[],mw=[];
    for(const t of [.54,.575,.61,.645,.675,.70])mr.push(ring(HFn,add(sh,mul(d,t)),u,v,6,0,{push:.004})),mw.push(wb(bf,1));
    M.tag={part:'hand',side:s};M.tube(mr,mw,colHand,null,add(sh,mul(d,.716)));
    const thp=HP[s>0?2:5],TFn=F([thp]),a0=add(add(J['wr'+k],mul(d,.02)),[0,0,.028]),a1=add(add(J['wr'+k],mul(d,.065)),[0,0,.045]),td=nrm(sub(a1,a0)),tu=nrm(crs(td,[1,0,0])),tv=nrm(crs(tu,td)),trr=[],tw=[];
    for(const t of [0,.5,1])trr.push(ring(TFn,lerp(a0,a1,t),tu,tv,4,Math.PI/4,{push:.002})),tw.push(wb(bf,1));
    M.tag={part:'thumb',side:s};M.tube(trr,tw,colHand,null,add(a1,mul(td,.01)))}
  // ---- pernas: nascem da abertura da bacia, com a virilha no meio
  const R0=rings[0],W0=TW[0],crotch=[0,.835,-.006],CW=wb(B.root,.5,B.hipL,.25,B.hipR,.25);
  for(const s of [1,-1]){const k=s>0?'L':'R',hp=J['hp'+k],kn=J['kn'+k],an=J['an'+k],bt=B['hip'+k],bs=B['knee'+k];
    const LP=BP.filter(p=>(p.bone===bt||p.bone===bs)),foot=LP.filter(p=>p.hi[1]<.1),leg=LP.filter(p=>p.hi[1]>=.1);
    const LF0=F(leg),LH=F(BP.filter(p=>p.bone===B.root).concat(leg)),LF=(x,y,z)=>y>.76?Math.max(LH(x,y,z),-s*x-.004):LF0(x,y,z);
    const idx=s>0?[8,9,10,11,12,13,14,15,0]:[0,1,2,3,4,5,6,7,8];
    const loop=idx.map(i=>R0[i]).concat([crotch]),loopW=idx.map(i=>W0[i]).concat([CW]);
    const ysL=[.885,.815,.75,.69,.62,.56,.515,.485,.45,.41,.36,.31,.26,.21,.16,.12,.09];
    const cen=ysL.map(y=>{const c=y>.49?lerp(kn,hp,(y-.49)/(.88-.49)):lerp(an,kn,(y-.085)/(.49-.085));return [c[0],y,c[2]]});
    const ws=ysL.map(y=>y>.86?null:y>.78?wb(B.root,.3,bt,.7):y>.53?wb(bt,1):y>.5?wb(bt,.6,bs,.4):y>.47?wb(bt,.35,bs,.65):wb(bs,1));
    M.tag={part:'leg',side:s};loft(M,LF,loop,loopW,cen,()=>({u:[1,0,0],v:[0,0,1]}),ws,col,[an[0],.075,an[2]],{push:i=>(i>1?.007:.004)+PUSH,spread:4,wEnd:wb(bs,1)});
    const FF=F(foot.concat(leg.filter(p=>p.lo[1]<.2))),fr=[],fw=[];
    for(const z of [-.06,-.035,0,.04,.08,.12,.155]){const y=z<0?.045:.045-(z/.16)*.018;fr.push(ring(FF,[s*.094,y,z],[1,0,0],[0,1,0],8,Math.PI/8,{push:.005}).map(p=>[p[0],Math.max(.004,p[1]),p[2]]));fw.push(wb(bs,1))}
    M.tag={part:'foot',side:s};M.tube(fr,fw,col,[s*.093,.04,-.075],[s*.096,.026,.176])}
  M.ref={ys,ts:[0,.03,.08,.14,.2,.25,.29,.325,.37,.42,.47,.52,.55],ysL:[.885,.815,.75,.69,.62,.56,.515,.485,.45,.41,.36,.31,.26,.21,.16,.12,.09]};
  return M}

// suavização (Taubin): relaxa quinas e triângulos amassados nas junções sem encolher o corpo
function relax(M,it,ymax){const id=new Map(),V=[];M.P.forEach(p=>{if(!id.has(p)){id.set(p,V.length);V.push(p)}});
  const nb=V.map(()=>new Set());for(let i=0;i<M.P.length;i+=3){const a=id.get(M.P[i]),b=id.get(M.P[i+1]),c=id.get(M.P[i+2]);nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b)}
  // só o componente ligado ao primeiro vértice (tronco + braços + pernas + base do pescoço)
  const on=new Uint8Array(V.length),st=[0];on[0]=1;while(st.length){const v=st.pop();for(const u of nb[v])if(!on[u]){on[u]=1;st.push(u)}}
  const mov=V.map((p,i)=>on[i]&&p[1]<ymax&&nb[i].size>2&&!(M.pin&&M.pin.has(p)));
  const step=f=>{const D=V.map((p,i)=>{if(!mov[i])return null;let x=0,y=0,z=0;for(const u of nb[i]){x+=V[u][0];y+=V[u][1];z+=V[u][2]}const n=nb[i].size;return [x/n-p[0],y/n-p[1],z/n-p[2]]});
    D.forEach((d,i)=>{if(d){V[i][0]+=f*d[0];V[i][1]+=f*d[1];V[i][2]+=f*d[2]}})};
  for(let k=0;k<it;k++){step(.5);step(-.53)}}
// corpo menos comprido: tudo acima da cintura desce um pouco (o braço só é transladado, não encurta)
const Y0=1.0,CMP=.935,Y=y=>y<Y0?y:Y0+(y-Y0)*CMP,DSH=Y(J.shL[1])-J.shL[1];
function compress(M){const done=new Set();for(let i=0;i<M.P.length;i++){const p=M.P[i];if(done.has(p))continue;done.add(p);const w=M.W[i];
    let a=0,t=0;for(const k in w){t+=w[k];if(+k===B.shL||+k===B.elL||+k===B.shR||+k===B.elR)a+=w[k]}a/=t||1;p[1]=(1-a)*Y(p[1])+a*(p[1]+DSH)}}
const BONES=Bn.BONES.map(b=>{const o=Object.assign({},b),arm=/^(sh|el)/.test(b.n);o.at=arm?[b.at[0],b.at[1]+DSH,b.at[2]]:[b.at[0],Y(b.at[1]),b.at[2]];return o});
function pack(M){const n=M.P.length,pos=new Float32Array(n*3),nr=new Float32Array(n*3),col=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),idx=new Uint32Array(n);
  for(let i=0;i<n;i+=3){const a=M.P[i],b=M.P[i+1],c=M.P[i+2];let f=crs(sub(b,a),sub(c,a));const l=Math.hypot(f[0],f[1],f[2])||1;f=mul(f,1/l);
    for(let j=0;j<3;j++){const p=M.P[i+j];pos.set(p,(i+j)*3);nr.set(f,(i+j)*3);col.set(M.C[i+j],(i+j)*3);
      const w=Object.entries(M.W[i+j]).sort((x,y)=>y[1]-x[1]).slice(0,4);let t=0;w.forEach(e=>t+=e[1]);w.forEach((e,q)=>{si[(i+j)*4+q]=+e[0];sw[(i+j)*4+q]=e[1]/t})}}
  for(let i=0;i<n;i++)idx[i]=i;
  return {pos,nrm:nr,col,skinIndex:si,skinWeight:sw,index:idx,tris:n/3}}

// ================= ROUPAS LOW POLY =================
// cada peça de roupa é uma cópia das faces do corpo, empurrada para fora pela normal do vértice;
// os pesos são os mesmos do corpo, então a roupa dobra junto, sem atravessar.
const HEX=h=>[((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255];
// ---- sabre de oficial (modelo 1803): no espaço do sabre, y vai do punho para a ponta, +z é o fio (lado convexo), +x a face.
// A lâmina curva para o lado do dorso (−z). SABRE_SHEATH é onde ele fica embainhado (no espaço do corpo, quadril esquerdo).
const SAB={y0:.065,y1:.93,K:.052};
function sabreLine(y){const u=Math.max(0,(y-SAB.y0)/(SAB.y1-SAB.y0));return [0,y,-SAB.K*u*u]}
function sabreTan(y){const u=Math.max(0,(y-SAB.y0)/(SAB.y1-SAB.y0));return nrm([0,1,-2*SAB.K*u/(SAB.y1-SAB.y0)])}
const SABRE_SHEATH=(function(){const mouth=[.198,.955,.075],y=nrm([.06,-.78,-.62]),z0=[0,-.5,.86],z=nrm(sub(z0,mul(y,dot(z0,y)))),x=crs(y,z);
  return {o:sub(mouth,mul(y,.062)),x,y,z}})();
// espada reta do porta-bandeira: pende do quadril esquerdo um pouco mais em pé que o sabre
const SWORD_SHEATH=(function(){const mouth=[.212,.935,.03],y=nrm([.045,-1,-.24]),z0=[0,-.5,.86],z=nrm(sub(z0,mul(y,dot(z0,y)))),x=crs(y,z);
  return {o:sub(mouth,mul(y,.062)),x,y,z}})();
// bocal das correias do porta-bandeira (espaço do corpo): o pé da haste encaixa aqui na marcha. axis = eixo do copo.
const ENSIGN={socket:[-.0878,.83,.1496],axis:nrm([-.15,1,-.06]),bucket:[-.08,.885]};   // o build confere o balde (mesmos números)   // o build confere o bocal (mesmos números)
function sheathPt(F,p){return add(F.o,add(add(mul(F.x,p[0]),mul(F.y,p[1])),mul(F.z,p[2])))}
function sheathDir(F,d){return nrm(add(add(mul(F.x,d[0]),mul(F.y,d[1])),mul(F.z,d[2])))}
// pistola enfiada na faixa, do lado direito da barriga: coronha para cima, cano descendo por dentro da faixa
const SILV=0xc9ccd1,SILV2=0x9a9ea5;   // prata (punhos e guarnições do cirurgião e do tambor)
const PAL={skin:HEX(0xe2b896),zskin:HEX(0x8a9e84),coat:HEX(0xb4302a),zcoat:HEX(0x6e2a24),blue:HEX(0x2c3462),white:HEX(0xece6d6),zwhite:HEX(0x9e9886),
  trou:HEX(0x8a8c8a),ztrou:HEX(0x67685f),blk:HEX(0x26262a),shako:HEX(0x1f1f24),gold:HEX(0xc99a38),plume:HEX(0xf0ece4),red:HEX(0xb8302a),
  pack:HEX(0x3c3e46),blanket:HEX(0x7e868c),sack:HEX(0xd6cebb),wound:HEX(0x4e0c0c),hair:HEX(0x5a3622),zhair:HEX(0x2e2218)};
function vinfo(M){const id=new Map(),V=[],N=[],W=[];
  M.P.forEach((p,i)=>{if(!id.has(p)){id.set(p,V.length);V.push(p);N.push([0,0,0]);W.push(M.W[i])}});
  for(let i=0;i<M.P.length;i+=3){const a=M.P[i],b=M.P[i+1],c=M.P[i+2],n=crs(sub(b,a),sub(c,a));for(const p of [a,b,c]){const q=N[id.get(p)];q[0]+=n[0];q[1]+=n[1];q[2]+=n[2]}}
  for(let i=0;i<N.length;i++){const l=Math.hypot(N[i][0],N[i][1],N[i][2]);N[i]=l>1e-12?mul(N[i],1/l):[0,1,0]}
  return {id,V,N,W}}
function garment(M,info,o){const n0=M.P.length/3,map=new Map(),faces=[];
  const V=p=>{let q=map.get(p);if(!q){q=add(p,mul(info.N[info.id.get(p)],o.off(p)));map.set(p,q)}return q},Wt=p=>info.W[info.id.get(p)];
  for(let f=0;f<n0;f++){const t=M.T[f];if(t.g)continue;const a=M.P[3*f],b=M.P[3*f+1],c=M.P[3*f+2],cen=avg([a,b,c]);if(o.sel(t,cen))faces.push([a,b,c,t,cen])}
  const E=new Map(),key=(a,b)=>{const i=info.id.get(a),j=info.id.get(b);return i<j?i+'_'+j:j+'_'+i};
  for(const [a,b,c] of faces)for(const [x,y] of [[a,b],[b,c],[c,a]]){const k=key(x,y);E.set(k,(E.get(k)||0)+1)}
  const tris=[];
  for(const [a,b,c,t,cen] of faces){M.tag={g:o.name,src:t};const col=o.col(t,cen);
    M.tri(V(a),V(b),V(c),Wt(a),Wt(b),Wt(c),col);tris.push([V(a),V(b),V(c),t,Wt(a),Wt(b),Wt(c)]);
    if(o.band!==false)for(const [x,y,z] of [[a,b,c],[b,c,a],[c,a,b]])if(E.get(key(x,y))===1){const oc=V(z),bc=o.bandCol||col;M.tag={g:o.name,band:true,src:t};
      M.tri(V(x),V(y),y,Wt(x),Wt(y),Wt(y),bc,oc);M.tri(V(x),y,x,Wt(x),Wt(y),Wt(x),bc,oc)}}
  return tris}
function ray(tris,o,d){let best=Infinity,bn=null,bt=null,bu=0,bv=0;
  for(const T of tris){const a=T[0],b=T[1],c=T[2],e1=sub(b,a),e2=sub(c,a),p=crs(d,e2),det=dot(e1,p);if(Math.abs(det)<1e-12)continue;const iv=1/det,s=sub(o,a),u=dot(s,p)*iv;if(u<0||u>1)continue;
    const q=crs(s,e1),v=dot(d,q)*iv;if(v<0||u+v>1)continue;const t=dot(e2,q)*iv;if(t>1e-6&&t<best){best=t;bn=nrm(crs(e1,e2));bt=T;bu=u;bv=v}}
  if(best===Infinity)return null;if(dot(bn,d)>0)bn=mul(bn,-1);const r={p:add(o,mul(d,best)),n:bn,t:best};
  // pesos dos ossos no ponto (quando os triângulos são de uma roupa): a peça presa ali deforma junto com o pano
  if(bt&&bt[4]){const w={},k=[1-bu-bv,bu,bv];for(let j=0;j<3;j++)for(const bo in bt[4+j])w[bo]=(w[bo]||0)+k[j]*bt[4+j][bo];r.w=w}return r}
// peças sólidas simples
function box(M,c,ax,ay,az,col,w){const P=[];for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1])P.push(add(add(add(c,mul(ax,i)),mul(ay,j)),mul(az,k)));
  const F=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];for(const f of F){M.tri(P[f[0]],P[f[1]],P[f[2]],w,w,w,col,c);M.tri(P[f[0]],P[f[2]],P[f[3]],w,w,w,col,c)}}
function cylinder(M,a,b,r,N,col,w,r2){const d=nrm(sub(b,a)),u=nrm(crs(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),v=crs(d,u),A=[],Bq=[];r2=r2===undefined?r:r2;
  for(let k=0;k<N;k++){const t=2*Math.PI*k/N,e=add(mul(u,Math.cos(t)),mul(v,Math.sin(t)));A.push(add(a,mul(e,r)));Bq.push(add(b,mul(e,r2)))}
  M.tube([A,Bq],[w,w],col,a,b)}
function blob(M,c,r,N,Rn,col,w){const rings=[];for(let i=1;i<Rn;i++){const ph=Math.PI*i/Rn-Math.PI/2,R=[];for(let k=0;k<N;k++){const t=2*Math.PI*k/N;R.push([c[0]+r[0]*Math.cos(ph)*Math.cos(t),c[1]+r[1]*Math.sin(ph),c[2]+r[2]*Math.cos(ph)*Math.sin(t)])}rings.push(R)}
  M.tube(rings,rings.map(()=>w),col,[c[0],c[1]-r[1],c[2]],[c[0],c[1]+r[1],c[2]])}
// fita sobre a superfície (correias)
function ribbon(M,pts,nrs,wd,th,col,wf){const n=pts.length,L=[],R=[],LT=[],RT=[],W=[];
  for(let i=0;i<n;i++){const T=nrm(sub(pts[Math.min(i+1,n-1)],pts[Math.max(i-1,0)])),N=nrs[i],Bv=nrm(crs(N,T)),P=add(pts[i],mul(N,.003));
    L.push(add(P,mul(Bv,wd/2)));R.push(add(P,mul(Bv,-wd/2)));LT.push(add(L[i],mul(N,th)));RT.push(add(R[i],mul(N,th)));W.push(wf(pts[i]))}
  for(let i=0;i<n-1;i++){const below=sub(pts[i],mul(nrs[i],.05)),mid=add(pts[i],mul(nrs[i],th/2));
    M.tri(LT[i],RT[i],RT[i+1],W[i],W[i],W[i+1],col,below);M.tri(LT[i],RT[i+1],LT[i+1],W[i],W[i+1],W[i+1],col,below);
    M.tri(L[i],LT[i],LT[i+1],W[i],W[i],W[i+1],col,mid);M.tri(L[i],LT[i+1],L[i+1],W[i],W[i+1],W[i+1],col,mid);
    M.tri(R[i],RT[i+1],RT[i],W[i],W[i+1],W[i],col,mid);M.tri(R[i],R[i+1],RT[i+1],W[i],W[i+1],W[i+1],col,mid)}
  for(const [i,j] of [[0,1],[n-1,n-2]]){M.tri(L[i],R[i],RT[i],W[i],W[i],W[i],col,pts[j]);M.tri(L[i],RT[i],LT[i],W[i],W[i],W[i],col,pts[j])}}
function prng(seed){let s=seed;return ()=>{s=(s*16807)%2147483647;return s/2147483647}}

function dress(M,kind,opt){LASTX={};const Z=kind==='infectado',CAP=kind==='capitao',EN=kind==='porta',SUR=kind==='cirurgiao',SG=kind==='sargento',TB=kind==='tambor',PIO=kind==='pioneiro',C=CAP||EN||SUR,LG=C||SG||TB||!!(opt&&opt.calcaLonga),info=vinfo(M),rnd=prng(7);   // C = oficial (capitão, porta-bandeira, cirurgião)
  const DLACE=HEX(0xe0b93a);   // galão amarelo-ouro dos tambores
  const coatCol=Z?PAL.zcoat:C?HEX(0xc4262a):PAL.coat,laceC=C?PAL.gold:TB?DLACE:null;   // oficial: escarlate mais vivo e galão dourado
  const ysL=M.ref.ysL,ts=M.ref.ts;
  const armT=p=>{const k=p[0]>0?'L':'R';return dot(sub(p,J['sh'+k]),J['dir'+k])};
  const isArm=p=>Math.abs(p[0])>.21&&armT(p)>.1;
  const W=(b,v)=>wb(b,v);
  // ---- casaca (tronco + ombros + mangas) com punhos azuis
  const holes=Z?[[.07,1.2,.11,.045],[-.09,1.05,.1,.04],[.12,1.35,-.08,.05],[-.04,1.3,-.11,.045]]:[];
  const coatSel=(t,c)=>{if(t.cap)return false;
    if(holes.some(h=>Math.hypot(c[0]-h[0],c[1]-h[1],c[2]-h[2])<h[3]))return false;
    if(t.part==='torso')return t.i>=1;if(t.part==='neckfan')return true;
    if(t.part==='arm'){if(Z&&t.side>0)return t.i<6||(t.i===6&&rnd()<.6);return t.i<=10}return false};
  const coatTris=garment(M,info,{name:'coat',sel:coatSel,
    off:p=>{if(isArm(p))return armT(p)>.445?.021:.013;let o=.014;if(p[1]<.99)o+=.007*sm(.99,.93,p[1]);if(p[2]>.02&&p[1]>1.1&&p[1]<1.4)o+=.004;return o},
    col:(t,c)=>t.part==='arm'&&t.i>=10?PAL.blue:coatCol});
  // ---- gola alta azul
  const golaTris=garment(M,info,{name:'gola',sel:t=>t.part==='neck'&&t.i===0&&!t.cap,off:()=>.015,col:()=>PAL.blue});
  // ---- calça (bacia + pernas até a canela)
  const trouTris=garment(M,info,{name:'calca',sel:t=>!t.cap&&((t.part==='torso'&&t.i<=1)||(t.part==='leg'&&(LG||ysL[t.i+1]>=.119))),
    off:p=>p[1]>.8?.011:p[1]>.5?.015:LG&&p[1]<.26?.013+(.26-p[1])*.1:.012,col:()=>Z?PAL.ztrou:PAL.trou});
  // ---- polainas e sapatos
  if(!LG)garment(M,info,{name:'polaina',sel:t=>t.part==='leg'&&(t.cap||ysL[t.i]<=.311),off:p=>p[1]>.28?.019:.022,col:()=>PAL.blk});
  else garment(M,info,{name:'polaina',sel:t=>t.part==='leg'&&t.cap,off:()=>.012,col:()=>PAL.blk,band:false});
  // porta-bandeira: a boca da calça cinza tem uma barra de couro marrom por cima do sapato
  if(EN)garment(M,info,{name:'barra',sel:t=>t.part==='leg'&&!t.cap&&ysL[t.i]<=.21,off:p=>.021,col:()=>HEX(0x7a5530)});
  garment(M,info,{name:'sapato',sel:t=>t.part==='foot',off:p=>.015,col:()=>PAL.blk,band:false});
  // v87: a boca da calça comprida cai por cima do calçado (o porta-bandeira fica com a barra de couro à vista)
  if(LG&&!EN){const c2=PAL.trou.map(v=>v*.93);for(const sd of [1,-1]){let cx=0,cz=0,r=0;const T=[];for(let f=0;f<M.P.length/3;f++){const t=M.T[f];if(t.g||t.part!=='leg')continue;for(let k=0;k<3;k++){const q=M.P[3*f+k];if(q[0]*sd>0&&q[1]<.1&&q[1]>.08)T.push(q)}}
      if(!T.length)continue;for(const q of T){cx+=q[0];cz+=q[2]}cx/=T.length;cz/=T.length;for(const q of T)r=Math.max(r,Math.hypot(q[0]-cx,q[2]-cz));
      const w=wb(sd>0?B.kneeL:B.kneeR,1),R=(y,g,gz,dz)=>{const A=[];for(let k=0;k<8;k++){const th=Math.PI/8+2*Math.PI*k/8;A.push([cx+Math.cos(th)*(r+g),y,cz+dz+Math.sin(th)*(r+gz)])}return A};
      M.tag={g:'calca'};M.tube([R(.14,.028,.028,0),R(.088,.034,.04,.008),R(.036,.038,.058,.022)],[w,w,w],c2,null,null)}}
  // ---- cabelo: pinta as faces de trás e de cima da cabeça
  const HV=[];for(let f=0;f<M.P.length/3;f++)if(M.T[f].part==='head')HV.push(M.P[3*f]);const hc=avg(HV);
  const hairC=opt.hair||(Z?PAL.zhair:PAL.skin);
  for(let f=0;f<M.P.length/3;f++){const t=M.T[f];if(t.part!=='head')continue;const c=avg([M.P[3*f],M.P[3*f+1],M.P[3*f+2]]);
    if((c[2]<hc[2]+.012&&c[1]>hc[1]-.055)||c[1]>hc[1]+.075)M.C[3*f]=M.C[3*f+1]=M.C[3*f+2]=hairC}
  // ---- abas da casaca: saem da lateral do quadril e vão até a fenda atrás, em triângulo (largas em cima, estreitas embaixo),
  //      caindo reto abaixo do traseiro; o forro branco virado aparece na borda de fora
  const tailTris=[];
  {const AX=-.01,rAt=(deg,y)=>{const th=deg*Math.PI/180+.0011,d=[Math.sin(th),0,Math.cos(th)],h=ray(trouTris,add([0,y,AX],mul(d,.7)),mul(d,-1));return h?Math.hypot(h.p[0],h.p[2]-AX):0};
    const LONG=CAP,rows=LONG?[.955,.92,.885,.85,.815,.78,.745,.71,.675,.64,.605,.57,.535]:[.955,.922,.889,.856,.823,.79,.757,.724,.692,.662],R=rows.length,NC=7,coatC=coatCol,whC=Z?PAL.zwhite:PAL.white;
    const thOut=y=>LONG?86+84*Math.pow(Math.min(1,(.955-y)/.42),.85):86+66*Math.pow((.955-y)/.293,.85);
    const drape=(deg,y)=>{let m=0;for(let yy=.955;yy>=y-1e-6;yy-=.033)m=Math.max(m,rAt(deg,Math.max(yy,y)));return Math.max(m,rAt(deg,y))+.013};
    for(const s of [1,-1]){const O=[],I=[],TWt=[],DG=[];
      rows.forEach((y,r)=>{const Or=[],Ir=[],Dr=[];for(let c=0;c<NC;c++){const u=c/(NC-1),deg=s*(177.5-u*(177.5-thOut(y))),th=deg*Math.PI/180,d=[Math.sin(th),0,Math.cos(th)],rad=drape(deg,y);
          const p=add([0,y,AX],mul(d,rad));Ir.push(p);Or.push(add(p,mul(d,.009)));Dr.push(d)}
        O.push(Or);I.push(Ir);DG.push(Dr);const f=sm(.94,.68,y)*.5;TWt.push(f>0?wb(B.root,1-f,s>0?B.hipL:B.hipR,f):wb(B.root,1))});
      const cut=(r,c)=>Z&&r>=R-4&&prng(17+c*11+r*5+(s>0?70:0))()<.3+.18*(r-R+4);
      M.tag={g:'abas'};
      for(let r=0;r<R-1;r++)for(let c=0;c<NC-1;c++){if(cut(r+1,c))continue;const w1=TWt[r],w2=TWt[r+1],ax=[0,(rows[r]+rows[r+1])/2,AX],far=add(ax,mul(DG[r][c],1.5));
        const wh=c===NC-2&&rows[r+1]<.93,col=wh?whC:coatC;
        M.tri(O[r][c],O[r+1][c],O[r+1][c+1],w1,w2,w2,col,ax);M.tri(O[r][c],O[r+1][c+1],O[r][c+1],w1,w2,w1,col,ax);tailTris.push([O[r][c],O[r+1][c],O[r+1][c+1]],[O[r][c],O[r+1][c+1],O[r][c+1]]);
        M.tri(I[r][c],I[r+1][c],I[r+1][c+1],w1,w2,w2,coatC,far);M.tri(I[r][c],I[r+1][c+1],I[r][c+1],w1,w2,w1,coatC,far);
        const low=r===R-2||cut(r+2,c);if(low){const m=add(lerp(I[r][c],I[r][c+1],.5),[0,.04,0]);M.tri(O[r+1][c],I[r+1][c],I[r+1][c+1],w2,w2,w2,c>=NC-2?whC:coatC,m);M.tri(O[r+1][c],I[r+1][c+1],O[r+1][c+1],w2,w2,w2,c>=NC-2?whC:coatC,m)}
        for(const cc of [c,c+1]){const edge=(cc===0)||(cc===NC-1)||(cc===c&&cut(r+1,c-1))||(cc===c+1&&cut(r+1,c+1));if(!edge)continue;const m=lerp(I[r][c],I[r][c+1],.5),ec=cc===NC-1&&rows[r+1]<.93?whC:coatC;
          M.tri(O[r][cc],I[r][cc],I[r+1][cc],w1,w1,w2,ec,m);M.tri(O[r][cc],I[r+1][cc],O[r+1][cc],w1,w2,w2,ec,m)}}}}
  // empurra uma peça para fora do pano (aba/casaca/calça) quando ela ficaria por dentro
  const pushOut=(p,m)=>{const d=nrm([p[0],0,p[2]+.01]),o=add([0,p[1],-.01],mul(d,.8)),h=ray(tailTris.concat(trouTris),o,mul(d,-1));if(!h)return p;
    const rh=Math.hypot(h.p[0],h.p[2]+.01),rp=Math.hypot(p[0],p[2]+.01);return rp<rh+m?add(p,mul(d,rh+m-rp)):p};
  // ---- correias, galões, botões, platinas (tudo colado na casaca)
  const whiteC=Z?PAL.zwhite:PAL.white,PEW=HEX(0xc9c9c0);
  const wAt=p=>p[1]<.94?wb(B.root,1):p[1]<1.08?wb(B.root,1-sm(.94,1.08,p[1]),B.torso,sm(.94,1.08,p[1])):wb(B.torso,1);
  const torsoTris=coatTris.filter(t=>t[3].part==='torso'||t[3].part==='neckfan');
  const proj=(x,y,from)=>{x+=.0013;const o=from==='f'?[x,y,.6]:from==='b'?[x,y,-.6]:[x,2,y],d=from==='f'?[0,0,-1]:from==='b'?[0,0,1]:[0,-1,0];return ray(torsoTris,o,d)};
  const around=(y,th,tris,zc0)=>{const d=[Math.cos(th),0,Math.sin(th)];return ray(tris||torsoTris,[d[0]*.6,y,(zc0||0)+d[2]*.6],mul(d,-1))};
  const path=(list)=>{const P=[],N=[];for(const [x,y,f] of list){const h=f==='a'?around(y,x):proj(x,y,f);if(h){P.push(h.p);N.push(h.n)}}return [P,N]};
  M.tag={g:'galao'};
  // galões brancos: 9 de cada lado, saem do meio do peito e contornam o corpo até a lateral
  for(let i=0;i<9;i++){const y=1.385-i*.045,phEnd=.92-i*.012;
    if(EN)continue;
    if(C){const h=proj(0,y,'f');if(h){const n=h.n,u=nrm(crs([0,1,0],n)),v=crs(n,u);M.tag={g:'botao'};sloft(M,[{c:add(h.p,mul(n,.004)),u,v,a:.0066,b:.0066},{c:add(h.p,mul(n,.0075)),u,v,a:.0046,b:.0046}],8,wb(B.torso,1),PAL.gold);M.tag={g:'galao'}}continue}
    for(const s of [1,-1]){const P=[],N=[];for(let k=0;k<=9;k++){const ph=.075+(phEnd-.075)*k/9,h=around(y-(k===9?.003:0),Math.PI/2-s*ph);if(!h)break;P.push(h.p);N.push(h.n)}
      if(P.length>1)ribbon(M,P,N,.012,.0026,TB?DLACE:whiteC,wAt)}
    if(!Z||i%3){const h=proj(.016,y,'f');if(h){const n=h.n,u=nrm(crs([0,1,0],n)),v=crs(n,u);M.tag={g:'botao'};sloft(M,[{c:add(h.p,mul(n,.004)),u,v,a:.0068,b:.0068},{c:add(h.p,mul(n,.0075)),u,v,a:.0048,b:.0048}],8,wb(B.torso,1),PEW);M.tag={g:'galao'}}}}
  // porta-bandeira: lapelas azuis abotoadas por cima do peito, com a ponta de cima virada (triângulos azuis com galão) mostrando
  // a gravata preta e o babado branco da camisa; duas fileiras de botões dourados aos pares
  if(EN){for(let f=0;f<M.P.length/3;f++){const t=M.T[f];if(!t.g||(t.g!=='coat'&&t.g!=='gola'))continue;const c=avg([M.P[3*f],M.P[3*f+1],M.P[3*f+2]]);if(c[2]<.02)continue;const ax=Math.abs(c[0]);let col=null;
      if(t.g==='gola'){if(ax<.03)col=HEX(0x18181c)}
      else if(c[1]>1.405&&ax<.022)col=HEX(0xf2efe6);
      else if(c[1]>1.35&&ax<.016+(c[1]-1.35)*1.15&&ax>.004)col=PAL.blue;
      if(col)M.C[3*f]=M.C[3*f+1]=M.C[3*f+2]=col}
    for(const s of [1,-1]){const P=[],N=[];for(const [x,y] of [[.016,1.35],[.04,1.39],[.07,1.43],[.09,1.465]]){const h=proj(s*x,y,'f');if(h){P.push(add(h.p,mul(h.n,.002)));N.push(h.n)}}if(P.length>1){M.tag={g:'galao'};ribbon(M,P,N,.007,.002,PAL.gold,()=>wb(B.torso,1))}}
    for(const y of [1.33,1.3,1.24,1.21,1.15,1.12,1.06,1.03])for(const x of [.052,-.052]){const h=proj(x,y,'f');if(!h)continue;const n=h.n,u=nrm(crs([0,1,0],n)),v=crs(n,u);M.tag={g:'botao'};
      sloft(M,[{c:add(h.p,mul(n,.004)),u,v,a:.0064,b:.0064},{c:add(h.p,mul(n,.0074)),u,v,a:.0044,b:.0044}],8,wb(B.torso,1),PAL.gold)}}
  // galão em volta da borda da gola
  {const P=[],N=[];for(let k=0;k<=12;k++){const h=around(1.514,Math.PI/2+2*Math.PI*k/12,golaTris,-.006);if(h){P.push(h.p);N.push(h.n)}}if(P.length>3)ribbon(M,P,N,.008,.002,laceC||whiteC,()=>wb(B.neck,.7,B.torso,.3))}
  // correias cruzadas: do ombro, pela frente, até o quadril oposto; por trás, até a cartucheira (dir.) e a baioneta (esq.)
  const beltEnd={};
  // correias cruzadas: cada uma é um laço inteiro — sobe pelo ombro, desce cruzando o peito, contorna o quadril pelo lado,
  // sobe cruzando as costas e volta ao ombro (X na frente e X atrás). A da esquerda carrega a cartucheira; a da direita, a baioneta.
  const rd=deg=>{const th=deg*Math.PI/180+.0013,d=[Math.sin(th),0,Math.cos(th)];return ray(torsoTris,add([0,0,-.01],mul(d,.7)),mul(d,-1))};
  const aroundDeg=(deg,y)=>{const th=deg*Math.PI/180+.0013,d=[Math.sin(th),0,Math.cos(th)];return ray(torsoTris,add([0,y,-.01],mul(d,.7)),mul(d,-1))};
  for(const s of (C?[]:[1,-1])){const K=[[s*.118,.012,'t'],[s*.118,.034,'t'],[s*36,1.43],[s*18,1.33],[0,1.225],[-s*20,1.125],[-s*45,1.035],[-s*70,.99],[-s*90,.972],[-s*112,.972],[-s*135,.985],
      [-s*150,1.06],[-s*165,1.14],[-s*180,1.22],[-s*195,1.3],[-s*210,1.37],[-s*222,1.42],[s*.118,-.07,'t'],[s*.118,-.042,'t'],[s*.118,-.014,'t']];
    const list=[];for(let i=0;i<K.length;i++){list.push(K[i]);if(i<K.length-1&&!K[i][2]&&!K[i+1][2])list.push([(K[i][0]+K[i+1][0])/2,(K[i][1]+K[i+1][1])/2])}
    const P=[],N=[];for(const q of list){const h=q[2]==='t'?proj(q[0],q[1],'t'):aroundDeg(q[0],q[1]);if(h){P.push(h.p);N.push(h.n)}}
    M.tag={g:'correia'};ribbon(M,P,N,.032,s>0?.0062:.0085,whiteC,wAt);
    // ponto de onde pende a carga: o mais baixo do laço, atrás no quadril
    const target=s>0?[-.085,.97,-.12]:[.11,.97,-.1];let bi=0;P.forEach((p,i)=>{if(Math.hypot(p[0]-target[0],p[1]-target[1],p[2]-target[2])<Math.hypot(P[bi][0]-target[0],P[bi][1]-target[1],P[bi][2]-target[2]))bi=i});
    beltEnd[s]=[P[bi],N[bi]]}
  if(!Z&&!C){const h=proj(0,1.215,'f');if(h){const n=h.n,u=nrm(crs([0,1,0],n)),v=crs(n,u),c=add(h.p,mul(n,.0095));M.tag={g:'placa'};
      sloft(M,[{c,u,v,a:.025,b:.033,n:3.4},{c:add(c,mul(n,.004)),u,v,a:.024,b:.032,n:3.4},{c:add(c,mul(n,.006)),u,v,a:.019,b:.026,n:3}],10,wb(B.torso,1),PAL.gold)}}
  // platinas azuis com borla branca na ponta do ombro
  for(const s of (C||TB?[]:[1,-1])){const [P,N]=path([[s*.088,-.012,'t'],[s*.12,-.012,'t'],[s*.155,-.012,'t'],[s*.185,-.012,'t']]);if(P.length<2)continue;
    const w=wb(B.torso,.6,s>0?B.shL:B.shR,.4);M.tag={g:'platina'};ribbon(M,P,N,.043,.0035,whiteC,()=>w);ribbon(M,P,N,.032,.0058,PAL.blue,()=>w);
    if(!Z){const e=P[P.length-1],n=N[N.length-1],c=add(e,mul(n,.01)),secs=[];for(const [dz,r] of [[-.034,.004],[-.026,.01],[-.01,.013],[.01,.013],[.026,.01],[.034,.004]])secs.push({c:add(c,[0,-Math.abs(dz)*.25,dz]),u:[s,0,0],v:n,a:r*1.1,b:r,n:2});
      M.tag={g:'borla'};sloft(M,secs,6,w,PAL.white)}}
  // superfície da manga num ponto: t = distância do ombro ao longo do braço, ph = ângulo em volta (0 = lado de fora)
  // ponto na manga: s = lado (+1 esquerda), t = distância do ombro ao longo do braço, ph = ângulo (0 = face de fora, + = frente)
  const sleeve=(s,t,ph,dz)=>{const k=s>0?'L':'R',sh=J['sh'+k],d=J['dir'+k],u=nrm(crs(d,[0,0,1])),v=nrm(crs(u,d)),dir=nrm(add(mul(u,-Math.cos(ph)*s),mul(v,Math.sin(ph)))),a=add(sh,mul(d,t)),h=ray(coatTris,add(a,mul(dir,.25)),mul(dir,-1));return h?{p:add(h.p,mul(h.n,dz||.002)),n:h.n,w:h.w}:null};
  const withW=(p,w)=>{p.w=w;return p},byW=p=>p.w;
  // divisa (V de galão na manga): ponta para baixo (sargento) ou para cima (tambor)
  const chevron=(s,t0,dt,col,wd,up)=>{const P=[],N=[];for(let i=0;i<=10;i++){const ph=-1.15+2.3*i/10,t=t0+(up?1:-1)*dt*Math.abs(ph)/1.15,h=sleeve(s,t,ph,.003);if(h){P.push(withW(h.p,h.w));N.push(h.n)}}
    if(P.length>2){M.tag={g:'divisa'};ribbon(M,P,N,wd,.0025,col,byW)}};
  // sargento: três divisas brancas no braço direito, com o distintivo de sargento porta-bandeira em cima (a União e a coroa)
  if(SG){for(let k=0;k<3;k++)chevron(-1,.215+k*.032,.04,whiteC,.013,false);
    const h=sleeve(-1,.13,0,.004);if(h){const n=h.n,u=nrm(crs([0,1,0],n)),v=crs(n,u),w=h.w;M.tag={g:'divisa'};
      sloft(M,[{c:h.p,u,v,a:.024,b:.016,n:5},{c:add(h.p,mul(n,.003)),u,v,a:.023,b:.015,n:5}],10,w,PAL.blue);
      for(const [a,b] of [[[-.02,-.013],[.02,.013]],[[-.02,.013],[.02,-.013]],[[-.022,0],[.022,0]],[[0,-.015],[0,.015]]])ribbon(M,[add(add(h.p,mul(n,.0035)),add(mul(u,a[0]),mul(v,a[1]))),add(add(h.p,mul(n,.0035)),add(mul(u,b[0]),mul(v,b[1])))],[n,n],.0045,.001,PAL.red,()=>w);
      blob(M,add(add(h.p,mul(n,.004)),mul(v,.026)),[.012,.009,.004],6,4,PAL.gold,w)}}
  // tambor: asas azuis no alto do ombro com barras de galão, e divisas de galão subindo pelas mangas
  if(TB)for(const s of [1,-1]){const R=[];for(const [t,dz] of [[-.05,.004],[-.02,.007],[.01,.01],[.034,.013]]){const row=[];for(let j=0;j<=10;j++){const h=sleeve(s,t,-1.45+2.9*j/10,dz);row.push(h)}R.push(row)}
    M.tag={g:'asa'};for(let i=0;i<R.length-1;i++)for(let j=0;j<10;j++){const a=R[i][j],b=R[i+1][j],c=R[i+1][j+1],d=R[i][j+1];if(!a||!b||!c||!d)continue;const o=add(a.p,mul(a.n,-.3));
      M.tri(a.p,b.p,c.p,a.w,b.w,c.w,PAL.blue,o);M.tri(a.p,c.p,d.p,a.w,c.w,d.w,PAL.blue,o)}
    for(let j=1;j<10;j+=2){const P=[],N=[];for(let i=0;i<R.length;i++)if(R[i][j]){P.push(withW(add(R[i][j].p,mul(R[i][j].n,.002)),R[i][j].w));N.push(R[i][j].n)}if(P.length>1)ribbon(M,P,N,.009,.002,DLACE,byW)}
    {const P=[],N=[];for(let j=0;j<=10;j++){const h=R[R.length-1][j];if(h){P.push(withW(add(h.p,mul(h.n,.002)),h.w));N.push(h.n)}}if(P.length>1)ribbon(M,P,N,.008,.002,DLACE,byW)}
    for(let k=0;k<6;k++)chevron(s,.13+k*.048,.03,DLACE,.011,true)}
  // dragona do capitão (companhia de batalhão: só no ombro direito): alça dourada, meia-lua e franja de canutilho caindo sobre o braço
  if(C){const [P,N]=path([[-.088,-.012,'t'],[-.12,-.012,'t'],[-.155,-.012,'t'],[-.19,-.012,'t']]);if(P.length>1){const w=wb(B.torso,.55,B.shR,.45),wf=wb(B.torso,.3,B.shR,.7),GD=PAL.gold,GD2=HEX(0xb08428);
    M.tag={g:'dragona'};ribbon(M,P,N,.046,.004,GD,()=>w);
    const e=P[P.length-1],n=N[N.length-1],c=add(e,mul(n,.008)),ax=nrm(sub(P[P.length-1],P[0])),side=nrm(crs(n,ax));
    sloft(M,[{c,u:side,v:ax,a:.042,b:.03,n:2.4},{c:add(c,mul(n,.006)),u:side,v:ax,a:.04,b:.028,n:2.4},{c:add(c,mul(n,.01)),u:side,v:ax,a:.032,b:.02,n:2.2}],12,w,GD);
    for(let k=0;k<11;k++){const a=-Math.PI*.72+Math.PI*1.44*k/10,q=add(c,add(mul(side,Math.cos(a)*.04),mul(ax,Math.sin(a)*.028+.004))),dn=nrm(add([0,-1,0],mul(nrm([q[0]-e[0]*.6,0,q[2]-e[2]*.6]),.35)));
      sloft(M,[{c:q,u:[1,0,0],v:[0,0,1],a:.004,b:.004},{c:add(q,mul(dn,.058)),u:[1,0,0],v:[0,0,1],a:.0045,b:.0045}],4,wf,k%2?GD:GD2)}}}
  // punhos: três galões brancos no lado de fora
  for(const s of [1,-1]){if(Z&&s>0)continue;const k=s>0?'L':'R',sh=J['sh'+k],d=J['dir'+k],u=nrm(crs(d,[0,0,1])),v=nrm(crs(u,d));
    for(const ph of [-.78,-.26,.26,.78]){const dir=nrm(add(mul(u,-Math.cos(ph)),mul(v,Math.sin(ph)))),P=[],N=[];
      for(const t of [.472,.515]){const a=add(sh,mul(d,t)),h=ray(coatTris,add(a,mul(dir,.2)),mul(dir,-1));if(h){P.push(h.p);N.push(h.n)}}
      if(P.length===2){M.tag={g:'galao'};ribbon(M,P,N,.0075,.0025,laceC||whiteC,()=>wb(s>0?B.elL:B.elR,1))}}}
  // luvas brancas do oficial
  if(C)for(let f=0;f<M.P.length/3;f++){const t=M.T[f];if(t.part==='hand'||t.part==='thumb')M.C[3*f]=M.C[3*f+1]=M.C[3*f+2]=HEX(0xf1eee6)}
  if(Z){ // feridas: pinta faces do corpo nos rasgos
    for(let f=0;f<M.P.length/3;f++){const t=M.T[f];if(t.g||t.part!=='torso')continue;const c=avg([M.P[3*f],M.P[3*f+1],M.P[3*f+2]]);
      if(holes.some(h=>Math.hypot(c[0]-h[0],c[1]-h[1],c[2]-h[2])<h[3]*.8))M.C[3*f]=M.C[3*f+1]=M.C[3*f+2]=PAL.wound}}
  // faixa de seda carmesim na cintura, com o nó no quadril esquerdo e duas pontas com borla (stripe: listra da cor da divisa)
  const sash=(ends,stripe)=>{const CR=HEX(0xa8162e),CR2=HEX(0x86102a);const P=[],N=[];for(let d=-180;d<=180;d+=15){const h=aroundDeg(d,.995);if(h){P.push(h.p);N.push(h.n)}}M.tag={g:'faixa'};ribbon(M,P,N,.07,.007,CR,wAt);
    if(stripe)ribbon(M,P.map((p,i)=>add(p,mul(N[i],.0075))),N,.016,.002,stripe,wAt);
    const k=aroundDeg(72,.99);if(k){const kc=add(k.p,mul(k.n,.014)),wk=wb(B.root,.75,B.hipL,.25);blob(M,kc,[.022,.02,.018],8,5,CR2,wk);
      for(const [dx,dz,len] of ends==='longa'?[[.004,.014,.31],[.01,-.008,.37]]:[[.006,.012,.2],[.012,-.01,.245]]){const a=add(kc,[0,-.012,0]),b=pushOut(add(kc,[dx+.012,-len,dz]),.012),m=pushOut(lerp(a,b,.5),.012);
        pathLoft(M,[a,m,b],()=>[.009,.006],5,wk,CR,[1,0,0]);
        sloft(M,[{c:b,u:[1,0,0],v:[0,0,1],a:.008,b:.008},{c:add(b,[0,-.012,0]),u:[1,0,0],v:[0,0,1],a:.016,b:.014},{c:add(b,[0,-.05,0]),u:[1,0,0],v:[0,0,1],a:.02,b:.017},{c:add(b,[0,-.054,0]),u:[1,0,0],v:[0,0,1],a:.012,b:.01}],8,wk,CR2)}}};
  // bainha reta (espada de 1796): couro preto com bocal de latão com botão e ponteira dourada, e duas presilhas
  const swordScab=(slingCol,met,apart)=>{met=met||PAL.gold;const F=SWORD_SHEATH,wS=wb(B.root,1),BK=HEX(0x1c1c20),S=[];if(!apart){
    for(const [y,a,b] of [[.062,.0102,.0222],[.13,.0102,.0222],[.135,.0094,.021],[.5,.0088,.0185],[.8,.0078,.0152],[.83,.0082,.0158],[.88,.0062,.0105],[.9,.0035,.005]])S.push({y,c:sheathPt(F,[0,y,0]),a,b});
    M.tag={g:'bainha'};sloft(M,S.map(q=>({c:q.c,u:F.x,v:F.z,a:q.a,b:q.b,n:2.2})),8,wS,i=>{const y=S[i].y;return y<.13||y>=.8?met:BK});
    const st=sheathPt(F,[0,.1,.0]);blob(M,add(st,mul(F.x,.011)),[.004,.004,.004],6,4,met,wS)}   // apart: a bainha é peça à parte (buildScabSword)
    if(!apart){const e1=sheathPt(F,[0,.095,0]),e2=sheathPt(F,[0,.3,0]),up1=[e1[0]-.016,.985,e1[2]+.004],up2=[e2[0]-.022,.975,e2[2]+.03];
      M.tag={g:'correia'};for(const [a,b] of [[up1,e1],[up2,e2]]){const n=nrm([1,0,.12]);ribbon(M,[a,lerp(a,b,.5),b],[n,n,n],.014,.003,slingCol,()=>wS)}}};
  // ---- equipamento
  if(C&&opt.equip!==false){const CR=HEX(0xa8162e),CR2=HEX(0x86102a),wT=wb(B.torso,1);
    if(!SUR)sash(EN?'longa':'curta',null);
    // cirurgião: cinto preto com fecho dourado, e a correia de couro marrom da bolsa de instrumentos, do ombro direito ao quadril esquerdo
    if(SUR){const P=[],N=[];for(let d=-180;d<=180;d+=15){const h=aroundDeg(d,.99);if(h){P.push(add(h.p,mul(h.n,.004)));N.push(h.n)}}M.tag={g:'cinto'};ribbon(M,P,N,.045,.006,HEX(0x17171a),wAt);
      const hb=aroundDeg(0,.99);if(hb){const n=hb.n,u=nrm(crs([0,1,0],n)),v=crs(n,u),c=add(hb.p,mul(n,.012));M.tag={g:'placa'};sloft(M,[{c,u,v,a:.03,b:.024,n:3},{c:add(c,mul(n,.004)),u,v,a:.028,b:.022,n:3}],10,wT,PAL.gold);
        blob(M,add(c,mul(n,.006)),[.012,.012,.004],8,4,HEX(0xb08428),wT)}
      // correia da bolsa de remédios: do ombro esquerdo, cruzando o peito até a bolsa no quadril direito
      const K=[[.118,.012,'t'],[.118,.034,'t'],[36,1.43],[18,1.33],[0,1.225],[-20,1.125],[-45,1.05],[-64,1.0],[-78,.985]];const Q=[],NN=[];
      for(const q of K){const h=q[2]==='t'?proj(q[0],q[1],'t'):aroundDeg(q[0],q[1]);if(h){Q.push(add(h.p,mul(h.n,.006)));NN.push(h.n)}}M.tag={g:'correia'};ribbon(M,Q,NN,.03,.005,HEX(0x6b4524),wAt);
      // bolsa de remédios: couro marrom, tampa caindo pela frente com fivela de latão e uma cruz pintada
      {const h=aroundDeg(-92,.985);if(h){const n=nrm([h.n[0],0,h.n[2]]),u=nrm(crs([0,1,0],n)),Yv2=[0,1,0],BW=.1,BH=.072,BD=.062,wP=wb(B.root,.8,B.hipR,.2),BR=HEX(0x6a4122),BR2=HEX(0x4f2f18);
        let c=add(add(h.p,mul(n,.014+BD/2)),[0,-.085,0]);for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,0]]){const q=add(c,add(add(mul(u,sx*BW),[0,sy*BH,0]),mul(n,-BD/2)));const q2=pushOut(q,.006);const dd=dot(sub(q2,q),n);if(dd>0)c=add(c,mul(n,dd))}
        LASTX.bag={c,n,u,BW,BH,BD};M.tag={g:'bolsamed'};
        sloft(M,[[-1,.9],[-.92,1],[.85,1],[1,.94]].map(([k,f])=>({c:add(c,mul(n,k*BD/2)),u,v:Yv2,a:BW*f,b:BH*f,n:5})),14,wP,BR);
        const fo=add(c,mul(n,BD/2+.004));sloft(M,[{c:add(fo,[0,BH*.3,0]),u,v:Yv2,a:BW*1.03,b:BH*.78,n:5},{c:add(add(fo,[0,BH*.3,0]),mul(n,.005)),u,v:Yv2,a:BW*1.01,b:BH*.76,n:5}],14,wP,BR2);
        const bk=add(fo,[0,-BH*.3,0]);sloft(M,[{c:add(bk,mul(n,.004)),u,v:Yv2,a:.016,b:.012,n:3},{c:add(bk,mul(n,.008)),u,v:Yv2,a:.013,b:.009,n:3}],8,wP,PAL.gold);
        for(const [du,dv] of [[1,0],[0,1]]){const a0=add(add(fo,[0,BH*.38,0]),mul(n,.0065));const d=add(mul(u,du*.022),[0,dv*.022,0]);pathLoft(M,[sub(a0,d),add(a0,d)],()=>[.006,.0015,2],4,wP,HEX(0xd8d0bc),n)}
        const e1=add(c,add(mul(u,BW*.85),[0,BH,0])),e2=add(c,add(mul(u,-BW*.85),[0,BH,0]));M.tag={g:'correia'};const nq=[n,n,n];
        ribbon(M,[Q[Q.length-1],lerp(Q[Q.length-1],e1,.5),e1],nq,.026,.005,HEX(0x6b4524),()=>wP);ribbon(M,[add(Q[Q.length-1],[0,-.002,0]),lerp(Q[Q.length-1],e2,.5),e2],nq,.022,.005,HEX(0x6b4524),()=>wP)}}}
    // bolsinha de cartuchos da pistola: couro preto, tampa com chapinha dourada, presa por duas alças na faixa (lado direito do quadril)
    if(CAP){const h=aroundDeg(POUCH.deg,.985);if(h){const n=nrm([h.n[0],0,h.n[2]]),u=nrm(crs([0,1,0],n)),Yv2=[0,1,0],PW=POUCH.w,PH=POUCH.h,PD=POUCH.d,wP=wb(B.root,.85,B.hipR,.15),BKP=HEX(0x1f1f23),BKF=HEX(0x151518);
      let c=add(h.p,add(mul(n,.013+PD/2),[0,POUCH.dy,0]));
      for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,0],[-1,0],[1,0]]){const q=add(c,add(add(mul(u,sx*PW),[0,sy*PH,0]),mul(n,-PD/2)));const q2=pushOut(q,.005);const dd=dot(sub(q2,q),n);if(dd>0)c=add(c,mul(n,dd))}
      POUCH.at=c;POUCH.n=n;POUCH.u=u;M.tag={g:'bolsa'};
      sloft(M,[[-.5,.94],[-.42,1],[.42,1],[.5,.95]].map(([k,sc])=>({c:add(c,mul(n,k*PD)),u,v:Yv2,a:PW*sc,b:PH*sc,n:5})),14,wP,BKP);
      const fc=add(c,add(mul(n,PD/2+.0012),[0,PH*.16,0]));sloft(M,[{c:fc,u,v:Yv2,a:PW*1.05,b:PH*.88,n:4},{c:add(fc,mul(n,.0032)),u,v:Yv2,a:PW*1.02,b:PH*.85,n:4}],14,wP,BKF);
      sloft(M,[{c:add(c,add([0,PH-.001,0],mul(n,.001))),u,v:n,a:PW*1.05,b:PD*.58,n:4},{c:add(c,add([0,PH+.0025,0],mul(n,.001))),u,v:n,a:PW*1.02,b:PD*.56,n:4}],14,wP,BKF);
      const bc=add(fc,add(mul(n,.0032),[0,-.004,0]));sloft(M,[{c:bc,u,v:Yv2,a:.012,b:.0085},{c:add(bc,mul(n,.0018)),u,v:Yv2,a:.0105,b:.0072}],10,wP,PAL.gold);
      for(const sx of [-1,1]){const p0=add(c,add(mul(u,sx*PW*.55),add([0,PH*.5,0],mul(n,-PD/2+.004)))),hs=aroundDeg(POUCH.deg+sx*7,1.0);if(!hs)continue;
        const p2=add(hs.p,mul(nrm([hs.n[0],0,hs.n[2]]),.009)),p1=lerp(p0,p2,.5);M.tag={g:'correia'};ribbon(M,[p0,p1,p2],[n,n,n],.012,.003,BKP,()=>wP)}}}
    // talim branco: do ombro direito, pelo peito, até o quadril esquerdo (e de volta pelas costas), com placa oval dourada
    if(CAP||EN){const K=[[-.118,.012,'t'],[-.118,.034,'t'],[-36,1.43],[-18,1.33],[0,1.225],[20,1.125],[45,1.035],[70,.99],[90,.972],[112,.972],[135,.985],[150,1.06],[165,1.14],[180,1.22],[195,1.3],[210,1.37],[222,1.42],[-.118,-.07,'t'],[-.118,-.042,'t'],[-.118,-.014,'t']];
      const list=[];for(let i=0;i<K.length;i++){list.push(K[i]);if(i<K.length-1&&!K[i][2]&&!K[i+1][2])list.push([(K[i][0]+K[i+1][0])/2,(K[i][1]+K[i+1][1])/2])}
      const P=[],N=[];for(const q of list){const h=q[2]==='t'?proj(q[0],q[1],'t'):aroundDeg(q[0],q[1]);if(h){P.push(add(h.p,mul(h.n,.006)));N.push(h.n)}}
      M.tag={g:'correia'};ribbon(M,P,N,.042,.006,whiteC,wAt);
      let bi=0;P.forEach((p,i)=>{if(p[2]>0&&Math.abs(p[1]-1.27)<Math.abs(P[bi][1]-1.27))bi=i});const c=add(P[bi],mul(N[bi],.012)),n=N[bi],t=nrm(sub(P[Math.min(bi+1,P.length-1)],P[Math.max(bi-1,0)])),u=nrm(crs(n,t)),v=crs(n,u);
      M.tag={g:'placa'};sloft(M,[{c,u,v,a:.021,b:.028},{c:add(c,mul(n,.004)),u,v,a:.02,b:.027},{c:add(c,mul(n,.006)),u,v,a:.015,b:.021}],12,wT,PAL.gold)}
    // bainha do sabre (couro preto com bocal, braçadeira e ponteira douradas), curva como a lâmina: pendurada no quadril esquerdo,
    // a ponta sobe um pouco atrás da perna. O sabre é uma peça rígida à parte (sai da bainha); aqui fica só a bainha.
    if(CAP||SUR){const F=SABRE_SHEATH,wS=wb(B.root,1),BK=HEX(0x1c1c20),S=[],MET=SUR?HEX(SILV):PAL.gold;
      for(const [y,a,b] of [[.062,.0108,.0262],[.1,.0108,.026],[.22,.0098,.0248],[.4,.0093,.0232],[.56,.0088,.0215],[.72,.0082,.0192],[.86,.0074,.0148],[.92,.0064,.011],[.96,.004,.0055]]){
        const c=sheathPt(F,sabreLine(y)),t=sheathDir(F,sabreTan(y));S.push({y,c,u:F.x,v:nrm(crs(t,F.x)),a,b})}
      // (a bainha em si é uma peça rígida à parte, buildScabSabre: assim ela pode girar no bocal quando ele cai e a ponta toca o chão)
      // (as presilhas do talim também vão na peça da bainha)
    }
    // porta-bandeira: correia da bandeira, um laço branco que sobe pelo ombro esquerdo, desce cruzando o peito até a frente da
    // coxa direita, onde fica o balde de couro branco (o "V" embaixo), sobe pelo lado direito e volta cruzando as costas.
    if(EN){const tP=(x,y,dz)=>{const h=ray(trouTris,[x,y,.6],[0,0,-1]);return h?{p:add(h.p,mul(h.n,dz)),n:h.n}:null};
      const K1=[[148,1.41],[.118,-.07,'t'],[.118,-.042,'t'],[.118,-.014,'t'],[.118,.012,'t'],[.118,.034,'t'],[36,1.43],[23,1.335],[10,1.24],[0,1.15],[-6,1.07],[-9,1.01]];
      const K2=[[-56,1.0],[-78,1.0],[-100,1.03],[-122,1.09],[-146,1.18],[-170,1.27],[170,1.34],[156,1.39],[148,1.41]];
      const pts=K=>{const list=[];for(let i=0;i<K.length;i++){list.push(K[i]);if(i<K.length-1&&!K[i][2]&&!K[i+1][2])list.push([(K[i][0]+K[i+1][0])/2,(K[i][1]+K[i+1][1])/2])}
        const P=[],N=[];for(const q of list){const h=q[2]==='t'?proj(q[0],q[1],'t'):aroundDeg(q[0],q[1]);if(h){P.push(add(h.p,mul(h.n,q[1]<1.045&&q[2]!=='t'?.016:.006)));N.push(h.n)}}return [P,N]};
      const BK=ENSIGN.bucket,bt=tP(BK[0],BK[1],.034),m1=tP(-.045,.95,.024),m2=tP(-.115,.95,.022);
      const [P1,N1]=pts(K1),[P2,N2]=pts(K2);
      if(bt&&m1&&m2){P1.push(m1.p,bt.p);N1.push(m1.n,bt.n);P2.unshift(bt.p,m2.p);N2.unshift(bt.n,m2.n)}
      M.tag={g:'correia'};ribbon(M,P1,N1,.036,.006,whiteC,wAt);ribbon(M,P2,N2,.036,.006,whiteC,wAt);
      // balde: copo de couro branco com aro e fundo, eixo na direção da haste na marcha; o pé da haste assenta no fundo
      if(bt){const ax=ENSIGN.axis,u0=nrm(crs(ax,[1,0,0])),v0=crs(ax,u0),top=add(bt.p,add(mul(bt.n,.02),[0,.006,0])),w=wb(B.root,1),WL=HEX(0xe9e6dc),WL2=HEX(0xc9c5b8);
        ENSIGN.socket=add(top,mul(ax,-.055)).map(v=>Math.round(v*1e4)/1e4);
        M.tag={g:'bocal'};sloft(M,[[-.07,.013],[-.066,.019],[-.04,.022],[-.008,.024],[-.004,.0265],[0,.0265],[.003,.023]].map(([d,r])=>({c:add(top,mul(ax,d)),u:u0,v:v0,a:r,b:r})),10,w,i=>i>=3&&i<=5?WL2:WL,{capB:false});
        sloft(M,[{c:add(top,mul(ax,-.03)),u:u0,v:v0,a:.0232,b:.0232},{c:add(top,mul(ax,-.021)),u:u0,v:v0,a:.0232,b:.0232}],10,w,PAL.gold)}}
    if(EN)swordScab(whiteC)}
  if(!Z&&!C&&opt.equip!==false){M.tag={g:'equip'};const wT=wb(B.torso,1),X=[1,0,0],Yv=[0,1,0],Zv=[0,0,1],BUF=HEX(0xd8d0bc),BLK2=HEX(0x1b1b1f),IRON=HEX(0x3c3c40);
    const hb=proj(0,1.25,'b'),zb=hb?hb.p[2]:-.14,pz=zb-.01,PD=.12,PY=1.248,PW=.16,PH=.152,WS=PAL.white,STEEL=HEX(0x9a9ea6);
    // mochila Trotter (como a da foto): caixa quase quadrada de lona preta pintada, bordas debruadas
    const PK=HEX(0x1d1d21),RIM=HEX(0x2d2d32);M.tag={g:'mochila'};
    const prof=[[0,.88],[.004,.965],[.01,1],[.016,1.008],[.022,1],[PD-.022,1],[PD-.016,1.008],[PD-.01,1],[PD-.004,.965],[PD,.9]];
    sloft(M,prof.map(([dz,k])=>({c:[0,PY,pz-dz],u:X,v:Yv,a:PW*k,b:PH*k,n:7})),20,wT,i=>(i>=2&&i<=3)||(i>=5&&i<=6)?RIM:PK);
    const bz=pz-PD;
    // letreiro pintado em branco nas costas: "1 / ROYAL SCOTS / 3 BATTN"
    const FONT={'1':[[[.5,0],[.5,1]],[[.25,.78],[.5,1]],[[.25,0],[.75,0]]],R:[[[0,0],[0,1],[.7,1],[.92,.84],[.92,.66],[.7,.5],[0,.5]],[[.5,.5],[.95,0]]],
      O:[[[.15,0],[.85,0],[1,.18],[1,.82],[.85,1],[.15,1],[0,.82],[0,.18],[.15,0]]],Y:[[[0,1],[.5,.5],[1,1]],[[.5,.5],[.5,0]]],A:[[[0,0],[.5,1],[1,0]],[[.24,.45],[.76,.45]]],
      L:[[[0,1],[0,0],[.9,0]]],S:[[[1,.85],[.82,1],[.18,1],[0,.82],[0,.62],[.18,.5],[.82,.5],[1,.38],[1,.18],[.82,0],[.18,0],[0,.15]]],
      C:[[[1,.82],[.82,1],[.18,1],[0,.82],[0,.18],[.18,0],[.82,0],[1,.18]]],T:[[[0,1],[1,1]],[[.5,1],[.5,0]]],
      '3':[[[0,1],[.85,1],[1,.85],[1,.62],[.82,.5],[.3,.5]],[[.82,.5],[1,.38],[1,.15],[.85,0],[0,0]]],B:[[[0,0],[0,1],[.72,1],[.9,.86],[.9,.64],[.74,.5],[0,.5]],[[.74,.5],[1,.36],[1,.14],[.84,0],[0,0]]],
      N:[[[0,0],[0,1],[1,0],[1,1]]]};
    const tz=bz-.0022,tu=[-1,0,0];
    const write=(txt,cy,h,wch,gap,sw)=>{const W=txt.length*(wch+gap)-gap;let x0=W/2;for(const ch of txt){const strokes=FONT[ch];
        if(strokes)for(const st of strokes)for(let i=0;i<st.length-1;i++){const a=[x0-st[i][0]*wch,cy-h/2+st[i][1]*h],b=[x0-st[i+1][0]*wch,cy-h/2+st[i+1][1]*h];
          const d=nrm([b[0]-a[0],b[1]-a[1],0]),n=[-d[1]*sw/2,d[0]*sw/2,0],e=[d[0]*sw*.4,d[1]*sw*.4,0];
          const p1=[a[0]+n[0]-e[0],a[1]+n[1]-e[1],tz],p2=[a[0]-n[0]-e[0],a[1]-n[1]-e[1],tz],p3=[b[0]-n[0]+e[0],b[1]-n[1]+e[1],tz],p4=[b[0]+n[0]+e[0],b[1]+n[1]+e[1],tz],o=[0,cy,bz+.05];
          M.tri(p1,p2,p3,wT,wT,wT,WS,o);M.tri(p1,p3,p4,wT,wT,wT,WS,o)}
        x0-=wch+gap}};
    M.tag={g:'mochila',letreiro:1};write('1',PY+.072,.032,.02,0,.0042);write('ROYAL SCOTS',PY+.008,.026,.0165,.0052,.0034);write('3 BATTN',PY-.056,.026,.0172,.0062,.0034);M.tag={g:'mochila'};
    // capote cinza enrolado em cima, da largura da mochila
    const ry=PY+PH+.05,rz=pz-PD/2,rl=.168,RC=HEX(0x67686c);
    const R=[[-rl,.0],[-rl+.002,.028],[-rl+.008,.044],[-rl+.02,.052],[-.12,.054],[0,.056],[.12,.054],[rl-.02,.052],[rl-.008,.044],[rl-.002,.028],[rl,0]];
    sloft(M,R.map(([x,r])=>({c:[x,ry,rz],u:Yv,v:Zv,a:r,b:r*.86})),12,wT,RC,{capA:false,capB:false});
    // duas correias brancas: sobem pelas costas da mochila, com fivela de ferro, e abraçam o capote
    for(const sx of [-.088,.088]){const P=[[sx,PY-PH+.012,bz-.004],[sx,PY-.02,bz-.004],[sx,PY+PH-.018,bz-.004],[sx,PY+PH-.002,bz+.006]];
      for(let k=0;k<=9;k++){const a=Math.PI+.55-(Math.PI+.95)*k/9;P.push([sx,ry+Math.sin(a)*.0605,rz+Math.cos(a)*.0525])}
      pathLoft(M,P,()=>[.0135,.0024,6],4,wT,WS,[0,0,1]);
      sloft(M,[{c:[sx,PY-.04,bz-.0075],u:X,v:Yv,a:.017,b:.012,n:6},{c:[sx,PY-.04,bz-.0105],u:X,v:Yv,a:.016,b:.011,n:6}],8,wT,STEEL);
      sloft(M,[{c:[sx,PY-.04,bz-.011],u:X,v:Yv,a:.011,b:.006,n:6},{c:[sx,PY-.04,bz-.012],u:X,v:Yv,a:.01,b:.005,n:6}],8,wT,PK);
      sloft(M,[[PY-.055,0],[PY-.08,0]].map(([y])=>({c:[sx,y,bz-.0085],u:X,v:Zv,a:.0072,b:.002,n:6})),4,wT,WS)}
    // pioneiro: mochila reforçada (cantos e cintas de couro marrom), com a pá presa do lado esquerdo (lâmina para cima, atrás
    // do ombro) e a picareta atravessada nas costas da mochila, cabo descendo
    if(PIO){const LB=HEX(0x6e4a2a),WD=HEX(0x8a5a32),IR=HEX(0x55585e),IR2=HEX(0x3e4045);
      for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const c=[sx*(PW-.012),PY+sy*(PH-.012),bz-.003];sloft(M,[{c,u:X,v:Yv,a:.026,b:.026,n:6},{c:add(c,[0,0,-.004]),u:X,v:Yv,a:.024,b:.024,n:6}],8,wT,LB)}
      for(const yy of [PY-.07,PY+.07]){const P=[[-PW-.006,yy,pz+.004],[-PW-.008,yy,pz-PD/2],[-PW-.004,yy,bz-.004],[0,yy,bz-.006],[PW+.004,yy,bz-.004],[PW+.008,yy,pz-PD/2],[PW+.006,yy,pz+.004]];pathLoft(M,P,()=>[.016,.003,6],4,wT,LB,[0,1,0])}
      // pá: cabo de madeira com punho em T, lâmina de ferro em cima
      const sx=PW+.03,sz=pz-PD*.55;M.tag={g:'pa'};pathLoft(M,[[sx,PY-PH-.06,sz],[sx,PY,sz],[sx,PY+PH+.1,sz]],()=>[.013,.013],6,wT,WD,[1,0,0]);
      pathLoft(M,[[sx,PY-PH-.065,sz-.05],[sx,PY-PH-.065,sz+.05]],()=>[.012,.012],6,wT,WD,[1,0,0]);
      sloft(M,[[PY+PH+.1,.016,.004],[PY+PH+.12,.06,.005],[PY+PH+.2,.072,.005],[PY+PH+.29,.066,.004],[PY+PH+.32,.04,.003]].map(([y,a,b])=>({c:[sx,y,sz],u:Zv,v:X,a,b,n:4})),8,wT,i=>i<1?IR2:IR);
      M.tag={g:'mochila'};for(const yy of [PY-.06,PY+.08])pathLoft(M,[[PW-.01,yy,bz+.01],[sx+.006,yy,sz-.02],[sx+.016,yy,sz],[sx+.006,yy,sz+.02],[PW+.002,yy,pz+.004]],()=>[.012,.003,6],4,wT,LB,[0,1,0]);
      // picareta: cabeça de ferro curva atravessada, cabo descendo pelas costas
      const pzB=bz-.022,py=PY-.02,head=[];M.tag={g:'picareta'};for(let k=0;k<=10;k++){const x=-.25+.5*k/10;head.push([x,py+.03*(1-Math.pow(x/.25,2))-.01,pzB])}
      pathLoft(M,head,i=>{const x=head[i][0],r=.013*(1-.55*Math.pow(Math.abs(x)/.25,1.5));return [r,r*.8]},6,wT,IR,[0,0,1]);
      sloft(M,[{c:[0,py+.03,pzB],u:X,v:Yv,a:.022,b:.022},{c:[0,py+.03,pzB-.012],u:X,v:Yv,a:.02,b:.02}],8,wT,IR2);
      pathLoft(M,[[0,py+.02,pzB-.006],[0,py-.2,pzB-.01],[0,py-.42,pzB-.02]],()=>[.013,.013],6,wT,WD,[1,0,0]);
      M.tag={g:'mochila'};for(const yy of [py+.05])pathLoft(M,[[-.06,yy,bz+.004],[-.06,yy,pzB-.02],[.06,yy,pzB-.02],[.06,yy,bz+.004]],()=>[.01,.003,6],4,wT,LB,[0,1,0]);
      // maço de madeira (para cravar estacas) do lado direito, cabeça para cima, preso por duas cintas
      const mx=-(PW+.03),mz=pz-PD*.5,MW=HEX(0x9b6b3d),MW2=HEX(0x7a5230);M.tag={g:'maco'};
      pathLoft(M,[[mx,PY-PH-.12,mz],[mx,PY,mz],[mx,PY+PH+.07,mz]],()=>[.0125,.0125],6,wT,WD,[1,0,0]);
      sloft(M,[[-.078,.04],[-.074,.052],[-.06,.056],[.06,.056],[.074,.052],[.078,.04]].map(([d,r])=>({c:[mx,PY+PH+.12,mz+d],u:X,v:Yv,a:r,b:r})),10,wT,i=>i===0||i===5?MW2:MW);
      M.tag={g:'mochila'};for(const yy of [PY-.06,PY+.08])pathLoft(M,[[-PW+.01,yy,bz+.01],[mx-.006,yy,mz-.02],[mx-.016,yy,mz],[mx-.006,yy,mz+.02],[-PW-.002,yy,pz+.004]],()=>[.012,.003,6],4,wT,LB,[0,1,0]);
      // quadros das ferramentas (no espaço do corpo): o = ponta do cabo, y = para a cabeça, z = para onde a cabeça bate
      LASTX.tools={pa:{o:[sx,PY-PH-.065,sz],y:[0,1,0],z:[1,0,0]},picareta:{o:[0,py-.42,pzB-.02],y:nrm([0,.44,.025]),z:[1,0,0]},maco:{o:[mx,PY-PH-.12,mz],y:[0,1,0],z:[0,0,1]}}}
    M.tag={g:'equip'};
    // alças brancas: saem do topo, passam pelo ombro, descem na frente e voltam por baixo do braço até o pé da mochila
    for(const s of [1,-1]){const th0=s>0?0:Math.PI,[P,N]=path([[s*.1,-.085,'t'],[s*.115,-.04,'t'],[s*.12,.0,'t'],[s*.13,1.41,'f'],[s*.15,1.35,'f'],[s*.163,1.3,'f'],[th0+s*.55,1.255,'a'],[th0+s*.1,1.225,'a'],[th0-s*.45,1.2,'a']]);
      P.push([s*.13,PY-PH+.03,pz-.004]);N.push([s,0,0]);M.tag={g:'alca'};ribbon(M,P,N,.028,.0055,WS,()=>wT);
      if(P.length>5){const c=add(P[4],mul(N[4],.012)),n=N[4],u=nrm(crs([0,1,0],n)),v=crs(n,u);sloft(M,[{c,u,v,a:.018,b:.013,n:4},{c:add(c,mul(n,.003)),u,v,a:.016,b:.011,n:4}],8,wT,STEEL)}}
    M.tag={g:'equip'};
    // correia de couro do cantil: do ombro direito, cruzando o peito até o cantil no quadril esquerdo, e de volta pelas costas
    {const K=[[-.104,-.07,'t'],[-.104,-.035,'t'],[-.104,.0,'t'],[-.104,.03,'t'],[-46,1.43],[-30,1.35],[-12,1.25],[6,1.16],[22,1.09],[33,1.02],[38,.99],[58,.99],[64,1.02],[78,1.06],[100,1.1],[130,1.17],[155,1.25],[180,1.32],[200,1.38],[214,1.42]];
      const P=[],N=[],sk=TB?-1:1;for(const q of K){const h=q[2]==='t'?proj(sk*q[0],q[1],'t'):aroundDeg(sk*q[0],q[1]);if(h){P.push(h.p);N.push(h.n)}}   // tambor: espelhada (cantil à direita)
      M.tag={g:'correia'};ribbon(M,P,N,.018,.0042,HEX(0x6b4a2e),wAt);M.tag={g:'equip'}}
    // cartucheira (giberne): caixa de couro preto e tampa grande que cobre a face de fora e passa da borda
    const hc2=proj(-.075,.962,'b'),cx=-.075,cy=.958,BW=.088,BH=.052,BD=.06,wC=wb(B.root,1);let zc=hc2?hc2.p[2]:-.15;for(const [x,y] of [[cx-.07,.91],[cx,.91],[cx+.07,.91],[cx,.94]]){const h=ray(tailTris,[x,y,-.6],[0,0,1]);if(h)zc=Math.min(zc,h.p[2]+.002)}
    sloft(M,[[0,.9],[.006,1],[BD-.006,1],[BD,.94]].map(([dz,k])=>({c:[cx,cy,zc-.006-dz],u:X,v:Yv,a:BW*k,b:BH*k,n:5})),14,wC,PAL.blk);
    const fz=zc-.006-BD;sloft(M,[[.004,1.03,1.02,0],[-.002,1.06,1.08,-.006],[-.006,1.05,1.07,-.006],[-.008,1.0,1.02,-.005]].map(([dz,ka,kb,dy])=>({c:[cx,cy+dy,fz+dz],u:X,v:Yv,a:BW*ka,b:BH*kb,n:4.5})),16,wC,BLK2);
    // a correia da esquerda desce e se abre em duas pontas presas nas pontas da cartucheira, com fivelas
    {const [e,n]=beltEnd[1];for(const sx of [-1,1]){const t=[cx+sx*(BW-.012),cy+BH-.002,zc-.006-BD*.55];M.tag={g:'correia'};ribbon(M,[e,lerp(e,t,.6),t],[n,n,[0,1,0]],.024,.005,whiteC,()=>wC);
        sloft(M,[{c:add(t,[0,.012,-.001]),u:X,v:Zv,a:.013,b:.006,n:4},{c:add(t,[0,.017,-.001]),u:X,v:Zv,a:.012,b:.005,n:4}],8,wC,PAL.gold)}}
    if(SG)sash('curta',PAL.blue);
    if(PIO){const AP=HEX(0xb48654),AP2=HEX(0x7a5432),surf=trouTris.concat(tailTris,torsoTris),NC=9,NR=10,G=[];
      for(let r=0;r<NR;r++){const f=r/(NR-1),y=.99-(.99-.4)*f,half=.155+.075*f,row=[];for(let c=0;c<NC;c++){const x=-half+2*half*c/(NC-1),h=ray(surf,[x,y,.6],[0,0,-1]);row.push([x,y,h?h.p[2]+.016:.12])}G.push(row)}
      for(let r=1;r<NR;r++){const zr=Math.max(...G[r].map(p=>p[2]));for(let c=0;c<NC;c++){const p=G[r][c];p[2]=Math.max(p[2],G[r-1][c][2]-.02,zr-.03-.04*Math.abs(p[0]))}}
      LASTX.apron=G.map(r=>r.map(p=>p.slice()));
      const wAp=p=>{const a=sm(.93,.6,p[1]),sd=Math.max(-1,Math.min(1,p[0]/.07));return wb(B.root,1-a,B.hipL,a*(1+sd)/2,B.hipR,a*(1-sd)/2)};
      M.tag={g:'avental'};for(let r=0;r<NR-1;r++)for(let c=0;c<NC-1;c++){const a=G[r][c],b=G[r+1][c],cc=G[r+1][c+1],d=G[r][c+1];
        M.tri(a,b,cc,wAp(a),wAp(b),wAp(cc),AP,add(a,[0,0,-1]));M.tri(a,cc,d,wAp(a),wAp(cc),wAp(d),AP,add(a,[0,0,-1]));
        const ai=add(a,[0,0,-.005]),bi=add(b,[0,0,-.005]),ci=add(cc,[0,0,-.005]),di=add(d,[0,0,-.005]);M.tri(ai,bi,ci,wAp(a),wAp(b),wAp(cc),AP2,add(a,[0,0,1]));M.tri(ai,ci,di,wAp(a),wAp(cc),wAp(d),AP2,add(a,[0,0,1]))}
      // barra de baixo e laterais (espessura) e as tiras que amarram na cintura
      for(const [P0,P1] of [[G[NR-1][0],G[NR-1][NC-1]]]){}
      {const P=[],N=[];for(let d=-180;d<=180;d+=15){const h=aroundDeg(d,.985);if(h){P.push(add(h.p,mul(h.n,.01)));N.push(h.n)}}M.tag={g:'correia'};ribbon(M,P,N,.022,.004,AP2,wAt)}}
    if(TB)swordScab(whiteC,HEX(SILV),true);
    // porta-baioneta de couro branco na ponta da outra correia e bainha preta com bocal e ponteira de latão
    if(!TB){const [e,n]=beltEnd[-1],ou=nrm([e[0],0,e[2]+.01]),top=pushOut(add(add(e,mul(ou,.012)),[0,-.045,0]),.014),bot=pushOut(add(add(top,[0,-.255,0]),mul(ou,.006)),.016),dd=nrm(sub(bot,top)),u=nrm(crs(dd,Zv)),v=crs(u,dd),wB=wb(B.root,.6,B.hipL,.4),secs=[];
      M.tag={g:'correia'};ribbon(M,[e,lerp(e,top,.5),add(top,[0,.02,0])],[n,n,n],.024,.005,whiteC,()=>wB);
      sloft(M,[[-.02,.022,.012],[.025,.024,.013],[.03,.02,.011]].map(([t,a,b])=>({c:add(top,mul(dd,t)),u,v,a,b,n:3})),8,wB,whiteC);
      for(const [t,r] of [[0,.015],[.05,.015],[.058,.013],[.55,.011],[.88,.0085],[.9,.0095],[.985,.008],[1,.003]])secs.push({c:lerp(top,bot,t),u,v,a:r,b:r*.45,n:2.4});
      M.tag={g:'equip'};sloft(M,secs,8,wB,i=>i===0||i>=5?PAL.gold:PAL.blk)}
    // bornal de lona: saco estufado com aba e botão
    // (o tambor leva o bornal e o cantil do lado direito: no esquerdo ficam a espada e o tambor)
    const SG2=TB?-1:1,HIPS=TB?B.hipR:B.hipL;
    const hs=ray(trouTris,[SG2*.6,.9,-.03],[-SG2,0,0]);let xs=hs?SG2*hs.p[0]:.17;for(const [y,z] of [[.86,-.11],[.86,-.07],[.86,-.03],[.82,-.11],[.93,-.11],[.93,-.06]]){const h=ray(tailTris,[SG2*.6,y,z],[-SG2,0,0]);if(h)xs=Math.max(xs,SG2*h.p[0]+.002)}const wS=wb(B.root,.7,HIPS,.3),SACK2=HEX(0xc9c0aa);
    sloft(M,[[0,.85],[.008,1],[.03,1.05],[.05,1],[.058,.84]].map(([dx,k])=>({c:[SG2*(xs+.004+dx),.895,-.03],u:Zv,v:Yv,a:.086*k,b:.084*k,n:3.2})),12,wS,PAL.sack);
    sloft(M,[[.056,1.0,.012],[.063,1.02,.008],[.066,.98,.006]].map(([dx,k,dy])=>({c:[SG2*(xs+.004+dx),.925+dy,-.03],u:Zv,v:Yv,a:.088*k,b:.052*k,n:4})),12,wS,SACK2);
    sloft(M,[{c:[SG2*(xs+.071),.885,-.03],u:Zv,v:Yv,a:.0065,b:.0065},{c:[SG2*(xs+.075),.885,-.03],u:Zv,v:Yv,a:.0045,b:.0045}],8,wS,PEW);
    // cantil de madeira pintado de azul, com aros de ferro, bico e a marca branca
    // cantil: encostado no quadril esquerdo, na frente do bornal, pendurado na correia de couro
    {const wK=wb(B.root,.75,HIPS,.25),TH=48*SG2,KY=.952,th=TH*Math.PI/180,d=[Math.sin(th),0,Math.cos(th)],t=[Math.cos(th),0,-Math.sin(th)],surf=torsoTris.concat(trouTris,tailTris);
      let rmax=0;for(const dg of [-8,0,8])for(const dy of [-.05,0,.05]){const a=(TH+dg)*Math.PI/180,dd=[Math.sin(a),0,Math.cos(a)],h=ray(surf,add([0,KY+dy,-.01],mul(dd,.8)),mul(dd,-1));if(h)rmax=Math.max(rmax,Math.hypot(h.p[0],h.p[2]+.01))}
      const c0=add([0,KY,-.01],mul(d,rmax+.004)),at=k=>add(c0,mul(d,k));
      sloft(M,[[0,.8],[.004,.94],[.009,1],[.012,1.02],[.016,1],[.03,1],[.034,1.02],[.037,1],[.042,.94],[.046,.8]].map(([k,r])=>({c:at(k),u:t,v:Yv,a:.062*r,b:.062*r})),14,wK,i=>(i===2||i===6)?IRON:PAL.blue);
      sloft(M,[[.0,.009],[.018,.008],[.022,.006]].map(([dy,r])=>({c:add(at(.023),[0,.06+dy,0]),u:t,v:d,a:r,b:r})),6,wK,IRON);
      sloft(M,[{c:at(.046),u:t,v:Yv,a:.03,b:.03},{c:at(.0475),u:t,v:Yv,a:.029,b:.029}],12,wK,PAL.white);
      sloft(M,[{c:at(.047),u:t,v:Yv,a:.021,b:.021},{c:at(.0485),u:t,v:Yv,a:.02,b:.02}],12,wK,PAL.blue);
      // alças de ferro dos dois lados, onde a correia prende
      for(const e of [-1,1])sloft(M,[{c:add(at(.023),add(mul(t,e*.058),[0,.03,0])),u:d,v:Yv,a:.007,b:.006},{c:add(at(.023),add(mul(t,e*.064),[0,.03,0])),u:d,v:Yv,a:.006,b:.005}],6,wK,IRON)}
  }
}
// ---- peças em seções (o mesmo jeito de modelar do corpo)
const se=(t,a,b,n)=>{const c=Math.cos(t),s=Math.sin(t);return [a*Math.sign(c)*Math.pow(Math.abs(c),2/n),b*Math.sign(s)*Math.pow(Math.abs(s),2/n)]};
function sloft(M,secs,N,w,col,o){o=o||{};const rings=secs.map(S=>{const R=[];for(let k=0;k<N;k++){const t=(o.off||0)+2*Math.PI*k/N,q=se(t,S.a,S.b,S.n||2);R.push(add(S.c,add(mul(S.u,q[0]),mul(S.v,q[1]))))}return R});
  const W=i=>typeof w==='function'?w(i):w,CL=i=>typeof col==='function'?col(i):col,L=rings.length;
  for(let i=0;i<L-1;i++)M.tube([rings[i],rings[i+1]],[W(i),W(i+1)],CL(i),null,null);
  const cap=(R,c,w,cl,o2)=>{for(let k=0;k<R.length;k++){const k2=(k+1)%R.length;M.tri(c,R[k],R[k2],w,w,w,cl,o2)}};
  if(o.capA!==false)cap(rings[0],secs[0].c,W(0),CL(0),secs[Math.min(1,L-1)].c);
  if(o.capB!==false)cap(rings[L-1],secs[L-1].c,W(L-1),CL(L-2),secs[Math.max(0,L-2)].c);return rings}
// seções ao longo de um caminho (alça, guarda-mato, cão do fecho)
function pathLoft(M,pts,sz,N,w,col,up){const secs=[];for(let i=0;i<pts.length;i++){const T=nrm(sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)])),u=nrm(crs(T,up||[1,0,0])),v=crs(u,T),r=sz(i);secs.push({c:pts[i],u,v,a:r[0],b:r[1],n:r[2]||2})}return sloft(M,secs,N,w,col)}
// placa achatada a partir de um contorno 2D (estrelado em torno de cc)
function extrudePoly(M,pts,c,u,v,n,th,col,w,cc){cc=cc||[0,0];const P0=pts.map(([a,b])=>add(c,add(mul(u,a),mul(v,b)))),P1=P0.map(p=>add(p,mul(n,th))),c0=add(c,add(mul(u,cc[0]),mul(v,cc[1]))),c1=add(c0,mul(n,th)),L=pts.length;
  for(let k=0;k<L;k++){const k2=(k+1)%L;M.tri(c1,P1[k],P1[k2],w,w,w,col,sub(c0,mul(n,.1)));M.tri(c0,P0[k],P0[k2],w,w,w,col,add(c1,mul(n,.1)));
    M.tri(P0[k],P0[k2],P1[k2],w,w,w,col,add(c0,mul(n,th/2)));M.tri(P0[k],P1[k2],P1[k],w,w,w,col,add(c0,mul(n,th/2)))}}
// ---- barretina "Belgic" (rígida na cabeça), alta: copa alta atrás, frente falsa ainda mais alta, faixa, pala, cordões trançados, chapa coroada, roseta e pluma
function shakoMesh(M,head,off,cover){const hv=head,ys=hv.map(p=>p[1]),top=Math.max(...ys),bot=Math.min(...ys),H=top-bot,yb=bot+.6*H,yc=yb+.232,yF=yb+.27;
  const up=hv.filter(p=>p[1]>yb-.01),rx=Math.max(...up.map(p=>Math.abs(p[0])))+.013,z0=Math.min(...up.map(p=>p[2])),z1=Math.max(...up.map(p=>p[2])),zc=(z0+z1)/2,rz=(z1-z0)/2+.013;
  const w=wb(B.head,1),N=16,G=y=>.008*Math.max(0,Math.min(1,(y-yb)/(yc-yb))),ell=(th,y,g)=>[Math.cos(th)*(rx+g),y,zc+Math.sin(th)*(rz+g)];
  const rg=(y,e)=>{const R=[];for(let k=0;k<N;k++)R.push(ell(Math.PI/2+2*Math.PI*k/N,y,G(y)+(e||0)));return R};
  const shakoPeak=()=>{
  // pala de couro, levemente caída
  const PK=[],PKo=[];for(let k=0;k<=12;k++){const th=Math.PI/2-1.35+2.7*k/12,f=Math.cos((th-Math.PI/2)/1.35*Math.PI/2);PK.push(ell(th,yb+.004,.003));PKo.push(ell(th,yb-.012*f-.002,.012+.062*f))}
  const thk=.0065;for(let k=0;k<12;k++){const a=PK[k],b=PK[k+1],c=PKo[k],d=PKo[k+1],au=add(a,[0,thk,0]),bu=add(b,[0,thk,0]),cu=add(c,[0,thk,0]),du=add(d,[0,thk,0]);
    M.tri(au,cu,du,w,w,w,SH2,[0,yb-.2,zc]);M.tri(au,du,bu,w,w,w,SH2,[0,yb-.2,zc]);M.tri(a,c,d,w,w,w,SH2,[0,yb+.2,zc]);M.tri(a,d,b,w,w,w,SH2,[0,yb+.2,zc]);
    M.tri(c,cu,du,w,w,w,SH2,[0,yb,zc]);M.tri(c,du,d,w,w,w,SH2,[0,yb,zc])}
  };
  M.tag={g:'shako'};const SH=PAL.shako,SH2=HEX(0x141417);
  if(cover){// capa de oleado preto encerado: cobre tudo (frente falsa inclusa) como um cilindro alto e lustroso, com o cordão
    // que a prende em baixo, uma costura atrás e umas dobras; só a pala de couro fica de fora
    const CV=HEX(0x1a1a1e),CV2=HEX(0x101013),yT=yF+.004,fold=(y,k)=>{const R=[];for(let j=0;j<N;j++){const th=Math.PI/2+2*Math.PI*j/N;R.push(ell(th,y,G(Math.min(y,yc))+.004+k*(.003+.002*Math.sin(th*3+y*40))))}return R};
    M.tube([fold(yb-.002,.3),fold(yb+.006,.2),fold(yb+.018,.6),fold(yb+.08,1),fold(yb+.16,1.1),fold(yT-.03,1.2),fold(yT-.008,.7),fold(yT,-.8)],[w,w,w,w,w,w,w,w],CV,[0,yb+.03,zc],[0,yT,zc]);
    const P=[];for(let j=0;j<=N;j++){const th=Math.PI/2+2*Math.PI*j/N;P.push(ell(th,yb+.011,G(yb+.011)+.009))}pathLoft(M,P,()=>[.0035,.0035],4,w,CV2,[0,1,0]);
    pathLoft(M,[ell(-Math.PI/2,yb+.02,G(yb+.02)+.011),ell(-Math.PI/2,yT-.012,.019)],()=>[.003,.0024],4,w,CV2,[0,0,-1]);}
  else M.tube([rg(yb,.001),rg(yb+.004,.005),rg(yb+.022,.005),rg(yb+.026,.001),rg(yb+.11),rg(yc-.007),rg(yc,-.004)],[w,w,w,w,w,w,w],SH,[0,yb+.03,zc],[0,yc,zc]);
  if(cover){shakoPeak();return}
  // frente falsa: placa alta acompanhando a frente, com cantos de cima arredondados
  const A=1.0,S=10,yTop=th=>yF-.032*Math.pow(Math.max(0,(Math.abs(th-Math.PI/2)/A-.62)/.38),2),rows=th=>[yb+.03,yb+.12,yc-.012,yTop(th)];
  const out=[],inn=[];for(let i=0;i<=S;i++){const th=Math.PI/2-A+2*A*i/S,r=rows(th);out.push(r.map(y=>ell(th,y,G(Math.min(y,yc))+.009)));inn.push(r.map(y=>ell(th,y,G(Math.min(y,yc))+.0025)))}
  const ctr=[0,yb+.12,zc],R=out[0].length-1;
  for(let i=0;i<S;i++)for(let j=0;j<R;j++){M.tri(out[i][j],out[i+1][j],out[i+1][j+1],w,w,w,SH,ctr);M.tri(out[i][j],out[i+1][j+1],out[i][j+1],w,w,w,SH,ctr);
    M.tri(inn[i][j],inn[i+1][j],inn[i+1][j+1],w,w,w,SH,[0,yb+.12,zc+rz+.3]);M.tri(inn[i][j],inn[i+1][j+1],inn[i][j+1],w,w,w,SH,[0,yb+.12,zc+rz+.3])}
  for(let i=0;i<S;i++){M.tri(out[i][R],inn[i][R],inn[i+1][R],w,w,w,SH,ctr);M.tri(out[i][R],inn[i+1][R],out[i+1][R],w,w,w,SH,ctr)}
  for(const i of [0,S])for(let j=0;j<R;j++){const o2=i?out[S-1][1]:out[1][1];M.tri(out[i][j],inn[i][j],inn[i][j+1],w,w,w,SH,o2);M.tri(out[i][j],inn[i][j+1],out[i][j+1],w,w,w,SH,o2)}
  shakoPeak();
  // cordões brancos trançados em V na frente, com borlas penduradas do lado esquerdo
  const cord=[];for(let i=0;i<=18;i++){const s=i/18,th=Math.PI/2-.88+1.78*s,y=yb+.048+.125*Math.pow(2*s-1,2);cord.push(ell(th,y,G(Math.min(y,yc))+.0155))}
  M.tag={g:'cordao'};const CD=off?PAL.gold:PAL.white;pathLoft(M,cord,i=>{const r=i%2?.0075:.0056;return [r,r]},5,w,CD,[0,0,1]);
  for(const [th,y] of [[Math.PI/2+1.0,yb+.168],[Math.PI/2+1.1,yb+.158]]){const p=ell(th,y,G(y)+.016),secs=[];
    for(const [dy,r] of [[.004,.003],[0,.008],[-.008,.006],[-.012,.009],[-.03,.012],[-.046,.013],[-.05,.006]])secs.push({c:add(p,[0,dy,0]),u:[1,0,0],v:[0,0,1],a:r,b:r});sloft(M,secs,6,w,CD)}
  // chapa de latão: escudo coroado
  const shield=[[0,-.058],[.012,-.05],[.02,-.036],[.023,-.018],[.023,-.002],[.019,0],[.021,.012],[.014,.02],[.008,.016],[0,.03],[-.008,.016],[-.014,.02],[-.021,.012],[-.019,0],[-.023,-.002],[-.023,-.018],[-.02,-.036],[-.012,-.05]].map(([a,b])=>[a*1.45,b*1.45]);
  const yP=yb+.135,pc=ell(Math.PI/2,yP,G(yP)+.0095);M.tag={g:'chapa'};extrudePoly(M,shield,pc,[1,0,0],nrm([0,1,-.04]),nrm([0,.04,1]),.004,PAL.gold,w,[0,-.02]);
  // roseta preta pregueada com botão, e pluma de lã branca sobre vermelho, do lado esquerdo
  const thC=Math.PI/2-.98,yC=yc-.024,cn=nrm([Math.cos(thC)/rx,0,Math.sin(thC)/rz]),cc=ell(thC,yC,G(yC)+.011),cu=nrm(crs([0,1,0],cn)),cv=crs(cn,cu);
  const ros=[];for(let k=0;k<20;k++){const a=2*Math.PI*k/20,r=k%2?.019:.025;ros.push([Math.cos(a)*r,Math.sin(a)*r])}
  M.tag={g:'roseta'};extrudePoly(M,ros,cc,cu,cv,cn,.006,HEX(0x2a2a2e),w);
  sloft(M,[{c:add(cc,mul(cn,.006)),u:cu,v:cv,a:.0065,b:.0065},{c:add(cc,mul(cn,.009)),u:cu,v:cv,a:.004,b:.004}],8,w,HEX(0xc4c6ca));
  const pb=add(cc,add(mul(cn,.012),[0,.018,0])),plume=[[0,.011],[.012,.02],[.03,.024],[.05,.025],[.054,.026],[.08,.027],[.11,.026],[.13,.022],[.142,.014],[.148,.0]];
  M.tag={g:'pluma'};sloft(M,plume.map(([dy,r])=>({c:add(pb,[0,dy,0]),u:[1,0,0],v:[0,0,1],a:r,b:r})),8,w,i=>off&&off!==2?(i>=6?PAL.red:PAL.plume):(i<3?PAL.red:PAL.plume),{capB:false})}

// ---- bicorne de feltro preto do cirurgião, usado de través (pontas para os lados), como na gravura: duas abas viradas
// para cima (a da frente e a de trás) em forma de sino, com o alto arredondado, os lados côncavos descendo até as pontas,
// que caem um pouco abaixo da copa; as abas sobem quase retas e se fecham em cima. Debrum fino, borlas douradas nas
// pontas, laço preto (roseta) no alto da aba da frente com a presilha dourada descendo em diagonal até o botão.
function bicorneMesh(M,head){const hv=head,ys=hv.map(p=>p[1]),top=Math.max(...ys),yb=top-.093;
  const up=hv.filter(p=>p[1]>yb-.01),rx=Math.max(...up.map(p=>Math.abs(p[0])))+.01,z0=Math.min(...up.map(p=>p[2])),z1=Math.max(...up.map(p=>p[2])),zc=(z0+z1)/2,rz=(z1-z0)/2+.01;
  const w=wb(B.head,1),FE=HEX(0x19191c),ED=HEX(0x0d0d0f),GD=PAL.gold,XW=.205,NX=22,NY=9;
  // copa: casca em volta do alto da cabeça (fica escondida entre as abas)
  const N=16,rgC=(y,k)=>{const R=[];for(let j=0;j<N;j++){const th=Math.PI/2+2*Math.PI*j/N;R.push([Math.cos(th)*rx*k,y,zc+Math.sin(th)*rz*k])}return R};
  M.tag={g:'bicorne'};M.tube([rgC(yb,1.0),rgC(yb+.06,.99),rgC(yb+.1,.82),rgC(yb+.12,.3)],[w,w,w,w],FE,[0,yb+.02,zc],[0,yb+.12,zc]);
  // contorno: alto (sino) e baixo (as pontas caem); afastamento da aba em z (meia-lua vista de cima)
  const U=x=>Math.min(1,Math.abs(x)/XW),hTop=x=>.028+.205*Math.pow(1-U(x)*U(x),1.55),yBot=x=>yb-.012-.045*Math.pow(U(x),2.6),
    dz=x=>(rz+.022)*Math.pow(Math.max(0,1-Math.pow(U(x),2.2)),.5)+.003,
    zAt=(x,f,sz)=>zc+sz*(dz(x)*(1-.965*Math.pow(f,2.2))+.0015*f),yAt=(x,f)=>yBot(x)+(yb+hTop(x)-yBot(x))*f;
  for(const sz of [1,-1]){const O=[],I=[];for(let i=0;i<=NX;i++){const x=-XW+2*XW*i/NX,ro=[],ri=[];for(let j=0;j<=NY;j++){const f=j/NY,y=yAt(x,f),z=zAt(x,f,sz);
        ro.push([x,y,z+sz*.004]);ri.push([x,y,z-sz*.004])}O.push(ro);I.push(ri)}
    for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){const o=[0,yb,zc+sz*2],ii=[0,yb,zc-sz*2];
      M.tri(O[i][j],O[i+1][j],O[i+1][j+1],w,w,w,FE,o);M.tri(O[i][j],O[i+1][j+1],O[i][j+1],w,w,w,FE,o);
      M.tri(I[i][j],I[i+1][j],I[i+1][j+1],w,w,w,FE,ii);M.tri(I[i][j],I[i+1][j+1],I[i][j+1],w,w,w,FE,ii)}
    // debrum fino na borda de cima e na de baixo
    const B2=[],B3=[];for(let i=0;i<=NX;i++){B2.push(lerp(O[i][NY],I[i][NY],.5));B3.push(lerp(O[i][0],I[i][0],.5))}
    pathLoft(M,B2,()=>[.0042,.0046],4,w,ED,[0,1,0]);pathLoft(M,B3.slice(2,NX-1),()=>[.004,.004],4,w,ED,[0,1,0])}
  // v92: debrum do meio do bicorne: as duas abas não se encontravam no alto (ficava uma fresta que deixava ver através)
  {const C=[];for(let i=0;i<=NX;i++){const x=-XW+2*XW*i/NX;C.push([x,yAt(x,1),zc])}pathLoft(M,C,()=>[.0048,.0052],4,w,ED,[0,1,0])}
  // borlas douradas nas pontas
  for(const sx of [1,-1]){const c=[sx*(XW-.004),yBot(XW)+.004,zc];blob(M,c,[.009,.012,.009],6,4,GD,w);
    for(let k=0;k<6;k++){const a=2*Math.PI*k/6,q=add(c,[Math.cos(a)*.007,-.006,Math.sin(a)*.007]);pathLoft(M,[q,add(q,[sx*.004,-.02,0])],()=>[.0022,.0022],3,w,i=>GD,[1,0,0])}}
  // roseta preta pregueada no alto da aba da frente (à esquerda dele) e a presilha dourada em diagonal até o botão
  const fy=(x,y)=>Math.max(0,Math.min(1,(y-yBot(x))/(yb+hTop(x)-yBot(x)))),onF=(x,y,o)=>[x,y,zAt(x,fy(x,y),1)+.004+o];
  const xr=.05,yr=yb+.165,ros=[];for(let k=0;k<20;k++){const a=2*Math.PI*k/20,r=k%2?.026:.031;ros.push([Math.cos(a)*r,Math.sin(a)*r])}
  const cr=onF(xr,yr,.001),nF=nrm([0,.25,1]);extrudePoly(M,ros,cr,[1,0,0],nrm(crs(nF,[1,0,0])),nF,.005,HEX(0x2c2c31),w);blob(M,add(cr,mul(nF,.006)),[.012,.012,.004],8,4,HEX(0x232327),w);
  const LP=[onF(.066,yb+.195,.008),onF(.048,yb+.15,.009),onF(.03,yb+.105,.007)];pathLoft(M,LP,()=>[.0055,.0028],4,w,GD,[0,0,1]);
  for(const t of [.33,.66])pathLoft(M,[lerp(LP[0],LP[2],t-.02),lerp(LP[0],LP[2],t+.02)],()=>[.0062,.003],4,w,HEX(0xb08428),[0,0,1]);
  blob(M,add(LP[2],[0,-.008,.002]),[.0075,.0075,.005],6,4,GD,w)}
function buildBicorneLocal(){const M0=bodyMesh({});relax(M0,4,1.5);const S=Mesh();bicorneMesh(S,headVerts(M0));compress(S);const g=pack(S),h=BONES[B.head].at;for(let i=0;i<g.pos.length;i+=3)for(let k=0;k<3;k++)g.pos[i+k]-=h[k];return g}
// ---- mosquete Brown Bess (malha estática no espaço do mosquete: y ao longo, z para o lado do cano, fecho em -x)
function buildMusket(part){let M=Mesh();const w=wb(0,1),WD=HEX(0x7a4a2a),BR=PAL.gold,ST=HEX(0xb8bcc4),ST2=HEX(0x8c9096),SL=HEX(0xe2dccb),X=[1,0,0],Yv=[0,1,0],Zv=[0,0,1],BK=part==='baker',Y=y=>BK&&y>.6?.6+(y-.6)*.66:y,CN=BK?HEX(0x4a3b32):ST;
  if(part==='vareta'){sloft(M,[[-.475,.0006,0],[-.474,.0052],[-.452,.0052],[-.448,.0035],[.47,.0035],[.475,.002]].map(([y,r])=>({c:[0,y,0],u:X,v:Zv,a:r,b:r})),6,w,ST);return pack(M)}
  // coronha: coice alto, punho fino, caixa do fecho, fuste até perto da boca (vareta aparece entre o fuste e o cano)
  const K=[[0,-.114,-.006,.0205,3],[.06,-.105,-.002,.0215,3],[.14,-.089,.003,.022,3],[.22,-.07,.008,.021,3],[.29,-.05,.012,.018,2.6],[.33,-.036,.015,.0155,2.4],[.36,-.028,.018,.0145,2.4],[.385,-.028,.024,.018,3.4],[.53,-.024,.024,.018,3.4],[.565,-.017,.016,.015,2.8],[.7,-.015,.0125,.0135,2.6],[1.1,-.012,.012,.0122,2.6],[1.39,-.0095,.0115,.0108,2.6]];
  if(BK)K.forEach(k=>{k[0]=Y(k[0])});
  const at=y=>{for(let i=0;i<K.length-1;i++)if(y<=K[i+1][0]){const t=(y-K[i][0])/(K[i+1][0]-K[i][0]);return K[i].map((v,j)=>v+(K[i+1][j]-v)*t)}return K[K.length-1]};
  const ysS=[0,.008,.06,.14,.22,.29,.33,.36,.385,.45,.53,.565,.7,.84,.842,.862,.864,1.1,1.35,1.352,1.39],band=y=>(y===.842||y===.862)?1.09:1;
  sloft(M,ysS.map(y0=>{const y=Y(y0),[,zb,zt,hw,n]=at(y),k=band(y0);return {c:[0,y,(zb+zt)/2],u:X,v:Zv,a:hw*k,b:(zt-zb)/2*k,n}}),10,w,i=>(i===0||i===14||i===19)?BR:WD);
  pathLoft(M,[0,.025,.05,.075].map(y=>[0,y,at(y)[2]+.0012]),()=>[.0068,.0014,4],4,w,BR,[0,0,1]);
  // cano (com espiga sobre o punho) e alça de mira
  sloft(M,[[.372,.0124],[.4,.0124],[.42,.012],[1.0,.011],[1.465,.0103],[1.47,.0103]].map(([y,r])=>({c:[0,Y(y),BK?.031:.029],u:X,v:Zv,a:BK?r*1.22:r,b:BK?r*1.22:r})),8,w,CN);
  pathLoft(M,[[0,.335,.019],[0,.355,.022],[0,.375,.03]],()=>[.005,.002,4],4,w,ST,[1,0,0]);
  sloft(M,[{c:[0,Y(1.448),BK?.045:.041],u:X,v:Yv,a:.0022,b:.004,n:3},{c:[0,Y(1.448),BK?.0485:.0445],u:X,v:Yv,a:.0018,b:.003,n:3}],4,w,ST);
  for(const y0 of [.75,1.05,1.3]){const y=Y(y0);sloft(M,[{c:[0,y-.01,.0135],u:X,v:Zv,a:.0062,b:.0062},{c:[0,y+.01,.0135],u:X,v:Zv,a:.0062,b:.0062}],6,w,BR)}
  if(BK){// a caixa de latão (do lado direito da coronha), a voluta do guarda-mato e a barra do sabre-baioneta junto da boca
    extrudePoly(M,[[-.05,-.017],[.03,-.017],[.047,0],[.03,.017],[-.05,.017]],[.0208,.105,-.052],[0,1,0],[0,0,1],[1,0,0],.0022,BR,w);
    pathLoft(M,[[0,.3,at(.3)[1]-.001],[0,.282,at(.3)[1]-.018],[0,.296,at(.3)[1]-.034],[0,.322,at(.3)[1]-.03],[0,.33,at(.3)[1]-.016]],()=>[.0045,.0022,4],4,w,BR,[1,0,0]);
    sloft(M,[{c:[.0175,Y(1.4),.031],u:Yv,v:Zv,a:.022,b:.0035,n:4},{c:[.0215,Y(1.4),.031],u:Yv,v:Zv,a:.02,b:.003,n:4}],4,w,ST2)}
  // fecho de pederneira no lado direito (+X: com a mira para cima e a boca para a frente, +X fica à direita de quem atira):
  // chapa, cão em pescoço de ganso com a pedra, caçoleta e fuzil. As peças são desenhadas do lado −X e espelhadas.
  const M0=M;M=Mesh();
  const lock=[[-.075,-.002],[-.06,-.01],[-.02,-.014],[.03,-.012],[.07,-.008],[.085,0],[.07,.008],[.03,.012],[-.02,.012],[-.06,.008]];
  extrudePoly(M,lock,[-.0182,.458,.006],[0,1,0],[0,0,1],[-1,0,0],.0035,ST,w);
  pathLoft(M,[[-.024,.398,.004],[-.025,.412,.006],[-.026,.416,.02],[-.026,.413,.032],[-.026,.42,.043],[-.026,.432,.048]],i=>i<1?[.0035,.003]:[.0048,.0036],5,w,ST2,[1,0,0]);
  sloft(M,[{c:[-.026,.432,.048],u:X,v:Zv,a:.006,b:.004,n:4},{c:[-.026,.446,.048],u:X,v:Zv,a:.006,b:.004,n:4}],6,w,ST2);
  sloft(M,[{c:[-.026,.442,.049],u:X,v:Zv,a:.0045,b:.0025,n:4},{c:[-.026,.452,.05],u:X,v:Zv,a:.004,b:.0018,n:4}],4,w,HEX(0x4a4844));
  sloft(M,[{c:[-.016,.475,.024],u:Yv,v:Zv,a:.013,b:.004,n:4},{c:[-.03,.475,.024],u:Yv,v:Zv,a:.012,b:.0035,n:4}],6,w,ST);
  pathLoft(M,[[-.023,.484,.026],[-.023,.483,.04],[-.023,.476,.055]],()=>[.0085,.0022,4],4,w,ST,[0,1,0]);
  pathLoft(M,[[-.021,.495,.004],[-.023,.505,.012],[-.022,.49,.02]],()=>[.003,.0025],4,w,ST2,[1,0,0]);
  // chapa lateral de latão do lado esquerdo
  extrudePoly(M,[[-.06,0],[-.04,-.008],[0,-.01],[.04,-.008],[.065,-.002],[.06,.006],[.02,.008],[-.03,.008],[-.058,.005]],[.0182,.455,.004],[0,1,0],[0,0,1],[1,0,0],.0025,BR,w);
  mirrorX(M,M0);M=M0;
  // guarda-mato de latão com espigas longas e gatilho
  const gd=[[.295,0],[.33,0],[.36,0],[.375,.006],[.392,.02],[.43,.026],[.468,.021],[.488,.008],[.5,0],[.54,0],[.585,0]];
  pathLoft(M,gd.map(([y,dz])=>[0,y,at(y)[1]-.0012-dz]),i=>(i>=3&&i<=8)?[.0052,.0028,3]:[.0062,.0015,4],5,w,BR,[1,0,0]);
  pathLoft(M,[[0,.432,at(.432)[1]],[0,.437,at(.432)[1]-.01],[0,.44,at(.432)[1]-.017]],()=>[.0028,.0022],4,w,ST2,[1,0,0]);
  // bandoleira branca
  pathLoft(M,[[0,.555,-.03],[0,.63,-.058],[0,.75,-.074],[0,.87,-.07],[0,.98,-.046],[0,1.055,-.018]].map(q=>[0,Y(q[1]),q[2]]),()=>[.0095,.0016,4],4,w,BK?HEX(0x2e2620):SL,[1,0,0]);
  // baioneta de alvado: tubo na boca, pescoço e lâmina triangular ao lado direito do cano (também espelhada para +X).
  // v67: part 'sem' = o mosquete de caça ou de casa do miliciano, sem baioneta
  if(part!=='sem'&&!BK){const M1=M;M=Mesh();
  sloft(M,[[1.412,.0136],[1.418,.0142],[1.425,.0136],[1.485,.0136],[1.49,.0128]].map(([y,r])=>({c:[0,y,.029],u:X,v:Zv,a:r,b:r})),8,w,ST);
  pathLoft(M,[[-.011,1.478,.03],[-.019,1.488,.033],[-.021,1.505,.033]],()=>[.0042,.0042],5,w,ST,[0,0,1]);
  sloft(M,[[1.503,.0098,.0072],[1.56,.0094,.0068],[1.7,.0075,.0054],[1.82,.0042,.003],[1.88,.0012,.001],[1.889,.0002,.0002]].map(([y,a,b])=>({c:[-.021,y,.033],u:X,v:Zv,a,b,n:2})),3,w,ST,{off:Math.PI/2});
  mirrorX(M,M1);M=M1}
  return pack(M)}
// copia as faces de S para M espelhando em x (e invertendo a ordem dos vértices para as faces continuarem para fora)
function mirrorX(S,M){for(let f=0;f<S.P.length/3;f++){const o=[0,2,1];for(const j of o){const p=S.P[3*f+j];M.P.push([-p[0],p[1],p[2]]);M.W.push(S.W[3*f+j]);M.C.push(S.C[3*f+j])}M.T.push(S.T[f])}}
function buildSabre(silver){const M=Mesh(),w=wb(0,1),X=[1,0,0],Yv=[0,1,0],Zv=[0,0,1],ST=HEX(0xcdd1d6),ST2=HEX(0xa9adb3),GD=silver?HEX(SILV):PAL.gold,GR=HEX(0x2a2622);
  // lâmina: dorso grosso, fio fino, ponta em bico; segue a curva
  const ys=[.062,.09,.2,.35,.5,.65,.78,.85,.89,.93],S=ys.map(y=>{const c=sabreLine(y),t=sabreTan(y),v=nrm(crs(X,t)),k=y>.85?(.93-y)/.08:1;return {c:add(c,mul(v,-.002)),u:X,v,a:.0034*Math.max(.25,k),b:Math.max(.0015,(y<.2?.0188:.0178-.0035*(y-.2)/.65)*Math.max(.12,k)),n:1.25}});
  M.tag={g:'lamina'};sloft(M,S,6,w,i=>i>=8?ST2:ST);
  // pala (o sulco largo perto do dorso) nas duas faces
  for(const sx of [1,-1]){const G=[.1,.3,.5,.66].map(y=>{const c=sabreLine(y),t=sabreTan(y),v=nrm(crs(X,t));return add(add(c,mul(v,-.009)),[sx*.0031,0,0])});pathLoft(M,G,()=>[.0035,.0006,2],4,w,ST2,[0,0,1])}
  // guarda: chapa oval sob o punho, quillon de trás e o arco (estribo) do lado do fio até o pomo
  sloft(M,[{c:[0,.05,.006],u:X,v:Zv,a:.015,b:.03,n:2.2},{c:[0,.061,.006],u:X,v:Zv,a:.014,b:.029,n:2.2}],10,w,GD);
  sloft(M,[{c:[0,.056,-.022],u:X,v:Zv,a:.004,b:.004},{c:[0,.05,-.036],u:X,v:Zv,a:.0055,b:.0055},{c:[0,.046,-.042],u:X,v:Zv,a:.003,b:.003}],6,w,GD);
  pathLoft(M,[[0,.052,.034],[0,.035,.05],[0,.0,.054],[0,-.035,.048],[0,-.062,.03],[0,-.074,.012]],()=>[.0042,.0028,2.4],5,w,GD,[1,0,0]);
  // punho preto com fio dourado enrolado e pomo de cabeça de leão
  sloft(M,[{c:[0,.049,0],u:X,v:Zv,a:.0105,b:.0125},{c:[0,.0,0],u:X,v:Zv,a:.0118,b:.0142},{c:[0,-.05,0],u:X,v:Zv,a:.0105,b:.0125}],8,w,GR);
  for(const y of [.03,.01,-.01,-.03])sloft(M,[{c:[0,y-.002,0],u:X,v:Zv,a:.0122,b:.0146},{c:[0,y+.002,0],u:X,v:Zv,a:.0122,b:.0146}],8,w,GD);
  sloft(M,[{c:[0,-.05,0],u:X,v:Zv,a:.012,b:.014},{c:[0,-.062,.004],u:X,v:Zv,a:.013,b:.016},{c:[0,-.075,.01],u:X,v:Zv,a:.009,b:.012},{c:[0,-.08,.012],u:X,v:Zv,a:.004,b:.005}],8,w,GD);
  return pack(M)}
// ---- espada reta de oficial de infantaria (modelo 1796), a do porta-bandeira: no espaço da espada, y vai do punho para a
// ponta, +z é o lado do guarda-mão (arco), +x a face. Lâmina reta de dois gumes em losango achatado, guarda de duas
// conchas, arco, quillon curto, punho de fio de prata e pomo em urna, tudo dourado.
const SWD={y0:.062,y1:.875};
function buildSword(silver){const M=Mesh(),w=wb(0,1),X=[1,0,0],Yv=[0,1,0],Zv=[0,0,1],ST=HEX(0xd3d7dc),ST2=HEX(0xa4a8ae),GD=silver?HEX(SILV):PAL.gold,GD2=silver?HEX(SILV2):HEX(0xb08428),SV=HEX(0xb7babe),SV2=HEX(0x8f9296);
  const ys=[SWD.y0,.1,.3,.5,.66,.78,.83,.86,SWD.y1];
  M.tag={g:'lamina'};sloft(M,ys.map(y=>{const k=y>.78?Math.max(.03,(SWD.y1-y)/(SWD.y1-.78)):1;return {c:[0,y,0],u:X,v:Zv,a:.0033*Math.max(.35,k),b:(.0128-.0032*(y-SWD.y0)/.72)*Math.max(.04,k),n:2}}),4,w,i=>i>=6?ST2:ST);
  for(const sx of [1,-1])pathLoft(M,[[sx*.0026,.075,0],[sx*.0026,.3,0],[sx*.0022,.46,0]],()=>[.0006,.0028,2],4,w,ST2,[0,0,1]);   // sulco
  // conchas: duas chapas ovais, uma de cada face, um pouco viradas para o punho
  for(const sx of [1,-1])sloft(M,[{c:[sx*.017,.053,.004],u:nrm([1,-.25*sx,0]),v:Zv,a:.019,b:.016,n:2.2},{c:[sx*.017,.057,.004],u:nrm([1,-.25*sx,0]),v:Zv,a:.017,b:.014,n:2.2}],10,w,i=>GD);
  sloft(M,[{c:[0,.05,0],u:X,v:Zv,a:.008,b:.016},{c:[0,.062,0],u:X,v:Zv,a:.0065,b:.014}],8,w,GD);
  // arco do lado +z, do guarda-mão até o pomo, e quillon curto atrás, caído, com uma bolinha
  pathLoft(M,[[0,.054,.016],[0,.04,.032],[0,.012,.039],[0,-.02,.038],[0,-.046,.03],[0,-.064,.016],[0,-.074,.006]],()=>[.0032,.0024,2.2],5,w,GD,[1,0,0]);
  pathLoft(M,[[0,.054,-.012],[0,.05,-.026],[0,.04,-.033]],()=>[.0028,.0028],5,w,GD,[1,0,0]);blob(M,[0,.038,-.034],[.0045,.0045,.0045],6,4,GD,w);
  // punho de fio de prata (faixas claras e escuras) e pomo em urna com botão
  const gy=[.048,.03,.012,-.006,-.024,-.042,-.052];sloft(M,gy.map((y,i)=>({c:[0,y,0],u:X,v:Zv,a:.0098+.0012*Math.sin(Math.PI*i/(gy.length-1)),b:.0112+.0014*Math.sin(Math.PI*i/(gy.length-1))})),8,w,i=>i%2?SV2:SV);
  sloft(M,[[-.052,.0095],[-.056,.0122],[-.064,.0142],[-.072,.0128],[-.078,.0082],[-.081,.006],[-.085,.0038],[-.087,.0012]].map(([y,r])=>({c:[0,y,0],u:X,v:Zv,a:r,b:r})),8,w,i=>i>=5?GD2:GD);
  return pack(M)}

// ---- espontão do sargento (lança curta de 1792): haste de freixo com ponteira de ferro, travessa e ponta de folha.
// y sobe do pé da haste; a lâmina fica no plano x-y.
const SPONT={len:2.5};
function buildSpontoon(){const M=Mesh(),w=wb(0,1),X=[1,0,0],Zv=[0,0,1],WD=HEX(0x7a4e2c),ST=HEX(0xb4b8be),ST2=HEX(0x8a8e94),L=SPONT.len,R=(y,r)=>({c:[0,y,0],u:X,v:Zv,a:r,b:r});
  M.tag={g:'haste'};sloft(M,[R(0,.005),R(.004,.012),R(.07,.0135),R(.074,.0145),R(L-.24,.0135)],8,w,i=>i<2?ST2:WD);
  sloft(M,[R(L-.24,.0135),R(L-.235,.016),R(L-.17,.0125),R(L-.165,.015),R(L-.16,.011)],8,w,ST2);
  // travessa com as pontas em bola
  pathLoft(M,[[-.085,L-.19,0],[0,L-.19,0],[.085,L-.19,0]],()=>[.0065,.0065],6,w,ST,[0,0,1]);for(const sx of [-1,1])blob(M,[sx*.088,L-.19,0],[.011,.011,.011],6,4,ST,w);
  // folha da lança: losango achatado com nervura
  const ys=[L-.16,L-.13,L-.09,L-.05,L-.02,L],S=ys.map(y=>{const f=(y-(L-.16))/.16,wd=f<.35?.012+.06*f:.033*(1-f)/(.65)+.001;return {c:[0,y,0],u:X,v:Zv,a:wd,b:.0045*Math.max(.25,1-f),n:1.4}});
  M.tag={g:'lanca'};sloft(M,S,4,w,i=>i%2?ST2:ST);return pack(M)}
// ---- machado de lenhador do pioneiro: cabo de duas mãos levemente curvo, cabeça de ferro com o fio largo para +z.
// y sobe do pé do cabo (0) até a cabeça (AXE.len).
const AXE={len:.92};
function buildAxe(){const M=Mesh(),w=wb(0,1),X=[1,0,0],Yv=[0,1,0],Zv=[0,0,1],WD=HEX(0x9a6a3c),WD2=HEX(0x7c5230),IR=HEX(0x6a6e74),IR2=HEX(0xb9bdc3),L=AXE.len;
  const pts=[];for(let k=0;k<=8;k++){const f=k/8,y=L*f;pts.push([0,y,.018*Math.sin(Math.PI*f*1.3)-.006*f])}
  M.tag={g:'cabo'};pathLoft(M,pts,i=>{const f=i/8,r=f<.08?.019:.0145+.002*Math.sin(Math.PI*f);return [r*.85,r]},8,w,i=>i<1?WD2:WD,[1,0,0]);
  // cabeça: olho em volta do cabo, corpo que se abre num fio largo e curvo, e a nuca
  const yh=L-.05,cz=pts[8][2];sloft(M,[{c:[0,yh-.045,cz],u:X,v:Zv,a:.019,b:.026,n:3},{c:[0,yh+.045,cz],u:X,v:Zv,a:.019,b:.026,n:3}],8,w,IR);
  const bl=[];for(let k=0;k<=6;k++){const f=k/6,z=cz+.02+.15*f,h=.04+.075*Math.pow(f,1.6),t=.017*(1-f)+.002;bl.push({c:[0,yh+.01*f,z],u:X,v:Yv,a:t,b:h,n:2.6})}
  M.tag={g:'cabeca'};sloft(M,bl,6,w,i=>i>=5?IR2:IR);
  sloft(M,[{c:[0,yh,cz-.02],u:X,v:Yv,a:.017,b:.03,n:3},{c:[0,yh,cz-.045],u:X,v:Yv,a:.015,b:.026,n:3}],6,w,IR);return pack(M)}
// ---- tambor de caixa (1815): corpo de madeira pintado de azul, aros vermelhos, peles brancas e as cordas em zigue-zague
// com as orelhas de couro. Centro na origem, eixo y (pele de cima em +y). Gancho no aro de cima, do lado +z.
const DRUM={r:.2,h:.38};
function buildDrum(){const M=Mesh(),w=wb(0,1),X=[1,0,0],Zv=[0,0,1],BL=HEX(0x2b4a8c),BL2=HEX(0x223a70),RD=HEX(0xb3242a),WH=HEX(0xefeae0),CRD=HEX(0xe2dccd),LE=HEX(0x8a5a34),BR=PAL.gold,R=DRUM.r,H=DRUM.h/2;
  const C=(y,r)=>({c:[0,y,0],u:X,v:Zv,a:r,b:r});
  M.tag={g:'casco'};sloft(M,[C(-H+.03,R-.004),C(H-.03,R-.004)],20,w,BL,{capA:false,capB:false});
  for(const sy of [-1,1]){sloft(M,[C(sy*(H-.04),R+.01),C(sy*(H-.04),R+.014),C(sy*H,R+.014),C(sy*H,R+.006)],20,w,RD,{capA:false,capB:false});
    sloft(M,[C(sy*(H-.006),R+.006),C(sy*(H-.004),R)],20,w,WH,{capA:sy<0,capB:sy>0})}
  // emblema na frente: escudo dourado simples
  sloft(M,[{c:[0,0,R-.002],u:X,v:[0,1,0],a:.05,b:.06,n:2.6},{c:[0,0,R+.002],u:X,v:[0,1,0],a:.048,b:.058,n:2.6}],12,w,BR);
  // cordas: zigue-zague entre os aros, com as orelhas de couro
  const n=10;for(let k=0;k<n;k++){const a0=2*Math.PI*k/n,a1=2*Math.PI*(k+.5)/n,a2=2*Math.PI*(k+1)/n,P=a=>[Math.cos(a)*(R+.012),0,Math.sin(a)*(R+.012)];
    const t0=add(P(a0),[0,H-.04,0]),b1=add(P(a1),[0,-H+.04,0]),t2=add(P(a2),[0,H-.04,0]);
    pathLoft(M,[t0,b1],()=>[.003,.003],4,w,CRD,[0,1,0]);pathLoft(M,[b1,t2],()=>[.003,.003],4,w,CRD,[0,1,0]);
    const ta=lerp(t0,b1,.2),tb=lerp(b1,t2,.8),mid=lerp(ta,tb,.5);sloft(M,[{c:add(mid,[0,-.012,0]),u:nrm([Math.cos(a1),0,Math.sin(a1)]),v:[0,1,0],a:.008,b:.02,n:4},{c:add(mid,mul([Math.cos(a1),0,Math.sin(a1)],.006)),u:nrm([Math.cos(a1),0,Math.sin(a1)]),v:[0,1,0],a:.007,b:.019,n:4}],6,w,LE)}
  blob(M,[0,H+.004,R+.016],[.01,.012,.01],6,4,BR,w);return pack(M)}
// ---- bainhas como peças rígidas, no mesmo espaço da arma embainhada (posta igual a ela): couro preto, guarnições douradas
// ou de prata. A ponta fica em SCAB.sabre / SCAB.espada (y)
const SCAB={sabre:.96,espada:.9,coutelas:.665};
const toSheath=(F,p)=>{const d=sub(p,F.o);return [dot(d,F.x),dot(d,F.y),dot(d,F.z)]},dirSheath=(F,v)=>nrm([dot(v,F.x),dot(v,F.y),dot(v,F.z)]);
function scabSlings(M,F,pairs,nb,col){const n=dirSheath(F,nb),w=wb(0,1);M.tag={g:'correia'};for(const [a0,b0] of pairs){const a=toSheath(F,a0),b=toSheath(F,b0);ribbon(M,[a,lerp(a,b,.5),b],[n,n,n],.014,.003,col,()=>w)}}
function buildScabSabre(silver){const M=Mesh(),w=wb(0,1),X=[1,0,0],Zv=[0,0,1],AC=silver==='aco',BK=AC?HEX(0x9a9ea4):HEX(0x1c1c20),MET=AC?HEX(0xc6cacf):silver?HEX(SILV):PAL.gold,S=[];   // v81: 'aco' = a bainha toda de aço
  for(const [y,a,b] of [[.062,.0108,.0262],[.1,.0108,.026],[.22,.0098,.0248],[.4,.0093,.0232],[.56,.0088,.0215],[.72,.0082,.0192],[.86,.0074,.0148],[.92,.0064,.011],[.96,.004,.0055]]){
    const c=sabreLine(y),t=sabreTan(y);S.push({y,c,u:X,v:nrm(crs(t,X)),a,b})}
  M.tag={g:'bainha'};sloft(M,S.map(q=>({c:q.c,u:q.u,v:q.v,a:q.a,b:q.b,n:2.2})),8,w,i=>{const y=S[i].y;return i===0||y>=.86?MET:BK});
  const mb=sabreLine(.52);sloft(M,[{c:mb,u:X,v:Zv,a:.0112,b:.0262,n:2.2},{c:add(mb,[0,.018,0]),u:X,v:Zv,a:.0112,b:.0252,n:2.2}],8,w,MET);
  // presilhas do talim (brancas no capitão, pretas no cirurgião), do cinto até a bainha
  const F=SABRE_SHEATH,e1=sheathPt(F,sabreLine(.1)),e2=sheathPt(F,sabreLine(.45));scabSlings(M,F,[[[e1[0]-.01,1.0,e1[2]+.01],e1],[[e2[0]-.02,.99,e2[2]-.02],e2]],[1,0,.1],silver?HEX(0x17171a):PAL.white);return pack(M)}
function buildScabSword(silver,frame){const M=Mesh(),w=wb(0,1),X=[1,0,0],Zv=[0,0,1],BK=HEX(0x1c1c20),MET=silver?HEX(SILV):PAL.gold,S=[];
  for(const [y,a,b] of [[.062,.0102,.0222],[.13,.0102,.0222],[.135,.0094,.021],[.5,.0088,.0185],[.8,.0078,.0152],[.83,.0082,.0158],[.88,.0062,.0105],[.9,.0035,.005]])S.push({y,c:[0,y,0],a,b});
  M.tag={g:'bainha'};sloft(M,S.map(q=>({c:q.c,u:X,v:Zv,a:q.a,b:q.b,n:2.2})),8,w,i=>{const y=S[i].y;return y<.13||y>=.8?MET:BK});
  blob(M,[.011,.1,0],[.004,.004,.004],6,4,MET,w);
  const F=frame==='sabre'?SABRE_SHEATH:SWORD_SHEATH,e1=sheathPt(F,[0,.095,0]),e2=sheathPt(F,[0,.3,0]);scabSlings(M,F,[[[e1[0]-.016,.985,e1[2]+.004],e1],[[e2[0]-.022,.975,e2[2]+.03],e2]],[1,0,.12],PAL.white);return pack(M)}
// ---- v81: o sabre-baioneta do rifle Baker (o "coutelas" do 95º): lâmina reta de um gume, de 58 cm, punho de latão com o
// arco do guarda-mão (do lado +z) e a mola do encaixe. No espaço do sabre: y do punho para a ponta
const CTL={y0:.062,y1:.64};
function buildCoutelas(){const M=Mesh(),w=wb(0,1),X=[1,0,0],Zv=[0,0,1],ST=HEX(0xd0d4d9),ST2=HEX(0xa6aab0),BRS=PAL.gold,BRS2=HEX(0xa8822e);
  const ys=[CTL.y0,.1,.3,.5,.58,.62,CTL.y1];M.tag={g:'lamina'};
  sloft(M,ys.map(y=>{const k=y>.58?Math.max(.05,(CTL.y1-y)/(CTL.y1-.58)):1;return {c:[0,y,-.002*(1-k)],u:X,v:Zv,a:.0032*Math.max(.35,k),b:.0152*Math.max(.06,k),n:1.6}}),6,w,i=>i>=4?ST2:ST);
  for(const sx of [1,-1])pathLoft(M,[[sx*.0028,.08,-.004],[sx*.0028,.3,-.004],[sx*.0024,.5,-.004]],()=>[.0006,.003,2],4,w,ST2,[0,0,1]);
  // a cruzeta com o quillon de trás em bola, o arco do guarda-mão e o punho de latão canelado, com o botão da mola
  sloft(M,[{c:[0,.05,.004],u:X,v:Zv,a:.0085,b:.027,n:2.4},{c:[0,.062,.004],u:X,v:Zv,a:.0075,b:.025,n:2.4}],8,w,BRS);blob(M,[0,.056,-.026],[.006,.006,.006],6,4,BRS,w);
  pathLoft(M,[[0,.054,.026],[0,.03,.04],[0,-.005,.042],[0,-.04,.036],[0,-.062,.02],[0,-.07,.006]],()=>[.0036,.0026,2.2],5,w,BRS,[1,0,0]);
  const gy=[.05,.032,.014,-.004,-.022,-.04,-.056];sloft(M,gy.map((y,i)=>({c:[0,y,0],u:X,v:Zv,a:.0105+.0012*Math.sin(Math.PI*i/(gy.length-1)),b:.013+.0016*Math.sin(Math.PI*i/(gy.length-1))})),8,w,i=>i%2?BRS2:BRS);
  sloft(M,[[-.056,.011],[-.064,.014],[-.072,.0125],[-.078,.007]].map(([y,r])=>({c:[0,y,.002],u:X,v:Zv,a:r,b:r*1.15})),8,w,BRS);blob(M,[.012,.03,0],[.004,.005,.004],6,4,BRS2,w);return pack(M)}
// a bainha do sabre-baioneta: couro preto, bocal e ponteira de latão, pendurada do cinturão por um porta-sabre de couro preto
function buildScabCoutelas(){const M=Mesh(),w=wb(0,1),X=[1,0,0],Zv=[0,0,1],BK=HEX(0x18181b),MET=PAL.gold,S=[];
  for(const [y,a,b] of [[.062,.0098,.0212],[.115,.0098,.0212],[.12,.009,.0198],[.4,.0086,.0186],[.57,.008,.017],[.6,.0084,.0176],[.645,.0062,.011],[SCAB.coutelas,.0035,.005]])S.push({y,c:[0,y,0],a,b});
  M.tag={g:'bainha'};sloft(M,S.map(q=>({c:q.c,u:X,v:Zv,a:q.a,b:q.b,n:2.2})),8,w,i=>{const y=S[i].y;return y<.118||y>=.57?MET:BK});blob(M,[.011,.095,0],[.004,.005,.004],6,4,MET,w);
  const F=SABRE_SHEATH,e1=sheathPt(F,[0,.08,0]),e2=sheathPt(F,[0,.17,0]);scabSlings(M,F,[[[e1[0]-.012,.992,e1[2]+.006],e1],[[e2[0]-.02,.985,e2[2]+.022],e2]],[1,0,.1],BK);return pack(M)}
// ---- estaca de madeira apontada (o pioneiro crava com o maço): y do pé (ponta) para o alto, 1 m
function buildStake(){const M=Mesh(),w=wb(0,1),X=[1,0,0],Zv=[0,0,1],WD=HEX(0x9a7448),WD2=HEX(0xc9a673);
  sloft(M,[[0,.002],[.12,.03],[.16,.034],[.96,.034],[1.0,.03]].map(([y,r])=>({c:[0,y,0],u:X,v:Zv,a:r,b:r,n:2.4})),6,w,i=>i<2?WD2:WD);return pack(M)}
// ---- rolo de atadura de linho (cirurgião): y ao longo do rolo, com a ponta solta pendendo
function buildBandage(){const M=Mesh(),w=wb(0,1),X=[1,0,0],Zv=[0,0,1],LN=HEX(0xeeeae0),LN2=HEX(0xd8d2c4);
  sloft(M,[[-.035,.022],[-.034,.03],[.034,.03],[.035,.022]].map(([y,r])=>({c:[0,y,0],u:X,v:Zv,a:r,b:r})),10,w,i=>i===0||i===3?LN2:LN);
  pathLoft(M,[[0,-.02,.031],[0,-.03,.05],[0,-.05,.06],[0,-.08,.062]],()=>[.024,.0015,2],4,w,LN,[1,0,0]);return pack(M)}
// ---- frasco de vidro escuro com rolha (cirurgião): y da base para a boca
function buildFlask(){const M=Mesh(),w=wb(0,1),X=[1,0,0],Zv=[0,0,1],GL=HEX(0x2f4a36),CK=HEX(0xb08a5a);
  sloft(M,[[0,.022],[.004,.03],[.07,.03],[.085,.016],[.1,.011],[.115,.011]].map(([y,r])=>({c:[0,y,0],u:X,v:Zv,a:r,b:r})),10,w,GL);
  sloft(M,[[.11,.0085],[.13,.0095],[.135,.006]].map(([y,r])=>({c:[0,y,0],u:X,v:Zv,a:r,b:r})),8,w,CK);return pack(M)}
// ---- baqueta de madeira clara com cabeça de bolinha; y vai do cabo (0) até a ponta (STICK.len)
const STICK={len:.4};
function buildStick(){const M=Mesh(),w=wb(0,1),X=[1,0,0],Zv=[0,0,1],WD=HEX(0xc49a62),L=STICK.len,R=(y,r)=>({c:[0,y,0],u:X,v:Zv,a:r,b:r});
  sloft(M,[R(0,.006),R(.01,.0085),R(.2,.0075),R(L-.03,.0045),R(L-.022,.004),R(L-.012,.0075),R(L,.003)],6,w,WD);return pack(M)}
// ---- bandeira (colour) de 1815: haste de freixo com ponteira de latão, colar e lança dourada vazada; cordões carmesim e
// ouro com duas borlas. No espaço da haste y sobe do pé; o pano é preso entre COLOUR.top e COLOUR.top−hoist.
const COLOUR={len:3.15,top:2.88,hoist:1.62,fly:1.75};
function buildColourStaff(){const D=COLOUR.len-2.9,M=Mesh(),w=wb(0,1),X=[1,0,0],Yv=[0,1,0],Zv=[0,0,1],WD=HEX(0x6e4426),GD=PAL.gold,GD2=HEX(0xb08428),CR=HEX(0xa8162e),CR2=HEX(0x7e1026),BR=HEX(0xc9a24e);
  const R=(y,r)=>({c:[0,y,0],u:X,v:Zv,a:r,b:r});
  M.tag={g:'haste'};sloft(M,[R(0,.006),R(.004,.0135),R(.06,.0145),R(.062,.0172),R(.07,.0172),R(.072,.0158),R((D+2.64),.0145),R((D+2.645),.0168)],8,w,i=>i<4?BR:WD);
  // colar, bola e alvado da lança
  sloft(M,[R((D+2.645),.0168),R((D+2.66),.0185),R((D+2.668),.0175),R((D+2.672),.012),R((D+2.68),.019),R((D+2.695),.0225),R((D+2.71),.019),R((D+2.718),.011),R((D+2.75),.0095),R((D+2.755),.0115),R((D+2.76),.0085)],8,w,i=>i%3===2?GD2:GD);
  // lança: folha vazada (contorno), nervura no meio e uma folhinha cheia dentro, chata no plano x-y
  const leaf=[[0,(D+2.758)],[.022,(D+2.775)],[.036,(D+2.8)],[.034,(D+2.83)],[.02,(D+2.865)],[0,(D+2.9)]];const loop=leaf.concat(leaf.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
  M.tag={g:'lanca'};pathLoft(M,loop.concat([loop[0]]).map(([x,y])=>[x,y,0]),()=>[.0042,.0028,(D+2.2)],5,w,GD,[0,0,1]);
  pathLoft(M,[[0,(D+2.758),0],[0,(D+2.83),0],[0,(D+2.9),0]],()=>[.0034,.0034],5,w,GD2,[0,0,1]);
  extrudePoly(M,[[0,-.024],[.012,-.008],[.014,.006],[.008,.02],[0,.03],[-.008,.02],[-.014,.006],[-.012,-.008]],[0,(D+2.81),-.0015],[1,0,0],[0,1,0],[0,0,1],.003,GD,w);
  // cordões (carmesim e ouro torcidos) amarrados debaixo do colar, caindo ao lado da haste até as borlas
  M.tag={g:'cordao'};
  for(const [ox,oz,len,ph] of [[.6,.55,.7,0],[-.15,.95,.6,1]]){const d=nrm([ox,0,oz]),pts=[];for(let k=0;k<=10;k++){const f=k/10,r=.018+.026*Math.sin(Math.min(1,f*(D+2.2))*Math.PI/2);pts.push([d[0]*r,(D+2.66)-len*f,d[2]*r])}
    for(let k=0;k<10;k++)pathLoft(M,[pts[k],pts[k+1]],()=>[.0042,.0042],5,w,(k+ph)%2?GD:CR,[1,0,0]);
    const e=pts[10];sloft(M,[{c:e,u:X,v:Zv,a:.006,b:.006},{c:add(e,[0,-.012,0]),u:X,v:Zv,a:.012,b:.012},{c:add(e,[0,-.024,0]),u:X,v:Zv,a:.009,b:.009},{c:add(e,[0,-.03,0]),u:X,v:Zv,a:.011,b:.011}],8,w,i=>i<2?CR2:GD);
    sloft(M,[{c:add(e,[0,-.03,0]),u:X,v:Zv,a:.011,b:.011},{c:add(e,[0,-.1,0]),u:X,v:Zv,a:.019,b:.019},{c:add(e,[0,-.104,0]),u:X,v:Zv,a:.012,b:.012}],8,w,GD)}
  // nó do cordão em volta da haste
  sloft(M,[R((D+2.65),.0175),R((D+2.655),.023),R((D+2.668),.023),R((D+2.672),.0175)],8,w,CR);
  return pack(M)}
// ---- pistola de pederneira de oficial (como a da foto de referência): cano redondo de aço, coronha inteira de nogueira
// escura até a boca, punho curvo terminando em bola, fecho no lado direito (+x), guarda-mato e braçadeiras claras,
// vareta solta debaixo do cano. No espaço da pistola y aponta para a boca, +z para cima, +x é o lado do fecho e a origem
// é o meio do punho (onde a mão segura). Peças móveis à parte: 'cao' (gira no eixo do tambor, PIS.cock), 'fuzil'
// (gira no parafuso, PIS.friz) e 'vareta' (centrada, cabeça grossa em −y). A pose base do cão é a de engatilhado.
const PIS_S=.00076,PP=(x,y)=>[(x-110)*PIS_S,(328-y)*PIS_S];
const PIS={muz:PP(550,0)[0],bz:PP(0,270)[1],cock:PP(192,283),friz:PP(265,282),pan:[.0137].concat(PP(247,267)),rodZ:.0158,rodL:.236,rodHead:PP(548,0)[0],
  cockHalf:-.14,cockFired:-.42,frizOpen:-1.05};
function buildPistol(part){const M=Mesh(),w=wb(0,1),X=[1,0,0],Yv=[0,1,0],Zv=[0,0,1],WD=HEX(0x55301c),WD2=HEX(0x472614),ST=HEX(0xa3a6ab),ST2=HEX(0x6b6d72),
    LK=HEX(0x58585c),SV=HEX(0xcfcabb),BR=HEX(0xc9a24e),FL=HEX(0x3b3936),RD=HEX(0x2e2620);
  const Q=(x,y,xw)=>{const p=PP(x,y);return [xw||0,p[0],p[1]]};
  if(part==='vareta'){const L=PIS.rodL/2;   // cabeça de metal (−y), haste escura, ponteira
    sloft(M,[[-L,.0016],[-L+.001,.0042],[-L+.013,.0045],[-L+.016,.0034],[-L+.017,.0029],[L-.007,.0029],[L-.006,.0032],[L-.001,.003],[L,.0016]].map(([y,r])=>({c:[0,y,0],u:X,v:Zv,a:r,b:r})),6,w,i=>(i<3||i>=6)?SV:RD);
    return pack(M)}
  if(part==='cao'){const C=PIS.cock,o=p=>[p[0],p[1]-C[0],p[2]-C[1]],xc=.0158;   // cão em pescoço de cisne, mandíbulas, parafuso e pedra
    pathLoft(M,[Q(193,290,xc),Q(189,280,xc),Q(184,268,xc),Q(183,256,xc),Q(187,247,xc),Q(196,240,xc)].map(o),i=>[[.0052,.0034],[.0056,.0034],[.0052,.0032],[.0046,.0031],[.0042,.003],[.0036,.003]][i],6,w,LK,[1,0,0]);
    sloft(M,[{c:o(Q(192,283,.0151)),u:Yv,v:Zv,a:.0052,b:.0052},{c:o(Q(192,283,.0166)),u:Yv,v:Zv,a:.0048,b:.0048}],8,w,LK);
    sloft(M,[{c:o(Q(194,241,.0145)),u:Zv,v:X,a:.0017,b:.0034,n:3},{c:o(Q(222,241,.0145)),u:Zv,v:X,a:.0015,b:.003,n:3}],6,w,LK);
    sloft(M,[{c:o(Q(197,228,.0145)),u:Zv,v:X,a:.0016,b:.0032,n:3},{c:o(Q(222,228,.0145)),u:Zv,v:X,a:.0014,b:.0029,n:3}],6,w,LK);
    sloft(M,[{c:o(Q(206,246,.0145)),u:X,v:Yv,a:.0016,b:.0016},{c:o(Q(206,214,.0145)),u:X,v:Yv,a:.0016,b:.0016},{c:o(Q(206,213,.0145)),u:X,v:Yv,a:.0024,b:.0024},{c:o(Q(206,210,.0145)),u:X,v:Yv,a:.0022,b:.0022}],6,w,LK);
    sloft(M,[{c:o(Q(212,234.5,.0145)),u:Zv,v:X,a:.0038,b:.0032,n:3},{c:o(Q(224,234.5,.0145)),u:Zv,v:X,a:.0036,b:.003,n:3},{c:o(Q(231,235,.0145)),u:Zv,v:X,a:.0011,b:.0028,n:3}],5,w,FL);
    return pack(M)}
  if(part==='fuzil'){const F=PIS.friz,o=p=>[p[0],p[1]-F[0],p[2]-F[1]];   // fuzil: face de aço onde a pedra bate, tampa da caçoleta e pé no parafuso
    pathLoft(M,[Q(251,263,.0142),Q(254,247,.0142),Q(259,231,.0142),Q(266,216,.0142),Q(270,211,.0142)].map(o),i=>[.0028-.0002*i,.0058-.0006*i,3],4,w,ST2,[1,0,0]);
    sloft(M,[{c:o(Q(239,264,.0137)),u:Zv,v:X,a:.0012,b:.0052,n:3},{c:o(Q(256,264,.0137)),u:Zv,v:X,a:.0012,b:.0056,n:3}],6,w,ST2);
    pathLoft(M,[Q(255,266,.0165),Q(261,273,.0165),Q(265,282,.0165)].map(o),()=>[.0024,.0022],4,w,ST2,[1,0,0]);
    sloft(M,[{c:o(Q(265,282,.0148)),u:Yv,v:Zv,a:.0028,b:.0028},{c:o(Q(265,282,.0172)),u:Yv,v:Zv,a:.0026,b:.0026}],6,w,LK);
    return pack(M)}
  // coronha (um tubo curvo do fim do punho até a ponta do fuste); seções [espessura no plano, meia-largura em x]
  const SP=[[79,416,.003,.004],[80,412,.0105,.009],[80.5,407,.0145,.0118],[80.5,399,.0182,.013],[81.5,388,.0207,.0136],[83,374,.0203,.0135],[87,360,.0203,.0132],
    [93,349,.0198,.0127],[102,337,.0188,.0122],[118,321,.0172,.0116],[140,306,.016,.011],[165,295,.0165,.0112],[195,288,.0182,.0122],[240,287,.0188,.0125],
    [285,289,.0165,.0115],[306,293,.0115,.0088],[420,293.5,.0108,.0084],[544,294,.0106,.008],[548,294,.0068,.0055]];
  M.tag={g:'coronha'};pathLoft(M,SP.map(q=>Q(q[0],q[1])),i=>[SP[i][2],SP[i][3],i>=15?2.4:2],8,w,i=>i<3?WD2:WD,[1,0,0]);
  // cano redondo com anel na culatra, um pouco mais grosso atrás; mira na boca; espiga por cima do punho
  M.tag={g:'cano'};const bz=PIS.bz;
  sloft(M,[[.1026,.0094],[.1085,.0094],[.109,.0088],[.2,.0085],[.33,.0081],[.3338,.0084],[.3344,.0081]].map(([y,r])=>({c:[0,y,bz],u:X,v:Zv,a:r,b:r})),10,w,ST);
  sloft(M,[{c:[0,.3344,bz],u:X,v:Zv,a:.0052,b:.0052},{c:[0,.3346,bz],u:X,v:Zv,a:.0051,b:.0051}],8,w,HEX(0x18181a));
  sloft(M,[{c:[0,.3255,bz+.0078],u:X,v:Yv,a:.001,b:.0025,n:3},{c:[0,.3255,bz+.0101],u:X,v:Yv,a:.0007,b:.002,n:3}],4,w,ST);
  pathLoft(M,[Q(246,262),Q(215,262),Q(180,267),Q(150,276)],()=>[.0013,.0042,3],4,w,ST2,[1,0,0]);
  // fecho do lado direito: chapa, caçoleta com o guarda-fogo, mola do fuzil e o parafuso do tambor
  M.tag={g:'fecho'};const lp=[[152,286],[162,277],[182,271],[210,269],[250,269],[280,272],[298,279],[303,287],[296,295],[270,299],[220,301],[180,299],[162,295]].map(q=>{const a=PP(q[0],q[1]),c=PP(226,285);return [a[0]-c[0],a[1]-c[1]]});
  extrudePoly(M,lp,[.0118].concat(PP(226,285)),Yv,Zv,X,.0027,LK,w);
  {const pc=PIS.pan;sloft(M,[{c:[pc[0],PP(238,0)[0],pc[2]],u:X,v:Zv,a:.0048,b:.0035,n:3},{c:[pc[0],PP(256,0)[0],pc[2]],u:X,v:Zv,a:.0048,b:.0035,n:3}],6,w,ST2);
   sloft(M,[{c:Q(236,262,.0135),u:X,v:Zv,a:.005,b:.0042,n:3},{c:Q(238,262,.0135),u:X,v:Zv,a:.005,b:.0042,n:3}],6,w,ST2)}
  pathLoft(M,[Q(272,293,.0153),Q(285,295,.0153),Q(298,291,.0153),Q(300,287,.0153)],i=>[.0018,.0014],4,w,ST2,[1,0,0]);
  sloft(M,[{c:Q(222,291,.0148),u:Yv,v:Zv,a:.0022,b:.0022},{c:Q(222,291,.0156),u:Yv,v:Zv,a:.002,b:.002}],6,w,ST2);
  // placa do outro lado e escudete no punho
  extrudePoly(M,[[-.045,.003],[-.03,-.004],[.03,-.005],[.05,0],[.03,.005],[-.03,.006]],[-.0122].concat(PP(226,286)),Yv,Zv,[-1,0,0],.0014,SV,w);
  // gatilho e guarda-mato (chapa em cima da coronha, arco embaixo)
  M.tag={g:'guarda'};
  pathLoft(M,[Q(196,310),Q(197,322),Q(195,333),Q(190,341)],()=>[.0019,.0022],4,w,ST2,[1,0,0]);
  const GD=[[148,321],[160,320],[169,322],[172,334],[180,347],[195,353],[211,352],[224,344],[231,331],[234,316],[242,310],[265,308],[292,307]];
  pathLoft(M,GD.map(q=>Q(q[0],q[1])),i=>(i>=3&&i<=9)?[.0021,.0031,2.4]:[.0013,.0046,3],5,w,SV,[1,0,0]);
  // braçadeiras da vareta e boca do fuste
  M.tag={g:'bracadeira'};const rz=PIS.rodZ;
  for(const [a,b,f] of [[.176,.192,1],[.196,.214,0],[.249,.268,0]])sloft(M,[{c:[0,a,rz],u:X,v:Zv,a:.0047+.001*f,b:.0047+.001*f},{c:[0,a+.003,rz],u:X,v:Zv,a:.0047,b:.0047},{c:[0,b,rz],u:X,v:Zv,a:.0047,b:.0047}],8,w,BR);
  sloft(M,[{c:[0,.3305,PP(0,294)[1]],u:X,v:Zv,a:.011,b:.0085,n:2.4},{c:[0,.3335,PP(0,294)[1]],u:X,v:Zv,a:.0107,b:.0083,n:2.4}],8,w,SV);
  return pack(M)}
// pistola enfiada na faixa, do lado direito da barriga: coronha para cima e para fora, cano descendo na diagonal por dentro da faixa
// bolsinha dos cartuchos da pistola: ângulo em volta do quadril (0 = frente, −90 = lado direito), tamanho e quanto desce da faixa;
// o build preenche 'at' (centro), 'n' (para fora) e 'u' (ao longo) no espaço do corpo
const POUCH={deg:-109,w:.052,h:.038,d:.028,dy:-.066};
const PISTOL_TUCK=(function(){const y=nrm([.52,-.8,-.22]),x0=[-.12,0,1],x=nrm(sub(x0,mul(y,dot(x0,y)))),z=crs(x,y);return {o:[-.118,1.05,.176],x,y,z}})();
function dropFaces(M,pred){const P=[],W=[],C=[],T=[];for(let f=0;f<M.P.length/3;f++){if(pred(M.T[f]))continue;for(let j=0;j<3;j++){P.push(M.P[3*f+j]);W.push(M.W[3*f+j]);C.push(M.C[3*f+j])}T.push(M.T[f])}M.P=P;M.W=W;M.C=C;M.T=T}
function headVerts(M){const H=[];for(let f=0;f<M.P.length/3;f++)if(M.T[f].part==='head')H.push(M.P[3*f],M.P[3*f+1],M.P[3*f+2]);return H}
// <<ZVAR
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
// ZVAR>>
function build(kind,opts){opts=opts||{};kind=kind||'nu';const Z=kind==='infectado',ZM=Z&&!opts.vivo;   // vivo (v65): a roupa das variantes num corpo vivo
  const M=bodyMesh(Object.assign({},opts,kind==='nu'?{}:{gaunt:ZM?.008:0,col:ZM?PAL.zskin:PAL.skin}));relax(M,opts.relax===undefined?4:opts.relax,1.5);
  if(kind!=='nu'){if(Z&&opts.variant)dressZ(M,opts.variant,opts);else dress(M,kind,opts);if(opts.hairMesh!==false)sinkScalp(M);
    if(kind==='soldado'&&opts.shako!==false)shakoMesh(M,headVerts(M));
    // corpo escondido debaixo da roupa sai (o infectado mantém: aparece pelos rasgos)
    if(!Z)dropFaces(M,t=>!t.g&&(t.part==='torso'||t.part==='neckfan'||t.part==='leg'||t.part==='foot'||(t.part==='arm'&&!t.cap&&t.i<=10)))}
  // only: fica só com esses grupos (as alças, a mochila, uma ferramenta, o avental); drop: tira esses grupos
  if(opts.only)dropFaces(M,t=>opts.only.indexOf(t.g)<0);if(opts.drop)dropFaces(M,t=>opts.drop.indexOf(t.g)>=0);
  compress(M);const g=pack(M);g.x=LASTX;return g}
let LASTX={};
// barretina como peça rígida, em coordenadas da cabeça (para poder tirá-la da cabeça nas animações)
function buildShakoLocal(off,cover){const g=buildShako(off,cover),h=BONES[B.head].at,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<g.pos.length;i+=3)for(let k=0;k<3;k++){g.pos[i+k]-=h[k];lo[k]=Math.min(lo[k],g.pos[i+k]);hi[k]=Math.max(hi[k],g.pos[i+k])}g.box={lo,hi};return g}
function buildShako(off,cover){const M=bodyMesh({});relax(M,4,1.5);const S=Mesh();shakoMesh(S,headVerts(M),off,cover);compress(S);return pack(S)}
// ================= CABELO =================
// Casca sobre o couro cabeludo: raios saem do centro da cabeça e acham a pele; cada penteado diz até onde o cabelo desce
// em cada direção (linha do cabelo, com costeletas e pontas), a espessura e o volume. A cor da malha é só um fator de luz
// (cinza): a cor do cabelo vem do material, então uma malha serve para as 6 cores. hat=true achata o que ficaria dentro da
// barretina (para quando ele está com ela na cabeça).
const HAIR_STYLES=['curto','brutus','repartido','comprido'];
const HAIR_COLORS={preto:0x29231f,castanho:0x5a3826,loiro:0xc9a466,loiroEscuro:0x8f6d42,ruivo:0xc4642c,ruivoEscuro:0x7c3522};
const HCOLS=[0,16,32,48,64,76,88,102,118,136,158,180];   // colunas (graus a partir da frente), espelhadas dos dois lados
const HLINE={curto:[66,68,68,72,86,106,96,94,108,120,126,128],
  brutus:[84,70,82,72,88,116,100,98,112,124,130,132],
  repartido:[68,68,70,74,88,110,98,96,110,122,128,130],
  comprido:[80,74,82,82,100,122,124,130,128,136,134,140]};
function hairMesh(S,M,style,hat){
  const HT=[];for(let f=0;f<M.P.length/3;f++){const t=M.T[f];if(t.part==='head')HT.push([M.P[3*f],M.P[3*f+1],M.P[3*f+2]])}
  const hv=[].concat(...HT),ys=hv.map(p=>p[1]),top=Math.max(...ys),bot=Math.min(...ys),H=top-bot,yb=bot+.6*H;
  const up=hv.filter(p=>p[1]>yb-.01),rx=Math.max(...up.map(p=>Math.abs(p[0])))+.013,z0=Math.min(...up.map(p=>p[2])),z1=Math.max(...up.map(p=>p[2])),zc=(z0+z1)/2,rz=(z1-z0)/2+.013;
  const O=[0,bot+.53*H,avg(hv)[2]-.005],rnd=prng({curto:11,brutus:23,repartido:37,comprido:51}[style]||5),w=wb(B.head,1);
  const D=(th,ph)=>[Math.sin(ph)*Math.sin(th),Math.cos(ph),Math.sin(ph)*Math.cos(th)];
  const skin=(th,ph)=>{const h=ray(HT,O,D(th,ph));return h?h.p:null};
  const cols=HCOLS.slice(0,-1).concat(HCOLS.slice(1).reverse().map(a=>-a));   // 0..180, -158..-16
  const line=HLINE[style]||HLINE.curto,NJ=5,R=Math.PI/180,long=style==='comprido',NC=long?2:0;
  // dentro da barretina: o cabelo é achatado contra a cabeça (fica a .004 da parede de dentro)
  const hatClamp=(o,p,d)=>{if(!hat||o[1]<yb-.004)return o;const e=Math.hypot(o[0]/(rx-.004),(o[2]-zc)/(rz-.004));if(e<=1)return o;
    const q=[o[0]/e,o[1],zc+(o[2]-zc)/e];return dot(sub(q,p),d)<.005?add(p,mul(d,.005)):q};
  const G=cols.map((ad,ci)=>{const a=Math.abs(ad),s=Math.sign(ad)||1,th=ad*R;let pm=line[HCOLS.indexOf(a)];
    if(style==='repartido'&&s<0&&a<=32)pm+=6;                       // o lado direito cai penteado sobre a testa
    if(long&&a>=64)pm+=(ci%2?-4:4);                                  // pontas desiguais
    if(style==='brutus'&&a>=88)pm+=(ci%2?-3:3);
    // não passa da base da cabeça (ali começa a gola)
    let lim=180;for(let q=90;q<=150;q+=2){const p=skin(th,q*R);if(!p||p[1]<bot+.014){lim=q-2;break}}pm=Math.min(pm,lim);
    const C=[];for(let j=1;j<=NJ;j++){const ph=pm*R*j/NJ,k=j/NJ,p=skin(th,ph),d=D(th,ph),tuft=rnd()-.5;let t;
      if(style==='curto')t=.0075+.0025*Math.cos(ph);
      else if(style==='brutus')t=.012+.01*Math.max(0,Math.cos(th))*(1-.6*k)+.005*Math.max(0,Math.cos(ph))+.007*tuft;
      else if(style==='repartido'){t=.011+.002*Math.cos(ph);if(s>0&&a===48&&j<NJ)t=.004;if(s<0&&a<=64)t+=.009*(1-.6*k)*(a<=32?1:.6);if(s>0&&a<=32)t+=.003}
      else t=.016+.007*(a/180)+.006*tuft+.003*Math.max(0,Math.cos(ph));
      t=Math.max(.0075,t*(1-.45*k*k));
      C.push({p,o:hatClamp(add(p,mul(d,t)),p,d),ph,part:style==='repartido'&&s>0&&a===48&&j<NJ})}
    // cabelo comprido: cai reto atrás e sobre as orelhas até perto da gola, com as pontas desiguais
    for(let c=1;c<=NC;c++){const L=C[NJ-1],dr=a>=88?(ci%2?.016:.024)*c:a>=64?.008*c:0,hz=nrm([Math.sin(th),0,Math.cos(th)]);
      const o=add(L.o,add([0,-dr,0],mul(hz,.002*c))),p=dr?sub(o,mul(hz,.012)):L.p;C.push({p,o,ph:L.ph+c*.1,fall:!!dr})}
    return C});
  const topP=skin(0,0),tt={curto:.01,brutus:.022,repartido:.014,comprido:.022}[style]||.01,topO=add(topP,[0,tt,style==='brutus'?.006:0]);
  const shade=(ph,b)=>{const f=(.9+.12*Math.cos(ph)+(rnd()-.5)*.1)*(b||1);return [f,f,f]};
  const n=cols.length,NR=NJ+NC;S.tag={g:'cabelo'};
  // v92: com chapéu, o cabelo todo dentro dele (os três cantos acima da aba) não se faz: nas costuras do chapéu ele aparecia
  const T3=(a,b,c,col,o)=>{if(hat&&a[1]>yb+.003&&b[1]>yb+.003&&c[1]>yb+.003)return;S.tri(a,b,c,w,w,w,col,o)};
  for(let i=0;i<n;i++){const A=G[i],Bc=G[(i+1)%n];
    T3(topO,A[0].o,Bc[0].o,shade(.1),O);
    for(let j=0;j<NR-1;j++){const ph=(A[j].ph+A[j+1].ph)/2,dk=A[j].part||Bc[j].part?.62:1;T3(A[j].o,A[j+1].o,Bc[j+1].o,shade(ph,dk),O);T3(A[j].o,Bc[j+1].o,Bc[j].o,shade(ph,dk),O)}
    // lado de dentro da parte que cai (virado para a nuca)
    for(let j=NJ-1;j<NR-1;j++){if(!A[j+1].fall&&!Bc[j+1].fall)continue;const ref=avg([A[j].o,Bc[j].o,A[j+1].o,Bc[j+1].o]),dk=shade(2,.5);
      S.tri(A[j].p,A[j+1].p,Bc[j+1].p,w,w,w,dk,ref);S.tri(A[j].p,Bc[j+1].p,Bc[j].p,w,w,w,dk,ref)}
    // borda: parede do fim do cabelo até a pele
    const a=A[NR-1],b=Bc[NR-1],ins=avg([A[NR-2].o,Bc[NR-2].o,A[NR-2].p,Bc[NR-2].p]),dk=shade(2,.66);
    S.tri(a.o,b.o,b.p,w,w,w,dk,ins);S.tri(a.o,b.p,a.p,w,w,w,dk,ins)}
  return {yb,rx,rz,zc}}
function sinkScalp(M){const HT=[],hv=[];for(let f=0;f<M.P.length/3;f++){const t=M.T[f];if(t.part==='head'){HT.push(f);for(let j=0;j<3;j++)hv.push(M.P[3*f+j])}}
  const ys=hv.map(p=>p[1]),top=Math.max(...ys),bot=Math.min(...ys),H=top-bot,O=[0,bot+.53*H,avg(hv)[2]-.005],done=new Set();
  const minLine=a=>{let i=0;while(i<HCOLS.length-2&&a>HCOLS[i+1])i++;const t=(a-HCOLS[i])/(HCOLS[i+1]-HCOLS[i]);
    return Math.min(...HAIR_STYLES.map(st=>HLINE[st][i]+(HLINE[st][i+1]-HLINE[st][i])*t))-(a>60&&a<100?7:3)};   // folga extra perto das costeletas
  for(const p of hv){if(done.has(p))continue;done.add(p);const d=sub(p,O),r=Math.hypot(...d),ph=Math.acos(d[1]/r)*180/Math.PI,a=Math.abs(Math.atan2(d[0],d[2]))*180/Math.PI;
    const g=Math.min(1,Math.max(0,(minLine(a)-ph)/6));if(g>0){const k=(r-.0045*g)/r;p[0]=O[0]+d[0]*k;p[1]=O[1]+d[1]*k;p[2]=O[2]+d[2]*k}}}
let HAIRBODY=null;   // o corpo de referência é o mesmo para todos os penteados
function buildHairLocal(style,hat){const M=HAIRBODY||(HAIRBODY=bodyMesh({}),relax(HAIRBODY,4,1.5),HAIRBODY);const S=Mesh();hairMesh(S,M,style,hat);compress(S);const g=pack(S),h=BONES[B.head].at;
  for(let i=0;i<g.pos.length;i+=3)for(let k=0;k<3;k++)g.pos[i+k]-=h[k];return g}
const api={ZVARS,ZPAL,buildStake,buildBandage,buildFlask,build,buildScabSabre,buildScabSword,buildCoutelas,buildScabCoutelas,SCAB,buildShako,buildShakoLocal,buildBicorneLocal,buildSpontoon,buildAxe,buildDrum,buildStick,SPONT,AXE,DRUM,STICK,buildMusket,buildSabre,buildPistol,buildSword,buildColourStaff,SWORD_SHEATH,SWD,COLOUR,ENSIGN,SABRE_SHEATH,PISTOL_TUCK,PIS,SAB,POUCH,buildHairLocal,HAIR_STYLES,HAIR_COLORS,PAL,BONES,Y,DSH,_bodyMesh:bodyMesh,_pack:pack,_ring:ring,_Mesh:Mesh,_hit:hit};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LowPoly=api;
})(typeof window!=='undefined'?window:this);
