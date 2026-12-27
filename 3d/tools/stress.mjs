// Shots of play in motion plus triangle counts: node stress.mjs
import {open} from './shot.mjs';const {b,p}=await open({vp:{width:960,height:540}});
const T=await p.evaluate(()=>{G.px=100;fit();const o={};for(const l of['hollow','castle','depot']){useLevel(l);start(1);let m=0,at='',n=0,ms=0;for(let k=0;k<GW*GH;k+=37){if(W.solid[k])continue;P.x=(k%GW+.5)*C;P.z=((k/GW|0)+.5)*C;P.y=W.fl[k];for(let a=0;a<4;a++){P.yaw=a*1.57;G.time+=.02;const t=performance.now();render();ms+=performance.now()-t;n++;if(GLR.tris>m){m=GLR.tris;at=[P.x,P.z,P.yaw].join();}}}o[l]={max:m,at,views:n,jsms:+(ms/n).toFixed(2),err:GLR.gl.getError()};}G.px=720;fit();return o;});console.log(JSON.stringify(T));
const sh=async(n,f)=>{await p.evaluate(f);await p.waitForTimeout(200);await p.evaluate(()=>{render();});await p.screenshot({path:`/tmp/x_${n}.jpg`,type:'jpeg',quality:85});};
const go=`(lv,x,z,yaw,w)=>{useLevel(lv);start(1);G.god=1;show(null);AU.playing=false;$('zone').className='';P.x=x;P.z=z;P.y=W.fl[cellAt(x,z)];P.yaw=yaw;P.weps=[1,1,1,1];P.wep=w;P.she=20;P.sta=90;for(let i=0;i<3;i++){step(1/60);render();}}`;
await sh('reload',`(${go})('castle',40,64,3.14,2);fire();for(let i=0;i<26;i++){step(1/60);render();}`);
await sh('fire',`(${go})('castle',40,64,3.14,1);{E=[mkFoe('ghoul',39.2,60,{st:'chase'}),mkFoe('ghoul',41.5,57,{st:'chase'}),mkFoe('acolyte',38,54,{st:'chase'})];P.cool=0;fire();for(let i=0;i<3;i++){step(1/60);render();}}`);
await sh('dead',`(${go})('castle',40,64,3.14,3);{E=[mkFoe('ghoul',39,60.5),mkFoe('knight',40.6,59.6),mkFoe('acolyte',37.6,60)];for(const e of E){e.yaw=0;kill(e);}for(let i=0;i<46;i++){step(1/60);render();}}`);
await sh('shots',`(${go})('hollow',47,60,3.14,1);{const f=(k,x,o)=>PR.push(Object.assign({k,x,y:1.5,z:57.6,vx:1,vy:0,vz:3,t:.3,dmg:0,yaw:0},o));f('blood',46);f('acid',46.8);f('rock',47.6);f('dust',48.4);f('wave',47,{y:2.3});f('stake',45.4,{vx:3,vy:1});f('vial',49);E=[];G.time+=.02;render();}`);
await sh('forest',`(${go})('hollow',47,60,2.2,1);render();`);await sh('corn',`(${go})('hollow',21,64,-1.57,1);render();`);
await sh('chief',`(${go})('depot',33,22.6,2.65,1);render();`);await sh('chapel',`(${go})('castle',40,28,3.14,2);render();`);
await sh('drac',`(${go})('castle',40,14,3.14,2);{E=[];bossStart();B.act='fan';B.tm=.3;B.did=0;B.n=0;B.inv=0;for(let i=0;i<50;i++){step(1/60);render();}}`);
await b.close();
