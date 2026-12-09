// ================= GOLPES E CHUTES: cada figura com a sua arma, e o infectado reage como o golpe pede =================
// O infectado vem andando de braços estendidos e leva o golpe na distância da arma (a ponta da baioneta chega mais longe
// que o machado). As mãos e a arma do soldado ficam ancoradas no corpo dele naquele instante: {z:[0, parte, dx, dy, dz]} é
// a parte do corpo do infectado agora (de pé, caindo ou rastejando), e por isso o segundo golpe acha a nuca de quem rasteja.
//   mosquete:  1 estocada no ventre · 2 fura a perna, ele cai, e finaliza na nuca · 3 coronhada (não mata: ele perde o passo)
//   espontão:  1 estocada no ventre · 2 talho de través com a ponta (ele rodopia e cai) · 3 fura a perna e finaliza na nuca ·
//              4 varrida com a haste, de perto (não mata)
//   machado:   1 rasteira (leva a perna) e machadada nas costas de quem rasteja · 2 de cima (leva o braço) · 3 crava no peito
//              e arranca com um chute
//   espada:    1 de través (degola) · 2 de cima (leva o braço) · 3 talho de revés no peito (não decepa) · 4 estocada ·
//              5 punho no rosto (os copos da espada; não mata)
//   todos:     chute 1 (de sola, no peito, com a perna de trás) · chute 2 (baixo, no joelho, com a perna da frente)
const GP_0=.45,GP_W=.86,GP_H=1.12,GP_F=1.34;
function gpMirror(b){return Object.assign({},b,{yaw:-(b.yaw||0),ty:-(b.ty||0),tz:-(b.tz||0),rr:-(b.rr||0),px:-(b.px||0),lhx:b.rhx,lkx:b.rkx,rhx:b.lhx,rkx:b.lkx})}
// onde fica a sola do pé (perna 'L' ou 'R') numa pose do corpo, no espaço da figura
function gpFoot(b,leg){if(!CQ_S)CQ_S=cqRig();const R=CQ_S;setBody(R,b);R.root.updateMatrix();const G=leg==='L'?R.LL:R.RL;G.hip.updateMatrix();G.knee.updateMatrix();
  const M=new THREE.Matrix4().multiplyMatrices(R.root.matrix,G.hip.matrix),M2=new THREE.Matrix4().multiplyMatrices(M,G.knee.matrix);return new THREE.Vector3(0,-.45,.12).applyMatrix4(M2)}
