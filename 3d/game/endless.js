// Endless night: waves in the hall, chapel and throne room, a score with kill chains, and the high score table.
"use strict";
const EN={}; // state of the current endless run
const PTS={bat:50,ghoul:100,acolyte:150,knight:500,drac:5000,beast:8000};
const COST={bat:.7,ghoul:1,acolyte:1.7,knight:4.5};
const DMUL=[.75,1,1.5],CAP=[10,13,16];
const inArena=k=>{const z=W.zone[k];return z===Z.hall||z===Z.chapel||z===Z.throne;};
let SPOTS=null;function findSpots(){SPOTS=[];for(let k=0;k<GW*GH;k++){if(W.solid[k]||W.blk[k]||W.liq[k]||DOORAT[k]||!inArena(k))continue;const x=(k%GW+.5)*C,z=(((k/GW)|0)+.5)*C;if(stand(x,z,W.fl[k],.55,2)!==null)SPOTS.push([x,z,k]);}}
function endlessStart(){if(!SPOTS)findSpots();Object.assign(EN,{wave:0,score:0,chain:0,ct:0,best:0,queue:[],spawnT:0,rest:4,bossOn:0,hurt:0,added:0,drawn:''});
  Object.assign(P,{x:40,z:63,y:1,yaw:Math.PI});G.endless=1;G.wmul=1;G.smul=1;G.hmul=1;E=[];IT=[];
  W.items.forEach(s=>{const k=cellAt(s.x,s.z);if(!inArena(k)&&!(W.zone[k]===Z.secret&&s.x<30&&s.z<38)||s.t.endsWith('key'))return;const gun=s.t==='shotgun'||s.t==='crossbow';IT.push({t:s.t,x:s.x,z:s.z,y:W.fl[k],respawn:gun?0:{relic:150,armor:90,flask:50,vial:45,garlic:35}[s.t]||30,hide:0});});
  for(const i of[0,1,2]){const d=W.doors[i];d.un=false;d.bar=1;}for(const i of[3,4]){const d=W.doors[i];d.un=true;d.want=d.open=1;d.stay=1;d.b.off=d.h+.02;}
  refillKegs();$('score').hidden=false;say('Endless night','They will not stop. How long can you last?');}
function refillKegs(){W.props.forEach((s,i)=>{if(s.keg&&W.zone[cellAt(s.x,s.z)]===Z.hall&&!KEGS.some(k=>k.id===i)&&Math.hypot(s.x-P.x,s.z-P.z)>3)KEGS.push({id:i,x:s.x,y:s.y,z:s.z,hp:18,fuse:0});});}
function nextWave(){const w=++EN.wave,D=G.diff;EN.hurt=0;G.hmul=1+.055*(w-1);G.wmul=Math.min(2.4,1+.035*(w-1));G.smul=Math.min(1.35,1+.012*(w-1));refillKegs();sfx('bell');
  EN.queue=[];if(w%5===0){bossWave(w);return;}
  let b=(5+w*2.3)*[.8,1,1.25][D];const pool=['ghoul','ghoul','bat'];if(w>1)pool.push('acolyte');if(w>5)pool.push('acolyte');if(w>3)pool.push('knight');let kn=0;
  while(b>.6){const t=pool[Math.floor(R(pool.length))];if(t==='knight'&&(b<4.5||kn>=1+Math.floor(w/4)))continue;if(t==='knight')kn++;b-=COST[t];EN.queue.push(t);}
  EN.spawnT=.8;say('Wave '+w,w===1?'Weapons are lying about. Find them.':w===4?'Steel boots on the stairs.':'');}
function bossWave(w){const beast=w%10===0,n=w/5,d=W.doors[4];EN.bossOn=1;d.want=0;d.un=false;PR=[];
  part(40,P.x,P.y+1,P.z,{v:5,c:[.12,.01,.03],s:.18,gr:-1,life:.8});Object.assign(P,{x:40,z:18.6,y:2,vx:0,vz:0,vy:0,yaw:Math.PI,pitch:0,lag:0});G.tint=[.3,0,.02,.95];sfx('tele');
  const e=mkFoe(beast?'beast':'drac',40,beast?7:5.4,{inv:1,st:'boss'});e.hp=e.max=e.d.hp*DIFF[G.diff].boss*(beast?.6:.65)*(1+.22*(n-1));e.act=beast?'roar':'intro';e.did=e.n=0;e.first=0;E.push(e);B=e;G.boss=beast?2:1;AU.boss=G.boss;AU.step=0;$('bossbar').hidden=false;$('bossname').textContent=beast?'Dracula, the Beast Unbound':'Count Dracula';
  say('Wave '+w,'Dracula drags you to his throne');if(!beast)speak(['“Still breathing? How tiresome.”','“We have all of eternity, you and I.”'][Math.floor(R(2))],3.5);}
