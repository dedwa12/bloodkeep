#define STEP .7
void pose(){}
float cross_(vec3 p,float s,float t){return min(box(p,vec3(t,s,t),t*.3),box(p-vec3(0,s*.35,0),vec3(s*.62,t,t),t*.3));}
float flame(vec3 p,float s,float ph){p/=s;p.x+=sin(p.y*7.+ph)*.05*p.y*4.;float r=.09*(1.-p.y*1.8)*smoothstep(-.1,.08,p.y);float fd=(length(p.xz)-r)*.5*s+max(max(-p.y-.05,p.y-.55),0.)*s;TAG(p*s,fd);return fd;}
vec2 candle(vec3 p,float h){vec2 r=vec2(cylY(p-vec3(0,h*.5,0),.028,h*.5)+(ns(p*50.)-.5)*.01,3.);return U(r,vec2(flame(p-vec3(0,h+.02,0),.38,uA.x*6.28),2.));}
vec2 map(vec3 p){int I=uItem;vec2 r=vec2(9,0);vec3 m=vec3(abs(p.x),p.yz);
 if(I==0){ // bullets box
  r=vec2(max(box(p-vec3(0,.09,0),vec3(.17,.09,.11),.01),-box(p-vec3(0,.17,0),vec3(.15,.05,.09),.0)),4.);
  vec3 q=p-vec3(0,.15,0);q.xz-=clamp(floor(q.xz/.06+.5),vec2(-2,-1),vec2(2,1))*.06;r=U(r,vec2(min(cylY(q,.02,.04),rc(q,vec3(0,.04,0),vec3(0,.075,0),.02,.006)),6.));
  r=U(r,vec2(cross_(p-vec3(0,.08,.112),.06,.012),5.));}
 else if(I==1){ // shells
  r=vec2(9,0);for(int i=0;i<5;i++){float x=(float(i)-2.)*.075;vec3 q=p-vec3(x,.0,abs(float(i)-2.)*-.02);r=U(r,vec2(cylY(q-vec3(0,.15,0),.034,.09),1.));r=U(r,vec2(cylY(q-vec3(0,.04,0),.036,.04),5.));}
  r=U(r,vec2(box(p-vec3(0,.1,.02),vec3(.2,.02,.045),.01),7.));}
 else if(I==2){ // stakes bundle
  for(int i=0;i<6;i++){float a=float(i)*1.047;vec3 q=p-vec3(sin(a)*.055,.0,cos(a)*.055);q.xy=R(.35)*q.xy;q.x-=sin(a)*.02;r=U(r,vec2(min(rc(q,vec3(0,.03,0),vec3(0,.36,0),.026,.024),rc(q,vec3(0,.36,0),vec3(0,.5,0),.024,.002)),4.));}
  vec3 q=p;q.xy=R(.35)*q.xy;r=U(r,vec2(cylY(q-vec3(0,.2,0),.095,.03),7.));}
 else if(I==3){ // holy vial
  r=vec2(sph(p-vec3(0,.13,0),.12),8.);r=U(r,vec2(cylY(p-vec3(0,.27,0),.035,.06),8.));r=U(r,vec2(cylY(p-vec3(0,.35,0),.04,.03),4.));r=U(r,vec2(cross_(p-vec3(0,.13,.12),.07,.012),5.));r=U(r,vec2(tor(p-vec3(0,.23,0),.045,.012),5.));}
 else if(I==4){ // garlic
  vec3 q=p-vec3(0,.1,0);float a=atan(q.x,q.z);float b=ell(q,vec3(.12,.1,.12))+.012*cos(a*6.);b=smin(b,rc(q,vec3(0,.07,0),vec3(.03,.24,0),.035,.012),.05);r=vec2(b*.8,9.);
  r=U(r,vec2(rc(q,vec3(.03,.2,0),vec3(.08,.3,.02),.013,.01),10.));}
 else if(I==5){ // healing flask
  float b=ell(p-vec3(0,.15,0),vec3(.15,.15,.09));b=smin(b,cylY(p-vec3(0,.33,0),.04,.06),.05);r=vec2(b,1.);r=U(r,vec2(cylY(p-vec3(0,.42,0),.045,.035),4.));r=U(r,vec2(cross_(p-vec3(0,.15,.09),.085,.018),3.));r=U(r,vec2(tor(p-vec3(0,.38,0),.045,.013),5.));}
 else if(I==6){ // blessed mail
  float b=ell(p-vec3(0,.33,0),vec3(.27,.31,.16));b=max(b,-(p.y-.08));b=max(b,-ell(p-vec3(0,.62,.02),vec3(.13,.14,.2)));b=max(b,-(length((p-vec3(sign(p.x)*.32,.45,0)).xy)-.13));b=max(b,-ell(p-vec3(0,.3,0),vec3(.22,.4,.12)));r=vec2(b*.8,6.);r=U(r,vec2(max(cross_(p-vec3(0,.32,.15),.16,.03),-.1),5.));
  r=U(r,vec2(min(sph(m-vec3(.21,.5,.06),.045),9.),5.));}
 else if(I==7||I==8){ // keys
  float M=I==7?6.:5.;r=vec2(min(tor((p-vec3(0,.42,0)).xzy,.08,.022),cap(p,vec3(0,.33,0),vec3(0,.04,0),.02)),M);r=U(r,vec2(min(box(p-vec3(.05,.07,0),vec3(.05,.022,.015),.004),box(p-vec3(.04,.14,0),vec3(.04,.018,.015),.004)),M));r=U(r,vec2(sph(p-vec3(0,.42,0),.035),I==7?12.:11.));
  r=U(r,vec2(min(sph(p-vec3(0,.53,0),.03),sph(m-vec3(.105,.42,0),.026)),M));}
 else if(I==9){ // shotgun pickup
  vec3 q=p-vec3(0,.12,0);q.xy=R(-.12)*q.xy;r=vec2(min(cap(q,vec3(-.5,.03,.022),vec3(.1,.03,.022),.02),cap(q,vec3(-.5,.03,-.022),vec3(.1,.03,-.022),.02)),13.);r=U(r,vec2(box(q-vec3(.13,.015,0),vec3(.07,.045,.035),.01),6.));r=U(r,vec2(min(rc(q,vec3(.18,.0,0),vec3(.5,-.06,0),.03,.055),rc(q,vec3(-.05,.0,0),vec3(-.28,.01,0),.035,.028)),4.));}
 else if(I==10){ // crossbow pickup
  vec3 q=p-vec3(0,.16,0);q.yz=R(-.7)*q.yz;r=vec2(box(q-vec3(0,0,.05),vec3(.03,.03,.34),.01),4.);float X=abs(q.x)/.4;float b=max(length(vec2(q.y,q.z+.24-.15*X*X))-mix(.028,.012,X),abs(q.x)-.4);r=U(r,vec2(b*.7,6.));r=U(r,vec2(cap(vec3(abs(q.x),q.yz),vec3(.4,0,-.09),vec3(0,.03,.1),.006),3.));r=U(r,vec2(rc(q,vec3(0,.045,.1),vec3(0,.045,-.36),.015,.004),6.));r=U(r,vec2(sph(vec3(abs(q.x),q.yz)-vec3(.4,0,-.09),.024),5.));}
 else if(I==11){ // candelabra
  float b=min(cylY(p-vec3(0,.7,0),.022,.68),min(sph(p-vec3(0,.5,0),.05),sph(p-vec3(0,1.05,0),.045)));
  float a=atan(p.x,p.z);float s=mod(a+PI/3.,2.*PI/3.)-PI/3.;vec3 q=vec3(length(p.xz)*sin(s),p.y,length(p.xz)*cos(s));b=min(b,rc(q,vec3(0,.12,0),vec3(0,.03,.24),.025,.03));
  float ar=length(vec2(max(abs(length(vec2(p.x,p.y-1.42))-.3),0.),p.z))-.017;ar=max(ar,p.y-1.42);b=min(b,ar);b=min(b,cap(p,vec3(0,1.,0),vec3(0,1.45,0),.018));
  r=vec2(b,5.);
  for(int i=0;i<3;i++){float x=(float(i)-1.)*.3;vec3 c=p-vec3(x,1.42,0);r=U(r,vec2(cylY(c,.045,.012),5.));r=U(r,candle(c,i==1?.24:.15));}}
 else if(I==12){ // powder keg
  vec3 q=p-vec3(0,.45,0);float R0=.30+.055*cos(q.y*3.2);float b=cylY(q,R0,.43);float a=atan(q.x,q.z);b+=.006*smoothstep(.1,.0,abs(sin(a*7.)));r=vec2(b*.8,4.);float bn=max(abs(length(q.xz)-R0)-.012,min(abs(abs(q.y)-.2)-.03,abs(abs(q.y)-.39)-.03));r=U(r,vec2(bn*.8,13.));
  r=U(r,vec2(max(length(q.xy*vec2(1,1.)-vec2(0,.02))-.12,abs(q.z-R0-.0)-.012),3.));r=U(r,vec2(min(length(vec3(abs(q.x)-.04,q.y-.03,q.z-R0-.01))-.03,box(q-vec3(0,-.045,R0+.01),vec3(.035,.02,.012),.003)),14.));
  r=U(r,vec2(rc(p,vec3(0,.88,0),vec3(.07,1.02,.02),.012,.01),3.));}
 else if(I==13){ // chandelier
  float b=tor(p-vec3(0,.4,0),.7,.035);b=min(b,cap(p,vec3(0,.3,0),vec3(0,1.7,0),.02));b=min(b,sph(p-vec3(0,.35,0),.09));float a=atan(p.x,p.z);float s=mod(a,PI/4.)-PI/8.;float L=length(p.xz);vec3 q=vec3(L*sin(s),p.y,L*cos(s));b=min(b,cap(q,vec3(0,.36,0),vec3(0,.4,.7),.02));b=min(b,cap(q,vec3(0,1.2,0),vec3(0,.42,.7),.012));r=vec2(b,13.);r=U(r,candle(q-vec3(0,.43,.7),.13));r.x*=.8;}
 else if(I==14){ // skull pile
  for(int i=0;i<7;i++){float f=float(i);vec3 c=i<4?vec3((f-1.5)*.23,.13,sin(f*2.)*.07):i<6?vec3((f-4.5)*.25,.33,.0):vec3(.02,.52,0);vec3 q=p-c;q.xz=R(sin(f*5.)*.6)*q.xz;vec3 e=vec3(abs(q.x),q.yz);float s=ell(q-vec3(0,.02,-.02),vec3(.115,.12,.13));s=smin(s,box(q-vec3(0,-.08,.06),vec3(.055,.05,.05),.02),.05);s=smax(s,-sph(e-vec3(.045,.0,.105),.034),.012);s=smax(s,-ell(q-vec3(0,-.045,.13),vec3(.014,.025,.03)),.01);r=U(r,vec2(s,9.));}}
 else if(I==15){ // ash heap
  float b=ell(p,vec3(.55,.13,.4))+(ns(p*9.)-.5)*.09+(ns(p*30.)-.5)*.03;r=vec2(max(b,-p.y)*.6,15.);r=U(r,vec2(rc(p,vec3(-.2,.09,.2),vec3(.1,.13,.25),.025,.02),9.));}
 else if(I==16){ // dead tree
  float b=rc(p,vec3(0,0,0),vec3(.08,1.6,0),.17,.1);b=smin(b,rc(p,vec3(.08,1.6,0),vec3(-.1,2.7,.05),.1,.04),.05);b=smin(b,rc(p,vec3(-.1,2.7,.05),vec3(.1,3.5,0),.04,.008),.03);
  b=smin(b,rc(p,vec3(.06,1.4,0),vec3(.7,2.2,.1),.075,.035),.05);b=smin(b,rc(p,vec3(.7,2.2,.1),vec3(1.2,2.45,0),.035,.006),.03);b=smin(b,rc(p,vec3(.7,2.2,.1),vec3(.75,3.,0),.035,.006),.03);b=smin(b,rc(p,vec3(.05,1.75,0),vec3(-.65,2.5,-.1),.065,.03),.05);b=smin(b,rc(p,vec3(-.65,2.5,-.1),vec3(-1.15,2.6,0),.03,.006),.03);b=smin(b,rc(p,vec3(-.65,2.5,-.1),vec3(-.7,3.3,0),.03,.006),.03);b=smin(b,rc(p,vec3(-.08,2.6,.0),vec3(.45,3.1,0),.035,.006),.03);
  for(int i=0;i<4;i++){float a=float(i)*1.6+.4;b=smin(b,rc(p,vec3(0,.2,0),vec3(sin(a)*.5,-.02,cos(a)*.5),.1,.03),.1);}b+=(ns(p*vec3(16,5,16))-.5)*.04;r=vec2(b*.7,16.);}
 else if(I==17){ // wall torch
  float b=rc(p,vec3(0,0,.12),vec3(0,.34,.18),.025,.04);b=min(b,box(p-vec3(0,.08,.02),vec3(.06,.14,.02),.01));b=min(b,cap(p,vec3(0,.12,.02),vec3(0,.16,.15),.018));b=min(b,tor(p-vec3(0,.33,.18),.055,.016));r=vec2(b,13.);r=U(r,vec2(flame(p-vec3(0,.38,.18),1.05,uA.x*6.28),2.));r=U(r,vec2(flame(p-vec3(.05,.36,.16),.65,uA.x*6.28+2.),2.));r=U(r,vec2(flame(p-vec3(-.05,.36,.19),.6,uA.x*6.28+4.),2.));}
 else if(I==18){ // stake projectile, end on
  r=vec2(rc(p,vec3(0,0,-.3),vec3(0,0,.2),.05,.05),4.);r=U(r,vec2(rc(p,vec3(0,0,.2),vec3(0,0,.45),.055,.003),6.));}
 else if(I==19){ // relic: sacred heart
  vec3 q=p-vec3(0,.28,0);float x=abs(q.x);float b=length(vec3(x*(1.)-.06,q.y-.05-.35*x*0.,q.z)*vec3(1,1,1.3))-.105;b=smin(b,rc(q,vec3(0,.02,0),vec3(0,-.16,0),.12,.02),.06);r=vec2(b,1.);r=U(r,vec2(max(abs(length(q.xz)-.135+.2*max(-q.y-.02,0.))-.01,abs(q.y+.0+.02*sin(atan(q.x,q.z)*12.))-.014)*.8,5.));r=U(r,vec2(flame(q-vec3(0,.12,0),.55,0.),2.));r=U(r,vec2(cross_(q-vec3(0,.27,0),.075,.014),5.));}
 return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){em=0.;sp=.3;float f=fbm(p*14.),g=fbm(p*vec3(12,50,12));
 if(m<1.5){c=vec3(.62,.02,.04)*(.7+.5*f);sp=.9;}
 else if(m<2.5){float h=fract(p.y*.0);c=mix(vec3(1.,.16,.01),vec3(1.,.72,.22),smoothstep(.35,.95,dot(n,vec3(0,0,1))));em=1.1;sp=2.;}
 else if(m<3.5)c=vec3(.80,.74,.60);
 else if(m<4.5){c=mix(vec3(.14,.055,.025),vec3(.40,.20,.09),g);sp=.2;}
 else if(m<5.5){c=vec3(.80,.55,.16)*(.7+.4*f);sp=1.;}
 else if(m<6.5){c=vec3(.62,.65,.72)*(.75+.4*f);sp=1.;}
 else if(m<7.5){c=vec3(.22,.10,.05);}
 else if(m<8.5){c=vec3(.15,.45,.75)*(.6+.6*f);sp=1.;if(p.y<.14&&p.y>0.){c=mix(vec3(.2,.6,1.),vec3(.7,.95,1.),f);em=.75;}}
 else if(m<9.5){c=mix(vec3(.52,.46,.36),vec3(.82,.77,.64),f);sp=.1;}
 else if(m<10.5)c=vec3(.25,.4,.12);
 else if(m<11.5){c=vec3(1.,.08,.1);em=.9;}
 else if(m<12.5){c=vec3(.35,.7,1.);em=.9;}
 else if(m<13.5){c=vec3(.13,.13,.15)*(.7+.6*f);sp=.8;}
 else if(m<14.5)c=vec3(.03);
 else if(m<15.5){c=mix(vec3(.10,.095,.10),vec3(.33,.31,.31),f);sp=0.;}
 else {c=mix(vec3(.06,.05,.055),vec3(.20,.17,.16),fbm(p*vec3(20,5,20)));sp=0.;}}
