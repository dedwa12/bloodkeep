// Rules of the hunt: player, weapons, monsters, Dracula, items, doors, and the frame loop.
"use strict";
const $=i=>document.getElementById(i),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),TAU=Math.PI*2;
const wrap=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI;};
const DIFF=[{n:'Mortal',dmg:.6,boss:.75,ammo:1.4},{n:'Hunter',dmg:1,boss:1,ammo:1},{n:'Van Helsing',dmg:1.5,boss:1.25,ammo:.9}];
const FOE={
  ghoul:{hp:45,sp:3.7,r:.38,h:1.75,ez:1.5,nw:4,wr:.42,melee:1.55,dmg:10,wind:.34,rec:.4,pain:.6,deaths:4,lunge:{a:2.2,b:4.2,v:7.5,p:1.6}},
  acolyte:{hp:55,sp:2.3,r:.38,h:1.85,ez:1.55,nw:2,wr:.7,range:22,dmg:11,wind:.55,rec:.35,pain:.45,deaths:4,kite:1,shoot:(e,a)=>{foeShot(e,'blood',a+R(-.05,.05),11,e.d.dmg);if(G.diff>1)foeShot(e,'blood',a+R(-.2,.2),10,e.d.dmg);sfx('bolt',e.x,e.z);}},
  bat:{hp:14,sp:6.2,r:.35,h:.8,ez:.6,nw:4,wr:.12,melee:1.1,dmg:6,wind:.12,rec:.3,pain:1,deaths:2,fly:1},
  knight:{hp:230,sp:2.5,r:.5,h:2.2,ez:1.9,nw:4,wr:.62,melee:2.3,range:16,dmg:26,wind:.55,rec:.55,pain:.12,deaths:4,metal:1,big:1,shoot:(e,a)=>{for(const s of[-.16,0,.16])foeShot(e,'wave',a+s,12,15);sfx('slash',e.x,e.z);}},
  drac:{hp:1450,sp:4,r:.45,h:2,ez:1.7,nw:2,wr:1.1,dmg:20,pain:0,boss:1},
  beast:{hp:2200,sp:4.6,r:.75,h:2.9,ez:2.3,nw:4,wr:.62,melee:2.9,dmg:26,pain:0,boss:1}};
const WEP=[{n:'Ash stake',ammo:null},{n:'Silver revolver',ammo:'bul'},{n:'Coach gun',ammo:'she'},{n:'Stake thrower',ammo:'sta'}];
const AMAX={bul:120,she:40,sta:160,vial:5};
const ITEMS={bullets:['Silver bullets',p=>give('bul',24)],shells:['Blessed shells',p=>give('she',6)],stakes:['Ash stakes',p=>give('sta',25)],vial:['Holy water',p=>give('vial',1)],
  garlic:['Garlic',p=>heal(8,120)],flask:['Healing draught',p=>heal(30,100)],armor:['Blessed mail',p=>p.armor<100&&(p.armor=Math.min(100,p.armor+60),true)],relic:['The Sacred Heart: full health and armour',p=>{p.hp=Math.max(p.hp,150);p.armor=100;return true;}],
  skey:['Silver key. Something unlocks beneath the hall.',p=>p.keys.silver=true],rkey:['Ruby key. The castle knows you have it.',p=>p.keys.ruby=true],
  mkey:['The key to Number Six Mine',p=>p.keys.silver=true],tnt:['Dynamite. Enough for one rockfall.',p=>p.keys.ruby=true],
  shotgun:['Coach gun!',p=>{getWep(2);give('she',8);return true;}],crossbow:['Stake thrower! Hold the trigger down.',p=>{getWep(3);give('sta',60);return true;}]};
const IK={bullets:1.25,shells:1.3,stakes:1.1,vial:1.15,garlic:1.1,flask:1.2,armor:1.15,relic:1.4,skey:1.1,rkey:1.1,mkey:1.3,tnt:1.4,shotgun:1.1,crossbow:1.2};
const G={mode:'load',time:0,diff:1,dawn:0,shake:0,tint:[0,0,0,0],hot:0,cp:null,sens:1,px:720,grit:64,auto:1};
let P,E=[],PR=[],PT=[],DC=[],ASH=[],IT=[],KEGS=[],RINGS=[],PILL=[],DL=[],B=null;
// ---- setup ----
function newPlayer(){return{x:W.start.x,y:W.start.y||0,z:W.start.z,vx:0,vy:0,vz:0,yaw:W.start.yaw,pitch:0,hp:100,armor:0,bul:48,she:0,sta:0,vial:1,weps:[1,1,0,0],wep:1,next:-1,sw:0,cool:0,anim:[],at:0,kick:0,bob:0,eye:1.55,step:0,keys:{},dead:0,face:0,ft:0,grin:0,ouch:0,look:0,ground:true,hurtDir:0};}
function start(diff,cp,endless){G.endless=0;G.wmul=G.smul=1;$('score').hidden=true;G.diff=diff;const c=cp&&G.cp;E=[];PR=[];PT=[];DC=[];ASH=[];IT=[];KEGS=[];RINGS=[];PILL=[];B=null;G.dawn=0;G.shake=0;G.boss=0;G.god=0;G.fl=null;G.named={};G.hotT=0;ST=[];HOLYF=[];DL=[];subT=0;G.tint=[0,0,0,0];G.hot=0;G.stats=c?Object.assign({},c.stats):{time:0,kills:0,foes:0,items:0,titems:0,sec:0,tsec:W.doors.filter(d=>d.lock==='secret').length};if(!c)G.cp=null;
  P=newPlayer();G.exit=0;G.talked=0;if(!c&&!endless&&G.kit)applyKit(P,G.kit);if(c)Object.assign(P,JSON.parse(JSON.stringify(c.p)));SEEN.fill(0);if(c)SEEN.set(c.seen);
  W.doors.forEach((d,i)=>{d.open=d.want=0;d.hold=0;d.stay=0;d.sealed=0;d.bar=0;d.un=!d.lock;d.found=0;if(c&&c.doors[i]){d.un=c.doors[i].un;d.found=c.doors[i].found;if(d.lock==='secret'&&d.found){d.open=d.want=1;d.stay=1;}}d.fuse=0;if(d.lock==='rock'&&d.un){d.open=d.want=1;d.stay=1;}d.b.off=doorOff(d);});
  W.enemies.forEach((s,i)=>{if((s.d||0)>G.diff)return;if(!c)G.stats.foes++;if(c&&c.dead[i])return;E.push(mkFoe(s.t,s.x,s.z,{id:i,yaw:s.yaw??Math.PI*0,rise:s.rise,wave:s.wave&&!(c&&c.waves[s.wave])?s.wave:null}));});
  W.items.forEach((s,i)=>{if(!c&&!s.respawn)G.stats.titems++;if(c&&c.taken[i])return;const k=cellAt(s.x,s.z);IT.push({id:i,t:s.t,x:s.x,z:s.z,y:s.y!==undefined?s.y:W.fl[k],respawn:s.respawn||0,hide:0});});
  W.props.forEach((s,i)=>{if(s.keg&&!(c&&c.kegs[i]))KEGS.push({id:i,x:s.x,y:s.y,z:s.z,hp:18,fuse:0});});
  G.dead=c?Object.assign({},c.dead):{};G.taken=c?Object.assign({},c.taken):{};G.kegs=c?Object.assign({},c.kegs):{};G.waves=c?Object.assign({},c.waves):{};G.zone=0;G.mode='play';G.ffT=0;msgClear();hud(true);AU.theme=W.id;if(!c)say(...W.def.intro);else say('Risen','The night gives you another chance.');AU.playing=true;AU.boss=0;if(endless)endlessStart();}
const doorOff=d=>d.lock==='rock'?d.open?60:0:d.open*(d.h+.02)*(d.sink?-1:1);
// ---- progress between levels ----
const SAVE={cleared:{},kit:null,diff:1};
try{const s=JSON.parse(localStorage.getItem('bloodkeep3d-hunt')||'{}');if(s.cleared&&typeof s.cleared==='object')SAVE.cleared=s.cleared;if(s.kit&&Array.isArray(s.kit.weps))SAVE.kit=s.kit;if([0,1,2].includes(s.diff))SAVE.diff=s.diff;}catch(e){}
const kitOf=p=>({weps:p.weps.slice(),bul:p.bul,she:p.she,sta:p.sta,vial:p.vial,armor:p.armor});
function applyKit(p,k){p.weps=[1,1,k.weps[2]?1:0,k.weps[3]?1:0];p.bul=clamp(+k.bul||0,48,72);p.she=k.weps[2]?clamp(+k.she||0,8,16):0;p.sta=k.weps[3]?clamp(+k.sta||0,40,80):0;p.vial=clamp(+k.vial||0,1,2);p.armor=clamp(+k.armor||0,0,50);} // guns are kept, ammunition is topped up or trimmed so each level stays a fair fight
function cleared(){SAVE.cleared[W.id]=1;SAVE.diff=G.diff;SAVE.kit=kitOf(P);try{localStorage.setItem('bloodkeep3d-hunt',JSON.stringify(SAVE));}catch(e){}}
function checkpoint(full){if(G.endless)return;G.cp={p:JSON.parse(JSON.stringify(Object.assign({},P,{hp:Math.max(P.hp,full?100:75),anim:[],vx:0,vz:0,cool:0}))),stats:Object.assign({},G.stats),dead:Object.assign({},G.dead),taken:Object.assign({},G.taken),kegs:Object.assign({},G.kegs),waves:Object.assign({},G.waves),doors:W.doors.map(d=>({un:d.un,found:d.found})),seen:new Uint8Array(SEEN)};toast('Checkpoint reached');}
function mkFoe(t,x,z,o={}){const d=FOE[t],k=cellAt(x,z);return Object.assign({t,d,x,z,y:o.y??W.fl[k]+(d.fly?1.5:0),yaw:0,hp:d.hp,max:d.hp,st:'idle',tm:R(1),ph:R(1),frame:null,flash:0,cd:R(.5,1.5),vy:0,kx:0,kz:0,seenT:0,dz:0,up:1,strafe:R()<.5?-1:1,say:R(2,6)},o);}
const give=(a,n)=>{if(P[a]>=AMAX[a])return false;P[a]=Math.min(AMAX[a],P[a]+(a==='vial'?n:Math.round(n*DIFF[G.diff].ammo)));return true;};
const heal=(n,m)=>{if(P.hp>=m)return false;P.hp=Math.min(m,P.hp+n);return true;};
function getWep(i){if(!P.weps[i]){P.weps[i]=1;swap(i);P.grin=1.6;}}
function swap(i){if(!P.weps[i]||i===P.wep&&P.next<0)return;P.next=i;P.sw=Math.max(P.sw,.001);}
// ---- effects ----
function part(n,x,y,z,o){for(let i=0;i<n&&PT.length<900;i++){const a=R(TAU),v=R(.2,1)*(o.v||3),u=R(-1,1);PT.push({x,y,z,vx:Math.cos(a)*v*(1-Math.abs(u)*.5)+(o.dx||0),vy:u*v+(o.up||0),vz:Math.sin(a)*v*(1-Math.abs(u)*.5)+(o.dz||0),t:0,m:R(.5,1)*(o.life||.7),s:R(.6,1.3)*(o.s||.06),r:o.c[0],g:o.c[1],b:o.c[2],em:o.em||0,gr:o.gr===undefined?9:o.gr,st:o.stick||0});}}
const BLOOD=[.55,.015,.02],EMBER=[1.6,.55,.10],SPARK=[1.6,1.2,.6],HOLY=[.5,.9,1.5],SMOKE=[.16,.15,.17];
const blood=(x,y,z,n,dx=0,dz=0)=>part(n,x,y,z,{v:2.6,c:BLOOD,s:.07,up:1.2,dx,dz,stick:1,life:.9});
function lite(x,y,z,r,c,g,b,life=0){DL.push({x,y,z,r,c:[c,g,b],t:0,m:life});}
function decal(n,x,y,z,nx,ny,nz,s,c){if(DC.length>220)DC.shift();DC.push({n,x:x+nx*.015,y:y+ny*.015,z:z+nz*.015,nx,ny,nz,s,c,rot:R(TAU)});}
function say(a,b){$('zone').innerHTML='';const h=document.createElement('b');h.textContent=a;$('zone').append(h);if(b){const s=document.createElement('span');s.textContent=b;$('zone').append(s);}$('zone').classList.remove('on');void $('zone').offsetWidth;$('zone').classList.add('on');}
function toast(t){const d=document.createElement('div');d.textContent=t;$('log').prepend(d);while($('log').children.length>4)$('log').lastChild.remove();setTimeout(()=>d.remove(),3800);}
const msgClear=()=>{$('log').innerHTML='';$('sub').textContent='';};
let subT=0;function speak(t,d=3.4){$('sub').textContent=t;subT=d;}
// ---- damage ----
function hurt(n,x,z,o={}){if(P.dead||G.mode!=='play'||G.god)return;n*=DIFF[G.diff].dmg*G.wmul;if(G.endless)EN.hurt=1;if(P.armor>0){const a=Math.min(P.armor,n*.5);P.armor-=a;n-=a;}P.hp-=n;P.ouch=.35;G.tint=[.55,0,.01,Math.min(.75,.25+n*.018)];G.shake=Math.max(G.shake,Math.min(.5,n*.015));if(x!==undefined){P.look=Math.sign(wrap(Math.atan2(x-P.x,z-P.z)-P.yaw))*-1;P.lookT=.6;}sfx('hurt');
  if(P.hp<=0){P.hp=0;P.dead=.01;sfx('die');AU.mood=0;}}
