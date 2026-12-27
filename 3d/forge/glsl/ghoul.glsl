#define STEP .8
vec3 pel,che,hed,shL,shR,elL,elR,haL,haR,hpL,hpR,knL,knR,ftL,ftR;float D;
void pose(){float w=uA.x*2.*PI,a=uA.y,pn=uA.z,d=uA.w;D=d;float s=sin(w),c=cos(w);
 pel=vec3(0,.84+abs(c)*.05-min(d*1.6,1.)*.3,-.05);
 che=pel+vec3(s*.03,.42,.2+.08*a-pn*.32);hed=che+vec3(pn*.1,.27-.05*a+pn*.05,.2-pn*.18);
 shL=che+vec3(-.25,.08,.02);shR=che+vec3(.25,.08,.02);
 vec3 rL=vec3(-.42,.72,.35-s*.28),rR=vec3(.42,.72,.35+s*.28);
 vec3 up1=vec3(-.52,1.85,.25),up2=vec3(.5,1.72,.35),dn1=vec3(.05,.95,.75),dn2=vec3(.3,.75,.6);
 float k1=clamp(a*2.,0.,1.),k2=clamp(a*2.-1.,0.,1.);
 haL=mix(mix(rL,up1,k1),dn1,k2);haR=mix(mix(rR,up2,k1),dn2,k2);
 haL=mix(haL,vec3(-.75,1.5,.1),max(pn,d));haR=mix(haR,vec3(.75,1.3,.2),max(pn,d));
 elL=mix(shL,haL,.5)+vec3(-.16,-.02,-.12);elR=mix(shR,haR,.5)+vec3(.16,-.02,-.12);
 ftL=vec3(-.17,.07+max(0.,c)*.17,s*.36);ftR=vec3(.17,.07+max(0.,-c)*.17,-s*.36);
 hpL=pel+vec3(-.11,-.05,0);hpR=pel+vec3(.11,-.05,0);
 knL=mix(hpL,ftL,.5)+vec3(-.05,.02,.17);knR=mix(hpR,ftR,.5)+vec3(.05,.02,.17);}
float claw(vec3 p,vec3 h,vec3 e){vec3 f=normalize(h-e),s=normalize(cross(f,vec3(.2,1,.3))),u=cross(s,f);float d=9.;
 for(int i=0;i<4;i++){float k=float(i)-1.5;vec3 m=h+f*.13+s*k*.055,t=m+f*.13-u*.07+s*k*.02;d=min(d,min(rc(p,h+s*k*.025,m,.028,.02),rc(p,m,t,.02,.003)));}return d;}
