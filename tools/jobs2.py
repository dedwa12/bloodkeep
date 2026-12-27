fr=[]
def f(n,A,B=Z): fr.append(dict(n='face_'+n,w=56,h=56,A=A,B=B,ang=0,pitch=.04,cam=[0,.1,1.22]))
for d in range(5):
    for i,l in enumerate((-1,0,1)): f(f'{d}_{i}',[d/4,l,0,0])
    f(f'{d}_p',[min(1,d/4+.1),0,1,0]); f(f'{d}_g',[d/4,0,0,1])
f('dead',[1,0,.4,0],[1,0,0,0])
J['face']=dict(src='face',frames=fr)
wf=[]
for n,i,A in [('stake0',0,[0,0,0,0]),('stake1',0,[0,1,0,0]),('stake2',0,[1,0,0,0]),('rev0',1,[0,0,0,0]),('rev1',1,[1,0,0,0]),('rev2',1,[.45,0,0,0]),
  ('sg0',2,[0,0,0,0]),('sg1',2,[1,0,0,0]),('sg2',2,[0,1,0,0]),('sg3',2,[0,.45,0,0]),('xb0',3,[0,0,0,0]),('xb1',3,[1,0,0,0])]:
    wf.append(dict(n='wp_'+n,w=480,h=270,A=A,item=i,persp=1,cam=[0,-.12,.5]))
J['weapon']=dict(src='weapon',frames=wf)
it=[]
def I(n,i,w,h,cy,hh,A=[0,0,0,0],ang=.35,pitch=.22): it.append(dict(n='it_'+n,item=i,w=w,h=h,A=A,ang=ang,pitch=pitch,cam=[0,cy,hh]))
I('bullets',0,48,36,.13,.25);I('shells',1,48,36,.14,.2);I('stakes',2,48,48,.24,.34,ang=0);I('vial',3,32,40,.2,.25,ang=.1);I('garlic',4,32,36,.18,.24);I('flask',5,36,44,.23,.29,ang=.15)
I('armor',6,56,56,.32,.38,ang=.2);I('skey',7,28,48,.28,.32,ang=.1);I('rkey',8,28,48,.28,.32,ang=.1);I('shotgun',9,96,36,.12,.25,ang=0);I('crossbow',10,72,48,.2,.36)
for k in range(3): I(f'cand{k}',11,56,112,.9,.98,A=[k/3,0,0,0],ang=0,pitch=.05);I(f'chand{k}',13,112,112,.85,.98,A=[k/3,0,0,0],ang=.2,pitch=-.2);I(f'torch{k}',17,40,72,.4,.62,A=[k/3,0,0,0],ang=0,pitch=.0)
I('keg',12,56,72,.5,.62,ang=0,pitch=.12);I('skulls',14,72,60,.32,.42,ang=0,pitch=.1);I('ash',15,80,28,.1,.22,ang=0,pitch=.2);I('tree',16,180,240,1.8,1.95,ang=0,pitch=0)
for k in range(8): I(f'bolt{k}',18,48,48,0,.5,ang=k*math.pi/4,pitch=.1)
I('relic',19,40,56,.32,.4,ang=0)
J['items']=dict(src='items',frames=it)
