// Level building blocks, collision, ray casting and light baking. The levels themselves are in levels/.
"use strict";
const C=2; // metres per cell
let GW=0,GH=0,W=null,LV=null,DOORAT={},FF,NF,Q,SEEN,ARENA=null; // everything about the level in play
const LEVELS={};// each level also gets a glowing doorway and a name board for the depot
const level=(id,d)=>{LEVELS[id]=Object.assign(d,{id});if(d.sign){addTex('portal_'+id,()=>[.5,d.tint,1,0]);addSign('sign_'+id,signText(d.sign),{glow:.25});}};
function newWorld(w,h){GW=w;GH=h;const n=w*h,u=()=>new Uint8Array(n),f=()=>new Float32Array(n);
  // solid: rock. fl, ce: floor and ceiling. wt, ft, ct: textures. sh, st: top and texture of a solid seen from outside. rf: roof height of an indoor cell. eg: walls on the east (1) and south (2) edges
  return{gw:w,gh:h,solid:u().fill(1),fl:f(),ce:f(),wt:u(),ft:u(),ct:u(),sky:u(),liq:u(),blk:u(),zone:u(),sh:f(),st:u(),rf:f(),eg:u(),
    bucket:Array.from({length:n},()=>[]),boxes:[],doors:[],lights:[],quads:[],slabs:[],props:[],shafts:[],enemies:[],items:[],exits:[],flies:[]};}
const WORLDS={};
function useLevel(id){ // build a level the first time, then switch to it
  const d=LEVELS[id];if(W&&W.id===id)return;
  if(WORLDS[id]){W=WORLDS[id];GW=W.gw;GH=W.gh;LV=W.lv;}
  else{W=newWorld(...d.size);W.id=id;W.def=d;W.env=Object.assign({fog:[.018,.012,.026,.021],mist:0,sky:0,sun:[.42,.72,.55],moon:[.20,.27,.50],y0:-3,ny:20},d.env);d.build();W.start=d.start;
    W.lv=LV={nx:GW*3,nz:GH*3,ny:W.env.ny,y0:W.env.y0,dy:.85};bakeLight();WORLDS[id]=W;}
  ARENA=d.arena||null;const n=GW*GH;DOORAT={};W.doors.forEach(q=>q.cells.forEach(k=>DOORAT[k]=q));FF=new Int16Array(n).fill(-1);NF=new Int16Array(n);Q=new Int32Array(n);SEEN=new Uint8Array(n);
  if(GLR.gl)glLevel();}