function zap(e,dmg,dx,dz,src){if(e.hp<=0||e.inv||e.wave||e.st==='rise'&&e.up<.3)return;if(e.stun>0)dmg*=1.5;e.hp-=dmg;e.flash=.07;if(!e.d.boss){e.kx+=dx*dmg*.045/(e.d.metal?4:1);e.kz+=dz*dmg*.045/(e.d.metal?4:1);}
  if(e.st==='idle'){alert_(e);}G.dealt=(G.dealt||0)+dmg;
  if(e.hp<=0){if(e.d.boss)return bossDown(e);kill(e,src);return;}
  if(!e.d.boss&&R()<e.d.pain*Math.min(1,dmg/12)&&e.st!=='rise'){e.st='pain';e.tm=.28;e.frame='p';sfx(e.t+'pain',e.x,e.z);}else if(e.d.boss&&R()<.08)sfx(e.d.hurtS||(e.t==='drac'?'dracpain':'knight'),e.x,e.z);else sfx('flesh',e.x,e.z);}
function kill(e,src){e.st='dead';e.tm=0;e.frame='d0';if(e.id!==undefined)G.dead[e.id]=1;if(!e.minion)G.stats.kills++;if(G.endless)endlessKill(e,src);sfx(e.t+'die',e.x,e.z);const o=e.hp<-35;blood(e.x,e.y+e.d.h*.6,e.z,o?40:16);e.gib=o;
  const k=cellAt(e.x,e.z);if(!e.d.fly)decal('splat'+Math.floor(R(3)),e.x,W.fl[k],e.z,0,1,0,R(.6,1),[.4,.01,.02,1]);
  let d=null;if(src==='stake')d='garlic';else if(e.d.big)d=R()<.5?'shells':'stakes';else if(R()<.3)d=P.weps[3]&&R()<.4?'stakes':P.weps[2]&&R()<.5?'shells':'bullets';if(d==='stakes'&&!P.weps[3])d='shells';if(d)IT.push({t:d,x:e.x+R(-.3,.3),z:e.z+R(-.3,.3),y:W.fl[k],drop:1,hide:0,pop:.4});}
function blast(x,y,z,rad,dmg,holy){for(const e of E){if(e.hp<=0)continue;const d=Math.hypot(e.x-x,(e.y+e.d.h/2-y)*.7,e.z-z)-e.d.r;if(d<rad&&sees(x,y+.2,z,e.x,e.y+e.d.h*.6,e.z)){const l=Math.hypot(e.x-x,e.z-z)||1;zap(e,dmg*(1-d/rad*.6),(e.x-x)/l,(e.z-z)/l,holy?'holy':'keg');}}
  for(const k of KEGS)if(!k.fuse&&Math.hypot(k.x-x,k.y-y,k.z-z)<rad)k.fuse=.16;
  if(!holy){const d=Math.hypot(P.x-x,P.y+1-y,P.z-z);if(d<rad)hurt(dmg*.45*(1-d/rad),x,z);}}
function boom(k){k.gone=1;G.kegs[k.id]=1;sfx('boom',k.x,k.z,1.4);G.shake=Math.max(G.shake,.5*clamp(1-Math.hypot(P.x-k.x,P.z-k.z)/16,0,1)+.1);part(50,k.x,k.y+.6,k.z,{v:9,c:EMBER,em:1,s:.11,up:3,life:.9});part(24,k.x,k.y+.8,k.z,{v:3,c:SMOKE,s:.34,up:2,gr:-1,life:1.5});part(16,k.x,k.y+.6,k.z,{v:7,c:[.25,.12,.05],s:.12,up:4,life:1.2});lite(k.x,k.y+1,k.z,11,3.4,1.7,.5,.5);decal('scorch',k.x,k.y,k.z,0,1,0,1.7,[.03,.025,.025,1]);G.fl={x:k.x,y:k.y+.9,z:k.z,t:.22,s:2.6};blast(k.x,k.y+.5,k.z,4.6,120);}
// ---- shooting ----
function entRay(ox,oy,oz,dx,dy,dz,max){let best=null,bt=max;for(const e of E){if(e.hp<=0||e.wave||e.hid||(e.st==='rise'&&e.up<.4)||e.rise&&e.st==='idle')continue;const r=e.d.r+.08,ex=e.x-ox,ez=e.z-oz,a=dx*dx+dz*dz,b=(ex*dx+ez*dz);const c=ex*ex+ez*ez-r*r,D=b*b-a*c;if(D<0||a<1e-6)continue;const t=(b-Math.sqrt(D))/a;if(t<0&&c>0||t>bt)continue;const T_=Math.max(t,0),y=oy+dy*T_;if(y<e.y-.05||y>e.y+e.d.h+.12)continue;bt=T_;best=e;}
  for(const k of KEGS){const r=.4,ex=k.x-ox,ez=k.z-oz,a=dx*dx+dz*dz,b=ex*dx+ez*dz,c=ex*ex+ez*ez-r*r,D=b*b-a*c;if(D<0||a<1e-6)continue;const t=(b-Math.sqrt(D))/a;if(t<0||t>bt)continue;const y=oy+dy*t;if(y<k.y||y>k.y+1)continue;bt=t;best=k;}
  return best?{e:best,t:bt}:null;}
function eyeRay(sp=0){const y=P.yaw+R(-sp,sp),p=P.pitch+R(-sp,sp)*.7,c=Math.cos(p);return[Math.sin(y)*c,Math.sin(p),Math.cos(y)*c];}
function hitscan(dmg,sp,max=70,src='gun'){const[dx,dy,dz]=eyeRay(sp),ox=P.x,oy=P.y+P.eye,oz=P.z;const w=trace(ox,oy,oz,dx,dy,dz,max),bx=HIT.box,n=[HIT.nx,HIT.ny,HIT.nz],sky=HIT.sky;const h=entRay(ox,oy,oz,dx,dy,dz,w);
  if(h){const t=h.t-.1,x=ox+dx*t,y=oy+dy*t,z=oz+dz*t;if(h.e.d){if(h.e.d.metal)part(3,x,y,z,{v:4,c:SPARK,em:1,s:.035,life:.3});else blood(x,y,z,src==='pellet'?2:5,-dx,-dz);zap(h.e,dmg*(dmg>30?1:1-Math.min(.4,h.t/70)),dx,dz,src);if(R()<.5&&w<h.t+3.5&&!h.e.d.metal)decal('splat'+Math.floor(R(3)),ox+dx*w,oy+dy*w,oz+dz*w,...n,R(.3,.7),[.42,.01,.02,1]);}else h.e.hp-=dmg,h.e.hp<=0&&!h.e.fuse&&(h.e.fuse=.05);return h.e;}
  if(w<max&&!sky){const x=ox+dx*w,y=oy+dy*w,z=oz+dz*w;if(src!=='stake'||1){part(src==='pellet'?2:5,x+n[0]*.05,y+n[1]*.05,z+n[2]*.05,{v:2,c:[.5,.45,.42],s:.04,dx:n[0]*2,up:n[1]*2+.5,dz:n[2]*2,life:.4});if(!bx||!bx.dyn)decal('hole',x,y,z,...n,.07,[.02,.02,.02,1]);if(src==='gun')sfx('ric',x,z);}if(bx&&bx.dyn)secret(bx);}
  return null;}
function secret(bx){const d=W.doors.find(d=>d.b===bx);if(d&&d.lock==='secret'&&!d.found){d.found=1;d.want=1;d.stay=1;d.un=true;G.stats.sec++;sfx('secret');sfx('door',d.x,d.z);toast('You found a secret passage');P.grin=1.2;return true;}return false;}
function noise(){for(const e of E)if(e.st==='idle'&&!e.rise&&!e.wave){const k=cellAt(e.x,e.z);if(NF[k]>=0&&NF[k]<16)alert_(e,R(.1,.6));}}
function alert_(e,d=0){if(e.st!=='idle')return;e.st='wake';e.tm=d;}
function muzzle(r=7,c=1){lite(P.x+Math.sin(P.yaw)*.8,P.y+1.5,P.z+Math.cos(P.yaw)*.8,r,2.6*c,1.6*c,.7*c,.07);P.mz=.055;}
function fire(){const w=P.wep;if(P.cool>0||P.next>=0)return;const am=WEP[w].ammo;if(am&&P[am]<=0){sfx('dry');P.cool=.25;for(const i of[3,2,1,0])if(P.weps[i]&&(!WEP[i].ammo||P[WEP[i].ammo]>0)){swap(i);break;}return;}
  if(w===0){P.cool=.44;P.anim=[['stake1',.09],['stake2',.17],['stake1',.06]];sfx('stake');P.stab=.1;}
  else if(w===1){P.bul--;P.cool=.33;P.anim=[['rev1',.07],['rev2',.11]];P.kick=.5;hitscan(21,.008);sfx('rev');muzzle();noise();}
  else if(w===2){P.she--;P.cool=1.02;P.anim=[['sg1',.10],['sg0',.16],['sg3',.10],['sg2',.30],['sg3',.12]];P.kick=1.3;for(let i=0;i<12;i++)hitscan(10,.062,50,'pellet');sfx('sg');P.evt=[[.27,'sgopen'],[.72,'sgclose']];muzzle(10,1.4);G.shake=Math.max(G.shake,.14);noise();}
  else{P.sta--;P.cool=.135;P.anim=[['xb1',.07]];P.kick=.28;const[dx,dy,dz]=eyeRay(.014),q=P.y+P.eye-.12,s=0;PR.push({k:'stake',x:P.x-Math.cos(P.yaw)*s+dx*.4,y:q+dy*.4,z:P.z+Math.sin(P.yaw)*s+dz*.4,vx:dx*46,vy:dy*46+.4,vz:dz*46,t:0,dmg:19,me:1});sfx('xb');noise();}}
function throwVial(){if(P.vial<=0||P.vcd>0||P.dead){if(!P.vial&&!(P.vcd>0)){sfx('dry');P.vcd=.4;}return;}P.vial--;P.vcd=.7;const[dx,dy,dz]=eyeRay(0);PR.push({k:'vial',x:P.x+dx*.3,y:P.y+P.eye-.1,z:P.z+dz*.3,vx:dx*15+P.vx*.4,vy:dy*15+3.2,vz:dz*15+P.vz*.4,t:0,me:1});sfx('throw');P.kick=.4;}
function foeShot(e,k,yaw,sp,dmg,o={}){const y=e.y+(o.h||e.d.h*.68),d=Math.hypot(P.x-e.x,P.z-e.z)||1,vy=(P.y+1.1-y)/d*sp;PR.push(Object.assign({k,x:e.x+Math.sin(yaw)*.6,y,z:e.z+Math.cos(yaw)*.6,vx:Math.sin(yaw)*sp,vy:clamp(vy,-sp,sp),vz:Math.cos(yaw)*sp,t:0,dmg,yaw},o));}
// ---- navigation ----
function flood(F,noise){F.fill(-1);const s=cellAt(P.x,P.z);if(s<0)return;F[s]=0;let a=0,b=0;Q[b++]=s;while(a<b){const k=Q[a++],x=k%GW,v=F[k]+1;for(const n of[k-1,k+1,k-GW,k+GW]){if(F[n]>=0||W.solid[n]||W.blk[n]||cut(k,n))continue;if(!noise&&(W.fl[k]-W.fl[n]>STEP||W.fl[n]-W.fl[k]>3))continue;const d=DOORAT[n];if(d&&d.open<.6&&(noise||!d.un))continue;F[n]=v;Q[b++]=n;}}}
function go(e,dx,dz,dt,sp){const L=Math.hypot(dx,dz)||1,r=e.d.r;dx=dx/L*sp*dt+e.kx*dt;dz=dz/L*sp*dt+e.kz*dt;const f=Math.pow(.002,dt);e.kx*=f;e.kz*=f;let hit=false;const h=e.d.fly?.7:e.d.h*.86,ty=e.d.fly?e.y-.2:e.y;
  let g=stand(e.x+dx,e.z,ty,r,h);if(g!==null&&(e.d.fly||g>e.y-3.2)&&!(e.d.boss&&g<ARENA.min))e.x+=dx;else hit=true;g=stand(e.x,e.z+dz,ty,r,h);if(g!==null&&(e.d.fly||g>e.y-3.2)&&!(e.d.boss&&g<ARENA.min))e.z+=dz;else hit=true;
  if(!e.d.fly&&!e.leap){g=stand(e.x,e.z,e.y,r*.6,.5);if(g!==null){if(e.y>g+.02){e.vy-=16*dt;e.y=Math.max(g,e.y+e.vy*dt);}else{e.y=g;e.vy=0;}}}return hit;}
function chaseDir(e){const k=cellAt(e.x,e.z),d=Math.hypot(P.x-e.x,P.z-e.z);if(e.los&&(d<3||e.d.fly))return[P.x-e.x,P.z-e.z];const v=FF[k];if(v<0)return e.los?[P.x-e.x,P.z-e.z]:null;if(v===0)return[P.x-e.x,P.z-e.z];
  const x=k%GW,y=(k/GW)|0;let b=v,bi=0,bj=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){if(!i&&!j)continue;const n=ci(x+i,y+j);if(FF[n]<0||FF[n]>=b)continue;if(i&&j){const p=ci(x+i,y),q=ci(x,y+j);if(FF[p]<0||FF[q]<0||cut(k,p)||cut(k,q)||cut(p,n)||cut(q,n))continue;}else if(cut(k,n))continue;b=FF[n];bi=i;bj=j;}
  return[(x+bi+.5)*C-e.x,(y+bj+.5)*C-e.z];}
