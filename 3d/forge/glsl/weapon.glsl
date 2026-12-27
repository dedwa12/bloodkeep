#define STEP .7
// camera space: looking down -z. uItem weapon, uA.x action
float K;void pose(){K=uA.x;}
vec2 fist(vec3 p,vec3 H,vec3 along,vec3 out_,float s){ // glove gripping a bar running "along", knuckles toward out_
 vec3 a=normalize(along),o1=normalize(out_-a*dot(out_,a)),b=cross(a,o1);vec3 q=vec3(dot(p-H,a),dot(p-H,o1),dot(p-H,b))/s;
 float d=ell(q-vec3(0,-.01,.02),vec3(.055,.05,.045));
 for(int i=0;i<4;i++){float k=(float(i)-1.5)*.027;d=smin(d,rc(q,vec3(k,.02,.045),vec3(k,.055,.01),.0155,.0145),.008);d=smin(d,rc(q,vec3(k,.055,.01),vec3(k,.035,-.03),.0145,.012),.006);}
 d=smin(d,rc(q,vec3(.045,-.02,.03),vec3(.04,.02,-.04),.018,.013),.012);return vec2(d*s,1.);}
vec2 sleeve(vec3 p,vec3 H,vec3 E,float s){vec3 f=normalize(E-H);float d=rc(p,H+f*.02*s,H+f*.09*s,.04*s,.047*s);vec2 r=vec2(d,1.);
 float c=rc(p,H+f*.1*s,E,.062*s,.085*s)+(ns(p*22.)-.5)*.012;r=U(r,vec2(c,2.));float t=dot(p-H,f);float cf=max(abs(length(p-H-f*t)-.066*s)-.009*s,abs(t-.115*s)-.03*s);r=U(r,vec2(cf*.8,3.));
 return r;}
vec2 revolver(vec3 p){float k=K;p-=vec3(0,-.15,-.50);p.yz=R(.03+k*.32)*p.yz;
 float b=cylZ(p-vec3(0,.045,-.24),.0185,.2);b=min(b,box(p-vec3(0,.02,-.22),vec3(.011,.02,.18),.004));b=max(b,-cylZ(p-vec3(0,.045,-.4),.010,.1));
 b=min(b,box(p-vec3(0,.069,-.23),vec3(.0055,.006,.2),.002));b=min(b,box(p-vec3(0,.082,-.42),vec3(.004,.012,.012),.002));
 b=min(b,box(p-vec3(0,.02,.02),vec3(.02,.052,.075),.01));b=min(b,box(p-vec3(0,.072,.06),vec3(.013,.012,.03),.003));b=max(b,-box(p-vec3(0,.085,.07),vec3(.0045,.012,.04),.001));
 vec3 c=p-vec3(0,.022,.005);float an=atan(c.x,c.y);float cy=cylZ(c,.045,.05);float ka=mod(an+k*1.05,PI/3.)-PI/6.;vec2 fl=length(c.xy)*vec2(sin(ka),cos(ka));cy=max(cy,-(length(vec3(fl-vec2(0,.052),max(c.z+.0,0.)))-.013));
 vec2 r=vec2(b,4.);r=U(r,vec2(cy-.002,5.));{vec3 cr=c;float g=k*1.05;cr.xy=R(g)*cr.xy;TAG(cr,cy);}
 vec3 h=p-vec3(0,.06,.105);h.yz=R(.5-k*.4)*h.yz;r=U(r,vec2(min(box(h-vec3(0,.015,0),vec3(.007,.028,.009),.003),box(h-vec3(0,.045,.013),vec3(.009,.006,.018),.003)),4.));
 r=U(r,vec2(rc(p,vec3(0,-.02,.07),vec3(0,-.14,.14),.024,.03),6.));
 r=U(r,vec2(tor((p-vec3(0,-.04,.0)).yxz,.028,.005),4.));
 vec3 H=vec3(-.016,-.075,.105);r=U(r,fist(p,H,vec3(0,-1,.55),vec3(-.15,0,-1),1.05));r=U(r,rc(p,vec3(.02,-.045,.08),vec3(.024,-.03,.0),.016,.012)<9.?vec2(rc(p,vec3(.026,-.045,.07),vec3(.026,-.028,-.02),.016,.012),1.):r);
 r=U(r,sleeve(p,H+vec3(.01,-.02,.04),vec3(.10,-.34,.42),1.1));return r;}
