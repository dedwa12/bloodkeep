// The depot: a railway station with a doorway for every hunt. New levels appear here by themselves.
"use strict";
const LINES=['hollow','castle']; // levels in the order their doorways open; the rest of the arches stay boarded up
addSign('sign_none',signText(['NO','SERVICE']),{fg:[.42,.36,.27]});
addSign('sign_depot',signText(['THE','DEPOT']),{glow:.2});
addSign('sign_board',(g,S)=>{g.font=`bold ${S*.105}px Georgia,serif`;g.fillText('DEPARTURES',S/2,S*.13);g.fillRect(S*.08,S*.205,S*.84,S*.008);g.font=`bold ${S*.074}px Georgia,serif`;const rows=LINES.map(i=>[LEVELS[i].name,'on time']);while(rows.length<6)rows.push(['. . . . . . .','awaiting track']);rows.forEach((r,i)=>{const y=S*(.29+i*.115);g.textAlign='left';g.fillText(r[0],S*.07,y);g.textAlign='right';g.save();g.globalAlpha=i<LINES.length?1:.45;g.fillText(r[1],S*.93,y);g.restore();});},{glow:.35,bg:[.03,.035,.035],fg:[1,.72,.26]});
const ARCHES=[[11,0],[17,0],[6,0],[22,0],[0,-1],[0,1]]; // x of an arch in the north wall, or -1 west, 1 east
level('depot',{name:'The Depot',size:[30,24],start:{x:30,y:0,z:30.5,yaw:Math.PI},intro:['The Depot','Every line leaves from here. Walk into a lit doorway to travel.'],hub:1,
  env:{fog:[.022,.017,.018,.017],y0:-2,ny:15},
  build(){const Dp=Z.depot;
    room(4,6,22,10,{f:0,c:9.5,w:'subway',ft:'tile',z:Dp});room(4,9,22,4,{f:0,c:11.5,w:'subway',ft:'tile',z:Dp});
    room(1,16,28,2,{f:-1.1,c:7,w:'brick',ft:'ballast',ct:'brick',z:Dp});floorTex(4,15,22,1,'flag');
    for(const x of[5,10,20,25]){for(const z of[9,13])column(x*2,z*2,.55,0,9.5,'column');}
    const arch=(n,id)=>{const[ax,s]=ARCHES[n],lv=id&&LEVELS[id],tex=lv?'portal_'+id:'boards',sg=lv?'sign_'+id:'sign_none',c=lv?lv.tint:null;
      if(!s){room(ax,5,2,1,{f:.15,c:4.2,w:'column',ft:'marble',z:Dp});const x=(ax+1)*C;panel(x,.15,10.05,0,1,4,4.05,tex);for(const o of[-2.25,2.25])addBox(x+o-.3,0,11.7,x+o+.3,4.6,12.3,'column');addBox(x-2.75,4.3,11.7,x+2.75,4.9,12.35,'column',{solid:false});panel(x,5.05,12.05,0,1,3.4,1.7,sg);
        if(lv){light(x,2.2,12.6,c.map(v=>v*2.1),10);W.exits.push({x,z:11,r:1.25,to:id});}light(x,6.6,13.4,[.9,.6,.3],5);if(!lv)light(x,2.6,13,[.75,.5,.28],6);}
      else{const cx=s<0?3:26,X=s<0?6.05:53.95,nx=-s;room(cx,10,1,2,{f:.15,c:4.2,w:'column',ft:'marble',z:Dp});panel(X,.15,22,nx,0,4,4.05,tex);for(const o of[-2.25,2.25])addBox((s<0?8:52)-.3,0,22+o-.3,(s<0?8:52)+.3,4.6,22+o+.3,'column');addBox((s<0?8:52)-.32,4.3,19.25,(s<0?8:52)+.32,4.9,24.75,'column',{solid:false});panel(s<0?8.05:51.95,5.05,22,nx,0,3.4,1.7,sg);
        if(lv){light(s<0?9:51,2.2,22,c.map(v=>v*2.1),10);W.exits.push({x:s<0?7:53,z:22,r:1.25,to:id});}light(s<0?10:50,6.6,22,[.9,.6,.3],5);if(!lv)light(s<0?10:50,2.6,22,[.75,.5,.28],6);}};
    ARCHES.forEach((_,i)=>arch(i,LINES[i]));
    panel(30,5.2,12.06,0,1,3.4,3.4,'clock');panel(30,1.2,12.06,0,1,3.4,3.6,'sign_board');light(30,3.4,14,[1.3,.85,.4],6);
    for(let x=4;x<26;x++)if(!ARCHES.some(([a,s])=>!s&&(x===a||x===a+1)))panel(x*2+1,0,12.04,0,1,2,1.35,'wains');for(let y=6;y<16;y++)if(y!==10&&y!==11){panel(8.04,0,y*2+1,1,0,2,1.35,'wains');panel(51.96,0,y*2+1,-1,0,2,1.35,'wains');}
    // the platform and the train that brought you
    for(const x of[1,28])for(let z=32;z<36;z+=1.2)addBox(x*2,-1.1,z,x*2+2,-1,z+.4,'timber',{solid:false});for(const z of[33.4,35])addBox(2,-1.1,z-.06,58,-.93,z+.06,'steel',{solid:false});
    addBox(2,-1.1,31.98,58,3,32.02,'iron',{hide:true});addBox(8,-1,32.1,52,0,32.35,'flag',{solid:false});
    const cx0=14;for(const o of[0,16.6]){const a=cx0+o;addBox(a,-.55,33.1,a+15.6,-.2,35.3,'iron');addBox(a,-.2,33.1,a+15.6,2.7,35.3,'coach');addBox(a-.3,2.7,32.8,a+15.9,2.95,35.6,'tin');for(const x of[1.6,3.4,12.2,14])addBox(a+x-.5,-1,33.05,a+x+.5,0,33.2,'steel',{solid:false});}
    for(const x of[18,26,34.6,42])light(x,1.6,31,[1.4,.8,.34],7);
    // furniture
    const bench=(x,z)=>{addBox(x-1.5,.42,z-.3,x+1.5,.52,z+.3,'timber');addBox(x-1.5,.52,z-.05,x+1.5,1.1,z+.05,'timber');for(const o of[-1.3,1.3])addBox(x+o-.08,0,z-.28,x+o+.08,.45,z+.28,'iron');};
    for(const x of[15,45])for(const z of[17,27])bench(x,z);for(const x of[25,35])bench(x,27);
    for(const[x,z,h]of[[11,29.6,.8],[12.2,29.8,.55],[11.5,29.7,1.3],[48.6,29.5,.8],[49.7,29.7,.8]])addBox(x-.5,h>1?.8:0,z-.35,x+.5,h,z+.35,h>.7?'plank':'coffin');
    addBox(8.6,0,14,9.6,1.1,18,'plank',{top:'marble'});panel(29.98,3.2,31.95,0,-1,2.4,1.2,'sign_depot');addBox(28.7,3.15,31.96,31.3,4.45,32.06,'timber',{solid:false});for(const x of[28.9,31.1])addBox(x-.05,4.4,31.97,x+.05,9.5,32.05,'iron',{solid:false});
    chand(20,22,7.6);chand(30,22,7.6);chand(40,22,7.6);for(const[x,y,d]of[[9,6,'n'],[14,6,'n'],[20,6,'n'],[25,6,'n'],[4,8,'w'],[4,14,'w'],[25,8,'e'],[25,14,'e']])torch(x,y,d,2.2);
    for(const x of[14,46])cand(x,30.6,0);light(5,1,34,[.6,.12,.08],8);light(55,1,34,[.6,.12,.08],8);
    W.props.push({s:'chief',n:3,x:34.4,y:0,z:19.6,r:0});addBox(34.05,0,19.25,34.75,1.9,19.95,'iron',{hide:true});light(34,1.9,20.4,[1.5,.9,.4],6);
    W.talk={x:34.4,z:19.6};
  }});
