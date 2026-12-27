# python3 props.py [names]   weapons in the hand, pickups, scenery and shots
from forge import *;from multiprocessing import Pool
Z=[0,0,0,0]
K=lambda *v:[[(f'k{i}',([x,0,0,0],Z)) for i,x in enumerate(v)]]
FL=K(0,.25,.5,.75)
def it(i,tris=1800,h=.005,tex=256,poses=[],A=0,src='items',**k): return dict(src=src,item=i,bind=([A,0,0,0],Z),poses=poses,tris=tris,h=h,tex=tex,**k)
WB=((-.62,-.72,-1.42),(.62,.16,.12))
def wp(i,bind,poses,tris=15000): return dict(src='weapon',item=i,bind=(bind,Z),poses=[[(n,(a,Z)) for n,a in poses]],tris=tris,h=.0038,tex=1024,box=WB,k=.006,snap=.006,sub=6,aor=.012,minpart=20)
C=dict(
 w_stake=wp(0,[0,0,0,0],[('k0',[0,0,0,0]),('k1',[0,1,0,0]),('k2',[1,0,0,0])],9000),
 w_rev=wp(1,[0,0,0,0],[('k0',[0,0,0,0]),('k1',[.45,0,0,0]),('k2',[1,0,0,0])]),
 w_sg=wp(2,[0,0,0,0],[('k0',[0,0,0,0]),('k1',[1,0,0,0])],17000),
 w_sgo=wp(2,[0,.6,0,0],[('k0',[0,.32,0,0]),('k1',[0,.6,0,0]),('k2',[0,1,0,0])],17000),
 w_xb=wp(3,[0,0,0,0],[('k0',[0,0,0,0]),('k1',[.49,0,0,0])],18000),
 w_xbo=wp(3,[1,0,0,0],[('k0',[1,0,0,0]),('k1',[.51,0,0,0])],18000),
 bullets=it(0,3000),shells=it(1,2600),stakes=it(2,2200),vial=it(3,1800),garlic=it(4,1200),flask=it(5,2000),armor=it(6,5000),skey=it(7,1600),rkey=it(8,1600),shotgun=it(9,1800),crossbow=it(10,2200),relic=it(19,3000),
 keg=it(12,2400,h=.009,tex=512),skulls=it(14,4000,h=.009,tex=512),ash=it(15,900,h=.012),bolt=it(18,240,h=.007,tex=128),
 cand=it(11,3000,h=.009,poses=FL,tex=512),chand=it(13,5200,h=.011,poses=FL,tex=512,sub=2),torch=it(17,1800,h=.007,poses=FL),
 tree=it(16,3600,h=.02,tex=512,aor=.06),
 pine0=it(0,5200,h=.03,tex=512,src='hollow',aor=.12),pine1=it(0,5200,h=.03,tex=512,src='hollow',A=1,aor=.12),pine2=it(0,5200,h=.03,tex=512,src='hollow',A=2,aor=.12),
 oak0=it(1,6000,h=.022,tex=512,src='hollow',aor=.06),oak1=it(1,6000,h=.022,tex=512,src='hollow',A=1,aor=.06),
 corn0=it(2,1500,h=.01,src='hollow',fat=.004,minpart=60),corn1=it(2,1500,h=.01,src='hollow',A=1,fat=.004,minpart=60),corn2=it(2,1500,h=.01,src='hollow',A=2,fat=.004,minpart=60),
 fern0=it(3,1300,h=.008,src='hollow',fat=.003),fern1=it(3,1300,h=.008,src='hollow',A=1,fat=.003),
 scare=it(4,6000,h=.011,tex=512,src='hollow'),lant=it(5,2600,h=.007,src='hollow',poses=[[('k0',([0,0,0,0],Z)),('k1',([.25,0,0,0],Z))]]),
 tnt=it(6,3000,src='hollow'),mkey=it(7,1500,src='hollow'),chief=it(8,12000,h=.0085,tex=1024,src='hollow',poses=FL,warps=[(np.array([0,1.75,.05]),.2,2.)]),
 truck=it(9,9000,h=.02,tex=1024,src='hollow',aor=.06),still=it(10,4000,h=.012,tex=512,src='hollow'),stump=it(11,900,h=.01,src='hollow'),
 rock=it(0,400,h=.01,src='fx',tex=128),blood=it(1,900,h=.007,src='fx',tex=128,poses=K(0)),acid=it(2,900,h=.007,src='fx',tex=128),wave=it(3,700,h=.008,src='fx',tex=128),dust=it(4,900,h=.006,src='fx',tex=128),
)
for n,t in(('pine0',1300),('pine1',1300),('pine2',1300),('oak0',1700),('oak1',1700),('corn0',420),('corn1',420),('corn2',420)): C[n+'_far']=dict(C[n],tris=t,tex=256) # drawn beyond 20 m
def run(n):
    try: make(n,**C[n]);import pack;pack.pack(n,q=80)
    except Exception as e: import traceback;print(n,traceback.format_exc(),flush=True)
if __name__=='__main__':
    with Pool(4) as p: p.map(run,sys.argv[1:] or sorted(C,key=lambda n:-C[n]['tris']),chunksize=1)
