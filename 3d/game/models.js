// 3D models: unpacks the meshes in models/*.js and draws them, many at a time, blending between animation frames.
"use strict";
const MD={},MSRC={};
function M3D(name,d){MSRC[name]=d;}
async function inflateRaw(b64){const s=atob(b64),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());}
async function unpackModel(name){
  const d=MSRC[name],raw=await inflateRaw(d.b),{nf,nu,nv,nt}=d;let o=0;
  const rd=n=>{const r=new Int32Array(n);for(let i=0;i<n;i++){const v=raw[o+i]|raw[o+n+i]<<8;r[i]=(v>>>1)^-(v&1);}o+=2*n;return r;};
  const F=[];for(let f=0;f<nf;f++){const a=rd(nu*3),p=new Float32Array(nu*3);for(let c=0;c<3;c++){let s=0;for(let i=0;i<nu;i++){s+=a[c*nu+i];p[i*3+c]=s;}}if(f)for(let i=0;i<nu*3;i++)p[i]+=F[0][i];F.push(p);}
  let s=0;const vm=rd(nv);for(let i=0;i<nv;i++)vm[i]=s+=vm[i];const q=rd(nv*2),vb=new Float32Array(nv*3);for(let c=0;c<2;c++){s=0;for(let i=0;i<nv;i++){s=(s+q[c*nv+i])&65535;vb[i*3+c]=s/65535;}}for(let i=0;i<nv;i++)vb[i*3+2]=vm[i];
  const t=rd(nt*3),ix=new Uint16Array(nt*3);s=0;for(let i=0;i<nt*3;i++){s=(s+t[i])&65535;ix[i]=s;}
  // positions and smooth normals of every frame, for a texture the vertex shader reads
  const W=1024,H=Math.ceil(nf*nu/W),tx=new Int16Array(W*H*4),nr=new Float32Array(nu*3),lo=d.lo,sc=d.q,R=new Float32Array([1e9,1e9,1e9,-1e9,-1e9,-1e9]);
  for(let f=0;f<nf;f++){const p=F[f];nr.fill(0);for(let i=0;i<nu;i++)for(let c=0;c<3;c++){const v=p[i*3+c]=lo[c]+p[i*3+c]*sc[c];if(v<R[c])R[c]=v;if(v>R[c+3])R[c+3]=v;}
    for(let i=0;i<nt*3;i+=3){const a=vm[ix[i]]*3,b=vm[ix[i+1]]*3,c=vm[ix[i+2]]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){nr[k]+=x;nr[k+1]+=y;nr[k+2]+=z;}}
    for(let i=0;i<nu;i++){let x=nr[i*3],y=nr[i*3+1],z=nr[i*3+2];const l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=l;y/=l;z/=l;if(z<0){const X=(1-Math.abs(y))*(x<0?-1:1);y=(1-Math.abs(x))*(y<0?-1:1);x=X;}
      const k=(f*nu+i)*4;tx[k]=Math.round(p[i*3]*4000);tx[k+1]=Math.round(p[i*3+1]*4000);tx[k+2]=Math.round(p[i*3+2]*4000);tx[k+3]=(Math.round(x*127)<<8)|(Math.round(y*127)&255);}}
  const img=async u=>{const im=new Image();im.src=u;await im.decode();return im;};const[a,n,m]=await Promise.all([img(d.a),img(d.n),img(d.m)]);
  const fi={};d.names.forEach((n,i)=>fi[n]=i);MSRC[name]=null;
  MD[name]={name,nf,nu,nt,vb,ix,tx,W,H,a,n,m,fi,bb:R,walk:d.names.filter(n=>/^w\d/.test(n)).length,N:0};}
