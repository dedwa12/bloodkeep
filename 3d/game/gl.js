// WebGL2 renderer: light volume, world, 3D models (models.js), particles and glows, post pass.
"use strict";
const GLR={};
function initGL(canvas){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return false;GLR.gl=gl;
  const VOL=`uniform highp sampler3D uVol;uniform vec3 uVo,uVs;uniform vec4 uDP[8];uniform vec3 uDC[8];uniform float uTime,uDawn,uMist;uniform vec4 uFog;
vec3 vol(vec3 p){return texture(uVol,(p-uVo)/uVs).rgb;}
vec3 dyn(vec3 p,vec3 n,float w){vec3 s=vec3(0);for(int i=0;i<8;i++){float r=uDP[i].w;if(r<=0.)continue;vec3 d=uDP[i].xyz-p;float q=dot(d,d)/(r*r);if(q>=1.)continue;float a=(1.-q);s+=uDC[i]*a*a*mix(1.,max(dot(normalize(d),n)*.75+.25,0.),w);}return s;}
vec3 tone(vec3 c){return 1.-exp(-c*1.42);}
vec3 fogc(vec3 c,float d){return mix(uFog.rgb,c,exp(-d*uFog.w));}
float mist(float y,float d){return d*(1.+uMist*exp(-max(y+.4,0.)*.75)*smoothstep(3.,22.,d));}`;
  const mk=(vs,fs)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h)+s.slice(0,200));gl.attachShader(p,h);}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a);}return{p,u};};
  GLR.mk=mk;GLR.VOL=VOL;
  GLR.world=mk(`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aT;uniform mat4 uM;uniform float uOff;out vec3 vP,vN,vT;void main(){vP=aP+vec3(0,uOff,0);vN=aN;vT=aT;gl_Position=uM*vec4(vP,1);}`,
  `${VOL}
uniform sampler2DArray uAlb,uNrm;uniform vec3 uEye;in vec3 vP,vN,vT;out vec4 o;
void main(){vec2 uv=vT.xy;float l=floor(vT.z+.5);bool liq=l==${T.blood}.||l==${T.water}.;if(liq)uv+=vec2(sin(uTime*.5+vP.z*1.3),cos(uTime*.4+vP.x*1.1))*.07+uTime*.012;
 vec4 a=texture(uAlb,vec3(uv,l)),nm=texture(uNrm,vec3(uv,l));vec3 N=normalize(vN),Tn=abs(N.y)>.5?vec3(1,0,0):normalize(cross(vec3(0,1,0),N)),B=abs(N.y)>.5?vec3(0,0,-1.*sign(N.y)):vec3(0,1,0);
 vec2 t=nm.xy*2.-1.;vec3 b=normalize(N+Tn*t.x+B*t.y);
 vec3 L=vol(vP+N*.34+(Tn*t.x+B*t.y)*.42);vec3 G=vol(vP+N*.3+b*.75)-vol(vP+N*.3-b*.1+N*.1);
 float fl=1.+.07*sin(uTime*9.+vP.x*.7+vP.z*.9)*sin(uTime*5.3+vP.z*.6);
 vec3 V=normalize(uEye-vP);float d=length(uEye-vP);
 L=max(L+G*.55,L*.35)*fl;L+=dyn(vP,b,1.);
 vec3 c=a.rgb*L;
 vec3 R=reflect(-V,b);c+=vol(vP+N*.3+R*1.7)*nm.a*(.05+.5*pow(1.-max(dot(b,V),0.),4.))*fl;
 vec3 e=a.rgb*a.a;if(l==${T.glassT}.||l==${T.glassB}.)e=mix(e*1.25,a.a*(a.rgb*.4+vec3(1.3,.85,.42)),uDawn);else if(l==${T.seal}.)e*=1.2+.5*sin(uTime*3.);
 if(a.a>.99&&nm.a<.01){vec2 q=vT.xy-.5;q.x*=.9;float r=length(q),w=atan(q.y,q.x);float s=sin(w*3.+r*16.-uTime*2.2)*.5+.5,s2=sin(w*5.-r*23.+uTime*3.1)*.5+.5;float k=smoothstep(.62,.05,r);e=a.rgb*(.12+k*(.35+.9*s*s2))+vec3(1.)*pow(max(1.-r*2.6,0.),3.)*(.55+.2*sin(uTime*4.));c*=0.;}
 c+=e;o=vec4(fogc(tone(c),mist(vP.y,d)),1);}`);
  GLR.spr=mk(`layout(location=0)in vec3 aP;layout(location=1)in vec3 aC;layout(location=2)in vec2 aU;layout(location=3)in vec4 aT;layout(location=4)in vec2 aF;uniform mat4 uM;uniform vec2 uAs;${VOL}
out vec2 vU;out vec4 vT;out vec2 vF;out vec3 vL,vW;void main(){vU=aU/uAs;vT=aT;vF=aF;vW=aP;vL=vol(aC)+dyn(aC,vec3(0,1,0),0.);gl_Position=uM*vec4(aP,1);}`,
  `${VOL}
uniform sampler2D uTex;uniform vec3 uEye;in vec2 vU;in vec4 vT;in vec2 vF;in vec3 vL,vW;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec4 a=vec4(1);float rr=0.;if(vU.x<0.){rr=dot(vU+vec2(2,0),vU+vec2(2,0));if(rr>1.)discard;}else a=texture(uTex,vU);if(a.a<.5)discard;vec3 c=a.rgb;c=c*c*.35+c*.75;bool em=a.a<.9;
 float dz=vT.a;vec3 ember=vec3(0);if(dz>0.){vec2 q=floor(vW.xz*0.+vU*vec2(textureSize(uTex,0))/2.);float n=h(q)*.55+h(floor(q/4.))*.45;if(n<dz)discard;ember=vec3(3.,.9,.15)*smoothstep(.16,.0,n-dz);}
 vec3 L=vL*1.25+.045;vec3 r=em||vF.x>.5?c*1.5*vT.rgb:c*L*vT.rgb;r*=1.15-.45*rr;r+=ember+c*vF.y;
 o=vec4(fogc(tone(r),mist(vW.y,length(uEye-vW))*(vF.x>.5||em?.4:1.)),1);}`);
  GLR.fx=mk(`layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;layout(location=2)in vec4 aC;uniform mat4 uM;out vec2 vU;out vec4 vC;out vec3 vP;void main(){vU=aU;vC=aC;vP=aP;gl_Position=uM*vec4(aP,1);}`,
  `${VOL}
uniform sampler2D uTex;uniform vec3 uEye;in vec2 vU;in vec4 vC;in vec3 vP;out vec4 o;void main(){float m=vU.x<-.5?clamp(-1.-vU.x,0.,1.)*vU.y:texture(uTex,vU).a;float f=exp(-length(uEye-vP)*uFog.w);
 if(vC.a>0.){vec3 L=vol(vP+vec3(0,.3,0))+dyn(vP,vec3(0,1,0),0.);o=vec4(tone(vC.rgb*L),1)*m*vC.a;}else o=vec4(vC.rgb*m*f,0);}`);
  GLR.sky=mk(`out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(q,1,1);}`,
  `in vec2 q;uniform vec3 uF,uR,uU;uniform vec2 uFov;uniform float uTime,uDawn;uniform int uSky;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.03)*.27+n(p*4.1)*.15+n(p*8.2)*.08;}
void main(){vec3 d=normalize(uF+uR*q.x*uFov.x+uU*q.y*uFov.y);vec3 M=normalize(vec3(-.30,.44,-.85));float y=max(d.y,0.);
 vec3 c=mix(vec3(.10,.055,.13),vec3(.012,.016,.045),pow(y,.45));float m=dot(d,M),r=acos(clamp(m,-1.,1.));
 c+=vec3(.55,.50,.62)*exp(-r*9.)*.6+vec3(.35,.12,.16)*exp(-r*3.)*.45;
 vec2 g=floor(vec2(atan(d.x,d.z)*90.,d.y*110.));float s=h(g);if(s>.988&&d.y>.05)c+=vec3(.75,.75,.9)*(s-.988)*70.*(.6+.4*sin(uTime*2.+s*900.));
 if(r<.125){vec3 u=normalize(cross(M,vec3(0,1,0))),v=cross(u,M);vec2 p=vec2(dot(d,u),dot(d,v))/.125;float cr=fb(p*3.+4.);c=mix(vec3(.95,.86,.76),vec3(.62,.46,.44),smoothstep(.4,.62,cr))*(1.05-.35*dot(p,p));}
 vec2 w=d.xz/(d.y+.18);float k=smoothstep(.45,.85,fb(w*1.3+uTime*.012));vec3 cl=mix(vec3(.04,.03,.065),vec3(.42,.30,.36),exp(-r*2.6));c=mix(c,cl,k*.85*smoothstep(0.,.12,d.y));
 if(uSky==1){c=c*vec3(.55,.8,1.15)+vec3(.004,.012,.022);float az=atan(d.x,d.z);for(int i=0;i<4;i++){float f=float(i),q=az*(3.2+f*1.7)+f*11.;float rg=.235-.052*f+(.085-.012*f)*(n(vec2(q,f))-.5)*2.+.022*(n(vec2(q*4.,f+9.))-.5)+(i==3?.012*n(vec2(q*22.,3.)):0.);float mk=smoothstep(rg+.004,rg-.004,d.y);vec3 rc=mix(vec3(.075,.095,.150),vec3(.016,.024,.036),f/3.);rc=mix(rc,vec3(.10,.125,.18),smoothstep(rg,rg-.16,d.y)*.7);c=mix(c,rc,mk);}}
 c=mix(c,mix(vec3(1.,.55,.25),vec3(.45,.35,.5),y),uDawn);o=vec4(c,1);}`);
  GLR.post=mk(`out vec2 q;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;q=p*.5+.5;gl_Position=vec4(p,0,1);}`,
  `in vec2 q;uniform sampler2D uTex;uniform vec2 uRes;uniform vec4 uTint;uniform float uGrit,uTime,uDawn;out vec4 o;
const int B[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
void main(){vec2 px=floor(q*uRes);vec3 c=texelFetch(uTex,ivec2(px),0).rgb;vec3 b=textureLod(uTex,q,3.).rgb*.45+textureLod(uTex,q,4.).rgb*.35+textureLod(uTex,q,5.5).rgb*.3;b=max(b-.22,0.);c+=b*b*vec3(1.5,1.1,1.)+b*.16;
 vec2 v=q-.5;c*=1.-dot(v,v)*.85;c=mix(c,uTint.rgb,uTint.a*(.35+1.8*dot(v,v)));c=mix(c,vec3(1.,.8,.5),uDawn*.12);
 float d=(float(B[(int(px.x)&3)+(int(px.y)&3)*4])+.5)/16.-.5;float n=uGrit;c=pow(max(c,0.),vec3(.88));c=floor(c*n+d*.95+.5)/n;o=vec4(c,1);}`);
  // textures
  const pt=paintTextures();const arr=(d)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,TS,TS,pt.N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D_ARRAY,e.TEXTURE_MAX_ANISOTROPY_EXT,4);return t;};
  GLR.alb=arr(pt.alb);GLR.nrm=arr(pt.nrm);
  const tex2=(src,f)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;};
  GLR.atlas=tex2(GLR.atlasImg,gl.NEAREST);GLR.fxt=tex2(paintFx(),gl.LINEAR);
  // geometry
  const vao=(stride,at,data)=>{const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);if(data)gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);let o=0;at.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,stride*4,o*4);o+=n;});return{a,b,n:data?data.length/stride:0};};
  GLR.vao=vao;glLevel();initModels();
  GLR.sv=vao(14,[3,3,2,4,2]);GLR.fv=vao(9,[3,2,4]);GLR.nov=gl.createVertexArray();
  GLR.resize=(w,h)=>{if(GLR.w===w&&GLR.h===h)return;GLR.w=w;GLR.h=h;if(GLR.fbo){gl.deleteFramebuffer(GLR.fbo);gl.deleteTexture(GLR.ct);gl.deleteRenderbuffer(GLR.db);gl.deleteRenderbuffer(GLR.cb);gl.deleteFramebuffer(GLR.ms);}
    GLR.ct=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,GLR.ct);gl.texStorage2D(gl.TEXTURE_2D,1+Math.floor(Math.log2(Math.max(w,h))),gl.RGBA8,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    GLR.fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,GLR.fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,GLR.ct,0);
    const ns=GLR.aa===0?0:Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),rb=f=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ns,f,w,h);return r;};
    GLR.ms=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,GLR.ms);GLR.cb=rb(gl.RGBA8);GLR.db=rb(gl.DEPTH_COMPONENT24);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,GLR.cb);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,GLR.db);};
  return true;}
