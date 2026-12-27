// The gallery cover: node thumb.mjs
import {open} from './shot.mjs';const {b,p}=await open({vp:{width:1200,height:675}});await p.waitForTimeout(300);await p.evaluate(()=>{G.time+=.1;render();render();});await p.screenshot({path:'../game/thumb.jpg',type:'jpeg',quality:84});await b.close();
