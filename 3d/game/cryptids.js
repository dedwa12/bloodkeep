// The things in Dead Holler: how they fight, and Mothman, who does not like being looked at.
"use strict";
Object.assign(FOE,{
  tailypo:{hp:22,sp:5.3,r:.3,h:.75,ez:.5,nw:4,wr:.30,melee:1.3,dmg:6,wind:.22,rec:.35,pain:1,deaths:2,lunge:{a:1.6,b:3.8,v:8.5,p:1.6}},
  wampus:{hp:75,sp:5.0,r:.45,h:1.25,ez:1.05,nw:4,wr:.46,melee:1.75,dmg:12,wind:.38,rec:.5,pain:.45,deaths:3,circle:1,lunge:{a:2.4,b:7.5,v:12,p:1.7}},
  flatwoods:{hp:85,sp:2.5,r:.5,h:2.5,ez:1.9,nw:2,wr:.8,range:24,dmg:11,wind:.7,rec:.4,pain:.3,deaths:3,kite:1,shoot:(e,a)=>{for(const o of G.diff?[-.13,.13]:[0])foeShot(e,'acid',a+o+R(-.03,.03),9.5,e.d.dmg,{h:1.6});sfx('zapp',e.x,e.z);}},
  grafton:{hp:250,sp:2.6,r:.6,h:2.35,ez:1.9,nw:4,wr:.66,melee:2.4,range:20,dmg:23,wind:.6,rec:.6,pain:.1,deaths:4,big:1,shoot:(e,a,d)=>{const sp=14,T_=d/sp,y=2.2;foeShot(e,'rock',a,sp,18,{h:y,g:9});const s=PR[PR.length-1];s.vy=(P.y+1.1-e.y-y)/T_+4.5*T_;sfx('throw',e.x,e.z,2);}},
  mothling:{hp:12,sp:6,r:.35,h:.7,ez:.4,nw:4,wr:.12,melee:1.1,dmg:5,wind:.12,rec:.3,pain:1,deaths:2,fly:1,spr:'moth',k:.30},
  moth:{hp:1900,sp:5,r:.55,h:2.2,ez:1.75,nw:4,wr:.6,dmg:18,pain:0,boss:1,k:1.15,hurtS:'mothpain',think:mothThink,down:mothDown}});
