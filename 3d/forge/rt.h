// Just enough GLSL in C++ (clang vector types) to run the creature distance fields natively.
#include <cmath>
#include <cstdint>
#include <cstring>
#include <vector>
namespace G{
typedef float vec2 __attribute__((ext_vector_type(2)));
typedef float vec3 __attribute__((ext_vector_type(3)));
typedef float vec4 __attribute__((ext_vector_type(4)));
#define I_ static inline __attribute__((always_inline))
I_ vec2 mk2(float a){return vec2{a,a};} I_ vec2 mk2(float a,float b){return vec2{a,b};}
I_ vec3 mk3(float a){return vec3{a,a,a};} I_ vec3 mk3(float a,float b,float c){return vec3{a,b,c};} I_ vec3 mk3(float a,vec2 b){return vec3{a,b.x,b.y};} I_ vec3 mk3(vec2 b,float a){return vec3{b.x,b.y,a};}
I_ vec4 mk4(float a,float b,float c,float d){return vec4{a,b,c,d};}
struct mat2{vec2 a,b;mat2(float x,float y,float z,float w):a{x,y},b{z,w}{}};
I_ vec2 operator*(const mat2&m,vec2 v){return m.a*v.x+m.b*v.y;}
I_ float dot(vec2 a,vec2 b){return a.x*b.x+a.y*b.y;} I_ float dot(vec3 a,vec3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
I_ vec2 operator*(vec2 v,const mat2&m){return vec2{dot(v,m.a),dot(v,m.b)};}
I_ float sin(float x){return __builtin_sinf(x);} I_ float cos(float x){return __builtin_cosf(x);} I_ float exp(float x){return __builtin_expf(x);}
I_ float sqrt(float x){return __builtin_sqrtf(x);} I_ float pow(float a,float b){return __builtin_powf(a,b);} I_ float atan(float y,float x){return __builtin_atan2f(y,x);}
I_ float abs(float x){return __builtin_fabsf(x);} I_ vec2 abs(vec2 v){return vec2{abs(v.x),abs(v.y)};} I_ vec3 abs(vec3 v){return vec3{abs(v.x),abs(v.y),abs(v.z)};}
I_ float floor(float x){return __builtin_floorf(x);} I_ vec2 floor(vec2 v){return vec2{floor(v.x),floor(v.y)};} I_ vec3 floor(vec3 v){return vec3{floor(v.x),floor(v.y),floor(v.z)};}
I_ float fract(float x){return x-floor(x);} I_ vec3 fract(vec3 v){return v-floor(v);} I_ float mod(float a,float b){return a-b*floor(a/b);}
I_ float min(float a,float b){return a<b?a:b;} I_ float max(float a,float b){return a>b?a:b;}
I_ vec2 max(vec2 v,float b){return vec2{max(v.x,b),max(v.y,b)};} I_ vec3 max(vec3 v,float b){return vec3{max(v.x,b),max(v.y,b),max(v.z,b)};}
I_ vec2 min(vec2 a,vec2 b){return vec2{min(a.x,b.x),min(a.y,b.y)};}
I_ float clamp(float x,float a,float b){return min(max(x,a),b);} I_ vec2 clamp(vec2 x,vec2 a,vec2 b){return vec2{clamp(x.x,a.x,b.x),clamp(x.y,a.y,b.y)};}
I_ float mix(float a,float b,float t){return a+(b-a)*t;} I_ vec2 mix(vec2 a,vec2 b,float t){return a+(b-a)*t;} I_ vec3 mix(vec3 a,vec3 b,float t){return a+(b-a)*t;}
I_ float sign(float x){return x>0?1.f:x<0?-1.f:0.f;} I_ float step(float e,float x){return x<e?0.f:1.f;}
I_ float smoothstep(float a,float b,float x){float t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}
I_ float length(vec2 v){return sqrt(dot(v,v));} I_ float length(vec3 v){return sqrt(dot(v,v));}
I_ vec3 normalize(vec3 v){return v/max(length(v),1e-9f);}
I_ vec3 cross(vec3 a,vec3 b){return vec3{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static vec4 uA,uB;static int uItem;static float FAT=0;
struct Rec{int key;vec3 p,a,b;float d;int seg;};
static Rec RL[1024];static int RN=0;static bool REC=false;static int OCC[1024];static float SIDE=1;
I_ float MX(float x){return REC?x*SIDE:abs(x);}
static void rec(int site,vec3 p,vec3 a,vec3 b,float d,int seg){if(RN<1024)RL[RN++]=Rec{site*64+OCC[site]++,p,a,b,d,seg};}
I_ void TAG_(int site,vec3 p,float d){if(REC)rec(site,p,p,p,d,0);}
#include PRE
#define PR3(n,A,C) I_ float n##_ A{float d=n C;if(REC)rec(site,p,p,p,d,0);return d;}
PR3(sph,(int site,vec3 p,float r),(p,r)) PR3(ell,(int site,vec3 p,vec3 r),(p,r)) PR3(box,(int site,vec3 p,vec3 b,float r),(p,b,r))
PR3(cylY,(int site,vec3 p,float r,float h),(p,r,h)) PR3(cylX,(int site,vec3 p,float r,float h),(p,r,h)) PR3(cylZ,(int site,vec3 p,float r,float h),(p,r,h)) PR3(tor,(int site,vec3 p,float R0,float r),(p,R0,r))
I_ float rc_(int site,vec3 p,vec3 a,vec3 b,float r1,float r2){float d=rc(p,a,b,r1,r2);if(REC)rec(site,p,a,b,d,1);return d;}
I_ float cap_(int site,vec3 p,vec3 a,vec3 b,float r){float d=cap(p,a,b,r);if(REC)rec(site,p,a,b,d,1);return d;}
#include SRC
static vec3 grad(vec3 p,float e){vec3 g=mk3(0);const float s[4][3]={{1,-1,-1},{-1,-1,1},{-1,1,-1},{1,1,1}};for(auto&k:s){vec3 o=mk3(k[0],k[1],k[2])*e;g+=mk3(k[0],k[1],k[2])*map(p+o).x;}return g/(4*e);}
static void eval(vec3 p){RN=0;memset(OCC,0,sizeof OCC);REC=true;map(p);REC=false;}
static bool find(int key,Rec&r){for(int i=0;i<RN;i++)if(RL[i].key==key){r=RL[i];return true;}return false;}
static vec3 rotTo(vec3 u,vec3 v,vec3 x){float c=dot(u,v);if(c<-.9999f){vec3 a=normalize(abs(u.x)<.8f?cross(u,mk3(1,0,0)):cross(u,mk3(0,1,0)));return a*2*dot(a,x)-x;}vec3 k=cross(u,v);return x*c+cross(k,x)+k*(dot(k,x)/(1+c));}
}
using namespace G;
static void setp(const float*q){uA=mk4(q[0],q[1],q[2],q[3]);uB=mk4(q[4],q[5],q[6],q[7]);uItem=(int)q[8];pose();}
extern "C"{
// sparse sample of the field on a grid; cells far from the surface get a coarse value
void grid(const float*q,const float*o,float h,const int*n,float*out,float fat){setp(q);const int B=6;float R=B*h*1.7320508f*.5f;
 for(int z=0;z<n[2];z+=B)for(int y=0;y<n[1];y+=B)for(int x=0;x<n[0];x+=B){vec3 c=mk3(o[0]+(x+B*.5f)*h,o[1]+(y+B*.5f)*h,o[2]+(z+B*.5f)*h);float d=map(c).x-fat;bool far=abs(d)>R*1.35f+.012f;
  for(int k=z;k<z+B&&k<n[2];k++)for(int j=y;j<y+B&&j<n[1];j++)for(int i=x;i<x+B&&i<n[0];i++)out[(size_t(k)*n[1]+j)*n[0]+i]=far?d:map(mk3(o[0]+i*h,o[1]+j*h,o[2]+k*h)).x-fat;}}
// snap points on to the surface, moving at most lim
void snap(const float*q,float*P,int n,float lim,float fat,int it){setp(q);for(int i=0;i<n;i++){vec3 p=mk3(P[i*3],P[i*3+1],P[i*3+2]),s=p;for(int k=0;k<it;k++){float d=map(p).x-fat;vec3 g=grad(p,.002f);float l=dot(g,g);if(l<.02f)break;p-=g*(d/max(l,.15f));vec3 m=p-s;float L=length(m);if(L>lim)p=s+m*(lim/L);}P[i*3]=p.x;P[i*3+1]=p.y;P[i*3+2]=p.z;}}
// colour, gloss, glow, occlusion and fine normal at each point
void bake(const float*q,const float*P,const float*N,int n,float lim,float*out,float aor){setp(q);for(int i=0;i<n;i++){vec3 p=mk3(P[i*3],P[i*3+1],P[i*3+2]),s=p;vec2 h;for(int k=0;k<5;k++){h=map(p);vec3 g=grad(p,.0015f);float l=dot(g,g);if(l<.02f)break;p-=g*(h.x/max(l,.15f));vec3 m=p-s;float L=length(m);if(L>lim){p=s;break;}}
  h=map(p);vec3 nn=normalize(grad(p,.0014f)),ln=mk3(N[i*3],N[i*3+1],N[i*3+2]);if(dot(nn,ln)<.1f)nn=ln;vec3 c;float sp,em;mat(h.y,p,nn,c,sp,em);float ao=0;for(int k=1;k<=5;k++){float t=aor*k;ao+=(t-map(p+nn*t).x)/k;}ao=clamp(1-ao*.245f/aor,0,1);
  float*o=out+i*9;o[0]=c.x;o[1]=c.y;o[2]=c.z;o[3]=sp;o[4]=em;o[5]=ao;o[6]=nn.x;o[7]=nn.y;o[8]=nn.z;}}
// carry points from the bind pose q[0] through each following pose, by blending the motion of the primitives nearest to them
int carry(const float*Q,int nq,const float*P,int n,float k,float*out,int sub){
 struct W{int key;float w;int seg;vec3 x,g;};std::vector<std::vector<W>>w(n);setp(Q);int bad=0;
 for(int i=0;i<n;i++){vec3 p=mk3(P[i*3],P[i*3+1],P[i*3+2]);SIDE=p.x<0?-1:1;eval(p);float m=1e9;for(int j=0;j<RN;j++)m=min(m,abs(RL[j].d));float t=0;
  for(int j=0;j<RN;j++){Rec&r=RL[j];float a=exp(-(abs(r.d)-m)/k);if(a<.05f)continue;W v;v.key=r.key;v.w=a;v.seg=r.seg;v.x=r.p;if(r.seg){vec3 u=r.b-r.a;float L=length(u);u=u/max(L,1e-6f);float s=dot(r.p-r.a,u);v.x=r.p-r.a-u*s;v.g=u;v.seg=1;v.x=v.x;w[i].push_back(v);W e;e.key=-1;e.w=s;e.x=mk3(L);w[i].push_back(e);}else w[i].push_back(v);t+=a;}
  for(auto&v:w[i])if(v.key>=0)v.w/=t;}
 std::vector<float>cur(P,P+n*3);
 for(int f=0;f<nq;f++){for(int s=1;s<=(f?sub:1);s++){float q[9];const float*a=Q+(f?f-1:0)*9,*b=Q+f*9;for(int j=0;j<9;j++)q[j]=a[j]+(b[j]-a[j])*s/(f?sub:1);setp(q);
   for(int i=0;i<n;i++){SIDE=P[i*3]<0?-1:1;vec3 start=mk3(cur[i*3],cur[i*3+1],cur[i*3+2]),sum=mk3(0);float tw=0;auto&V=w[i];
    for(size_t j=0;j<V.size();j++){W v=V[j];if(v.key<0)continue;vec3 p=start;bool ok=false;for(int it=0;it<7;it++){eval(p);Rec r;if(!find(v.key,r))break;vec3 want;if(v.seg){vec3 u=r.b-r.a;float L=length(u);u=u/max(L,1e-6f);float sB=V[j+1].w,LB=V[j+1].x.x;float t=LB>1e-5f&&sB>0?(sB>LB?L+(sB-LB):sB*L/LB):sB;want=r.a+u*t+rotTo(v.g,u,v.x);}else want=v.x;
      vec3 e=want-r.p;if(dot(e,e)<1e-9f){ok=true;break;}const float h=.004f;vec3 c[3];bool g=true;for(int d=0;d<3;d++){vec3 o=mk3(d==0?h:0,d==1?h:0,d==2?h:0);eval(p+o);Rec r2;if(!find(v.key,r2)){g=false;break;}c[d]=(r2.p-r.p)/h;}if(!g)break;
      vec3 x=cross(c[1],c[2]);float det=dot(c[0],x);if(abs(det)<1e-6f)break;vec3 dl=mk3(dot(e,x),dot(e,cross(c[2],c[0])),dot(e,cross(c[0],c[1])))/det;float L=length(dl);if(L>.6f)dl=dl*(.6f/L);p+=dl;if(it==6)ok=L<.02f;}
     if(ok){sum+=p*v.w;tw+=v.w;}}
    if(tw>.02f){vec3 p=sum/tw;cur[i*3]=p.x;cur[i*3+1]=p.y;cur[i*3+2]=p.z;}else bad++;}}
  memcpy(out+size_t(f)*n*3,cur.data(),n*12);}
 return bad;}
void field(const float*q,const float*P,int n,float*out){setp(q);for(int i=0;i<n;i++){vec2 h=map(mk3(P[i*3],P[i*3+1],P[i*3+2]));out[i*2]=h.x;out[i*2+1]=h.y;}}
}
