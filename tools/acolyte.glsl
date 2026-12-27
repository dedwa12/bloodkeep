#define STEP .6
vec3 haL,haR,elL,elR,hed;float D,S,A;
void pose(){float w=uA.x*2.*PI;A=uA.y;D=uA.w;S=sin(w);
 hed=vec3(S*.02,1.62-uA.z*.05+.02*cos(w*2.),.06-uA.z*.15);
 haL=mix(vec3(-.2,1.12,.36),vec3(-.5,1.95,.2),clamp(A*2.,0.,1.));haR=mix(vec3(.2,1.1,.36),vec3(.42,1.25,.55),clamp(A*2.,0.,1.));
 haL=mix(haL,vec3(-.15,1.35,.85),clamp(A*2.-1.,0.,1.));
 haL=mix(haL,vec3(-.6,1.6,.0),max(uA.z,D));haR=mix(haR,vec3(.55,1.3,.1),max(uA.z,D));
 elL=mix(vec3(-.27,1.38,0),haL,.5)+vec3(-.13,-.1,-.04);elR=mix(vec3(.27,1.38,0),haR,.5)+vec3(.13,-.1,-.04);}
vec3 fall(vec3 p){float k=smoothstep(.0,1.,D);p.y/=mix(1.,.24,k);p.xz/=mix(1.,1.45,k);p.z+=k*(1.-clamp(p.y/1.8,0.,1.))*-.1+k*p.y*.18;return p;}
vec2 map(vec3 p0){vec3 p=fall(p0);float sc=mix(1.,.24,smoothstep(0.,1.,D));
 float an=atan(p.x,p.z),y=clamp(p.y/1.45,0.,1.);
 float fold=(sin(an*9.+sin(p.y*3.+S)*1.2)*.024+sin(an*17.+2.)*.008)*(1.-y*.85);
 float sway=S*.05*(1.-y);
 vec3 q=p-vec3(sway,0,-abs(sway)*.4);
 float rad=mix(.40,.2,smoothstep(0.,.8,y))+.03*smoothstep(.75,1.,y);
 float robe=max(length(q.xz*vec2(1,1.15))-rad-fold,abs(p.y-.74)-.72)*.8;
 robe=max(robe,-(p.y-.03-.04*sin(an*7.)));
 robe=smin(robe,ell(p-vec3(0,1.38,0),vec3(.33,.15,.2)),.12);
 float sl=rc(p,vec3(-.26,1.4,0),elL,.11,.12);sl=smin(sl,rc(p,elL,mix(elL,haL,.8),.11,.155),.05);
 float sr=rc(p,vec3(.26,1.4,0),elR,.11,.12);sr=smin(sr,rc(p,elR,mix(elR,haR,.8),.11,.155),.05);
 sl=smax(sl,-sph(p-haL,.13),.02);sr=smax(sr,-sph(p-haR,.13),.02);
 robe=smin(robe,min(sl,sr),.05);
 vec3 h=p-hed;
 float hood=ell(h-vec3(0,.03,-.03),vec3(.185,.24,.21));hood=smin(hood,rc(h,vec3(0,.18,-.08),vec3(0,.2,-.26),.09,.02),.1);
 hood=smin(hood,ell(h-vec3(0,-.2,-.01),vec3(.25,.12,.19)),.1);
 hood=smax(hood,-ell(h-vec3(0,.0,.16),vec3(.115,.18,.17)),.03);
 robe=smin(robe,hood,.05);
 vec2 r=vec2(robe,1.);
 vec3 m=vec3(abs(h.x),h.yz);
 float fc=ell(h-vec3(0,.0,.0),vec3(.1,.145,.115));fc=smin(fc,rc(h,vec3(0,.02,.11),vec3(0,-.025,.135),.012,.017),.02);fc=smin(fc,ell(h-vec3(0,-.09,.05),vec3(.05,.05,.06)),.04);
 fc=smax(fc,-ell(m-vec3(.04,.015,.115),vec3(.028,.018,.04)),.015);
 fc=smax(fc,-ell(h-vec3(0,-.08,.115),vec3(.032,.012+.02*A+.02*uA.z,.03)),.01);
 r=U(r,vec2(fc,2.));
 r=U(r,vec2(sph(m-vec3(.04,.014,.092),.0155),3.));
 float hn=9.;for(int s=0;s<2;s++){vec3 H=s==0?haL:haR,E=s==0?elL:elR;vec3 f=normalize(H-E),sd=normalize(cross(f,vec3(.1,1,.2)));
  hn=min(hn,ell(p-H,vec3(.05)));for(int i=0;i<4;i++){float k=float(i)-1.5;hn=smin(hn,rc(p,H+sd*k*.02,H+f*.13+sd*k*.045+vec3(0,.02,0),.018,.008),.015);}hn=min(hn,rc(p,E,H,.04,.035));}
 r=U(r,vec2(hn,2.));
 // gold sash, medallion
 float sash=max(abs(length(q.xz*vec2(1,1.15))-rad-fold-.006)-.012,abs(p.y-.93)-.045)*.8;r=U(r,vec2(sash,4.));
 float band=max(abs(length(q.xz*vec2(1,1.15))-rad-fold-.004)-.008,abs(p.y-.15)-.03)*.8;r=U(r,vec2(band,4.));
 r=U(r,vec2(min(cylZ(p-vec3(0,1.24,.215),.055,.012),cap(vec3(abs(p.x),p.yz),vec3(.01,1.28,.215),vec3(.12,1.47,.17),.009)),4.));
 r=U(r,vec2(sph(p-vec3(0,1.24,.23),.022),5.));
 if(A>.2&&A<.8)r=U(r,vec2((sph(p-haL-vec3(0,.14,.04),.11)+(ns(p*14.)-.5)*.05)*.7,6.));
 r.x*=mix(1.,.3,smoothstep(0.,.6,D));return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){p=fall(p);em=0.;sp=.05;float f=fbm(p*vec3(14,5,14));
 if(m<1.5){c=mix(vec3(.20,.008,.02),vec3(.42,.03,.035),f);c*=mix(.45,1.,smoothstep(0.,.5,p.y));if(length((p-hed-vec3(0,0,.1))/vec3(.13,.2,.2))<1.02)c=vec3(.03,.004,.006);sp=.1;}
 else if(m<2.5){c=mix(vec3(.55,.52,.5),vec3(.75,.7,.64),f);sp=.2;vec3 q=p-hed;q.x=abs(q.x);c*=mix(.35,1.,smoothstep(.015,.055,length(q-vec3(.04,.015,.1))));if(length(p-hed-vec3(0,-.08,.1))<.03)c=vec3(.2,.0,.0);}
 else if(m<3.5){c=vec3(1.,.12,.04);em=1.;}
 else if(m<4.5){c=vec3(.72,.5,.16)*(.7+.5*f);sp=.8;}
 else if(m<5.5){c=vec3(.9,.05,.05);em=.8;}
 else {c=mix(vec3(.8,.02,.02),vec3(1.,.5,.25),smoothstep(.3,.8,ns(p*18.)));em=1.;}}
