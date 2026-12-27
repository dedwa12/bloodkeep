import {open} from './shot.mjs';
const {b,p}=await open({vp:{width:1200,height:630}});
await p.evaluate(()=>{G.time=3;render();});await p.waitForTimeout(300);
await p.screenshot({path:'../game/thumb.jpg',type:'jpeg',quality:86});await b.close();