function endlessKill(e,src){if(e.minion)return;const boss=e.d.boss;EN.chain++;EN.ct=3.5;EN.best=Math.max(EN.best,EN.chain);const m=Math.min(5,1+Math.floor(EN.chain/4)),p=Math.round(PTS[e.t]*m*(src==='stake'?2:1)*DMUL[G.diff]);EN.score+=p;if(boss)toast(`Dracula falls: ${fmt(p)}`);else if(src==='stake')toast(`Staked: ${fmt(p)}`);}
function endlessTick(dt){EN.ct-=dt;if(EN.ct<=0)EN.chain=0;const live=E.filter(e=>e.hp>0).length;
  if(EN.rest>0){EN.rest-=dt;if(EN.rest<=0)nextWave();}
  else if(EN.bossOn){if(!B){EN.bossOn=0;G.boss=0;AU.boss=0;const d=W.doors[4];d.un=true;d.want=1;for(const[t,o]of[['relic',0],['stakes',-1.6],['shells',1.6]])IT.push({t,x:40+o,z:12,y:2,drop:1,hide:0,pop:.4});waveDone();}}
  else{EN.spawnT-=dt;if(EN.queue.length&&EN.spawnT<=0&&live<CAP[G.diff]){EN.spawnT=Math.max(.25,1.1-EN.wave*.04);spawn(EN.queue.pop());}if(!EN.queue.length&&!live)waveDone();}
  // anything that loses the trail is brought back near the player
  for(const e of E)if(e.hp>0&&!e.d.boss&&!e.minion&&e.st==='chase'){const far=Math.hypot(e.x-P.x,e.z-P.z)>24||FF[cellAt(e.x,e.z)]<0;e.lost=far&&!e.los?(e.lost||0)+dt:0;if(e.lost>7){e.lost=0;const s=spot();if(s){e.x=s[0];e.z=s[1];e.y=W.fl[s[2]]+(e.d.fly?1.5:0);if(!e.d.fly){e.st='rise';e.up=0;}}}}
  const m=Math.min(5,1+Math.floor(EN.chain/4)),s=[EN.wave,EN.score,EN.queue.length+live,m,EN.chain?1:0].join();if(s!==EN.drawn){EN.drawn=s;$('swave').textContent=EN.wave?'Wave '+EN.wave:'Get ready';$('spts').textContent=fmt(EN.score);$('sleft').textContent=EN.bossOn?'Dracula':EN.rest>0?'Catch your breath':`${EN.queue.length+live} left`;$('smul').textContent=m>1?`Kill chain x${m}`:'';}}
function waveDone(){const b=Math.round(250*EN.wave*DMUL[G.diff]),u=EN.hurt?0:Math.round(500*DMUL[G.diff]);EN.score+=b+u;toast(`Wave ${EN.wave} cleared: ${fmt(b)}`);if(u)toast(`Untouched: ${fmt(u)}`);if(P.hp<100)P.hp=Math.min(100,P.hp+15);EN.rest=5;sfx('secret');}
function spot(){for(let i=0;i<60;i++){const s=SPOTS[Math.floor(R(SPOTS.length))],d=Math.hypot(s[0]-P.x,s[1]-P.z);if(d>7&&d<24&&FF[s[2]]>=0&&!E.some(e=>e.hp>0&&Math.hypot(e.x-s[0],e.z-s[1])<1.2))return s;}return null;}
function spawn(t){const s=spot();if(!s){EN.queue.push(t);return;}const e=mkFoe(t,s[0],s[1],{});e.hp=e.max=e.d.hp*G.hmul;if(e.d.fly)e.st='chase';else{e.st='rise';e.up=0;sfx('rise',e.x,e.z);part(16,e.x,e.y+.1,e.z,{v:2.2,c:[.16,.12,.09],s:.1,up:2,life:.8});}E.push(e);}
// ---- high scores: kept in this browser, and with the page itself where it can store data ----
const HS={list:[],db:null,note:'',last:null};
const fmt=n=>Math.round(n).toLocaleString('en-US'),SKEY='bloodkeep3d-scores';
const okRow=r=>r&&typeof r.id==='string'&&Number.isFinite(r.s)&&Number.isFinite(r.w);
const clean=r=>({id:r.id,n:String(r.n||'Hunter').slice(0,12),s:r.s,w:r.w,k:+r.k||0,t:+r.t||0,d:clamp(+r.d||0,0,2),at:+r.at||0,up:!!r.up});
const rank=a=>{const m={};for(const r of a)if(okRow(r))m[r.id]=clean(r);return Object.values(m).sort((a,b)=>b.s-a.s||a.at-b.at);};
function hsLocal(){try{const a=JSON.parse(localStorage.getItem(SKEY)||'[]');return Array.isArray(a)?a.filter(okRow).map(clean):[];}catch(e){return[];}}
function hsStore(){try{localStorage.setItem(SKEY,JSON.stringify(HS.mine.slice(0,30)));}catch(e){}}
function hsMerge(){HS.list=rank([...(HS.remote||[]),...HS.mine]).slice(0,10);hsDraw();}
async function hsPush(r){if(!HS.db)return;try{const{up,...d}=r;await HS.db.doc('scores/'+r.id).set(d);r.up=true;hsStore();}catch(e){HS.note='This score is saved in this browser only.';hsDraw();}}
async function hsInit(){HS.mine=rank(hsLocal());hsMerge();try{if(!window.claude||!claude.use)return;const db=await claude.use('db');if(!db)return;HS.db=db;
    db.collection('scores').orderBy('s','desc').limit(20).onSnapshot(q=>{HS.remote=q.docs.map(d=>Object.assign({},d.data(),{id:d.id}));hsMerge();},()=>{HS.db=null;});
    for(const r of HS.mine)if(!r.up&&r!==HS.last)await hsPush(r);}catch(e){}}
