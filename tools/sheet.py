# Contact sheet of rendered frames: python3 sheet.py out.png frame frame ...
import sys,json,numpy as np
from PIL import Image
J=json.load(open('jobs.json'));F={f['n']:f for v in J.values() for f in v['frames']};S=int(sys.argv[2]);ims=[]
for n in sys.argv[3:]:
    f=F[n];a=np.fromfile(f"raw/{n}.bin",np.uint8).reshape(f['h']*S,f['w']*S,4)[::-1].copy();bg=np.full(a.shape[:2]+(3,),(58,62,84),np.uint8);k=a[...,3]>0;bg[k]=a[k][:,:3];ims.append(bg)
H=max(i.shape[0] for i in ims);cols=int(np.ceil(len(ims)/2)) if len(ims)>5 else len(ims);W=max(i.shape[1] for i in ims);rows=-(-len(ims)//cols);o=np.zeros((H*rows,W*cols,3),np.uint8)
for i,m in enumerate(ims):r,c=divmod(i,cols);o[r*H:r*H+m.shape[0],c*W:c*W+m.shape[1]]=m
Image.fromarray(o).save(sys.argv[1])