function gpBuild(wk,n){const sw=wk==='sw',G=sw?CQS_B:CQG_B,RH=sw?CQS_RH:CQG_RH,LH=CQG_LH,Zp=function(part,dx,dy,dz){return {z:[0,part,dx||0,dy||0,dz||0]}};
  // linhas do tempo: partem da guarda (0 e GP_0) e voltam a ela em TE
  const kb=function(list,TE){return [{t:0,b:G,f:0},{t:GP_0,b:G,f:0}].concat(list.map(function(q){return {t:q[0],b:q[1],f:q[2]===undefined?0:q[2]}}),[{t:TE,b:G,f:0}])};
  const ka=function(G0,list,TE){return [{t:0,a:G0,f:0},{t:GP_0,a:G0,f:0}].concat(list.map(function(q){const k=q[1].z?{t:q[0],z:q[1].z}:{t:q[0],a:q[1]};if(k.z&&k.t>GP_H+.01&&k.t<=GP_H+.3)k.at=GP_H;k.f=q[2]===undefined?0:q[2];return k}),[{t:TE,a:G0,f:0}])};
  const kv=function(v0,list,TE){return [{t:0,v:v0,f:0},{t:GP_0,v:v0,f:0}].concat(list.map(function(q){return {t:q[0],v:q[1],f:q[2]===undefined?0:q[2]}}),[{t:TE,v:v0,f:0}])};
  const km=function(list,TE){const A0=fZ(.3,2.1,1.1);return [{t:0,a:A0,w:0,f:0},{t:GP_0,a:A0,w:0,f:0}].concat(list.map(function(q){const k=q[1].z?{t:q[0],z:q[1].z}:{t:q[0],a:q[1]};if(k.z&&k.t>GP_H+.01&&k.t<=GP_H+.3)k.at=GP_H;k.w=q[2];k.f=q[3]===undefined?0:q[3];return k}),[{t:TE,a:A0,w:0,f:0}])};
  const kw=function(list,TE){return [{t:0,v:CQS_WD,f:0},{t:GP_0,v:CQS_WD,f:0}].concat(list.map(function(q){return {t:q[0],v:q[1],u:q[2],sp:'f',f:q[3]===undefined?0:q[3]}}),[{t:TE,v:CQS_WD,f:0}])};
  const B=BP;let L,D,dk,hk,nome,TE=2.15,H2=0,ev=[],zx=0,dnome=null;
  // posturas que se repetem
  const COIL=B({ry:RY-.07,rz:-.07,yaw:-.42,ty:-.3,tx:.08,lhx:-.3,lkx:.36,rhx:.3,rkx:.34}),LUNGE=B({ry:RY-.12,rz:.22,yaw:-.26,ty:-.02,tx:.34,lhx:-.8,lkx:.72,rhx:.5,rkx:.08}),
    PULL=B({ry:RY-.09,rz:.08,yaw:-.38,ty:-.32,tx:.2,lhx:-.52,lkx:.48,rhx:.36,rkx:.22}),RAISE=B({ry:RY-.02,rz:-.04,yaw:-.4,ty:-.25,tx:-.1,lhx:-.3,lkx:.26,rhx:.3,rkx:.22});
  if(wk==='mus'||wk==='lanca'){const mus=wk==='mus',reach=mus?1.5:1.47,gl=mus?.3:.42,gsK=function(l,TE){return mus?undefined:kv(.5,l,TE)},
      qual=(mus?['estocada','perna','pancada']:['estocada','talho','perna','pancada'])[n-1];
    if(qual==='estocada'){D=mus?2.25:2.12;dk=ZD_IDX.ventre;nome=mus?'Estocada de baioneta':'Estocada de espontão';ev=[[GP_H,'sg','barriga']];
      // recolhe a arma junto ao quadril, o peso vai para trás; estoca com o corpo todo (o pé da frente avança, o tronco vai
      // junto, a mão de trás empurra pelo lado do corpo); segura um instante, torce e arranca
      L={body:kb([[GP_W,COIL],[GP_H,LUNGE],[GP_H+.14,B({ry:RY-.125,rz:.23,yaw:-.26,ty:.0,tx:.37,lhx:-.82,lkx:.74,rhx:.5,rkx:.08})],[1.62,PULL]],TE),
        rh:ka(RH,[[GP_W,['t',-.27,-.02,.02]],[GP_H,Zp('barriga',-.2,.1,-reach)],[GP_H+.14,Zp('barriga',-.2,.1,-reach+.02)],[1.62,['t',-.27,.0,.06]]],TE),
        lh:ka(LH,[[GP_W,['t',.1,.24,.3]],[GP_H,Zp('barriga',-.13,.1,-reach+gl)],[GP_H+.14,Zp('barriga',-.13,.1,-reach+gl+.02)],[1.62,['t',.12,.28,.32]]],TE),
        gs:gsK([[GP_H,.42],[GP_H+.14,.42],[1.62,.5]],TE),
        aim:km([[GP_W,Zp('barriga'),0],[GP_H-.08,Zp('barriga'),1],[GP_H+.2,Zp('barriga'),1],[1.62,Zp('barriga'),0]],TE),
        er:kv(CQG_ER,[[GP_H,[-.36,.0,-.1,.5]]],TE),el:kv(CQG_EL,[],TE),
        lab:[[0,'Em guarda'],[GP_0,'Recolhe a arma'],[GP_W,'Estocada!'],[GP_H+.14,'Torce e arranca'],[1.7,'Em guarda']]}}
    else if(qual==='talho'){D=1.92;dk=ZD_IDX.lado;nome='Talho de través';ev=[[GP_H,'sg','pescoco']];
      // espontão de través, de longe: a ponta sai da direita e varre na altura do pescoço; os quadris giram, a mão de trás
      // fica junto ao corpo. Pega o lado da cabeça: ele rodopia e cai de bruços
      L={body:kb([[GP_W,B({ry:RY-.06,rz:-.04,yaw:-.5,ty:-.4,tx:.1,lhx:-.3,lkx:.34,rhx:.28,rkx:.3})],[GP_H,B({ry:RY-.08,rz:.1,yaw:-.12,ty:.12,tx:.16,lhx:-.5,lkx:.5,rhx:.3,rkx:.2})],
          [GP_F,B({ry:RY-.08,rz:.11,yaw:.0,ty:.36,tx:.18,lhx:-.5,lkx:.5,rhx:.32,rkx:.2})],[1.7,B({ry:RY-.06,rz:.05,yaw:-.2,ty:0,tx:.14,lhx:-.45,lkx:.4,rhx:.3,rkx:.2})]],TE),
        rh:ka(RH,[[GP_W,['t',-.26,.1,.0]],[GP_H,['t',-.2,.16,.14]],[GP_F,['t',-.14,.14,.18]],[1.7,['t',-.2,.05,.18]]],TE),
        lh:ka(LH,[[GP_W,['t',-.02,.3,.4]],[GP_H,['t',.1,.32,.5]],[GP_F,['t',.2,.3,.46]],[1.7,['t',.14,.3,.38]]],TE),
        aim:km([[GP_W,fZ(-1.3,1.55,.95),1,.5],[GP_H,Zp('pescoco',-.06,.04,0),1,.9],[GP_F,fZ(1.0,1.42,1.2),1,.3],[1.7,fZ(.5,1.9,1.3),.6]],TE),
        gs:kv(.5,[[GP_W,.42],[GP_H,.34],[GP_F,.4],[1.7,.5]],TE),
        er:kv(CQG_ER,[],TE),el:kv(CQG_EL,[],TE),
        lab:[[0,'Em guarda'],[GP_0,'Leva a ponta à direita'],[GP_W,'Talho de través!'],[GP_F,'Em guarda']]}}
    else if(qual==='perna'){D=mus?2.15:2.05;const g2=mus?.17:.3,BK=mus?-.5:-.6;dk=ZD_IDX.pernaFurada;H2=GP_H+ZDEATH[dk].fim;TE=H2+1.1;nome='Perna e nuca';ev=[[GP_H,'sg','joelhoE'],[H2,'sg','nuca']];
      // estocada baixa na coxa: ele cai de bruços e continua vindo de rastos. O soldado recua para ter espaço, vira a arma de
      // ponta para baixo com as mãos à frente do ombro (não acima da cabeça), espera-o chegar e crava a ponta na nuca: os
      // braços empurram ao longo da arma e o corpo vai junto. ND = da nuca para a mão, ao longo da arma
      const LOW=B({ry:RY-.2,rz:.2,yaw:-.26,ty:.0,tx:.52,lhx:-.84,lkx:.9,rhx:.5,rkx:.14}),UP=B({ry:RY-.03,rz:BK-.04,yaw:-.34,ty:-.14,tx:-.02,lhx:-.4,lkx:.3,rhx:.26,rkx:.16}),
        PRE=B({ry:RY-.04,rz:BK+.02,yaw:-.3,ty:-.08,tx:.12,lhx:-.5,lkx:.42,rhx:.3,rkx:.18}),DOWN=B({ry:RY-.06,rz:BK+.15,yaw:-.26,ty:.0,tx:.26,lhx:-.66,lkx:.6,rhx:.4,rkx:.2}),
        ND=[-.13,.7,-.69],hand=function(len,k){return Zp('nuca',-.19-ND[0]*k,len*ND[1]-ND[1]*k,len*ND[2]-ND[2]*k)},up=function(k){return fZ(-.27+.13*k,1.54-.7*k,BK+.3+.69*k)};
      L={body:kb([[GP_W,COIL],[GP_H,LOW],[GP_H+.12,LOW],[1.6,PULL],[1.95,B({ry:RY-.06,rz:BK*.4,yaw:-.36,ty:-.2,tx:.14,lhx:.1,lkx:.5,rhx:.36,rkx:.16}),.7],[2.3,B({rz:BK},G)],[H2-.5,UP],[H2,PRE,.8],[H2+.16,DOWN],[H2+.6,UP]],TE),
        rh:ka(RH,[[GP_W,['t',-.27,-.04,.02]],[GP_H,Zp('joelhoE',-.12,.5,-1.4)],[GP_H+.12,Zp('joelhoE',-.12,.5,-1.38)],[1.6,['t',-.26,0,.06]],[2.3,RH],[H2-.5,up(0)],[H2,hand(1.5,0),.8],[H2+.16,hand(1.26,0)],[H2+.6,up(0)]],TE),
        lh:ka(LH,[[GP_W,['t',.1,.24,.3]],[GP_H,Zp('joelhoE',-.1,.46,-1.4+g2)],[GP_H+.12,Zp('joelhoE',-.1,.46,-1.38+g2)],[1.6,['t',.12,.28,.32]],[2.3,LH],[H2-.5,up(gl)],[H2,hand(1.5,gl),.8],[H2+.16,hand(1.26,gl)],[H2+.6,up(gl)]],TE),
        gs:gsK([[GP_H,.3],[1.6,.5],[H2-.5,.42],[H2+.16,.3],[H2+.6,.42]],TE),lmin:.46,
        aim:km([[GP_W,Zp('joelhoE',0,.14,0),0],[GP_H-.08,Zp('joelhoE',0,.14,0),1],[GP_H+.18,Zp('joelhoE',0,.14,0),1],[1.6,Zp('joelhoE',0,.14,0),0],[2.3,Zp('nuca'),0],[H2-.5,Zp('nuca'),1],[H2+.22,Zp('nuca'),1],[H2+.6,Zp('nuca'),.5]],TE),
        er:kv(CQG_ER,[[GP_H,[-.36,.0,-.1,.5]],[2.3,CQG_ER],[H2-.5,[-.5,.3,.0,.6]],[H2+.16,[-.48,.2,.06,.6]],[H2+.6,[-.5,.3,.0,.6]]],TE),el:kv(CQG_EL,[],TE),
        lab:[[0,'Em guarda'],[GP_0,'Recolhe a arma'],[GP_W,'Estocada na perna!'],[GP_H+.14,'Arranca'],[1.7,'Recua e espera ele chegar'],[H2-.5,'Vira a ponta para baixo'],[H2-.12,'Na nuca!'],[H2+.5,'Em guarda']]}}
    else if(mus){D=1.25;hk=ZH_IDX.cabeca;nome='Coronhada';ev=[[GP_H,'po','cabeca']];
      // coronhada: gira os quadris, a mão direita leva a coronha num arco para a frente e para a esquerda na altura da cabeça,
      // a esquerda puxa o cano para o ombro; o golpe pega o lado da cabeça e passa
      L={body:kb([[GP_W,B({ry:RY-.06,rz:-.04,yaw:-.52,ty:-.36,tx:.1,lhx:-.3,lkx:.34,rhx:.28,rkx:.3})],[GP_H,B({ry:RY-.08,rz:.14,yaw:.02,ty:.32,tx:.18,lhx:-.5,lkx:.5,rhx:.3,rkx:.2})],
          [GP_F,B({ry:RY-.08,rz:.15,yaw:.14,ty:.52,tx:.2,lhx:-.5,lkx:.5,rhx:.32,rkx:.2})],[1.7,B({ry:RY-.06,rz:.08,yaw:-.1,ty:.1,tx:.14,lhx:-.45,lkx:.4,rhx:.3,rkx:.2})]],TE),
        rh:ka(RH,[[GP_W,['t',-.3,-.05,-.04]],[GP_H-.1,Zp('cabeca',-.3,-.3,-.52),.6],[GP_H,Zp('cabeca',.05,-.08,-.3)],[GP_F,Zp('cabeca',.2,-.12,-.4)],[1.7,fZ(.02,1.2,.42)]],TE),
        lh:ka(LH,[[GP_W,['t',.1,.42,.36]],[GP_H-.1,Zp('cabeca',.16,-.1,-.6),.6],[GP_H,Zp('cabeca',.29,-.18,-.7)],[GP_F,Zp('cabeca',.36,-.3,-.84)],[1.7,fZ(.26,1.4,.28)]],TE),
        er:kv(CQG_ER,[[GP_H,[-.4,.2,.0,.6]]],TE),el:kv(CQG_EL,[[GP_H,[.4,-.1,-.2,.6]]],TE),
        lab:[[0,'Em guarda'],[GP_0,'Arma a coronha'],[GP_W,'Coronhada!'],[GP_F,'Em guarda']]}}
    else{D=1.5;hk=ZH_IDX.cabeca;nome='Varrida com a haste';ev=[[GP_H,'po','cabeca']];
      // espontão de través, de perto: a haste (não a ponta) varre na altura da cabeça, da direita para a esquerda; os quadris
      // giram, a mão de trás fica junto ao corpo e a da frente corre pela haste
      L={body:kb([[GP_W,B({ry:RY-.06,rz:-.04,yaw:-.5,ty:-.4,tx:.1,lhx:-.3,lkx:.34,rhx:.28,rkx:.3})],[GP_H,B({ry:RY-.08,rz:.1,yaw:-.12,ty:.12,tx:.16,lhx:-.5,lkx:.5,rhx:.3,rkx:.2})],
          [GP_F,B({ry:RY-.08,rz:.11,yaw:.0,ty:.36,tx:.18,lhx:-.5,lkx:.5,rhx:.32,rkx:.2})],[1.7,B({ry:RY-.06,rz:.05,yaw:-.2,ty:0,tx:.14,lhx:-.45,lkx:.4,rhx:.3,rkx:.2})]],TE),
        rh:ka(RH,[[GP_W,['t',-.24,.14,.08]],[GP_H,['t',-.18,.2,.22]],[GP_F,['t',-.1,.18,.26]],[1.7,['t',-.2,.05,.18]]],TE),
        lh:ka(LH,[[GP_W,['t',.02,.3,.42]],[GP_H,['t',.1,.32,.5]],[GP_F,['t',.2,.3,.46]],[1.7,['t',.14,.3,.38]]],TE),
        gs:kv(.5,[[GP_W,.3],[GP_H,.4],[GP_F,.42],[1.7,.5]],TE),
        aim:km([[GP_W,fZ(-1.3,1.6,.9),1,.5],[GP_H,Zp('cabeca',-.05,0,0),1,.9],[GP_F,fZ(1.0,1.5,1.2),1,.3],[1.7,fZ(.5,1.9,1.3),.6]],TE),
        er:kv(CQG_ER,[],TE),el:kv(CQG_EL,[[GP_W,[.34,.0,.2,.6]]],TE),
        lab:[[0,'Em guarda'],[GP_0,'Leva a haste à direita'],[GP_W,'Varrida!'],[GP_F,'Em guarda']]}}}
  else if(wk==='machado'){
    // O pioneiro segura o machado com a direita no pé do cabo e a esquerda adiante. Com essa pega, o natural é armar o golpe
    // pelo lado ESQUERDO (como quem bate de canhoto): a mão de baixo cruza na frente do peito, a de cima sobe do seu próprio
    // lado, e os braços nunca se cruzam. As mãos ficam afastadas no cabo ao armar e se juntam na descida.
    const RAISE_L=B({ry:RY-.02,rz:-.04,yaw:-.3,ty:.12,tx:-.1,lhx:-.3,lkx:.26,rhx:.3,rkx:.22}),
      UP_R=['t',.12,.38,.22],UP_L=['t',.2,.72,-.02],UP_A=['t',.39,1.58,-.64],UP_ER=[-.08,.14,.26,.6],UP_EL=[.46,.5,.08,.6];
    if(n===1){D=1.25;dk=ZD_IDX.perna;H2=GP_H+ZDEATH[dk].fim;TE=H2+1.15;nome='Rasteira e finalização';ev=[[H2,'sg','costas']];
      // rasteira: agacha e leva o machado para trás à esquerda; varre baixo com o giro dos quadris, da esquerda para a direita,
      // e o fio passa pelo joelho direito dele. Ele cai e vem de rastos: o pioneiro recua para ter espaço, ergue o machado
      // por cima do ombro esquerdo e desce nas costas, os braços compridos à frente do corpo (como quem racha lenha no chão)
      const BK=-.6,CHOP=B({ry:RY-.3,rz:BK+.24,yaw:.3,ty:.2,tx:.54,lhx:-.9,lkx:1.05,rhx:.2,rkx:.55});
      L={body:kb([[GP_W,B({ry:RY-.1,rz:-.03,yaw:-.12,ty:.38,tx:.22,lhx:-.4,lkx:.5,rhx:.3,rkx:.4})],[GP_H,B({ry:RY-.25,rz:.14,yaw:-.3,ty:-.05,tx:.5,lhx:-.8,lkx:.95,rhx:.35,rkx:.4})],
          [GP_F,B({ry:RY-.23,rz:.1,yaw:-.48,ty:-.38,tx:.46,lhx:-.8,lkx:.92,rhx:.38,rkx:.38})],[1.58,B({ry:RY-.08,rz:-.14,yaw:-.38,ty:-.2,tx:.2,lhx:.0,lkx:.6,rhx:.4,rkx:.15}),.7],[1.84,B({ry:RY-.06,rz:-.4,yaw:-.34,ty:-.15,tx:.16,lhx:.3,lkx:.12,rhx:-.15,rkx:.6}),.7],[2.15,B({rz:BK},G)],
          [H2-.5,B({rz:BK},RAISE_L)],[H2,CHOP],[H2+.18,B({tx:.56},CHOP)],[H2+.62,B({ry:RY-.12,rz:BK+.2,yaw:-.1,ty:.05,tx:.3,lhx:-.5,lkx:.5,rhx:.3,rkx:.3})]],TE),
        rh:ka(RH,[[GP_W,['t',.1,-.02,.26]],[GP_H,Zp('joelhoD',-.1,.24,-.7)],[GP_F,Zp('joelhoD',-.3,.24,-.66)],[1.62,fZ(-.12,.95,.02)],[2.15,RH],[H2-.5,UP_R],[H2-.2,fZ(.1,1.42,BK+.36),.8],[H2,Zp('costas',-.06,.22,-.72)],[H2+.18,Zp('costas',-.06,.2,-.72)],[H2+.62,fZ(.0,1.0,BK+.5)]],TE),
        lh:ka(LH,[[GP_W,['t',.4,.08,.02]],[GP_H,Zp('joelhoD',-.07,.2,-.55)],[GP_F,Zp('joelhoD',-.4,.2,-.58)],[1.62,fZ(.04,1.2,.22)],[2.15,LH],[H2-.5,UP_L],[H2-.2,fZ(.14,1.58,BK+.44),.8],[H2,Zp('costas',-.05,.17,-.56)],[H2+.18,Zp('costas',-.05,.15,-.56)],[H2+.62,fZ(.16,1.2,BK+.7)]],TE),
        gs:kv(.5,[[GP_W,.5],[GP_H,.2],[GP_F,.2],[1.62,.36],[2.15,.5],[H2-.5,.42],[H2-.2,.3],[H2,.2],[H2+.18,.2],[H2+.62,.36]],TE),
        aim:km([[GP_W,['t',1.22,.36,-.64],1,.5],[GP_H,Zp('joelhoD',0,.02,.02),1,.9],[GP_F,fZ(-.95,.5,.75),1,.3],[1.62,fZ(.4,1.6,.8),.6],[2.15,fZ(.3,2.1,.6),0],[H2-.5,UP_A,1],[H2-.2,fZ(.25,2.5,BK+.95),1,.8],[H2,Zp('costas',0,.07,0),1],[H2+.18,Zp('costas',0,.05,0),1],[H2+.62,fZ(.2,1.6,BK+1.12),.6]],TE),
        wu:kv([0,.5,1],[[GP_W,[-.6,.2,.8]],[GP_H,[-1,-.1,.1]],[GP_F,[-.6,-.1,-.8]],[1.62,[0,.5,1]],[H2-.5,[0,.5,.85]],[H2-.2,[0,-.4,.9]],[H2,[0,-1,.25]],[H2+.18,[0,-1,.25]],[H2+.62,[0,.3,1]]],TE),
        er:kv(CQG_ER,[[GP_W,[-.3,.04,.16,.6]],[GP_H,CQG_ER],[H2-.5,UP_ER],[H2,[-.45,.1,-.05,.5]]],TE),el:kv(CQG_EL,[[.62,[.46,.02,-.16,.7]],[GP_W,[.55,.0,-.22,.7]],[GP_H,CQG_EL],[H2-.5,UP_EL],[H2,[.42,.1,.05,.5]]],TE),
        lab:[[0,'Em guarda'],[GP_0,'Agacha e arma o machado'],[GP_W,'Machadada rasteira!'],[GP_F,'Recolhe e recua'],[2.1,'Ele vem de rastos'],[H2-.5,'Ergue o machado'],[H2-.12,'Nas costas!'],[H2+.5,'Em guarda']]};
      L.wu.forEach(function(k){if(k.t>GP_0&&k.t<TE)k.sp='f'})}
    else if(n===2){D=1.25;dk=ZD_IDX.braco;nome='Machadada de cima';
      // de cima: ergue o machado por cima do ombro esquerdo (o corpo arqueia); desce em diagonal com o tronco e os joelhos em
      // cima do ombro dele e segue até embaixo, à direita
      L={body:kb([[GP_W,RAISE_L],[GP_H,B({ry:RY-.12,rz:.14,yaw:-.28,ty:-.06,tx:.34,lhx:-.7,lkx:.7,rhx:.4,rkx:.2})],
          [GP_F,B({ry:RY-.16,rz:.16,yaw:-.3,ty:-.2,tx:.5,lhx:-.76,lkx:.8,rhx:.42,rkx:.22})],[1.7,B({ry:RY-.1,rz:.08,yaw:-.33,ty:-.2,tx:.26,lhx:-.5,lkx:.5,rhx:.3,rkx:.22})]],TE),
        rh:ka(RH,[[GP_W,UP_R],[GP_H,Zp('ombroE',.12,.1,-.74)],[GP_F,Zp('ombroE',.06,-.42,-.6)],[1.7,fZ(-.1,1.05,.25)]],TE),
        lh:ka(LH,[[GP_W,UP_L],[GP_H,Zp('ombroE',.1,.09,-.57)],[GP_F,Zp('ombroE',.05,-.5,-.42)],[1.7,fZ(.05,1.25,.5)]],TE),
        gs:kv(.5,[[GP_W,.42],[GP_H,.2],[GP_F,.2],[1.7,.3]],TE),
        aim:km([[GP_W,UP_A,1,.5],[GP_H,Zp('ombroE',0,.02,0),1,.9],[GP_F,Zp('ombroE',0,-.95,.1),1,.3],[1.7,fZ(.2,1.6,1.0),.6]],TE),
        wu:kv([0,.5,1],[[GP_W,[0,.5,.85]],[GP_H,[0,-1,.25]],[GP_F,[0,-.8,-.6]]],TE),
        er:kv(CQG_ER,[[GP_W,UP_ER]],TE),el:kv(CQG_EL,[[GP_W,UP_EL]],TE),
        lab:[[0,'Em guarda'],[GP_0,'Ergue o machado'],[GP_W,'Machadada de cima!'],[GP_F,'Em guarda']]};
      L.wu.forEach(function(k){if(k.t>GP_0&&k.t<TE)k.sp='f'})}
    else{D=1.28;dk=ZD_IDX.machadoPeito;H2=GP_H+ZDEATH[dk].fim;TE=H2+1.05;nome='Crava e arranca com um chute';ev=[[GP_H,'sg','peito'],[H2,'po','barriga'],[H2+.08,'sg','peito']];   // v97: o machado sai do peito e o sangue jorra
      // crava no peito: o machado desce de cima e fica preso; o corpo dele pende no ferro. O pioneiro firma a perna da frente,
      // recolhe o joelho de trás e solta a sola na barriga dele enquanto os braços puxam: o infectado sai do machado e cai
      const CH=B({ry:RY-.02,rz:.1,yaw:-.18,ty:.0,tx:.0,lhx:-.05,lkx:.1,rhx:-1.2,rkx:1.6}),KK=B({ry:RY-.01,rz:.22,yaw:-.15,rp:-.2,tx:.12,lhx:.2,lkx:.06,rhx:-1.38,rkx:.15});
      L={body:kb([[GP_W,RAISE_L],[GP_H,B({ry:RY-.08,rz:.1,yaw:-.25,ty:.0,tx:.26,lhx:-.6,lkx:.6,rhx:.36,rkx:.2})],[GP_H+.45,B({ry:RY-.03,rz:.1,yaw:-.2,ty:.0,tx:.1,lhx:-.12,lkx:.14,rhx:.25,rkx:.3})],
          [H2-.2,CH],[H2,KK],[H2+.18,CH],[H2+.5,B({ry:RY-.05,rz:.02,yaw:-.3,ty:-.15,tx:.1,lhx:-.3,lkx:.3,rhx:.26,rkx:.2})]],TE),
        rh:ka(RH,[[GP_W,UP_R],[GP_H,Zp('peito',.04,.14,-.72)],[H2-.2,Zp('peito',.04,.14,-.72)],[H2,Zp('peito',.04,.14,-.75)],[H2+.2,['t',-.2,.1,.14]],[H2+.5,['t',-.22,.0,.18]]],TE),
        lh:ka(LH,[[GP_W,UP_L],[GP_H,Zp('peito',.03,.12,-.55)],[H2-.2,Zp('peito',.03,.12,-.55)],[H2,Zp('peito',.03,.12,-.58)],[H2+.2,['t',.0,.3,.3]],[H2+.5,['t',.1,.3,.32]]],TE),
        gs:kv(.5,[[GP_W,.42],[GP_H,.2],[H2,.2],[H2+.2,.34],[H2+.5,.46]],TE),
        aim:km([[GP_W,UP_A,1,.5],[GP_H,Zp('peito',0,.02,0),1,.9],[H2,Zp('peito',0,.02,0),1],[H2+.2,fZ(.2,1.8,.9),.8],[H2+.5,fZ(.3,2.0,1.0),.3]],TE),
        wu:kv([0,.5,1],[[GP_W,[0,.5,.85]],[GP_H,[0,-1,.25]],[H2,[0,-1,.25]],[H2+.5,[0,.5,1]]],TE),
        er:kv(CQG_ER,[[GP_W,UP_ER]],TE),el:kv(CQG_EL,[[GP_W,UP_EL]],TE),
        lab:[[0,'Em guarda'],[GP_0,'Ergue o machado'],[GP_W,'Crava no peito!'],[GP_H+.2,'O machado prende'],[H2-.3,'Recolhe a perna'],[H2-.06,'Chute!'],[H2+.3,'Em guarda']]};
      L.wu.forEach(function(k){if(k.t>GP_0&&k.t<TE)k.sp='f'})}}
  else{D=1.4;const LHB=[{t:0,a:LH_HIP,f:0},{t:GP_H,a:['r',.26,.06,-.08]},{t:TE,a:LH_HIP,f:0}];
    if(n===1){dk=ZD_IDX.degola;nome='Corte de través';
      // de través: o tronco torce para a direita e o sabre vai atrás do ombro, o braço aberto; os quadris giram e a lâmina varre
      // horizontal na altura do pescoço, da direita para a esquerda, com o braço estendido, e segue até o outro lado
      L={body:kb([[GP_W,B({ry:RY-.05,yaw:.12,ty:-.5,tx:.05,rhx:-.3,rkx:.3,lhx:.24,lkx:.2})],[GP_H,B({ry:RY-.08,rz:.12,yaw:.45,ty:.3,tx:.14,rhx:-.5,rkx:.5,lhx:.34,lkx:.1})],
          [GP_F,B({ry:RY-.08,rz:.13,yaw:.55,ty:.6,tx:.16,rhx:-.5,rkx:.5,lhx:.36,lkx:.1})],[1.7,B({ry:RY-.05,rz:.06,yaw:.4,ty:.3,tx:.1,rhx:-.4,rkx:.36,lhx:.26,lkx:.14})]],TE),
        rh:ka(RH,[[.64,['t',-.46,.3,.22],.8],[GP_W,fZ(-.6,1.52,-.2)],[GP_H-.09,Zp('pescoco',-.46,.0,-.62),.7],[GP_H,Zp('pescoco',-.12,.0,-.5)],[GP_F,Zp('pescoco',.34,-.08,-.62)],[1.7,fZ(.12,1.3,.4)]],TE),
        wd:kw([[.64,[-.5,.5,.5],[.5,0,.8],.8],[GP_W,[-.75,.22,-.62],[1,0,.3]],[GP_H-.09,[-.5,.05,.86],[1,0,0],.7],[GP_H,[.24,0,.97],[1,0,0]],[GP_F,[.93,-.08,.36],[.4,0,-1]],[1.7,[.3,.4,.86],[0,.3,1]]],TE),
        er:kv(CQS_ER,[[.64,[-.52,.06,-.14,.7]],[GP_W,[-.45,.28,-.12,.6]],[GP_H,[-.34,.22,.2,.5]],[GP_F,[-.1,.2,.3,.4]]],TE),
        lab:[[0,'Em guarda'],[GP_0,'Arma o corte'],[GP_W,'Corte de través!'],[GP_F,'Em guarda']]}}
    else if(n===2){dk=ZD_IDX.braco;nome='Corte de cima';
      // de cima: o sabre sobe acima do ombro direito, ponta para trás; desce em diagonal sobre o ombro esquerdo dele e segue
      L={body:kb([[GP_W,B({ry:RY-.02,yaw:.28,ty:-.22,tx:-.08,rhx:-.3,rkx:.26,lhx:.22,lkx:.16})],[GP_H,B({ry:RY-.1,rz:.14,yaw:.4,ty:.26,tx:.28,rhx:-.52,rkx:.52,lhx:.34,lkx:.1})],
          [GP_F,B({ry:RY-.12,rz:.15,yaw:.44,ty:.4,tx:.36,rhx:-.55,rkx:.56,lhx:.36,lkx:.1})],[1.7,B({ry:RY-.06,rz:.06,yaw:.38,ty:.2,tx:.14,rhx:-.4,rkx:.36,lhx:.26,lkx:.14})]],TE),
        rh:ka(RH,[[GP_W,fZ(-.34,1.8,-.06)],[GP_H,Zp('ombroE',.0,.12,-.5)],[GP_F,Zp('ombroE',.12,-.4,-.56)],[1.7,fZ(-.08,1.15,.4)]],TE),
        wd:kw([[GP_W,[-.12,.72,-.68],[0,.6,.8]],[GP_H,[0,-.24,.97],[0,-1,0]],[GP_F,[.3,-.62,.72],[0,-1,-.3]],[1.7,[.0,.3,.95],[0,.3,1]]],TE),
        er:kv(CQS_ER,[[GP_W,[-.4,.5,.1,.6]],[GP_H,[-.42,.2,.12,.5]],[GP_F,[-.52,.04,.0,.5]]],TE),
        lab:[[0,'Em guarda'],[GP_0,'Ergue o sabre'],[GP_W,'Corte de cima!'],[GP_F,'Em guarda']]}}
    else if(n===3){dk=ZD_IDX.ombro;dnome='Talho no peito: gira e cai de lado';nome='Talho de revés';ev=[[GP_H,'sg','peito']];
      // de revés: a mão vai ao ombro esquerdo, a lâmina para trás; os quadris giram para a direita e o fio atravessa o peito
      // dele em diagonal, de cima à esquerda para baixo à direita. Corta fundo, não decepa
      L={body:kb([[GP_W,B({ry:RY-.04,yaw:.5,ty:.5,tx:.05,rhx:-.32,rkx:.3,lhx:.24,lkx:.18})],[GP_H,B({ry:RY-.08,rz:.12,yaw:.3,ty:-.15,tx:.16,rhx:-.5,rkx:.5,lhx:.34,lkx:.1})],
          [GP_F,B({ry:RY-.09,rz:.13,yaw:.22,ty:-.45,tx:.2,rhx:-.5,rkx:.5,lhx:.36,lkx:.1})],[1.7,B({ry:RY-.05,rz:.06,yaw:.32,ty:0,tx:.1,rhx:-.4,rkx:.36,lhx:.26,lkx:.14})]],TE),
        rh:ka(RH,[[GP_W,['t',.1,.4,.24]],[GP_H,Zp('peito',.12,.14,-.5)],[GP_F,Zp('peito',-.34,-.22,-.7)],[1.7,['t',-.3,.12,.3]]],TE),
        wd:kw([[GP_W,[.55,.5,-.65],[-1,0,.2]],[GP_H,[-.22,-.12,.96],[-1,-.2,0]],[GP_F,[-.82,-.36,.44],[-.4,-.2,-1]],[1.7,[-.2,.35,.9],[0,.3,1]]],TE),
        er:kv(CQS_ER,[[GP_W,[-.2,.12,.3,.6]],[GP_H,[-.34,.18,.18,.5]],[GP_F,[-.42,.1,.0,.5]],[1.7,[-.36,.05,-.05,.5]]],TE),
        lab:[[0,'Em guarda'],[GP_0,'Leva o sabre ao ombro'],[GP_W,'Talho de revés!'],[GP_F,'Em guarda']]}}
    else if(n===5){D=1.03;hk=ZH_IDX.cabeca;nome='Punho no rosto';ev=[[GP_H,'po','rosto']];
      // de perto não há espaço para a lâmina: recolhe o punho junto à face direita, a lâmina de pé para trás, e soca com os
      // copos da espada no rosto dele, girando o ombro direito para a frente; não corta, só o põe para trás
      L={body:kb([[GP_W,B({ry:RY-.05,rz:-.06,yaw:.42,ty:-.3,tx:.02,rhx:-.32,rkx:.32,lhx:.24,lkx:.18})],[GP_H,B({ry:RY-.11,rz:.22,yaw:.3,ty:.38,tx:.24,rhx:-.6,rkx:.55,lhx:.38,lkx:.08})],
          [GP_F,B({ry:RY-.11,rz:.21,yaw:.3,ty:.42,tx:.26,rhx:-.55,rkx:.52,lhx:.36,lkx:.1})],[1.62,B({ry:RY-.06,rz:.06,yaw:.36,ty:.2,tx:.12,rhx:-.42,rkx:.38,lhx:.26,lkx:.14})]],TE),
        rh:ka(RH,[[GP_W,['t',-.25,.36,.06]],[GP_H-.06,Zp('rosto',-.03,-.04,-.34),.6],[GP_H,Zp('rosto',-.02,-.03,-.17)],[GP_F,Zp('rosto',.03,.0,-.22)],[1.62,['t',-.24,.26,.3]]],TE),
        wd:kw([[GP_W,[-.12,.78,-.62],[0,.62,.78]],[GP_H,[-.05,.84,-.54],[0,.54,.84]],[GP_F,[-.02,.86,-.5],[0,.5,.86]],[1.62,[-.1,.7,.7],[0,.4,1]]],TE),
        er:kv(CQS_ER,[[GP_W,[-.42,-.1,-.24,.7]],[GP_H,[-.36,-.06,.0,.5]],[GP_F,[-.36,-.04,.0,.5]]],TE),
        lab:[[0,'Em guarda'],[GP_0,'Recolhe o punho'],[GP_W,'Punho no rosto!'],[GP_F,'Em guarda']]}}
    else{D=1.85;dk=ZD_IDX.ventre;nome='Estocada';ev=[[GP_H,'sg','barriga']];
      // estocada a fundo: recolhe o punho junto ao corpo, a ponta no alvo; o pé da frente avança, o braço estende em linha com
      // a lâmina, o braço de trás abre para equilibrar; segura um instante e arranca
      L={body:kb([[GP_W,B({ry:RY-.06,rz:-.05,yaw:.42,ty:.2,tx:.04,rhx:-.28,rkx:.34,lhx:.26,lkx:.26})],[GP_H,B({ry:RY-.13,rz:.26,yaw:.3,ty:.3,tx:.3,rhx:-.82,rkx:.74,lhx:.52,lkx:.08})],
          [GP_H+.14,B({ry:RY-.135,rz:.27,yaw:.3,ty:.32,tx:.32,rhx:-.84,rkx:.76,lhx:.52,lkx:.08})],[1.6,B({ry:RY-.08,rz:.1,yaw:.36,ty:.2,tx:.14,rhx:-.5,rkx:.45,lhx:.34,lkx:.14})]],TE),
        rh:ka(RH,[[GP_W,['t',-.26,.14,.02]],[GP_H,Zp('barriga',-.04,.1,-.8)],[GP_H+.14,Zp('barriga',-.04,.1,-.78)],[1.6,['t',-.24,.14,.1]]],TE),
        wd:kw([[GP_W,[.06,.02,1],[0,1,.1]],[GP_H,[.04,-.1,1],[0,1,.1]],[GP_H+.14,[.04,-.1,1],[0,1,.1]],[1.6,[0,.2,1],[0,.6,.8]]],TE),
        er:kv(CQS_ER,[[GP_W,[-.36,.05,-.2,.6]],[GP_H,[-.3,.2,.25,.4]]],TE),
        lab:[[0,'Em guarda'],[GP_0,'Recolhe o punho'],[GP_W,'Estocada!'],[GP_H+.14,'Arranca'],[1.7,'Em guarda']]};
      L.lh=[{t:0,a:LH_HIP,f:0},{t:GP_W,a:LH_HIP,f:0},{t:GP_H,a:['r',.36,.16,-.3]},{t:1.6,a:['r',.3,.1,-.15]},{t:TE,a:LH_HIP,f:0}];L.el=[{t:0,v:EL_HIP,f:0},{t:GP_H,v:[.5,.1,-.3,.6]},{t:TE,v:EL_HIP,f:0}]}
    if(!L.lh){L.lh=LHB;L.el=[{t:0,v:EL_HIP,f:0},{t:TE,v:EL_HIP,f:0}]}}
  return gpScene(wk,L,{D:D,zx:zx,die:dk,hit:hk,nome:nome,dnome:dnome,TE:TE,H2:H2,ev:ev})}
