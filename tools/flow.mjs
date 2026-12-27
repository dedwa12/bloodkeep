// Plays through the screens with real clicks: title, Dead Holler, depot, castle, back, reload.  Also checks where things were placed.
import {open} from './shot.mjs';
const {b,p}=await open({noloop:false,vp:{width:1100,height:620},url:process.argv[2]});const say=(n,v)=>console.log(n,JSON.stringify(v));let shots=0;const snap=async n=>{if(!process.env.SHOTS)return;await p.screenshot({path:`/tmp/f_${n}.jpg`,type:'jpeg',quality:80});};
const st=()=>p.evaluate(()=>({lv:W.id,mode:G.mode,x:+P.x.toFixed(1),z:+P.z.toFixed(1),weps:P.weps.join(''),bul:P.bul,she:P.she,theme:AU.theme}));
const until=(f,a)=>p.waitForFunction(f,a,{timeout:15000});
await snap('title');say('continue hidden',await p.evaluate(()=>$('cont').hidden));
await p.click('[data-diff="1"]');await until(()=>G.mode==='play'&&W.id==='hollow');say('hollow',await st());
await p.keyboard.down('w');await p.waitForTimeout(900);await p.keyboard.up('w');say('walked',await st());await snap('start');
await p.keyboard.press('Tab');await p.evaluate(()=>SEEN.fill(1));await p.waitForTimeout(300);await snap('map');await p.keyboard.press('Tab');
say('placement',await p.evaluate(()=>{const bad=[];for(const id of ['hollow','castle','depot']){useLevel(id);const s=cellAt(W.start.x,W.start.z),F=new Set([s]),q=[s];for(const k of q)for(const n of[k-1,k+1,k-GW,k+GW]){if(F.has(n)||W.solid[n]||W.blk[n]||cut(k,n)||W.fl[n]-W.fl[k]>STEP)continue;F.add(n);q.push(n);}
  for(const o of [...W.items,...W.enemies,...W.exits,...W.props.filter(p=>p.keg)]){const k=cellAt(o.x,o.z),e=o.d&&FOE[o.t]?.r;if(!F.has(k)||(W.enemies.includes(o)&&stand(o.x,o.z,W.fl[k],FOE[o.t].r,FOE[o.t].h*.86)===null)||(W.items.includes(o)&&stand(o.x,o.z,W.fl[k],.1,.5)===null))bad.push([id,o.t||o.s||'exit',o.x/2-.5,o.z/2-.5]);}}useLevel('hollow');return bad;}));
await p.evaluate(()=>{P.weps[2]=1;P.she=30;E=[];const d=W.doors[1];blow(d);G.exit=1;P.x=46.8;P.z=13;P.y=1.5;P.yaw=Math.PI;});await p.waitForTimeout(200);await snap('train');await p.keyboard.down('w');await until(()=>G.mode==='win');await p.keyboard.up('w');await p.waitForTimeout(200);say('win',await p.evaluate(()=>[$('whead').textContent,$('again').textContent]));await snap('win');
await p.click('#again');await until(()=>G.mode==='play'&&W.id==='depot');await p.waitForTimeout(500);say('depot',await st());await snap('depot');
await p.evaluate(()=>{P.x=32;P.z=18;P.yaw=2.2;});await p.waitForTimeout(400);say('chief',await p.evaluate(()=>$('sub').textContent));await snap('chief');
await p.evaluate(()=>{P.x=36;P.z=15;P.yaw=Math.PI;});await p.keyboard.down('w');await until(()=>W.id==='castle'&&G.mode==='play');await p.keyboard.up('w');say('castle',await st());
await p.keyboard.press('p');await p.waitForTimeout(150);say('pause',await p.evaluate(()=>[G.mode,$('quit').textContent,$('restart').textContent]));await p.click('#quit');await until(()=>W.id==='depot'&&G.mode==='play');say('back',await st());
await p.evaluate(()=>{P.x=24;P.z=15;P.yaw=Math.PI;});await p.keyboard.down('w');await until(()=>W.id==='hollow'&&G.mode==='play');await p.keyboard.up('w');say('hollow again',await st());
await p.reload();await p.waitForFunction(()=>window.READY&&G.mode==='title');await p.waitForTimeout(200);await snap('title2');say('continue shown',await p.evaluate(()=>!$('cont').hidden));await p.click('#cont');await until(()=>W.id==='depot'&&G.mode==='play');say('continued',await st());
await p.evaluate(()=>{hurt(0);$('pause');pause();});await p.click('#quit');say('title',await p.evaluate(()=>[G.mode,W.id]));await p.click('[data-mode=endless]');await p.click('[data-diff="0"]');await until(()=>G.endless===1&&G.mode==='play');say('endless',await st());
await b.close();