function initModels(){const gl=GLR.gl;
  GLR.m3=GLR.mk(`layout(location=0)in vec3 aV;layout(location=1)in vec4 iP;layout(location=2)in vec4 iR;layout(location=3)in vec4 iF;layout(location=4)in vec4 iW;layout(location=5)in vec4 iC;uniform mat4 uM;uniform highp isampler2D uAn;uniform int uNu,uOne,uView;uniform vec3 uOrg;uniform mat3 uBas;uniform mat4 uWM;
out vec3 vP,vN,vO;out vec2 vU;out vec4 vC;out float vA;
void fr(float f,float w,inout vec3 p,inout vec3 n){int i=int(f+.5)*uNu+int(aV.z+.5);ivec4 t=texelFetch(uAn,ivec2(i&1023,i>>10),0);p+=vec3(t.xyz)/4000.*w;vec2 e=vec2(t.w>>8,(t.w<<24)>>24)/127.;vec3 q=vec3(e,1.-abs(e.x)-abs(e.y));if(q.z<0.)q.xy=(1.-abs(q.yx))*vec2(q.x<0.?-1.:1.,q.y<0.?-1.:1.);n+=normalize(q)*w;}
void main(){vec3 p=vec3(0),n=vec3(0);if(uOne==1)fr(iF.x,1.,p,n);else{fr(iF.x,iW.x,p,n);if(iW.y>0.)fr(iF.y,iW.y,p,n);if(iW.z>0.)fr(iF.z,iW.z,p,n);if(iW.w>0.)fr(iF.w,iW.w,p,n);}
 vO=p;p*=iP.w;float c=cos(iR.z),s=sin(iR.z);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);c=cos(iR.y);s=sin(iR.y);p.yz=vec2(p.y*c+p.z*s,p.z*c-p.y*s);n.yz=vec2(n.y*c+n.z*s,n.z*c-n.y*s);c=cos(iR.x);s=sin(iR.x);p.xz=vec2(p.x*c+p.z*s,p.z*c-p.x*s);n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s);p+=iP.xyz;
 vU=aV.xy;vC=iC;vA=iR.w;if(uView==1){vP=uOrg+uBas*p;vN=uBas*n;gl_Position=uWM*vec4(p,1);}else{vP=p;vN=n;gl_Position=uM*vec4(p,1);}}`,
  `${GLR.VOL}
uniform sampler2D uAlb,uNrm,uMsk;uniform vec3 uEye;uniform float uGain;uniform int uView;in vec3 vP,vN,vO;in vec2 vU;in vec4 vC;in float vA;out vec4 o;
float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}
void main(){vec3 a=texture(uAlb,vU).rgb;a*=a;vec3 q=texture(uNrm,vU).rgb,k=texture(uMsk,vU).rgb;
 vec3 ember=vec3(0);if(vC.a>0.){float n=h(floor(vO*55.))*.45+h(floor(vO*17.))*.55;if(n<vC.a)discard;ember=vec3(3.,.9,.15)*smoothstep(.16,0.,n-vC.a);}
 vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(uEye-vP);
 vec3 d1=dFdx(vP),d2=dFdy(vP);vec2 u1=dFdx(vU),u2=dFdy(vU);vec3 p2=cross(d2,N),p1=cross(N,d1),T=p2*u1.x+p1*u2.x,B=p2*u1.y+p1*u2.y;float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));vec2 t=q.xy*2.-1.;
 vec3 b=normalize(N*sqrt(max(1.-dot(t,t),.05))+(T*t.x+B*t.y)*im);
 vec3 c0=vol(vP+vec3(0,.12,0)),L=vol(vP+b*.55+vec3(0,.1,0));L=max(L+(L-vol(vP-b*.45+vec3(0,.1,0)))*.9,c0*.30);float up=.78+.30*b.y,face=.72+.42*max(dot(b,V),0.);L=L*up*face+c0*.18;
 vec3 D=dyn(vP,b,1.);float ao=q.z;L*=mix(ao,1.,.15);D*=mix(ao,1.,.45);L/=1.+.20*max(L.r,max(L.g,L.b));
 vec3 R=reflect(-V,b);float me=smoothstep(.62,.9,k.r);vec3 c=a*(L+D)*uGain*(1.-.55*me);if(me>0.){float e=smoothstep(-.35,.15,R.y)*.55+pow(max(R.y*.5+.5,0.),5.)*2.4+smoothstep(.12,.0,abs(R.y-.12))*.5;c+=me*a*(vol(vP+b*.3+R*1.2)*e+D*pow(max(dot(b,V),0.),2.)*.5)*ao*uGain;}float fr=pow(1.-max(dot(b,V),0.),4.);c+=(vol(vP+b*.3+R*1.5)+D*.35)*ao*(k.r*k.r*(.10+.55*fr)*(.35+a*2.2)+fr*.05);
 float em=k.g*1.4;if(k.b>.3)a=mix(a,mix(vec3(1.,.14,.01),vec3(1.,.78,.30),smoothstep(.25,.95,dot(N,V))),k.b);if(em>.2)c=mix(c,a*(1.2+1.6*em),smoothstep(.2,.5,em));
 c=c*vC.rgb+a*vA+vA*.05+ember;float d=uView==1?0.:length(uEye-vP);o=vec4(fogc(tone(c),mist(vP.y,d)*(em>.4?.4:1.)),1);}`);
  for(const n in MD)upModel(MD[n]);}