// monta a cena: o soldado (linha do tempo L), o infectado que chega a D e morre (die) ou só leva o golpe (hit) em GP_H
function gpScene(wk,L,o){const A=o.die!==undefined?ZDEATH[o.die]:ZHIT[o.hit],T=Math.max(o.TE+.35,GP_H+A.T+(o.die!==undefined?.45:.7)),lab=L.lab,HT=o.ht||GP_H;L.T=T;L.gc=null;
  L.head=[{t:0,z:[0,'rosto'],f:0},{t:HT,z:[0,'rosto'],f:0},{t:HT+.45,z:[0,'peito']},{t:T,z:[0,'peito'],f:0}];
  ['body','rh','lh','wd','er','el','aim','wu','gs'].forEach(function(n){const K=L[n];if(!K)delete L[n];else if(K[K.length-1].t<T)K.push(Object.assign({},K[K.length-1],{t:T,f:0}))});
  const dn=o.dnome||(A.nome+': '+A.desc),far=o.D>=1.5,sold={};sold[wk]=L;
  const Z={place:[{t:0,v:[o.zx||0,o.D+1.15,Math.PI],f:0},{t:HT-.22,v:[o.zx||0,o.D,Math.PI],f:0},{t:T,v:[o.zx||0,o.D,Math.PI],f:0}],walk:[0,HT-.22],claw:1,
    body:[{t:0,v:far?ZP({ry:RY-.02,tx:.36,hx:-.1,hz:.1,lsx:-1.7,lsz:-.1,lex:-.3,rsx:-1.75,rsz:.1,rex:-.3,lhx:-.18,lkx:.25,rhx:.16,rkx:.15}):ZP({ry:RY-.02,tx:.3,hx:-.1,hz:.1,lsx:-1.25,lsz:.12,lex:-1.0,rsx:-1.3,rsz:-.12,rex:-1.05,lhx:-.18,lkx:.25,rhx:.16,rkx:.15})}]};
  if(o.die!==undefined)Z.die={t:HT,k:o.die};else Z.hit={t:HT,k:o.hit};
  return {T:T,n:1,nome:o.nome,dk:o.die,hk:o.hit,ev:o.ev||[],ph:function(t){let s='';lab.forEach(function(p){if(t>=p[0])s=p[1]});if(o.H2?(t>HT+.3&&t<o.H2-.6)||t>o.H2+.5:t>HT+.3&&t<HT+A.T)s=dn;return s},sold:sold,z:[Z]}}