// ---- monsters ----
function foes(dt){let hot=0;for(const e of E){if(e.wave)continue;e.flash=Math.max(0,e.flash-dt);
    if(e.st==='dead'){e.tm+=dt;const n=e.d.deaths,f=Math.min(n-1,Math.floor(e.tm/.11));e.frame='d'+f;if(e.d.fly){const g=W.fl[cellAt(e.x,e.z)]??0;e.vy-=12*dt;e.y=Math.max(g-.15,e.y+e.vy*dt);}else go(e,0,0,dt,0);
      if(e.tm>(e.gib?.15:.8)){if(!e.dz)sfx('ash',e.x,e.z);e.dz=Math.min(1.01,e.dz+dt*(e.gib?1.8:1.05));if(R()<dt*40)part(1,e.x+R(-.4,.4),e.y+R(.1,.6),e.z+R(-.4,.4),{v:.5,c:EMBER,em:1,s:.045,up:1.1,gr:-1.2,life:1});if(e.dz>=1){e.gone=1;if(!e.d.fly){ASH.push({x:e.x,y:e.y,z:e.z,k:e.d.big?1.3:e.d.h<1?.6:1});if(ASH.length>60)ASH.shift();}}}continue;}
    if(e.d.boss){bossThink(e,dt);continue;}
    const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz);e.seenT-=dt;if(e.seenT<0){e.seenT=R(.12,.22);e.los=!P.dead&&d<34&&sees(e.x,e.y+e.d.ez*.95,e.z,P.x,P.y+1.4,P.z);}
    if(e.st==='idle'){if(e.rise){if(d<8.5&&(e.los||e.force)||e.force){e.st='rise';e.up=0;e.rise=0;sfx('rise',e.x,e.z);const k=W.fl[cellAt(e.x,e.z)];part(16,e.x,k+.1,e.z,{v:2.2,c:[.16,.12,.09],s:.1,up:2,life:.8});}continue;}
      if(e.los&&(d<7||Math.cos(wrap(Math.atan2(dx,dz)-e.yaw))>.1))alert_(e,R(.05,.3));else if(e.d.fly){e.ph+=dt;}continue;}
    if(e.st==='rise'){e.up+=dt*1.5;e.yaw=Math.atan2(dx,dz);e.frame='a0';if(e.up>=1){e.up=1;e.st='chase';sfx(e.t,e.x,e.z);}continue;}
    if(e.st==='wake'){e.tm-=dt;if(e.tm<=0){e.st='chase';sfx(e.t,e.x,e.z);for(const o of E)if(o!==e&&o.st==='idle'&&!o.rise&&!o.wave&&Math.hypot(o.x-e.x,o.z-e.z)<6)alert_(o,R(.2,.8));}continue;}
    if(d<26)hot=1;e.say-=dt;if(e.say<0){e.say=R(5,11);if(d<18)sfx(e.t,e.x,e.z,.6);}
    if(e.st==='pain'){e.tm-=dt;go(e,0,0,dt,0);if(e.tm<=0){e.st='chase';e.frame=null;}continue;}
    if(e.st==='atk'){e.yaw=Math.atan2(dx,dz);e.tm+=dt;if(e.dash)go(e,Math.sin(e.yaw),Math.cos(e.yaw),dt,e.dash);else go(e,0,0,dt,0);if(e.fired){e.frame='a1';if(e.tm>e.d.wind+e.d.rec){e.st='chase';e.frame=null;e.cd=R(.5,1.3)*(e.range?1.5:.6);e.dash=0;}}
      else if(e.tm>e.d.wind){e.fired=1;if(e.dash)e.dash*=.3;const a=Math.atan2(dx,dz);if(e.range)e.d.shoot(e,a,d);
        else{sfx(e.d.big?'slash':'claw',e.x,e.z);if(d<e.d.melee+.45&&Math.abs(P.y-e.y)<2.2&&(e.los||d<1.4))hurt(e.d.dmg,e.x,e.z);}}continue;}
    // chase
    e.cd-=dt;e.frame=null;e.ph+=dt/e.d.wr/e.d.nw*1.0;const c=chaseDir(e);let mv=c,sp=e.d.sp*(G.diff>1?1.12:1)*G.smul;
    if(e.d.circle&&e.los&&d>3&&d<9&&e.cd>0){const q=d>6?.8:.1;mv=[dz*e.strafe+dx*q,-dx*e.strafe+dz*q];if(R()<dt*.6)e.strafe*=-1;}
    if(e.d.kite&&e.los){if(d<5)mv=[-dx,-dz];else if(d<14){mv=[dz*e.strafe,-dx*e.strafe];if(R()<dt*.5)e.strafe*=-1;}}
    if(e.d.fly){const t=P.y+1.1+Math.sin(e.ph*9+(e.id||0))*.55,wob=Math.sin(e.ph*7)*.9;if(mv)mv=[mv[0]+dz*wob*.5,mv[1]-dx*wob*.5];const k=cellAt(e.x,e.z);e.y+=clamp(clamp(t,W.fl[k]+.4,W.ce[k]-1)-e.y,-3*dt,3*dt);if(e.back>0){e.back-=dt;mv=[-dx+dz*e.strafe,-dz-dx*e.strafe];}}
    // keep out of each other's way
    let px=0,pz=0;for(const o of E){if(o===e||o.hp<=0||o.wave||o.rise)continue;const ox=e.x-o.x,oz=e.z-o.z,q=ox*ox+oz*oz,m=e.d.r+o.d.r+.15;if(q<m*m&&q>1e-5){const l=Math.sqrt(q);px+=ox/l*(m-l)*6;pz+=oz/l*(m-l)*6;}}
    if(mv&&!P.dead){const l=Math.hypot(...mv)||1;const wx=mv[0]/l+px,wz=mv[1]/l+pz;const stop=e.d.melee&&d<e.d.melee*.7&&!e.back;if(!stop){const a=Math.atan2(wx,wz);e.yaw+=clamp(wrap((e.d.kite&&e.los?Math.atan2(dx,dz):a)-e.yaw),-7*dt,7*dt);if(go(e,wx,wz,dt,sp)&&(e.d.kite||e.d.circle))e.strafe*=-1;}else{e.yaw=Math.atan2(dx,dz);go(e,px,pz,dt,Math.hypot(px,pz)?1.5:0);}}else go(e,px,pz,dt,0);
    const dr=DOORAT[cellAt(e.x+Math.sin(e.yaw)*1.3,e.z+Math.cos(e.yaw)*1.3)];if(dr&&dr.un&&dr.lock!=='secret'){dr.want=1;dr.hold=2;}
    if(!P.dead&&e.cd<=0){const melee=e.d.melee&&d<e.d.melee&&Math.abs(P.y-e.y)<2,rng=e.d.range&&e.los&&d<e.d.range&&(!e.d.melee||d>4),J=e.d.lunge;const lunge=J&&e.los&&d<J.b&&d>J.a&&R()<dt*J.p;if(melee||rng&&R()<(e.d.melee?dt*1.2:1)||lunge){e.st='atk';e.tm=0;e.fired=0;e.frame='a0';e.range=!melee&&!lunge;e.dash=lunge?J.v:e.d.big&&melee?2:0;if(e.d.fly)e.back=R(.5,1.1);if(e.range&&e.d.kite)sfx(e.t,e.x,e.z,.5);}}
  }E=E.filter(e=>!e.gone);G.hotT=hot||B?2.5:Math.max(0,(G.hotT||0)-dt);AU.mood=G.hotT>0?1:0;}