function glLevel(){ // geometry and light volume of the level in play, made once each
  const gl=GLR.gl;if(!W.gl){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA16F,LV.nx,LV.ny,LV.nz,0,gl.RGBA,gl.FLOAT,LV.data);for(const[a,b]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['WRAP_R','CLAMP_TO_EDGE']])gl.texParameteri(gl.TEXTURE_3D,gl['TEXTURE_'+a],gl[b]);
    W.gl={vol:t,mesh:GLR.vao(9,[3,3,3],buildMesh(b=>!b.dyn))};for(const d of W.doors)d.mesh=GLR.vao(9,[3,3,3],buildMesh(b=>b===d.b,true));}
  GLR.vol=W.gl.vol;GLR.mesh=W.gl.mesh;}
const FXR={blob:[0,0],glow:[1,0],splat0:[2,0],splat1:[3,0],splat2:[0,1],hole:[1,1],scorch:[2,1],ring:[3,1],rune:[0,2],holy:[1,2],flash:[2,2]};
function paintFx(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const S=64;
  const cell=(n,f)=>{const im=x.createImageData(S,S);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const u=(i+.5)/S*2-1,v=(j+.5)/S*2-1,k=(j*S+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=Math.max(0,Math.min(1,f(u,v,Math.hypot(u,v),Math.atan2(v,u))))*255;}x.putImageData(im,FXR[n][0]*S,FXR[n][1]*S);};
  cell('blob',(u,v,r)=>.75*(1-sst(.3,.95,r)));cell('glow',(u,v,r)=>Math.pow(Math.max(0,1-r),2));
  for(let q=0;q<3;q++){const dr=[];for(let i=0;i<16;i++){const a=rnd()*6.28,d=rnd()*.75;dr.push([Math.cos(a)*d,Math.sin(a)*d,.04+rnd()*.13]);}cell('splat'+q,(u,v,r,a)=>{let m=r<.34+.13*Math.sin(a*5+q)+.09*Math.sin(a*9+q*2)?1:0;for(const d of dr)if(Math.hypot(u-d[0],v-d[1])<d[2])m=1;return m*.9;});}
  cell('hole',(u,v,r)=>r<.3?1:r<.6?.45:0);cell('scorch',(u,v,r,a)=>(1-sst(.2,.95,r+.12*Math.sin(a*7)+.1*tn(u*4+8,v*4+8,32)))*.9);
  cell('ring',(u,v,r)=>sst(.62,.86,r)*(1-sst(.88,1,r)));cell('rune',(u,v,r,a)=>Math.max(Math.abs(r-.92)<.05?1:0,Math.abs(r-.7)<.025?1:0,Math.abs(r-(.25+.3*Math.abs(Math.sin(a*2.5))))<.045?1:0,r<.92?.22:0));
  cell('holy',(u,v,r)=>Math.max(r<.95&&(Math.abs(u)<.09||Math.abs(v+.25)<.09)?1-r:0,Math.abs(r-.9)<.05?.8:0));cell('flash',(u,v,r,a)=>Math.max(0,1-r*(1.15+.55*Math.sin(a*7)+.3*Math.sin(a*4+1)))*(1-sst(.55,.98,r)));
  return x.getImageData(0,0,256,256);}
