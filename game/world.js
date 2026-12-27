// The castle: grid layout, props, collision, ray casting, light baking.
"use strict";
const GW=40,GH=46,C=2; // cells, metres per cell
const W={solid:new Uint8Array(GW*GH).fill(1),fl:new Float32Array(GW*GH),ce:new Float32Array(GW*GH),wt:new Uint8Array(GW*GH),ft:new Uint8Array(GW*GH),ct:new Uint8Array(GW*GH),sky:new Uint8Array(GW*GH),liq:new Uint8Array(GW*GH),blk:new Uint8Array(GW*GH),zone:new Uint8Array(GW*GH),
  bucket:Array.from({length:GW*GH},()=>[]),boxes:[],doors:[],lights:[],quads:[],props:[],shafts:[],enemies:[],items:[]};
const Z={court:1,hall:2,library:3,crypt:4,bones:5,chapel:6,throne:7,secret:8,stairs:9};
const ZNAME=['','The Forecourt','The Great Hall','The Library','The Crypt','The Ossuary','The Black Chapel','The Throne Room','A Secret Place','The Undercroft Stair'];
const ci=(x,y)=>y*GW+x;
function room(x,y,w,h,o){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const k=ci(i,j);W.solid[k]=0;W.fl[k]=o.f;W.ce[k]=o.c;W.wt[k]=T[o.w];W.ft[k]=T[o.ft];W.ct[k]=T[o.ct||'vault'];W.sky[k]=o.sky?1:0;W.liq[k]=o.liq?1:0;W.zone[k]=o.z;}}
function floorTex(x,y,w,h,t){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)W.ft[ci(i,j)]=T[t];}
function addBox(x0,y0,z0,x1,y1,z1,tex,o={}){const b={x0,y0,z0,x1,y1,z1,tex:T[tex],top:T[o.top||tex],front:o.front?T[o.front]:-1,side:o.side||'',fit:!!o.fit,solid:o.solid!==false,dyn:!!o.dyn,hide:!!o.hide,off:0};
  W.boxes.push(b);if(!b.solid)return b;
  for(let j=Math.floor(z0/C);j<=Math.floor((z1-1e-4)/C);j++)for(let i=Math.floor(x0/C);i<=Math.floor((x1-1e-4)/C);i++){if(i<0||j<0||i>=GW||j>=GH)continue;const k=ci(i,j);W.bucket[k].push(b);
    const cx=(i+.5)*C,cz=(j+.5)*C;if(!b.dyn&&cx>x0-.3&&cx<x1+.3&&cz>z0-.3&&cz<z1+.3&&y1>W.fl[k]+.62&&y0<W.fl[k]+1.6)W.blk[k]=1;}
  return b;}
function column(x,z,r,y0,y1,tex='column'){const h=.45;W.quads.push({col:1,x,z,r,y0:y0+h,y1:y1-h,tex:T[tex]});const b=r*1.28;
  addBox(x-b,y0,z-b,x+b,y0+h,z+b,tex);addBox(x-b,y1-h,z-b,x+b,y1,z+b,tex,{solid:false});addBox(x-r*.9,y0+h,z-r*.9,x+r*.9,y1-h,z+r*.9,tex,{hide:true});}