function wave(n){if(G.waves[n])return;G.waves[n]=1;for(const e of E)if(e.wave===n){e.wave=null;e.force=1;e.seenT=9;if(e.d.fly){e.rise=0;e.st='chase';}else e.tm=R(1);}}
// ---- Dracula ----
function bossStart(){const d=W.doors[4];d.want=0;d.un=false;d.sealed=1;const two=G.cp&&G.cp.beast,e=mkFoe(two?'beast':'drac',40,two?7:5.4,{yaw:0,inv:1,st:'boss'});e.hp=e.max=e.d.hp*DIFF[G.diff].boss;e.act=two?'roar':'intro';e.did=0;e.n=0;e.first=0;e.tm=0;E.push(e);B=e;G.boss=two?2:1;AU.boss=G.boss;AU.step=0;$('bossbar').hidden=false;$('bossname').textContent=two?'Dracula, the Beast Unbound':'Count Dracula';sfx('bell');if(!two)speak('“Four hundred years of hunters, and still you come in by the front door.”',4.4);}
function act(e,a){e.act=a;e.tm=0;e.n=0;e.did=0;}
function minions(n){const live=E.filter(o=>o.minion&&o.hp>0).length;for(let i=0;i<n&&live+i<(G.diff?5:3);i++){const t=i%3===2?'ghoul':'bat',x=clamp(e0().x+R(-5,5),ARENA.x0+1,ARENA.x1-1),z=clamp(e0().z+R(-1,6),ARENA.z0+1,ARENA.z1-1);if(stand(x,z,2.2,.45,1.8)===null)continue;const m=mkFoe(t,x,z,{minion:1,st:t==='bat'?'chase':'idle',rise:t==='bat'?0:1,force:1});E.push(m);if(t==='bat')part(10,x,m.y+.4,z,{v:3,c:[.2,.02,.05],s:.12,gr:0,life:.5});}}
const e0=()=>B||P;
function fan(e,n,sp,v,dmg,k='blood'){const a=Math.atan2(P.x-e.x,P.z-e.z);for(let i=0;i<n;i++)foeShot(e,k,a+(i-(n-1)/2)*sp,v,dmg,{h:e.t==='beast'?1.9:1.4});sfx('bolt',e.x,e.z,1.3);}
function strike(e,r,dmg){const d=Math.hypot(P.x-e.x,P.z-e.z);sfx(e.t==='beast'?'slash':'claw',e.x,e.z,1.3);if(d<r&&P.y<e.y+2.4)hurt(dmg,e.x,e.z);}
function bossThink(e,dt){if(e.d.think)return e.d.think(e,dt);const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||1,face=()=>{e.yaw+=clamp(wrap(Math.atan2(dx,dz)-e.yaw),-6*dt,6*dt);};e.tm+=dt;e.ph+=dt/e.d.wr/e.d.nw;const rage=e.hp/e.max,D=G.diff;
  if(e.act==='end'){e.frame=e.tm<.5?'d0':'d1';for(const o of E)if(o.minion&&o.hp>0){o.hp=0;kill(o);}if(e.tm>1){e.dz=Math.min(1,(e.tm-1)/2);if(R()<dt*90)part(2,e.x+R(-1,1),e.y+R(.2,2),e.z+R(-.8,.8),{v:1,c:EMBER,em:1,s:.07,up:2,gr:-2,life:1.2});}if(e.tm>3){e.gone=1;ASH.push({x:e.x,y:e.y,z:e.z,k:1.8});B=null;}return;}
  if(P.dead){e.frame=e.t==='drac'?'o':'r';face();return;}
  if(e.t==='drac'){switch(e.act){
    case'intro':e.frame=e.tm>2.6?'o':null;face();if(e.tm>4.6){e.inv=0;act(e,'glide');}break;
    case'glide':{e.frame=null;face();if(!e.did){e.did=1;e.dur=R(.9,1.7)*(D>1?.7:1);if(R()<.5)e.strafe*=-1;}const w=d>9?1:d<5?-1:0;if(go(e,dx/d*w+dz/d*e.strafe,dz/d*w-dx/d*e.strafe,dt,e.d.sp))e.strafe*=-1;if(R()<dt*14)part(1,e.x,e.y+.2,e.z,{v:.6,c:[.12,.02,.05],s:.2,gr:-.4,life:.7});
      if(e.tm>e.dur){const r=R();act(e,d<2.8?'claw':r<.40?'fan':r<.64?'tele':r<.84?'pillars':'summon');}break;}
    case'claw':face();e.frame=e.tm<.32?'a0':'a1';if(e.tm<.5)go(e,dx,dz,dt,5);if(e.tm>.34&&!e.did){e.did=1;strike(e,2.5,e.d.dmg);}if(e.tm>.75)act(e,'tele');break;
    case'fan':face();{const T0=.5,q=e.tm%(T0+.32),n=Math.floor(e.tm/(T0+.32)),m=rage<.5?3:2;if(n>=m){act(e,'glide');break;}e.frame=q<T0?'a0':'a1';if(q>=T0&&e.did<=n){e.did=n+1;fan(e,rage<.66?7:5,.15,12.5,12);}}break;
    case'tele':e.frame='o';if(!e.did){e.did=1;sfx('tele',e.x,e.z);e.inv=1;part(26,e.x,e.y+1.2,e.z,{v:5,c:[.10,.01,.03],s:.16,gr:-1,life:.8});}if(e.tm<.4)e.dz=e.tm/.4;else if(e.did===1){e.did=2;e.hid=1;let bx=e.x,bz=e.z;for(let i=0;i<30;i++){const a=P.yaw+Math.PI+R(-1.9,1.9),r=R(4.5,8),x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;if(x>ARENA.x0&&x<ARENA.x1&&z>ARENA.z0&&z<ARENA.z1&&stand(x,z,2.3,.5,1.9)!==null){bx=x;bz=z;break;}}e.x=bx;e.z=bz;e.y=stand(bx,bz,2.6,.4,1.9)??2;}
      else if(e.tm>.75){e.hid=0;e.yaw=Math.atan2(dx,dz);e.dz=Math.max(0,1-(e.tm-.75)/.35);if(e.did===2){e.did=3;sfx('tele',e.x,e.z);part(20,e.x,e.y+1.2,e.z,{v:4,c:[.4,.01,.04],em:1,s:.1,gr:-1,life:.6});}}if(e.tm>1.12){e.dz=0;e.inv=0;act(e,R()<.6?'lunge':'fan');}break;
    case'lunge':if(e.tm<.38){face();e.frame='a0';e.lx=dx/d;e.lz=dz/d;}else if(e.tm<.95){e.frame='o1';const h=go(e,e.lx,e.lz,dt,15);part(1,e.x,e.y+1,e.z,{v:1,c:[.35,.01,.04],s:.18,gr:0,life:.35});if(d<1.7&&!e.did){e.did=1;strike(e,2.2,e.d.dmg*1.15);}if(h||e.did)e.tm=Math.max(e.tm,.95);}else{e.frame='p';if(e.tm>1.5)act(e,'glide');}break;
    case'pillars':face();e.frame='o';if(e.n<(rage<.5?9:6)&&e.tm>.35+e.n*.24){e.n++;const l=e.n%2;pillar(P.x+(l?P.vx*.55:R(-2.6,2.6)),P.z+(l?P.vz*.55:R(-2.6,2.6)));}if(e.tm>2.9)act(e,'glide');break;
    case'summon':face();e.frame='o';if(!e.did&&e.tm>.5){e.did=1;sfx('drac',e.x,e.z);minions(rage<.5?5:3);speak(['“Children of the night. Feed.”','“Do you hear the music they make?”','“He is all yours, my darlings.”'][Math.floor(R(3))],2.2);}if(e.tm>1.4)act(e,'glide');break;
    case'fall':e.frame=e.tm<.4?'d0':'d1';e.dz=0;if(e.tm>1&&!e.did){e.did=1;speak('“You think this pretty face is what they were afraid of?”',3.6);}if(e.tm>1.6){G.shake=Math.max(G.shake,(e.tm-1.6)*.12);if(R()<dt*60)part(2,e.x+R(-1.5,1.5),2.1,e.z+R(-1.5,1.5),{v:1,c:[1.3,.05,.08],em:1,s:.08,up:4,gr:-3,life:.8});}
      if(e.tm>4){e.t='beast';e.d=FOE.beast;e.max=e.hp=e.d.hp*DIFF[D].boss;act(e,'roar');e.first=1;if(G.cp){G.cp.beast=1;toast('Checkpoint reached');}for(const o of[-1,1])IT.push({t:'flask',x:e.x+o*1.6,z:clamp(e.z+1,ARENA.z0,ARENA.z1),y:2,drop:1,hide:0,pop:.4});AU.boss=2;G.boss=2;$('bossname').textContent='Dracula, the Beast Unbound';part(90,e.x,e.y+1.5,e.z,{v:9,c:BLOOD,s:.13,up:3,life:1.2});decal('splat1',e.x,2,e.z,0,1,0,2.6,[.45,.01,.02,1]);lite(e.x,e.y+2,e.z,14,3,.3,.3,.7);if(d<4)hurt(8,e.x,e.z);}break;}
  }else{e.stun=Math.max(0,(e.stun||0)-dt);switch(e.act){
    case'roar':face();e.frame='r';if(!e.did){e.did=1;sfx('roar',e.x,e.z,1.5);}G.shake=Math.max(G.shake,.18*(1-e.tm/1.9));if(e.tm>1.7){e.inv=0;if(e.first){e.first=0;minions(3);}act(e,'hunt');}break;
    case'hunt':e.frame=null;face();if(!e.did){e.did=1;e.dur=R(1,2.2)*(D>1?.7:1);}{const c=e.los!==false&&d>1?[dx,dz]:[dx,dz];if(d>2.1)go(e,c[0],c[1],dt,e.d.sp*(rage<.4?1.25:1));}if(R()<dt*1.7)sfx('step',e.x,e.z,2);
      if(d<2.7&&e.tm>.35)act(e,'swipe');else if(e.tm>e.dur){const r=R();act(e,r<.32?'charge':r<.58?'leap':r<.82?'volley':r<.92&&rage<.7?'summon':'pillars');}break;
    case'swipe':face();e.frame=e.tm<.36?'a0':'a1';if(e.tm<.36)go(e,dx,dz,dt,3);if(e.tm>.38&&!e.did){e.did=1;strike(e,3.2,e.d.dmg);G.shake=Math.max(G.shake,.1);}if(e.tm>.85)act(e,rage<.4&&R()<.5?'swipe':'hunt');break;
    case'volley':face();e.frame=(e.tm%.5)<.24?'a0':'a1';if(e.tm>.4+e.n*.5&&e.n<(rage<.4?4:3)){fan(e,e.n%2?6:7,.17,13,12);e.n++;}if(e.tm>.7+(rage<.4?4:3)*.5)act(e,'hunt');break;
    case'charge':if(e.tm<.75){face();e.frame='r';if(!e.did){e.did=1;sfx('roar',e.x,e.z,.7);}e.lx=dx/d;e.lz=dz/d;}else if(e.act2!==2&&e.tm<2.3){e.frame=null;e.ph+=dt*2.2;const h=go(e,e.lx,e.lz,dt,17);if(R()<dt*50)part(1,e.x,e.y+.2,e.z,{v:1.5,c:[.3,.28,.28],s:.2,up:1,life:.5});if(d<2&&e.did===1){e.did=2;hurt(e.d.dmg*1.2,e.x,e.z);P.vx+=e.lx*9;P.vz+=e.lz*9;}if(h&&e.tm>.9){e.stun=1.7;sfx('slam',e.x,e.z);G.shake=.4;act(e,'dazed');part(24,e.x+e.lx,e.y+1.5,e.z+e.lz,{v:4,c:[.4,.38,.4],s:.12,life:.9});}}else act(e,'hunt');break;
    case'dazed':e.frame='p';if(!e.did){e.did=1;if(!G.hint1){G.hint1=1;toast('He is stunned: hit him now for extra damage');}}if(e.tm>1.7)act(e,'hunt');break;
    case'leap':if(e.tm<.5){face();e.frame='d0';e.tx=clamp(P.x,ARENA.x0+1.5,ARENA.x1-1.5);e.tz=clamp(P.z,ARENA.z0+1.5,ARENA.z1-1.5);e.sx=e.x;e.sz=e.z;e.sy=e.y;}else if(e.tm<1.35){if(!e.leap){e.leap=1;sfx('tele',e.x,e.z);}const t=(e.tm-.5)/.85;e.frame='r';const nx=lerp(e.sx,e.tx,t),nz=lerp(e.sz,e.tz,t);if(stand(nx,nz,2.6,.6,1)!==null){e.x=nx;e.z=nz;}e.y=lerp(e.sy,2,t)+Math.sin(t*Math.PI)*4.6;}
      else{if(e.leap){e.leap=0;e.y=2;sfx('slam',e.x,e.z,1.4);G.shake=.55;RINGS.push({x:e.x,y:2.06,z:e.z,r:.6,hit:0});if(rage<.5)RINGS.push({x:e.x,y:2.06,z:e.z,r:-3.4,hit:0});if(!G.hint2){G.hint2=1;toast('Jump over the shockwave');}part(40,e.x,2.2,e.z,{v:7,c:[.45,.42,.44],s:.13,up:2,life:.8});if(d<2.6)hurt(22,e.x,e.z);decal('scorch',e.x,2,e.z,0,1,0,2,[.04,.02,.02,1]);}e.frame='d1';if(e.tm>1.8)act(e,'hunt');}break;
    case'pillars':face();e.frame='r';if(e.n<11&&e.tm>.3+e.n*.17){e.n++;pillar(P.x+(e.n%2?P.vx*.6:R(-3,3)),P.z+(e.n%2?P.vz*.6:R(-3,3)));}if(e.tm>2.7)act(e,'hunt');break;
    case'summon':face();e.frame='r';if(!e.did&&e.tm>.4){e.did=1;sfx('roar',e.x,e.z,.8);minions(4);}if(e.tm>1.2)act(e,'hunt');break;
    case'die':e.frame=e.tm<.5?'d0':'d1';G.dawn=clamp((e.tm-1.2)/3,0,1);if(e.tm>1.4&&!e.did){e.did=1;speak('“The sun… I had forgotten… the colour of it.”',4.2);}if(e.tm>2.2){e.dz=(e.tm-2.2)/3.2;if(R()<dt*90)part(2,e.x+R(-1.3,1.3),e.y+R(.2,2.4),e.z+R(-1,1),{v:1,c:EMBER,em:1,s:.07,up:2,gr:-2,life:1.4});if(R()<dt*5)sfx('ash',e.x,e.z);}if(e.tm>5.4){e.gone=1;ASH.push({x:e.x,y:e.y,z:e.z,k:2.2});B=null;setTimeout(()=>{if(G.mode==='play'){cleared();win_();}},1500);}break;}}
  if(e.act==='die'||e.act==='fall')for(const o of E)if(o.minion&&o.hp>0){o.hp=0;kill(o);}
}
function bossDown(e){e.hp=0;if(e.d.down)return e.d.down(e);e.inv=1;e.leap=0;e.hid=0;e.dz=0;if(G.endless){act(e,'end');e.stun=0;e.y=W.fl[cellAt(e.x,e.z)];sfx(e.t==='drac'?'drac':'roar',e.x,e.z,1.4);G.stats.kills++;endlessKill(e);PR=PR.filter(p=>p.me);PILL=[];RINGS=[];$('bossbar').hidden=true;return;}if(e.t==='drac'){act(e,'fall');sfx('drac',e.x,e.z,1.5);}else{act(e,'die');e.stun=0;e.y=W.fl[cellAt(e.x,e.z)];sfx('roar',e.x,e.z,1.4);AU.playing=false;sfx('bell');PR=PR.filter(p=>p.me);G.god=1;G.stats.kills++;$('bossbar').hidden=true;}PILL=[];RINGS=[];}
function pillar(x,z){x=clamp(x,ARENA.x0,ARENA.x1);z=clamp(z,ARENA.z0,ARENA.z1);PILL.push({x,z,y:stand(x,z,2.4,.1,.5)??2,t:0});sfx('warn',x,z);}
function hazards(dt){for(const p of PILL){p.t+=dt;if(p.t>.95&&!p.hit){p.hit=1;sfx('geyser',p.x,p.z);part(46,p.x,p.y+.2,p.z,{v:1.7,c:BLOOD,em:0,s:.15,up:9,life:1.1,gr:14});part(12,p.x,p.y+.3,p.z,{v:1.2,c:[1.4,.1,.1],em:1,s:.09,up:8,life:.8,gr:12});lite(p.x,p.y+1,p.z,6,2.4,.2,.2,.4);decal('splat'+Math.floor(R(3)),p.x,p.y,p.z,0,1,0,1,[.42,.01,.02,1]);if(Math.hypot(P.x-p.x,P.z-p.z)<1.25)hurt(20,p.x,p.z);}}PILL=PILL.filter(p=>p.t<1.2);
  for(const r of RINGS){r.r+=dt*10.5;if(r.r>0&&!r.hit){const d=Math.hypot(P.x-r.x,P.z-r.z);if(Math.abs(d-r.r)<.55&&P.y<r.y+.38){r.hit=1;hurt(20,r.x,r.z);P.vy=4;}}if(r.r>0&&R()<dt*60){const a=R(TAU);part(1,r.x+Math.sin(a)*r.r,r.y+.1,r.z+Math.cos(a)*r.r,{v:.5,c:[1.4,.12,.1],em:1,s:.09,up:2.4,life:.5});}}RINGS=RINGS.filter(r=>r.r<17);
  for(const k of KEGS){if(k.fuse>0){k.fuse-=dt;if(k.fuse<=0)boom(k);}}KEGS=KEGS.filter(k=>!k.gone);}
