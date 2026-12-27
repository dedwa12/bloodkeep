import {open} from './shot.mjs';const {b,p}=await open({noloop:false,vp:{width:640,height:400},url:process.argv[2]});
await p.click('[data-diff="1"]');await p.waitForTimeout(400);await p.keyboard.down('w');await p.waitForTimeout(2500);await p.keyboard.up('w');await p.mouse.down();await p.waitForTimeout(500);await p.mouse.up();await p.mouse.move(400,200);
console.log(await p.evaluate(()=>({mode:G.mode,z:P.z,bul:P.bul,lock:!!document.pointerLockElement,free:G.free,au:AU.on,t:G.time.toFixed(1)})));
await p.keyboard.press('p');await p.waitForTimeout(200);console.log(await p.evaluate(()=>[G.mode,!$('pause').hidden]));await p.click('#resume');await p.waitForTimeout(200);console.log(await p.evaluate(()=>G.mode));
await p.evaluate(()=>{G.god=0;hurt(999,0,0);});await p.waitForTimeout(4500);console.log(await p.evaluate(()=>[G.mode,!$('dead').hidden]));await p.click('#retry');await p.waitForTimeout(300);console.log(await p.evaluate(()=>[G.mode,P.hp]));await b.close();