// decoration quad on the wall of open cell (gx,gy), facing away from side d: n,s,e,w
function deco(gx,gy,d,tex,y0,h,w=2,off=.03){const cx=(gx+.5)*C,cz=(gy+.5)*C,e=C/2-off;const p={n:[cx,cz-e,0,1],s:[cx,cz+e,0,-1],w:[cx-e,cz,1,0],e:[cx+e,cz,-1,0]}[d];W.quads.push({x:p[0],z:p[1],nx:p[2],nz:p[3],y0,h,w,tex:T[tex]});return p;}
function light(x,y,z,c,rad){W.lights.push({x,y,z,r:c[0],g:c[1],b:c[2],rad});}
const FIRE=[2.1,1.02,.36],CANDLE=[1.7,.92,.40];
function torch(gx,gy,d,y){const p=deco(gx,gy,d,'iron',y,.01,.01);const x=p[0]+p[2]*.12,z=p[1]+p[3]*.12;W.props.push({s:'torch',n:3,x,y,z,r:0});light(x+p[2]*.5,y+.75,z+p[3]*.5,FIRE,9.5);}
function cand(x,z,y){W.props.push({s:'cand',n:3,x,y,z,r:.22,h:1.7});addBox(x-.18,y,z-.18,x+.18,y+1.5,z+.18,'gold',{hide:true});light(x,y+1.95,z,CANDLE,7.5);}
function chand(x,z,y){W.props.push({s:'chand',n:3,x,y,z,r:0});light(x,y-.2,z,[2.3,1.25,.55],15);}
function win(gx,gy,d,y,c=[1.5,.32,.42],L=1){const p=deco(gx,gy,d,'glassB',y,2,2,.05);deco(gx,gy,d,'glassT',y+2,2,2,.05);light(p[0]+p[2]*1.3,y+1.9,p[1]+p[3]*1.3,c.map(v=>v*.55),8);if(L)W.shafts.push({x:p[0],z:p[1],nx:p[2],nz:p[3],y,h:3.4,c});}
function door(cells,ax,lock,tex='door',o={}){const xs=cells.map(c=>c[0]),ys=cells.map(c=>c[1]);const k=ci(cells[0][0],cells[0][1]),f=W.fl[k],h=W.ce[k]-f;const th=o.thick||.16;
  const x0=ax==='x'?(Math.min(...xs)+.5)*C-th:Math.min(...xs)*C,x1=ax==='x'?(Math.min(...xs)+.5)*C+th:(Math.max(...xs)+1)*C,z0=ax==='z'?(Math.min(...ys)+.5)*C-th:Math.min(...ys)*C,z1=ax==='z'?(Math.min(...ys)+.5)*C+th:(Math.max(...ys)+1)*C;
  const b=addBox(x0,f,z0,x1,f+h,z1,tex,{dyn:true,fit:!o.nofit});const D={id:W.doors.length,b,cells:cells.map(c=>ci(c[0],c[1])),x:(x0+x1)/2,z:(z0+z1)/2,y:f,h,ax,lock,open:0,want:0,hold:0};W.doors.push(D);return D;}