vec2 shotgun(vec3 p){float br=uA.y;p-=vec3(0,-.19,-.52);p.yz=R(-.05+K*.22+br*.6)*p.yz;p.z-=K*.06;
 vec3 q=p-vec3(0,.02,-.06);q.yz=R(-br*.62)*q.yz;q+=vec3(0,.02,-.06);
 vec3 m=vec3(abs(q.x)-.0265,q.y-.045,q.z);
 float b=cylZ(m-vec3(0,0,-.40),.0255,.36);b=max(b,-cylZ(m-vec3(0,0,-.40),.0195,.5));b=min(b,box(q-vec3(0,.065,-.40),vec3(.006,.006,.36),.002));b=min(b,sph(q-vec3(0,.077,-.75),.007));
 vec2 r=vec2(b,4.);
 if(br>.3)r=U(r,vec2(max(cylZ(m-vec3(0,0,-.045),.0205,.012),-cylZ(m-vec3(0,0,-.03),.006,.01)),7.));
 r=U(r,vec2(max(rc(q,vec3(0,.012,-.16),vec3(0,.012,-.44),.044,.036),q.y-.04),6.));
 float rv=box(p-vec3(0,.018,.04),vec3(.045,.05,.075),.014);rv=max(rv,-box(p-vec3(0,.075,-.03),vec3(.06,.03,.03),.0)*step(.3,br)-step(br,.3));r=U(r,vec2(rv,5.));
 for(int i=0;i<2;i++){float s=float(i)*2.-1.;vec3 h=p-vec3(s*.022,.07,.085);r=U(r,vec2(rc(h,vec3(0,0,0),vec3(0,.032,.022),.011,.006),4.));}
 r=U(r,vec2(rc(p,vec3(0,.02,.1),vec3(0,-.09,.24),.034,.036),6.));r=U(r,vec2(rc(p,vec3(0,-.09,.24),vec3(0,-.13,.5),.036,.055),6.));
 vec3 H=vec3(-.016,-.045,.2);r=U(r,fist(p,H,vec3(0,-.7,1.),vec3(-.1,-.6,-1),1.05));r=U(r,sleeve(p,H+vec3(.03,-.03,.04),vec3(.18,-.30,.36),1.1));
 vec3 G=vec3(-.012,-.022,-.31);if(br>.3)G=vec3(-.09,-.0,.0);r=U(r,fist(br>.3?p:q,G,vec3(.1,.1,-1),vec3(1,-.55,0),1.1));r=U(r,sleeve(br>.3?p:q,G+vec3(-.04,-.02,.03),vec3(-.32,-.32,.18),1.1));
 return r;}