// a wall on the edge between neighbouring cells k and n
const cut=(k,n)=>{const d=n-k;return d===1?W.eg[k]&1:d===-1?W.eg[n]&1:d===GW?W.eg[k]&2:W.eg[n]&2;};
const Z={court:1,hall:2,library:3,crypt:4,bones:5,chapel:6,throne:7,secret:8,stairs:9,road:10,home:11,corn:12,church:13,mine:14,creek:15,pass:16,siding:17,depot:18};
const ZNAME=['','The Forecourt','The Great Hall','The Library','The Crypt','The Ossuary','The Black Chapel','The Throne Room','A Secret Place','The Undercroft Stair','End of the Road','The Homeplace','The Corn','Bethel Church','Number Six Mine','Sorrow Creek','The Cut','The Siding','The Depot'];
const ci=(x,y)=>y*GW+x;
function room(x,y,w,h,o){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const k=ci(i,j);W.solid[k]=0;W.fl[k]=o.f;W.ce[k]=o.c;W.wt[k]=T[o.w];W.ft[k]=T[o.ft];W.ct[k]=T[o.ct||'vault'];W.sky[k]=o.sky?1:0;W.liq[k]=o.liq?1:0;W.zone[k]=o.z;}}
// ambient light by zone
const AMB=[[.05,.05,.07],[.10,.12,.21],[.085,.07,.095],[.10,.07,.06],[.055,.075,.075],[.075,.065,.05],[.085,.06,.10],[.115,.055,.075],[.08,.08,.1],[.06,.06,.06],
  [.10,.13,.20],[.10,.13,.20],[.09,.115,.15],[.10,.12,.20],[.055,.055,.06],[.10,.14,.21],[.10,.12,.20],[.115,.12,.19],[.10,.085,.085]];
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
function torch(gx,gy,d,y){const p=deco(gx,gy,d,'iron',y,.01,.01);const x=p[0]+p[2]*.12,z=p[1]+p[3]*.12;W.props.push({s:'torch',n:3,x:p[0]+p[2]*.03,y,z:p[1]+p[3]*.03,r:0,yaw:Math.atan2(p[2],p[3])});light(x+p[2]*.5,y+.75,z+p[3]*.5,FIRE,9.5);}
function cand(x,z,y){W.props.push({s:'cand',n:3,x,y,z,r:.22,h:1.7});addBox(x-.18,y,z-.18,x+.18,y+1.5,z+.18,'gold',{hide:true});light(x,y+1.95,z,CANDLE,7.5);}
function chand(x,z,y){W.props.push({s:'chand',n:3,x,y,z,r:0});light(x,y-.2,z,[2.3,1.25,.55],15);}
function win(gx,gy,d,y,c=[1.5,.32,.42],L=1){const p=deco(gx,gy,d,'glassB',y,2,2,.05);deco(gx,gy,d,'glassT',y+2,2,2,.05);light(p[0]+p[2]*1.3,y+1.9,p[1]+p[3]*1.3,c.map(v=>v*.55),8);if(L)W.shafts.push({x:p[0],z:p[1],nx:p[2],nz:p[3],y,h:3.4,c});}
// ---- outdoors: clearings cut into wooded banks, and buildings with thin walls ----
let sd=7;const rn=(a=1,b)=>{sd=(sd*16807)%2147483647;const v=sd/2147483647;return b===undefined?v*a:a+v*(b-a);};
function clear(i,j,o){if(i<1||j<1||i>=GW-1||j>=GH-1)return;const k=ci(i,j);if(!W.solid[k]&&!o.over)return;W.solid[k]=0;W.fl[k]=typeof o.f==='function'?o.f(i,j):o.f;W.ce[k]=W.fl[k]+9;W.wt[k]=T.bank;W.ft[k]=T[o.ft||'grass'];W.sky[k]=1;W.zone[k]=o.z;W.sh[k]=0;W.liq[k]=o.liq||0;}
function rect(x,y,w,h,o){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)clear(i,j,o);}
function blob(cx,cy,rx,ry,o){for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const u=(i+.5-cx)/rx,v=(j+.5-cy)/ry,a=Math.atan2(v,u);if(Math.hypot(u,v)<1+.07*Math.sin(a*5+cx)+.05*Math.sin(a*9+cy))clear(i,j,o);}}
const near4=(k,f)=>{const x=k%GW,y=(k/GW)|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=x+i,b=y+j;if((i||j)&&a>=0&&b>=0&&a<GW&&b<GH&&f(ci(a,b)))return true;}return false;};
function forest(kinds){ // give the rock around every clearing a bank with trees on it, three cells deep
  let ring=new Set();for(let k=0;k<GW*GH;k++)if(W.solid[k]&&!W.sh[k]&&near4(k,n=>!W.solid[n]&&W.sky[n]))ring.add(k);
  const base={};for(let d=0;d<3;d++){const next=new Set(),now={};for(const k of ring){let m=-9;near4(k,n=>{const v=W.solid[n]?base[n]??-9:W.sky[n]?W.fl[n]:-9;if(v>m)m=v;return false;});now[k]=m;W.sh[k]=m+1.7+rn(.8)+d*.35;W.st[k]=T.bank;
      if(rn()<(d?.62:.8)){const s=kinds[Math.floor(rn(kinds.length))];W.props.push({s,x:(k%GW+rn(.25,.75))*C,y:W.sh[k]-.15,z:(((k/GW)|0)+rn(.25,.75))*C,r:0,k:rn(.72,1.2)*(s[0]==='o'?1.15:1)});}}
    Object.assign(base,now);for(const k of ring)near4(k,n=>{if(W.solid[n]&&!W.sh[n])next.add(n);return false;});ring=next;}}
function trunk(s,x,z,k=1){const f=W.fl[cellAt(x,z)];W.props.push({s,x,y:f-.05,z,r:0,k});addBox(x-.22*k,f,z-.22*k,x+.22*k,f+5,z+.22*k,'plank',{hide:true});}
function edge(i,j,d,tex,y0,y1,o={}){const t=o.t||.1,x=(i+1)*C,z=(j+1)*C,b=d==='e'?addBox(x-t,y0,z-C-(o.gap?0:t),x+t,y1,z+(o.gap?0:t),tex,o):addBox(x-C-(o.gap?0:t),y0,z-t,x+(o.gap?0:t),y1,z+t,tex,o);
  const k=ci(i,j);if(y0<W.fl[k]+1.5&&y1>W.fl[k]+.62)W.eg[k]|=d==='e'?1:2;return b;}
