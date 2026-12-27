// Mothman. uB: x wings spread 0..1, y stare, z dive.
#define STEP .55
float F,S,A,PN,D,SP,G_,DV;vec3 haL,haR,elL,elR;
void pose(){float w=uA.x*2.*PI;S=sin(w);A=uA.y;PN=uA.z;D=uA.w;SP=uB.x;G_=uB.y;DV=uB.z;F=mix(S*.55,.15+S*.15,SP);
 float k1=clamp(A*2.,0.,1.),k2=clamp(A*2.-1.,0.,1.);haL=mix(mix(vec3(-.36,.86,.40),vec3(-.62,1.95,.3),k1),vec3(-.05,1.15,.86),k2);haR=mix(mix(vec3(.36,.86,.40),vec3(.62,1.85,.3),k1),vec3(.18,1.0,.86),k2);
 haL=mix(haL,vec3(-.6,1.5,.3),max(PN,SP*.6));haR=mix(haR,vec3(.6,1.5,.3),max(PN,SP*.6));vec3 a=vec3(-.27,1.5,.03),b=vec3(.27,1.5,.03);elL=mix(a,haL,.5)+vec3(-.12,-.05,-.08);elR=mix(b,haR,.5)+vec3(.12,-.05,-.08);}
vec3 fall(vec3 p){p.y-=.2*D;float a=D*1.35-DV*1.05;p.yz=R(-a)*(p.yz-vec2(1.*DV,0.))+vec2(1.*DV,0.);return p;}
float hand(vec3 p,vec3 h,vec3 e){vec3 f=normalize(h-e),s=normalize(cross(f,vec3(.2,1,.3))),u=cross(s,f);float d=sph(p-h,.05);for(int i=0;i<4;i++){float k=float(i)-1.5;vec3 m=h+f*.12+s*k*.055;d=min(d,min(rc(p,h+s*k*.02,m,.026,.018),rc(p,m,m+f*.13-u*.07,.018,.002)));}return d;}
// moth wing in its own plane: x outward, y up
float wshape(vec2 q){float f=length((q-vec2(.62,.42))*mat2(.86,.5,-.5,.86)*vec2(1.,1.75))-.72;f=min(f,length((q-vec2(.46,-.34))*mat2(.9,-.42,.42,.9)*vec2(1.15,1.25))-.52);f=smin(f,tri2(q,vec2(-.02,.3),vec2(.6,.2),vec2(-.02,-.35)),.1);float a=atan(q.y,q.x);f+=.028*sin(a*24.)*smoothstep(.45,.9,length(q));return f;}
vec3 WQ;
vec2 map(vec3 p){p=fall(p);
 vec3 q=p;float b=ell(p-vec3(0,1.35,0),vec3(.29,.36,.23));b=smin(b,ell(p-vec3(0,.98,-.01),vec3(.20,.32,.18)),.12);b=smin(b,ell(p-vec3(0,1.72,.04),vec3(.22,.19,.18)),.14);
 vec3 m=vec3(abs(p.x),p.yz);
 float ruff=ell(p-vec3(0,1.52,.03),vec3(.34,.17,.25))+(ns(p*vec3(26,9,26))-.5)*.10;b=smin(b,ruff*.8,.06);
 b=smin(b,min(rc(p,vec3(-.27,1.5,.03),elL,.09,.06),rc(p,elL,haL,.06,.04)),.05);b=smin(b,min(rc(p,vec3(.27,1.5,.03),elR,.09,.06),rc(p,elR,haR,.06,.04)),.05);
 float lx=mix(.0,1.,DV);vec3 ft=vec3(.17,.12,.06+S*.05-lx*.1);vec3 ftm=ft,kn=vec3(.17,.46,.13);b=smin(b,rc(m,vec3(.11,.85,0),kn,.12,.07),.06);b=smin(b,rc(m,kn,ftm,.065,.035),.03);
 b+=(ns(p*vec3(30,9,30))-.5)*.045;
 vec2 r=vec2(b*.85,1.);
 float tf=9.;for(int i=0;i<3;i++){float k=(float(i)-1.)*.07;tf=min(tf,rc(m,ftm,ftm+vec3(k,-.08,.15),.03,.006));}r=U(r,vec2(tf,3.));
 r=U(r,vec2(min(hand(p,haL,elL),hand(p,haR,elR)),3.));
 // eyes, and feathered antennae
 r=U(r,vec2(ell(m-vec3(.098,1.75,.19),vec3(.072,.072,.042)*(1.+.22*G_)),2.));
 float an=rc(m,vec3(.06,1.88,.08),vec3(.24,2.16,.12),.018,.008);an=min(an,max(abs(length(vec2(m.x*.8-.10,m.y-2.06)*mat2(.8,.6,-.6,.8)*vec2(1,2.3))-.0)-.10,abs(m.z-.11)-.008));r=U(r,vec2(an*.7,4.));TAG(m,an);
 // wings
 vec3 w=m-vec3(.12,1.45,-.17);float fold=1.-max(SP,.55);float tw=mix(.35,-.05,SP)+F*.75+DV*.6;w.xz=R(-tw)*w.xz;w.xy=R(DV*.7-D*.5+PN*.2)*w.xy;w/=1.32;WQ=w;float d2=wshape(w.xy);float th=.008+.012*smoothstep(.0,-.3,d2);
 float vein=.006*sin(atan(w.y-.05,w.x+.05)*22.);float wz=w.z+.10*w.x*w.x;{float wd=max(d2*.7,abs(wz+vein)-th)*1.1;r=U(r,vec2(wd,5.));TAG(w,wd);}
 r=U(r,vec2(min(rc(w,vec3(0,.05,0),vec3(.62,.72,-.05),.035,.02),rc(w,vec3(.62,.72,-.05),vec3(1.12,.72,-.12),.02,.006)),1.));
 return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){vec2 dd=map(p);vec3 w=WQ;p=fall(p);em=0.;sp=.1;float f=fbm(p*vec3(26,9,26));
 if(m<1.5){c=mix(vec3(.09,.075,.085),vec3(.42,.36,.33),f);c=mix(c,vec3(.55,.48,.40),smoothstep(.1,.0,abs(p.y-1.52))*.35);vec3 q=vec3(abs(p.x),p.yz);c=mix(c,vec3(.02,.01,.015),smoothstep(.13,.06,length(q-vec3(.098,1.75,.2)))*.9);}
 else if(m<2.5){float k=smoothstep(.02,.07,length(vec2(abs(p.x)-.098,p.y-1.75)));c=mix(vec3(1.,.42,.22),vec3(1.,.03,.02),k*(1.-.4*G_));em=1.3;}
 else if(m<3.5){c=vec3(.16,.13,.12);sp=.6;}
 else if(m<4.5){c=vec3(.36,.30,.24)*(.6+.5*step(.5,fract(p.y*40.)));}
 else{vec2 q=w.xy;float L=length(q),n1=fbm(vec3(q*7.,1.)),a=atan(q.y-.05,q.x+.05);c=mix(vec3(.15,.12,.13),vec3(.44,.37,.32),n1);c*=.75+.25*sin(a*22.);float ds=-wshape(q);c=mix(c,vec3(.07,.05,.06),smoothstep(.12,.05,ds)*.8);c=mix(c,vec3(.55,.46,.36),smoothstep(.02,.0,abs(ds-.15))*.5);
  for(int i=0;i<2;i++){vec2 o=i==0?vec2(.78,.52):vec2(.56,-.38);float r0=i==0?.17:.13,e=length(q-o);if(e<r0){c=e<r0*.42?vec3(.03,.01,.02):e<r0*.72?vec3(.72,.10,.05):vec3(.60,.50,.34);}}}}