// ---- projectiles, items, doors ----
const SHOT={blood:[1,.05,.06],wave:[.8,.12,.1],acid:[.15,1,.35],dust:[.75,.25,.18],rock:[.32,.31,.30]};
function shots(dt){for(const s of PR){s.t+=dt;if(s.g)s.vy-=s.g*dt;const sc=SHOT[s.k],se=s.k!=='rock';const v=Math.hypot(s.vx,s.vy,s.vz),L=v*dt;if(s.k==='vial')s.vy-=13*dt;if(s.k==='stake')s.vy-=1.5*dt;const dx=s.vx/v,dy=s.vy/v,dz=s.vz/v;let w=trace(s.x,s.y,s.z,dx,dy,dz,L);const wall=w<L-1e-6,n=[HIT.nx,HIT.ny,HIT.nz],bx=HIT.box,sky=HIT.sky;
    if(s.me){const h=entRay(s.x,s.y,s.z,dx,dy,dz,w+.05);if(h){s.gone=1;const x=s.x+dx*h.t,y=s.y+dy*h.t,z=s.z+dz*h.t;if(s.k==='vial')splash(x,y,z);else if(h.e.d){if(h.e.d.metal)part(4,x,y,z,{v:4,c:SPARK,em:1,s:.04,life:.3});else blood(x,y,z,4,-dx,-dz);zap(h.e,s.dmg,dx,dz,'bolt');}else{h.e.hp-=s.dmg;if(h.e.hp<=0&&!h.e.fuse)h.e.fuse=.05;}continue;}}
    else{const px=P.x-s.x,pz=P.z-s.z,t=clamp(px*dx+pz*dz,0,w),d=Math.hypot(px-dx*t,pz-dz*t),y=s.y+dy*t;if(d<(s.k==='wave'?.75:.5)&&y>P.y-.15&&y<P.y+1.8){s.gone=1;hurt(s.dmg,s.x-dx*3,s.z-dz*3);part(10,s.x+dx*t,y,s.z+dz*t,{v:3,c:sc,em:se,s:.06,life:.4});sfx(se?'splash':'thunk',s.x,s.z);continue;}
      if(R()<dt*45)part(1,s.x,s.y,s.z,{v:.6,c:sc,em:se,s:.06,gr:2,life:.45});}
    s.x+=dx*w;s.y+=dy*w;s.z+=dz*w;
    if(wall&&!sky){s.gone=1;if(s.k==='vial')splash(s.x-dx*.1,s.y-dy*.1,s.z-dz*.1);else if(s.k==='stake'){sfx('thunk',s.x,s.z);part(4,s.x,s.y,s.z,{v:2,c:[.4,.28,.15],s:.04,life:.4});if(bx&&bx.dyn)secret(bx);else{ST.push({x:s.x-dx*.12,y:s.y-dy*.12,z:s.z-dz*.12,yaw:Math.atan2(dx,dz),pitch:Math.asin(dy)});if(ST.length>40)ST.shift();}}
      else{sfx(se?'splash':'thunk',s.x,s.z,.6);part(se?10:18,s.x+n[0]*.1,s.y+n[1]*.1,s.z+n[2]*.1,{v:3,c:sc,em:se,s:.07,life:.5});if(se&&s.k!=='dust')decal('splat'+Math.floor(R(3)),s.x,s.y,s.z,...n,R(.3,.5),s.k==='acid'?[.05,.32,.08,1]:[.45,.01,.02,1]);}}
    if(s.t>5||sky)s.gone=1;}PR=PR.filter(s=>!s.gone);}
let ST=[];
function splash(x,y,z){sfx('holy',x,z,1.2);part(60,x,y+.1,z,{v:7,c:HOLY,em:1,s:.08,up:2,life:.8});lite(x,y+.6,z,9,.9,1.8,3,.7);const k=cellAt(x,z);if(k>=0)HOLYF.push({x,y:(W.fl[k]||0)+.03,z,t:0});blast(x,y+.1,z,4,105,true);}
let HOLYF=[];
function itemsTick(dt){for(const i of IT){if(i.hide>0){i.hide-=dt;if(i.hide<=0)sfx('pick',i.x,i.z,.4);continue;}if(i.pop>0)i.pop-=dt;const dx=P.x-i.x,dz=P.z-i.z;if(P.dead||dx*dx+dz*dz>(i.t==='rkey'||i.t==='tnt'?2.2:1.05)||Math.abs(P.y-i.y)>1.7)continue;const d=ITEMS[i.t];if(!d[1](P))continue;toast(d[0]);sfx({skey:'key',rkey:'key',mkey:'key',tnt:'key',relic:'relic',armor:'relic',shotgun:'weap',crossbow:'weap'}[i.t]||'pick');G.tint=[.75,.6,.25,.16];if(i.respawn)i.hide=i.respawn;else{i.gone=1;if(i.id!==undefined){G.taken[i.id]=1;G.stats.items++;}}
    if(i.t==='skey'||i.t==='shotgun'&&W.id==='hollow')checkpoint();if(i.t==='rkey'){wave('ruby1');wave('ruby2');checkpoint();speak('A bell tolls above you.',3);sfx('bell');}
    if(i.t==='mkey'){wave('corn');checkpoint();speak('The corn has stopped moving. Then it starts again, all around you.',3.6);}if(i.t==='tnt'){wave('fuse');wave('fuse2');checkpoint();speak('Something heavy shifts its weight in the dark.',3.4);sfx('grafton');}}IT=IT.filter(i=>!i.gone);}
let lockMsg=0;
function doorsTick(dt){lockMsg-=dt;for(const d of W.doors){const b=d.b,px=Math.max(b.x0-P.x,0,P.x-b.x1),pz=Math.max(b.z0-P.z,0,P.z-b.z1),q=Math.hypot(px,pz),near=q<1.7&&!P.dead;
    if(near&&d.lock!=='secret'&&!d.stay){if(!d.un&&!d.sealed){let ok=false,m='Barred. Nobody leaves tonight.';if(!d.bar)if(d.lock==='silver'){ok=P.keys.silver;m='Locked. The lock is silver.';}else if(d.lock==='ruby'){ok=P.keys.ruby;m='Sealed. A ruby lock glares back.';}else if(d.lock==='back'){ok=P.x>d.x;m='Barred from the other side.';}else if(d.lock==='mine'){ok=P.keys.silver;m='Padlocked. The key is on some farmhand, somewhere in the corn.';}else if(d.lock==='rock'){ok=P.keys.ruby;m='A rockfall. The mine would have something for this.';}
        else if(d.lock==='seal'){const n=E.filter(e=>e.hp>0&&!e.minion&&!e.wave&&W.zone[cellAt(e.x,e.z)]===Z.chapel).length;ok=n===0;m=`The seal drinks from the living. ${n} left in the chapel.`;}
        if(ok&&d.lock==='rock'){if(!d.fuse){d.fuse=2.4;toast('Fuse lit. Get back!');sfx('fuse',d.x,d.z);}}
        else if(ok){d.un=true;if(d.lock!=='back')toast({mine:'The padlock drops open',silver:'The silver key turns',ruby:'The ruby key burns away',seal:'The seal breaks'}[d.lock]);if(d.lock==='seal'||d.lock==='ruby'||d.lock==='mine')checkpoint(d.lock==='seal');}else if(q<1&&lockMsg<0){lockMsg=1.6;toast(m);sfx('locked');}}
      if(d.un){if(!d.want)sfx('door',d.x,d.z);d.want=1;d.hold=2.5;}}
    if(d.fuse>0){d.fuse-=dt;if(R()<dt*60)part(1,d.x+R(-.2,.2),d.y+.5,d.z+1,{v:1.5,c:SPARK,em:1,s:.05,up:1.5,life:.4});if(d.fuse<=0)blow(d);}
    if(d.want&&!d.stay){d.hold-=dt;let clear=q>.9;for(const e of E)if(e.hp>0&&Math.abs(e.x-d.x)<(b.x1-b.x0)/2+.9&&Math.abs(e.z-d.z)<(b.z1-b.z0)/2+.9)clear=false;if(d.hold<=0&&clear){d.want=0;sfx('door',d.x,d.z,.6);}}
    d.open=clamp(d.open+(d.want?dt*1.25:-dt*1.5),0,1);b.off=doorOff(d);}}
function blow(d){const b=d.b;d.un=true;d.open=d.want=1;d.stay=1;b.off=60;P.keys.ruby=false;sfx('boom',d.x,d.z,1.6);G.shake=.6;for(let x=b.x0+1;x<b.x1;x+=1.6){part(26,x,d.y+1.2,d.z,{v:9,c:[.30,.28,.26],s:.2,up:4,life:1.5});part(12,x,d.y+1,d.z,{v:8,c:EMBER,em:1,s:.12,up:3,life:.9});part(8,x,d.y+1,d.z,{v:3,c:SMOKE,s:.5,up:2,gr:-1,life:2});decal('scorch',x,d.y,d.z,0,1,0,1.6,[.03,.025,.025,1]);}lite(d.x,d.y+2,d.z,16,3.6,1.9,.6,.6);G.fl={x:d.x,y:d.y+1.4,z:d.z,t:.25,s:4};const q=Math.hypot(P.x-clamp(P.x,b.x0,b.x1),P.z-d.z);if(q<3)hurt(14,d.x,d.z);toast('The way up is clear');checkpoint(true);}
// ---- doorways between levels, and the stationmaster ----
function exitsTick(){for(const e of W.exits){if(e.win&&!G.exit||P.dead||Math.hypot(P.x-e.x,P.z-e.z)>e.r)continue;if(e.win){cleared();win_();return;}sfx('tele');G.kit=kitOf(P);travel(e.to,G.diff);return;}
  const t=W.talk;if(t&&!G.talked&&Math.hypot(P.x-t.x,P.z-t.z)<4.5)talk();}
function talk(){const c=SAVE.cleared,L=[c.castle?'“The Count, dead? There will be delays on the Castle line.”':'“The Castle line runs only at night. It is always night. He is expecting you.”','“Dead Holler is quiet for now. The train still stops there, if you miss it.”','“The boarded lines? Track is still being laid. Come back.”','“Mind the gap. Mind everything, in fact.”'];speak(L[(G.talked||0)%L.length],4.2);G.talked=(G.talked||0)+1;sfx('chief',W.talk.x,W.talk.z);}
function use(){if(W.talk&&Math.hypot(P.x-W.talk.x,P.z-W.talk.z)<3.2){talk();return;}const[dx,dy,dz]=eyeRay(0),t=trace(P.x,P.y+1.4,P.z,dx,0,dz,2.4);if(HIT.box&&HIT.box.dyn){if(!secret(HIT.box)){const d=W.doors.find(d=>d.b===HIT.box);if(d&&d.lock==='secret'&&!d.found)secret(d.b);}}else if(t<2.2)sfx('dry');}
// ---- player ----
const K={},IN={mx:0,my:0,fire:0,tx:0,ty:0,bot:null};
function player(dt){if(P.dead){P.dead+=dt;P.eye=Math.max(.35,P.eye-dt*2.2);P.vx=P.vz=0;if(P.dead>1.7&&G.mode==='play'){if(G.endless){endlessOver();return;}$('dhead').textContent=(W.def.dead||['You are drained'])[0];$('dtext').textContent=(W.def.dead||[0,'Another portrait for the long gallery.'])[1];G.mode='dead';show('dead');release();}return;}
  const s=.0021*G.sens;P.yaw-=IN.mx*s;P.pitch=clamp(P.pitch-IN.my*s,-1.35,1.35);IN.mx=IN.my=0;const tr=(K.ArrowLeft?1:0)-(K.ArrowRight?1:0);P.yaw+=tr*2.7*dt;
  let f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-IN.ty,r=(K.KeyD?1:0)-(K.KeyA?1:0)+IN.tx;if(IN.bot){f=IN.bot.f;r=IN.bot.r;}const l=Math.hypot(f,r);if(l>1){f/=l;r/=l;}const sp=K.ShiftLeft||K.ShiftRight?3.6:W.liq[cellAt(P.x,P.z)]===2&&P.y<W.fl[cellAt(P.x,P.z)]+.1?4.6:6.9,sy=Math.sin(P.yaw),cy=Math.cos(P.yaw),wx=(sy*f-cy*r)*sp,wz=(cy*f+sy*r)*sp,a=1-Math.exp(-dt*(P.ground?13:4));P.vx+=(wx-P.vx)*a;P.vz+=(wz-P.vz)*a;
  if(K.Space&&P.ground){P.vy=5.4;P.ground=false;sfx('jump');}
  const n=Math.max(1,Math.ceil(Math.hypot(P.vx,P.vz)*dt/.15)),r0=.34,h=P.y;for(let i=0;i<n;i++){let g=stand(P.x+P.vx*dt/n,P.z,P.y,r0,1.62);if(g!==null&&!pblock(P.x+P.vx*dt/n,P.z))P.x+=P.vx*dt/n;else P.vx*=.2;g=stand(P.x,P.z+P.vz*dt/n,P.y,r0,1.62);if(g!==null&&!pblock(P.x,P.z+P.vz*dt/n))P.z+=P.vz*dt/n;else P.vz*=.2;}
  const g=stand(P.x,P.z,P.y,r0,.5)??P.y;if(P.ground&&P.y-g<.65&&P.vy<=0)P.y=g;else{P.vy-=14*dt;P.y+=P.vy*dt;const c=W.ce[cellAt(P.x,P.z)];if(!W.sky[cellAt(P.x,P.z)]&&P.y+1.7>c&&P.vy>0)P.vy=0;if(P.y<=g){P.y=g;if(P.vy<-6)sfx('step');P.vy=0;P.ground=true;}else P.ground=P.y-g<.02;}
  P.lag=(P.lag||0)+(h-P.y);P.lag*=Math.exp(-dt*12);if(!P.ground)P.lag*=.8;
  const v=Math.hypot(P.vx,P.vz);if(P.ground&&v>1){const o=Math.floor(P.bob/Math.PI);P.bob+=dt*v*1.55;if(Math.floor(P.bob/Math.PI)!==o)sfx('step',undefined,undefined,.5);}P.bobA=lerp(P.bobA||0,P.ground?clamp(v/6.9,0,1):0,1-Math.exp(-dt*9));
  const k=cellAt(P.x,P.z);if(W.liq[k]===1&&P.y<W.fl[k]+.1){P.burn=(P.burn||0)+dt;if(P.burn>.5){P.burn=0;hurt(6);toast('The blood burns');}}
  P.cool-=dt;P.vcd=(P.vcd||0)-dt;P.kick*=Math.exp(-dt*9);P.mz=Math.max(0,(P.mz||0)-dt);if(P.stab>0){P.stab-=dt;if(P.stab<=0){const e=hitscan(42,.02,2.3,'stake');if(e)sfx('stab');}}
  if(P.evt){for(const q of P.evt){q[0]-=dt;if(q[0]<=0&&!q[2]){q[2]=1;sfx(q[1]);}}}if(P.anim.length){P.anim[0][1]-=dt;if(P.anim[0][1]<=0)P.anim.shift();}
  if(P.next>=0){P.sw+=dt*6.5;if(P.sw>=1){P.wep=P.next;P.next=-1;P.anim=[];P.evt=null;P.cool=Math.min(P.cool,.1);hud();}}else P.sw=Math.max(0,P.sw-dt*6.5);
  if(IN.fire||(IN.bot&&IN.bot.fire))fire();
  if(P.hp>100)P.hp=Math.max(100,P.hp-dt*.7);
  const z=W.zone[k];if(z&&z!==G.zone){if(G.zone&&!G.endless&&!G.named?.[z]&&z!==Z.stairs&&z!==Z.secret){say(ZNAME[z]);(G.named=G.named||{})[z]=1;}G.zone=z;}
  const bs=W.def.boss;if(bs&&!G.endless&&!G.boss&&bs.at()){G.boss=1;bs.start();}
  // mark the map
  G.mapT=(G.mapT||0)-dt;if(G.mapT<0){G.mapT=.12;for(let i=-6;i<=6;i++){const y=P.yaw+i*.13,dx=Math.sin(y),dz=Math.cos(y),t=trace(P.x,P.y+1.5,P.z,dx,0,dz,34);for(let q=0;q<t;q+=1){const c=cellAt(P.x+dx*q,P.z+dz*q);if(c>=0)SEEN[c]=1;}}}
}
function pblock(x,z){for(const e of E){if(e.hp<=0||e.wave||e.rise||e.d.fly||e.hid||e.leap)continue;const d=Math.hypot(e.x-x,e.z-z),m=e.d.r+.32;if(d<m&&d<Math.hypot(e.x-P.x,e.z-P.z)&&Math.abs(e.y-P.y)<1.8)return true;}for(const k of KEGS)if(Math.hypot(k.x-x,k.z-z)<.68&&Math.hypot(k.x-x,k.z-z)<Math.hypot(k.x-P.x,k.z-P.z)&&P.y<k.y+.9)return true;return false;}
// ---- step ----
function step(dt){G.time+=dt;if(G.mode!=='play'){partTick(dt);return;}G.stats.time+=dt;G.ffT-=dt;if(G.ffT<0){G.ffT=.25;flood(FF,false);flood(NF,true);}
  player(dt);if(G.mode!=='play')return;foes(dt);shots(dt);hazards(dt);if(G.endless&&!P.dead)endlessTick(dt);itemsTick(dt);doorsTick(dt);if(!G.endless){exitsTick();if(G.mode!=='play')return;}partTick(dt);G.shake*=Math.exp(-dt*5);G.tint[3]*=Math.exp(-dt*4);if(subT>0){subT-=dt;if(subT<=0)$('sub').textContent='';}
  P.ouch=Math.max(0,P.ouch-dt);P.grin=Math.max(0,P.grin-dt);P.lookT=Math.max(0,(P.lookT||0)-dt);P.ft-=dt;if(P.ft<0){P.ft=R(.6,1.6);P.face=Math.floor(R(3));}}
