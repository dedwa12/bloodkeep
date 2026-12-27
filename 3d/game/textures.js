// Procedural wall, floor and window textures. Each painter returns height, colour, glow and shine per texel.
"use strict";
const TS=128, T={};
const TEX_NAMES=['stone','brick','flag','marble','carpet','plank','door','books','vault','blood','cobble','glassT','glassB','iron','column','bones','coffin','seal','banner','tomb','damask','gate','gold','rubble','slate'];
TEX_NAMES.forEach((n,i)=>T[n]=i);
function addTex(n,f){PAINT[n]=f;T[n]=TEX_NAMES.length;TEX_NAMES.push(n);} // levels bring their own; call before the renderer starts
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
// ---- outdoors, the mine and the railway ----
const nail=(u,v)=>Math.hypot(u,v)<.012;
Object.entries({
  grass(x,y){const n=fb(x,y,4),g=tn(x*50,y*22,50),l=fb(x+.3,y+.6,14);let c=mixc([.055,.085,.05],[.17,.21,.095],n*.6+g*.4);c=mixc(c,[.25,.17,.08],sst(.56,.72,l)*.75);return[n*.4+g*.3+l*.3,c,0,.03];},
  dirt(x,y){const n=fb(x,y,5),m=fb(x+.2,y+.7,16);let c=mixc([.12,.085,.06],[.30,.22,.155],n*.6+m*.5);if(m>.68)c=mixc(c,[.33,.31,.29],.7);return[n*.6+m*.6,c,0,.05];},
  road(x,y){const n=fb(x,y,6),g=tn(x*90,y*90,90),k=Math.pow(1-Math.abs(fb(x+.1,y,3)*2-1),16);let c=mixc([.085,.085,.095],[.17,.17,.175],n*.5+g*.5);c=mixc(c,[.03,.035,.03],k);if(Math.abs(x-.5)<.035&&n>.36)c=mixc(c,[.50,.40,.12],.75);return[.5+g*.2-k*.5,c,0,.3];},
  bank(x,y){const n=fb(x,y,4),m=fb(x+.4,y,11),r=Math.pow(1-Math.abs(tn(x*7+.8*n,y*2.2,7)*2-1),7);let h=n*.7+m*.4,c=mixc([.085,.065,.05],[.25,.185,.13],n*.5+m*.5);const st=fb(x+.6,y+.2,5);if(st>.58){c=mixc(c,mixc([.15,.15,.155],[.33,.325,.31],m),sst(.58,.63,st));h+=.4*sst(.58,.66,st);}
    c=mixc(c,[.20,.135,.08],r*.8);h+=r*.5;const e=.80+.13*fb(x,.3,8)*2-.13;if(y>e){const g=tn(x*48,y*20,48);c=mixc([.05,.085,.045],[.17,.22,.09],g*.7+n*.3);h=.9+g*.3;}else c=c.map(v=>v*(.55+.5*y));return[h,c,0,.04];},
  corn(x,y){const u=x*8,k=Math.floor(u),f=u-k-.5,w=Math.abs(f-.1*Math.sin(y*9+k))*2,l=Math.sin(y*22+hs(k)*20+Math.abs(f)*9),n=fb(x,y,9);let c=mixc([.022,.028,.012],[.075,.075,.03],n),h=.1;if(l>.45&&n>.3){c=mixc([.13,.14,.045],[.33,.30,.12],n*.6+l*.3);h=.7;}if(w<.2){c=mixc([.20,.19,.08],[.36,.33,.15],n);h=1;}return[h,c.map(v=>v*(.45+.6*y)),0,.04];},
  siding(x,y){const r=y*7,f=r-Math.floor(r),i=Math.floor(r),n=fb(x*.5+hs(i),y,8),g=tn(x*60,y*7,60);let c=mixc([.22,.215,.205],[.46,.445,.41],n*.6+g*.35+hs(i+31)*.2);c=mixc(c,[.17,.12,.085],sst(.55,.75,fb(x+.5,y+.1,6))*.75);const j=Math.abs(((x+hs(i+5))%1)-.5)<.005;const e=f<.10?.35:1;return[f*-.8+1+g*.1-(j?.5:0),c.map(v=>v*e*(j?.5:1)),0,.08];},
  church(x,y){const r=y*8,f=r-Math.floor(r),i=Math.floor(r),n=fb(x,y,6);let c=mixc([.40,.41,.42],[.66,.66,.63],n*.8+hs(i+3)*.2);c=mixc(c,[.24,.21,.18],sst(.60,.72,fb(x+.2,y+.4,7))*.8);return[1-f*.8,c.map(v=>v*(f<.10?.4:1)),0,.1];},
  barn(x,y){const r=x*7,f=r-Math.floor(r),i=Math.floor(r),g=tn(x*70,y*4,70)*.6+fb(x,y,5)*.4;let c=mixc([.17,.035,.03],[.42,.10,.07],g*.8+hs(i+3)*.25);c=mixc(c,[.24,.20,.18],sst(.52,.72,fb(x+.7,y,7))*.7);const e=sst(0,.07,Math.min(f,1-f));return[e*.7+g*.3,c.map(v=>v*(.25+.75*e)),0,.08];},
  tin(x,y){const w=Math.sin(x*6.2832*8)*.5+.5,n=fb(x,y,5),d=y%.5<.012;let c=mixc([.17,.175,.185],[.37,.375,.385],w*.6+n*.4);c=mixc(c,[.31,.135,.06],sst(.42,.62,fb(x+.3,y+.1,4))*.8);return[w*1.3-(d?.4:0),c.map(v=>v*(d?.5:1)),0,.6];},
  winlit(x,y){const u=Math.min(x,1-x),v=Math.min(y,1-y);if(u<.09||v<.07)return[1.2,mixc([.20,.19,.17],[.36,.34,.31],fb(x,y,6)),0,.1];if(Math.abs(x-.5)<.035||Math.abs(y-.5)<.028)return[1.1,[.22,.20,.18],0,.1];const cu=Math.abs(x-.5)>.27+.06*Math.sin(y*9),g=1-.5*Math.hypot(x-.5,y-.4);return[.3,cu?[.60,.24,.07]:[1.,.66*g,.24*g],cu?.55:.95,.5];},
  windark(x,y){const u=Math.min(x,1-x),v=Math.min(y,1-y);if(u<.09||v<.07)return[1.2,[.40,.40,.38],0,.1];if(Math.abs(x-.5)<.035||Math.abs(y-.5)<.028)return[1.1,[.36,.36,.34],0,.1];const cr=Math.abs((x-.3)*.7+(y-.6))<.008||Math.abs((x-.6)-(y-.3)*.4)<.007;return[.3,cr?[.3,.32,.35]:[.035,.045,.07],0,1];},
  rock(x,y){const n=fb(x+.05*Math.sin(y*12.566),y,4),m=fb(x,y+.3,12),s=Math.abs(Math.sin((y+.25*n)*18.85));let c=mixc([.075,.07,.075],[.25,.235,.225],n*.6+m*.5);if(Math.abs(y-.42-.06*fb(x,.2,5))<.075){c=mixc([.015,.015,.02],[.10,.10,.12],m);return[.4+m*.8,c,0,.9];}return[n*.9+m*.4+s*.12,c,0,.15];},
  coal(x,y){let d1=9,d2=9,id=0;const p=6,X=x*p,Y=y*p,a=Math.floor(X),b=Math.floor(Y);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const cx=(a+i+p)%p,cy=(b+j+p)%p,k=cx*17+cy*91,d=(a+i+hs(k)-X)**2+(b+j+hs(k+300)-Y)**2;if(d<d1){d2=d1;d1=d;id=k;}else if(d<d2)d2=d;}const e=Math.sqrt(d2)-Math.sqrt(d1),v=hs(id+7);return[sst(0,.4,e)*.8+v*.5,mixc([.018,.018,.022],[.13,.13,.15],v*.7+fb(x,y,9)*.3),0,.9];},
  timber(x,y){const g=tn(x*40,y*5,40)*.6+fb(x,y,7)*.4,k=Math.pow(1-Math.abs(tn(x*9,y*1.5,9)*2-1),9);return[g*.5-k*.6,mixc(mixc([.13,.09,.06],[.34,.245,.165],g),[.04,.025,.02],k),0,.08];},
  water(x,y){const n=fb(x+.06*Math.sin(y*6.2832),y+.06*Math.sin(x*6.2832),5),v=Math.pow(1-Math.abs(n*2-1),6);return[n*1.2,mixc([.012,.03,.045],[.09,.16,.19],v*.7+n*.2),.06,1];},
  concrete(x,y){const n=fb(x,y,5),k=Math.pow(1-Math.abs(fb(x+.2,y+.1,3)*2-1),18);let c=mixc([.22,.225,.22],[.42,.415,.39],n);c=mixc(c,[.10,.15,.08],sst(.52,.72,fb(x+.6,y+.3,4))*.75);c=mixc(c,[.05,.05,.05],k);const j=Math.min(y%.5,.5-y%.5)<.008;return[.6+n*.25-k*.6-(j?.3:0),c.map(v=>v*(j?.6:1)),0,.1];},
  ballast(x,y){const n=PAINT.cobble((x*2)%1,(y*2)%1),m=fb(x,y,6);return[n[0]*.8,mixc([.085,.08,.08],[.29,.27,.25],n[1][0]*2.2*.6+m*.3),0,.1];},
  steel(x,y){const n=fb(x,y,7);return[.5+n*.1,mixc([.23,.21,.20],[.50,.48,.46],n),0,1];},
  loco(x,y){const n=fb(x,y,6),u=(x*4)%1-.5,v=(y*4)%1-.5,s=Math.min(x%.5,.5-x%.5)<.01||Math.min(y%.5,.5-y%.5)<.01,r=Math.hypot(u,v)<.07&&(Math.abs(x%.5-.25)>.1||Math.abs(y%.5-.25)>.1);let c=mixc([.035,.04,.05],[.115,.125,.145],n);c=mixc(c,[.22,.10,.05],sst(.6,.75,fb(x+.4,y+.2,5))*.6);if(r)c=[.20,.20,.22];return[s?.1:r?1.2:.6+n*.1,c,0,.9];},
  coach(x,y){const n=fb(x,y,8),b=(y*8)%1;let c=mixc([.16,.03,.035],[.31,.06,.06],n),h=b<.08?.3:.6,e=0;if(y>.90||y<.05){c=mixc([.36,.26,.09],[.60,.45,.17],n);h=1;}const u=Math.abs(((x*2)%1)-.5);if(y>.45&&y<.84&&u<.34){h=1;c=[.40,.30,.11];if(y>.48&&y<.81&&u<.30){c=[1.,.70,.30].map(v=>v*(1-.25*Math.abs(y-.62)*4));e=.9;h=.2;if(y>.72)c=[.55,.16,.07];}}return[h,c,e,.6];},
  hay(x,y){const g=tn(x*30,y*80,80)*.5+tn(x*80,y*24,80)*.5,r=Math.abs(y-.3)<.018||Math.abs(y-.7)<.018;return[g,r?[.20,.13,.06]:mixc([.24,.175,.06],[.56,.44,.19],g),0,.03];},
  gatewood(x,y){const p=(x*5)%1,b=Math.abs(p-.5)<.36,h1=Math.abs(y-.2)<.05||Math.abs(y-.8)<.05,d=Math.abs((y-.2)/.6-x)<.06&&y>.2&&y<.8;const n=PAINT.timber(x,y);if(h1||d)return[1.4,n[1].map(v=>v*1.25),0,.1];if(b)return[.8,n[1],0,.1];return[0,[.012,.014,.02],0,0];},
  rubblewall(x,y){const c=PAINT.coal(x,y),m=fb(x,y,5);return[c[0]*1.6,mixc([.09,.085,.085],[.36,.335,.31],c[0]*.6+m*.35),0,.1];},
  tile(x,y){const u=x*4,v=y*4,q=(Math.floor(u)+Math.floor(v))%2,e=sst(.0,.06,Math.min(u%1,1-u%1,v%1,1-v%1)),n=fb(x,y,5);return[e*.4,mixc([.05,.045,.045],q?mixc([.40,.36,.30],[.54,.49,.41],n):mixc([.13,.055,.05],[.21,.085,.075],n),e),0,.8];},
  wains(x,y){const n=fb(x,y,6);if(y>.93||y<.05)return[1.3,mixc([.13,.065,.04],[.30,.16,.09],n),0,.5];const p=(x*2)%1,f=Math.min(Math.min(p,1-p)*2,Math.min(y-.05,.93-y)*2),g=tn(x*8,y*30,8);return[f<.18?.9:.5+g*.1,mixc([.10,.05,.035],[.25,.13,.075],g*.7+n*.3).map(k=>k*(f>.18&&f<.24?.4:1)),0,.5];},
  subway(x,y){const n=fb(x,y,6),b=blocks(x,y,12,6,.007,77,0);let c=mixc([.19,.25,.22],[.30,.37,.33],hs(b[1])*.5+n*.5);if(y>.915)c=mixc([.36,.26,.10],[.50,.38,.16],n);c=mixc(c,[.13,.11,.08],sst(.58,.75,fb(x+.3,y+.5,4))*.6);return[b[0]*.5,mixc([.05,.06,.055],c,b[0]),0,.8];},
  clock(x,y){const u=x-.5,v=y-.5,r=Math.hypot(u,v),a=Math.atan2(u,v);if(r>.49)return PAINT.subway(x,y);if(r>.43)return[1.4,[.52,.38,.15],0,1];const k=Math.abs(((a/6.2832*12+12.5)%1)-.5);if(r>.33&&r<.41&&k<.09)return[.8,[.06,.04,.03],0,.3];const hand=(A,L,w)=>{const s=u*Math.cos(A)-v*Math.sin(A),t=u*Math.sin(A)+v*Math.cos(A);return Math.abs(s)<w&&t>-.05&&t<L;};if(hand(-.05,.33,.012)||hand(-.42,.22,.02)||r<.03)return[1,[.05,.03,.03],0,.3];return[.5,[.98,.86,.58],.72,.3];},
  portal(x,y){return[.5,[.55,.95,.75],1,0];},
  boards(x,y){const n=PAINT.plank(x,y);for(const[a,b]of[[.5,.6],[-.42,.5],[.12,.24],[-.1,.84]]){const d=y-b-(x-.5)*a;if(Math.abs(d)<.075){const g=PAINT.timber(y*.3+.1,x);return[1.6-(Math.abs(d)>.068?.6:0),nail(x-.12,d)||nail(x-.88,d)?[.4,.4,.42]:g[1].map(v=>v*1.25),0,.1];}}return[n[0]*.3,n[1].map(v=>v*.45),0,0];}
}).forEach(([n,f])=>addTex(n,f));
// painted boards with lettering, drawn once on a canvas and read back
function addSign(name,draw,o={}){let px=null;const S=TS*2,bg=o.bg||[.085,.065,.055],fg=o.fg||[.92,.80,.52];addTex(name,(x,y)=>{if(!px){const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,S,S);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';draw(g,S);px=g.getImageData(0,0,S,S).data;}
    const i=Math.min(S-1,Math.floor(x*S)),j=Math.min(S-1,Math.floor((1-y)*S)),v=(px[(j*S+i)*4]+px[(j*S+Math.min(S-1,i+1))*4]+px[(Math.min(S-1,j+1)*S+i)*4]+px[(j*S+Math.max(0,i-1))*4])/1020,n=PAINT.timber(y*.5,x)[1],e=Math.min(x,1-x)<.02||Math.min(y,1-y)<.04;
    if(e)return[1.3,o.rim||[.42,.31,.13],0,.8];const k=o.wood?n:mixc(bg,bg.map(q=>q*1.6),n[0]*2);return[.6,mixc(k,fg,v),o.glow&&v>.4?o.glow:0,.2];});}
const signText=(rows,font='Georgia,serif')=>(g,S)=>{const h=S*.86/rows.length;rows.forEach((r,i)=>{let z=h*.86;g.font=`bold ${z}px ${font}`;const w=g.measureText(r).width;g.save();g.translate(S/2,S*.07+h*(i+.5));g.scale(Math.min(1.15,S*.88/w),1);g.fillText(r,0,0);g.restore();});};
