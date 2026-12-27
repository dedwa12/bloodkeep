#define STEP .7
vec3 pel,che,hed,shL,shR,elL,elR,haL,haR,hpL,hpR,knL,knR,ftL,ftR,sw;float D,S;
void pose(){float w=uA.x*2.*PI,a=uA.y,pn=uA.z,d=uA.w;D=d;float s=sin(w),c=cos(w);S=s;
 pel=vec3(0,1.02+abs(c)*.04-min(d*1.5,1.)*.38,0);che=pel+vec3(0,.48,.04-pn*.16+a*.06);hed=che+vec3(0,.42,.03-pn*.1);
 shL=che+vec3(-.33,.14,0);shR=che+vec3(.33,.14,0);
 float k1=clamp(a*2.,0.,1.),k2=clamp(a*2.-1.,0.,1.);
 haR=mix(mix(vec3(.5,.95,.32+s*.08),vec3(.35,2.15,-.05),k1),vec3(.1,.95,.75),k2);
 haL=mix(mix(vec3(-.5,.95,.12-s*.2),vec3(.2,2.1,.0),k1),vec3(-.03,.9,.68),k2);
 haL=mix(haL,vec3(-.6,1.2,.35),max(pn,d));
 sw=mix(mix(normalize(vec3(.15,.95,.35)),normalize(vec3(-.1,.75,-.7)),k1),normalize(vec3(-.15,-.35,.9)),k2);sw=normalize(sw);if(d>0.)sw=normalize(vec3(.6,.3,.3));
 elL=mix(shL,haL,.5)+vec3(-.12,-.05,-.1);elR=mix(shR,haR,.5)+vec3(.12,-.05,-.1);
 ftL=vec3(-.2,.08+max(0.,c)*.13,s*.32);ftR=vec3(.2,.08+max(0.,-c)*.13,-s*.32);
 hpL=pel+vec3(-.14,-.06,0);hpR=pel+vec3(.14,-.06,0);
 knL=mix(hpL,ftL,.5)+vec3(-.02,.02,.1);knR=mix(hpR,ftR,.5)+vec3(.02,.02,.1);}
