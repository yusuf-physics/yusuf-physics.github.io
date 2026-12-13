import json,numpy as np
from scipy.optimize import minimize
from scipy.spatial import cKDTree
from shapely.geometry import shape
D=np.pi/180
L=[shape(f['geometry']) for f in json.load(open('data/land110.json'))['features']]
def biggest_containing(lon,lat):
    from shapely.geometry import Point
    for g in L:
        for p in (g.geoms if hasattr(g,'geoms') else [g]):
            if p.contains(Point(lon,lat)):return p
sa=biggest_containing(-55,-10);af=biggest_containing(20,0)
def dens(coords,step=0.25):
    out=[]
    for (a,b),(c,d) in zip(coords[:-1],coords[1:]):
        n=max(1,int(np.hypot(c-a,d-b)/step))
        for k in range(n):out.append((a+(c-a)*k/n,b+(d-b)*k/n))
    return np.array(out)
S=dens(list(sa.exterior.coords));A=dens(list(af.exterior.coords))
S=S[(S[:,0]>-58)&(S[:,1]<6)&(S[:,1]>-48)&((S[:,0]>-50)|(S[:,1]<-30))]
S=S[(S[:,0]>-70)]
# east coast only: keep points east of the continental mid-longitude for their latitude band
keep=[]
for lo,la in S:
    band=np.array(sa.exterior.coords);bb=band[np.abs(band[:,1]-la)<1]
    if lo>=bb[:,0].max()-3:keep.append((lo,la))
S=np.array(keep)
A=A[(A[:,0]<14)&(A[:,1]>-35)&(A[:,1]<16)]
keep=[]
band=np.array(af.exterior.coords)
for lo,la in A:
    bb=band[np.abs(band[:,1]-la)<1]
    if lo<=bb[:,0].min()+3:keep.append((lo,la))
A=np.array(keep)
xyz=lambda P:np.stack([np.cos(P[:,1]*D)*np.cos(P[:,0]*D),np.cos(P[:,1]*D)*np.sin(P[:,0]*D),np.sin(P[:,1]*D)],1)
SX,AX=xyz(S),xyz(A);tree=cKDTree(AX)
def rot(X,plat,plon,ang):
    k=np.array([np.cos(plat*D)*np.cos(plon*D),np.cos(plat*D)*np.sin(plon*D),np.sin(plat*D)]);a=ang*D
    return X*np.cos(a)+np.cross(k,X)*np.sin(a)+np.outer(X@k,k)*(1-np.cos(a))
def mis(p):
    d,_=tree.query(rot(SX,*p));return np.mean(np.minimum(d,0.2))*6371
best=None
for st in [(44,-30.6,57),(44,-30.6,-57),(60,-40,50),(30,-20,60),(50,-35,55)]:
    r=minimize(mis,st,method='Nelder-Mead',options={'xatol':1e-3,'fatol':1e-4,'maxiter':4000})
    print(st,'->',np.round(r.x,2),round(r.fun,1))
    if best is None or r.fun<best.fun:best=r
print('Bullard misfit',round(mis((44,-30.6,57)),1),round(mis((44,-30.6,-57)),1),'initial',round(mis((0,0,0)),1))
x=best.x
if x[2]<0:x=np.array([-x[0],x[1]+180,-x[2]])
json.dump({'pole':[round(x[0],2),round(((x[1]+180)%360)-180,2),round(x[2],2)],'mis':round(best.fun,1),'misBullard':round(min(mis((44,-30.6,57)),mis((44,-30.6,-57))),1),'mis0':round(mis((0,0,0)),1),
 'S':np.round(S[::2],2).tolist(),'A':np.round(A[::2],2).tolist()},open('bullard.json','w'))
print(len(S),len(A),x)
