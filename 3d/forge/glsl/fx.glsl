// Things that fly at the player.
#define STEP .7
void pose(){}
vec2 map(vec3 p){int I=uItem;float K=uA.x;vec2 r=vec2(9,0);
 if(I==0){ // thrown rock
  float b=box(p,vec3(.19,.16,.17),.05);b=max(b,dot(p,normalize(vec3(1,1,.4)))-.17);b=max(b,dot(p,normalize(vec3(-1,.7,.6)))-.165);b=max(b,dot(p,normalize(vec3(.2,-1,-.9)))-.16);b=max(b,dot(p,normalize(vec3(-.6,-.5,1.)))-.17);r=vec2(b*.8+(ns(p*16.)-.5)*.02,1.);}
 else if(I==1){ // blood bolt: a clot with a trailing tail
  float d=sph(p-vec3(0,0,.05),.10);d=smin(d,rc(p,vec3(0,0,0),vec3(0,0,-.34),.085,.006),.06);for(int i=0;i<5;i++){float a=float(i)*1.257+K*6.283;vec3 o=vec3(sin(a)*.085,cos(a)*.085,.02);d=smin(d,rc(p,o,vec3(sin(a+.9)*.07,cos(a+.9)*.07,-.24),.045,.006),.04);}r=vec2(d,2.);r=U(r,vec2(sph(p-vec3(0,0,.085),.082),3.));}
 else if(I==2){ // acid gobbet
  float d=sph(p,.115);for(int i=0;i<6;i++){float a=float(i)*1.047+K*6.283;d=smin(d,sph(p-vec3(sin(a)*.115,cos(a)*.115,.05*sin(a*3.)),.045+.012*sin(float(i)*2.)),.05);}r=vec2(d,4.);r=U(r,vec2(sph(p-vec3(0,0,.05),.085),5.));}
 else if(I==3){ // the knight's blade of air
  vec3 q=p;float a=abs(q.x);q.z+=a*a*.75;float d=max(length(vec2(q.y*2.2,q.z))-.13*(1.-a/.72),a-.70);TAG(vec3(p.x,p.y,q.z),d*.45);r=vec2(d*.45,2.);float e=max(length(vec2(q.y*3.5,q.z-.05))-.075*(1.-a/.66),a-.64);r=U(r,vec2(e*.35,3.));}
 else if(I==4){ // wing dust
  float d=9.;for(int i=0;i<7;i++){float a=float(i)*.898+K*6.283,h=float(i)*2.4;d=min(d,ell(p-vec3(sin(a)*.17,sin(h)*.11,cos(a)*.17),vec3(.06,.035,.05)));}r=vec2(d,6.);r=U(r,vec2(sph(p,.055),7.));}
 return r;}
void mat(float m,vec3 p,vec3 n,out vec3 c,out float sp,out float em){em=0.;sp=.1;float f=fbm(p*18.);
 if(m<1.5)c=mix(vec3(.13,.13,.125),vec3(.42,.41,.38),f);
 else if(m<2.5){c=mix(vec3(.55,.0,.015),vec3(.95,.05,.04),f);em=.7;}
 else if(m<3.5){c=vec3(1.,.45,.22);em=1.4;}
 else if(m<4.5){c=mix(vec3(.05,.45,.10),vec3(.15,.95,.25),f);em=.75;}
 else if(m<5.5){c=vec3(.55,1.,.45);em=1.4;}
 else if(m<6.5){c=mix(vec3(.25,.20,.16),vec3(.60,.50,.40),f);}
 else {c=vec3(1.,.12,.08);em=1.2;}}
