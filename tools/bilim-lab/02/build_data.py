import json,numpy as np
from shapely.geometry import shape,mapping,Polygon,MultiPolygon,LineString
from shapely.ops import unary_union
D=np.pi/180;R=6371.0
plates=json.load(open('plates.json'));idx={p:i for i,p in enumerate(plates)}
Wn=np.load('w_nnr.npy')
TR={'AF':'Afrika','AM':'Amur','AN':'Antarktika','AP':'Altiplano','AR':'Arabistan','AS':'Ege','AT':'Anadolu','AU':'Avustralya','BH':'Kuş Başı','BR':'Balmoral Resifi','BS':'Banda Denizi','BU':'Burma','CA':'Karayip','CL':'Caroline','CO':'Cocos','CR':'Conway Resifi','EA':'Paskalya','EU':'Avrasya','FT':'Futuna','GP':'Galapagos','IN':'Hindistan','JF':'Juan de Fuca','JZ':'Juan Fernández','KE':'Kermadec','MA':'Mariana','MN':'Manus','MO':'Maoke','MS':'Molucca Denizi','NA':'Kuzey Amerika','NB':'Kuzey Bismarck','ND':'Kuzey And','NH':'Yeni Hebridler','NI':"Niuafo'ou",'NZ':'Nazca','OK':'Okhotsk','ON':'Okinawa','PA':'Pasifik','PM':'Panama','PS':'Filipin Denizi','RI':'Rivera','SA':'Güney Amerika','SB':'Güney Bismarck','SC':'Scotia','SL':'Shetland','SO':'Somali','SS':'Solomon Denizi','SU':'Sunda','SW':'Sandwich','TI':'Timor','TO':'Tonga','WL':'Woodlark','YA':'Yangtze'}
assert set(TR)>=set(plates),set(plates)-set(TR)
def rnd(c):return [round(c[0],2),round(c[1],2)]
def rings(g,tol):
    g=g.simplify(tol,preserve_topology=True)
    out=[]
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type!='Polygon' or p.area<0.02:continue
        out.append([[rnd(c) for c in p.exterior.coords]]+[[rnd(c) for c in i.coords] for i in p.interiors])
    return out
P=json.load(open('data/PB2002_plates.json'))['features'];G={}
for f in P:
    c=f['properties']['Code'];g=shape(f['geometry']);g=g if g.is_valid else g.buffer(0);G[c]=g if c not in G else G[c].union(g)
land=unary_union([shape(f['geometry']).buffer(0) for f in json.load(open('data/land110.json'))['features']])
PL=[];LAND=[]
for c in plates:
    PL.append({'c':c,'n':TR[c],'w':[round(x,5) for x in Wn[idx[c]]],'g':rings(G[c],0.15)})
    li=G[c].intersection(land)
    if not li.is_empty:
        r=rings(li,0.08)
        if r:LAND.append({'c':c,'g':r})
# boundaries: merge steps
S=json.load(open('data/PB2002_steps.json'))['features']
CL={'OSR':'d','CRB':'d','SUB':'c','OCB':'c','CCB':'c','OTF':'t','CTF':'t'}
B=[];cur=None
stats={}
for f in S:
    p=f['properties'];a,b=p['PLATEBOUND'].replace('\\','-').replace('/','-').split('-');k=CL[p['STEPCLASS']]
    st=stats.setdefault(p['STEPCLASS'],[0,0]);st[0]+=p['STEPLENGTH'];st[1]+=p['STEPLENGTH']*p['VELOCITYLE']
    s0=[p['STARTLONG'],p['STARTLAT']];s1=[p['FINALLONG'],p['FINALLAT']]
    if abs(s0[0]-s1[0])>180:cur=None;continue
    if cur and cur['k']==k and cur['a']==a and cur['b']==b and abs(cur['p'][-1][0]-s0[0])<1e-3 and abs(cur['p'][-1][1]-s0[1])<1e-3:
        cur['p'].append(s1);cur['v'].append(p['VELOCITYLE'])
    else:
        cur={'k':k,'a':a,'b':b,'p':[s0,s1],'v':[p['VELOCITYLE']]};B.append(cur)
BB=[]
for b in B:
    ls=LineString(b['p']).simplify(0.1)
    BB.append({'k':b['k'],'a':b['a'],'b':b['b'],'v':round(float(np.mean(b['v'])),1),'p':[rnd(c) for c in ls.coords]})
# grid RLE
grid=np.load('grid.npy');codes=json.load(open('gridcodes.json'))
flat=[idx[codes[k]] if k>=0 else 255 for k in grid.flatten()]
rle=[];prev=flat[0];n=0
for v in flat:
    if v==prev:n+=1
    else:rle+= [prev,n];prev=v;n=1
rle+=[prev,n]
data={'plates':PL,'land':LAND,'bounds':BB,'grid':rle,'stats':{k:[round(v[0]),round(v[1]/v[0],1)] for k,v in stats.items()}}
s=json.dumps(data,ensure_ascii=False,separators=(',',':'))
open('data.json','w').write(s)
print('bytes',len(s),'plates',len(PL),'land pieces',len(LAND),'bound lines',len(BB),'rle',len(rle))
print(data['stats'])
