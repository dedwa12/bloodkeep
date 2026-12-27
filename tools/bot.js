const GOALS={hollow:[['sg',30,32,()=>P.weps[2]],['key',7,37,()=>P.keys.silver],['mine',41,32,()=>W.doors[0].un],['tnt',37,13,()=>P.keys.ruby||W.doors[1].un],['cut',23,23,()=>W.doors[1].un],['ridge',23,14,()=>G.boss],['train',23,5,()=>0]],
 castle:[['shotgun',19,31,()=>P.weps[2]],['flask',24,33,()=>G.taken[W.items.findIndex(i=>i.t==='flask')]||P.hp>90],['skey',5,24,()=>P.keys.silver],['flask2',13,32,()=>1],['rkey',35,39,()=>P.keys.ruby],['xbow',19,19,()=>P.weps[3]],['ch',19,12,()=>W.doors[4].un],['throne',20,8,()=>G.boss]]};
window.runBot=(diff,maxT,lv='castle')=>{useLevel(lv);const log=[],botR=.7;const F=new Int16Array(GW*GH);const q=[];
 const field=(gx,gy)=>{F.fill(-1);q.length=0;const s=ci(gx,gy);F[s]=0;q.push(s);for(let a=0;a<q.length;a++){const k=q[a];for(const n of[k-1,k+1,k-GW,k+GW]){if(F[n]>=0||W.solid[n]||W.blk[n]||cut(k,n))continue;if(W.fl[k]-W.fl[n]>STEP)continue;const d=DOORAT[n];if(d&&!d.un&&!(d.lock==='silver'&&P.keys.silver)&&!(d.lock==='ruby'&&P.keys.ruby)&&!(d.lock==='mine'&&P.keys.silver)&&!(d.lock==='rock'&&P.keys.ruby)&&d.lock!=='seal')continue;if(W.liq[n]===1)continue;F[n]=F[k]+1;q.push(n);}}};
 const goals=GOALS[lv];
 let g=0,tF=0,deaths=0,st=0,lx=0,lz=0,side=1;start(diff);show(null);IN.bot={f:0,r:0,fire:0};let t=0,note={},shots0=0;
 while(t<maxT){t+=1/60;const bt=IN.bot;
  if(G.mode==='win'||G.stats&&G.dawn>=1&&!B){log.push('WIN t='+G.stats.time.toFixed(0)+' deaths='+deaths);break;}
  if(G.mode==='dead'){deaths++;log.push(`dead #${deaths} goal=${goals[g]?.[0]} zone=${ZNAME[G.zone]} boss=${G.boss} ${B?B.act+' '+B.hp.toFixed(0):''} t=${t.toFixed(0)}`);if(deaths>14)break;start(diff,!!G.cp);show(null);g=0;}
  while(g<goals.length&&goals[g][3]()){log.push(`goal ${goals[g][0]} t=${t.toFixed(0)} hp=${P.hp.toFixed(0)} ar=${P.armor.toFixed(0)} b=${P.bul} s=${P.she} st=${P.sta} v=${P.vial}`);g++;tF=0;}
  if(G.boss===2&&!note.b){note.b=1;log.push(`beast t=${t.toFixed(0)} hp=${P.hp.toFixed(0)} s=${P.she} st=${P.sta}`);}
  let tgt=null,bd=30;for(const e of E){if(e.hp<=0||e.wave||e.hid||e.inv||(e.rise&&e.st==='idle'))continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<bd&&sees(P.x,P.y+1.5,P.z,e.x,e.y+e.d.h*.6,e.z)){bd=d;tgt=e;}}
  bt.fire=0;bt.f=bt.r=0;let gx=null;
  if(tgt){const want=Math.atan2(tgt.x-P.x,tgt.z-P.z)+Math.sin(t*3.1)*.03,wp=Math.atan2(tgt.y+tgt.d.h*.55-P.y-1.55,bd);P.yaw+=clamp(wrap(want-P.yaw),-.09,.09);P.pitch+=clamp(wp-P.pitch,-.06,.06);
   if(tgt.act==='stare'&&tgt.tm>.5+botR){P.yaw=want+1.9;bt.fire=0;}
   const w=P.weps[3]&&P.sta>0&&(bd>4||tgt.d.boss)?3:P.weps[2]&&P.she>0&&bd<9?2:P.bul>0?1:P.sta>0?3:P.she>0?2:0;if(P.wep!==w&&P.next<0)swap(w);if(Math.abs(wrap(want-P.yaw))<.12)bt.fire=1;if(P.vial&&bd<9&&bd>4&&(tgt.d.big||tgt.d.boss)&&R()<.01)throwVial();
   if(R()<.012)side*=-1;bt.r=side;bt.f=w===0?1:bd<6?-1:bd>13?.7:0;}
  K.Space=RINGS.some(r=>{const d=Math.hypot(P.x-r.x,P.z-r.z);return d-r.r>0&&d-r.r<1.7;});
  let goal=goals[g];{let b=null,m=G.boss?99:P.hp<55?14:9;for(const i of IT){if(i.hide>0||i.t.includes('key')||i.t==='tnt')continue;const need=(i.t==='flask'&&P.hp<70)||(i.t==='garlic'&&P.hp<90)||(i.t==='stakes'&&P.sta<40)||(i.t==='shells'&&P.she<20)||(i.t==='relic'&&P.hp<60)||(i.t==='bullets'&&P.bul<70)||(i.t==='armor'&&P.armor<40)||i.t==='vial'&&P.vial<2;if(!need||(G.boss&&W.zone[cellAt(i.x,i.z)]!==(lv==='hollow'?Z.siding:Z.throne)))continue;if(W.zone[cellAt(i.x,i.z)]===Z.secret||i.bad>3)continue;const d=Math.hypot(i.x-P.x,i.z-P.z);if(d<m&&(d<3||sees(P.x,P.y+1.5,P.z,i.x,i.y+.6,i.z))){m=d;b=i;}}if(b)b.bad=(b.bad||0)+1/60;if(b)goal=['it',Math.floor(b.x/2),Math.floor(b.z/2)];}
  const urgent=goal&&goal[0]==='it'&&P.hp<55;
  if((!tgt||urgent)&&goal){tF-=1/60;if(tF<=0||G._g!==goal[0]+goal[1]){tF=1;G._g=goal[0]+goal[1];field(goal[1],goal[2]);}const k=cellAt(P.x,P.z);let v=F[k],b=k;if(v<0)v=999;for(const n of[k-1,k+1,k-GW,k+GW])if(F[n]>=0&&F[n]<v&&!cut(k,n)){v=F[n];b=n;}
   let wx=(b%GW+.5)*C,wz=(((b/GW)|0)+.5)*C;if(F[k]===0){const it=IT.find(i=>Math.floor(i.x/2)===goal[1]&&Math.floor(i.z/2)===goal[2]);if(it){wx=it.x;wz=it.z;}else if(goal[0]==='rkey'){wx=71;wz=80;}}
   const a=Math.atan2(wx-P.x,wz-P.z);if(!tgt)P.yaw+=clamp(wrap(a-P.yaw),-.12,.12),P.pitch*=.9;const da=wrap(a-P.yaw);bt.f=Math.cos(da);bt.r=-Math.sin(da);}
  if(Math.hypot(P.x-lx,P.z-lz)>.5){st=0;lx=P.x;lz=P.z;}else st+=1/60;if(st>2.5){bt.r=R()<.5?1:-1;bt.f=R(-1,1);if(st>3.2)st=1.5;}if(st>25)break;
  step(1/60);if(Math.floor(t*60)%600===0){note.n=(note.n||0)+1;}
 }
 IN.bot=null;return{log,t,mode:G.mode,goal:goals[g]&&goals[g][0],pos:[P.x/2,P.z/2].map(v=>v.toFixed(1)),hp:P.hp,stats:G.stats,left:E.filter(e=>!e.wave&&e.hp>0).length,boss:B&&[B.t,B.act,B.hp|0]};};
