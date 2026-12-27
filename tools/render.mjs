import fs from 'fs';
import {chromium} from 'playwright';
const jobs=JSON.parse(fs.readFileSync('jobs.json'));const only=process.argv[2]?process.argv[2].split(','):null;const ss=+(process.argv[3]||3);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage();pg.on('console',m=>console.log(m.text()));
await pg.setContent('<canvas id=c></canvas>');
const common=fs.readFileSync('common.glsl','utf8'),main=fs.readFileSync('main.glsl','utf8');
await pg.evaluate(()=>{const c=document.getElementById('c');window.gl=c.getContext('webgl2',{antialias:false,premultipliedAlpha:false});
 window.mk=(fs)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}'],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.log('ERR '+gl.getShaderInfoLog(h));gl.attachShader(p,h);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.log(gl.getProgramInfoLog(p));return p;};
 window.draw=(p,W,H,u)=>{gl.canvas.width=W;gl.canvas.height=H;gl.viewport(0,0,W,H);gl.useProgram(p);const L=n=>gl.getUniformLocation(p,n);
  gl.uniform4fv(L('uA'),u.A||[0,0,0,0]);gl.uniform4fv(L('uB'),u.B||[0,0,0,0]);gl.uniform1f(L('uAng'),u.ang||0);gl.uniform1f(L('uPitch'),u.pitch||0);gl.uniform1f(L('uPersp'),u.persp||0);gl.uniform3fv(L('uCam'),u.cam);gl.uniform2f(L('uRes'),W,H);gl.uniform2f(L('uOff'),0,0);gl.uniform1i(L('uItem'),u.item||0);
  gl.drawArrays(gl.TRIANGLES,0,3);const a=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s);};});
fs.mkdirSync('raw',{recursive:true});
for(const [model,fr] of Object.entries(jobs)){if(only&&!only.includes(model))continue;const t=Date.now();
 const src=common+fs.readFileSync(fr.src+'.glsl','utf8')+main;
 await pg.evaluate(s=>{window.P=mk(s)},src);
 for(const f of fr.frames){const W=f.w*ss,H=f.h*ss;const s=await pg.evaluate(([W,H,u])=>draw(P,W,H,u),[W,H,f]);fs.writeFileSync(`raw/${f.n}.bin`,Buffer.from(s,'base64'));}
 console.log(model,fr.frames.length,(Date.now()-t)/1000+'s');}
await b.close();
