# out/<name>.npz + textures -> game/models/<name>.js
import numpy as np,sys,os,json,base64,zlib,io
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__));dst=f'{here}/../game/models';os.makedirs(dst,exist_ok=True)
def split(a): a=a.astype(np.uint16).ravel();return (a&255).astype(np.uint8).tobytes()+(a>>8).astype(np.uint8).tobytes()
def zz(a): a=((a.astype(np.int64)+32768)%65536)-32768;return ((a<<1)^(a>>15))&65535
def pack(name,ts=None,q=84):
    d=np.load(f'{here}/out/{name}.npz');fr=d['frames'];nf,nu,_=fr.shape;vm=d['vm'];tri=d['tri'];uv=d['uv']
    lo=fr.reshape(-1,3).min(0);ext=np.maximum(fr.reshape(-1,3).max(0)-lo,1e-4);steps=np.maximum(ext/.0006,64).round().clip(64,65535);P=((fr-lo)/ext*steps).round().astype(np.int64)
    # order vertices by first use, so neighbours sit together and deltas stay small
    seq=tri.ravel();_,first=np.unique(seq,return_index=True);order=seq[np.sort(first)];rm=np.zeros(len(vm),np.int64);rm[order]=np.arange(len(order));tri=rm[tri];vm=vm[order];uv=uv[order]
    _,first=np.unique(vm,return_index=True);uo=vm[np.sort(first)];um=np.zeros(nu,np.int64);um[uo]=np.arange(len(uo));vm=um[vm];P=P[:,uo];nu=len(uo);nv=len(vm)
    b=b''
    for f in range(nf):
        a=P[f]-(P[0] if f else 0);a=np.diff(a,axis=0,prepend=0);b+=split(zz(a.T))
    b+=split(zz(np.diff(vm,prepend=0)))+split(zz(np.diff((uv*65535).round().astype(np.int64),axis=0,prepend=0).T))+split(zz(np.diff(tri.ravel(),prepend=0)))
    c=zlib.compressobj(9,zlib.DEFLATED,-15);z=c.compress(b)+c.flush()
    im={}
    for s in 'anm':
        I=Image.open(f'{here}/out/{name}_{s}.png');w=I.width if ts is None else ts
        if s=='m': w//=2
        if w!=I.width: I=I.resize((w,w),Image.LANCZOS)
        o=io.BytesIO();I.save(o,'WEBP',quality={'a':q,'n':q+4,'m':70}[s],method=4);im[s]='data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
    j=dict(nf=nf,nu=nu,nv=nv,nt=len(tri),names=[str(x) for x in d['names']],lo=[round(float(x),5) for x in lo],q=[float(e/s) for e,s in zip(ext,steps)],b=base64.b64encode(z).decode(),**im)
    s=f'M3D({json.dumps(name)},{json.dumps(j,separators=(",",":"))});\n';open(f'{dst}/{name}.js','w').write(s);print(name,len(s)//1024,'KB geo',len(z)//1024,{k:len(v)*3//4096 for k,v in im.items()},flush=True)
if __name__=='__main__':
    for n in sys.argv[1:]: pack(n)