window.runEndless=(diff,maxT)=>{camSetup(1.6);play(diff,false,true);AU.on=false;const log=[];let side=1,t=0,F=new Int16Array(GW*GH),tf=0,lw=0;IN.bot={f:0,r:0,fire:0};
 while(t<maxT&&G.mode==='play'){t+=1/60;const bt=IN.bot;let tgt=null,bd=30;for(const e of E){if(e.hp<=0||e.hid||e.inv)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<bd&&sees(P.x,P.y+1.5,P.z,e.x,e.y+e.d.h*.6,e.z)){bd=d;tgt=e;}}
  if(EN.wave!==lw){lw=EN.wave;log.push(`w${lw} t${t.toFixed(0)} hp${P.hp|0} s${EN.score}`);}
  bt.fire=0;bt.f=bt.r=0;let need=null,m=60;for(const i of IT){if(i.hide>0||i.t==='relic'&&P.hp>50)continue;const w=(i.t==='shotgun'||i.t==='crossbow')||(['flask','garlic','relic'].includes(i.t)&&P.hp<75)||(i.t==='stakes'&&P.sta<60&&P.weps[3])||(i.t==='shells'&&P.she<10)||(i.t==='bullets'&&P.bul<30)||i.t==='armor'&&P.armor<30;const d=FF[cellAt(i.x,i.z)];if(w&&d>=0&&d<m&&W.zone[cellAt(i.x,i.z)]!==Z.secret){m=d;need=i;}}
  if(tgt){const w=Math.atan2(tgt.x-P.x,tgt.z-P.z)+Math.sin(t*3)*.03;P.yaw+=clamp(wrap(w-P.yaw),-.09,.09);P.pitch+=clamp(Math.atan2(tgt.y+tgt.d.h*.55-P.y-1.55,bd)-P.pitch,-.06,.06);const q=P.weps[2]&&P.she>0&&bd<8?2:P.weps[3]&&P.sta>0?3:P.bul>0?1:P.she>0&&P.weps[2]?2:0;if(P.wep!==q&&P.next<0)swap(q);if(Math.abs(wrap(w-P.yaw))<.12)bt.fire=1;if(R()<.012)side*=-1;bt.r=side;bt.f=q===0?1:bd<6?-1:.3;}
  K.Space=RINGS.some(r=>{const d=Math.hypot(P.x-r.x,P.z-r.z);return d-r.r>0&&d-r.r<1.7;});
  const near=tgt?null:E.find(e=>e.hp>0&&!e.hid);const go_=need||near;if(go_&&(!tgt||need&&bd>4)){tf-=1/60;const s=[go_.x,go_.z],k0=cellAt(...s);F.fill(-1);F[k0]=0;const q=[k0];for(let a=0;a<q.length;a++){const k=q[a];for(const n of[k-1,k+1,k-GW,k+GW]){if(F[n]>=0||W.solid[n]||W.blk[n]||W.fl[k]-W.fl[n]>STEP||W.liq[n])continue;const d=DOORAT[n];if(d&&!d.un)continue;F[n]=F[k]+1;q.push(n);}}const k=cellAt(P.x,P.z);let v=F[k]<0?999:F[k],b=k;for(const n of[k-1,k+1,k-GW,k+GW])if(F[n]>=0&&F[n]<v&&!cut(k,n)){v=F[n];b=n;}const wx=F[k]===0?s[0]:(b%GW+.5)*C,wz=F[k]===0?s[1]:(((b/GW)|0)+.5)*C,a=Math.atan2(wx-P.x,wz-P.z);if(!tgt)P.yaw+=clamp(wrap(a-P.yaw),-.12,.12);const da=wrap(a-P.yaw);bt.f=Math.cos(da);bt.r=-Math.sin(da);}
  step(1/60);}
 IN.bot=null;K.Space=false;return{log:log.join(' | '),mode:G.mode,wave:EN.wave,score:EN.score,t:t|0,left:E.filter(e=>e.hp>0).map(e=>e.t+e.st+(e.x|0)+','+(e.z|0)).join(' ')};};