vec2 xbow(vec3 p){p-=vec3(0,-.20,-.56);p.yz=R(-.10+K*.12)*p.yz;p.z-=K*.05;
 float s=box(p-vec3(0,.0,-.05),vec3(.027,.032,.33),.012);s=min(s,rc(p,vec3(0,-.02,.24),vec3(0,-.09,.5),.034,.05));vec2 r=vec2(s,6.);
 r=U(r,vec2(box(p-vec3(0,.034,-.12),vec3(.012,.006,.26),.002),4.));
 vec3 m=vec3(abs(p.x),p.yz);float X=m.x/.36;float zc=-.36+.13*X*X-.02*K*X;
 float bow=max(length(vec2((p.y-.012)*(1.+.3*X),p.z-zc))*.85-mix(.024,.009,X),m.x-.36);r=U(r,vec2(bow*.8,5.));
 r=U(r,vec2(sph(m-vec3(.36,.012,-.235-.02*K),.016),7.));
 vec3 nk=K>.5?vec3(0,.045,-.27):vec3(0,.045,.06);r=U(r,vec2(cap(m,vec3(.355,.018,-.235-.02*K),nk,.0035),8.));
 if(K<.5){r=U(r,vec2(rc(p,vec3(0,.054,.06),vec3(0,.054,-.38),.011,.012),9.));r=U(r,vec2(rc(p,vec3(0,.054,-.38),vec3(0,.054,-.50),.018,.001),10.));}
 // magazine drum of stakes on the side
 vec3 d=p-vec3(0,.075,-.12);r=U(r,vec2(max(cylZ(d-vec3(0,.02,0),.045,.075),-(abs(d.z)-.055+.02*0.)*1.-.01),4.));for(int i=0;i<5;i++){float a=float(i)*1.0+.6;r=U(r,vec2(cylZ(d-vec3(sin(a)*.03,.02+cos(a)*.03,0),.0105,.1),9.));}
 r=U(r,vec2(min(box(p-vec3(0,.05,.17),vec3(.008,.035,.008),.002),box(p-vec3(0,.065,.17),vec3(.024,.008,.008),.002)),7.));
 vec3 H=vec3(-.016,-.045,.17);r=U(r,fist(p,H,vec3(0,-1.,.6),vec3(-.1,-.1,-1),1.05));r=U(r,sleeve(p,H+vec3(.02,-.03,.05),vec3(.16,-.32,.38),1.1));
 vec3 G=vec3(-.01,-.028,-.21);r=U(r,fist(p,G,vec3(.1,.1,-1),vec3(1,-.5,0),1.1));r=U(r,sleeve(p,G+vec3(-.04,-.02,.03),vec3(-.32,-.32,.2),1.1));return r;}
vec2 stake(vec3 p){vec3 H=mix(vec3(.17,-.17,-.5),vec3(.26,-.02,-.42),uA.y);H=mix(H,vec3(.0,-.07,-.72),K);vec3 d=normalize(mix(mix(vec3(-.35,.75,-.75),vec3(-.2,.95,-.1),uA.y),vec3(-.06,.12,-1),K));
 vec3 a=H-d*.12,b=H+d*.16,c=H+d*.27;float w=rc(p,a,b,.028,.024);w=min(w,rc(p,b,c,.024,.002));vec3 f=p-H;float an=atan(dot(f,cross(d,vec3(1,0,0))),dot(f,normalize(vec3(1,0,0)-d*d.x)));w+=.0022*sin(an*5.)+(ns(p*vec3(40,14,40))-.5)*.004;
 vec2 r=vec2(w*.8,9.);r=U(r,vec2(max(abs(length(f-d*dot(f,d))-.029)-.003,abs(dot(f,d)-.075)-.012),10.));
 r=U(r,fist(p,H,d,vec3(-.8,.25,.3),1.2));r=U(r,sleeve(p,H+vec3(.03,-.03,.03),H+vec3(.16,-.32,.30),1.2));return r;}
vec2 map(vec3 p){if(uItem==0)return stake(p);if(uItem==1)return revolver(p);if(uItem==2)return shotgun(p);return xbow(p);}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){em=0.;sp=.2;float f=fbm(p*30.),g=fbm(p*vec3(90,90,9));
 if(m<1.5){c=mix(vec3(.10,.05,.03),vec3(.23,.125,.07),f);sp=.45;}
 else if(m<2.5){c=mix(vec3(.05,.035,.035),vec3(.12,.085,.075),f);sp=.05;}
 else if(m<3.5){c=mix(vec3(.24,.02,.03),vec3(.36,.05,.05),f);}
 else if(m<4.5){c=vec3(.20,.21,.24)*(.7+.6*g);sp=1.;}
 else if(m<5.5){c=mix(vec3(.42,.42,.45),vec3(.60,.60,.62),g);c*=.55;c*=.8+.35*sin(p.x*120.+sin(p.z*70.)*2.)*sin(p.y*110.+cos(p.z*60.)*2.);sp=1.;}
 else if(m<6.5){c=mix(vec3(.12,.045,.018),vec3(.32,.14,.055),g);sp=.5;}
 else if(m<7.5){c=vec3(.78,.55,.18)*(.7+.5*f);sp=1.;}
 else if(m<8.5)c=vec3(.7,.65,.5);
 else if(m<9.5){c=mix(vec3(.38,.24,.12),vec3(.62,.44,.25),g);sp=.1;}
 else {c=vec3(.75,.77,.82)*(.8+.3*f);sp=1.;}}
