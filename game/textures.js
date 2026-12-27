// Procedural wall, floor and window textures. Each painter returns height, colour, glow and shine per texel.
"use strict";
const TS=128, T={};
const TEX_NAMES=['stone','brick','flag','marble','carpet','plank','door','books','vault','blood','cobble','glassT','glassB','iron','column','bones','coffin','seal','banner','tomb','damask','gate','gold','rubble','slate'];
TEX_NAMES.forEach((n,i)=>T[n]=i);
const rnd=(()=>{let s=1234567;return ()=>{s=(s*16807)%2147483647;return s/2147483647;};})();
const NP=new Float32Array(65536);for(let i=0;i<65536;i++)NP[i]=rnd();
function tn(x,y,per){ // tileable value noise, period in lattice cells
  const xi=Math.floor(x),yi=Math.floor(y),f=x-xi,g=y-yi,u=f*f*(3-2*f),v=g*g*(3-2*g);
  const m=(a)=>((a%per)+per)%per,x0=m(xi),x1=m(xi+1),y0=m(yi)*57+per*131,y1=m(yi+1)*57+per*131;
  const a=NP[(x0+y0)&65535],b=NP[(x1+y0)&65535],c=NP[(x0+y1)&65535],d=NP[(x1+y1)&65535];
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
const fb=(x,y,p)=>tn(x*p,y*p,p)*.5+tn(x*p*2,y*p*2,p*2)*.28+tn(x*p*4,y*p*4,p*4)*.15+tn(x*p*8,y*p*8,p*8)*.07;
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const hs=(n)=>NP[(n*7919+13)&65535];
function blocks(x,y,rows,cols,gap,seed,jit){ // running-bond blocks; returns [edge 0..1, id]
  const r=Math.floor(y*rows),fy=y*rows-r;let cx=x*cols+(r%2)*.5+(jit?hs(r+seed)*.3:0);cx=((cx%cols)+cols)%cols;
  const c=Math.floor(cx),fx=cx-c;const dx=Math.min(fx,1-fx)/cols,dy=Math.min(fy,1-fy)/rows,d=Math.min(dx,dy);
  return [sst(gap*.4,gap*1.6,d),r*31+c*7+seed,fx,fy];
}
const inBox=(x,y,a,b,c,d)=>x>=a&&x<=b&&y>=c&&y<=d;
function batShape(x,y){ // emblem centred on 0,0, about 1 wide
  x=Math.abs(x);const body=(x*x)/(.004)+(y*y)/(.03)<1||((x-.035)**2<.0004&&y>.12&&y<.24-(x-.035)*2);
  const top=.13-Math.abs(x-.22)*.5,bot=-.05+.1*Math.abs(Math.sin(x*15))-.05*(x>.36?(x-.36)*8:0)*-1;
  return body||(x<.46&&y<top&&y>bot-.06);
}
const PAINT={
  stone(x,y){const n=fb(x,y,4),b=blocks(x+.01*(n-.5),y,4,2,.018,3,1),s=hs(b[1]),g=fb(x,y,16);let h=b[0]*(.6+.25*s+.25*g);
    let c=mixc([.20,.185,.20],[.40,.37,.38],n*.7+s*.35);c=mixc([.08,.075,.09],c,b[0]*.85+.15);c=mixc(c,[.22,.25,.17],sst(.62,.78,fb(x,y,3))*.4);return[h,c,0,.15];},
  brick(x,y){const n=fb(x,y,5),b=blocks(x,y,8,4,.012,40,0),s=hs(b[1]);let c=mixc([.17,.15,.16],[.33,.27,.25],s*.7+n*.4);c=mixc([.06,.07,.06],c,b[0]*.85+.15);
    c=mixc(c,[.12,.21,.10],sst(.5,.75,fb(x+.3,y,3))*.65);return[b[0]*(.5+.4*n+.15*s),c,0,.35*sst(.45,.7,n)];},
  flag(x,y){const n=fb(x,y,4),b=blocks(x,y,3,3,.014,90,1),s=hs(b[1]),g=fb(x,y,14);let c=mixc([.19,.18,.19],[.36,.34,.34],s*.6+n*.5);c=mixc([.07,.065,.07],c,b[0]*.88+.12);return[b[0]*(.7+.12*s)+g*.14,c,0,.3];},
  marble(x,y){const q=(Math.floor(x*2)+Math.floor(y*2))%2,n=fb(x,y,3),v=Math.pow(1-Math.abs(Math.sin((x+y*1.0)*6.2832+n*9)),6);const dx=Math.min((x*2)%1,1-(x*2)%1),dy=Math.min((y*2)%1,1-(y*2)%1),e=sst(.008,.03,Math.min(dx,dy));
    let c=q?mixc([.46,.42,.40],[.58,.54,.50],n):mixc([.07,.055,.07],[.13,.10,.12],n);c=mixc(c,q?[.30,.25,.25]:[.36,.30,.32],v*.5);c=mixc([.05,.04,.05],c,e);return[e*.5+n*.05,c,0,.9];},
  carpet(x,y){const u=(x*4)%1-.5,v=(y*4)%1-.5,d=Math.abs(u)+Math.abs(v),r=Math.hypot(u,v),n=fb(x,y,32);let p=(Math.abs(d-.42)<.045||r<.09||(Math.abs(r-.22)<.03&&Math.sin(Math.atan2(v,u)*4)>0))?1:0;
    let c=mixc([.33,.02,.035],[.45,.035,.05],n);if(p)c=mixc(c,[.52,.30,.10],.7);return[.4+n*.25+p*.12,c,0,.02];},
  plank(x,y){const r=Math.floor(y*6),fy=y*6-r,o=hs(r+7),e=sst(0,.07,Math.min(fy,1-fy)),j=Math.abs(((x+o)%1)-.5)<.006?0:1,g=fb(x*.5+o,y*4,8)*.6+tn(x*6+o*20,y*90,90)*.4;let c=mixc([.13,.075,.045],[.33,.20,.115],g*.8+hs(r+99)*.3);c=mixc([.03,.02,.015],c,e*j);return[(e*j)*.6+g*.3,c,0,.2];},
  door(x,y){const r=Math.floor(x*5),fx=x*5-r,e=sst(0,.09,Math.min(fx,1-fx)),g=tn(x*60,y*5,60)*.6+fb(x,y,6)*.4;let c=mixc([.12,.055,.03],[.34,.17,.08],g*.8+hs(r+5)*.25),h=e*.5+g*.2,s=.15;c=mixc([.02,.012,.01],c,e);
    for(const by of[.14,.5,.86]){const d=Math.abs(y-by);if(d<.055){const m=fb(x,y,14);c=mixc([.10,.10,.12],[.24,.24,.27],m);h=1-sst(.035,.055,d)*.3;s=.8;const bx=(x*8)%1-.5;if(Math.hypot(bx,(y-by)*8)<.2){h=1.5;c=[.34,.33,.36];}}}
    const rr=Math.hypot(x-.5,y-.36);if(Math.abs(rr-.07)<.014){c=[.55,.40,.14];h=1.4;s=1;}return[h,c,0,s];},
  books(x,y){const r=Math.floor(y*4),fy=y*4-r;if(fy<.12)return[1.2,mixc([.16,.08,.04],[.30,.16,.08],tn(x*8,y*60,8)),0,.3];
    const px=x*13,k=Math.floor(px),fx=px-k,id=r*17+k,w=hs(id),hgt=.62+.32*hs(id+400);if(fy>hgt+.12||w<.06)return[.0,[.02,.013,.01],0,0];
    const pal=[[.36,.06,.05],[.11,.17,.11],[.12,.11,.22],[.30,.20,.09],[.22,.07,.13],[.16,.12,.09]];let c=pal[Math.floor(hs(id+77)*6)%6].slice();const e=Math.sin(fx*Math.PI);c=c.map(v=>v*(.45+.8*e));
    const b=(fy-.12)/hgt;if(Math.abs(b-.2)<.025||Math.abs(b-.8)<.025||(Math.abs(b-.55)<.07&&w>.6))c=mixc(c,[.62,.44,.16],.8);return[.45+.5*Math.sqrt(e),c,0,.3];},
  vault(x,y){const u=Math.abs(x-.5)*2,v=Math.abs(y-.5)*2,m=Math.max(u,v),n=fb(x,y,6),d=Math.abs(u-v)<.07;let c=mixc([.12,.10,.125],[.23,.20,.225],n),h=.2+(1-m)*.3+n*.15;if(m>.88||d){h=1;c=mixc([.20,.17,.19],[.33,.29,.31],n);}return[h,c,0,.1];},
  blood(x,y){const n=fb(x+.08*Math.sin(y*6.2832),y+.08*Math.sin(x*6.2832),5),v=Math.pow(1-Math.abs(n*2-1),5);return[n*1.1,mixc([.20,.0,.012],[.62,.02,.03],v*.8+n*.2),.22,1];},
  cobble(x,y){let d1=9,d2=9,id=0;const p=7,X=x*p,Y=y*p,xi=Math.floor(X),yi=Math.floor(Y);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const cx=(xi+i+p)%p,cy=(yi+j+p)%p,k=cx*13+cy*101,dx=xi+i+.2+.6*hs(k)-X,dy=yi+j+.2+.6*hs(k+500)-Y,d=dx*dx+dy*dy;if(d<d1){d2=d1;d1=d;id=k;}else if(d<d2)d2=d;}
    const e=sst(.02,.28,Math.sqrt(d2)-Math.sqrt(d1)),n=fb(x,y,10);let c=mixc([.17,.17,.19],[.33,.32,.34],hs(id+9)*.7+n*.4);c=mixc([.055,.07,.045],c,e);return[e*.8+n*.2,c,0,.45];},
  glass(x,y){ // y 0..2 upward, lancet window
    const u=x-.5,arch=y>1.35?Math.max(Math.hypot(u+.30,y-1.30),Math.hypot(u-.30,y-1.30))<.72:Math.abs(u)<.42;const n=fb(x,(y*.5)%1,8);
    const inn=y>1.35?Math.max(Math.hypot(u+.30,y-1.30),Math.hypot(u-.30,y-1.30))<.655:Math.abs(u)<.36&&y>.1;
    if(!arch)return[.5+n*.3,mixc([.17,.15,.17],[.30,.27,.29],n),0,.1];if(!inn)return[1.2,mixc([.26,.23,.25],[.40,.36,.37],n),0,.2];
    const k=5,gx=u*k,gy=y*k,a=Math.floor(gx+gy),b=Math.floor(gx-gy),fa=gx+gy-a,fb2=gx-gy-b;let lead=Math.min(fa,1-fa,fb2,1-fb2)<.09||Math.abs(u)<.014;
    const id=Math.abs(a*19+b*7+300),pal=[[.75,.03,.05],[.55,.02,.10],[.85,.25,.04],[.24,.05,.45],[.70,.02,.03]];let c=pal[Math.floor(hs(id)*5)%5],r=Math.hypot(u,y-1.42);
    if(r<.2){c=[1.,.62,.22];lead=Math.abs(r-.19)<.016;const q=Math.hypot(u+.05,y-1.44);if(q<.13&&r<.17)c=[.5,.02,.04];}
    else{const bx=u/.72,by=(y-.72)/.72;if(batShape(bx,by)){c=[.05,.0,.02];lead=false;}}
    if(lead)return[1,[.03,.03,.035],0,.5];return[.4+.3*n,mixc(c,[0,0,0],.25*n),1,.6];},
  glassT(x,y){return PAINT.glass(x,y+1);},glassB(x,y){return PAINT.glass(x,y);},
  iron(x,y){const n=fb(x,y,8),r=((x*4)%1)-.5,q=((y*4)%1)-.5,b=Math.hypot(r,q)<.12;return[(b?1.2:.5)+n*.2,mixc([.09,.09,.105],b?[.30,.29,.31]:[.20,.19,.20],n),0,.8];},
  column(x,y){const n=fb(x,y,5),v=Math.pow(1-Math.abs(Math.sin((x*2+y)*3.1416+n*8)),5),j=Math.min(y%.5,.5-y%.5)<.008?0:1;let c=mixc([.26,.24,.27],[.44,.41,.42],n);c=mixc(c,[.17,.13,.16],v*.5);return[.6*j+n*.12,c.map(k=>k*(.4+.6*j)),0,.5];},
  bones(x,y){const n=fb(x,y,10),p=4,r=Math.floor(y*p),cx=x*p+(r%2)*.5,c0=Math.floor(cx),u=(cx-c0-.5)*1.15,v=(y*p-r-.5)*1.1,s=hs(r*9+c0%p);const d=Math.hypot(u,(v-.06)*1.05),jaw=Math.abs(u)<.2&&v<0&&v>-.46;
    if(d<.42||jaw){const ex=Math.hypot(Math.abs(u)-.16,v-.02);if(ex<.105)return[.0,[.02,.012,.012],0,0];if(Math.abs(u)<.045&&v<-.08&&v>-.2)return[.1,[.05,.035,.03],0,0];const t=jaw&&v<-.28&&Math.abs((u*14)%1)<.25?.5:1;return[.55+.5*Math.sqrt(Math.max(0,1-(d/.45)**2)),mixc([.34,.28,.21],[.56,.49,.38],n*.7+s*.4).map(k=>k*t),0,.2];}
    return[.15*n,mixc([.05,.04,.04],[.13,.10,.08],n),0,0];},
  coffin(x,y){const g=tn(x*50,y*6,50)*.6+fb(x,y,6)*.4;let c=mixc([.09,.04,.03],[.25,.12,.07],g),h=.5+g*.2,s=.5;const e=Math.min(x,1-x,y,1-y);if(e<.07){h=1;c=c.map(k=>k*1.35);}if(e>.07&&e<.085)c=[.02,.01,.01];
    if(inBox(x,y,.465,.535,.2,.82)||inBox(x,y,.33,.67,.58,.65)){c=[.56,.41,.15];h=1.3;s=1;}return[h,c,0,s];},
  seal(x,y){const n=fb(x,y,8),u=x-.5,v=y-.5,r=Math.hypot(u,v);let c=mixc([.075,.07,.085],[.17,.155,.175],n),h=.5+n*.2,e=0;const p=Math.min((x*4)%1,1-(x*4)%1);if(p<.05){h=.1;c=c.map(k=>k*.4);}if(Math.abs(r-.40)<.035){h=1.2;c=[.40,.28,.11];}
    const star=Math.abs(Math.sin(Math.atan2(v,u)*2.5))*.16+.09;if(Math.abs(r-star)<.016||Math.abs(r-.30)<.012||batShape(u/.42,v/.42)){c=[.95,.05,.04];e=.9;h=.2;}return[h,c,e,.7];},
  banner(x,y){const f=Math.sin(x*25.13)*.5+.5,n=fb(x,y,24);const hem=Math.abs(x-.5)<.4&&y>.06+.12*Math.abs(x-.5);if(!hem){return PAINT.stone(x,y);}let c=mixc([.30,.012,.03],[.46,.03,.05],n).map(k=>k*(.6+.5*f));const e=Math.min(.4-Math.abs(x-.5),y-.06-.12*Math.abs(x-.5));
    if(e<.03&&e>.012)c=[.55,.38,.12];if(batShape((x-.5)/.66,(y-.58)/.66))c=[.03,.015,.03];return[1.2+f*.5,c,0,.05];},
  tomb(x,y){const n=fb(x,y,6);let c=mixc([.20,.21,.22],[.40,.40,.41],n),h=.8+n*.2;const e=Math.min(x,1-x,y,1-y);if(e<.08&&e>.05){h=.3;c=c.map(k=>k*.5);}
    if(inBox(x,y,.46,.54,.5,.88)||inBox(x,y,.34,.66,.70,.77)){h=.2;c=c.map(k=>k*.35);}if((Math.abs(y-.36)<.02||Math.abs(y-.27)<.015)&&Math.abs(x-.5)<.28&&hs(Math.floor(x*30)+Math.floor(y*12))>.25){h=.3;c=c.map(k=>k*.45);}c=mixc(c,[.13,.21,.10],sst(.5,.7,fb(x,y+.2,3))*.6*(1-y*.6));return[h,c,0,.1];},
  damask(x,y){const n=fb(x,y,30);if(y<.42){const p=(x*2)%1,e=Math.min(p,1-p,(y)*2,(.42-y)*2),g=tn(x*8,y*60,8);let h=e<.05?1:e<.09?.4:.75;return[h+g*.1,mixc([.12,.06,.035],[.28,.15,.08],g).map(k=>k*(e>.05&&e<.09?.5:1)),0,.4];}
    if(y<.455)return[1.4,[.40,.28,.11],0,.8];const u=((x*2)%1)-.5,v=(((y-.455)*2+Math.floor(x*2)*.5)%1)-.5,r=Math.hypot(u,v),a=Math.atan2(v,u),p=r<.30+.12*Math.cos(a*4)&&r>.13||r<.07;return[.5+n*.1+(p?.15:0),p?mixc([.33,.045,.07],[.42,.07,.09],n):mixc([.17,.018,.035],[.23,.03,.05],n),0,p?.5:.05];},
  gate(x,y){const p=((x*6)%1)-.5,q=((y*3)%1)-.5,n=fb(x,y,8);if(Math.abs(p)<.17||Math.abs(q)<.09)return[1.2-Math.abs(p)*2,mixc([.10,.10,.12],[.24,.23,.25],n),0,.8];return[0,[.012,.01,.016],0,0];},
  gold(x,y){const n=fb(x,y,7);return[.6+n*.3,mixc([.30,.19,.06],[.60,.42,.15],n),0,1];},
  rubble(x,y){const n=fb(x,y,4),m=fb(x+.4,y+.1,12);return[n*.8+m*.5,mixc([.075,.085,.06],[.20,.17,.14],n*.6+m*.5),0,.05];},
  slate(x,y){const n=fb(x,y,5),b=blocks(x,y,6,5,.01,200,0);return[b[3]*.6+n*.2,mixc([.05,.055,.075],[.15,.155,.19],n*.6+hs(b[1])*.4).map(k=>k*(.4+.6*b[0])),0,.4];}
};
function paintTextures(){ // returns {alb, nrm}: RGBA stacks
  const N=TEX_NAMES.length,alb=new Uint8Array(TS*TS*4*N),nrm=new Uint8Array(TS*TS*4*N),H=new Float32Array(TS*TS);
  TEX_NAMES.forEach((name,l)=>{const o=l*TS*TS*4,f=PAINT[name];
    for(let j=0;j<TS;j++)for(let i=0;i<TS;i++){const r=f((i+.5)/TS,(j+.5)/TS),k=j*TS+i,q=o+k*4;H[k]=r[0];alb[q]=Math.min(255,r[1][0]*330);alb[q+1]=Math.min(255,r[1][1]*330);alb[q+2]=Math.min(255,r[1][2]*330);alb[q+3]=r[2]*255;nrm[q+3]=r[3]*255;}
    for(let j=0;j<TS;j++)for(let i=0;i<TS;i++){const k=o+(j*TS+i)*4,s=2.6;const dx=(H[j*TS+(i+1)%TS]-H[j*TS+(i+TS-1)%TS])*s,dy=(H[((j+1)%TS)*TS+i]-H[((j+TS-1)%TS)*TS+i])*s,L=1/Math.hypot(dx,dy,1);
      nrm[k]=128-dx*L*127;nrm[k+1]=128-dy*L*127;nrm[k+2]=H[j*TS+i]*120;}
  });return{alb,nrm,N};
}