const side=(i,j,d)=>d==='w'?[i-1,j,'e']:d==='n'?[i,j-1,'s']:[i,j,d];
function panel(x,y,z,nx,nz,w,h,tex){W.quads.push({panel:1,x,y0:y,z,nx,nz,w,h,tex:T[tex]});}
function house(x,y,w,h,o){const f=o.f||0,e=f+o.h,R=o.rise,D=o.doors||[],V=o.wins||[],has=(L,i,j,d)=>L.some(q=>q[0]===i&&q[1]===j&&q[2]===d);
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const k=ci(i,j);W.solid[k]=0;W.fl[k]=f;W.ce[k]=e;W.sky[k]=0;W.zone[k]=o.z;W.wt[k]=T[o.tex];W.ft[k]=T[o.ft];W.ct[k]=T[o.ct||'plank'];W.rf[k]=e+R*.5;W.sh[k]=0;W.liq[k]=0;
    for(const d of'nesw'){const di={e:1,w:-1}[d]||0,dj={s:1,n:-1}[d]||0;if(i+di>=x&&i+di<x+w&&j+dj>=y&&j+dj<y+h)continue;const[a,b,q]=side(i,j,d);
      if(has(D,i,j,d)){if(e>f+2.4)edge(a,b,q,o.tex,f+2.4,e);continue;}edge(a,b,q,o.tex,f,e);
      if(has(V,i,j,d))for(const s of[-1,1])panel((i+.5+di*.5)*C+di*s*.115,f+.95,(j+.5+dj*.5)*C+dj*s*.115,di*s,dj*s,1.2,1.35,o.win||'winlit');}}
  const X0=x*C,X1=(x+w)*C,Z0=y*C,Z1=(y+h)*C,q=.45,rt=o.roof,S=(p,u,v)=>{const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1,uv=[0,0,Math.hypot(...u)/2,Math.hypot(...v)/2];W.slabs.push({p,u,w:v,n:n.map(a=>a/l),uv,tex:rt},{p,u:v,w:u,n:n.map(a=>-a/l),uv:[0,0,uv[3],uv[2]],tex:'plank'});};
  const G_=(a,b,c,n)=>{const L=Math.hypot(a[0]-b[0],a[2]-b[2])/2;W.slabs.push({tri:1,p:[a,b,c],n,uv:[[0,0],[L,0],[L/2,R/2]],tex:o.tex});};
  if(o.axis==='x'){const H=(Z1-Z0)/2,dy=q*R/H,L=X1-X0+q*2,m=(Z0+Z1)/2;S([X0-q,e-dy,Z1+q],[L,0,0],[0,R+dy,-H-q]);S([X1+q,e-dy,Z0-q],[-L,0,0],[0,R+dy,H+q]);G_([X1,e,Z1],[X1,e,Z0],[X1,e+R,m],[1,0,0]);G_([X0,e,Z0],[X0,e,Z1],[X0,e+R,m],[-1,0,0]);}
  else{const H=(X1-X0)/2,dy=q*R/H,L=Z1-Z0+q*2,m=(X0+X1)/2;S([X1+q,e-dy,Z1+q],[0,0,-L],[-H-q,R+dy,0]);S([X0-q,e-dy,Z0-q],[0,0,L],[H+q,R+dy,0]);G_([X0,e,Z1],[X1,e,Z1],[m,e+R,Z1],[0,0,1]);G_([X1,e,Z0],[X0,e,Z0],[m,e+R,Z0],[0,0,-1]);}}
function lantern(x,z){const f=W.fl[cellAt(x,z)];W.props.push({s:'lant',n:3,x,y:f,z,r:0});addBox(x-.16,f,z-.1,x+.02,f+2,z+.1,'plank',{hide:true});light(x+.16,f+1.75,z+.12,[1.9,1.05,.42],8.5);}
function door(cells,ax,lock,tex='door',o={}){const xs=cells.map(c=>c[0]),ys=cells.map(c=>c[1]);const k=ci(cells[0][0],cells[0][1]),f=W.fl[k],h=o.h||W.ce[k]-f;const th=o.thick||.16;
  const x0=ax==='x'?(Math.min(...xs)+.5)*C-th:Math.min(...xs)*C,x1=ax==='x'?(Math.min(...xs)+.5)*C+th:(Math.max(...xs)+1)*C,z0=ax==='z'?(Math.min(...ys)+.5)*C-th:Math.min(...ys)*C,z1=ax==='z'?(Math.min(...ys)+.5)*C+th:(Math.max(...ys)+1)*C;
  const b=addBox(x0,f,z0,x1,f+h,z1,tex,{dyn:true,fit:!o.nofit});const D={id:W.doors.length,b,cells:cells.map(c=>ci(c[0],c[1])),x:(x0+x1)/2,z:(z0+z1)/2,y:f,h,ax,lock,sink:o.sink||0,open:0,want:0,hold:0};W.doors.push(D);return D;}
