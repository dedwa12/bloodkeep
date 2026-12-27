// Flatwoods Monster: ten feet of pleated metal under a hood like the ace of spades.
#define STEP .7
float S,CC,A,PN,D;
void pose(){float w=uA.x*2.*PI;S=sin(w);CC=cos(w);A=uA.y;PN=uA.z;D=uA.w;}
vec3 fall(vec3 p){p.y+=D*.5;p.yz=R(-D*.75)*p.yz;p.x+=PN*.12*(p.y-.8);p.y-=.16+S*.04;return p;}
float spade(vec2 q){q.x=abs(q.x);float d=length((q-vec2(.16,.0))*vec2(1,.95))-.24;float t=tri2(q,vec2(-.01,.62),vec2(.37,.08),vec2(-.01,-.05));d=smin(d,t,.06);return d;}
vec2 map(vec3 p){p=fall(p);vec3 q=p-vec3(0,1.93,0);
 float a=atan(p.x,p.z),L=length(p.xz);
 // skirt
 float y=clamp((p.y-.12)/1.2,0.,1.);float R0=mix(.54,.23,pow(y,.75))+.03*cos(a*11.)*(1.-y*.5)+sin(p.y*6.+S)*.008;float sk=max((L-R0)*.75,abs(p.y-.72)-.6);sk=smax(sk,-(length(p-vec3(0,.02,0))-.35),.05);
 vec2 r=vec2(sk,1.);TAG(p,sk);
 float to=ell(p-vec3(0,1.42,0),vec3(.29,.3,.21));r=US(r,vec2(to,1.),.08);
 float bl=min(abs(p.y-1.26),abs(p.y-.16))-.035;r=U(r,vec2(max(abs(L-(p.y>1.?.265:.56))-.03,bl)*.8,5.));
 // hood
 float hd=max(spade(q.xy-vec2(0,.02)),abs(q.z+.05)-.10+.28*length(q.xy*vec2(.8,.35))*.4)*.8;r=U(r,vec2(hd-.012,2.));TAG(q,hd-.012);
 r=U(r,vec2(max(abs(spade(q.xy-vec2(0,.02))+.015)-.018,abs(q.z-.03)-.035)*.8,5.));
 // face
 float fc=ell(q-vec3(0,.0,.06),vec3(.19,.2,.13));vec3 m=vec3(abs(q.x),q.yz);fc=smin(fc,cap(m,vec3(.03,.075,.17),vec3(.12,.11,.13),.02),.03);r=U(r,vec2(fc,3.));
 r=U(r,vec2(ell(m-vec3(.075,.025,.165),vec3(.045,.045,.03)),4.));
 r=U(r,vec2(ell(q-vec3(0,-.09,.165),vec3(.05,.012+.03*max(A,PN),.02)),7.));
 // arms
 for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec3 sh=vec3(s*.24,1.48,.04),h=mix(vec3(s*.44,1.12+s*S*.04,.42),vec3(s*.36,1.62,.58),A);h=mix(h,vec3(s*.68,1.6,.2),max(PN,D));vec3 e=mix(sh,h,.5)+vec3(s*.14,-.1,-.04);
  r=U(r,vec2(min(rc(p,sh,e,.05,.038),rc(p,e,h,.038,.03)),6.));vec3 f=normalize(h-e),u=normalize(cross(f,vec3(1,0,0)));for(int k=0;k<3;k++){float o=(float(k)-1.)*.055;r=U(r,vec2(min(rc(p,h,h+f*.12+vec3(o,0,0),.022,.016),rc(p,h+f*.12+vec3(o,0,0),h+f*.25+vec3(o*.6,-.05,0),.016,.003)),6.));}}
 r=U(r,vec2(ell(p-vec3(0,.12,0),vec3(.3,.05,.3)),8.));
 return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){p=fall(p);em=0.;sp=.8;float f=fbm(p*vec3(9,4,9)),g=fbm(p*30.);
 if(m<1.5){c=mix(vec3(.05,.12,.08),vec3(.16,.34,.20),f);c=mix(c,vec3(.24,.17,.09),smoothstep(.5,.8,ns(p*vec3(14,1.6,14)))*.45);c*=.8+.25*smoothstep(.1,1.4,p.y);}
 else if(m<2.5){c=mix(vec3(.035,.04,.05),vec3(.12,.13,.15),f);}
 else if(m<3.5){c=mix(vec3(.45,.05,.03),vec3(.75,.16,.07),g);sp=.5;}
 else if(m<4.5){c=vec3(1.,.62,.15);em=1.35;}
 else if(m<5.5){c=mix(vec3(.25,.22,.12),vec3(.62,.55,.30),g);sp=1.;}
 else if(m<6.5){c=mix(vec3(.12,.12,.12),vec3(.35,.34,.30),g);}
 else if(m<7.5)c=vec3(.05,.0,.0);
 else{c=vec3(.35,1.,.45);em=1.1;}}
