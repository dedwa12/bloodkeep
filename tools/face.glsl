#define STEP .8
// uA: damage 0..1, look -1..1, pain, grin   uB.x dead
float Y;
void pose(){Y=uA.y*.5;}
vec3 T(vec3 p){p.xz=R(-Y)*p.xz;p.yz=R(uB.x*.35+uA.z*-.12)*p.yz;return p;}
vec2 map(vec3 p){p=T(p);vec3 m=vec3(abs(p.x),p.yz);
 float f=ell(p-vec3(0,.12,-.1),vec3(.62,.72,.7));f=smin(f,ell(p-vec3(0,-.38,.1),vec3(.46,.46,.5)),.25);
 f=smin(f,ell(m-vec3(.3,-.1,.42),vec3(.17,.12,.12)),.15);
 f=smin(f,cap(m,vec3(.09,.16-uA.z*.03,.6),vec3(.4,.2,.46),.085),.08);
 f=smax(f,-ell(m-vec3(.21,.045,.68),vec3(.15,.075,.16)),.07);
 f=smin(f,rc(p,vec3(0,.12,.6),vec3(0,-.16,.76),.07,.105),.07);f=smin(f,ell(m-vec3(.09,-.18,.66),vec3(.06,.05,.08)),.03);
 f=smin(f,ell(m-vec3(.62,0,-.08),vec3(.07,.16,.11)),.05);
 float op=.02+.12*uA.z+.03*uB.x;float mo=ell(p-vec3(0,-.43-op*.3,.56),vec3(.17+.06*uA.w,op+.03*uA.w,.2));f=smax(f,-mo,.03);
 f=smin(f,rc(p,vec3(0,-.6,-.1),vec3(0,-1.3,-.15),.36,.42),.1);
 vec2 r=vec2(f,1.);
 r=U(r,vec2(max(mo+.006,p.z-.54),5.));
 if(uA.w>.5)r=U(r,vec2(max(mo+.012,abs(p.y+.43)-.05),6.));
 r=U(r,vec2(ell(m-vec3(.21,.04,.545),vec3(.1,.085,.09)),uB.x>.5?1.:2.));
 float lid=ell(m-vec3(.21,.045,.54),vec3(.115,.1,.105));lid=max(lid,(uB.x>.5?-1.:1.)*(.055-.035*uA.x-.03*uA.w-p.y+.0*m.x)*(uB.x>.5?0.:1.)-(uB.x>.5?1.:0.));r=U(r,vec2(lid,1.));
 r=U(r,vec2(cap(m,vec3(.07,.195-uA.z*.03,.695),vec3(.38,.27,.53),.035)+(ns(p*30.)-.5)*.03,3.));
 // moustache and beard
 float bd=ell(p-vec3(0,-.5,.12),vec3(.47,.36,.5));bd=max(bd,-(ell(p-vec3(0,-.1,.5),vec3(.42,.30,.5))));bd=max(bd,p.y+.05);bd=min(bd,rc(m,vec3(.03,-.31,.73),vec3(.22,-.42,.6),.055,.03));
 bd=max(bd,-(mo-.02));bd+=(ns(p*vec3(26,9,26))-.5)*.06;r=U(r,vec2(bd*.8,3.));
 // hair at sides
 float hr=ell(p-vec3(0,.05,-.2),vec3(.7,.62,.62));hr=max(hr,p.z-.1);hr+=(ns(p*vec3(24,7,24))-.5)*.08;r=U(r,vec2(hr*.8,3.));
 // hat
 vec3 h=p-vec3(0,.46,-.06);h.yz=R(.1)*h.yz;h.y-=.16*pow(abs(h.x)/1.2,2.);
 float ht=max(length(h.xz*vec2(1.,1.05))-1.12,abs(h.y)-.03);ht=min(ht*.8,smax(rc(h,vec3(0,.0,0),vec3(0,.6,-.05),.64,.52),h.y-.62,.12));r=U(r,vec2(ht,4.));
 float bn=max(abs(length(h.xz)-.65)-.03,abs(h.y-.12)-.07);r=U(r,vec2(bn*.8,7.));
 r=U(r,vec2(min(box(h-vec3(.0,.14,.70),vec3(.03,.11,.03),.01),box(h-vec3(0,.16,.70),vec3(.075,.028,.03),.01)),8.));
 // collar
 float cl=max(abs(length((p-vec3(0,-1.05,-.15)).xz)-.66-.3*(p.y+1.05))-.05,abs(p.y+1.05)-.32);cl=max(cl,(.45-abs(atan(p.x,p.z+.15)))*.5);r=U(r,vec2(cl*.7,4.));
 return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){p=T(p);em=0.;sp=.15;float f=fbm(p*5.);float dm=uA.x;
 if(m<1.5){c=mix(vec3(.50,.27,.17),vec3(.66,.40,.27),f);c=mix(c,vec3(.52,.47,.42),dm*.55);
  float b=fbm(p*vec3(5,2.2,5)+vec3(3,0,1));c=mix(c,vec3(.36,.01,.01),smoothstep(.72-.32*dm,.78-.32*dm,b)*step(.1,dm));
  float sc=abs(p.x-.33-p.y*.25);c=mix(c,vec3(.30,.05,.04),smoothstep(.03,.012,sc)*step(abs(p.y+.08),.26)*step(.2,p.z));
  c=mix(c,vec3(.25,.08,.14),dm*.6*smoothstep(.2,.1,length(p.xy-vec2(-.21,.02))));}
 else if(m<2.5){c=vec3(.85,.82,.75);vec2 e=vec2(abs(p.x)-.21,p.y-.035);vec2 g=vec2(p.x-sign(p.x)*.21-uA.y*.035,p.y-.03);float d=length(g);c=mix(c,vec3(.16,.32,.42),smoothstep(.052,.042,d));c=mix(c,vec3(.0),smoothstep(.026,.018,d));c=mix(c,vec3(.7,.1,.08),dm*.35);sp=1.;}
 else if(m<3.5){c=mix(vec3(.09,.055,.035),vec3(.30,.22,.16),ns(p*vec3(30,8,30)));}
 else if(m<4.5){c=mix(vec3(.05,.035,.03),vec3(.15,.10,.075),f);}
 else if(m<5.5)c=vec3(.10,.01,.01);else if(m<6.5)c=vec3(.85,.8,.68);
 else if(m<7.5){c=vec3(.25,.02,.03);}else {c=vec3(.8,.8,.85);sp=1.;}}