// ---- per-frame batches ----
const SB={d:new Float32Array(14*6*4200),n:0},FB={d:new Float32Array(9*6*2200),n:0};
function sv(B,...a){}
function pushQuad(P,cx,cy,cz,u0,v0,u1,v1,r,g,b,dz,em,add){if(SB.n+84>SB.d.length)return;const D=SB.d;let n=SB.n;const U=[u0,u1,u1,u0,u1,u0],V=[v1,v1,v0,v1,v0,v0],I=[0,1,2,0,2,3];for(let i=0;i<6;i++){const p=I[i]*3;D[n++]=P[p];D[n++]=P[p+1];D[n++]=P[p+2];D[n++]=cx;D[n++]=cy;D[n++]=cz;D[n++]=U[i];D[n++]=V[i];D[n++]=r;D[n++]=g;D[n++]=b;D[n++]=dz;D[n++]=em;D[n++]=add;}SB.n=n;}
const Q4=new Float32Array(12);
function dot3(x,y,z,s,r,g,b,em){const a=s*.5,rx=CAM.rx*a,rz=CAM.rz*a;Q4.set([x-rx,y-a,z-rz,x+rx,y-a,z+rz,x+rx,y+a,z+rz,x-rx,y+a,z-rz]);pushQuad(Q4,x,y,z,-3*ATLAS.w,-ATLAS.h,-ATLAS.w,ATLAS.h,r,g,b,0,em,0);}
function fxQuad(n,P,r,g,b,a){if(FB.n+54>FB.d.length)return;const c=FXR[n],u0=c?c[0]/4+.002:0,v0=c?c[1]/4+.002:0,u1=u0+.246,v1=v0+.246,U=[u0,u1,u1,u0,u1,u0],V=[v1,v1,v0,v1,v0,v0],I=[0,1,2,0,2,3],D=FB.d;let m=FB.n;for(let i=0;i<6;i++){const p=I[i]*3;D[m++]=P[p];D[m++]=P[p+1];D[m++]=P[p+2];D[m++]=U[i];D[m++]=V[i];D[m++]=r;D[m++]=g;D[m++]=b;D[m++]=a;}FB.n=m;}
function flat(n,x,y,z,s,r,g,b,a,rot=0){const c=Math.cos(rot)*s,q=Math.sin(rot)*s;fxQuad(n,[x-c-q,y,z-q+c,x+c-q,y,z+q+c,x+c+q,y,z+q-c,x-c+q,y,z-q-c],r,g,b,a);}
function glow(n,x,y,z,s,r,g,b){const rx=CAM.rx*s,rz=CAM.rz*s,ux=CAM.ux*s,uy=CAM.uy*s,uz=CAM.uz*s,o=.25,X=x-CAM.fx*o,Y=y-CAM.fy*o,Zz=z-CAM.fz*o;fxQuad(n,[X-rx-ux,Y-uy,Zz-rz-uz,X+rx-ux,Y-uy,Zz+rz-uz,X+rx+ux,Y+uy,Zz+rz+uz,X-rx+ux,Y+uy,Zz-rz+uz],r,g,b,0);}
function shaft(s,k){ // slanted beam from a window
  const L=6.5,dx=s.nx*L,dz=s.nz*L,dy=-Math.min(5,s.y+.6),tx=s.nz*.72,tz=-s.nx*.72,x=s.x+s.nx*.1,z=s.z+s.nz*.1;const D=FB.d;if(FB.n+108>D.length)return;let m=FB.n;
  for(const o of[-1,1]){const px=x+tx*o,pz=z+tz*o,v=[[0,s.y+s.h,1],[0,s.y+.2,1],[1,s.y+.2,0],[0,s.y+s.h,1],[1,s.y+.2,0],[1,s.y+s.h,0]];for(const q of v){D[m++]=px+dx*q[0];D[m++]=q[1]+dy*q[0];D[m++]=pz+dz*q[0];D[m++]=-1-q[2];D[m++]=1;D[m++]=lerp(s.c[0],1.7,G.dawn)*k;D[m++]=lerp(s.c[1],1.15,G.dawn)*k;D[m++]=lerp(s.c[2],.55,G.dawn)*k;D[m++]=0;}}FB.n=m;}
