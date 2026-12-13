import json,numpy as np
D=np.pi/180
s=json.load(open('data/PB2002_steps.json'))['features']
def xyz(lon,lat):
    lo,la=lon*D,lat*D;return np.array([np.cos(la)*np.cos(lo),np.cos(la)*np.sin(lo),np.sin(la)])
plates=sorted({p for f in s for p in f['properties']['PLATEBOUND'].replace('\\','-').replace('/','-').split('-')})
print(len(plates),plates[:10])
idx={p:i for i,p in enumerate(plates)}
rows=[];rhs=[];meta=[]
R=6371e3
for f in s:
    P=f['properties'];a,b=P['PLATEBOUND'].replace('\\','-').replace('/','-').split('-')
    lon=(P['STARTLONG']+P['FINALLONG'])/2;lat=(P['STARTLAT']+P['FINALLAT'])/2
    if abs(P['STARTLONG']-P['FINALLONG'])>180: lon+=180
    r=xyz(lon,lat);e=np.array([-np.sin(lon*D),np.cos(lon*D),0]);n=np.cross(r,e)
    v=P['VELOCITYLE'];az=P['VELOCITYAZ']*D;vv=v*(np.sin(az)*e+np.cos(az)*n)  # mm/yr
    # model: vv = (w_b - w_a) x r * R  ; w in rad/yr -> use deg/Myr: w(rad/yr)=w(deg/Myr)*D/1e6 ; v mm/yr = w x r *R*1000
    k=D/1e6*R*1e3
    # (w x r) = -[r]x w ; matrix M with M w = w x r
    M=np.array([[0,r[2],-r[1]],[-r[2],0,r[0]],[r[1],-r[0],0]])*k
    for c in range(3):
        row=np.zeros(3*len(plates));row[3*idx[b]:3*idx[b]+3]+=M[c];row[3*idx[a]:3*idx[a]+3]-=M[c];rows.append(row);rhs.append(vv[c])
    meta.append((a,b,P['STEPCLASS'],lon,lat,v,P['VELOCITYAZ'],P['VELOCITYDI']))
A=np.array(rows);y=np.array(rhs)
# fix AF = 0 : drop its columns
keep=[j for j in range(A.shape[1]) if j//3!=idx['AF']]
sol,res,rk,sv=np.linalg.lstsq(A[:,keep],y,rcond=None)
w=np.zeros(A.shape[1]);w[keep]=sol
pred=A@w;err=(pred-y).reshape(-1,3);mag=np.linalg.norm(err,axis=1)
print('rank',rk,'of',len(keep),'RMS resid mm/yr',np.sqrt((mag**2).mean()),'p95',np.percentile(mag,95),'max',mag.max())
W=w.reshape(-1,3)
np.save('w_af.npy',W);json.dump(plates,open('plates.json','w'))
def pole(v):
    m=np.linalg.norm(v);return (np.arcsin(v[2]/m)/D, np.arctan2(v[1],v[0])/D, m) if m>0 else (0,0,0)
for p in ['NA','SA','EU','PA','IN','AU','AT','AR']:print(p,['%.2f'%x for x in pole(W[idx[p]])])
# check NA moves west rel AF at (40N,-40)
r=xyz(-40,40);vNA=np.cross(W[idx['NA']]*D/1e6,r)*R*1e3;e=np.array([-np.sin(-40*D),np.cos(-40*D),0]);print('NA east comp at 40N40W (mm/yr):',vNA@e)