const foe=(t,gx,gy,o={})=>W.enemies.push(Object.assign({t,x:(gx+.5)*C,z:(gy+.5)*C},o));
const item=(t,gx,gy,o={})=>W.items.push(Object.assign({t,x:(gx+.5)*C,z:(gy+.5)*C},o));
const coffin=(gx,gy,ns)=>{const x=(gx+.5)*C,z=(gy+.5)*C,f=W.fl[ci(gx,gy)],a=ns?.5:1,b=ns?1:.5;addBox(x-a-.08,f,z-b-.08,x+a+.08,f+.22,z+b+.08,'column');addBox(x-a,f+.22,z-b,x+a,f+.85,z+b,'plank',{top:'coffin'});};
(function build(){
  // Forecourt
  room(14,36,12,9,{f:0,c:9,w:'stone',ft:'cobble',sky:1,z:Z.court});
  floorTex(14,36,3,9,'rubble');floorTex(23,36,3,9,'rubble');floorTex(17,43,1,2,'rubble');
  room(18,35,4,1,{f:.5,c:5.5,w:'stone',ft:'flag',ct:'slate',z:Z.court});
  room(19,34,2,1,{f:1,c:4.6,w:'stone',ft:'flag',z:Z.court});
  // Great hall
  room(15,22,10,12,{f:1,c:6.4,w:'stone',ft:'flag',z:Z.hall});room(17,22,6,12,{f:1,c:10,w:'stone',ft:'marble',z:Z.hall});floorTex(19,22,2,12,'carpet');
  room(17,22,6,1,{f:1.5,c:10,w:'stone',ft:'marble',z:Z.hall});floorTex(19,22,2,1,'carpet');
  for(const z of[24,26,28,30,32])for(const x of[17,23]){column(x*2,z*2,.5,1,6.4);}
  // Library
  room(14,27,1,1,{f:1,c:4.4,w:'stone',ft:'plank',z:Z.library});
  room(4,23,10,10,{f:1,c:6.2,w:'damask',ft:'plank',ct:'plank',z:Z.library});
  room(3,27,1,1,{f:1,c:4.4,w:'stone',ft:'plank',z:Z.secret});room(1,26,2,3,{f:1,c:4.6,w:'stone',ft:'flag',z:Z.secret});
  for(const r of[25,28,30])for(const x of[5,9])addBox(x*2,1,r*2+.55,(x+3)*2,4,r*2+1.45,'books',{top:'plank'});
  for(const x of[4,6,8,10,12])addBox(x*2,1,46,x*2+2,5,46.45,'books',{top:'plank'});
  for(const y of[24,29,31])addBox(8,1,y*2,8.45,5,y*2+2,'books',{top:'plank'});
  addBox(8,1,54,8.45,4.4,56,'books',{top:'plank',solid:false,dyn:false,hide:true});
  // Undercroft stair, crypt
  room(25,27,1,1,{f:1,c:4.4,w:'stone',ft:'flag',z:Z.stairs});
  for(let i=0;i<6;i++){room(26+i,27,1,1,{f:.5-i*.5,c:4.2-i*.5,w:'brick',ft:'flag',ct:'slate',z:Z.stairs});addBox((26+i)*2,-3,54,(26+i)*2+1,.75-i*.5,56,'flag');}
  room(32,22,7,12,{f:-2,c:2.4,w:'brick',ft:'flag',z:Z.crypt});room(35,24,1,3,{f:-2.5,c:2.4,w:'brick',ft:'blood',liq:1,z:Z.crypt});room(35,28,1,4,{f:-2.5,c:2.4,w:'brick',ft:'blood',liq:1,z:Z.crypt});
  for(const z of[24,26,30,32])for(const x of[34,37])column(x*2,z*2,.38,-2,2.4);
  for(const y of[23,25,29,31])coffin(38,y,0);for(const y of[23,25,30,32])coffin(32,y,0);
  room(35,21,1,1,{f:-2,c:1.4,w:'brick',ft:'flag',z:Z.secret});room(34,19,3,2,{f:-2,c:1.6,w:'bones',ft:'flag',z:Z.secret});
  // Ossuary and way back
  room(35,34,1,1,{f:-2,c:1.2,w:'bones',ft:'flag',z:Z.bones});room(31,35,8,7,{f:-2.5,c:2.6,w:'bones',ft:'rubble',ct:'slate',z:Z.bones});
  for(let i=0;i<5;i++){room(26+i,38,1,1,{f:-i*.5,c:3.4-i*.5,w:'brick',ft:'flag',ct:'slate',z:Z.stairs});if(i)addBox((26+i)*2,-3.4,76,(26+i)*2+1,-i*.5+.25,78,'flag');}
  addBox(69,-2.5,80.4,73,-1.5,81.6,'bones',{top:'column'});coffin(32,36,1);coffin(38,36,1);coffin(32,41,1);coffin(38,41,1);
  for(const x of[33,37])for(const y of[37,40])column(x*2,y*2,.42,-2.5,2.6);
  // Chapel
  room(19,21,2,1,{f:1.5,c:5.4,w:'stone',ft:'carpet',z:Z.chapel});room(14,12,12,9,{f:1.5,c:10,w:'stone',ft:'flag',z:Z.chapel});floorTex(19,12,2,9,'carpet');
  room(17,12,6,1,{f:2,c:10,w:'stone',ft:'marble',z:Z.chapel});floorTex(19,12,2,1,'carpet');
  for(const y of[14,16,18])for(const x of[15,22]){addBox(x*2+.4,1.5,y*2+.7,x*2+5.6,1.95,y*2+1.4,'plank');addBox(x*2+.4,1.5,y*2+1.3,x*2+5.6,2.5,y*2+1.45,'plank');}
  for(const y of[14,17,20])for(const x of[15,25])column(x*2,y*2,.45,1.5,10);
  room(13,16,1,1,{f:1.5,c:4.6,w:'stone',ft:'flag',z:Z.secret});room(11,15,2,3,{f:1.5,c:4.6,w:'stone',ft:'flag',z:Z.secret});
  // Throne room
  room(19,11,2,1,{f:2,c:6.2,w:'stone',ft:'carpet',z:Z.throne});room(11,1,18,10,{f:2,c:13,w:'stone',ft:'marble',z:Z.throne});floorTex(19,3,2,8,'carpet');
  room(17,1,6,2,{f:2.5,c:13,w:'stone',ft:'marble',z:Z.throne});room(18,1,4,1,{f:3,c:13,w:'stone',ft:'marble',z:Z.throne});floorTex(19,1,2,2,'carpet');
  for(const x of[11,27])room(x,1,2,2,{f:1.5,c:13,w:'stone',ft:'blood',liq:1,z:Z.throne});
  for(const z of[4,8])for(const x of[15,25])column(x*2,z*2,.8,2,13);
  addBox(39.1,3,2.2,40.9,3.6,3.4,'gold',{top:'carpet'});addBox(39,3,2.05,41,6,2.35,'gold',{front:'banner'});addBox(38.9,3,2.1,39.25,4.2,3.4,'gold');addBox(40.75,3,2.1,41.1,4.2,3.4,'gold');addBox(38.8,6,2.02,39.2,6.6,2.4,'gold');addBox(40.8,6,2.02,41.2,6.6,2.4,'gold');
  // Forecourt dressing
  for(const [x,y,w]of[[14,38],[15,40],[14,42],[24,37],[25,39],[24,41],[25,43],[16,37]]){const cx=x*2+1,cz=y*2+1;addBox(cx-.42,0,cz-.1,cx+.42,1.15,cz+.1,'tomb',{fit:true});addBox(cx-.5,0,cz+.1,cx+.5,.14,cz+1.6,'rubble',{solid:false});}
  for(let x=14;x<26;x++){addBox(x*2+.2,9,71-0.6,x*2+1.2,10,72,'stone',{solid:false});}
  for(let y=36;y<45;y++){addBox(27.3,9,y*2+.2,28,10,y*2+1.2,'stone',{solid:false});addBox(52,9,y*2+.2,52.7,10,y*2+1.2,'stone',{solid:false});}
  deco(19,44,'s','gate',0,5,2);deco(20,44,'s','gate',0,5,2);
  W.props.push({s:'tree',x:31,y:0,z:87,r:.2},{s:'tree',x:49.5,y:0,z:73.5,r:.2},{s:'tree',x:29.2,y:0,z:74,r:.2});
  // Doors
  door([[19,34],[20,34]],'z',null);door([[14,27]],'x',null);door([[25,27]],'x','silver');door([[19,21],[20,21]],'z','ruby');
  door([[19,11],[20,11]],'z','seal','seal',{nofit:false});door([[26,38]],'x','back');
  door([[3,27]],'x','secret','books',{thick:.99});door([[35,21]],'z','secret','brick',{thick:.99,nofit:true});door([[13,16]],'x','secret','banner',{thick:.99});
  // Lights
  torch(18,36,'n',2.2);torch(21,36,'n',2.2);torch(15,36,'n',2);torch(24,36,'n',2);torch(14,41,'w',2);torch(25,38,'e',2.6);
  for(const y of[23,25,27,29,31,33]){if(y!==27){win(15,y,'w',2);win(24,y,'e',2);}}
  chand(40,50,7.6);chand(40,61,7.6);torch(18,33,'s',3);torch(21,33,'s',3);torch(17,22,'n',3.2);torch(22,22,'n',3.2);torch(15,26,'w',2.4);torch(24,28,'e',2.4);torch(24,26,'e',2.4);torch(15,28,'w',2.4);
  deco(17,22,'n','banner',5.6,3.6);deco(22,22,'n','banner',5.6,3.6);deco(19,22,'n','banner',6,3.4);deco(20,22,'n','banner',6,3.4);deco(18,33,'s','banner',5.4,3.4);deco(21,33,'s','banner',5.4,3.4);
  for(const y of[24,28,32]){deco(17,y,'w','banner',6.6,3);deco(22,y,'e','banner',6.6,3);}
  cand(9.6,49,1);cand(26,48,1);cand(17,53.2,1);cand(17,58.8,1);cand(26.4,64.6,1);cand(9,64.6,1);chand(17,54,4.9);light(3.6,2.8,54,[1.6,.5,.3],6);
  addBox(13.4,1,63.2,17.6,1.9,64.8,'plank');W.props.push({s:'skulls',x:14.2,y:1.9,z:64,r:0,k:.4},{s:'cand0',x:16.8,y:1.9,z:64,r:0,k:.45});light(16.8,2.9,63.8,CANDLE,4.5);
  torch(28,27,'n',1.6);torch(31,27,'s',.3);
  for(const y of[24,27,32])torch(32,y,'w',-.6);for(const y of[24,27,32])torch(38,y,'e',-.6);light(71,-1.6,51,[1.3,.1,.09],5.5);light(71,-1.6,60,[1.3,.1,.09],6.5);light(71,-.4,40,[.4,1.1,1.5],6);
  torch(33,35,'n',-.8);torch(37,35,'n',-.8);torch(33,41,'s',-.8);torch(37,41,'s',-.8);torch(38,38,'e',-.8);torch(28,38,'n',.4);cand(68.4,81,-2.5);cand(73.6,81,-2.5);
  for(const y of[13,15,18]){win(14,y,'w',4,[1.3,.30,.75]);win(25,y,'e',4,[1.3,.30,.75]);}
  for(const x of[31,49])for(const z of[27,40])cand(x,z,1.5);cand(36.6,25.2,2);cand(43.4,25.2,2);chand(40,33,7.4);torch(18,20,'s',3.4);torch(21,20,'s',3.4);deco(17,12,'n','banner',4.4,4);deco(22,12,'n','banner',4.4,4);deco(16,12,'n','banner',4.4,4);deco(23,12,'n','banner',4.4,4);light(23.6,3.4,33,[.5,.8,1.6],6);
  for(const x of[14,16,23,25])win(x,1,'n',5,[1.7,.22,.26]);win(19,1,'n',7.4,[2,.3,.3]);win(20,1,'n',7.4,[2,.3,.3]);for(const y of[4,7,9]){win(11,y,'w',5,[1.6,.24,.34]);win(28,y,'e',5,[1.6,.24,.34]);}
  cand(35.4,5,2.5);cand(44.6,5,2.5);for(const [x,z]of[[27,20.6],[53,20.6],[24,13],[56,13]])cand(x,z,2);chand(33,12,9.4);chand(47,12,9.4);torch(17,10,'s',4);torch(22,10,'s',4);light(24,2.4,4,[1.5,.1,.1],7);light(56,2.4,4,[1.5,.1,.1],7);
  deco(18,10,'s','banner',7,5);deco(21,10,'s','banner',7,5);deco(18,1,'n','banner',7,5);deco(21,1,'n','banner',7,5);
  // Kegs and bones
  for(const [x,z,y]of[[30.8,46.8,1],[49.2,65.2,1],[49.4,63.6,1],[26.4,46.9,1],[75.6,66.4,-2],[65,46,-2],[63.6,82.6,-2.5],[76,76,-2.5],[33,77,0]])W.props.push({s:'keg',x,y,z,r:.36,h:1,keg:1});
  for(const [x,z,y]of[[77,71,-2.5],[70,71,-2.5],[63.2,75,-2.5],[71,38.6,-2],[31,57.4,1],[23.2,30.7,1.5]])W.props.push({s:'skulls',x,y,z,r:0});
  // The dead and the damned.  d: lowest difficulty they appear on
  foe('ghoul',20,38,{yaw:0});foe('ghoul',16,39,{rise:1});foe('ghoul',24,40,{rise:1});foe('bat',22,37);foe('bat',16,42,{d:1});foe('ghoul',24,42,{d:2,rise:1});
  foe('ghoul',18,29);foe('ghoul',21,28);foe('acolyte',19,23);foe('ghoul',16,25);foe('ghoul',23,31,{d:1});foe('acolyte',22,24,{d:1});foe('bat',20,26);foe('bat',19,27,{d:2});
  foe('acolyte',8,24);foe('acolyte',12,29,{d:1});foe('ghoul',8,27);foe('ghoul',5,29);foe('acolyte',5,26);foe('ghoul',10,31,{d:1});foe('bat',6,32);foe('knight',9,23,{d:2});
  foe('ghoul',30,27);foe('ghoul',33,24,{rise:1});foe('ghoul',36,23,{rise:1});foe('ghoul',37,27);foe('acolyte',36,32);foe('acolyte',33,28,{d:1});foe('ghoul',33,31,{rise:1});foe('ghoul',37,29,{rise:1,d:1});foe('bat',34,33);foe('bat',36,33,{d:1});
  foe('acolyte',35,38);foe('ghoul',32,38);foe('ghoul',37,38,{d:1});
  for(const [t,x,y,d]of[['ghoul',33,38],['ghoul',37,39],['ghoul',34,36],['ghoul',36,36,1],['knight',35,35,1]])foe(t,x,y,{wave:'ruby1',rise:1,d});
  for(const [t,x,y,d]of[['knight',19,29],['acolyte',17,23],['acolyte',22,23],['ghoul',18,26],['ghoul',21,26],['bat',20,30],['bat',19,24,1],['knight',21,24,2]])foe(t,x,y,{wave:'ruby2',rise:1,d});
  foe('knight',17,13);foe('knight',22,13);foe('acolyte',18,14);foe('acolyte',21,14);foe('ghoul',14,15);foe('ghoul',25,15,{d:2});foe('bat',19,15);foe('bat',20,15,{d:2});foe('acolyte',14,19,{d:1});foe('acolyte',25,13,{d:2});
  item('bullets',17,38);item('garlic',23,38);item('garlic',22,43);item('bullets',25,42);
  item('shotgun',19.5,31);item('shells',15,33);item('shells',24,22);item('flask',24,33);item('bullets',15,24);item('vial',24,29);item('garlic',17,30);item('garlic',22,30);
  item('skey',5,24);item('shells',13,24);item('flask',13,32);item('bullets',7,29);item('garlic',4.6,32);item('vial',11,27);
  item('armor',1,26);item('stakes',1,28);item('vial',2,28);item('relic',1,27);
  item('shells',32,27);item('bullets',37,22);item('flask',33,33);item('garlic',36,27);item('garlic',36,28);item('vial',38,28);item('shells',38,33);
  item('relic',35,19);item('shells',34,19);item('bullets',36,19);item('vial',34,20);
  item('rkey',35,40,{y:-1.5});item('armor',31,40);item('shells',38,39);item('bullets',31,36);item('flask',36,37);
  item('flask',16,23);item('flask',18,24);item('stakes',35,41);item('shells',21,24);item('garlic',22,33);item('shells',15,22.6);item('flask',24,25);item('bullets',16,33);item('vial',15,30);
  item('crossbow',19.5,19);item('stakes',18,20);item('stakes',21,20);item('shells',14,20);item('flask',25,20);item('garlic',18,16);item('garlic',21,16);item('stakes',14,12);item('vial',25,12);item('armor',14,16);item('bullets',25,17);
  item('relic',11,16);item('stakes',11,15);item('shells',11,17);item('vial',12,15);
  for(const [t,x,y]of[['stakes',12,9],['stakes',27,6],['shells',27,9],['flask',12,4],['flask',27,4],['bullets',16,10],['bullets',23,10],['vial',14,6],['vial',25,6]])item(t,x,y,{respawn:t==='flask'?30:18});
})();
W.start={x:40,z:87,yaw:Math.PI};
const cellAt=(x,z)=>{const i=Math.floor(x/C),j=Math.floor(z/C);return i<0||j<0||i>=GW||j>=GH?-1:j*GW+i;};
// ---- ray casting ----
const HIT={t:0,nx:0,ny:0,nz:0,box:null,sky:false};
function boxHit(b,ox,oy,oz,ix,iy,iz,max){const o=b.off;let a=(b.x0-ox)*ix,c=(b.x1-ox)*ix,n=0,t0=a<c?a:c,t1=a<c?c:a;
  a=(b.y0+o-oy)*iy;c=(b.y1+o-oy)*iy;let l=a<c?a:c,h=a<c?c:a;if(l>t0){t0=l;n=1;}if(h<t1)t1=h;a=(b.z0-oz)*iz;c=(b.z1-oz)*iz;l=a<c?a:c;h=a<c?c:a;if(l>t0){t0=l;n=2;}if(h<t1)t1=h;
  if(t0>t1||t1<0||t0>max||t0<0)return -1;boxHit.n=n;return t0;}
