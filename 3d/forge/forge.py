# Distance field -> polygon mesh, UVs, baked textures and animation frames.
import ctypes,numpy as np,os,sys,time,json
from skimage.measure import marching_cubes
import fast_simplification,xatlas
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__))
F=np.float32
def ptr(a): return a.ctypes.data_as(ctypes.c_void_p)
class Lib:
    def __init__(s,name): s.l=ctypes.CDLL(f'{here}/build/{name}.so')
    def grid(s,q,o,h,n,fat=0.):
        q=np.array(q,F);o=np.array(o,F);n=np.array(n,np.int32);out=np.empty((n[2],n[1],n[0]),F)
        s.l.grid(ptr(q),ptr(o),ctypes.c_float(h),ptr(n),ptr(out),ctypes.c_float(fat));return out
    def snap(s,q,P,lim,fat=0.,it=5):
        q=np.array(q,F);P=np.ascontiguousarray(P,F).copy();s.l.snap(ptr(q),ptr(P),len(P),ctypes.c_float(lim),ctypes.c_float(fat),it);return P
    def bake(s,q,P,N,lim,aor):
        q=np.array(q,F);P=np.ascontiguousarray(P,F);N=np.ascontiguousarray(N,F);o=np.empty((len(P),9),F);s.l.bake(ptr(q),ptr(P),ptr(N),len(P),ctypes.c_float(lim),ptr(o),ctypes.c_float(aor));return o
    def carry(s,Q,P,k,sub=2):
        Q=np.array(Q,F);P=np.ascontiguousarray(P,F);o=np.empty((len(Q),len(P),3),F);b=s.l.carry(ptr(Q),len(Q),ptr(P),len(P),ctypes.c_float(k),ptr(o),sub);return o,b
def normals(V,T):
    fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);N=np.zeros_like(V)
    for i in range(3): np.add.at(N,T[:,i],fn)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def warp(V,ws,inv=False):
    for c,R,s in (ws[::-1] if inv else ws):
        d=V-c;r=np.linalg.norm(d,axis=1,keepdims=True);
        if not inv: r2=np.where(r<R,r*s,r+(s-1)*R)
        else: r2=np.where(r<R*s,r/s,r-(s-1)*R)
        V=c+d*r2/np.maximum(r,1e-9)
    return V
def components(V,T):
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    n=len(V);e=np.concatenate([T[:,[0,1]],T[:,[1,2]]]);return connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),directed=False)[1]
def raster(UV,T,S):
    # which triangle and barycentrics cover each texel
    tri=-np.ones((S,S),np.int32);bar=np.zeros((S,S,3),F);P=UV*S
    for i,t in enumerate(T):
        a,b,c=P[t];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)-1).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)+1).astype(int)
        x0=max(x0,0);y0=max(y0,0);x1=min(x1,S);y1=min(y1,S)
        if x1<=x0 or y1<=y0: continue
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        v=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;u=1-v-w
        L=max(np.linalg.norm(b-a),np.linalg.norm(c-b),np.linalg.norm(a-c));e=-.75*L/abs(d);m=(u>=e)&(v>=e)&(w>=e);ins=(u>=0)&(v>=0)&(w>=0)
        s=tri[y0:y1,x0:x1];m&=(s<0)|ins;s[m]=i;bb=np.stack([u,v,w],-1);bb=np.clip(bb,0,1);bb/=bb.sum(-1,keepdims=True);bar[y0:y1,x0:x1][m]=bb[m]
    return tri,bar
def dilate(I,m,n=6):
    I=I.copy();m=m.copy()
    for _ in range(n):
        s=np.zeros_like(I);c=np.zeros(m.shape,F)
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0)): s+=np.roll(I*m[...,None],(dy,dx),(0,1));c+=np.roll(m,(dy,dx),(0,1))
        f=(~m)&(c>0);I[f]=s[f]/c[f][:,None];m|=f
    return I
