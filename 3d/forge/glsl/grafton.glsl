// Grafton Monster: a pale, slick giant with no head to speak of.
#define STEP .7
vec3 pel,che,shL,shR,elL,elR,haL,haR,hpL,hpR,knL,knR,ftL,ftR;float D,S,A,PN;
void pose(){float w=uA.x*2.*PI,a=uA.y;PN=uA.z;D=uA.w;A=a;S=sin(w);float s=S,c=cos(w);
 pel=vec3(s*.03,.98+abs(c)*.05-min(D*1.5,1.)*.45,-.05);che=pel+vec3(s*.04,.80,.16+.12*a-PN*.28);
 shL=che+vec3(-.56,.22,.0);shR=che+vec3(.56,.22,.0);float k1=clamp(a*2.,0.,1.),k2=clamp(a*2.-1.,0.,1.);
 haL=mix(mix(vec3(-.80,.62,.36-s*.32),vec3(-.5,2.75,.2),k1),vec3(-.24,.95,1.12),k2);haR=mix(mix(vec3(.80,.62,.36+s*.32),vec3(.5,2.75,.2),k1),vec3(.24,.95,1.12),k2);
 haL=mix(haL,vec3(-1.1,1.4,.3),max(PN,D*.8));haR=mix(haR,vec3(1.0,1.1,.5),max(PN,D*.8));
 elL=mix(shL,haL,.48)+vec3(-.2,.0,-.14);elR=mix(shR,haR,.48)+vec3(.2,.0,-.14);
 ftL=vec3(-.29,.08+max(0.,c)*.17,s*.38);ftR=vec3(.29,.08+max(0.,-c)*.17,-s*.38);hpL=pel+vec3(-.2,-.06,0);hpR=pel+vec3(.2,-.06,0);knL=mix(hpL,ftL,.5)+vec3(-.05,.02,.16);knR=mix(hpR,ftR,.5)+vec3(.05,.02,.16);}
vec3 fall(vec3 p){float a=smoothstep(.3,1.,D)*1.35;p.y-=.25*smoothstep(.3,1.,D);p.yz=R(-a)*p.yz;return p;}
float hand(vec3 p,vec3 h,vec3 e){vec3 f=normalize(h-e),s=normalize(cross(f,vec3(.1,.3,1.)));float d=ell(p-h,vec3(.14,.13,.13));for(int i=0;i<4;i++){float k=(float(i)-1.5);vec3 m=h+f*.17+s*k*.07;d=smin(d,min(rc(p,h+s*k*.05,m,.055,.045),rc(p,m,m+f*.13+vec3(0,-.05,.05),.045,.03)),.02);}return d;}
vec2 map(vec3 p){p=fall(p);
 float b=ell(p-che-vec3(0,.02,0),vec3(.56,.44,.36));b=smin(b,ell(p-che-vec3(0,.28,-.10),vec3(.46,.24,.28)),.16);b=smin(b,ell(p-mix(che,pel,.65)-vec3(0,0,.06),vec3(.40,.42,.34)),.18);
 b=smin(b,rc(p,shL,elL,.23,.15),.14);b=smin(b,rc(p,elL,haL,.165,.10),.06);b=smin(b,rc(p,shR,elR,.23,.15),.14);b=smin(b,rc(p,elR,haR,.165,.10),.06);
 b=smin(b,hand(p,haL,elL),.05);b=smin(b,hand(p,haR,elR),.05);
 b=smin(b,min(rc(p,hpL,knL,.24,.17),rc(p,hpR,knR,.24,.17)),.12);b=smin(b,min(rc(p,knL,ftL+vec3(0,.06,-.03),.17,.11),rc(p,knR,ftR+vec3(0,.06,-.03),.17,.11)),.05);
 b=smin(b,min(ell(p-ftL-vec3(-.01,.0,.1),vec3(.14,.09,.23)),ell(p-ftR-vec3(.01,.0,.1),vec3(.14,.09,.23))),.05);
 // folds of slick hide
 vec3 c=p-che;b+=.012*sin(c.y*26.+sin(c.x*5.)*2.)*smoothstep(.0,-.3,c.y)*smoothstep(.55,.2,abs(c.x));b+=(ns(p*7.)-.5)*.03;
 // what face there is sits in the chest
 vec3 q=c-vec3(0,.20,.27);vec3 m=vec3(abs(q.x),q.yz);b=smin(b,cap(m,vec3(.04,.12,.03),vec3(.2,.15,-.04),.045),.06);b=smax(b,-ell(m-vec3(.12,.055,.05),vec3(.06,.05,.08)),.03);
 float op=max(A,PN);float mo=ell(q-vec3(0,-.14-op*.03,.09),vec3(.21,.018+.085*op,.13));b=smax(b,-mo,.02);
 vec2 r=vec2(b,1.);r=U(r,vec2(max(mo+.006,q.z-.07),4.));r=U(r,vec2(sph(m-vec3(.12,.05,.03),.019),2.));
 float te=9.;for(int i=0;i<4;i++){float x=.03+float(i)*.045;te=min(te,rc(m,vec3(x,-.125+op*.045,.085-x*.1),vec3(x,-.17+op*.03,.09-x*.1),.016,.006));te=min(te,rc(m,vec3(x,-.15-op*.12,.08-x*.1),vec3(x,-.12-op*.09,.085-x*.1),.016,.006));}r=U(r,vec2(te,3.));
 return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){p=fall(p);em=0.;sp=.65;float f=fbm(p*5.),g=fbm(p*16.);
 if(m<1.5){c=mix(vec3(.27,.29,.30),vec3(.56,.55,.50),f);c=mix(c,vec3(.48,.36,.42),smoothstep(.5,.75,ns(p*3.5+3.))*.55);c=mix(c,vec3(.24,.27,.24),smoothstep(.6,.15,p.y)*.6*g*1.6);float v=pow(1.-abs(2.*ns(p*6.+9.)-1.),9.);c=mix(c,vec3(.36,.36,.50),v*.55);
  vec3 q=p-che-vec3(0,.20,.27);q.x=abs(q.x);c=mix(c,vec3(.16,.12,.14),smoothstep(.10,.03,length(q-vec3(.12,.055,.03)))*.85);}
 else if(m<2.5){c=vec3(1.,.80,.35);em=1.2;}
 else if(m<3.5)c=vec3(.80,.74,.55);
 else c=vec3(.22,.03,.05);}