function mothStart(){const d=W.doors[2];d.want=0;d.un=false;d.sealed=1;const e=mkFoe('moth',62,14,{y:9.6,yaw:0,inv:1,st:'boss'});e.hp=e.max=e.d.hp*DIFF[G.diff].boss;e.act='intro';e.tm=e.n=e.did=0;E.push(e);B=e;AU.boss=1;AU.step=0;$('bossbar').hidden=false;$('bossname').textContent='Mothman';sfx('screech',62,14,1.4);speak('On the water tower, two red lights open. They do not blink.',4);}
function mothTo(e,y,v,dt){e.y+=clamp(y-e.y,-v*dt,v*dt);}
function mothlings(n){const live=E.filter(o=>o.minion&&o.hp>0).length;for(let i=0;i<n&&live+i<(G.diff?5:3);i++){const x=clamp(B.x+R(-4,4),ARENA.x0+1,ARENA.x1-1),z=clamp(B.z+R(-4,4),ARENA.z0+1,ARENA.z1-1);if(stand(x,z,ARENA.y+.4,.4,1.2)===null)continue;E.push(mkFoe('mothling',x,z,{minion:1,st:'chase',y:B.y+1}));part(10,x,B.y+1,z,{v:3,c:[.4,.33,.27],s:.1,gr:0,life:.6});}}
// is the player looking at it?
function meets(e){const dx=e.x-P.x,dy=e.y+1.9-P.y-P.eye,dz=e.z-P.z,l=Math.hypot(dx,dy,dz)||1,[a,b,c]=[Math.sin(P.yaw)*Math.cos(P.pitch),Math.sin(P.pitch),Math.cos(P.yaw)*Math.cos(P.pitch)];return(dx*a+dy*b+dz*c)/l>.80&&sees(P.x,P.y+P.eye,P.z,e.x,e.y+1.9,e.z);}
function mothThink(e,dt){const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||1,g=ARENA.y,rage=e.hp/e.max,D=G.diff,face=(v=6)=>{e.yaw+=clamp(wrap(Math.atan2(dx,dz)-e.yaw),-v*dt,v*dt);};e.tm+=dt;e.ph+=dt/e.d.wr;e.stun=Math.max(0,(e.stun||0)-dt);
  if(P.dead&&e.act!=='die'){e.frame='o';mothTo(e,g+1.5,2,dt);face();return;}
  switch(e.act){
    case'intro':face();e.frame=e.tm<1.6?'r':'o';if(e.tm>1.8){const t=clamp((e.tm-1.8)/1.6,0,1);e.x=lerp(62,47,t);e.z=lerp(14,17,t);e.y=lerp(9.6,g+1.3,t*t*(3-2*t));}if(e.tm>3.7){e.inv=0;act(e,'hover');}break;
    case'hover':{e.frame=null;face();if(!e.did){e.did=1;e.dur=R(.9,1.8)*(D>1?.7:1)*(rage<.5?.75:1);if(R()<.5)e.strafe*=-1;}mothTo(e,g+1.3+Math.sin(e.ph*2.2)*.35,3,dt);const w=d>11?1:d<5.5?-1:0;if(go(e,dx/d*w+dz/d*e.strafe,dz/d*w-dx/d*e.strafe,dt,e.d.sp))e.strafe*=-1;if(R()<dt*8)part(1,e.x+R(-1,1),e.y+R(.5,2),e.z,{v:.5,c:[.42,.35,.30],s:.06,gr:.6,life:1.4});
      if(e.tm>e.dur){const r=R();act(e,d<2.8?'claw':r<.27&&e.last!=='stare'?'stare':r<.62?'dive':r<.86||rage>.75?'gust':'swarm');e.last=e.act;}break;}
    case'claw':face();mothTo(e,g+.1,9,dt);e.frame=e.tm<.34?'a0':'a1';if(e.tm<.5)go(e,dx,dz,dt,5);if(e.tm>.38&&!e.did){e.did=1;strike(e,2.6,e.d.dmg);}if(e.tm>.8)act(e,'hover');break;
    case'stare':face(9);e.frame='r';mothTo(e,g+1.6,3,dt);go(e,0,0,dt,0);if(!e.did){e.did=1;e.bite=0;sfx('stare',e.x,e.z,1.5);if(!G.hintM){G.hintM=1;speak('Do not look into its eyes. Turn away.',2.6);}}
      if(e.tm>1.05&&meets(e)){G.tint=[.6,0,0,.42];G.shake=Math.max(G.shake,.12);e.bite+=dt;if(e.bite>.24){e.bite=0;hurt(6.5,e.x,e.z);}}if(e.tm>2.7)act(e,'hover');break;
    case'dive':if(e.tm<.75){face(9);e.frame='o';mothTo(e,g+3.6,6,dt);if(!e.did){e.did=1;sfx('screech',e.x,e.z);}e.lx=dx/d;e.lz=dz/d;e.lead=d;}
      else if(e.tm<1.75&&!e.stop){e.frame='v';mothTo(e,g+.15,11,dt);const h=go(e,e.lx,e.lz,dt,19);part(1,e.x,e.y+1,e.z,{v:1,c:[.30,.25,.22],s:.16,gr:0,life:.4});if(d<1.7&&e.did===1&&P.y<e.y+2){e.did=2;hurt(e.d.dmg*1.15,e.x,e.z);P.vx+=e.lx*8;P.vz+=e.lz*8;}if(h&&e.tm>.95){sfx('slam',e.x,e.z);G.shake=.35;e.stun=2;act(e,'down');e.dur=2;if(!G.hint1){G.hint1=1;toast('It has stunned itself: hit it now for extra damage');}}}
      else{if(rage<.6){RINGS.push({x:e.x,y:g+.06,z:e.z,r:.6,hit:0});sfx('slam',e.x,e.z);if(!G.hint2){G.hint2=1;toast('Jump over the shockwave');}}if(rage<.5&&R()<.4){act(e,'dive');e.tm=.3;}else{act(e,'down');e.dur=.8;}}break;
    case'down':e.frame='p';mothTo(e,g,9,dt);go(e,0,0,dt,0);if(e.tm>e.dur)act(e,'hover');break;
    case'gust':{face();mothTo(e,g+1.3,4,dt);const n=rage<.5?4:3,q=e.tm%.55;e.frame=q<.27?'a0':'o';if(e.n<n&&e.tm>.27+e.n*.55){const c=Math.atan2(dx,dz),m=rage<.66?7:5;for(let i=0;i<m;i++)foeShot(e,'dust',c+(i-(m-1)/2)*.17+(e.n%2?.085:0),10.5,9,{h:1.4});e.n++;sfx('gust',e.x,e.z,1.4);if(d<11){P.vx+=dx/d*3.2;P.vz+=dz/d*3.2;}}if(e.tm>.35+n*.55)act(e,'hover');break;}
    case'swarm':face();e.frame='o';if(!e.did&&e.tm>.4){e.did=1;sfx('screech',e.x,e.z,.8);mothlings(rage<.4?4:3);}if(e.tm>1.1)act(e,'hover');break;
    case'die':for(const o of E)if(o.minion&&o.hp>0){o.hp=0;kill(o);}mothTo(e,g,5,dt);e.frame=e.tm<.7?'d0':'d1';if(e.tm>2){e.dz=(e.tm-2)/2.4;if(R()<dt*90)part(2,e.x+R(-2,2),e.y+R(.1,1),e.z+R(-.8,.8),{v:.8,c:R()<.3?EMBER:[.42,.35,.30],em:1,s:.06,up:1.6,gr:-1.2,life:1.8});}
      if(e.tm>4.6){e.gone=1;ASH.push({x:e.x,y:e.y,z:e.z,k:1.9});B=null;G.exit=1;AU.boss=0;sfx('whistle',46.8,9);say('The train is waiting','Climb aboard');checkpoint(true);G.cp.done=1;}break;}}
