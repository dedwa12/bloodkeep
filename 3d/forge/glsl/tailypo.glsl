// Tailypo: a black, cat-sized thing with tall ears and far too much tail.
#define STEP .7
float S,CC,A,PN,D;vec3 hed;
void pose(){float w=uA.x*2.*PI;S=sin(w);CC=cos(w);A=uA.y;PN=uA.z;D=uA.w;hed=vec3(PN*.06,.46+.06*A+PN*.06+CC*.02,.34+A*.1-PN*.1);}
vec3 fall(vec3 p){p.xy-=vec2(0,.12)*D;p.xy=R(D*1.5)*p.xy;return p;}
float leg(vec3 p,vec3 h,float ph,float fw){float s=sin(ph),l=max(0.,cos(ph))*.10;vec3 f=vec3(h.x*1.15,.03+l+fw*.28,h.z+s*.17+fw*.24),k=mix(h,f,.5)+vec3(0,.02,h.z>0.?-.05:.07);
 float d=smin(rc(p,h,k,.065,.04),rc(p,k,f,.04,.026),.03);return smin(d,rc(p,f,f+vec3(0,-.005,.06),.03,.022),.02);}
vec2 map(vec3 p){p=fall(p);float w=uA.x*2.*PI;
 float b=ell(p-vec3(0,.33+.02*CC,-.02),vec3(.13,.13,.27));b=smin(b,ell(p-vec3(0,.36,.17),vec3(.12,.13,.13)),.08);
 b=smin(b,rc(p,vec3(0,.38,.2),hed,.09,.075),.07);
 b=smin(b,leg(p,vec3(-.09,.3,.16),w,A),.04);b=smin(b,leg(p,vec3(.09,.3,.16),w+2.6,A*.75),.04);
 b=smin(b,leg(p,vec3(-.10,.3,-.2),w+3.4,0.),.05);b=smin(b,leg(p,vec3(.10,.3,-.2),w+.7,0.),.05);
 // the tail
 vec3 t0=vec3(0,.38,-.26),t1=vec3(S*.06,.52,-.52),t2=vec3(-S*.12,.86,-.62),t3=vec3(-S*.16+.1,1.10,-.42);
 float t=smin(rc(p,t0,t1,.045,.085),rc(p,t1,t2,.085,.115),.06);t=smin(t,rc(p,t2,t3,.115,.02),.06);t+=(ns(p*vec3(42,24,42))-.5)*.06;b=smin(b,t,.03);
 b+=(ns(p*vec3(44,26,34))-.5)*.034;
 vec3 q=p-hed;q.yz=R(-.12+PN*.5)*q.yz;vec3 m=vec3(abs(q.x),q.yz);
 float h=ell(q,vec3(.105,.095,.11));h=smin(h,ell(q-vec3(0,-.035,.1),vec3(.05,.042,.06)),.04);
 float e=rc(m,vec3(.06,.05,-.01),vec3(.12,.27,-.05),.05,.006);e=smax(e,-rc(m,vec3(.065,.07,.045),vec3(.118,.24,.0),.033,.004),.01);h=smin(h,e,.02);
 float mo=ell(q-vec3(0,-.062,.12),vec3(.04,.012+.03*max(A,PN),.06));h=smax(h,-mo,.008);h+=(ns(p*60.)-.5)*.012;
 vec2 r=vec2(smin(b,h,.03),1.);
 r=U(r,vec2(sph(m-vec3(.046,.014,.092),.026),2.));
 r=U(r,vec2(max(mo+.003,q.z-.135),4.));
 r=U(r,vec2(min(rc(m,vec3(.018,-.045,.15),vec3(.017,-.085,.152),.008,.002),rc(m,vec3(.02,-.09,.13),vec3(.02,-.06,.14),.006,.002)),3.));
 r=U(r,vec2(ell(q-vec3(0,-.018,.158),vec3(.014,.01,.01)),4.));
 return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){p=fall(p);em=0.;sp=.12;float f=fbm(p*vec3(30,14,30));
 if(m<1.5){c=mix(vec3(.035,.033,.045),vec3(.20,.18,.20),f);c=mix(c,vec3(.26,.21,.19),smoothstep(.03,-.09,p.y-.27)*.5);
  vec3 q=p-hed;c=mix(c,vec3(.30,.13,.13),smoothstep(.0,.05,q.z*step(.06,q.y))*0.);c=mix(c,vec3(.02),smoothstep(.055,.03,length(vec3(abs(q.x),q.yz)-vec3(.046,.014,.092)))*.7);}
 else if(m<2.5){c=vec3(1.,.78,.12);em=1.3;}
 else if(m<3.5)c=vec3(.92,.88,.7);
 else c=vec3(.22,.02,.03);}
