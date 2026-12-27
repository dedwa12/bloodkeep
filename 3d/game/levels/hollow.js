// Dead Holler: a road that ends, a farm, a cornfield, a church, a coal mine, and whatever has been living in them.
"use strict";
addSign('sign_holler',signText(['DEAD','HOLLER','POP. 31']),{wood:1,fg:[.70,.66,.55]});
addSign('sign_mine',signText(['No. 6','KEEP OUT']),{wood:1,fg:[.62,.15,.10]});
addSign('sign_church',signText(['BETHEL','REPENT']),{fg:[.80,.79,.72],bg:[.07,.07,.075],rim:[.40,.40,.38]});
const CORNMAP=['######.######','#..........##','#.###.####.##','#.#...#....##','#.#.###.##.##','#...#....#.##','###.#....#..#','#...#....##.#','#.###.##.##.#','#.....#.....#','#.###.#.###..','#.#...#...#.#','#.#.###.#.#.#','#.#.....#...#','#...###...#.#','#############'];
level('hollow',{name:'Dead Holler',sign:['DEAD','HOLLER'],tint:[.30,1,.62],size:[48,60],
  start:{x:47,y:0,z:113,yaw:Math.PI},intro:['Dead Holler','Folks have been going missing off the ridge. Find a way up to the railway.'],
  env:{fog:[.030,.042,.066,.024],mist:.9,sky:1,sun:[-.45,.70,.50],moon:[.21,.29,.46],y0:-3.2,ny:19},
  arena:{x0:28.5,x1:65.5,z0:12,z1:33,y:1.5,min:1.2},boss:{at:()=>W.zone[cellAt(P.x,P.z)]===Z.siding&&P.z<32,start:()=>mothStart()},
  win:['Dead Holler is quiet','Something has already coupled the carriage. The lamps are lit, and there is a seat with your name on it.'],goBtn:'Ride to the depot',dead:['The hills keep you','They will find your truck in the spring.'],
  goal:()=>G.exit?'Board the train':P.keys.ruby?'Blow open the rockfall in The Cut, north of the farm':P.keys.silver?'Find dynamite in Number Six Mine, across the creek to the east':W.doors[1].un?'Follow the cut up to the railway':'Find the mine key in the cornfield, west of the farm',
  build(){sd=4242;
    // The road in, and the farm
    rect(20,50,8,8,{f:0,z:Z.road});rect(21,46,6,4,{f:0,z:Z.road});for(let y=50;y<58;y++)for(const x of[23,24])W.ft[ci(x,y)]=T.road;
    blob(24,37,12.4,8.8,{f:0,z:Z.home});rect(14,33,7,6,{f:0,z:Z.home});rect(26,30,8,7,{f:0,z:Z.home});
    for(let y=30;y<50;y++)for(const x of[23,24])if(!W.solid[ci(x,y)])W.ft[ci(x,y)]=T.dirt;for(let x=18;x<36;x++)W.ft[ci(x,38)]=T.dirt;for(let x=13;x<23;x++)W.ft[ci(x,40)]=T.dirt;
    house(15,34,5,4,{f:.25,h:2.9,rise:2,axis:'x',tex:'siding',ft:'plank',roof:'tin',z:Z.home,doors:[[19,36,'e'],[16,37,'s']],wins:[[19,34,'e'],[18,37,'s'],[15,35,'w'],[17,34,'n']]});
    house(27,31,6,5,{f:0,h:4.2,rise:2.6,axis:'z',tex:'barn',ft:'dirt',roof:'tin',z:Z.home,doors:[[29,35,'s'],[30,35,'s'],[27,33,'w']],wins:[[32,33,'e'],[28,31,'n']],win:'windark'});
    // porch
    addBox(40.1,0,69,42.4,.25,75.5,'plank');for(const z of[69.2,72,75.3])addBox(42.1,.25,z-.09,42.3,2.6,z+.09,'timber');W.slabs.push({p:[42.7,2.55,75.7],u:[0,0,-6.9],w:[-2.6,.55,0],n:[.2,.98,0],uv:[0,0,3.4,1.3],tex:'tin'},{p:[42.7,2.55,75.7],u:[-2.6,.55,0],w:[0,0,-6.9],n:[-.2,-.98,0],uv:[0,0,1.3,3.4],tex:'plank'});
    // inside the cabin: table, bed, stove, dresser
    addBox(33.2,.25,70.2,35.4,1.05,71.6,'timber');W.props.push({s:'cand0',x:34.6,y:1.05,z:70.9,r:0,k:.45});light(34.6,2.1,70.9,CANDLE,7);addBox(30.3,.25,68.3,31.9,.8,71.2,'timber',{top:'damask'});addBox(37.6,.25,68.3,38.9,1.2,69.2,'iron');addBox(38.1,1.2,68.5,38.4,3.1,68.8,'iron');light(38.2,.9,69.7,[1.6,.6,.2],4.5);addBox(30.2,.25,74.4,30.9,2.1,75.8,'plank');
    // hay in the barn, silo and well outside
    for(const[x,z,h]of[[55,63,1.1],[57.1,63,1.1],[56,63.1,2.1],[64.4,69,1.1],[64.4,66.9,1.1],[60.6,62.9,1.1]])addBox(x-.95,h-1.1,z-.6,x+.95,h,z+.6,'hay');
    {const k=ci(34,34);clear(34,34,{f:0,z:Z.home});W.solid[k]=0;W.quads.push({col:1,x:69,z:69,r:1.35,y0:0,y1:7,tex:T.concrete});addBox(67.8,0,67.8,70.2,7,70.2,'concrete',{hide:true});}
    addBox(45,0,72.9,47.1,.85,73.15,'cobble');addBox(45,0,74.85,47.1,.85,75.1,'cobble');addBox(45,0,73.1,45.25,.85,74.9,'cobble');addBox(46.85,0,73.1,47.1,.85,74.9,'cobble');addBox(45.25,0,73.15,46.85,.3,74.85,'water',{solid:false});for(const x of[45.1,47])addBox(x-.07,.85,73.9,x+.07,2.3,74.1,'timber');addBox(44.9,2.2,73.3,47.2,2.35,74.7,'tin');
    addBox(65.2,0,79.2,66.8,2.3,80.8,'siding',{top:'tin'});panel(66,.1,79.18,0,-1,1,2,'door');
    // fences by the road
    const fence=(x,y,d)=>{edge(x,y,d,'timber',.35,.5,{t:.05,gap:1});edge(x,y,d,'timber',.75,.9,{t:.05,gap:1});const X=(x+1)*C,Zz=(y+1)*C;if(d==='s')addBox(X-C-.08,0,Zz-.08,X-C+.08,1.1,Zz+.08,'timber');else addBox(X-.08,0,Zz-C-.08,X+.08,1.1,Zz-C+.08,'timber');};
    for(const x of[19,20,21,26,27,28])fence(x,42,'s');for(const y of[52,53,54]){fence(20,y,'e');fence(26,y,'e');}
    // The corn
    for(let j=0;j<16;j++)for(let i=0;i<13;i++){const x=1+i,y=30+j,k=ci(x,y);if(CORNMAP[j][i]==='.')clear(x,y,{f:0,ft:'dirt',z:Z.corn,over:1});}
    rect(13,40,2,1,{f:0,ft:'dirt',z:Z.corn});
    for(let j=0;j<16;j++)for(let i=0;i<13;i++){const x=1+i,y=30+j,k=ci(x,y);if(!W.solid[k])continue;if(!near4(k,n=>!W.solid[n]&&W.zone[n]===Z.corn))continue;W.st[k]=T.corn;W.sh[k]=2.15;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=k+dx+dy*GW;if(W.solid[n])continue;for(const o of[-.55,.45])W.props.push({s:'corn'+Math.floor(rn(3)),x:(x+.5)*C+dx*1.02+(dy?o:0)+rn(-.1,.1),y:rn(-.12,.05),z:(y+.5)*C+dy*1.02+(dx?o:0)+rn(-.1,.1),r:0,k:rn(.95,1.12)});}
      if(rn()<.8)W.props.push({s:'corn'+Math.floor(rn(3)),x:(x+rn(.3,.7))*C,y:.3,z:(y+rn(.3,.7))*C,r:0,k:1.05});}
    W.props.push({s:'scare',x:15,y:0,z:73,r:0});addBox(14.8,0,72.8,15.2,2,73.2,'plank',{hide:true});
    // Bethel church
    rect(6,28,3,2,{f:0,ft:'dirt',z:Z.church});blob(7.2,21.2,6.6,7.2,{f:0,z:Z.church});rect(4,15,7,9,{f:0,z:Z.church});
    house(5,16,5,6,{f:.5,h:4.2,rise:2.6,axis:'z',tex:'church',ft:'plank',roof:'slate',z:Z.church,doors:[[7,21,'s']],wins:[[5,17,'w'],[5,19,'w'],[9,17,'e'],[9,19,'e'],[6,21,'s'],[8,21,'s']]});
    addBox(13.7,0,44,16.3,.25,45.2,'column');addBox(13.6,4.6,41.6,16.4,9.4,44.05,'church',{solid:false});addBox(13.4,9.4,41.4,16.6,9.65,44.25,'slate',{solid:false});addBox(14.9,9.65,42.7,15.1,11.2,42.9,'gold',{solid:false});addBox(14.5,10.5,42.7,15.5,10.7,42.9,'gold',{solid:false});panel(15,5.6,44.08,0,1,1.3,1.5,'windark');
    for(const z of[36.4,38.2,40])for(const x of[10.7,16])addBox(x,.5,z,x+3.2,1,z+.5,'timber'),addBox(x,.5,z+.45,x+3.2,1.5,z+.58,'timber');addBox(13.8,.5,33,16.2,1.6,33.8,'timber',{top:'gold'});W.props.push({s:'cand0',x:14.3,y:1.6,z:33.4,r:0,k:.45},{s:'cand0',x:15.7,y:1.6,z:33.4,r:0,k:.45});light(15,2.6,34.4,CANDLE,9);panel(15,2.1,32.13,0,1,1.6,2,'seal');
    for(const[x,y]of[[2,20],[3,22],[2,24],[4,25],[11,18],[12,20],[11,22],[12,24],[10,26]]){const X=x*2+1,Y=y*2+1;if(W.solid[ci(x,y)])continue;addBox(X-.42,0,Y-.1,X+.42,1.1,Y+.1,'tomb',{fit:true});}
    addBox(17.2,0,50.1,18.8,1.7,50.25,'timber',{solid:false,front:'sign_church',fit:true});
    // From the church across to the cut, and the climb to the railway
    rect(13,24,9,2,{f:(i)=>Math.round((i-13)*.125*8)/8,ft:'dirt',z:Z.pass});
    rect(21,19,5,12,{f:(i,j)=>j>=29?0:Math.min(1.5,(29-j)*.2),ft:'dirt',z:Z.pass});rect(20,26,7,4,{f:(i,j)=>j>=29?0:(29-j)*.2,z:Z.pass});
    // Sorrow Creek and the mine yard
    rect(35,37,4,3,{f:0,ft:'dirt',z:Z.creek});blob(42,38,4.7,6.3,{f:0,z:Z.creek});rect(40,32,4,3,{f:0,ft:'ballast',z:Z.creek});rect(35,31,1,4,{f:0,z:Z.creek});
    rect(36,30,2,17,{f:-.5,ft:'water',liq:2,z:Z.creek,over:1});rect(35,42,1,3,{f:0,z:Z.creek});for(let y=33;y<44;y++)for(const x of[35,38])clear(x,y,{f:0,z:Z.creek});
    addBox(71,-.6,76.2,77,.12,79.8,'plank');for(const z of[76.1,79.7]){addBox(71,.12,z,77,1.2,z+.2,'barn');for(const x of[71.1,74,76.8])addBox(x-.12,0,z,x+.12,3.3,z+.2,'timber');addBox(71,3.1,z,77,3.4,z+.2,'timber',{solid:false});}
    {const t=(p,u,v,n,a,b)=>W.slabs.push({p,u,w:v,n,uv:[0,0,a,b],tex:'tin'},{p,u:v,w:u,n:n.map(q=>-q),uv:[0,0,b,a],tex:'plank'});t([70.6,3.2,80.4],[6.8,0,0],[0,1.4,-2.4],[0,.86,.5],3.4,1.4);t([77.4,3.2,75.6],[-6.8,0,0],[0,1.4,2.4],[0,.86,-.5],3.4,1.4);}
    // Number Six Mine
    const M={w:'rock',ft:'coal',ct:'rock',z:Z.mine},dig=(x,y,w,h,f,c)=>room(x,y,w,h,Object.assign({f,c:f+c},M));
    dig(41,31,2,1,0,3);W.sh[ci(41,31)]=W.sh[ci(42,31)]=4.4;for(let i=0;i<4;i++)dig(41,30-i,2,1,-.5*(i+1),3.2);
    dig(38,21,8,6,-2,3.6);dig(43,17,2,4,-2.25,3);dig(37,11,9,6,-2.5,3.8);dig(35,13,2,2,-2.5,3);dig(34,13,1,12,-2.25,3);dig(35,23,3,2,-2,3);
    for(let i=0;i<8;i++)dig(33-i,24,1,1,Math.min(1,-2+(i+1)*.375),3);
    for(const[x,z]of[[82,48],[86,48],[80,28],[84,28],[88,28]])addBox(x-.7,-2.6,z-.7,x+.7,1.6,z+.7,'coal');
    const prop=(x,z,f,h,ax)=>{const d=ax==='x'?[0,1.7]:[1.7,0];for(const s of[-1,1])addBox(x+d[0]*s-.13,f,z+d[1]*s-.13,x+d[0]*s+.13,f+h,z+d[1]*s+.13,'timber');addBox(x-Math.max(.14,d[0]+.13),f+h-.3,z-Math.max(.14,d[1]+.13),x+Math.max(.14,d[0]+.13),f+h,z+Math.max(.14,d[1]+.13),'timber',{solid:false});};
    prop(84,63.8,0,2.9,'z');for(const z of[60,57])prop(84,z,W.fl[ci(41,Math.floor(z/2))],2.9,'z');prop(88,38,-2.25,2.9,'z');prop(88,35,-2.25,2.9,'z');for(const x of[56,60,64])prop(x,49,W.fl[ci(Math.floor(x/2),24)],2.8,'x');
    for(let z=43;z<64;z+=1){const k=cellAt(83.9,z+.5);if(!W.solid[k])addBox(83,W.fl[k],z+.3,85,W.fl[k]+.06,z+.55,'timber',{solid:false});}
    for(const x of[83.4,84.6])for(let y=21;y<34;y++){const f=W.fl[ci(41,y)];addBox(x-.05,f,y*2,x+.05,f+.14,y*2+2,'steel',{solid:false});}
    addBox(83.1,-1.85,44.2,84.9,-.75,46.2,'iron',{top:'coal'});for(const x of[83.3,84.7])for(const z of[44.6,45.8])addBox(x-.08,-2,z-.2,x+.08,-1.6,z+.2,'steel',{solid:false});
    panel(80.9,2.95,64.04,0,1,1.8,1.3,'sign_mine');addBox(81.6,0,63.95,82,3.4,64.35,'timber');addBox(86,0,63.95,86.4,3.4,64.35,'timber');addBox(81.4,3,63.9,86.6,3.5,64.4,'timber');
    // The siding
    blob(23.5,10.2,10.8,7.8,{f:1.5,z:Z.siding});rect(10,3,28,2,{f:1.5,ft:'ballast',z:Z.siding});rect(22,16,4,3,{f:1.5,ft:'dirt',z:Z.siding});
    for(let y=6;y<19;y++)for(const x of[23,24])if(!W.solid[ci(x,y)])W.ft[ci(x,y)]=T.dirt;
    for(let x=21;x<75;x+=1.2)addBox(x,1.5,6.7,x+.4,1.58,9.3,'timber',{solid:false});for(const z of[7.2,8.8])addBox(20,1.5,z-.06,76,1.68,z+.06,'steel',{solid:false});
    for(const[x,y,w,h]of[[16,10,3,2],[29,11,3,2]])for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const k=ci(i,j);W.solid[k]=1;W.sh[k]=3.9;W.st[k]=T.concrete;}
    panel(39.02,1.5,21.5,1,0,1.5,2,'door');panel(57.98,1.5,23.5,-1,0,1.5,2,'door');
    for(const[x,z]of[[60.5,12.5],[63.5,12.5],[60.5,15.5],[63.5,15.5]])addBox(x-.15,1.5,z-.15,x+.15,6.2,z+.15,'timber');addBox(60,6.2,12,64,6.4,16,'timber',{solid:false});W.quads.push({col:1,x:62,z:14,r:1.8,y0:6.4,y1:9.4,tex:T.barn});addBox(60.4,9.4,12.4,63.6,9.6,15.6,'tin',{solid:false});
    // the train: engine to the west, one carriage with its door open
    addBox(24,2.1,7,34,2.5,9,'iron');addBox(24.2,2.5,7.2,30.6,4.3,8.8,'loco');addBox(30.6,2.5,6.8,34,5.2,9.2,'loco');addBox(30.3,5.2,6.6,34.3,5.4,9.4,'iron');addBox(25,4.3,7.7,25.6,5.3,8.3,'iron');addBox(27.4,4.3,7.6,28.2,4.8,8.4,'gold');panel(32.3,3.7,9.23,0,1,1.4,1.1,'winlit');panel(24.17,3,8,-1,0,1,1,'winlit');
    for(const x of[25.3,27.2,29.1,31,33])for(const z of[6.95,9.05])addBox(x-.5,1.6,z-.08,x+.5,2.55,z+.08,'steel',{solid:false});
    addBox(35,2.1,6.9,53,2.4,9.1,'iron');addBox(35,2.4,6.9,46,5.1,9.1,'coach');addBox(47.6,2.4,6.9,53,5.1,9.1,'coach');addBox(46,2.4,6.9,47.6,5.1,7.4,'plank');addBox(46,4.7,7.4,47.6,5.1,9.1,'coach',{solid:false});addBox(34.7,5.1,6.6,53.3,5.35,9.4,'tin');for(const x of[36.5,38.2,49.8,51.5])for(const z of[6.95,9.05])addBox(x-.5,1.6,z-.08,x+.5,2.3,z+.08,'steel',{solid:false});
    addBox(46,1.5,9.1,47.6,1.95,9.9,'iron');
    // Doors.  Key to the mine is in the corn, dynamite for the rockfall is in the mine.
    door([[41,31],[42,31]],'z','mine','gatewood');door([[22,22],[23,22],[24,22],[21,22],[25,22]],'z','rock','rubblewall',{thick:.9,h:3.6});door([[22,18],[23,18],[24,18],[25,18]],'z',null,'gatewood',{h:2.4,sink:1});door([[27,24]],'x','back','gatewood');
    // secrets: a moonshiner's cache, a dry vault behind the church, a cut-off seam
    clear(30,44,{f:0,z:Z.home});clear(30,43,{f:0,z:Z.home});room(30,45,1,1,{f:0,c:2.6,w:'plank',ft:'dirt',ct:'plank',z:Z.secret});room(29,46,3,3,{f:0,c:2.6,w:'plank',ft:'dirt',ct:'plank',z:Z.secret});W.sh[ci(30,45)]=2.8;door([[30,45]],'z','secret','plank',{thick:.99});
    clear(13,20,{f:0,z:Z.church});room(14,20,1,1,{f:0,c:2.4,w:'cobble',ft:'dirt',ct:'slate',z:Z.secret});room(15,19,3,3,{f:0,c:2.6,w:'cobble',ft:'flag',ct:'slate',z:Z.secret});W.sh[ci(14,20)]=2.8;door([[14,20]],'x','secret','cobble',{thick:.99});
    room(41,10,1,1,Object.assign({f:-2.5,c:.3},M,{z:Z.secret}));room(39,7,5,3,Object.assign({f:-2.5,c:.3},M,{z:Z.secret}));door([[41,10]],'z','secret','timber',{thick:.99});
    forest(['pine0','pine1','pine2','pine0','pine1','oak0','oak1']);
    // Trees and dressing in the open
    for(const[s,x,z,k]of[['oak0',43.2,88,1.1],['oak1',54.5,87.5,1],['oak1',30.5,82,1.15],['pine2',67.5,77.5,.9],['oak0',4.6,54,1],['oak1',24.2,48.6,.9],['pine0',90,72,.9],['oak0',78.4,84,1],['pine1',35,27.5,.9],['pine2',56.5,30.5,.95],['oak1',60,19.5,.8]])if(!W.solid[cellAt(x,z)])trunk(s,x,z,k);
    for(let i=0,n=0;i<900&&n<75;i++){const x=rn(GW*C),z=rn(GH*C),k=cellAt(x,z);if(W.solid[k]||!W.sky[k]||W.liq[k]||W.ft[k]!==T.grass||W.bucket[k].length||!near4(k,q=>W.solid[q]))continue;n++;W.props.push({s:'fern'+(n%2),x,y:W.fl[k]-.03,z,r:0,k:rn(.8,1.5)});}
    for(const[x,z]of[[39.2,83.4],[53,79],[26,57],[48.5,42]])W.props.push({s:'stump',x,y:W.fl[cellAt(x,z)],z,r:0,k:1.2});
    W.props.push({s:'truck',ang:1,yaw:Math.PI-.18,x:44.2,y:0,z:107,r:0,k:1.05});addBox(43.1,0,104.6,45.3,1.4,109.3,'iron',{hide:true});light(43.8,1.2,103.2,[2.6,2.1,1.3],13);light(44.4,1,99.5,[1.6,1.3,.8],9);
    addBox(49.9,0,103.9,50.05,2.6,104.05,'timber');addBox(48.7,1.3,103.86,51.2,2.7,103.96,'timber',{solid:false});panel(49.95,1.3,104.07,0,1,2.5,1.4,'sign_holler');
    W.props.push({s:'still',yaw:Math.PI,x:61.2,y:0,z:96.6,r:0});addBox(60,0,96,62.4,1.4,97.2,'plank',{hide:true});light(61,1.3,95,FIRE,7);
    // Lights
    lantern(42.8,96);lantern(50.4,91.2);lantern(43,78.6);lantern(27.4,79);lantern(54.4,74);lantern(68.6,81.5);lantern(79,75);lantern(80,66.5);lantern(17.4,58.8);lantern(19,46.8);lantern(40.6,51);lantern(50.8,57);lantern(51,40.2);lantern(43.2,37.4);lantern(44.2,34.4);lantern(46,29);
    light(59,3.2,67,[1.5,.85,.4],9);W.props.push({s:'lant0',n:0,x:59.6,y:1.3,z:63.4,r:0,k:.9});light(41.2,1.7,69.4,[.9,.5,.2],5);light(35,1.7,77.4,[.9,.5,.2],5);light(15,3,45.4,[.9,.6,.35],6);
    for(const[x,y,d,h]of[[40,21,'n',-.6],[38,25,'w',-.6],[45,24,'e',-.6],[41,29,'w',.4],[42,28,'e',-.1],[37,12,'w',-1],[41,16,'s',-1],[45,14,'e',-1],[34,18,'w',-.8],[36,24,'s',-.6],[31,24,'n',.3],[28,24,'s',1.2],[16,19,'n',.8],[40,7,'n',-1]])torch(x,y,d,h);
    for(const x of[37,45,51])light(x,3.6,10.6,[1.5,.85,.35],7.5);light(46.8,3.6,8.4,[2.2,1.4,.7],7);light(23,3.4,8,[2.2,1.8,1.1],8);
    // Powder kegs, which the locals fill with something else
    for(const[x,z,y]of[[63.6,64,0],[56,71,0],[36.6,83,0],[89,72,0],[78.6,43,-2],[90.6,51,-2],[75.4,24,-2.5],[89,32,-2.5],[69.2,35.2,-2.25],[9,49,0],[46,44,1.2],[40,24.6,1.5],[58,20.4,1.5],[60.6,93.4,0]])W.props.push({s:'keg',x,y:W.fl[cellAt(x,z)],z,r:.36,h:1,keg:1});
    for(const[x,z]of[[13,75.4],[4.6,62.8],[90.5,43],[75,30.8],[31,43.4],[22,40.8]])W.props.push({s:'skulls',x,y:W.fl[cellAt(x,z)],z,r:0});
    for(let i=0;i<4000&&W.flies.length<170;i++){const x=rn(GW*C),z=rn(GH*C),k=cellAt(x,z);if(!W.solid[k]&&W.sky[k])W.flies.push([x,W.fl[k]+rn(.4,2.6),z,rn(6.28)]);}
    // What lives here
    const n='tailypo',w='wampus',f='flatwoods',g='grafton';
    foe(n,24,47,{yaw:0});foe(n,22,46,{yaw:0});foe(n,26,49,{d:1,rise:1});
    foe(n,21,41);foe(n,28,41);foe(w,24,34);foe(n,31,38,{rise:1});foe(n,31,41,{d:1});foe(n,18,36);foe(n,29,33);foe(w,31,32,{d:1});foe(n,20,32,{rise:1});foe(n,28,34,{d:2});foe(w,18,41,{d:2});
    foe(n,12,39);foe(w,2,35);foe(n,8,31,{rise:1});foe(n,3,39,{rise:1});foe(w,10,43);foe(n,5,43);foe(n,11,33,{d:1});foe(w,5,31,{d:2});
    for(const[t,x,y,d]of[[f,8,33],[n,6,36],[n,9,35],[w,6,41],[n,8,37,1],[f,5,39,1],[w,10,38,2]])foe(t,x,y,{wave:'corn',rise:1,d});
    foe(f,7,19);foe(n,6,20);foe(f,4,24);foe(n,10,25,{rise:1});foe(n,3,21,{rise:1});foe(w,11,21,{d:1});foe(g,8,25,{d:2});
    foe(n,17,24);foe(w,15,25,{d:1});foe(w,23,27);foe(n,22,28,{d:1});
    foe(w,40,37);foe(f,43,40);foe(n,44,36);foe(n,38,42);foe(f,42,34,{d:1});foe(n,37,35,{d:1});
    foe(n,41,26);foe(n,40,24,{rise:1});foe(w,44,22);foe(g,39,22);foe(n,44,25,{rise:1,d:1});foe(n,43,18,{rise:1});foe(w,44,19,{d:2});
    foe(f,40,12);foe(n,38,15);foe(n,44,12);foe(w,41,12);foe(g,45,16,{d:1});foe(n,34,16);foe(n,34,19,{rise:1});foe(w,34,22,{d:1});
    for(const[t,x,y,d]of[[g,34,21],[w,35,14],[n,43,17],[n,44,18],[n,36,23,1],[f,38,24,1],[g,39,16,2]])foe(t,x,y,{wave:'fuse',rise:1,d});
    for(const[t,x,y,d]of[[w,24,29],[w,22,28],[f,23,25],[n,21,30],[n,25,30],[f,19,24,1],[g,23,31,2]])foe(t,x,y,{wave:'fuse2',rise:1,d});
    // Supplies
    item('bullets',25,53);item('garlic',20,52);item('garlic',26,50);item('bullets',22,47);
    item('shotgun',30,32);item('shells',28,32);item('shells',32,35);item('flask',16,34);item('bullets',18,35);item('garlic',17,36);item('garlic',17,37);item('armor',21,33);item('vial',33,37);item('bullets',26,40);item('garlic',30,39);item('shells',22,43);item('garlic',28,30);
    item('mkey',7,37);item('bullets',2,31);item('shells',10,41);item('flask',4,37);item('garlic',8,43);item('garlic',12,36);item('vial',3,44);item('bullets',7,43);
    item('shells',7,17);item('armor',5,17);item('flask',7,18);item('bullets',9,20);item('garlic',2,22);item('garlic',12,23);item('vial',10,24);item('bullets',18,25);
    item('relic',16,20);item('shells',16,19);item('vial',16,21);item('shells',29,47);item('flask',31,47);item('bullets',31,48);item('vial',29,48);item('relic',41,8);item('bullets',40,8);item('shells',42,8);item('stakes',43,8);
    item('shells',44,41);item('flask',45,37);item('bullets',41,42);item('garlic',39,35);item('garlic',43,35);
    item('bullets',38,21);item('shells',45,26);item('garlic',39,26);item('flask',45,21);item('garlic',44,20);item('shells',37,16);item('bullets',45,11);item('armor',38,11);item('garlic',41,15);item('tnt',37,13.4);item('vial',34,24);item('flask',34,14);item('shells',34,17);item('bullets',31,24);
    item('flask',22,20);item('shells',24,20);item('bullets',23,20);item('vial',25,20);item('armor',22,24.4);item('shells',25,26);
    for(const[t,x,y]of[['shells',14,7],['shells',32,9],['bullets',18,15],['bullets',29,14],['flask',15,13],['flask',31,6],['vial',20,7],['garlic',27,8],['garlic',22,13]])item(t,x,y,{respawn:t==='flask'?32:18});
    W.exits.push({x:46.8,z:10.2,r:1.5,win:1});
  }});
