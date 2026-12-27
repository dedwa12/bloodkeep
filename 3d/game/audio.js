// All sound is synthesised: effects, and a two-mood score that swells when something is hunting you.
"use strict";
const AU={ctx:null,vol:.8,mus:.6,mood:0,boss:0,on:false};
function audioInit(ctx){if(AU.ctx&&!ctx){AU.ctx.resume&&AU.ctx.resume();return;}
  try{const c=AU.ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();
  const lim=c.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=8;lim.connect(c.destination);
  AU.sfx=c.createGain();AU.sfx.gain.value=AU.vol;AU.sfx.connect(lim);AU.music=c.createGain();AU.music.gain.value=AU.mus*.34;AU.music.connect(lim);
  const n=c.sampleRate*2,b=AU.noise=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const il=Math.floor(c.sampleRate*2.2),ir=c.createBuffer(2,il,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<il;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/il,3.2);}
  AU.rev=c.createConvolver();AU.rev.buffer=ir;const rg=c.createGain();rg.gain.value=.5;AU.rev.connect(rg);rg.connect(lim);AU.sendS=c.createGain();AU.sendS.gain.value=.28;AU.sendS.connect(AU.rev);AU.sfx.connect(AU.sendS);AU.sendM=c.createGain();AU.sendM.gain.value=.55;AU.sendM.connect(AU.rev);AU.music.connect(AU.sendM);
  const ws=AU.dist=c.createWaveShaper(),cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;cv[i]=Math.tanh(x*7)*.8;}ws.curve=cv;const cab=c.createBiquadFilter();cab.type='lowpass';cab.frequency.value=2600;const cg=c.createGain();cg.gain.value=.30;ws.connect(cab);cab.connect(cg);cg.connect(AU.music);
  const re=new Float32Array([0,1,.75,.35,.5,.1,.25,.05,.3,0,.08,0,.12]),im=new Float32Array(re.length);AU.organ=c.createPeriodicWave(re,im);AU.on=true;AU.next=c.currentTime+.1;AU.step=0;}catch(e){AU.on=false;}}