const CAM={x:0,y:0,z:0,yaw:0,pitch:0,roll:0,fov:1.25};
function camSetup(as){const cy=Math.cos(CAM.yaw),sy=Math.sin(CAM.yaw),cp=Math.cos(CAM.pitch),sp=Math.sin(CAM.pitch);const f=[sy*cp,sp,cy*cp];let r=[-cy,0,sy],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
  CAM.fx=f[0];CAM.fy=f[1];CAM.fz=f[2];CAM.rx=r[0];CAM.rz=r[2];CAM.ux=u[0];CAM.uy=u[1];CAM.uz=u[2];const cr=Math.cos(CAM.roll),sr=Math.sin(CAM.roll);const R=r.map((v,i)=>v*cr+u[i]*sr),U=u.map((v,i)=>v*cr-r[i]*sr);
  const t=Math.tan(CAM.fov/2),n=.06,F=120,X=1/(t*as),Y=1/t,a=(F+n)/(n-F),b=2*F*n/(n-F),d=(v)=>-(v[0]*CAM.x+v[1]*CAM.y+v[2]*CAM.z);const zz=-d(f);
  CAM.t=t;CAM.R=R;CAM.U=U;
  return new Float32Array([R[0]*X,U[0]*Y,-f[0]*a,f[0],R[1]*X,U[1]*Y,-f[1]*a,f[1],R[2]*X,U[2]*Y,-f[2]*a,f[2],d(R)*X,d(U)*Y,zz*a+b,-zz]);}
