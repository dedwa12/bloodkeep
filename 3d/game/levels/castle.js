// Castle Bloodkeep: the forecourt, the hall, the crypt, the chapel and the throne room.
"use strict";
level('castle',{name:'Castle Bloodkeep',sign:['CASTLE','BLOODKEEP'],tint:[1,.10,.12],needs:'hollow',size:[40,46],
  start:{x:40,y:0,z:87,yaw:Math.PI},intro:['Castle Bloodkeep','Find a way to the throne room. Dracula is waiting.'],
  arena:{x0:23.2,x1:56.8,z0:6.6,z1:20.8,y:2,min:1.8},boss:{at:()=>P.z<20.4&&W.zone[cellAt(P.x,P.z)]===Z.throne,start:()=>bossStart()},
  win:['Dawn','The Count is ash, and the castle is only a building again.'],
  goal:()=>G.boss?'Put Dracula in the ground':P.keys.ruby?'Take the ruby key to the chapel, north of the hall':P.keys.silver?'The silver key opens the way beneath the hall, to the east':'Find the silver key in the library, west of the hall',
  build(){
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
  }});