function env(g,t,a,peak,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(peak,.0002),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);}
function nz(out,t,d,type,f0,f1,q,g,a=.002){const c=AU.ctx,s=c.createBufferSource();s.buffer=AU.noise;s.loop=true;const f=c.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);const e=c.createGain();env(e,t,a,g,d);s.connect(f);f.connect(e);e.connect(out);s.start(t,Math.random());s.stop(t+d+a+.05);}
function osc(out,t,d,type,f0,f1,g,a=.004,vib=0){const c=AU.ctx,o=c.createOscillator();if(type==='organ')o.setPeriodicWave(AU.organ);else o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(10,f1),t+d);if(vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=vib;lg.gain.value=f0*.12;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+a+.05);}const e=c.createGain();env(e,t,a,g,d);o.connect(e);e.connect(out);o.start(t);o.stop(t+d+a+.05);}
const SFX={
  rev(o,t){nz(o,t,.05,'highpass',2500,1200,.5,.9);nz(o,t,.22,'lowpass',3200,220,.8,1.1);osc(o,t,.14,'square',240,55,.5);nz(o,t+.02,.5,'bandpass',900,300,.6,.22);},
  sg(o,t){nz(o,t,.07,'highpass',1800,700,.5,1);nz(o,t,.42,'lowpass',2600,90,.9,1.9);osc(o,t,.28,'sawtooth',160,32,.9);osc(o,t,.35,'sine',95,28,1.1);nz(o,t+.04,.9,'bandpass',600,180,.5,.35);},
  sgopen(o,t){nz(o,t,.05,'bandpass',2400,1700,4,.5);osc(o,t,.05,'square',500,280,.12);nz(o,t+.12,.1,'bandpass',900,1500,3,.25);},sgclose(o,t){nz(o,t,.07,'bandpass',1300,700,3,.8);osc(o,t,.07,'square',260,110,.25);nz(o,t+.05,.04,'highpass',3000,2500,2,.3);},
  xb(o,t){osc(o,t,.10,'triangle',420,90,.6);nz(o,t,.07,'bandpass',1900,500,2,.6);osc(o,t+.02,.16,'sawtooth',130,95,.12);},thunk(o,t){nz(o,t,.06,'lowpass',1200,240,1,.7);osc(o,t,.09,'triangle',210,80,.5);},
  stake(o,t){nz(o,t,.16,'bandpass',500,2200,1.2,.4,.04);},stab(o,t){nz(o,t,.14,'lowpass',1600,250,2,1);osc(o,t,.12,'triangle',170,60,.6);nz(o,t+.04,.2,'bandpass',500,240,3,.5);},
  dry(o,t){osc(o,t,.03,'square',900,600,.12);nz(o,t,.03,'highpass',3000,2500,1,.25);},ric(o,t){nz(o,t,.04,'highpass',3500,2500,1,.18);osc(o,t,.12,'sine',2400,1100,.05);},
  flesh(o,t){nz(o,t,.10,'lowpass',1300,280,3,.55);nz(o,t+.03,.12,'bandpass',420,240,4,.35);},
  throw(o,t){nz(o,t,.2,'bandpass',400,1200,1,.3,.05);},holy(o,t){for(let i=0;i<6;i++)osc(o,t+i*.015,.35,'sine',2100+i*530,1900+i*500,.12);nz(o,t,.7,'highpass',3500,1500,.7,.55);nz(o,t,.4,'lowpass',900,120,.7,.9);for(const f of[523,659,784,1046])osc(o,t+.03,1.3,'sine',f,f,.12,.05);},
  boom(o,t){nz(o,t,.9,'lowpass',1800,50,.8,2.2);osc(o,t,.6,'sine',110,24,1.5);nz(o,t,.12,'highpass',1000,500,.5,.9);nz(o,t+.1,1.4,'bandpass',300,90,.6,.5);},
  bolt(o,t){osc(o,t,.32,'sawtooth',620,140,.22,.01,22);nz(o,t,.35,'bandpass',900,300,2,.4,.02);},splash(o,t){nz(o,t,.28,'lowpass',1500,200,2,.6);osc(o,t,.2,'sine',300,70,.3);},
  slash(o,t){nz(o,t,.2,'bandpass',900,3800,1.4,.6,.05);osc(o,t+.05,.25,'triangle',1900,1500,.06);},claw(o,t){nz(o,t,.13,'bandpass',700,2600,1.6,.5,.03);},
  ghoul(o,t){osc(o,t,.6,'sawtooth',95+Math.random()*30,60,.4,.08,17);nz(o,t,.55,'bandpass',620,360,5,.7,.07);},ghoulpain(o,t){osc(o,t,.25,'sawtooth',220,110,.35,.01,30);nz(o,t,.25,'bandpass',1000,500,5,.6);},ghouldie(o,t){osc(o,t,.9,'sawtooth',210,45,.4,.02,13);nz(o,t,.9,'bandpass',1100,260,4,.8);},
  acolyte(o,t){for(const f of[98,147,155])osc(o,t,.9,'sawtooth',f,f*.94,.13,.15,6);nz(o,t,.8,'bandpass',1500,900,6,.35,.2);},acolytepain(o,t){osc(o,t,.28,'sawtooth',330,170,.25,.01,24);nz(o,t,.2,'bandpass',1600,900,5,.4);},acolytedie(o,t){osc(o,t,1,'sawtooth',420,70,.3,.02,9);osc(o,t,1,'sawtooth',398,66,.2,.02,11);nz(o,t,1,'bandpass',1800,350,4,.5);},
  bat(o,t){for(let i=0;i<3;i++)osc(o,t+i*.07,.06,'square',2600-i*150,3500,.05);},batpain(o,t){osc(o,t,.1,'square',3000,1500,.07);},batdie(o,t){osc(o,t,.35,'square',3200,500,.08,.005,40);nz(o,t+.05,.2,'lowpass',900,200,1,.4);},
  knight(o,t){osc(o,t,.9,'sawtooth',62,48,.6,.1,8);nz(o,t,.8,'bandpass',300,200,6,.8,.1);for(let i=0;i<3;i++)osc(o,t+i*.09,.25,'triangle',740+i*217,700+i*210,.05);},knightpain(o,t){for(const f of[523,1187,1790])osc(o,t,.35,'triangle',f,f*.98,.13);nz(o,t,.08,'highpass',2500,1500,1,.4);},knightdie(o,t){osc(o,t,1.1,'sawtooth',110,30,.6,.03,10);for(let i=0;i<7;i++){const s=t+.3+i*.07;for(const f of[430,980,1510])osc(o,s,.25,'triangle',f*(1+Math.random()*.4),f,.07);nz(o,s,.07,'bandpass',1400,600,2,.35);}},
  drac(o,t){for(const f of[73,110,116])osc(o,t,1.3,'sawtooth',f*1.15,f*.8,.28,.15,5);for(let i=0;i<5;i++)nz(o,t+.12+i*.21,.15,'bandpass',760-i*50,420,5,.9,.03);},dracpain(o,t){osc(o,t,.35,'sawtooth',260,120,.35,.02,18);nz(o,t,.3,'bandpass',900,500,4,.5);},
  tele(o,t){nz(o,t,.55,'bandpass',300,4200,1.5,.7,.12);osc(o,t,.5,'sine',90,700,.25,.1);for(let i=0;i<4;i++)osc(o,t+.1+i*.06,.06,'square',2700,3400,.03);},
  roar(o,t){for(const f of[44,58,87,93])osc(o,t,1.8,'sawtooth',f*1.5,f*.75,.5,.12,14);nz(o,t,1.8,'bandpass',480,210,2.5,2.2,.12);nz(o,t,1.4,'lowpass',1600,300,1,.8,.2);},slam(o,t){osc(o,t,.7,'sine',90,22,1.8);nz(o,t,.6,'lowpass',900,60,1,1.9);},
  geyser(o,t){nz(o,t,.7,'lowpass',700,2200,2,.9,.05);osc(o,t,.5,'sine',60,130,.5,.04);},warn(o,t){osc(o,t,.6,'sine',220,440,.12,.2);},
  hurt(o,t){osc(o,t,.22,'sawtooth',175,105,.4,.01,12);nz(o,t,.2,'bandpass',760,500,4,.7);},die(o,t){osc(o,t,1.3,'sawtooth',165,48,.45,.03,8);nz(o,t,1.2,'bandpass',800,250,4,.8);},jump(o,t){nz(o,t,.12,'bandpass',500,800,3,.22,.02);},step(o,t){nz(o,t,.07,'lowpass',420,130,1,.35);},
  pick(o,t){osc(o,t,.09,'triangle',660,660,.22);osc(o,t+.07,.16,'triangle',990,990,.22);},weap(o,t){nz(o,t,.06,'bandpass',1500,900,3,.6);osc(o,t+.05,.3,'triangle',392,392,.2);osc(o,t+.14,.4,'triangle',587,587,.2);},key(o,t){[880,1109,1319,1760].forEach((f,i)=>osc(o,t+i*.08,.5,'sine',f,f,.2));},relic(o,t){[392,494,587,784,988].forEach((f,i)=>osc(o,t+i*.07,1.4,'sine',f,f,.16,.04));},
  door(o,t){nz(o,t,1.1,'lowpass',260,150,3,1.1,.12);osc(o,t,1,'sawtooth',46,58,.22,.15,11);nz(o,t+1,.12,'lowpass',500,90,1,1);},locked(o,t){for(let i=0;i<2;i++){nz(o,t+i*.12,.06,'bandpass',700,400,3,.7);osc(o,t+i*.12,.07,'square',150,90,.18);}},secret(o,t){[587,740,880,1175,1480].forEach((f,i)=>osc(o,t+i*.1,.8,'triangle',f,f,.14,.02));},
  rise(o,t){nz(o,t,.9,'lowpass',300,700,2,.8,.2);},ash(o,t){nz(o,t,1.1,'highpass',1800,5000,.7,.3,.1);},bell(o,t){for(const[f,g]of[[110,.5],[220,.3],[262,.25],[330,.12],[523,.08]])osc(o,t,4.5,'sine',f,f*.998,g,.004);},ui(o,t){osc(o,t,.07,'triangle',330,300,.2);}
};
const LOUD={rev:1.6,flesh:3,step:6,jump:5,bat:3,batpain:6,batdie:2,hurt:3,bolt:2.5,claw:2.5,ghoulpain:2.5,acolytepain:3,dracpain:2,stake:2,stab:1.5,xb:1.6,thunk:1.8,dry:2,ric:2,ui:3,throw:2,splash:1.5,sgopen:3,sgclose:1.4,pick:1.5,slash:1.5,warn:1.5};
function sfx(n,x,z,g=1){if(!AU.on||!SFX[n])return;const c=AU.ctx,t=c.currentTime;AU.last=AU.last||{};if(t-(AU.last[n]||-1)<.035)return;AU.last[n]=t;const e=c.createGain();let v=g,p=0;
  if(x!==undefined&&z!==undefined){const dx=x-CAM.x,dz=z-CAM.z,d=Math.hypot(dx,dz);if(d>42)return;v*=1/(1+d*d*.012);p=d>.5?(dx*CAM.rx+dz*CAM.rz)/d*Math.min(1,d/4)*.8:0;}
  e.gain.value=v*1.5*(LOUD[n]||1);const pn=c.createStereoPanner?c.createStereoPanner():null;if(pn){pn.pan.value=p;e.connect(pn);pn.connect(AU.sfx);}else e.connect(AU.sfx);SFX[n](e,t);}