function drawFrame(S){const gl=GLR.gl,cw=gl.canvas.width,ch=gl.canvas.height;const as=GLR.w/GLR.h,M=S.M;
  GLR.tris=0;gl.bindFramebuffer(gl.FRAMEBUFFER,GLR.ms);gl.viewport(0,0,GLR.w,GLR.h);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
  gl.useProgram(GLR.sky.p);let u=GLR.sky.u;gl.uniform3f(u.uF,CAM.fx,CAM.fy,CAM.fz);gl.uniform3fv(u.uR,CAM.R);gl.uniform3fv(u.uU,CAM.U);gl.uniform2f(u.uFov,CAM.t*as,CAM.t);gl.uniform1f(u.uTime,S.time);gl.uniform1f(u.uDawn,S.dawn);gl.uniform1i(u.uSky,W.env.sky);gl.bindVertexArray(GLR.nov);gl.drawArrays(gl.TRIANGLES,0,3);
  const bind=(P,M)=>{gl.useProgram(P.p);const u=P.u;gl.uniformMatrix4fv(u.uM,false,M);gl.uniform1i(u.uVol,0);gl.uniform3f(u.uVo,0,LV.y0,0);gl.uniform3f(u.uVs,GW*C,LV.ny*LV.dy,GH*C);gl.uniform4fv(u.uDP,S.dp);gl.uniform3fv(u.uDC,S.dc);gl.uniform1f(u.uTime,S.time);gl.uniform1f(u.uDawn,S.dawn);gl.uniform3f(u.uEye,CAM.x,CAM.y,CAM.z);gl.uniform4fv(u.uFog,W.env.fog);gl.uniform1f(u.uMist,W.env.mist);return u;};
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,GLR.vol);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,GLR.alb);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D_ARRAY,GLR.nrm);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,GLR.atlas);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,GLR.fxt);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);u=bind(GLR.world,M);gl.uniform1i(u.uAlb,1);gl.uniform1i(u.uNrm,2);gl.uniform1f(u.uOff,0);gl.bindVertexArray(GLR.mesh.a);gl.drawArrays(gl.TRIANGLES,0,GLR.mesh.n);
  for(const d of W.doors){if(d.open>.995)continue;gl.uniform1f(u.uOff,d.b.off);gl.bindVertexArray(d.mesh.a);gl.drawArrays(gl.TRIANGLES,0,d.mesh.n);}
  u=bind(GLR.m3,M);gl.uniform1i(u.uAn,6);gl.uniform1i(u.uAlb,7);gl.uniform1i(u.uNrm,8);gl.uniform1i(u.uMsk,9);gl.uniform1f(u.uGain,1.32);gl.uniform1i(u.uView,0);drawModels(u);
  gl.disable(gl.CULL_FACE);
  u=bind(GLR.spr,M);gl.uniform1i(u.uTex,3);gl.uniform2f(u.uAs,ATLAS.w,ATLAS.h);gl.bindVertexArray(GLR.sv.a);gl.bindBuffer(gl.ARRAY_BUFFER,GLR.sv.b);gl.bufferData(gl.ARRAY_BUFFER,SB.d.subarray(0,SB.n),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,SB.n/14);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);const f=bind(GLR.fx,M);gl.uniform1i(f.uTex,4);gl.bindVertexArray(GLR.fv.a);gl.bindBuffer(gl.ARRAY_BUFFER,GLR.fv.b);gl.bufferData(gl.ARRAY_BUFFER,FB.d.subarray(0,FB.n),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,FB.n/9);
  gl.depthMask(true);gl.disable(gl.BLEND);
  if(S.held){ // the weapon in the hand has its own lens and always sits on top
    gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.CULL_FACE);u=bind(GLR.m3,M);gl.uniform1i(u.uAn,6);gl.uniform1i(u.uAlb,7);gl.uniform1i(u.uNrm,8);gl.uniform1i(u.uMsk,9);gl.uniform1f(u.uGain,.85);gl.uniform1i(u.uView,1);const n=.05,F=6,a=(F+n)/(n-F),b=2*F*n/(n-F);
    gl.uniformMatrix4fv(u.uWM,false,[2/as,0,0,0,0,2,0,0,0,-.12,a,-1,0,0,b,0]);gl.uniform3f(u.uOrg,CAM.x,CAM.y,CAM.z);const r=CAM.R,q=CAM.U;gl.uniformMatrix3fv(u.uBas,false,[r[0],r[1],r[2],q[0],q[1],q[2],-CAM.fx,-CAM.fy,-CAM.fz]);drawModels(u,[S.held]);gl.disable(gl.CULL_FACE);}
  gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,GLR.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,GLR.fbo);gl.blitFramebuffer(0,0,GLR.w,GLR.h,0,0,GLR.w,GLR.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,GLR.ct);gl.generateMipmap(gl.TEXTURE_2D);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cw,ch);gl.useProgram(GLR.post.p);u=GLR.post.u;gl.uniform1i(u.uTex,5);gl.uniform2f(u.uRes,GLR.w,GLR.h);gl.uniform4fv(u.uTint,S.tint);gl.uniform1f(u.uGrit,S.grit);gl.uniform1f(u.uTime,S.time);gl.uniform1f(u.uDawn,S.dawn);gl.bindVertexArray(GLR.nov);gl.drawArrays(gl.TRIANGLES,0,3);
}