vec3 fall(vec3 p){float a=smoothstep(.25,1.,D)*1.5;p.y-=.2*D;p.yz=R(a)*p.yz;p.z+=.5*D;return p;}
vec2 map(vec3 p){p=fall(p);
 float b=ell(p-che-vec3(0,.02,.0),vec3(.34,.31,.24));b=smax(b,-(p.y-che.y+.2),.05);
 b+=.012*smoothstep(.02,.0,abs(p.x))*step(0.,p.z);
 float ab=9.;for(int i=0;i<3;i++)ab=min(ab,ell(p-mix(che-vec3(0,.24,0),pel,float(i)/2.),vec3(.23+.02*float(i),.09,.19)));
 b=min(b,ab);
 // tassets
 vec3 q=p-pel;float an=atan(q.x,q.z);float sk=max(abs(length(q.xz)-(.23-q.y*.45))-.02,abs(q.y+.14)-.15)*.7;sk=max(sk,-.02+.03*abs(sin(an*4.))-.012);b=min(b,max(sk,-(abs(sin(an*4.))*.1-.012)));TAG(q,sk);
 // pauldrons
 vec3 sL=p-shL-vec3(-.07,.05,0),sR=p-shR-vec3(.07,.05,0);
 float pa=min(min(ell(sL,vec3(.19,.15,.18)),ell(sL-vec3(-.05,-.1,0),vec3(.16,.11,.16))),min(ell(sR,vec3(.19,.15,.18)),ell(sR-vec3(.05,-.1,0),vec3(.16,.11,.16))));
 pa=min(pa,min(rc(sL,vec3(-.08,.1,0),vec3(-.16,.32,0),.045,.004),rc(sR,vec3(.08,.1,0),vec3(.16,.32,0),.045,.004)));b=min(b,pa);
 float ar=min(rc(p,shL,elL,.09,.08),rc(p,shR,elR,.09,.08));ar=min(ar,min(rc(p,elL,haL,.085,.1),rc(p,elR,haR,.085,.1)));ar=min(ar,min(sph(p-elL,.105),sph(p-elR,.105)));
 ar=min(ar,min(sph(p-haL,.085),sph(p-haR,.085)));b=min(b,ar);
 float lg=min(rc(p,hpL,knL,.14,.11),rc(p,hpR,knR,.14,.11));lg=min(lg,min(rc(p,knL,ftL+vec3(0,.05,-.03),.1,.12),rc(p,knR,ftR+vec3(0,.05,-.03),.1,.12)));
 lg=min(lg,min(sph(p-knL-vec3(0,0,.03),.125),sph(p-knR-vec3(0,0,.03),.125)));
 lg=min(lg,min(rc(p,ftL+vec3(0,0,-.06),ftL+vec3(0,-.03,.24),.085,.045),rc(p,ftR+vec3(0,0,-.06),ftR+vec3(0,-.03,.24),.085,.045)));b=min(b,lg);
 // helm
 vec3 h=p-hed,m=vec3(abs(h.x),h.yz);
 float he=ell(h,vec3(.155,.2,.175));he=smin(he,rc(h,vec3(0,.0,.1),vec3(0,-.14,.17),.07,.035),.06);he=min(he,ell(h-vec3(0,-.19,-.01),vec3(.17,.07,.17)));
 float slit=box(m-vec3(.06,.02,.17),vec3(.065,.014,.12),.005);he=max(he,-slit);
 b=min(b,he);
 vec2 r=vec2(b,1.);
 float hr=rc(m,vec3(.12,.1,0),vec3(.27,.17,.02),.05,.038);hr=smin(hr,rc(m,vec3(.27,.17,.02),vec3(.3,.42,.08),.038,.004),.03);r=U(r,vec2(hr,3.));
 r=U(r,vec2(max(he+.03,slit+.002),2.));
 r=U(r,vec2(sph(m-vec3(.05,.02,.13),.022),2.));
 // cape
 vec3 c=p-che;float yy=clamp((c.y-.2)/-1.3,0.,1.);float cz=c.z+.24+.12*yy+.06*sin(c.x*14.+S)*yy+.04*S*yy;
 float cp=max(max(abs(cz)-.012,abs(c.x)-.3-.16*yy),max(c.y-.22,-c.y-1.22+.08*sin(c.x*31.)))*.6;r=U(r,vec2(cp,4.));TAG(vec3(c.x/(.3+.16*yy),c.y,cz),cp);
 // sword
 vec3 g=p-haR;vec3 sz=normalize(cross(vec3(1,0,0),sw)),sx=cross(sw,sz);vec3 l=vec3(dot(g,sx),dot(g,sw),dot(g,sz));
 float bl=max(max(abs(l.x)*.9+abs(l.z)*2.2-.075*(1.-.35*l.y/1.3),l.y-1.35+abs(l.x)*2.),-l.y+.1)*.45;r=U(r,vec2(bl,5.));TAG(l,bl);
 float hl=min(cap(l,vec3(0,-.25,0),vec3(0,.1,0),.026),min(rc(vec3(abs(l.x),l.yz),vec3(0,.1,0),vec3(.2,.15,0),.034,.02),sph(l-vec3(0,-.28,0),.05)));r=U(r,vec2(hl,6.));
 r=U(r,vec2(sph(vec3(l.x,l.y,abs(l.z))-vec3(0,.1,.03),.03),2.));
 return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){p=fall(p);em=0.;sp=.7;float f=fbm(p*9.),g=ns(p*40.);
 if(m<1.5){c=mix(vec3(.075,.08,.10),vec3(.20,.21,.25),f);c=mix(c,vec3(.24,.10,.05),smoothstep(.6,.8,ns(p*13.+3.))*.6);c*=.75+.4*g;}
 else if(m<2.5){c=vec3(1.,.16,.05);em=1.1;}
 else if(m<3.5){c=mix(vec3(.45,.38,.28),vec3(.12,.09,.07),smoothstep(.1,.4,length(p-hed)*1.1))+.05*sin(p.y*90.);sp=.3;}
 else if(m<4.5){c=mix(vec3(.22,.01,.02),vec3(.40,.03,.03),fbm(p*vec3(15,4,15)));sp=.05;}
 else if(m<5.5){c=vec3(.45,.46,.5)*(.8+.4*g);c=mix(c,vec3(.35,.01,.01),smoothstep(.5,.65,fbm(p*7.+9.)));sp=1.;}
 else {c=vec3(.5,.34,.12);sp=.8;}}
