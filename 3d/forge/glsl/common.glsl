#version 300 es
precision highp float; precision highp int;
uniform vec4 uA;      // walk phase, attack, pain, die
uniform vec4 uB;      // extra params
uniform float uAng, uPitch, uPersp;
uniform vec3 uCam;    // centre x, centre y, half height (ortho) or tan(fov/2)
uniform vec2 uRes, uOff;
uniform int uItem;
out vec4 o;
#define PI 3.14159265
#define V2(d,m) vec2(d,m)
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return ns(p)*.55+ns(p*2.1)*.28+ns(p*4.3)*.17;}
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float sph(vec3 p,float r){return length(p)-r;}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-4);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float rc(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float cylY(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float cylZ(vec3 p,float r,float h){return cylY(p.xzy,r,h);}
float cylX(vec3 p,float r,float h){return cylY(p.yxz,r,h);}
float tor(vec3 p,float R0,float r){return length(vec2(length(p.xz)-R0,p.y))-r;}
float tri2(vec2 p,vec2 a,vec2 b,vec2 c){vec2 e0=b-a,e1=c-b,e2=a-c,v0=p-a,v1=p-b,v2=p-c;
 vec2 q0=v0-e0*clamp(dot(v0,e0)/dot(e0,e0),0.,1.),q1=v1-e1*clamp(dot(v1,e1)/dot(e1,e1),0.,1.),q2=v2-e2*clamp(dot(v2,e2)/dot(e2,e2),0.,1.);
 float s=sign(e0.x*e2.y-e0.y*e2.x);
 vec2 d=min(min(vec2(dot(q0,q0),s*(v0.x*e0.y-v0.y*e0.x)),vec2(dot(q1,q1),s*(v1.x*e1.y-v1.y*e1.x))),vec2(dot(q2,q2),s*(v2.x*e2.y-v2.y*e2.x)));
 return -sqrt(d.x)*sign(d.y);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 US(vec2 a,vec2 b,float k){return vec2(smin(a.x,b.x,k),a.x<b.x?a.y:b.y);}
// bat wing: local x = outwards, y = up, z = thickness. s = span
vec2 wing(vec3 p,float s,float mMem,float mBone){
 p/=s; vec2 q=p.xy;
 vec2 W=vec2(.42,.34),T=vec2(1.,.12),F2=vec2(.72,-.42),F3=vec2(.38,-.55),B=vec2(0.,-.3),O=vec2(0,0);
 float bulge=.05*sin(q.x*3.)*(1.-q.y);
 float z=p.z+bulge;
 float d=min(tri2(q,O,W,B),min(tri2(q,W,T,F2),min(tri2(q,W,F2,F3),tri2(q,W,F3,B))));
 // scallops
 d=max(d,-(length((q-vec2(.93,-.22))*vec2(1,.8))-.15));
 d=max(d,-(length(q-vec2(.555,-.56))-.12));
 d=max(d,-(length(q-vec2(.18,-.52))-.15));
 float m=max(d,abs(z)-.006);TAG(p,m*s);
 vec3 b=vec3(q,z);
 float bn=rc(b,vec3(0),vec3(W,0),.05,.03);
 bn=min(bn,rc(b,vec3(W,0),vec3(T,0),.028,.008));
 bn=min(bn,rc(b,vec3(W,0),vec3(F2,0),.022,.007));
 bn=min(bn,rc(b,vec3(W,0),vec3(F3,0),.022,.007));
 bn=min(bn,rc(b,vec3(W,0),vec3(W+vec2(.03,.12),.03),.02,.002));
 return U(vec2(m*s,mMem),vec2(bn*s,mBone));}
