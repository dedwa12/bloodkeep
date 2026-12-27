import {open} from './shot.mjs';import fs from 'fs';const {b,p}=await open({vp:{width:640,height:400}});await p.evaluate(fs.readFileSync('bot.js','utf8'));
for(let i=0;i<3;i++)console.log(process.argv[2],JSON.stringify(await p.evaluate(d=>runEndless(d,1200),+process.argv[2])));
console.log(await p.evaluate(()=>{$('hname').value='<b>Dyl';hsCommit();return [HS.list.map(r=>[r.n,r.s,r.w]),document.querySelector('#over .hs').textContent,localStorage.length];}));await b.close();