vec3 fall(vec3 p){float a=smoothstep(.2,1.,D)*1.5;p.y-=.12*D;p.yz=R(-a)*(p.yz-vec2(0,-.0));return p;}
vec2 map(vec3 p){p=fall(p);
 float b=ell(p-che-vec3(0,.02,0),vec3(.27,.24,.17));
 float rib=sin((p.y-che.y)*62.)*.007*smoothstep(.25,.0,abs(p.y-che.y+.06));b+=rib;
 b=smin(b,rc(p,che-vec3(0,.12,.04),pel,.15,.115),.12);
 b=smin(b,rc(p,che+vec3(0,.12,.03),hed-vec3(0,.05,.05),.09,.07),.08);
 b=smin(b,rc(p,shL,elL,.075,.05),.09);b=smin(b,rc(p,elL,haL,.055,.035),.03);
 b=smin(b,rc(p,shR,elR,.075,.05),.09);b=smin(b,rc(p,elR,haR,.055,.035),.03);
 b=smin(b,sph(p-haL,.05),.03);b=smin(b,sph(p-haR,.05),.03);
 for(int i=0;i<5;i++)b=smin(b,sph(p-mix(che+vec3(0,.12,-.13),pel+vec3(0,.05,-.1),float(i)/4.),.03),.04);
 vec3 q=p-hed;q.yz=R(-.15+uA.z*.5)*q.yz;
 float hd=ell(q-vec3(0,.04,-.02),vec3(.115,.14,.145));
 hd=smin(hd,ell(q-vec3(0,-.07,.05),vec3(.075,.085,.08)),.06);
 vec3 m=vec3(abs(q.x),q.y,q.z);
 hd=smin(hd,cap(m,vec3(.02,.045,.115),vec3(.08,.06,.09),.022),.03);
 hd=smax(hd,-ell(m-vec3(.045,.01,.13),vec3(.032,.024,.05)),.02);
 hd=smin(hd,rc(q,vec3(0,.02,.12),vec3(0,-.03,.15),.012,.018),.02);
 hd=smin(hd,rc(m,vec3(.1,.02,-.01),vec3(.18,.13,-.07),.035,.006),.02);
 float mo=ell(q-vec3(0,-.095,.12),vec3(.05,.04+.02*uA.y+.015*uA.z,.05));
 hd=smax(hd,-mo,.012);
 b=smin(b,hd,.04);
 vec2 r=vec2(b,1.);
 r=U(r,vec2(sph(m-vec3(.045,.012,.112),.017),2.));
 r=U(r,vec2(min(rc(m,vec3(.028,-.065,.13),vec3(.025,-.115,.135),.01,.002),rc(m,vec3(.012,-.065,.14),vec3(.012,-.085,.142),.007,.004)),3.));
 r=U(r,vec2(max(mo+.004,q.z-.098),5.));
 r=U(r,vec2(min(claw(p,haL,elL),claw(p,haR,elR)),4.));
 float tr=min(rc(p,hpL,knL,.115,.085),rc(p,hpR,knR,.115,.085));
 tr=smin(tr,min(rc(p,knL,mix(knL,ftL,.6),.085,.1),rc(p,knR,mix(knR,ftR,.6),.085,.1)),.03);
 tr=smin(tr,ell(p-pel,vec3(.17,.12,.13)),.08);
 tr+=(ns(p*vec3(26,5,26))-.5)*.03;
 r=U(r,vec2(tr,6.));
 float ft=min(rc(p,knL,ftL+vec3(0,.03,-.03),.05,.035),rc(p,knR,ftR+vec3(0,.03,-.03),.05,.035));
 ft=smin(ft,min(rc(p,ftL+vec3(0,0,-.05),ftL+vec3(-.02,-.02,.15),.045,.035),rc(p,ftR+vec3(0,0,-.05),ftR+vec3(.02,-.02,.15),.045,.035)),.03);
 r=U(r,vec2(ft,1.));
 return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){p=fall(p);em=0.;sp=.15;float f=fbm(p*11.);
 c=mix(vec3(.30,.36,.30),vec3(.60,.60,.50),f);c=mix(c,vec3(.26,.18,.26),smoothstep(.58,.75,ns(p*7.+4.))*.6);
 vec3 q=p-hed;
 if(m<1.5){sp=.25;float bl=smoothstep(.18,.02,length(q-vec3(0,-.13,.1)))*smoothstep(.3,.6,ns(p*30.)+.35);c=mix(c,vec3(.35,.01,.01),bl);
  float hb=min(length(p-haL),length(p-haR));c=mix(c,vec3(.3,.01,.01),smoothstep(.22,.05,hb)*.8);
  c=mix(c,vec3(.10,.05,.07),smoothstep(.06,.02,length(vec3(abs(q.x),q.y,q.z)-vec3(.045,.012,.12)))*.8);}
 else if(m<2.5){c=vec3(1.,.55,.08);em=1.2;vec3 ey=p-hed;ey.yz=R(-.15+uA.z*.5)*ey.yz;float pu=length(vec2(abs(ey.x)-.046,ey.y-.012)*vec2(210.,210.));if(pu<1.){c=vec3(.015,.0,.0);em=0.;sp=.5;}else c=mix(c,c*vec3(1.,.55,.4),smoothstep(1.4,3.,pu));}
 else if(m<3.5)c=vec3(.85,.8,.6);
 else if(m<4.5){c=mix(vec3(.12,.1,.08),vec3(.35,.02,.02),.5);sp=.5;}
 else if(m<5.5)c=vec3(.16,.0,.01);
 else {c=mix(vec3(.13,.09,.07),vec3(.24,.19,.14),f);sp=0.;}}