function trace(ox,oy,oz,dx,dy,dz,max){ // dir normalised; returns distance, fills HIT
  let i=Math.floor(ox/C),j=Math.floor(oz/C);const ix=1/(dx||1e-9),iy=1/(dy||1e-9),iz=1/(dz||1e-9),sx=dx>0?1:-1,sz=dz>0?1:-1;
  let tx=((i+(dx>0?1:0))*C-ox)*ix,tz=((j+(dz>0?1:0))*C-oz)*iz;const ddx=Math.abs(C*ix),ddz=Math.abs(C*iz);let t=0,ax=-1;HIT.box=null;HIT.sky=false;
  for(let g=0;g<120;g++){
    if(i<0||j<0||i>=GW||j>=GH)break;const k=j*GW+i,y=oy+dy*t;
    if(W.solid[k]||y<W.fl[k]-1e-4||(!W.sky[k]&&y>W.ce[k]+1e-4)){HIT.t=t;HIT.nx=ax===0?-sx:0;HIT.nz=ax===1?-sz:0;HIT.ny=ax<0?1:0;return t;}
    const te=Math.min(tx,tz,max);let best=te,bx=null;
    const B=W.bucket[k];for(let q=0;q<B.length;q++){const h=boxHit(B[q],ox,oy,oz,ix,iy,iz,best);if(h>=0&&h<=best&&h>=t-1e-3){best=h;bx=B[q];HIT.nx=boxHit.n===0?-sx:0;HIT.ny=boxHit.n===1?(dy>0?-1:1):0;HIT.nz=boxHit.n===2?-sz:0;}}
    if(dy<0){const h=(W.fl[k]-oy)*iy;if(h<best||(h<=te&&!bx)){best=h;bx=null;HIT.t=h;HIT.nx=HIT.nz=0;HIT.ny=1;return h;}}
    else if(!W.sky[k]){const h=(W.ce[k]-oy)*iy;if(h<best||(h<=te&&!bx)){HIT.t=h;HIT.box=null;HIT.nx=HIT.nz=0;HIT.ny=-1;return h;}}
    if(bx){HIT.t=best;HIT.box=bx;return best;}
    if(te>=max){HIT.t=max;return max;}
    if(W.sky[k]&&oy+dy*te>W.ce[k]&&dy>0){HIT.t=max;HIT.sky=true;return max;}
    t=te;if(tx<tz){tx+=ddx;i+=sx;ax=0;}else{tz+=ddz;j+=sz;ax=1;}
  }HIT.t=max;return max;}