function mothDown(e){act(e,'die');e.inv=1;e.stun=0;G.stats.kills++;G.god=1;sfx('screech',e.x,e.z,1.6);sfx('bell');PR=PR.filter(p=>p.me);RINGS=[];$('bossbar').hidden=true;}
function mothGlow(e,L){if(e.act==='die'&&e.dz>.3)return;const s=e.act==='stare',k=s?clamp(e.tm/1.05,0,1):.3,p=.8+.2*Math.sin(G.time*22),y=e.y+1.75*1.15*(e.act==='down'?.9:e.act==='dive'&&e.tm>.75?.55:1);if(Math.cos(wrap(Math.atan2(CAM.x-e.x,CAM.z-e.z)-e.yaw))>0||s){glow('glow',e.x,y,e.z,.7+k*1.5*p,.55+k*1.1,.03+k*.06,.02);if(s&&e.tm>1.05)glow('glow',e.x,y,e.z,3.6*p,.8,.04,.03);}L.push({x:e.x,y:y-.3,z:e.z+.8,r:s?11:6,c:s?[.4+k*1.2,.24,.20]:[.46,.38,.36]});}
// ---- voices ----
Object.assign(SFX,{
  tailypo(o,t){osc(o,t,.22,'sawtooth',900,420,.12,.02,14);nz(o,t,.18,'bandpass',2600,1500,5,.25,.03);},tailypopain(o,t){osc(o,t,.16,'sawtooth',1300,600,.18,.01,22);},tailypodie(o,t){osc(o,t,.45,'sawtooth',1200,180,.18,.01,18);nz(o,t,.3,'bandpass',2200,600,3,.3);},
  wampus(o,t){osc(o,t,.75,'sawtooth',150,70,.30,.08,23);nz(o,t,.7,'bandpass',650,300,3,.5,.1);osc(o,t+.1,.5,'square',300,140,.05,.08,31);},wampuspain(o,t){osc(o,t,.3,'sawtooth',620,240,.22,.01,20);nz(o,t,.2,'bandpass',1500,700,3,.35);},wampusdie(o,t){osc(o,t,1,'sawtooth',700,70,.28,.03,13);nz(o,t,.8,'bandpass',1200,220,2,.4,.05);},
  flatwoods(o,t){for(const f of[310,317,466])osc(o,t,.9,'sine',f,f*1.35,.13,.15,7);nz(o,t,.8,'bandpass',3800,2600,9,.35,.2);},flatwoodspain(o,t){osc(o,t,.25,'square',760,1500,.09,.01,30);nz(o,t,.2,'bandpass',3000,1800,6,.4);},flatwoodsdie(o,t){for(const f of[620,933])osc(o,t,1.1,'sawtooth',f,60,.13,.02,11);nz(o,t,.9,'highpass',2500,900,1,.35);},
  zapp(o,t){osc(o,t,.28,'sawtooth',1500,260,.16,.004,40);osc(o,t,.34,'sine',820,150,.28);nz(o,t,.2,'bandpass',2500,900,3,.3);},
  grafton(o,t){osc(o,t,.95,'sawtooth',78,46,.5,.1,9);osc(o,t+.05,.8,'square',117,60,.16,.12,13);nz(o,t,.9,'lowpass',420,160,4,.8,.12);},graftonpain(o,t){osc(o,t,.4,'sawtooth',130,70,.45,.02,15);nz(o,t,.3,'lowpass',700,200,3,.6);},graftondie(o,t){osc(o,t,1.4,'sawtooth',120,26,.55,.05,7);nz(o,t,1.3,'lowpass',600,90,2,.9,.05);nz(o,t+.5,.4,'lowpass',220,60,1,1.6);},
  mothling(o,t){SFX.bat(o,t);},mothlingpain(o,t){SFX.batpain(o,t);},mothlingdie(o,t){SFX.batdie(o,t);},
  screech(o,t){for(const[f,g]of[[1450,.13],[1980,.09],[730,.16]])osc(o,t,1.2,'sawtooth',f,f*.42,g,.05,17);nz(o,t,1.1,'bandpass',2800,900,3,.7,.06);osc(o,t,1.2,'sine',120,60,.4,.1);},mothpain(o,t){osc(o,t,.3,'sawtooth',1300,520,.18,.01,24);nz(o,t,.25,'bandpass',2400,1100,4,.4);},
  stare(o,t){for(const f of[196,207.6,293.6,311])osc(o,t,2.6,'sawtooth',f,f*1.5,.045,1,5.5);osc(o,t,2.6,'sine',49,98,.55,.9);},gust(o,t){nz(o,t,.45,'bandpass',260,900,1,1.2,.12);},
  fuse(o,t){nz(o,t,2.3,'highpass',4200,5200,1,.35,.05);},whistle(o,t){for(const[a,d]of[[0,1.1],[1.4,.4],[1.95,2]])for(const f of[311,370,466,554])osc(o,t+a,d,'triangle',f*.985,f,.16,.09,5.5);nz(o,t,3.6,'bandpass',1800,1500,2,.14,.2);},chief(o,t){for(let i=0;i<5;i++)osc(o,t+i*.11,.09,'triangle',118+hs(i+3)*50,96,.35,.01);nz(o,t,.6,'bandpass',500,380,4,.2,.05);}
});
Object.assign(LOUD,{tailypo:1.6,wampus:1.8,flatwoods:1.5,grafton:1.8,screech:1.4,zapp:1.6,stare:1.4,gust:1.5,chief:2});
