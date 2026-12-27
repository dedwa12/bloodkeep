#define STEP .55
vec3 che,hed,shL,shR,elL,elR,haL,haR,ftL,ftR,pel;float D,S,A,OP;
void pose(){float w=uA.x*2.*PI;A=uA.y;D=uA.w;S=sin(w);OP=uB.x;float pn=uA.z;
 pel=vec3(0,1.06-D*.5,0);che=pel+vec3(0,.42,.02-pn*.12+D*.12);hed=che+vec3(pn*.05,.38-D*.04,.04-pn*.1+D*.12);
 shL=che+vec3(-.23,.1,0);shR=che+vec3(.23,.1,0);
 vec3 rL=vec3(-.3,1.03,.2),rR=vec3(.3,1.03,.2);
 float k1=clamp(A*2.,0.,1.),k2=clamp(A*2.-1.,0.,1.);
 haR=mix(mix(rR,vec3(.5,1.95,.15),k1),vec3(.2,1.5,.85),k2);haL=mix(rL,vec3(-.42,1.3,.4),k1);
 haL=mix(haL,vec3(-.98,1.72,.12),OP);haR=mix(haR,vec3(.98,1.72,.12),OP);
 haL=mix(haL,vec3(-.6,1.5,.2),pn);haR=mix(haR,vec3(.25,1.6,.35),pn);
 haL=mix(haL,vec3(-.42,.1,.4),D);haR=mix(haR,vec3(.1,1.05,.4),D);
 elL=mix(shL,haL,.5)+vec3(-.1,-.1,-.06)*(1.-OP);elR=mix(shR,haR,.5)+vec3(.1,-.1,-.06)*(1.-OP);
 ftL=vec3(-.12,.06,.02-S*.1);ftR=vec3(.12,.06,.02+S*.1);if(D>0.){ftR.z=.35*D;ftL.z=-.4*D;}}
float hand(vec3 p,vec3 H,vec3 E){vec3 f=normalize(H-E),sd=normalize(cross(f,vec3(.1,1,.25)));float d=ell(p-H,vec3(.048));
 for(int i=0;i<4;i++){float k=float(i)-1.5;vec3 k1=H+f*.09+sd*k*.034+vec3(0,.015,0);d=smin(d,rc(p,H+sd*k*.018,k1,.02,.014),.012);d=min(d,rc(p,k1,k1+f*.11+sd*k*.02-vec3(0,.03,0),.013,.003));}
 d=smin(d,rc(p,H,H+f*.05+sd*.09+vec3(0,.03,0),.018,.008),.01);return d;}