function sees(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az,d=Math.hypot(dx,dy,dz)||1e-6;return trace(ax,ay,az,dx/d,dy/d,dz/d,d)>=d-.02;}
// ---- collision: returns ground height, or null when the spot is blocked ----
const STEP=.62;
function stand(x,z,y,r,h){let g=-99;const i0=Math.floor((x-r)/C),i1=Math.floor((x+r)/C),j0=Math.floor((z-r)/C),j1=Math.floor((z+r)/C);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(i<0||j<0||i>=GW||j>=GH)return null;const k=j*GW+i;if(W.solid[k]||W.fl[k]>y+STEP||W.ce[k]<y+h)return null;if(W.fl[k]>g)g=W.fl[k];
    for(const b of W.bucket[k]){if(x+r<=b.x0||x-r>=b.x1||z+r<=b.z0||z-r>=b.z1)continue;const t=b.y1+b.off,lo=b.y0+b.off;if(t<=y+STEP){if(t>g)g=t;}else if(lo<y+h&&t>y)return null;}}
  return g;}
// ---- lighting volume ----
const LV={nx:GW*3,nz:GH*3,ny:20,y0:-3,dy:.85};
function bakeLight(){const {nx,ny,nz,y0,dy}=LV,s=C/3,N=nx*ny*nz,L=new Float32Array(N*4),open=new Uint8Array(N);
  const M=[.42,.72,.55],ml=Math.hypot(...M),mx=M[0]/ml,my=M[1]/ml,mz=M[2]/ml;
  const amb=[[.05,.05,.07],[.10,.12,.21],[.085,.07,.095],[.10,.07,.06],[.055,.075,.075],[.075,.065,.05],[.085,.06,.10],[.115,.055,.075],[.08,.08,.1],[.06,.06,.06]];
  for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){const wx=(x+.5)*s,wz=(z+.5)*s,k=cellAt(wx,wz);if(W.solid[k])continue;const a=amb[W.zone[k]];
    for(let y=0;y<ny;y++){const wy=y0+(y+.5)*dy;if(wy<W.fl[k]-.1||(wy>W.ce[k]+.1&&!W.sky[k]))continue;const q=(z*ny+y)*nx+x;open[q]=1;const o=q*4;L[o]=a[0];L[o+1]=a[1];L[o+2]=a[2];
      if(W.sky[k]&&trace(wx,Math.max(wy,W.fl[k]+.05),wz,mx,my,mz,40)>=40){L[o]+=.20;L[o+1]+=.27;L[o+2]+=.50;}}}
  for(const l of W.lights){const x0=Math.max(0,Math.floor((l.x-l.rad)/s)),x1=Math.min(nx-1,Math.floor((l.x+l.rad)/s)),z0=Math.max(0,Math.floor((l.z-l.rad)/s)),z1=Math.min(nz-1,Math.floor((l.z+l.rad)/s)),a=Math.max(0,Math.floor((l.y-l.rad-y0)/dy)),b=Math.min(ny-1,Math.floor((l.y+l.rad-y0)/dy));
    for(let z=z0;z<=z1;z++)for(let y=a;y<=b;y++)for(let x=x0;x<=x1;x++){const q=(z*ny+y)*nx+x;if(!open[q])continue;const dx=(x+.5)*s-l.x,ddy=y0+(y+.5)*dy-l.y,dz=(z+.5)*s-l.z,d2=dx*dx+ddy*ddy+dz*dz,r2=l.rad*l.rad;if(d2>=r2)continue;const d=Math.sqrt(d2)||.01;
      if(trace(l.x,l.y,l.z,dx/d,ddy/d,dz/d,d)<d-.12)continue;const f=(1-d2/r2)**2/(1+d2*.12),o=q*4;L[o]+=l.r*f;L[o+1]+=l.g*f;L[o+2]+=l.b*f;}}
  // one soft bounce, then bleed light into solid texels so walls sample cleanly
  let A=L;for(let pass=0;pass<4;pass++){const B=new Float32Array(A);const nop=new Uint8Array(open);
    for(let z=1;z<nz-1;z++)for(let y=0;y<ny;y++)for(let x=1;x<nx-1;x++){const q=(z*ny+y)*nx+x;if(pass>1&&open[q])continue;if(pass<2&&!open[q])continue;let r=0,g=0,b=0,n=0;
      for(const d of[-1,1,-nx*ny,nx*ny,y>0?-nx:0,y<ny-1?nx:0]){const p=q+d;if(d&&open[p]){r+=A[p*4];g+=A[p*4+1];b+=A[p*4+2];n++;}}
      if(n){const w=pass<2?.45:1,o=q*4;B[o]=A[o]*(1-w)+r/n*w;B[o+1]=A[o+1]*(1-w)+g/n*w;B[o+2]=A[o+2]*(1-w)+b/n*w;if(pass>1)nop[q]=1;}}
    A=B;open.set(nop);}
  LV.data=A;return A;}