function partTick(dt){for(const p of PT){p.t+=dt;if(p.dead)continue;p.vy-=p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.gr>0){const k=cellAt(p.x,p.z);if(k<0||W.solid[k]){p.vx=p.vz=0;p.x-=p.vx*dt;}else if(p.y<W.fl[k]+.03){p.y=W.fl[k]+.03;p.vy*=-.25;p.vx*=.4;p.vz*=.4;if(p.st&&R()<.12){decal('splat'+Math.floor(R(3)),p.x,W.fl[k],p.z,0,1,0,R(.1,.24),[.4,.01,.02,1]);p.t=9;}}}}PT=PT.filter(p=>p.t<p.m);
  for(const l of DL)l.t+=dt;DL=DL.filter(l=>l.t<l.m);for(const h of HOLYF)h.t+=dt;HOLYF=HOLYF.filter(h=>h.t<1.4);if(G.fl){G.fl.t-=dt;if(G.fl.t<=0)G.fl=null;}}
// ---- draw ----
// Weights of the animation frames a creature shows now. Poses blend into each other; the walk cycle runs underneath.
function pose(e,m,dt){const n=m.nf,t=e.pw||(e.pw=new Float32Array(n+1)),fresh=e.pf===undefined;let goal=e.frame&&m.fi[e.frame]!==undefined?m.fi[e.frame]:n,rate=17;
  if(e.frame!==e.pf){if(e.frame==='a1'&&m.fi.am!==undefined)e.via=.05;e.pf=e.frame;}if(e.via>0){e.via-=dt;goal=m.fi.am;rate=40;}else if(e.frame==='a1')rate=30;else if(e.frame&&e.frame[0]==='d')rate=e.d.boss?5:13;else if(e.d.boss)rate=11;
  if(fresh){t.fill(0);t[goal]=1;}const k=1-Math.exp(-dt*rate);for(let i=0;i<=n;i++)t[i]+=((i===goal?1:0)-t[i])*k;
  const c=[];for(let i=0;i<n;i++)if(t[i]>.02)c.push([i,t[i]]);if(t[n]>.02){const w=m.walk||1,q=((e.st==='idle'&&!e.d.fly?.02:e.ph%1)+1)%1*w,a=Math.floor(q)%w,f=q-Math.floor(q);c.push([m.fi['w'+a],t[n]*(1-f)],[m.fi['w'+(a+1)%w],t[n]*f]);}
  c.sort((a,b)=>b[1]-a[1]);c.length=Math.min(4,c.length);let q=0;for(const x of c)q+=x[1];e.mf=c.map(x=>x[0]);e.mw=c.map(x=>x[1]/q);}
const PNAME={};const pname=s=>PNAME[s]||(PNAME[s]=MD[s]?s:s.replace(/\d$/,''));
const HELD={m:'',w:null,x:0,y:0,yaw:0,pitch:0};
const HANIM={stake0:['w_stake',0],stake1:['w_stake',1],stake2:['w_stake',2],rev0:['w_rev',0],rev1:['w_rev',2],rev2:['w_rev',1],sg0:['w_sg',0],sg1:['w_sg',1],sg3:['w_sgo',1],sg2:['w_sgo',2],xb0:['w_xb',0],xb1:['w_xbo',0]},HFROM={w_sgo:0,w_xb:1};
function held(dt){const an=P.anim.length?P.anim[0][0]:['stake0','rev0','sg0','xb0'][P.wep],[mn,fr]=HANIM[an],m=MD[mn],H=HELD;if(H.m!==mn){H.m=mn;H.w=new Float32Array(4);H.w[HFROM[mn]??fr]=1;}
  const k=1-Math.exp(-dt*(an==='rev1'||an==='sg1'?70:an[0]==='s'&&an[1]==='g'?13:an[0]==='x'?22:26));for(let i=0;i<m.nf;i++)H.w[i]+=((i===fr?1:0)-H.w[i])*k;
  const b=P.bobA||0,dy=wrap(P.yaw-(H.ly??P.yaw)),dp=P.pitch-(H.lp??P.pitch);H.ly=P.yaw;H.lp=P.pitch;const q=1-Math.exp(-dt*10);H.yaw+=(clamp(dy*2.2,-.09,.09)-H.yaw)*q;H.pitch+=(clamp(-dp*2,-.07,.07)-H.pitch)*q;
  const y=-Math.abs(Math.cos(P.bob))*.016*b-P.sw*.42-P.kick*.012+clamp((P.lag||0)*-.05,-.03,.03);model(mn,Math.sin(P.bob)*.017*b,y,P.kick*.022,{f:[0,1,2,3].map(i=>i<m.nf?i:0),w:[...H.w],yaw:H.yaw,pitch:H.pitch+P.sw*-.5,roll:Math.sin(P.bob)*.012*b});return mn;}
