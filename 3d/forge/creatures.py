# python3 creatures.py [names]   builds the animated creatures
from forge import *;from multiprocessing import Pool
Z=[0,0,0,0];c=lambda *a:np.array(a,float)
walk=lambda B=(lambda t:Z):[(f'w{i}',([i/8,0,0,0],B(i/8))) for i in range(8)]
atk=[('a0',([0,.5,0,0],Z)),('am',([0,.75,0,0],Z)),('a1',([0,1,0,0],Z))]
D=lambda *v:[('p',([0,0,1,0],Z))]+[(f'd{i}',([0,0,a,b],Z)) for i,(a,b) in enumerate(v)]
D4=D((.6,.25),(.4,.55),(.2,.8),(0,1))
C=dict(
 ghoul=dict(src='ghoul',bind=([.12,.25,.6,0],Z),poses=[walk(),atk,D4],tris=9000,h=.009,warps=[(c(.06,1.55,.25),.22,2.)]),
 acolyte=dict(src='acolyte',bind=([0,0,1,0],Z),poses=[walk(),atk,D4],tris=9000,h=.009,warps=[(c(0,1.58,-.05),.2,2.)]),
 bat=dict(src='bat',bind=([0,0,0,0],Z),poses=[walk(),[('a0',([.25,1,0,0],Z)),('p',([.6,1,0,0],Z)),('d0',([.7,0,0,.5],Z)),('d1',([.7,0,0,1],Z))]],tris=3600,h=.005,warps=[(c(0,.77,.1),.16,1.7)],tex=512,sub=12),
 knight=dict(src='knight',bind=([0,0,1,0],Z),poses=[walk(),atk,D4],tris=13000,sub=10,h=.01,warps=[(c(0,1.98,-.17),.28,1.6)]),
 drac=dict(src='dracula',bind=([0,0,0,0],[1,0,0,0]),poses=[[(None,([0,0,0,0],[.5,.3,0,0]))]+walk(lambda t:[0,.6,0,0])+[(None,([1,0,0,0],[0,0,0,0])),('a0',([1,.5,0,0],Z)),('am',([1,.75,0,0],Z)),('a1',([1,1,0,0],Z))],[('o',([0,0,0,0],[1,0,0,0])),('o1',([.3,0,0,0],[1,0,0,0]))],[(None,([0,0,.5,0],[.5,0,0,0])),('p',([0,0,1,0],Z)),(None,([0,0,.7,.25],Z)),('d0',([0,0,.5,.5],Z)),('d1',([0,0,0,1],Z))]],tris=16000,h=.009,warps=[(c(0,1.88,.06),.2,2.4)]),
 beast=dict(src='beast',bind=([0,0,1,0],Z),poses=[walk(lambda t:[np.sin(t*2*np.pi),0,0,0]),atk+[('r',([0,0,0,0],[1,1,0,0]))],[('p',([0,0,1,0],Z)),('d0',([0,0,.7,.4],Z)),('d1',([0,0,.3,1],Z))]],tris=18000,h=.0125,warps=[(c(.1,2.62,0),.4,1.9)]),
 tailypo=dict(src='tailypo',bind=([0,0,0,0],Z),poses=[walk(),atk,D((.7,.4),(.2,1))],tris=8000,h=.006,warps=[(c(0,.5,.36),.16,1.7)]),
 wampus=dict(src='wampus',bind=([.1,0,1,0],Z),poses=[walk(),atk,D((.6,.3),(.3,.65),(0,1))],tris=12000,h=.01,warps=[(c(.12,1.1,.66),.27,1.8)]),
 flatwoods=dict(src='flatwoods',bind=([0,0,1,0],Z),poses=[walk(),atk,D((.6,.3),(.4,.6),(.2,1))],tris=10000,h=.011,warps=[(c(-.15,2.1,.08),.28,1.7)]),
 grafton=dict(src='grafton',bind=([0,0,1,0],Z),poses=[walk(),atk,D4],tris=12000,h=.0115,warps=[(c(0,2.0,.12),.32,1.9)]),
 moth=dict(src='mothman',bind=([0,0,1,0],[.6,0,0,0]),poses=[walk(lambda t:[.35,0,0,0]),[('a0',([0,.5,0,0],[.6,0,0,0])),('am',([0,.75,0,0],[.6,0,0,0])),('a1',([0,1,0,0],[.6,0,0,0]))],[('o',([0,0,0,0],[1,0,0,0])),('r',([.1,0,0,0],[1,1,0,0]))],[(None,([.3,0,0,0],[.8,0,0,0])),('v',([.5,0,0,0],[.8,0,1,0]))],[('p',([0,0,1,0],[.4,0,0,0])),('d0',([0,0,.6,.4],[.5,0,0,0])),('d1',([0,0,.1,1],[.8,0,0,0]))]],tris=15000,h=.0105,warps=[(c(0,1.76,.12),.24,2.)]),
)
def run(n):
    try: make(n,**C[n]);import pack;pack.pack(n)
    except Exception as e: import traceback;print(n,traceback.format_exc(),flush=True)
if __name__=='__main__':
    with Pool(4) as p: p.map(run,sys.argv[1:] or list(C),chunksize=1)