const MF=n=>440*Math.pow(2,(n-69)/12);
// D minor.  Quiet: heartbeat bass and organ.  Hunted: palm-muted riff and drums.  Boss: gallop and toccata.
const SCORE={bass:[38,0,38,0,41,0,40,0,38,0,38,45,0,44,41,40],prog:[[50,57,62,65],[46,53,58,65],[43,50,58,62],[45,52,57,61]],root:[38,34,31,33],
  riff:[1,1,0,1,1,0,1,0,1,1,0,1,6,0,5,3],mel:[74,73,74,77,76,74,73,69,70,69,70,74,73,70,69,65,67,65,67,70,69,67,65,62,64,61,64,67,69,73,76,79]};
function kick(o,t){osc(o,t,.16,'sine',150,38,1.1,.002);}function snare(o,t){nz(o,t,.15,'highpass',1300,900,.7,.5);osc(o,t,.09,'triangle',220,130,.4);}function hat(o,t,g){nz(o,t,.035,'highpass',7500,7000,.7,g);}
function gtr(t,n,d,g){for(const k of[0,7,12])osc(AU.dist,t,d,'sawtooth',MF(n+k),MF(n+k),g,.003);}
function musicTick(ahead=.18){if(!AU.on||!AU.playing)return;const c=AU.ctx,o=AU.music;if(AU.next<c.currentTime-.5)AU.next=c.currentTime+.05;
  while(AU.next<c.currentTime+ahead){const s=AU.step++,t=AU.next,B=AU.boss,bpm=B?(B>1?172:156):AU.theme==='depot'?72:AU.mood>.4?132:96,q=60/bpm/4;AU.next+=q;const i=s%16,bar=Math.floor(s/16)%4,root=SCORE.root[bar],hot=AU.mood>.4;
    if(!B&&AU.theme==='hollow')hills(o,t,s,q,hot);else if(!B&&AU.theme==='depot')waiting(o,t,s,q);
    else if(!B){if(i%2===0){const n=SCORE.bass[i];if(n)osc(o,t,q*1.7,'triangle',MF(n-12+(root-38)*(hot?1:0)),MF(n-12+(root-38)*(hot?1:0)),.5,.01);}
      if(i===0&&(bar%2===0||hot))for(const n of SCORE.prog[bar])osc(o,t,q*(hot?15:30),'organ',MF(n),MF(n),hot?.05:.06,.35);
      if(!hot){if(i===0||i===3)osc(o,t,.22,'sine',62,36,.7,.004);if(s%64===40)osc(o,t,2.6,'sine',MF(86),MF(85),.05,.3,5);if(s%128===96)[74,77,81,80].forEach((n,k)=>osc(o,t+k*q*3,1.4,'triangle',MF(n),MF(n),.06,.02));}
      else{if(i%8===0||i===6||i===11)kick(o,t);if(i%8===4)snare(o,t);if(i%2===0)hat(o,t,.12);if(SCORE.riff[i])gtr(t,root+(SCORE.riff[i]>1?SCORE.riff[i]:0),SCORE.riff[i]>1?q*1.6:q*.7,.10);}}
    else{if(i%4!==1)gtr(t,root+(i>11&&bar%2?[0,3,5,6][i-12]:0),i%4===0?q*1.1:q*.6,.11);if(i%2===0)kick(o,t);if(i%8===4)snare(o,t);if(B>1&&i%2)kick(o,t);hat(o,t,i%4===2?.18:.09);osc(o,t,q*.9,'triangle',MF(root-12),MF(root-12),.4,.004);
      const ph=Math.floor(s/64)%3;if(ph>0){const n=SCORE.mel[(s%64)>>(ph===1?1:0)&31];if(ph===2||i%2===0){osc(o,t,q*(ph===1?1.9:1),'organ',MF(n),MF(n),.085,.006);osc(o,t,q*(ph===1?1.9:1),'organ',MF(n-12),MF(n-12),.05,.006);}}if(i===0)for(const n of SCORE.prog[bar])osc(o,t,q*15,'organ',MF(n+12),MF(n+12),.035,.05);}
  }}
