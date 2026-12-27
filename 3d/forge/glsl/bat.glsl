#define STEP .6
float F,D;
void pose(){F=sin(uA.x*2.*PI);D=uA.w;}
vec2 map(vec3 p){p.y-=.6;p/=1.;if(D>0.){p.xy=R(D*2.4)*p.xy;}
 float s=sign(p.x);vec3 q=vec3(abs(p.x),p.yz);
 q.y-=F*-.06;
 float b=ell(q-vec3(0,0,-.02),vec3(.12,.16,.13));b=smin(b,ell(q-vec3(0,.16,.07),vec3(.105,.1,.105)),.06);
 b=smin(b,ell(q-vec3(0,.12,.17),vec3(.05,.045,.05)),.03);
 b+=(ns(p*vec3(38,20,38))-.5)*.03;
 float e=rc(q,vec3(.06,.23,.05),vec3(.12,.40,.02),.05,.008);e=smax(e,-rc(q,vec3(.06,.25,.10),vec3(.115,.37,.06),.035,.004),.01);
 vec2 r=vec2(smin(b,e,.02),1.);
 float mo=ell(q-vec3(0,.085,.2),vec3(.04,.035+.02*uA.y,.05));r.x=smax(r.x,-mo,.01);
 r=U(r,vec2(max(mo+.003,q.z-.19),6.));
 r=U(r,vec2(sph(q-vec3(.045,.185,.155),.02),2.));
 r=U(r,vec2(rc(q,vec3(.022,.115,.205),vec3(.02,.055,.21),.01,.002),3.));
 r=U(r,vec2(min(rc(q,vec3(.05,-.12,0),vec3(.06,-.24,.04),.02,.012),rc(q,vec3(.06,-.24,.04),vec3(.06,-.27,.1),.012,.003)),5.));
 vec3 w=q-vec3(.08,.05,-.02);float fl=mix(F*.95,-1.2,D);w.xy=R(fl)*w.xy;w.xz=R(.25)*w.xz;
 vec2 wg=wing(w,.75,4.,5.);r=U(r,wg);
 r.x*=.85;return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){em=0.;sp=.1;float f=fbm(p*vec3(30,14,30));
 if(m<1.5)c=mix(vec3(.10,.06,.06),vec3(.34,.21,.17),f);
 else if(m<2.5){c=vec3(1.,.2,.05);em=1.2;}
 else if(m<3.5)c=vec3(.95,.9,.75);
 else if(m<4.5){c=mix(vec3(.30,.05,.06),vec3(.48,.13,.11),fbm(p*9.));sp=.2;}
 else if(m<5.5)c=vec3(.16,.09,.09);
 else c=vec3(.35,.0,.02);}