function hsDraw(){for(const el of document.querySelectorAll('.hs')){el.textContent='';if(!HS.list.length){const p=document.createElement('p');p.textContent='No scores yet. The first name on the wall could be yours.';el.append(p);continue;}
    const t=document.createElement('table'),h=t.createTHead().insertRow();for(const c of['','Name','Score','Wave','Difficulty']){const x=document.createElement('th');x.textContent=c;h.append(x);}const b=t.createTBody();
    HS.list.forEach((r,i)=>{const w=b.insertRow();if(HS.last&&r.id===HS.last.id)w.className='me';for(const c of[i+1,r.n,fmt(r.s),r.w,DIFF[r.d].n])w.insertCell().textContent=c;});el.append(t);if(HS.note){const p=document.createElement('p');p.textContent=HS.note;el.append(p);}}}
function endlessOver(){const s=G.stats;G.mode='over';release();AU.playing=false;msgClear();$('score').hidden=true;$('bossbar').hidden=true;$('oscore').textContent=fmt(EN.score);$('oline').textContent=`Wave ${EN.wave}, ${s.kills} put to rest, best chain ${EN.best}, ${Math.floor(s.time/60)}:${String(Math.floor(s.time%60)).padStart(2,'0')} survived`;
  let n='Hunter';try{n=localStorage.getItem('bloodkeep3d-name')||n;}catch(e){}HS.note='';
  const r=HS.last={id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),n,s:EN.score,w:EN.wave,k:s.kills,t:Math.round(s.time),d:G.diff,at:Date.now(),up:false};const made=EN.score>0&&(HS.list.length<10||EN.score>HS.list[9].s);
  if(made){HS.mine=rank([...HS.mine,r]);HS.last=HS.mine.find(q=>q.id===r.id);hsStore();$('hname').value=n;}else HS.last=null;$('nform').hidden=!made;$('otitle').textContent=made&&(!HS.list.length||EN.score>HS.list[0].s)?'New high score':'The night wins';hsMerge();show('over');}
function hsCommit(){const r=HS.last;if(!r||$('nform').hidden)return;r.n=($('hname').value.trim()||'Hunter').slice(0,12);try{localStorage.setItem('bloodkeep3d-name',r.n);}catch(e){}$('nform').hidden=true;hsStore();hsMerge();hsPush(r);}
function endlessUI(){const set=m=>{G.pick=m;const E_=m==='endless',sv=!E_&&SAVE.cleared.hollow;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));$('blurb').textContent=E_?'No way out. Wave after wave, with Dracula every fifth. Chain kills to multiply your score, and stake them for double.':sv?'The depot is open, and so is every line you have reached. Or start again from Dead Holler.':'It starts in the hills, at the end of a road in Appalachia. From there the train goes to every other hunt, and to Dracula.';$('title').classList.toggle('endless',E_);$('controls').hidden=E_;$('board').hidden=!E_;$('cont').hidden=!sv;};
  setMode=set;document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>set(b.dataset.mode));set('hunt');$('nform').onsubmit=e=>{e.preventDefault();hsCommit();};$('oagain').onclick=()=>{hsCommit();play(G.diff,false,true);};$('otitleb').onclick=()=>{hsCommit();toTitle();set('endless');};hsInit();}
let setMode=()=>{};
