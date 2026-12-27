#define STEP .7
vec3 pel,che,hed,shL,shR,elL,elR,haL,haR,hpL,hpR,knL,knR,akL,akR,ftL,ftR;float D,S,A,FL;
void pose(){float w=uA.x*2.*PI,a=uA.y,pn=uA.z;D=uA.w;A=a;S=sin(w);float s=S,c=cos(w);FL=uB.x;
 pel=vec3(0,1.25+abs(c)*.07-min(D*1.6,1.)*.6,-.12);che=pel+vec3(s*.05,.78,.22-pn*.3+.12*a);hed=che+vec3(pn*.1,.42-uB.y*.02+pn*.08,.34-pn*.2);
 shL=che+vec3(-.52,.2,.02);shR=che+vec3(.52,.2,.02);
 float k1=clamp(a*2.,0.,1.),k2=clamp(a*2.-1.,0.,1.);
 haL=mix(mix(vec3(-.95,1.02,.5-s*.3),vec3(-1.05,2.75,.35),k1),vec3(-.15,1.2,1.15),k2);
 haR=mix(mix(vec3(.95,1.02,.5+s*.3),vec3(1.05,2.65,.35),k1),vec3(.35,1.0,1.05),k2);
 haL=mix(haL,vec3(-1.25,1.9,.45),uB.y);haR=mix(haR,vec3(1.25,1.9,.45),uB.y);
 haL=mix(haL,vec3(-1.2,1.9,.2),pn);haR=mix(haR,vec3(.7,1.7,.6),pn);haL=mix(haL,vec3(-.9,.2,.6),D);haR=mix(haR,vec3(.9,.2,.7),D);
 elL=mix(shL,haL,.48)+vec3(-.2,-.05,-.2);elR=mix(shR,haR,.48)+vec3(.2,-.05,-.2);
 ftL=vec3(-.36,.08+max(0.,c)*.22,.1+s*.42);ftR=vec3(.36,.08+max(0.,-c)*.22,.1-s*.42);
 hpL=pel+vec3(-.22,-.05,0);hpR=pel+vec3(.22,-.05,0);
 akL=ftL+vec3(0,.38,-.26);akR=ftR+vec3(0,.38,-.26);knL=mix(hpL,akL,.5)+vec3(-.1,.08,.36);knR=mix(hpR,akR,.5)+vec3(.1,.08,.36);}
float claw(vec3 p,vec3 h,vec3 e){vec3 f=normalize(h-e),s=normalize(cross(f,vec3(.2,1,.3))),u=cross(s,f);float d=9.;
 for(int i=0;i<4;i++){float k=float(i)-1.5;vec3 m=h+f*.2+s*k*.1;d=min(d,rc(p,m,m+f*.24-u*.12+s*k*.03,.045,.004));}return d;}