function upModel(m){const gl=GLR.gl;m.va=gl.createVertexArray();gl.bindVertexArray(m.va);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,m.vb,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);
  const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.ix,gl.STATIC_DRAW);m.ib=gl.createBuffer();m.id=new Float32Array(20*16);gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);for(let i=0;i<5;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,80,i*16);gl.vertexAttribDivisor(i+1,1);}gl.bindVertexArray(null);
  m.an=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,m.an);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16I,m.W,m.H,0,gl.RGBA_INTEGER,gl.SHORT,m.tx);for(const k of['MIN_FILTER','MAG_FILTER'])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl.NEAREST);
  const x=gl.getExtension('EXT_texture_filter_anisotropic');for(const k of['a','n','m']){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,m[k]);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);m['t'+k]=t;}
  m.vb=m.tx=m.a=m.n=m.m=null;}
const F0=[0,0,0,0],W1=[1,0,0,0];
// queue one copy for this frame. f and w are up to four frame numbers and their weights
function model(name,x,y,z,o={}){const m=MD[name];if(!m)return;if((m.N+1)*20>m.id.length){const d=new Float32Array(m.id.length*2);d.set(m.id);m.id=d;}const d=m.id,n=m.N++*20,f=o.f||F0,w=o.w||W1;
  d[n]=x;d[n+1]=y;d[n+2]=z;d[n+3]=o.k||1;d[n+4]=o.yaw||0;d[n+5]=o.pitch||0;d[n+6]=o.roll||0;d[n+7]=o.add||0;for(let i=0;i<4;i++){d[n+8+i]=f[i]||0;d[n+12+i]=w[i]||0;}d[n+16]=o.r??1;d[n+17]=o.g??1;d[n+18]=o.b??1;d[n+19]=o.dz||0;}
function drawModels(u,list){const gl=GLR.gl;for(const n in MD){const m=MD[n];if(!m.N||(list?!list.includes(n):n[1]==='_'))continue;gl.uniform1i(u.uNu,m.nu);gl.uniform1i(u.uOne,m.nf===1?1:0);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,m.an);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,m.ta);gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,m.tn);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,m.tm);
    gl.bindVertexArray(m.va);gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);gl.bufferData(gl.ARRAY_BUFFER,m.id.subarray(0,m.N*20),gl.DYNAMIC_DRAW);gl.drawElementsInstanced(gl.TRIANGLES,m.nt*3,gl.UNSIGNED_SHORT,0,m.N);GLR.tris+=m.nt*m.N;m.N=0;}}
