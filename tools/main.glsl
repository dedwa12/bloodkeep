vec3 nrm(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
void main(){
 vec2 uv=(gl_FragCoord.xy+uOff-.5*uRes)/(.5*uRes.y);
 vec3 fw,rt,up,ro,rd;
 float ca=cos(uPitch),sa=sin(uPitch);
 vec3 dir=vec3(sin(uAng)*ca,sa,cos(uAng)*ca);
 fw=-dir;rt=normalize(cross(fw,vec3(0,1,0)));up=cross(rt,fw);
 float T0=0.,T1=14.;
 if(uPersp>0.){fw=vec3(0,0,-1);rt=vec3(1,0,0);up=vec3(0,1,0);ro=vec3(0);rd=normalize(fw+(rt*(uv.x+uCam.x)+up*(uv.y+uCam.y))*uCam.z);T0=.12;T1=4.;}
 else{ro=vec3(0,uCam.y,0)+dir*7.+rt*(uv.x*uCam.z+uCam.x)+up*uv.y*uCam.z;rd=fw;}
 pose();
 float t=T0;vec2 h;bool hit=false;
 for(int i=0;i<200;i++){h=map(ro+rd*t);if(h.x<.0012){hit=true;break;}t+=h.x*STEP;if(t>T1)break;}
 if(!hit){o=vec4(0);return;}
 vec3 p=ro+rd*t,n=nrm(p);
 vec3 c;float sp,em;mat(h.y,p,n,c,sp,em);
 vec3 L=normalize(rt*-.55+up*.8+(-fw)*.65),V=-rd;
 float ao=0.;for(int i=1;i<=5;i++){float s=.035*float(i);ao+=(s-map(p+n*s).x)/float(i);}ao=clamp(1.-ao*7.,0.,1.);
 float sh=1.,st=.03;for(int i=0;i<22;i++){float d=map(p+n*.01+L*st).x;sh=min(sh,.5+.5*d/(.08*st+.004));if(sh<0.)break;st+=clamp(d,.02,.12);if(st>1.3)break;}sh=smoothstep(0.,1.,clamp(sh,0.,1.));
 float df=max(dot(n,L),0.)*sh;
 vec3 H=normalize(L+V);float s=pow(max(dot(n,H),0.),mix(8.,60.,clamp(sp,0.,1.)))*sp*sh;
 float rim=pow(1.-max(dot(n,V),0.),3.);
 float bk=max(dot(n,normalize(rt*.9+up*.2+fw*.2)),0.);
 vec3 col=c*(df*vec3(1.25,1.18,1.05)+ao*(.3+.18*n.y)*vec3(.85,.9,1.1))+s*vec3(1.1,1.05,.95)*ao+c*bk*.45*vec3(.75,.85,1.3)*ao+rim*.16*ao*(c+.06);
 if(em>0.)col=c*em;
 col=pow(clamp(col,0.,1.),vec3(em>0.?.6:.56));float lu=dot(col,vec3(.3,.6,.1));col=clamp(mix(vec3(lu),col,1.22),0.,1.);if(em<=0.)col=mix(col,col*col*(3.-2.*col),.55);
 o=vec4(col,em>0.?.75:1.);
}
