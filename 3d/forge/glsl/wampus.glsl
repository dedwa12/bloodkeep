// Wampus Cat: a panther with six legs, four for running and two for fighting.
#define STEP .7
float S,CC,A,PN,D;vec3 hed,che,hip;
void pose(){float w=uA.x*2.*PI;S=sin(w);CC=cos(w);A=uA.y;PN=uA.z;D=uA.w;che=vec3(0,.80+.05*CC+.26*A-.05*PN,.42);hip=vec3(0,.76-.04*CC-.08*A,-.48);hed=che+vec3(PN*.12,.22+.06*PN,.36-PN*.16);}
vec3 fall(vec3 p){p.y-=.2*D;p.xy=R(D*1.45)*p.xy;return p;}
float paw(vec3 p,vec3 h,vec3 f,float bend){vec3 k=mix(h,f,.48)+vec3(0,.02,bend);float d=smin(rc(p,h,k,.15,.085),rc(p,k,f+vec3(0,.05,-.02),.08,.05),.06);return smin(d,ell(p-f-vec3(0,.0,.05),vec3(.075,.05,.11)),.04);}
float cl(vec3 p,vec3 f,vec3 d,float L){float r=9.;for(int i=0;i<4;i++){float k=(float(i)-1.5)*.038;r=min(r,rc(p,f+vec3(k,-.005,.12),f+vec3(k*1.4,-.02,.12)+d*L,.014,.002));}return r;}
vec2 map(vec3 p){p=fall(p);float w=uA.x*2.*PI;
 float b=ell(p-che,vec3(.24,.27,.32));b=smin(b,ell(p-hip,vec3(.2,.22,.28)),.1);b=smin(b,rc(p,che+vec3(0,.02,-.1),hip+vec3(0,.02,.1),.2,.17),.12);
 b=smin(b,rc(p,che+vec3(0,.1,.12),hed-vec3(0,.02,.06),.17,.12),.1);
 for(int i=0;i<6;i++)b=smin(b,sph(p-mix(che+vec3(0,.25,-.05),hip+vec3(0,.2,-.05),float(i)/5.),.035),.05);
 vec3 lf[6];lf[0]=vec3(-.17,.05+max(0.,CC)*.18,.5+S*.34);lf[1]=vec3(.17,.05+max(0.,cos(w+2.4))*.18,.5+sin(w+2.4)*.34);
 lf[2]=vec3(-.18,.05+max(0.,cos(w+3.4))*.16,-.6+sin(w+3.4)*.34);lf[3]=vec3(.18,.05+max(0.,cos(w+5.6))*.16,-.6+sin(w+5.6)*.34);
 // the fighting pair, held up in front of the chest
 float r0=clamp(A*2.,0.,1.),r1=clamp(A*2.-1.,0.,1.);
 lf[4]=mix(mix(vec3(-.26,.70+S*.05,.86),vec3(-.5,1.55,.7),r0),vec3(-.05,.85,1.25),r1);lf[5]=mix(mix(vec3(.26,.66-S*.05,.88),vec3(.5,1.45,.75),r0),vec3(.16,.75,1.2),r1);
 lf[4]=mix(lf[4],vec3(-.5,1.1,.7),PN);lf[5]=mix(lf[5],vec3(.5,.9,.8),PN);
 b=smin(b,min(paw(p,che+vec3(-.14,-.05,.02),lf[0],-.07),paw(p,che+vec3(.14,-.05,.02),lf[1],-.07)),.07);
 b=smin(b,min(paw(p,hip+vec3(-.13,-.02,-.06),lf[2],.17),paw(p,hip+vec3(.13,-.02,-.06),lf[3],.17)),.08);
 b=smin(b,min(paw(p,che+vec3(-.17,.08,.16),lf[4],-.0),paw(p,che+vec3(.17,.08,.16),lf[5],-.0)),.07);
 vec3 t0=hip+vec3(0,.1,-.24),t1=vec3(S*.12,.62,-1.02),t2=vec3(-S*.2,.78,-1.38),t3=vec3(-S*.24+.08,1.12,-1.46);
 b=smin(b,min(rc(p,t0,t1,.06,.045),min(rc(p,t1,t2,.045,.04),rc(p,t2,t3,.04,.05))),.05);
 b+=(ns(p*vec3(24,16,20))-.5)*.022;
 vec3 q=p-hed;q.yz=R(-.05+PN*.5-A*.2)*q.yz;vec3 m=vec3(abs(q.x),q.yz);float op=max(A,PN*.8)*.9+.12;
 float h=ell(q-vec3(0,.02,-.02),vec3(.165,.155,.17));h=smin(h,ell(q-vec3(0,-.045,.14),vec3(.095,.07,.1)),.05);h=smin(h,ell(m-vec3(.05,-.05,.17),vec3(.05,.045,.06)),.03);
 h=smin(h,cap(m,vec3(.03,.075,.14),vec3(.11,.095,.09),.025),.03);
 h=smin(h,ell(q-vec3(0,-.115-op*.07,.10),vec3(.07,.035,.10)),.03);
 float e=rc(m,vec3(.11,.11,-.03),vec3(.18,.24,-.07),.06,.02);e=smax(e,-rc(m,vec3(.115,.12,.03),vec3(.175,.225,-.02),.04,.012),.015);h=smin(h,e,.03);
 float mo=ell(q-vec3(0,-.095-op*.03,.18),vec3(.062,.012+op*.055,.10));h=smax(h,-mo,.012);h+=(ns(p*40.)-.5)*.01;
 vec2 r=vec2(smin(b,h,.05),1.);
 r=U(r,vec2(sph(m-vec3(.068,.042,.135),.027),2.));r=U(r,vec2(max(mo+.004,q.z-.2),4.));
 float te=min(rc(m,vec3(.036,-.07,.225),vec3(.034,-.145,.23),.013,.002),rc(m,vec3(.032,-.125-op*.07,.19),vec3(.03,-.075-op*.05,.2),.011,.002));r=U(r,vec2(te,3.));
 r=U(r,vec2(ell(q-vec3(0,-.012,.235),vec3(.028,.018,.015)),5.));
 float cw=min(cl(p,lf[4],normalize(vec3(0,-.6,.6)),.13),cl(p,lf[5],normalize(vec3(0,-.6,.6)),.13));cw=min(cw,min(cl(p,lf[0],vec3(0,-.3,.8),.05),cl(p,lf[1],vec3(0,-.3,.8),.05)));r=U(r,vec2(cw,3.));
 return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){p=fall(p);em=0.;sp=.2;float f=fbm(p*vec3(22,12,18));
 if(m<1.5){c=mix(vec3(.12,.065,.045),vec3(.42,.26,.15),f);float st=smoothstep(.1,.5,sin(p.z*17.+ns(p*6.)*5.)*smoothstep(-.1,.25,p.y-.62));c=mix(c,vec3(.05,.03,.03),st*.75);
  c=mix(c,vec3(.48,.38,.28),smoothstep(-.02,-.2,p.y-.72)*smoothstep(.2,.05,abs(p.x))*.6);
  vec3 q=p-hed;q=vec3(abs(q.x),q.yz);c=mix(c,vec3(.03,.02,.02),smoothstep(.075,.035,length(q-vec3(.068,.042,.135)))*.85);c=mix(c,vec3(.55,.45,.35),smoothstep(.09,.04,length(q-vec3(.04,-.06,.21)))*.6);}
 else if(m<2.5){c=vec3(.75,1.,.18);em=1.3;vec3 ey=p-hed;ey.yz=R(-.05+PN*.5-A*.2)*ey.yz;float pu=length(vec2(abs(ey.x)-.070,ey.y-.043)*vec2(170.,62.));if(pu<1.){c=vec3(.015,.0,.0);em=0.;sp=.5;}else c=mix(c,c*vec3(1.,.55,.4),smoothstep(1.4,3.,pu));}
 else if(m<3.5)c=vec3(.92,.86,.7);
 else if(m<4.5)c=vec3(.40,.03,.04);
 else c=vec3(.10,.05,.05);}
