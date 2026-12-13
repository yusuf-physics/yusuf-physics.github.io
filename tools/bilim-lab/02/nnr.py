import json,numpy as np
from shapely.geometry import shape,Point
from shapely import prepared
D=np.pi/180
W=-np.load('w_af.npy');plates=json.load(open('plates.json'));idx={p:i for i,p in enumerate(plates)}
P=json.load(open('data/PB2002_plates.json'))['features']
print('polys',len(P),'codes',sorted({f['properties']['Code'] for f in P})==sorted(plates), set(f['properties']['Code'] for f in P)-set(plates))
geoms={}
for f in P:
    c=f['properties']['Code'];g=shape(f['geometry'])
    if not g.is_valid:g=g.buffer(0)
    geoms[c]=g if c not in geoms else geoms[c].union(g)
bounds={c:g.bounds for c,g in geoms.items()};print({c:tuple(round(x) for x in b) for c,b in list(bounds.items())[:6]})
prep={c:prepared.prep(g) for c,g in geoms.items()}
res=1.0
lons=np.arange(-180+res/2,180,res);lats=np.arange(-90+res/2,90,res)
grid=np.full((len(lats),len(lons)),-1,int)
codes=list(geoms)
for j,la in enumerate(lats):
    for i,lo in enumerate(lons):
        pt=Point(lo,la)
        for k,c in enumerate(codes):
            b=bounds[c]
            if b[0]<=lo<=b[2] and b[1]<=la<=b[3] and prep[c].contains(pt):grid[j,i]=k;break
print('unassigned',(grid<0).sum(),'of',grid.size)
np.save('grid.npy',grid);json.dump(codes,open('gridcodes.json','w'))
# NNR
Q=np.zeros((len(plates),3,3));tot=np.zeros((3,3))
for j,la in enumerate(lats):
    for i,lo in enumerate(lons):
        k=grid[j,i]
        if k<0:continue
        r=np.array([np.cos(la*D)*np.cos(lo*D),np.cos(la*D)*np.sin(lo*D),np.sin(la*D)]);w=np.cos(la*D)*(res*D)**2
        q=(np.eye(3)-np.outer(r,r))*w;tot+=q
        c=codes[k]
        if c in idx:Q[idx[c]]+=q
Om=np.linalg.solve(tot,sum(Q[i]@W[i] for i in range(len(plates))))
Wn=W-Om
np.save('w_nnr.npy',Wn)
print('tot/(8pi/3)',np.diag(tot)/(8*np.pi/3))
def pole(v):
    m=np.linalg.norm(v);return np.arcsin(v[2]/m)/D,np.arctan2(v[1],v[0])/D,m
ref={'AF':(50.6,-74.0,0.291),'AN':(62.99,-122.9,0.238),'AR':(45.2,-4.4,0.546),'AU':(33.8,33.2,0.646),'CA':(25.0,-93.1,0.214),'CO':(24.5,-115.8,1.510),'EU':(50.6,-112.3,0.234),'IN':(45.5,0.3,0.545),'NA':(-2.4,-83.0,0.207),'NZ':(47.8,-99.7,0.743),'PA':(-63.0,107.4,0.641),'SA':(-25.4,-124.6,0.116)}
out=[]
for p,(la,lo,m) in ref.items():
    a=pole(Wn[idx[p]]);v=np.array([np.cos(la*D)*np.cos(lo*D),np.cos(la*D)*np.sin(lo*D),np.sin(la*D)])*m
    dv=np.linalg.norm(Wn[idx[p]]-v)
    print(p,'fit %.1f %.1f %.3f'%a,'ref',la,lo,m,'|dω| %.3f'%dv)
    out.append([p,round(a[0],1),round(a[1],1),round(a[2],3),la,lo,m,round(dv,3)])
json.dump(out,open('nnr_compare.json','w'))
