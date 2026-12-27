import json,math
J={}
def ent(name,src,w,h,cy,hh,walk,poses,pitch=.1,nw=4,B=None,walkA=8):
    fr=[]
    for i in range(nw):
        for a in range(walkA):
            fr.append(dict(n=f'{name}_w{i}_{a}',w=w,h=h,A=[i/nw,0,0,0],B=(B(i) if B else [0,0,0,0]),ang=a*math.pi/4,pitch=pitch,cam=[0,cy,hh]))
    for n,A,Bv in poses: fr.append(dict(n=f'{name}_{n}',w=w,h=h,A=A,B=Bv,ang=.0 if n[0]=='d' else .12,pitch=pitch,cam=[0,cy,hh]))
    J[name]=dict(src=src,frames=fr)
Z=[0,0,0,0]
std=[('a0',[0,.5,0,0],Z),('a1',[0,1,0,0],Z),('p',[0,0,1,0],Z),('d0',[0,0,.6,.25],Z),('d1',[0,0,.4,.55],Z),('d2',[0,0,.2,.8],Z),('d3',[0,0,0,1],Z)]
ent('ghoul','ghoul',120,116,.98,1.08,4,std)
ent('acolyte','acolyte',120,120,1.05,1.15,4,std,nw=2)
ent('bat','bat',116,96,.6,.72,4,[('a0',[.25,1,0,0],Z),('p',[.6,1,0,0],Z),('d0',[.7,0,0,.5],Z),('d1',[.7,0,0,1],Z)],nw=4)
ent('knight','knight',190,190,1.62,1.79,4,std)
ent('drac','dracula',150,136,1.08,1.2,4,[('a0',[0,.5,0,0],Z),('a1',[0,1,0,0],Z),('o',[0,0,0,0],[1,0,0,0]),('o1',[.3,.0,0,0],[1,0,0,0]),('p',[0,0,1,0],Z),('d0',[0,0,.5,.5],Z),('d1',[0,0,0,1],Z)],nw=2,B=lambda i:[0,.6,0,0])
ent('beast','beast',236,196,1.52,1.8,4,[('a0',[0,.5,0,0],Z),('a1',[0,1,0,0],Z),('r',[0,0,0,0],[1,1,0,0]),('p',[0,0,1,0],Z),('d0',[0,0,.7,.4],Z),('d1',[0,0,.3,1],Z)],B=lambda i:[math.sin(i*math.pi/2),0,0,0])
J['title']=dict(src='dracula',frames=[dict(n='title',w=560,h=400,A=[0,0,0,0],B=[1,0,0,0],ang=.18,pitch=-.05,cam=[0,1.2,.98])])
exec(open('jobs2.py').read())
exec(open('jobs3.py').read())
json.dump(J,open('jobs.json','w'))