// ---------- CHUTES (qualquer figura; a arma fica em guarda): 1 = de sola no peito com a perna de trás; 2 = baixo, no joelho,
// com a perna da frente. O infectado é posto onde o pé chega
function gpKick(cls,n){const sw=cls==='sw',G=sw?CQS_B:CQG_B,M=function(o){const b=BP(o);return sw?gpMirror(b):b},K0=.5,KH=.98,TE=1.75;
  const CH=n===1?M({ry:RY-.02,rz:.14,yaw:-.22,ty:-.08,tx:-.02,lhx:-.08,lkx:.12,rhx:-1.25,rkx:1.6}):M({ry:RY-.04,rz:-.06,yaw:-.3,ty:-.15,tx:.0,rhx:.1,rkx:.14,lhx:-.95,lkx:1.5}),
    KK=n===1?M({ry:RY-.01,rz:.2,yaw:-.18,rp:-.22,ty:-.05,tx:.12,lhx:.22,lkx:.05,rhx:-1.4,rkx:.12}):M({ry:RY-.07,rz:.17,yaw:-.28,rp:-.12,ty:-.12,tx:.04,rhx:.34,rkx:.1,lhx:-.92,lkx:.2}),
    leg=(n===1)!==sw?'R':'L',F=gpFoot(KK,leg),D=F.z+(n===1?.2:.07),zx=n===1?F.x*.8:F.x-(leg==='L'?.095:-.095);
  const L={body:[{t:0,b:G,f:0},{t:K0,b:G,f:0},{t:K0+.3,b:CH,f:0},{t:KH,b:KK,f:0},{t:KH+.09,b:KK,f:0},{t:KH+.3,b:CH,f:0},{t:TE,b:G,f:0}],
    lab:[[0,'Em guarda'],[K0,n===1?'Recolhe o joelho de trás':'Recolhe o joelho da frente'],[KH-.14,n===1?'Chute de sola!':'Chute no joelho!'],[KH+.3,'Em guarda']]};
  if(sw){L.rh=[{t:0,a:CQS_RH,f:0},{t:TE,a:CQS_RH,f:0}];L.wd=[{t:0,v:CQS_WD,f:0},{t:TE,v:CQS_WD,f:0}];L.er=[{t:0,v:CQS_ER,f:0},{t:TE,v:CQS_ER,f:0}];L.lh=[{t:0,a:LH_HIP,f:0},{t:KH,a:['r',.3,.1,-.12]},{t:TE,a:LH_HIP,f:0}];L.el=[{t:0,v:EL_HIP,f:0},{t:TE,v:EL_HIP,f:0}]}
  else{L.rh=[{t:0,a:CQG_RH,f:0},{t:KH,a:['t',-.22,.02,.16]},{t:TE,a:CQG_RH,f:0}];L.lh=[{t:0,a:CQG_LH,f:0},{t:KH,a:['t',.1,.34,.3]},{t:TE,a:CQG_LH,f:0}];L.er=[{t:0,v:CQG_ER,f:0},{t:TE,v:CQG_ER,f:0}];L.el=[{t:0,v:CQG_EL,f:0},{t:TE,v:CQG_EL,f:0}]}
  return gpScene(cls,L,{D:D,zx:zx,hit:n===1?ZH_IDX.chutePeito:ZH_IDX.chuteJoelho,nome:n===1?'Chute de sola':'Chute no joelho',TE:TE,ht:KH,ev:[[KH,'po',n===1?'barriga':'joelhoD']]})}
['golpe1','golpe2','golpe3','golpe4','golpe5'].forEach(function(nm,i){CQ_SC[nm]={by:{}};['mus','lanca','machado','sw'].forEach(function(w){if(i<3||w==='sw'||(w==='lanca'&&i<4))CQ_SC[nm].by[w]=gpBuild(w,i+1)})});
['chute1','chute2'].forEach(function(nm,i){CQ_SC[nm]={by:{bar:gpKick('bar',i+1),sw:gpKick('sw',i+1)}}});