const foe=(t,gx,gy,o={})=>W.enemies.push(Object.assign({t,x:(gx+.5)*C,z:(gy+.5)*C},o));
const item=(t,gx,gy,o={})=>W.items.push(Object.assign({t,x:(gx+.5)*C,z:(gy+.5)*C},o));
const coffin=(gx,gy,ns)=>{const x=(gx+.5)*C,z=(gy+.5)*C,f=W.fl[ci(gx,gy)],a=ns?.5:1,b=ns?1:.5;addBox(x-a-.08,f,z-b-.08,x+a+.08,f+.22,z+b+.08,'column');addBox(x-a,f+.22,z-b,x+a,f+.85,z+b,'plank',{top:'coffin'});};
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
    if(W.solid[k]||y<W.fl[k]-1e-4||(!W.sky[k]&&y>W.ce[k]+1e-4)){HIT.t=t;HIT.nx=ax===0?-sx:0;HIT.nz=ax===1?-sz:0;HIT.ny=ax<0?1:0;const top=W.sh[k]||W.rf[k];HIT.sky=top!==0&&y>top;return t;}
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
function bakeLight(){const {nx,ny,nz,y0,dy}=LV,s=C/3,N=nx*ny*nz,L=new Float32Array(N*4),open=new Uint8Array(N);
  const M=W.env.sun,MC=W.env.moon,ml=Math.hypot(...M),mx=M[0]/ml,my=M[1]/ml,mz=M[2]/ml;
  for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){const wx=(x+.5)*s,wz=(z+.5)*s,k=cellAt(wx,wz);const S=W.solid[k],rf=W.sh[k]||W.rf[k];if(S&&!rf)continue;const a=AMB[S?Z.road:W.zone[k]];
    for(let y=0;y<ny;y++){const wy=y0+(y+.5)*dy;const over=rf&&wy>rf-.2;if(S?!over:wy<W.fl[k]-.1||(wy>W.ce[k]+.1&&!W.sky[k]&&!over))continue;const q=(z*ny+y)*nx+x;open[q]=1;const o=q*4;L[o]=a[0];L[o+1]=a[1];L[o+2]=a[2];
      if(over||W.sky[k]&&(trace(wx,Math.max(wy,W.fl[k]+.05),wz,mx,my,mz,40)>=40||HIT.sky)){L[o]+=MC[0];L[o+1]+=MC[1];L[o+2]+=MC[2];}}}
  for(const l of W.lights){const x0=Math.max(0,Math.floor((l.x-l.rad)/s)),x1=Math.min(nx-1,Math.floor((l.x+l.rad)/s)),z0=Math.max(0,Math.floor((l.z-l.rad)/s)),z1=Math.min(nz-1,Math.floor((l.z+l.rad)/s)),a=Math.max(0,Math.floor((l.y-l.rad-y0)/dy)),b=Math.min(ny-1,Math.floor((l.y+l.rad-y0)/dy));
    for(let z=z0;z<=z1;z++)for(let y=a;y<=b;y++)for(let x=x0;x<=x1;x++){const q=(z*ny+y)*nx+x;if(!open[q])continue;const dx=(x+.5)*s-l.x,ddy=y0+(y+.5)*dy-l.y,dz=(z+.5)*s-l.z,d2=dx*dx+ddy*ddy+dz*dz,r2=l.rad*l.rad;if(d2>=r2)continue;const d=Math.sqrt(d2)||.01;
      if(trace(l.x,l.y,l.z,dx/d,ddy/d,dz/d,d)<d-.12&&!(HIT.sky&&W.env.sky))continue;const f=(1-d2/r2)**2/(1+d2*.12),o=q*4;L[o]+=l.r*f;L[o+1]+=l.g*f;L[o+2]+=l.b*f;}}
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
  const wall=(x,z,nx,nz,w,y0,h,l,v0=0,u0=0,vs=2)=>{const tx=nz,tz=-nx;quad([x-tx*w/2,y0,z-tz*w/2],[tx*w,0,tz*w],[0,h,0],[nx,0,nz],[u0,v0,u0+w/2,v0+h/vs],l);};
  if(!noGrid)for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const k=ci(i,j);if(W.solid[k])continue;const x=i*C,z=j*C,f=W.fl[k],c=W.ce[k];
    quad([x,f,z+C],[C,0,0],[0,0,-C],[0,1,0],[0,0,1,1],W.ft[k]);if(!W.sky[k])quad([x,c,z],[C,0,0],[0,0,C],[0,-1,0],[0,0,1,1],W.ct[k]);
    for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=ci(i+dx,j+dz),wx=x+1+dx,wz=z+1+dz;
      if(W.solid[n]){const t=W.sh[n];if(!t||!W.sky[k])wall(wx,wz,-dx,-dz,C,f,c-f,W.wt[k]);else if(t>f)wall(wx,wz,-dx,-dz,C,f,t-f,W.st[n],0,(i*3+j*5)%4*.25,W.st[n]===T.bank||W.st[n]===T.corn?t-f:2);continue;}
      if(W.fl[n]>f)wall(wx,wz,-dx,-dz,C,f,W.fl[n]-f,W.liq[k]===1?T.column:W.sky[k]?T.dirt:T.flag,0);
      if(W.sky[k]){if(!W.sky[n]&&W.sh[n]>W.ce[n])wall(wx,wz,-dx,-dz,C,W.ce[n],W.sh[n]-W.ce[n],W.wt[n]);continue;}
      if(W.ce[n]<c)wall(wx,wz,-dx,-dz,C,W.ce[n],c-W.ce[n],W.wt[k]===T.damask?T.stone:W.wt[k],(W.ce[n]-f)/2);}}
  if(!noGrid)for(let k=0;k<GW*GH;k++)if(W.solid[k]&&W.sh[k])quad([k%GW*C,W.sh[k],((k/GW)|0)*C+C],[C,0,0],[0,0,-C],[0,1,0],[0,0,1,1],W.st[k]===T.bank?T.grass:W.st[k]);
  if(!noGrid)for(const q of W.slabs){const n=q.n;if(q.tri){for(const i of[0,1,2]){const p=q.p[i];v.push(...p,...n,q.uv[i][0],q.uv[i][1],T[q.tex]);}}else quad(q.p,q.u,q.w,n,q.uv,T[q.tex]);}
  if(!noGrid)for(const q of W.quads){if(q.panel){const tx=q.nz,tz=-q.nx;quad([q.x-tx*q.w/2,q.y0,q.z-tz*q.w/2],[tx*q.w,0,tz*q.w],[0,q.h,0],[q.nx,0,q.nz],[0,0,1,1],q.tex);continue;}if(q.col){const n=10;for(let a=0;a<n;a++){const a0=a/n*6.28319,a1=(a+1)/n*6.28319,x0=q.x+Math.cos(a0)*q.r,z0=q.z+Math.sin(a0)*q.r,x1=q.x+Math.cos(a1)*q.r,z1=q.z+Math.sin(a1)*q.r,am=(a0+a1)/2;quad([x1,q.y0,z1],[x0-x1,0,z0-z1],[0,q.y1-q.y0,0],[Math.cos(am),0,Math.sin(am)],[a/n*2,0,(a+1)/n*2,(q.y1-q.y0)/2],q.tex);}}
    else if(q.h>.05){const one=q.tex===T.banner||q.tex===T.glassB||q.tex===T.glassT;wall(q.x,q.z,q.nx,q.nz,q.w,q.y0,q.h,q.tex,0,0,one?q.h:2);}}
  for(const b of W.boxes){if(b.hide||!filter(b))continue;const w=b.x1-b.x0,h=b.y1-b.y0,d=b.z1-b.z0,cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;
    for(const[nx,nz,s]of[[0,1,w],[0,-1,w],[1,0,d],[-1,0,d]]){const x=cx+nx*w/2,z=cz+nz*d/2,l=nz===1&&b.front>=0?b.front:b.tex;const f=(b.fit&&s>.5)||l===T.banner;const tx=nz,tz=-nx;const us=f?Math.max(1,Math.round(s/4)):s/2,vs=f?1:h/2;quad([x-tx*s/2,b.y0,z-tz*s/2],[tx*s,0,tz*s],[0,h,0],[nx,0,nz],[0,0,us,vs],l);}
    const cof=b.top===T.coffin;quad([b.x0,b.y1,b.z1],[w,0,0],[0,0,-d],[0,1,0],cof?[0,0,1,1]:[0,0,w/2,d/2],b.top);if(b.y0>-1||b.dyn)quad([b.x0,b.y0,b.z0],[w,0,0],[0,0,d],[0,-1,0],[0,0,w/2,d/2],b.tex);}
  return new Float32Array(v);}
