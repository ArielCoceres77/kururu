import json
from shapely.geometry import shape,Point
from shapely.ops import unary_union
d=json.load(open('d.json'))
F=[f for f in d['features'] if f['properties']['provincia']=='FORMOSA']
out=[];S=[]
for f in F:
    g=shape(f['geometry']).buffer(0)
    p=max([g] if g.geom_type=='Polygon' else list(g.geoms),key=lambda x:x.area)
    S.append((f['properties']['departamento'].title(),p))
    q=p.simplify(0.008)
    out.append({'n':S[-1][0],'p':[[round(x,3),round(y,3)] for x,y in q.exterior.coords]})
    print(S[-1][0],f['properties']['cabecera'],len(out[-1]['p']),[round(v,2) for v in p.bounds])
u=unary_union([p.buffer(0.002) for _,p in S])
u=max(u.geoms,key=lambda a:a.area) if u.geom_type!='Polygon' else u
b=list(u.simplify(0.006).exterior.coords)[:-1]
print(len(b),u.bounds)
def near(lon,lat): return min(range(len(b)),key=lambda i:(b[i][0]-lon)**2+(b[i][1]-lat)**2)
pts={'NO':(-62.35,-22.4),'conf':(-57.6,-25.35),'boca':(-58.4,-26.87),'SO':(-61.7,-24.1)}
idx={k:near(*v) for k,v in pts.items()};print(idx,{k:b[i] for k,i in idx.items()})
json.dump({'d':out,'b':[[round(x,3),round(y,3)] for x,y in b],'i':idx},open('geo.json','w'),separators=(',',':'))
P="""Formosa,-26.185,-58.175;Clorinda,-25.285,-57.719;El Colorado,-26.308,-59.372;Pirané,-25.732,-59.109;Las Lomitas,-24.709,-60.593;Ingeniero Juárez,-23.900,-61.850;Comandante Fontana,-25.335,-59.682;Ibarreta,-25.214,-59.858;Estanislao del Campo,-25.055,-60.093;Laguna Blanca,-25.131,-58.245;Palo Santo,-25.563,-59.338;Villa Escolar,-26.622,-58.672;Herradura,-26.487,-58.312;San Francisco de Laishí,-26.243,-58.630;General Belgrano,-24.938,-59.030;Villa Dos Trece,-26.187,-59.366;Misión Tacaaglé,-24.978,-58.815;Riacho He-Hé,-25.361,-58.277;Laguna Naineck,-25.226,-58.119;Pozo del Tigre,-24.897,-60.318;Laguna Yema,-24.255,-61.243;Mayor Villafañe,-26.207,-59.078;Gran Guardia,-25.863,-58.888;El Potrillo,-23.166,-62.009"""
L=[]
for r in P.split(';'):
    n,la,lo=r.split(',');la=float(la);lo=float(lo)
    dep=[k for k,p in S if p.buffer(.01).contains(Point(lo,la))]
    print(n,dep);L.append([n,la,lo,dep[0] if dep else ''])
json.dump(L,open('loc.json','w'),ensure_ascii=False)