let lastR=0;
function render(){const t=G.time;if(G.mode==='title'||G.mode==='load'){const a=t*.05;CAM.x=40+Math.sin(a)*7;CAM.z=81+Math.cos(a)*4.5;CAM.y=2.1+Math.sin(a*.7)*.6;CAM.yaw=Math.PI+Math.sin(a*.9)*.35-.12;CAM.pitch=.06;CAM.roll=0;}
  else{const b=P.bobA||0,s=G.shake;CAM.x=P.x+R(-s,s)*.12;CAM.z=P.z+R(-s,s)*.12;CAM.y=P.y+P.eye+(P.lag||0)+Math.sin(P.bob*2)*.035*b+R(-s,s)*.12;CAM.yaw=P.yaw+R(-s,s)*.02;CAM.pitch=clamp(P.pitch+P.kick*.02+R(-s,s)*.02,-1.45,1.45);const r=(P.vx*-Math.cos(P.yaw)+P.vz*Math.sin(P.yaw))/6.9;CAM.roll=lerp(CAM.roll,P.dead?.5:r*-.012,.2);}
  CAM.fov=1.1;const as=GLR.w/GLR.h;const M=camSetup(as);SB.n=FB.n=0;const L=[];const rdt=clamp(t-lastR,0,.1);lastR=t;const fw=Math.sin(CAM.yaw),fc=Math.cos(CAM.yaw),wide=CAM.t*as*1.12;const see=(x,z,r=2)=>{const dx=x-CAM.x,dz=z-CAM.z,f=dx*fw+dz*fc;return f>-r&&dx*dx+dz*dz<3600&&Math.abs(dz*fw-dx*fc)<Math.max(f,0)*wide+r+1.5;};
  for(const p of W.props){if(p.keg||!see(p.x,p.z,3))continue;const d2=(p.x-CAM.x)**2+(p.z-CAM.z)**2;if(p.s[0]==='c'&&p.s[1]==='o'&&d2<.45)continue;let mn=pname(p.s);const m=MD[mn];if(!m)continue;if(p.yaw===undefined)p.yaw=p.s==='scare'||p.s==='chand'||p.s.startsWith('cand')||p.s.startsWith('lant')||p.s==='chief'?0:hs(Math.floor(p.x*31+p.z*77))*TAU;
    let yaw=p.yaw,f,w;if(p.s==='chief'){const a=Math.atan2(P?P.x-p.x:0,P?P.z-p.z:1);p.yaw+=wrap(a-p.yaw)*Math.min(1,rdt*2.5);yaw=p.yaw;}if(m.nf>1){const q=(t*(p.s==='chief'?.35:1.7)+p.x*.37+p.z*.21)%1*m.nf,a=Math.floor(q),b=q-a;f=[a,(a+1)%m.nf,0,0];w=[1-b,b,0,0];}
    const k=p.k||(p.s==='torch'?1.15:p.s==='chand'?1.3:1.12);if(d2>400&&MD[mn+'_far'])mn+='_far';model(mn,p.x,p.s==='chand'?p.y-.2:p.y,p.z,{k,yaw,f,w});
    if(p.ang){for(const o of[-.55,.55])if(Math.cos(wrap(Math.atan2(CAM.x-p.x,CAM.z-p.z)-p.yaw))>.2)glow('glow',p.x+Math.sin(p.yaw)*2.25+Math.cos(p.yaw)*o,p.y+.92,p.z+Math.cos(p.yaw)*2.25-Math.sin(p.yaw)*o,1.1,.75,.62,.36);continue;}
    if(p.n){const f=.75+.12*Math.sin(t*11+p.x);if(p.s==='torch')glow('glow',p.x+Math.sin(yaw)*.21,p.y+.72,p.z+Math.cos(yaw)*.21,1.1,.55*f,.23*f,.06*f);else if(p.s==='lant')glow('glow',p.x+.18,p.y+1.81,p.z,1.1,.46*f,.25*f,.08*f);else if(p.s==='chief')glow('glow',p.x+Math.cos(yaw)*-.45+Math.sin(yaw)*.46,p.y+1.17,p.z+Math.sin(yaw)*.45+Math.cos(yaw)*.46,.8,.46*f,.25*f,.08*f);else if(p.s==='cand')glow('glow',p.x,p.y+1.9,p.z,1,.36*f,.18*f,.06*f);else glow('glow',p.x,p.y+.35,p.z,2.1,.34*f,.18*f,.06*f);}}
  for(const f of W.flies){const a=t*.5+f[3],b=Math.sin(t*1.7+f[3]*7);if(b<.25||!see(f[0],f[2],0)||(f[0]-CAM.x)**2+(f[2]-CAM.z)**2>900)continue;const x=f[0]+Math.sin(a)*.9,y=f[1]+Math.sin(a*1.7)*.3,z=f[2]+Math.cos(a*.8)*.9;dot3(x,y,z,.045,.9*b,1.1*b,.25*b,1);glow('glow',x,y,z,.35,.16*b,.20*b,.04*b);}
  for(const x of W.exits)if(x.win&&G.exit&&see(x.x,x.z)){glow('glow',x.x,3.2,x.z-1.4,1.8+.2*Math.sin(t*3),.5,.34,.12);flat('ring',x.x,W.fl[cellAt(x.x,x.z)]+.03,x.z,1.2+.12*Math.sin(t*3),.9,.6,.2,0,t);}
  for(const k of KEGS)if(see(k.x,k.z)){model('keg',k.x,k.y,k.z,{k:1,yaw:k.id*2.1,add:k.fuse?.9:0});flat('blob',k.x,k.y+.012,k.z,.55,0,0,0,.7);}
  for(const a of ASH)if(see(a.x,a.z))model('ash',a.x,a.y,a.z,{k:.95*a.k,yaw:a.x*5});
  for(const s of ST)if(see(s.x,s.z))model('bolt',s.x,s.y,s.z,{k:.7,yaw:s.yaw,pitch:s.pitch});
  for(const i of IT){if(i.hide>0||!see(i.x,i.z))continue;const y=i.y+.12+Math.sin(t*2.6+i.x)*.05+(i.pop>0?Math.sin(i.pop/.4*Math.PI)*.5:0);model(i.t,i.x,y,i.z,{k:(IK[i.t]||1)*1.05,yaw:t*1.5+i.x,add:.16+.10*Math.sin(t*4+i.z)});flat('blob',i.x,i.y+.012,i.z,.32,0,0,0,.6);if(i.t.endsWith('key')||i.t==='tnt'||i.t==='relic'||i.t==='shotgun'||i.t==='crossbow')glow('glow',i.x,y+.4,i.z,1,.28,i.t==='skey'?.32:.14,i.t==='skey'?.45:.06);}
  for(const e of E){if(e.wave||e.hid||(e.rise&&e.st==='idle')||!see(e.x,e.z,3))continue;const m=MD[e.d.spr||e.t];pose(e,m,rdt);e.ry=e.ry===undefined?e.yaw:e.ry+wrap(e.yaw-e.ry)*(1-Math.exp(-rdt*14));let y=e.y,roll=0,pitch=0;if(e.up<1)y-=(1-e.up)*e.d.h;if(e.t==='drac'&&e.act==='glide')y+=.08+.05*Math.sin(t*3);const f=e.flash>0;
    {const vx=(e.x-(e.lx_??e.x))/Math.max(rdt,.008),vz=(e.z-(e.lz_??e.z))/Math.max(rdt,.008);e.lx_=e.x;e.lz_=e.z;const q=1-Math.exp(-rdt*6),c=Math.cos(e.ry),n=Math.sin(e.ry);if(rdt>0){e.bs=(e.bs||0)+(clamp(vx*c-vz*n,-6,6)-(e.bs||0))*q;e.bf=(e.bf||0)+(clamp(vx*n+vz*c,-6,9)-(e.bf||0))*q;}const fly=e.d.fly||e.t==='moth',l=e.st==='dead'?0:fly?.05:e.d.metal||e.d.big?.008:.016;roll=-(e.bs||0)*l*(fly?1.2:.8);pitch=-(e.bf||0)*l*(fly&&e.frame!=='v'?.8:fly?0:1);}
    model(e.d.spr||e.t,e.x,y,e.z,{k:e.d.k||1,yaw:e.ry,roll,pitch,f:e.mf,w:e.mw,r:f?2.2:1,g:f?1.4:1,b:f?1.4:1,add:f?.5:(e.inv&&e.act!=='intro'&&e.act!=='tele'?.2+.15*Math.sin(t*20):0),dz:e.dz});const fl=W.fl[cellAt(e.x,e.z)]??0;if(e.up>=1&&e.dz<.5)flat('blob',e.x,Math.max(fl,Math.min(e.y,fl+1))+.014,e.z,e.d.r*(e.d.boss?2.3:1.7),0,0,0,e.d.fly||e.leap?.45:.8);
    if(e.t==='moth')mothGlow(e,L);else if(e.d.boss)L.push({x:e.x,y:e.y+1.4,z:e.z+.8,r:e.t==='beast'?6:5,c:e.t==='beast'?[.6,.34,.28]:[.6,.2,.24]});if(e.t==='flatwoods'&&e.up>=1&&e.st!=='dead'){const q=e.st==='atk'&&!e.fired?1:.25;glow('glow',e.x,e.y+.2,e.z,1.2,.05,.30+.3*q,.12);if(q===1){glow('glow',e.x,e.y+1.7,e.z,1,.15,.9,.3);L.push({x:e.x,y:e.y+1.6,z:e.z,r:4.5,c:[.2,1.3,.45]});}}if(e.t==='acolyte'&&e.st==='atk'&&!e.fired){glow('glow',e.x,e.y+2,e.z,.8,.9,.08,.05);L.push({x:e.x,y:e.y+2,z:e.z,r:4.5,c:[1.4,.15,.1]});}}
  for(const s of PR){const yaw=Math.atan2(s.vx,s.vz),pitch=Math.atan2(s.vy,Math.hypot(s.vx,s.vz));if(s.k==='stake')model('bolt',s.x,s.y,s.z,{k:.7,yaw,pitch});else if(s.k==='vial'){model('vial',s.x,s.y-.1,s.z,{k:.8,yaw,pitch:-s.t*13});glow('glow',s.x,s.y,s.z,.6,.1,.3,.55);L.push({x:s.x,y:s.y,z:s.z,r:4,c:[.3,.7,1.2]});}
    else if(s.k==='wave'){model('wave',s.x,s.y-.1,s.z,{k:1.15,yaw,pitch,roll:Math.sin(t*22+s.yaw*9)*.12});glow('glow',s.x,s.y,s.z,1.2,.5,.06,.04);L.push({x:s.x,y:s.y,z:s.z,r:4,c:[1.3,.2,.12]});}
    else if(s.k==='rock')model('rock',s.x,s.y,s.z,{k:1.25,yaw:yaw+s.t*2,pitch:-s.t*8});
    else if(s.k==='dust'){model('dust',s.x,s.y,s.z,{k:1.1,yaw:t*9+s.yaw*7,pitch:Math.sin(t*5)*.4});glow('glow',s.x,s.y,s.z,.6,.40,.07,.04);}
    else if(s.k==='acid'){model('acid',s.x,s.y,s.z,{k:1.1+.08*Math.sin(t*23),yaw,pitch,roll:t*7+s.yaw*9});glow('glow',s.x,s.y,s.z,.85,.07,.5,.16);L.push({x:s.x,y:s.y,z:s.z,r:3.6,c:[.1,.9,.3]});}
    else{model('blood',s.x,s.y,s.z,{k:1.25,yaw,pitch,roll:t*13+s.yaw*9});glow('glow',s.x,s.y,s.z,.8,.55,.05,.05);L.push({x:s.x,y:s.y,z:s.z,r:3.6,c:[.75,.07,.07]});}}
  for(const p of PT){const k=1-p.t/p.m;if(see(p.x,p.z))dot3(p.x,p.y,p.z,p.s*(p.gr<0&&!p.em?1.6-k:.4+.6*k),p.r,p.g,p.b,p.em);}
  for(const d of DC){if(!see(d.x,d.z))continue;const s=d.s,c=Math.cos(d.rot)*s,q=Math.sin(d.rot)*s;if(Math.abs(d.ny)>.5)flat(d.n,d.x,d.y,d.z,s,...d.c,d.rot);else{const tx=d.nz,tz=-d.nx;fxQuad(d.n,[d.x-tx*c+tx*q,d.y-q-c,d.z-tz*c+tz*q,d.x+tx*c+tx*q,d.y+q-c,d.z+tz*c+tz*q,d.x+tx*c-tx*q,d.y+q+c,d.z+tz*c-tz*q,d.x-tx*c-tx*q,d.y-q+c,d.z-tz*c-tz*q],...d.c);}}
  for(const p of PILL)if(!p.hit){const k=p.t/.95;flat('rune',p.x,p.y+.03,p.z,1.25*(.7+.3*k),.5+k*.8,.05,.06,0,t*2);L.push({x:p.x,y:p.y+.5,z:p.z,r:3.4,c:[1.2*k,.1,.1]});}
  for(const h of HOLYF){const k=1-h.t/1.4;flat('holy',h.x,h.y,h.z,3.2*(1-k*k*.5),.3*k,.7*k,1.2*k,0,h.t*.4);}
  for(const r of RINGS)if(r.r>0)flat('ring',r.x,r.y,r.z,r.r+.3,1.1,.10,.08,0,0);
  if(G.fl)glow('flash',G.fl.x,G.fl.y,G.fl.z,G.fl.s*(1.3-G.fl.t),1.6,.9,.35);
  for(const s of W.shafts)if(see(s.x,s.z,9)&&Math.hypot(s.x-CAM.x,s.z-CAM.z)<44)shaft(s,.055+(G.dawn?G.dawn*.25:0));
  // weapon
  let hm=null;if(G.mode==='title'){const o=MD.drac,b=.5+.5*Math.sin(t*.7),d=2.75,r=clamp(as*.52,0,1.05);model('drac',CAM.x+CAM.fx*d+CAM.rx*r,CAM.y-1.62+.03*Math.sin(t*1.1),CAM.z+CAM.fz*d+CAM.rz*r,{yaw:CAM.yaw+Math.PI-.12+.10*Math.sin(t*.45),f:[o.fi.o,o.fi.w0,0,0],w:[.86+.14*b,.14-.14*b,0,0]});L.push({x:CAM.x+CAM.fx*1.3-CAM.rx*.4,y:CAM.y+.7,z:CAM.z+CAM.fz*1.3-CAM.rz*.4,r:4.2,c:[1.5,1.05,.8]});L.push({x:CAM.x+CAM.fx*3.6+CAM.rx*1.9,y:CAM.y+.6,z:CAM.z+CAM.fz*3.6+CAM.rz*1.9,r:3.4,c:[1.2,.12,.14]});}
  if(G.mode!=='title'&&G.mode!=='load'&&!P.dead){hm=held(rdt);
    if(P.mz>0){const q=P.wep===2?1.15:.75,X=0,Y=P.wep===2?-.14:-.10;const d=.7,k=CAM.t*d;const wx=X,wy=Y;const cx=CAM.x+CAM.fx*d+CAM.R[0]*wx*k+CAM.U[0]*wy*k,cy=CAM.y+CAM.fy*d+CAM.R[1]*wx*k+CAM.U[1]*wy*k,cz=CAM.z+CAM.fz*d+CAM.R[2]*wx*k+CAM.U[2]*wy*k;glow('flash',cx,cy,cz,.17*q,1.7,1.1,.45);glow('glow',cx,cy,cz,.3*q,.5,.25,.08);}}
  for(const l of DL){const k=1-l.t/l.m;L.push({x:l.x,y:l.y,z:l.z,r:l.r,c:l.c.map(v=>v*k)});}
  if(P&&G.mode!=='title')L.push({x:P.x,y:P.y+1.5,z:P.z,r:5,c:[.10,.085,.075]});
  L.sort((a,b)=>Math.hypot(a.x-CAM.x,a.z-CAM.z)-a.r-(Math.hypot(b.x-CAM.x,b.z-CAM.z)-b.r));const dp=new Float32Array(32),dc=new Float32Array(24);L.slice(0,8).forEach((l,i)=>{dp.set([l.x,l.y,l.z,l.r],i*4);dc.set(l.c,i*3);});
  const low=P&&G.mode==='play'&&P.hp<26&&!P.dead?(.22+.10*Math.sin(t*5)):0;const tint=G.tint[3]>low?G.tint:[.4,0,0,low];
  drawFrame({M,held:hm,dp,dc,time:t,dawn:G.dawn,tint:P&&P.dead?[.3,0,0,.6]:tint,grit:G.grit});
  if(G.mapOn)drawMap();hud();}
// ---- HUD ----
let hs_='';function hud(force){if(!P||G.mode==='title')return;const w=WEP[P.wep],am=w.ammo?P[w.ammo]:'∞';const lv=P.hp>80?0:P.hp>60?1:P.hp>40?2:P.hp>20?3:4;const fc=P.dead?'dead':P.ouch>0?lv+'_p':P.grin>0?lv+'_g':lv+'_'+(P.lookT>0?(P.look<0?0:2):P.face);
  const s=[am,Math.ceil(P.hp),Math.ceil(P.armor),P.bul,P.she,P.sta,P.vial,P.wep,P.weps.join(''),!!P.keys.silver,!!P.keys.ruby,fc].join();if(s!==hs_||force){hs_=s;$('ammo').textContent=am;$('hp').textContent=Math.ceil(P.hp);$('arm').textContent=Math.ceil(P.armor);$('cbul').textContent=P.bul;$('cshe').textContent=P.she;$('csta').textContent=P.sta;$('cvial').textContent=P.vial;$('hp').parentElement.classList.toggle('low',P.hp<=25);$('wname').textContent=w.n;
    for(let i=0;i<4;i++){const e=$('w'+i);e.className=(P.weps[i]?'has':'')+(P.wep===i?' cur':'');}$('ksil').classList.toggle('on',!!P.keys.silver);$('krub').classList.toggle('on',!!P.keys.ruby);
    const f=FR['face_'+fc],c=$('face').getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,56,56);const ox=Math.round(28+f[4]*f[6]),oy=Math.round(28-(f[5]-.1)*f[6]-f[3]);c.drawImage(GLR.atlasImg,f[0],f[1],f[2],f[3],ox,oy,f[2],f[3]);}
  if(B){$('bossfill').style.width=(100*clamp(B.hp/B.max,0,1))+'%';}else if(!G.boss||G.mode!=='play')$('bossbar').hidden=true;}