// Dead Holler: a clawhammer banjo in a sour G, a drone behind it, crickets when nothing is hunting you.
const pluck=(o,t,n,g,d=.5)=>{osc(o,t,d,'triangle',MF(n)*1.006,MF(n),g,.002);osc(o,t,d*.35,'sawtooth',MF(n),MF(n),g*.28,.001);osc(o,t,.03,'square',MF(n+24),MF(n+12),g*.25,.001);};
const ROLL=[[55,0,67,62,58,0,67,62],[55,58,67,62,60,0,67,58],[53,0,67,60,57,0,65,60],[50,0,67,57,53,62,61,62]];
function hills(o,t,s,q,hot){const i=s%16,bar=Math.floor(s/16)%8,R4=ROLL[bar>>1],n=R4[i>>1],root=[43,43,41,38][bar>>1];
  if(i%2===0&&n&&(hot||bar%4!==3||i<8))pluck(o,t,n,hot?.26:.20);if(hot&&i%4===3)pluck(o,t,67,.13,.25);
  if(i===0&&bar%2===0)for(const k of[0,7])osc(o,t,q*31,'sawtooth',MF(root+k),MF(root+k)*1.002,.022,1.2,.7);
  if(!hot){if(i===0)osc(o,t,q*7,'triangle',MF(root-12),MF(root-12),.32,.02);if(i%4===2)for(let c=0;c<3;c++)osc(o,t+c*.045,.03,'sine',4300,4250,.022,.004);if(s%256===200)osc(o,t,2.2,'sine',MF(79),MF(74),.05,.4,5);}
  else{if(i%8===0||i===6||i===11)kick(o,t);if(i%8===4)snare(o,t);if(i%2===0)hat(o,t,.11);if(i%4===0||i===6||i===14)gtr(t,root-12+(i===14?3:0),q*.8,.10);osc(o,t,q*.9,'triangle',MF(root-12),MF(root-12),i%2?0.0001:.4,.004);}}
// The depot: a harmonium in no hurry, and the station clock.
const WAIT=[[50,57,65,69],[48,55,64,67],[46,53,62,65],[45,52,61,64]],AIR=[69,0,72,0,74,72,69,0,67,0,69,65,0,64,62,0];
function waiting(o,t,s,q){const i=s%16,bar=Math.floor(s/16)%8;if(i%4===0)osc(o,t,.03,'square',i%8?1900:2300,1500,.02,.001);if(i===0)for(const n of WAIT[bar%4])osc(o,t,q*15,'organ',MF(n),MF(n),.045,.4);if(i%8===0)osc(o,t,q*6,'triangle',MF(WAIT[bar%4][0]-12),MF(WAIT[bar%4][0]-12),.3,.03);if(bar>3&&i%2===0){const n=AIR[(bar%2)*8+(i>>1)];if(n)osc(o,t,q*3,'sine',MF(n+12),MF(n+12),.09,.03,5);}}