def make(name,src,bind,poses,tris,h=.01,box=None,warps=[],tex=1024,k=.02,fat=0.,snap=.03,item=0,lod=0,minpart=30,aor=.035,sub=3,log=print):
    t0=time.time();L=Lib(src);Q=lambda q:list(q[0])+list(q[1])+[item];q=Q(bind)
    if box is None:
        n=np.array([72,72,72]);o=np.array([-3.6,-.6,-3.6]);g=L.grid(q,o,.1,n);z,y,x=np.where(g<.12);lo=o+.1*np.array([x.min(),y.min(),z.min()])-.12;hi=o+.1*np.array([x.max(),y.max(),z.max()])+.12
    else: lo,hi=np.array(box[0],float),np.array(box[1],float)
    n=np.ceil((hi-lo)/h).astype(int)+1;g=L.grid(q,lo,h,n,fat)
    V,T,_,_=marching_cubes(np.pad(g,1,constant_values=1.),0.);V=(V[:,::-1]-1)*h+lo;T=T.astype(np.int64)
    vol=np.einsum('ij,ij->i',V[T[:,0]],np.cross(V[T[:,1]],V[T[:,2]])).sum()
    if vol<0: T=T[:,::-1]
    c=components(V,T);cnt=np.bincount(c[T[:,0]],minlength=c.max()+1);keep=cnt[c[T[:,0]]]>=minpart;T=T[keep];u,i=np.unique(T,return_inverse=True);V=V[u];T=i.reshape(-1,3);full=len(T);t1=time.time()
    V=V.astype(np.float64);W=warp(V,warps)
    def simp(n):
        a,b=W.astype(F),T.astype(np.int32)
        for g in(3.,6.,9.,12.):
            if len(b)<=n*1.1: break
            a,b=fast_simplification.simplify(a,b,target_count=n,agg=g)
        return a,b.astype(np.int64)
    S,ST=simp(tris);P=warp(S.astype(np.float64),warps,True).astype(F);P=L.snap(q,P,h*1.2,fat)
    a=np.linalg.norm(np.cross(P[ST[:,1]]-P[ST[:,0]],P[ST[:,2]]-P[ST[:,0]]),axis=1);ST=ST[a>1e-10];t2=time.time()
    # texture coordinates on the warped shape, so faces get more texels
    at=xatlas.Atlas();at.add_mesh(warp(P.astype(np.float64),warps).astype(F),ST.astype(np.uint32));co=xatlas.ChartOptions();co.max_iterations=1;co.normal_deviation_weight=1.;co.max_cost=4.;po=xatlas.PackOptions();po.resolution=tex;po.padding=3;po.bilinear=True;at.generate(co,po)
    vm,ti,uv=at[0];ti=ti.astype(np.int64);uv=uv.astype(F)
    if at.atlas_count>1: # did not fit: pack again without a fixed scale
        at=xatlas.Atlas();at.add_mesh(warp(P.astype(np.float64),warps).astype(F),ST.astype(np.uint32));po=xatlas.PackOptions();po.padding=3;at.generate(co,po);vm,ti,uv=at[0];ti=ti.astype(np.int64);uv=uv.astype(F)
    t3=time.time();N=normals(P.astype(np.float64),ST)
    tri,bar=raster(uv,ti,tex);m=tri>=0;tt=ti[tri[m]];b=bar[m];vi=vm[tt];bp=np.einsum('ij,ijk->ik',b,P[vi]);bn=np.einsum('ij,ijk->ik',b,N[vi]);bn/=np.maximum(np.linalg.norm(bn,axis=1,keepdims=True),1e-9)
    R=L.bake(q,bp,bn,h*2.5+.01,aor)
    p0,p1,p2=(P[vm[ti[:,i]]].astype(np.float64) for i in range(3));u0,u1,u2=(uv[ti[:,i]].astype(np.float64) for i in range(3));e1,e2=p1-p0,p2-p0;d1,d2=u1-u0,u2-u0;fn=np.cross(e1,e2)
    e2p=np.cross(e2,fn);e1p=np.cross(fn,e1);Tg=(e2p*d1[:,:1]+e1p*d2[:,:1]);Bg=(e2p*d1[:,1:]+e1p*d2[:,1:]);s=1/np.sqrt(np.maximum(np.maximum((Tg**2).sum(1),(Bg**2).sum(1)),1e-30))[:,None];Tg*=s;Bg*=s
    tg,bg=Tg[tri[m]],Bg[tri[m]];tg-=bn*(tg*bn).sum(1,keepdims=True);bg-=bn*(bg*bn).sum(1,keepdims=True)
    nh=R[:,6:9];gz=np.maximum((nh*bn).sum(1),.15);nt=np.stack([(nh*tg).sum(1)/np.maximum((tg**2).sum(1),1e-6)/gz,(nh*bg).sum(1)/np.maximum((bg**2).sum(1),1e-6)/gz],1)
    l=np.sqrt(1+(nt**2).sum(1,keepdims=True));nt=np.clip(nt/l,-.95,.95)
    A=np.zeros((tex,tex,3),F);A[m]=np.clip(R[:,:3],0,1)**(1/2.2);B=np.zeros((tex,tex,3),F);B[m]=np.concatenate([nt*.5+.5,R[:,5:6]],1);M=np.zeros((tex,tex,3),F);M[m]=np.stack([np.where(R[:,3]>1.5,0,np.clip(R[:,3],0,1)),np.clip(R[:,4]/1.4,0,1),(R[:,3]>1.5).astype(F)],1)
    A,B,M=(dilate(I,m,8) for I in(A,B,M));mean=A[m].mean(0);A[~dilate(m[...,None].astype(F),m,8)[...,0].astype(bool)]=mean
    B[(B==0).all(-1)]=(.5,.5,1);t4=time.time()
    # animation
    fr=[P];names=['bind'];chains=poses;bad=0
    if poses:
        fr=[];names=[]
        for ch in chains: # each chain starts from the bind pose and walks through its poses in order
            o,bb=L.carry([q]+[Q(p[1]) for p in ch],P,k,sub);bad+=bb
            for p,f in zip(ch,o[1:]):
                if p[0] is None: continue
                g_=L.snap(Q(p[1]),f,snap,fat,4) if snap else f
                # keep the correction smooth, so thin parts do not crumple
                d=g_-f;E=np.concatenate([ST[:,[0,1]],ST[:,[1,2]],ST[:,[2,0]]]);
                for _ in range(2):
                    a_=np.zeros_like(d);c_=np.zeros((len(d),1),F);np.add.at(a_,E[:,0],d[E[:,1]]);np.add.at(c_,E[:,0],1);d=d*.4+.6*a_/np.maximum(c_,1)
                g_=f+d
                if p[0][0]=='d' and p[0][1:].isdigit(): g_[:,1]-=np.quantile(g_[:,1],.002)*min(1,float(p[1][0][3])*1.2) # the fallen lie on the ground
                fr.append(g_);names.append(p[0])
    fr=np.stack(fr).astype(F)
    lods=[ti]
    out=dict(frames=fr,names=np.array(names),vm=vm.astype(np.uint32),uv=uv,tri=ti.astype(np.uint32))
    np.savez_compressed(f'{here}/out/{name}.npz',**out)
    for I,sfx in((A,'a'),(B,'n'),(M,'m')): Image.fromarray((np.clip(I,0,1)*255+.5).astype(np.uint8)).save(f'{here}/out/{name}_{sfx}.png')
    log(f'{name}: {full} -> {len(ti)} tris, {len(P)} verts ({len(vm)} with seams), {len(names)} frames, fill {m.mean():.2f}, bad {bad}, bounds {np.round(P.min(0),2)} {np.round(P.max(0),2)}; mesh {t1-t0:.0f}s simp {t2-t1:.0f}s uv {t3-t2:.0f}s bake {t4-t3:.0f}s anim {time.time()-t4:.0f}s',flush=True)