vec2 map(vec3 p){
 float b=ell(p-che,vec3(.46,.40,.31));
 vec3 q=p-che,m=vec3(abs(q.x),q.yz);
 b=smin(b,ell(m-vec3(.2,.08,.2),vec3(.22,.17,.13)),.05);
 b=smin(b,rc(p,che-vec3(0,.25,.05),pel,.24,.2),.18);
 vec3 a=p-mix(che,pel,.62)-vec3(0,0,.17);a.x=abs(a.x)-.075;for(int i=0;i<3;i++)b=smin(b,ell(a-vec3(0,.15-float(i)*.14,-.0),vec3(.075,.06,.05)),.025);
 b=smin(b,rc(p,che+vec3(0,.2,.05),hed-vec3(0,.05,.08),.25,.17),.12);
 b=smin(b,rc(p,shL,elL,.2,.125),.12);b=smin(b,rc(p,elL,haL,.145,.085),.05);b=smin(b,rc(p,shR,elR,.2,.125),.12);b=smin(b,rc(p,elR,haR,.145,.085),.05);
 b=smin(b,min(ell(p-haL,vec3(.12)),ell(p-haR,vec3(.12))),.05);
 vec3 f=normalize(haL-elL),s=normalize(cross(f,vec3(.2,1,.3)));for(int i=0;i<4;i++){float k=float(i)-1.5;b=smin(b,rc(p,haL+s*k*.05,haL+f*.2+s*k*.1,.05,.042),.02);}
 f=normalize(haR-elR);s=normalize(cross(f,vec3(.2,1,.3)));for(int i=0;i<4;i++){float k=float(i)-1.5;b=smin(b,rc(p,haR+s*k*.05,haR+f*.2+s*k*.1,.05,.042),.02);}
 b=smin(b,min(rc(p,hpL,knL,.23,.15),rc(p,hpR,knR,.23,.15)),.12);b=smin(b,min(rc(p,knL,akL,.15,.07),rc(p,knR,akR,.15,.07)),.04);b=smin(b,min(rc(p,akL,ftL,.075,.08),rc(p,akR,ftR,.075,.08)),.03);
 b+=(ns(p*vec3(16,9,16))-.5)*.03;
 vec2 r=vec2(b,1.);
 // fur mane
 float mn=ell(p-che-vec3(0,.3,-.06),vec3(.42,.2,.26));mn+=(ns(p*vec3(26,8,26))-.5)*.11;r=US(r,vec2(mn*.7,2.),.06);
 // torn trousers, all that is left of the evening suit
 float lc=ell(p-pel+vec3(0,.03,0),vec3(.31,.2,.25));lc=smin(lc,min(rc(p,hpL,mix(hpL,knL,1.),.25,.185),rc(p,hpR,mix(hpR,knR,1.),.25,.185)),.1);
 lc=smin(lc,min(rc(p,knL,mix(knL,akL,.35),.18,.16),rc(p,knR,mix(knR,akR,.35),.18,.16)),.05);
 float kd=min(length(p-mix(knL,akL,.45)),length(p-mix(knR,akR,.45)));lc=max(lc,.13+.09*sin(atan(p.x-sign(p.x)*.33,p.z)*7.)-kd);
 lc+=(ns(p*vec3(14,5,14))-.5)*.035;r=U(r,vec2(lc*.6,10.));
 r=U(r,vec2(max(abs(ell(p-pel-vec3(0,.12,0),vec3(.29,.3,.25)))-.02,abs(p.y-pel.y-.12)-.045)*.7,11.));
 // head
 vec3 h=p-hed;h.yz=R(-.2+uA.z*.5+uB.y*.35-D*.4)*h.yz;vec3 e=vec3(abs(h.x),h.yz);
 float op=max(max(A*.8,uB.y),uA.z*.8);
 float hd=ell(h-vec3(0,.06,-.02),vec3(.185,.19,.2));hd=smin(hd,ell(h-vec3(0,-.02,.17),vec3(.115,.085,.15)),.07);
 hd=smin(hd,rc(e,vec3(.03,.1,.17),vec3(.16,.16,.08),.045,.035),.04);
 hd=smin(hd,rc(h,vec3(0,.05,.29),vec3(0,.075,.33),.03,.035),.03);
 hd=smax(hd,-ell(e-vec3(.075,.07,.19),vec3(.05,.03,.06)),.02);
 vec3 j=h-vec3(0,-.1-op*.1,.1);float jw=ell(j,vec3(.105,.055,.17));hd=smin(hd,jw,.03+.0*op);
 float mo=ell(h-vec3(0,-.09-op*.04,.2),vec3(.085,.015+op*.065,.16));hd=smax(hd,-mo,.015);
 float ear=rc(e,vec3(.15,.12,-.04),vec3(.36,.42,-.12),.085,.008);ear=smax(ear,-rc(e,vec3(.17,.14,.03),vec3(.35,.38,-.06),.06,.006),.02);hd=smin(hd,ear,.03);
 r=US(r,vec2(hd,3.),.03);
 r=U(r,vec2(max(mo+.005,h.z-.255),7.));
 float hn=rc(e,vec3(.09,.2,.05),vec3(.17,.38,.02),.05,.035);hn=smin(hn,rc(e,vec3(.17,.38,.02),vec3(.12,.58,.12),.035,.005),.03);r=U(r,vec2(hn,5.));
 r=U(r,vec2(sph(e-vec3(.07,.068,.165),.032),6.));
 float te=min(rc(e,vec3(.055,-.055,.27),vec3(.05,-.175,.285),.02,.003),rc(e,vec3(.022,-.06,.3),vec3(.02,-.1,.31),.012,.003));te=min(te,rc(e,vec3(.05,-.12-op*.12,.23),vec3(.045,-.05-op*.09,.24),.015,.003));te=min(te,rc(e,vec3(.075,-.06,.2),vec3(.07,-.11,.21),.013,.003));r=U(r,vec2(te,8.));
 r=U(r,vec2(min(claw(p,haL,elL),claw(p,haR,elR)),5.));
 float fk=9.;for(int i=0;i<3;i++){float k=float(i)-1.;fk=min(fk,min(rc(p,ftL+vec3(k*.05,0,.03),ftL+vec3(k*.12,-.04,.27),.065,.012),rc(p,ftR+vec3(k*.05,0,.03),ftR+vec3(k*.12,-.04,.27),.065,.012)));}r=U(r,vec2(fk,5.));
 // wings
 vec3 w=vec3(abs(p.x)-.16,p.y-che.y-.25,p.z-che.z+.42);w.xz=R(.45+S*.1-uB.y*.25+D*.3)*w.xz;w.xy=R(-.42+FL*.3-uB.y*.25+D*.9)*w.xy;
 vec2 wg=wing(w,1.75,4.,9.);r=U(r,wg);
 return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){em=0.;sp=.3;float f=fbm(p*7.),g=fbm(p*vec3(30,10,30));
 if(m<1.5||(m>2.5&&m<3.5)){c=mix(vec3(.13,.085,.13),vec3(.36,.24,.27),f);c=mix(c,vec3(.42,.05,.08),smoothstep(.6,.75,ns(p*6.+7.))*.45);
  if(m>2.){vec3 h=p-hed;c=mix(c,vec3(.42,.30,.30),.35);}}
 else if(m<2.5){c=mix(vec3(.05,.035,.05),vec3(.20,.12,.13),g);sp=.05;}
 else if(m<4.5){float v=smoothstep(.55,.62,ns(p*vec3(7,3,7)))*.5;c=mix(vec3(.30,.03,.06),vec3(.52,.10,.11),fbm(p*5.));c*=1.-v*.5;sp=.25;}
 else if(m<5.5){c=mix(vec3(.10,.08,.07),vec3(.42,.36,.28),f)*(.9+.2*sin(p.y*60.));sp=.5;}
 else if(m<6.5){c=vec3(1.,.42,.05);em=1.3;vec3 ey=p-hed;ey.yz=R(-.2+uA.z*.5+uB.y*.35-D*.4)*ey.yz;float pu=length(vec2(abs(ey.x)-.072,ey.y-.068)*vec2(130.,60.));if(pu<1.){c=vec3(.015,.0,.0);em=0.;sp=.5;}else c=mix(c,c*vec3(1.,.55,.4),smoothstep(1.4,3.,pu));}
 else if(m<7.5){c=vec3(.55,.03,.03);}
 else if(m<8.5)c=vec3(.9,.85,.68);
 else if(m<9.5){c=vec3(.20,.12,.14);sp=.3;}
 else if(m<10.5){c=mix(vec3(.02,.018,.03),vec3(.07,.06,.085),g);sp=.1;}
 else {c=vec3(.6,.42,.14)*(.6+.6*g);sp=.9;}}