// ---- mesh ----
function buildMesh(filter,noGrid){const v=[];
  const quad=(p,u,w,n,uv,l)=>{const a=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]];for(const[s,t]of a)v.push(p[0]+u[0]*s+w[0]*t,p[1]+u[1]*s+w[1]*t,p[2]+u[2]*s+w[2]*t,n[0],n[1],n[2],uv[0]+(uv[2]-uv[0])*s,uv[1]+(uv[3]-uv[1])*t,l);};
  const wall=(x,z,nx,nz,w,y0,h,l,v0,u0=0,vs=2)=>{const tx=nz,tz=-nx;quad([x-tx*w/2,y0,z-tz*w/2],[tx*w,0,tz*w],[0,h,0],[nx,0,nz],[u0,v0,u0+w/2,v0+h/vs],l);};
  if(!noGrid)for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const k=ci(i,j);if(W.solid[k])continue;const x=i*C,z=j*C,f=W.fl[k],c=W.ce[k];
    quad([x,f,z+C],[C,0,0],[0,0,-C],[0,1,0],[0,0,1,1],W.ft[k]);if(!W.sky[k])quad([x,c,z],[C,0,0],[0,0,C],[0,-1,0],[0,0,1,1],W.ct[k]);
    for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=ci(i+dx,j+dz),wx=x+1+dx,wz=z+1+dz;
      if(W.solid[n]){wall(wx,wz,-dx,-dz,C,f,c-f,W.wt[k],0,(i+j)%2*.0);continue;}
      if(W.fl[n]>f)wall(wx,wz,-dx,-dz,C,f,W.fl[n]-f,W.liq[k]?T.column:T.flag,0);
      if(W.ce[n]<c)wall(wx,wz,-dx,-dz,C,W.ce[n],c-W.ce[n],W.wt[k]===T.damask?T.stone:W.wt[k],(W.ce[n]-f)/2);}}
  if(!noGrid)for(const q of W.quads){if(q.col){const n=10;for(let a=0;a<n;a++){const a0=a/n*6.28319,a1=(a+1)/n*6.28319,x0=q.x+Math.cos(a0)*q.r,z0=q.z+Math.sin(a0)*q.r,x1=q.x+Math.cos(a1)*q.r,z1=q.z+Math.sin(a1)*q.r,am=(a0+a1)/2;quad([x1,q.y0,z1],[x0-x1,0,z0-z1],[0,q.y1-q.y0,0],[Math.cos(am),0,Math.sin(am)],[a/n*2,0,(a+1)/n*2,(q.y1-q.y0)/2],q.tex);}}
    else if(q.h>.05){const one=q.tex===T.banner||q.tex===T.glassB||q.tex===T.glassT;wall(q.x,q.z,q.nx,q.nz,q.w,q.y0,q.h,q.tex,0,0,one?q.h:2);}}
  for(const b of W.boxes){if(b.hide||!filter(b))continue;const w=b.x1-b.x0,h=b.y1-b.y0,d=b.z1-b.z0,cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;
    for(const[nx,nz,s]of[[0,1,w],[0,-1,w],[1,0,d],[-1,0,d]]){const x=cx+nx*w/2,z=cz+nz*d/2,l=nz===1&&b.front>=0?b.front:b.tex;const f=(b.fit&&s>.5)||l===T.banner;const tx=nz,tz=-nx;const us=f?Math.max(1,Math.round(s/4)):s/2,vs=f?1:h/2;quad([x-tx*s/2,b.y0,z-tz*s/2],[tx*s,0,tz*s],[0,h,0],[nx,0,nz],[0,0,us,vs],l);}
    const cof=b.top===T.coffin;quad([b.x0,b.y1,b.z1],[w,0,0],[0,0,-d],[0,1,0],cof?[0,0,1,1]:[0,0,w/2,d/2],b.top);if(b.y0>-1||b.dyn)quad([b.x0,b.y0,b.z0],[w,0,0],[0,0,d],[0,-1,0],[0,0,w/2,d/2],b.tex);}
  return new Float32Array(v);}
