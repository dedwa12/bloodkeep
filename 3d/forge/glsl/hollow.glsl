// Scenery for Dead Holler and the depot.
#define STEP .6
void pose(){}
float hsh(float n){return fract(sin(n*127.1)*43758.5);}
float flame(vec3 p,float s,float ph){p/=s;p.x+=sin(p.y*7.+ph)*.05*p.y*4.;float r=.09*(1.-p.y*1.8)*smoothstep(-.1,.08,p.y);float fd=(length(p.xz)-r)*.5*s+max(max(-p.y-.05,p.y-.55),0.)*s;TAG(p*s,fd);return fd;}
float wheel(vec3 p,float r){return smax(length(p.yz)-r,abs(p.x)-.10,.03);}
vec2 map(vec3 p){int I=uItem;float K=uA.x;vec2 r=vec2(9,0);
 if(I==0){ // spruce
  r=vec2(rc(p,vec3(0),vec3(.04,6.6,0),.17,.03),1.);float d=9.,a=atan(p.x,p.z),L=length(p.xz);
  float y=(p.y-1.0)/.52;for(int j=-1;j<2;j++){float n=clamp(floor(y+.5)+float(j),0.,10.);float yy=1.05+n*.52,R0=(1.72-n*.148)*(.86+.28*hsh(n+K*17.));float ph=n*2.4+K*3.;float lob=.72+.28*cos(a*(7.+mod(n,3.))+ph);
   float q=p.y-yy+L*.42-.1*sin(a*5.+ph);float t=.17*(1.-L/(R0*1.05))+.03;d=min(d,max(abs(q)-max(t,.0),L-R0*lob));}
  d+=(ns(p*vec3(9,16,9)+K*9.)-.5)*.20;r=U(r,vec2(d*.55,2.));}
 else if(I==1){ // bare oak
  float b=rc(p,vec3(0),vec3(.1,1.7,0),.24,.17);b=smin(b,rc(p,vec3(.1,1.7,0),vec3(-.15+.2*K,3.4,.1),.17,.10),.08);b=smin(b,rc(p,vec3(-.15+.2*K,3.4,.1),vec3(.2,5.6,0),.10,.015),.05);
  for(int i=0;i<9;i++){float f=float(i),h=1.6+f*.40,a=f*2.4+K*1.9,L=1.75-.10*f;vec3 o=mix(vec3(.1,1.7,0),vec3(-.1+.2*K,3.4,.1),clamp((h-1.7)/1.7,0.,1.));o.y=h;o.x+=max(0.,h-3.4)*.12;vec3 d1=vec3(sin(a),.65,cos(a)*.6),e=o+d1*L*.62;b=smin(b,rc(p,o,e,.085-.005*f,.045),.05);
   vec3 e2=e+vec3(sin(a+.7)*.6,.62,cos(a)*.3)*L*.55,e3=e+vec3(sin(a-.6)*.8,.25,cos(a)*.3)*L*.55;b=smin(b,rc(p,e,e2,.045,.010),.03);b=smin(b,rc(p,e,e3,.04,.010),.03);b=smin(b,rc(p,mix(e,e2,.5),mix(e,e2,.5)+vec3(sin(a-1.)*.4,.35,0),.024,.007),.02);b=smin(b,rc(p,mix(e,e3,.5),mix(e,e3,.5)+vec3(sin(a+.2)*.35,.45,0),.022,.007),.02);}
  for(int i=0;i<5;i++){float a=float(i)*1.3+.4;b=smin(b,rc(p,vec3(0,.28,0),vec3(sin(a)*.62,-.03,cos(a)*.62),.13,.03),.12);}b+=(ns(p*vec3(14,4,14))-.5)*.05;r=vec2(b*.7,1.);}
 else if(I==2){ // corn
  for(int s=0;s<3;s++){float f=float(s);vec3 q=p-vec3((f-1.)*.36+.05*sin(K*3.+f),0,.12*sin(f*2.+K));float H=2.0+.25*hsh(f+K*5.);r=U(r,vec2(rc(q,vec3(0),vec3(.05*sin(f+K),H,0),.03,.015),3.));
   for(int i=0;i<6;i++){float g=float(i),a=g*2.7+f+K*2.,h=.35+g*.29,sd=sin(a);vec3 l=q-vec3(0,h,0);l.xz=R(a)*l.xz;float x=l.x,yy=.55*x-1.05*x*x;float w=.055*smoothstep(.0,.12,x)*smoothstep(.62,.25,x)+.006;float d=max(max(abs(l.y-yy-.02)-w,abs(l.z)-.012-.02*x),max(-x,x-.62));r=U(r,vec2(d*.55,4.));}
   r=U(r,vec2(ell(q-vec3(.07,1.15,.03),vec3(.045,.15,.045)),5.));r=U(r,vec2(rc(q,vec3(.05*sin(f+K),H,0),vec3(.05*sin(f+K)+.05,H+.22,0),.035,.006)+(ns(p*50.)-.5)*.02,5.));}}
 else if(I==3){ // fern
  for(int i=0;i<9;i++){float f=float(i),a=f*.698+K,L=.5+.12*hsh(f+K);vec3 q=p;q.xz=R(a)*q.xz;float x=q.x,y=1.35*x-1.75*x*x;float w=.11*smoothstep(0.,.12,x)*(1.-x/L)*(.65+.35*sin(x*75.));r=U(r,vec2(max(max(abs(q.y-y)-.014,abs(q.z)-w),max(-x,x-L))*.6,6.));}}
 else if(I==4){ // scarecrow
  r=vec2(min(cap(p,vec3(0),vec3(0,2.05,0),.045),cap(p,vec3(-.85,1.55,0),vec3(.85,1.55,0),.04)),1.);
  float c=ell(p-vec3(0,1.28,.02),vec3(.24,.38,.17));c=smin(c,min(rc(p,vec3(-.15,1.55,0),vec3(-.68,1.5,.0),.12,.10),rc(p,vec3(.15,1.55,0),vec3(.68,1.52,.0),.12,.10)),.06);c=smin(c,rc(p,vec3(0,1.,.02),vec3(0,.62,.0),.22,.27),.08);c+=(ns(p*vec3(13,7,13))-.5)*.06;c=max(c,.62+.09*sin(p.x*21.)-p.y);r=U(r,vec2(c*.8,7.));
  vec3 q=p-vec3(0,1.86,.03);float h=ell(q,vec3(.155,.19,.155));h+=(ns(p*20.)-.5)*.02;r=U(r,vec2(h,8.));vec3 m=vec3(abs(q.x),q.yz);r=U(r,vec2(ell(m-vec3(.06,.03,.14),vec3(.033,.03,.03)),9.));r=U(r,vec2(max(ell(q-vec3(0,-.075,.13),vec3(.10,.025+.02*sin(q.x*70.),.04)),-1.),9.));
  r=U(r,vec2(max(length(q.xz*vec2(1,.9))-.36+.03*sin(atan(q.x,q.z)*3.),abs(q.y-.13-.05*sin(q.x*8.))-.016)*.8,10.));r=U(r,vec2(ell(q-vec3(0,.22,0),vec3(.17,.15,.17)),10.));
  for(int i=0;i<2;i++){float s=i==0?-1.:1.;for(int k=0;k<5;k++){float o=float(k)-2.;r=U(r,vec2(rc(p,vec3(s*.70,1.51,0),vec3(s*.94,1.49+o*.055-.05,o*.02),.022,.006),5.));}}}
 else if(I==5){ // lantern on a post
  float b=box(p-vec3(-.12,1.02,0),vec3(.055,1.04,.055),.01);b=min(b,box(p-vec3(.02,1.98,0),vec3(.2,.035,.035),.01));r=vec2(b+(ns(p*vec3(30,5,30))-.5)*.012,1.);vec3 q=p-vec3(.16,1.62,0);
  float c=min(cylY(q-vec3(0,-.13,0),.085,.03),cylY(q-vec3(0,.13,0),.07,.025));c=min(c,tor((q-vec3(0,.21,0)).xzy,.075,.01));for(int i=0;i<4;i++){float a=float(i)*1.571+.78;c=min(c,cap(q,vec3(sin(a)*.08,-.12,cos(a)*.08),vec3(sin(a)*.07,.12,cos(a)*.07),.009));}r=U(r,vec2(c,11.));r=U(r,vec2(ell(q,vec3(.055+.004*sin(K*6.28),.10,.055)),12.));}
 else if(I==6){ // dynamite
  for(int i=0;i<7;i++){float a=float(i)*1.047;vec3 q=p-(i==6?vec3(0):vec3(sin(a),0,cos(a))*.078);r=U(r,vec2(cylY(q-vec3(0,.2,0),.037,.17)-.004,13.));r=U(r,vec2(rc(q,vec3(0,.37,0),vec3(sin(a)*.03,.43,0),.008,.006),5.));}
  r=U(r,vec2(max(abs(length(p.xz)-.115)-.012,abs(abs(p.y-.2)-.08)-.016)*.8,14.));r=U(r,vec2(box(p-vec3(0,.2,.125),vec3(.065,.075,.022),.01),11.));r=U(r,vec2(max(abs(length((p-vec3(0,.21,.15)).xy)-.0)-.045,abs(p.z-.15)-.006),8.));}
 else if(I==7){ // brass mine key on a tag
  r=vec2(min(tor((p-vec3(0,.42,0)).xzy,.075,.02),cap(p,vec3(0,.34,0),vec3(0,.05,0),.019)),15.);r=U(r,vec2(min(box(p-vec3(.05,.08,0),vec3(.05,.03,.013),.004),box(p-vec3(.04,.16,0),vec3(.035,.016,.013),.004)),15.));r=U(r,vec2(box(p-vec3(-.07,.24,.03),vec3(.05,.085,.008),.004),8.));r=U(r,vec2(cap(p,vec3(-.06,.32,.03),vec3(-.02,.36,.02),.006),1.));}
 else if(I==8){ // the stationmaster
  float s=sin(K*6.283)*.03;float a=atan(p.x,p.z);float y=clamp(p.y/1.45,0.,1.);float R0=mix(.40,.20,pow(y,.6))+.014*cos(a*9.)*(1.-y);float c=max((length(p.xz*vec2(1,1.15))-R0)*.8,abs(p.y-.74)-.72);c=smin(c,ell(p-vec3(0,1.42,0),vec3(.27,.18,.18)),.08);r=vec2(c,16.);
  vec3 hL=vec3(-.40,1.34+s*.3,.36),hR=vec3(.20,1.02,.25);r=U(r,vec2(smin(rc(p,vec3(-.22,1.44,0),vec3(-.40,1.16,.12),.09,.075),rc(p,vec3(-.40,1.16,.12),hL,.075,.07),.04),16.));r=U(r,vec2(smin(rc(p,vec3(.22,1.44,0),vec3(.38,1.10,.02),.09,.075),rc(p,vec3(.38,1.10,.02),hR,.075,.07),.04),16.));
  for(int k=0;k<4;k++){float o=(float(k)-1.5)*.026;r=U(r,vec2(rc(p,hL+vec3(o,0,.03),hL+vec3(o,-.05,.08),.013,.010),8.));r=U(r,vec2(rc(p,hR+vec3(0,o,.02),hR+vec3(-.07,o,.06),.013,.010),8.));}
  vec3 q=p-vec3(0,1.74,.05);vec3 m=vec3(abs(q.x),q.yz);float h=ell(q-vec3(0,.02,-.02),vec3(.115,.135,.13));h=smin(h,box(q-vec3(0,-.095,.05),vec3(.052,.05,.05),.02),.05);h=smax(h,-sph(m-vec3(.045,.0,.105),.034),.012);h=smax(h,-ell(q-vec3(0,-.045,.13),vec3(.013,.024,.03)),.01);r=U(r,vec2(h,8.));r=U(r,vec2(sph(m-vec3(.045,.0,.085),.014),12.));float te=max(abs(fract(q.x*38.)-.5)*.02-.004,max(abs(q.y+.10)-.02,abs(q.z-.103)-.004));r=U(r,vec2(max(te,abs(q.x)-.045),9.));
  float cp=min(cylY(q-vec3(0,.15,-.01),.135,.055),max(cylY(q-vec3(0,.095,.06),.155,.010),-q.z+.02));cp=min(cp,ell(q-vec3(0,.205,-.01),vec3(.15,.035,.15)));r=U(r,vec2(cp,16.));r=U(r,vec2(max(abs(length(q.xz+vec2(0,.01))-.137)-.006,abs(q.y-.12)-.016),15.));r=U(r,vec2(sph(q-vec3(0,.155,.125),.024),15.));
  for(int k=0;k<4;k++)r=U(r,vec2(min(sph(vec3(abs(p.x)-.06,p.y-.92-float(k)*.14,p.z-.225+float(k)*.012),.018),9.),15.));
  vec3 l=p-hL-vec3(s,-.30,.05);float c2=min(cylY(l-vec3(0,-.12,0),.08,.025),cylY(l-vec3(0,.12,0),.06,.02));c2=min(c2,tor((l-vec3(0,.19,0)).xzy,.06,.009));for(int i=0;i<4;i++){float b=float(i)*1.571+.78;c2=min(c2,cap(l,vec3(sin(b)*.075,-.11,cos(b)*.075),vec3(sin(b)*.06,.11,cos(b)*.06),.008));}r=U(r,vec2(c2,11.));r=U(r,vec2(ell(l,vec3(.05,.09,.05)),12.));}
 else if(I==9){ // pickup truck, nose towards +z
  vec3 m=vec3(abs(p.x),p.yz);float b=box(p-vec3(0,.78,1.35),vec3(.66,.26,.72),.14);b=smin(b,box(p-vec3(0,.92,.30),vec3(.78,.42,.55),.12),.06);float cb=box(p-vec3(0,1.40,.18),vec3(.68,.36,.50),.16);b=smin(b,cb,.04);
  b=min(b,max(box(p-vec3(0,.86,-1.25),vec3(.80,.28,1.05),.05),-box(p-vec3(0,1.02,-1.25),vec3(.70,.30,.96),.03)));b=smin(b,ell(m-vec3(.70,.62,1.35),vec3(.20,.32,.56)),.05);b=smin(b,ell(m-vec3(.80,.62,-1.3),vec3(.14,.30,.50)),.04);
  b=smax(b,-(length((m-vec3(.8,.40,1.38)).yz)-.42),.02);b=smax(b,-(length((m-vec3(.8,.40,-1.3)).yz)-.42),.02);r=vec2(b,17.);
  float g=min(box(p-vec3(0,1.44,.69),vec3(.54,.21,.03),.02),min(box(m-vec3(.68,1.44,.18),vec3(.02,.20,.36),.02),box(p-vec3(0,1.44,-.33),vec3(.5,.18,.03),.02)));r=U(r,vec2(g,18.));
  float w=min(wheel(m-vec3(.72,.38,1.38),.38),wheel(m-vec3(.76,.38,-1.3),.38));r=U(r,vec2(w,14.));r=U(r,vec2(min(wheel(m-vec3(.74,.38,1.38),.18),wheel(m-vec3(.78,.38,-1.3),.18))-.005,11.));
  r=U(r,vec2(max(box(p-vec3(0,.76,2.08),vec3(.36,.20,.03),.02),-.0)+.012*sin(p.x*70.),11.));r=U(r,vec2(min(box(p-vec3(0,.46,2.16),vec3(.80,.07,.05),.03),box(p-vec3(0,.50,-2.36),vec3(.80,.06,.05),.03)),11.));r=U(r,vec2(ell(m-vec3(.52,.86,2.05),vec3(.115,.115,.07)),12.));r=U(r,vec2(box(m-vec3(.70,.80,-2.31),vec3(.05,.08,.02),.01),19.));}
 else if(I==10){ // moonshine still
  float b=cylY(p-vec3(-.45,.52,0),.36,.30)-.04;b=smin(b,ell(p-vec3(-.45,.90,0),vec3(.36,.26,.36)),.05);b=smin(b,cylY(p-vec3(-.45,1.18,0),.08,.10),.05);b=min(b,min(rc(p,vec3(-.45,1.26,0),vec3(.1,1.34,0),.05,.04),rc(p,vec3(.1,1.34,0),vec3(.55,1.0,0),.04,.03)));r=vec2(b,20.);
  r=U(r,vec2(box(p-vec3(-.45,.11,0),vec3(.42,.12,.38),.03)+(ns(p*9.)-.5)*.05,21.));vec3 q=p-vec3(.55,.45,0);float k=cylY(q,.29+.04*cos(q.y*3.4),.44);r=U(r,vec2(k*.8,1.));r=U(r,vec2(max(abs(length(q.xz)-.31)-.02,min(abs(abs(q.y)-.28)-.03,9.))*.8,11.));r=U(r,vec2(flame(p-vec3(-.45,.10,.38),.5,0.),12.));r=U(r,vec2(cylY(p-vec3(.10,.14,.34),.075,.13)-.01,8.));r=U(r,vec2(cylY(p-vec3(.10,.31,.34),.03,.05),1.));}
 else if(I==11){float a=atan(p.x,p.z);float b=max(length(p.xz)-.26-.05*cos(a*5.)*smoothstep(.3,.0,p.y)-.1*smoothstep(.2,.0,p.y),abs(p.y-.18)-.18);r=vec2(b*.7,p.y>.34?8.:1.);}
 return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){em=0.;sp=.1;float f=fbm(p*14.),g=fbm(p*vec3(14,4,14));
 if(m<1.5)c=mix(vec3(.07,.055,.05),vec3(.27,.21,.17),g);
 else if(m<2.5){c=mix(vec3(.018,.05,.045),vec3(.085,.19,.125),fbm(p*vec3(7,9,7)));c*=.65+.6*smoothstep(-.2,.9,n.y);}
 else if(m<3.5)c=mix(vec3(.18,.17,.07),vec3(.38,.35,.14),f);
 else if(m<4.5){c=mix(vec3(.15,.17,.06),vec3(.48,.44,.20),fbm(p*vec3(6,9,6)));}
 else if(m<5.5)c=mix(vec3(.38,.27,.10),vec3(.72,.56,.24),f);
 else if(m<6.5)c=mix(vec3(.04,.10,.04),vec3(.17,.32,.12),f);
 else if(m<7.5){c=mix(vec3(.10,.12,.18),vec3(.26,.30,.40),f);float k=step(.5,fract(p.x*7.))+step(.5,fract(p.y*7.));c=mix(c,vec3(.34,.09,.08),k*.38);}
 else if(m<8.5)c=mix(vec3(.50,.43,.31),vec3(.80,.73,.56),f);
 else if(m<9.5)c=vec3(.025,.02,.02);
 else if(m<10.5)c=mix(vec3(.16,.11,.06),vec3(.40,.30,.17),f);
 else if(m<11.5){c=mix(vec3(.12,.12,.13),vec3(.42,.41,.40),f);sp=.9;}
 else if(m<12.5){c=mix(vec3(1.,.50,.12),vec3(1.,.86,.45),smoothstep(.3,.95,n.z));em=1.3;sp=2.;}
 else if(m<13.5){c=mix(vec3(.45,.05,.04),vec3(.72,.12,.08),f);}
 else if(m<14.5)c=vec3(.05,.05,.055);
 else if(m<15.5){c=vec3(.78,.56,.18)*(.7+.4*f);sp=1.;}
 else if(m<16.5){c=mix(vec3(.035,.045,.085),vec3(.11,.13,.22),fbm(p*vec3(18,4,18)));}
 else if(m<17.5){c=mix(vec3(.07,.15,.16),vec3(.14,.28,.28),f);float rs=smoothstep(.45,.62,fbm(p*3.+2.)+.25*smoothstep(.8,.4,p.y));c=mix(c,mix(vec3(.20,.08,.04),vec3(.42,.20,.09),f),rs);sp=.5*(1.-rs);}
 else if(m<18.5){c=vec3(.03,.045,.06);sp=1.;}
 else if(m<19.5){c=vec3(.8,.05,.04);em=.9;}
 else if(m<20.5){c=mix(vec3(.36,.15,.07),vec3(.80,.42,.20),f);sp=1.;}
 else c=mix(vec3(.10,.10,.10),vec3(.30,.29,.28),f);}