function drawMap(){const c=$('map'),x=c.getContext('2d'),s=Math.floor(Math.min(c.width/GW,c.height/GH)),ox=(c.width-s*GW)/2,oy=(c.height-s*GH)/2;x.clearRect(0,0,c.width,c.height);const col=['','#3b4463','#5b4a52','#5d3b2b','#35504a','#5a5344','#4c3a62','#6e2330','#6b5a2b','#3c3f46','#45464f','#3d5136','#6e6428','#5c6472','#4a423c','#2f5a66','#4c4a3a','#5a4a5e','#5a463c'];for(let k=0;k<GW*GH;k++)if(SEEN[k]&&!W.solid[k]){x.fillStyle=W.liq[k]===1?'#a3121c':W.liq[k]?'#2c5f78':W.blk[k]?'#1c161f':col[W.zone[k]]||'#444';x.fillRect(ox+k%GW*s,oy+((k/GW)|0)*s,s-.5,s-.5);}
  for(const d of W.doors){if(!d.cells.some(k=>SEEN[k]||SEEN[k-1]||SEEN[k+1]||SEEN[k-GW]||SEEN[k+GW])||d.lock==='secret'&&!d.found)continue;x.fillStyle={silver:'#cfe0f5',ruby:'#ff3b46',mine:'#ffd060',rock:'#ff3b46',seal:'#ff3b46'}[d.lock]||'#c79a4a';for(const k of d.cells)x.fillRect(ox+k%GW*s,oy+((k/GW)|0)*s,s-.5,s-.5);}
  for(const i of IT)if((i.t.endsWith('key')||i.t==='tnt')&&SEEN[cellAt(i.x,i.z)]){x.fillStyle=i.t==='skey'?'#fff':'#ff5560';x.beginPath();x.arc(ox+i.x/C*s,oy+i.z/C*s,s*.4,0,TAU);x.fill();}
  x.save();x.translate(ox+P.x/C*s,oy+P.z/C*s);x.rotate(-P.yaw+Math.PI);x.fillStyle='#ffd98a';x.beginPath();x.moveTo(0,-s*.95);x.lineTo(s*.6,s*.7);x.lineTo(0,s*.35);x.lineTo(-s*.6,s*.7);x.fill();x.restore();
  const g=W.def.goal&&!G.endless&&W.def.goal();if(g){x.font='700 20px Grenze,Georgia,serif';x.textAlign='center';const w=Math.min(c.width-20,x.measureText(g).width+36);x.fillStyle='#0b070de6';x.fillRect(c.width/2-w/2,c.height-48,w,36);x.fillStyle='#ffd98a';x.fillText(g,c.width/2,c.height-23,c.width-40);}}
// ---- screens and input ----
function show(id){for(const s of['title','pause','dead','win','loading','over'])$(s).hidden=s!==id;$('game').classList.toggle('live',!id);document.body.classList.toggle('intitle',id==='title'||id==='loading');}
function release(){IN.fire=0;for(const k in K)K[k]=false;if(document.pointerLockElement)document.exitPointerLock();}
function grab(){if(TOUCH)return;try{const p=$('view').requestPointerLock();if(p&&p.catch)p.catch(()=>{G.free=1;});}catch(e){G.free=1;}}
const TRIP={hollow:'The road runs out up ahead',depot:'The train does not stop for long',castle:'The Castle line, calling at Bloodkeep only'};
async function travel(id,diff,cp,endless){for(const k in K)K[k]=false;IN.fire=0;if(!WORLDS[id]){G.mode='load';show('loading');$('ltxt').textContent=TRIP[id]||'Laying the track';$('lbar').style.width='60%';await new Promise(r=>setTimeout(r,60));}
  if(cp!==true)G.cp=null;useLevel(id);start(diff,cp,endless);show(null);if(!TOUCH&&!document.hasFocus())pause();}
function play(diff,cp,endless,id){audioInit();sfx('bell');grab();return travel(endless?'castle':id||W.id,diff,cp,endless);}
function toDepot(){G.kit=SAVE.kit;play(SAVE.diff,false,false,'depot');}
function toTitle(){useLevel('castle');setMode(G.pick||'hunt');G.mode='title';AU.playing=false;B=null;G.dawn=0;G.boss=0;G.god=0;G.endless=0;$('score').hidden=true;$('bossbar').hidden=true;msgClear();show('title');}
const canDepot=()=>!!SAVE.cleared.hollow&&!W.def.hub;
function pause(){if(G.mode!=='play')return;G.mode='pause';$('restart').textContent=G.endless?'Start again from wave 1':'Restart from checkpoint';$('quit').textContent=G.endless?'End the run and keep the score':canDepot()?'Go back to the depot':'Quit to the title';$('restart').hidden=!!W.def.hub;if(!G.endless&&!G.cp)$('restart').textContent='Restart the level';release();show('pause');AU.playing=false;}
function resume(){G.mode='play';show(null);AU.playing=true;audioInit();grab();}
function win_(){G.mode='win';AU.playing=false;$('whead').textContent=W.def.win[0];$('wtext').textContent=W.def.win[1];$('again').textContent=W.def.goBtn||'Return to the depot';msgClear();release();const s=G.stats,m=Math.floor(s.time/60),x=Math.floor(s.time%60);$('stats').innerHTML='';for(const[a,b]of[['Time',`${m}:${String(x).padStart(2,'0')}`],[W.id==='hollow'?'Creatures put down':'Damned put to rest',`${Math.min(s.kills,s.foes+1)} of ${s.foes+1}`],['Items found',`${s.items} of ${s.titems}`],['Secrets',`${s.sec} of ${s.tsec}`],['Difficulty',DIFF[G.diff].n]]){const r=document.createElement('div'),k=document.createElement('span'),v=document.createElement('b');k.textContent=a;v.textContent=b;r.append(k,v);$('stats').append(r);}show('win');sfx('relic');}
const TOUCH=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;
function fit(){const v=$('view'),r=v.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!GLR.resize||r.width<2||r.height<2)return;v.width=Math.round(r.width*d);v.height=Math.round(r.height*d);const h=Math.min(G.px,v.height);v.style.imageRendering=G.px>400?'auto':'pixelated';GLR.resize(Math.max(2,Math.round(h*v.width/v.height)),h);const m=$('map');m.width=r.width;m.height=r.height;}
function saveSet(){try{localStorage.setItem('bloodkeep3d',JSON.stringify({s:G.sens,v:AU.vol,m:AU.mus,p:G.auto?0:G.px}));}catch(e){}}
function bindUI(){
  try{const s=JSON.parse(localStorage.getItem('bloodkeep3d')||'{}');if(s.s)G.sens=s.s;if(s.v!==undefined)AU.vol=s.v;if(s.m!==undefined)AU.mus=s.m;if(s.p){G.px=s.p;G.auto=0;}}catch(e){}
  $('sens').value=G.sens;$('vol').value=AU.vol;$('mus').value=AU.mus;$('px').value=G.px;
  $('sens').oninput=e=>{G.sens=+e.target.value;saveSet();};$('vol').oninput=e=>{AU.vol=+e.target.value;if(AU.sfx)AU.sfx.gain.value=AU.vol;saveSet();};$('mus').oninput=e=>{AU.mus=+e.target.value;if(AU.music)AU.music.gain.value=AU.mus*.34;saveSet();};$('px').onchange=e=>{G.auto=0;G.px=+e.target.value;fit();saveSet();};
  document.querySelectorAll('[data-diff]').forEach(b=>b.onclick=()=>{G.kit=null;play(+b.dataset.diff,false,G.pick==='endless','hollow');});$('resume').onclick=resume;$('restart').onclick=()=>play(G.diff,!G.endless&&!!G.cp,!!G.endless);$('quit').onclick=()=>G.endless?endlessOver():canDepot()?toDepot():toTitle();$('again').onclick=$('cont').onclick=toDepot;$('toTitle').onclick=toTitle;$('contd').textContent=DIFF[SAVE.diff].n;endlessUI();$('retry').onclick=()=>play(G.diff,true);
  addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;if(e.code==='Escape'||e.code==='KeyP'){if(G.mode==='play')pause();else if(G.mode==='pause'&&e.code==='KeyP')resume();return;}if(G.mode!=='play'){return;}if(!e.metaKey&&!(e.ctrlKey&&e.code!=='ControlLeft'))if(/^(Space|Tab|Arrow|Digit|Key)/.test(e.code))e.preventDefault();if(e.repeat)return;K[e.code]=true;
    if(/^Digit[1-4]$/.test(e.code))swap(+e.code[5]-1);if(e.code==='KeyE'||e.code==='KeyF')use();if(e.code==='KeyG')throwVial();if(e.code==='KeyQ')swapRel(1);if(e.code==='Tab'||e.code==='KeyM'){G.mapOn=!G.mapOn;$('map').hidden=!G.mapOn;}if(e.code==='ControlLeft')IN.fire=1;});
  addEventListener('keyup',e=>{K[e.code]=false;if(e.code==='ControlLeft')IN.fire=0;});addEventListener('blur',()=>{if(G.mode==='play')pause();});
  const v=$('view');v.addEventListener('mousedown',e=>{if(G.mode!=='play'||TOUCH)return;if(document.pointerLockElement!==v){grab();if(!G.free)return;}if(e.button===0)IN.fire=1;if(e.button===2)throwVial();});addEventListener('mouseup',e=>{if(e.button===0)IN.fire=0;});v.addEventListener('contextmenu',e=>e.preventDefault());
  let lx=null,ly=0,held=0;addEventListener('mousemove',e=>{if(G.mode!=='play'||TOUCH||performance.now()<held)return;if(document.pointerLockElement===v){if(!G.hadLock)return;IN.mx+=clamp(e.movementX,-300,300);IN.my+=clamp(e.movementY,-300,300);}else if(G.free){if(lx!==null){IN.mx+=(e.clientX-lx)*1.6;IN.my+=(e.clientY-ly)*1.6;}lx=e.clientX;ly=e.clientY;}});
  v.addEventListener('wheel',e=>{if(G.mode==='play'){e.preventDefault();swapRel(e.deltaY>0?1:-1);}},{passive:false});
  document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===v){G.free=0;held=performance.now()+120;} // capturing the mouse reports one big jump, just before or after this event: ignore it
    else if(G.mode==='play'&&!G.free&&!TOUCH&&G.hadLock)pause();G.hadLock=document.pointerLockElement===v;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});$('pbtn').onclick=pause;
  if(TOUCH){document.body.classList.add('touch');const st=$('stick'),nub=$('nub');let sid=null,lk=null,px=0,py=0;st.addEventListener('pointerdown',e=>{sid=e.pointerId;st.setPointerCapture(sid);mv(e);});const mv=e=>{const r=st.getBoundingClientRect(),q=r.width/2;let x=(e.clientX-r.left-q)/q,y=(e.clientY-r.top-q)/q;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}IN.tx=x;IN.ty=y;nub.style.transform=`translate(${x*q*.6}px,${y*q*.6}px)`;};st.addEventListener('pointermove',e=>{if(e.pointerId===sid)mv(e);});const up=()=>{sid=null;IN.tx=IN.ty=0;nub.style.transform='';};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
    const look=(el,fire)=>{let id=null,x=0,y=0;el.addEventListener('pointerdown',e=>{id=e.pointerId;el.setPointerCapture(id);x=e.clientX;y=e.clientY;if(fire)IN.fire=1;});el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;IN.mx+=(e.clientX-x)*3.2;IN.my+=(e.clientY-y)*2.6;x=e.clientX;y=e.clientY;});const u=()=>{id=null;if(fire)IN.fire=0;};el.addEventListener('pointerup',u);el.addEventListener('pointercancel',u);};look(v,false);look($('tfire'),true);
    $('tjump').addEventListener('pointerdown',()=>{K.Space=true;setTimeout(()=>K.Space=false,120);});$('tvial').addEventListener('pointerdown',throwVial);$('tuse').addEventListener('pointerdown',use);$('tswap').addEventListener('pointerdown',()=>swapRel(1));}
  new ResizeObserver(fit).observe(v);}
function swapRel(d){let i=P.next>=0?P.next:P.wep;for(let n=0;n<4;n++){i=(i+d+4)%4;if(P.weps[i]&&(!WEP[i].ammo||P[WEP[i].ammo]>0)){swap(i);return;}}}
let last=0,acc=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.1,(t-last)/1000||0);last=t;acc+=dt;let n=0;while(acc>=1/60&&n++<6){step(1/60);acc-=1/60;}if(acc>.1)acc=0;musicTick();if(G.mode==='pause'&&G.drawn)return;G.drawn=G.mode==='pause';render();
  if(G.auto&&G.mode==='play'&&dt<.1){G.sl=(G.sl||0)*.985+dt*.015*1000;G.sn=(G.sn||0)+1;if(G.sn>150&&G.sl>21){const n={1080:720,720:540,540:300}[G.px];G.sn=0;G.sl=0;if(n){G.px=n;$('px').value=n;fit();}else G.auto=0;}}}
async function boot(){bindUI();show('loading');const tick=(p,s)=>{$('lbar').style.width=p+'%';$('ltxt').textContent=s;return new Promise(r=>setTimeout(r,30));};
  try{await tick(15,'Raising the dead');const im=new Image();im.src=ATLAS.src;await im.decode();GLR.atlasImg=im;const ms=Object.keys(MSRC);for(let i=0;i<ms.length;i+=8){await Promise.all(ms.slice(i,i+8).map(unpackModel));await tick(15+55*i/ms.length,'Raising the dead');}await tick(72,'Lighting the torches');useLevel('castle');await tick(85,'Laying the stone');
    if(!initGL($('view')))throw new Error('nogl');fit();await tick(100,'');G.mode='title';show('title');if(!window.NOLOOP)requestAnimationFrame(loop);window.READY=1;}
  catch(e){console.error(e);$('ltxt').textContent=e.message==='nogl'?'This game needs WebGL 2. Turn on hardware acceleration in your browser settings, or try another browser.':'The castle failed to load: '+e.message;$('lbar').parentElement.hidden=true;}}