vec2 map(vec3 p){
 // body: black tailcoat + trousers
 float t=ell(p-che-vec3(0,.0,.0),vec3(.225,.25,.145));t=smin(t,rc(p,che-vec3(0,.1,0),pel,.155,.135),.1);
 t=smin(t,min(sph(p-shL,.095),sph(p-shR,.095)),.08);
 vec3 kL=mix(pel,ftL,.5)+vec3(-.03,.03,.05),kR=mix(pel,ftR,.5)+vec3(.03,.03,.05);if(D>0.){kL=mix(kL,vec3(-.16,.1,.05),D);kR=mix(kR,vec3(.17,.58,.4),D);}
 float lg=min(rc(p,pel+vec3(-.08,-.02,0),kL,.105,.075),rc(p,kL,ftL,.075,.06));lg=min(lg,min(rc(p,pel+vec3(.08,-.02,0),kR,.105,.075),rc(p,kR,ftR,.075,.06)));
 vec2 tr=vec2(lg,12.);
 vec3 jq=p-pel;float ja=atan(jq.x,jq.z);float jk=max(abs(length(jq.xz*vec2(1,1.15))-(.165-jq.y*.22))-.012,abs(jq.y+.03)-.2);jk=max(jk,(.35+max(-jq.y,0.)*2.2-abs(ja))*.15);if(D<.3)tr=U(tr,vec2(jk*.8,13.));TAG(jq,jk);
 float ar=min(rc(p,shL,elL,.078,.062),rc(p,elL,haL,.062,.055));ar=min(ar,min(rc(p,shR,elR,.078,.062),rc(p,elR,haR,.062,.055)));t=smin(t,ar,.04);
 vec2 r=U(vec2(t,1.),tr);
 {vec3 lq=p-che;float lp=ell(lq-vec3(0,-.02,.018),vec3(.2,.27,.152));lp=max(lp,abs(abs(lq.x)-.095-.1*clamp(lq.y+.15,0.,.4))-.03);r=U(r,vec2(lp,8.));}
 vec3 q=p-che;
 // waistcoat + shirt + jabot
 float vs=ell(q-vec3(0,-.03,.03),vec3(.15,.27,.137));vs=max(vs,abs(q.x)-.075-.12*clamp(q.y+.12,0.,.3));r=U(r,vec2(vs,2.));
 float jb=ell(q-vec3(0,.12,.125),vec3(.05,.12,.04))+sin(q.y*70.)*.008;r=U(r,vec2(jb*.8,3.));
 r=U(r,vec2(ell(q-vec3(0,.2,.15),vec3(.02,.025,.016)),4.));
 for(int i=0;i<3;i++)r=U(r,vec2(sph(q-vec3(0,-.06-float(i)*.08,.168-float(i)*.008),.014),5.));
 r=U(r,vec2(min(cap(p,mix(elL,haL,.86),mix(elL,haL,.95),.06),cap(p,mix(elR,haR,.86),mix(elR,haR,.95),.06)),3.));
 float ft=min(rc(p,ftL+vec3(0,-.01,-.05),ftL+vec3(-.02,-.02,.17),.055,.03),rc(p,ftR+vec3(0,-.01,-.05),ftR+vec3(.02,-.02,.17),.055,.03));r=U(r,vec2(ft,8.));
 r=U(r,vec2(min(hand(p,haL,elL),hand(p,haR,elR)),6.));
 // head
 vec3 h=p-hed;h.yz=R(-.06+uA.z*.35-D*.3)*h.yz;vec3 m=vec3(abs(h.x),h.yz);
 float fc=ell(h-vec3(0,.045,-.015),vec3(.098,.125,.118));fc=smin(fc,ell(h-vec3(0,-.055,.03),vec3(.066,.09,.08)),.05);
 fc=smin(fc,cap(m,vec3(.052,-.022,.075),vec3(.075,.0,.04),.022),.03);
 fc=smin(fc,rc(h,vec3(0,-.115,.07),vec3(0,-.135,.075),.028,.018),.03);
 fc=smin(fc,cap(m,vec3(.016,.034,.108),vec3(.075,.062,.075),.014),.02);
 fc=smin(fc,rc(h,vec3(0,.03,.11),vec3(0,-.028,.142),.011,.017),.014);
 fc=smax(fc,-ell(m-vec3(.04,.012,.112),vec3(.026,.015,.03)),.012);
 fc=smin(fc,rc(m,vec3(.095,.0,-.01),vec3(.135,.095,-.05),.026,.004),.015);
 float mw=.007+.022*max(max(A,OP),uA.z);float mo=ell(h-vec3(0,-.068,.115),vec3(.038,mw,.04));fc=smax(fc,-mo,.006);
 fc=smin(fc,rc(p,hed+vec3(0,-.08,-.02),che+vec3(0,.15,0),.058,.075),.03);
 r=U(r,vec2(fc,6.));
 r=U(r,vec2(max(mo+.003,h.z-.092),9.));
 r=U(r,vec2(min(rc(m,vec3(.02,-.058,.123),vec3(.018,-.098,.127),.008,.0015),box(h-vec3(0,-.062,.118),vec3(.022,.005,.006),.002)),3.));
 r=U(r,vec2(sph(m-vec3(.039,.013,.093),.0165),7.));
 // hair: slicked back with widow's peak
 float hr=ell(h-vec3(0,.065,-.035),vec3(.112,.132,.135));hr=smin(hr,ell(h-vec3(0,-.02,-.12),vec3(.085,.12,.07)),.06);
 float line=h.z-.052-(.055-.75*abs(abs(h.x)-.0)+ .0)*1.-(h.y-.12)*-.25; if(h.z>-.02)hr=max(hr,line*.7);hr=max(hr,-(h.y+.02-(-.03-h.z)*2.));hr+=sin(h.x*210.)*.0015;
 r=U(r,vec2(hr*.9,8.));
 r=U(r,vec2(rc(m,vec3(.018,.036,.121),vec3(.07,.068,.09),.0075,.004),8.));
 // cape
 float y=clamp((p.y-.02)/1.5,0.,1.);float rx=mix(mix(.52,.30,y),mix(.78,1.02,smoothstep(.2,1.,y)),OP),rz=mix(mix(.42,.17,y),mix(.34,.16,y),OP);
 vec3 c=p-vec3(S*.05*(1.-y),0,mix(-.03,-.1,OP)-.08*(1.-y)*uB.y);
 if(D>0.){c.x*=1.-.2*D;c.y=c.y/(1.-.36*D);y=clamp(c.y/1.5,0.,1.);rx=mix(.62,.3,y);rz=mix(.6,.17,y);c.z-=.12*D*y-.05;}
 float an=atan(c.x/rx,c.z/rz);float rr=length(c.xz/vec2(rx,rz));
 float fo=(sin(an*11.+S)*.055+sin(an*23.)*.02)*(1.-y*.85);
 float sh=abs((rr-1.-fo)*min(rx,rz))-.008;
 float opn=mix(mix(.95,.8,y),1.42,OP);float top=mix(1.56,1.56+.16*smoothstep(.3,1.,abs(c.x)),OP);
 float cp=max(sh,max((opn-abs(an))*rz*.8,max(c.y-top,.03+.05*sin(an*8.)*(1.)+OP*.2*abs(sin(an*5.))-c.y)));
 if(OP>.5)cp=max(cp,c.y-1.86+.0*c.x);
 r=U(r,vec2(cp*.75,rr<1.+fo?11.:10.));{float th=sign(an)*(1.2+(abs(an)-opn)/(PI-opn)*(PI-1.2));TAG(vec3(sin(th)*(rr-fo),c.y/top*1.6,cos(th)*(rr-fo))*vec3(.6,1.,.4),cp);}
 r.x=min(r.x,99.);
 float yo=ell(p-che-vec3(0,.15,-.03),vec3(.3,.09,.15));yo=max(yo,p.z-che.z-.07+abs(p.x)*.2);r=U(r,vec2(yo,10.));
 // collar
 vec3 k=p-che-vec3(0,.15,-.01);float cy=k.y/.36;float cr=mix(.13,.255,clamp(cy,0.,1.));float ca=atan(k.x,k.z);float cd=length(k.xz*vec2(1.,1.12));
 float cl=max(abs(cd-cr)-.007,max(-k.y,k.y-.30-.12*pow(max(abs(sin(ca)),0.),3.)));cl=max(cl,(.62+.35*cy-abs(ca))*.16);
 r=U(r,vec2(cl*.75,cd<cr?11.:10.));TAG(k,cl);
 return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){em=0.;sp=.2;float f=fbm(p*12.);
 if(m>12.5||m<1.5&&(p.y>pel.y+.02||D>.3)){c=vec3(.045,.04,.055)*(.8+.5*f);sp=.3;}
 else if(m<1.5){c=vec3(.10,.095,.12);sp=.1;}
 else if(m<2.5){c=mix(vec3(.34,.015,.03),vec3(.55,.04,.05),smoothstep(.45,.55,ns(p*30.)));sp=.4;}
 else if(m<3.5)c=vec3(.85,.82,.76);
 else if(m<4.5){c=vec3(.62,.01,.03);sp=.6;}
 else if(m<5.5){c=vec3(.8,.6,.2);sp=1.;}
 else if(m<6.5){c=mix(vec3(.66,.66,.62),vec3(.78,.76,.70),f);vec3 h=p-hed;h.x=abs(h.x);c*=mix(vec3(.38,.25,.35),vec3(1),smoothstep(.012,.045,length((h-vec3(.04,.008,.1))*vec3(1,1.3,1))));
  c=mix(c,vec3(.45,.03,.05),smoothstep(.014,.004,abs(length((h-vec3(0,-.068,.12))/vec3(1,.55,1))-.03))*.7);
  c*=mix(.75,1.,smoothstep(.0,.03,abs(h.x-.05)+max(h.y+.02,0.)));sp=.25;
  float bl=smoothstep(.007,.002,abs(h.x-.017))*step(h.y,-.09)*step(-.14,h.y);c=mix(c,vec3(.45,.0,.0),bl);}
 else if(m<7.5){c=vec3(1.,.22,.05);em=1.3;vec3 ey=p-hed;ey.yz=R(-.06+uA.z*.35-D*.3)*ey.yz;float pu=length(vec2(abs(ey.x)-.039,ey.y-.013)*vec2(260.,150.));if(pu<1.){c=vec3(.015,.0,.0);em=0.;sp=.5;}else c=mix(c,c*vec3(1.,.55,.4),smoothstep(1.4,3.,pu));}
 else if(m<8.5){c=vec3(.03,.028,.04);sp=.9;}
 else if(m<9.5)c=vec3(.25,.0,.01);
 else if(m<10.5){c=mix(vec3(.025,.022,.035),vec3(.07,.055,.085),f);sp=.35;}
 else if(m>11.5){c=vec3(.10,.095,.12)*(.75+.35*step(.5,fract(atan(p.x-sign(p.x)*.1,p.z)*4.)));sp=.1;}
 else {c=mix(vec3(.40,.008,.02),vec3(.66,.03,.04),f);sp=.35;}}
