"""Lee las cotas de los mapas de GEFOR (Asociación de Geógrafos de Formosa, diciembre de 2026) y las pasa a la grilla de la maqueta."""
import cv2,numpy as np,json,sys
a=cv2.imread('gefor/a.jpg');b=cv2.imread('gefor/b.jpg')
CA=dict(v5=(82,182,130),v4=(200,226,165),v3=(251,232,156),v2=(239,180,150),v1=(216,94,109))
CB=dict(c13=(202,118,92),c12=(244,156,106),c11=(247,182,114),c10=(246,212,151),c97=(247,233,188))
lab=lambda im:cv2.cvtColor(im.astype('float32')/255,cv2.COLOR_BGR2Lab)
def mapa(im):
    m=np.zeros(im.shape[:2],bool);m[60:640,66:652]=1;m[60:88,360:]=0;m[250:295,60:186]=0;m[640:]=0;return m
# colores tal como quedan en el mapa, ya mezclados con el fondo; 0 es el agua
CM=[(82,140,200),(200,98,110),(238,178,152),(248,229,158),(195,226,158),(107,183,134)]
LIM=[(5,9.62),(5,9.62),(9.75,10.68),(10.78,11.65),(11.75,12.15),(12.25,14)]
MED=[9,9.2,10.25,11.2,11.95,12.7]
X=lambda lo:142+(lo+58.25)/.05*220.6
Y=lambda la:265-(la+26.15)/.05*245.8
LON=lambda x:-58.25+(x-142)/220.6*.05
LAT=lambda y:-26.15-(y-265)/245.8*.05
def leer():
    L=lab(cv2.medianBlur(a,3));P=np.array([lab(np.array([[c[::-1]]],'uint8'))[0,0] for c in CM])
    d=np.sqrt(((L[:,:,None]-P[None,None])**2*np.array([.5,1,1])).sum(-1));k=d.argmin(-1);m0=mapa(a);ok=(d.min(-1)<15)&m0
    # zona relevada: los colores de cota, con los rótulos y líneas rellenados
    z=(ok&(k>0)).astype('uint8');z=cv2.morphologyEx(z,cv2.MORPH_OPEN,np.ones((3,3)));z=cv2.morphologyEx(z,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(15,15)))
    n,l,s,_=cv2.connectedComponentsWithStats(z)
    for i in range(1,n):
        if s[i,4]<900:z[l==i]=0
    # huecos encerrados (rótulos grandes, riacho): se completan con la clase vecina
    n,l,st,_=cv2.connectedComponentsWithStats((z==0).astype('uint8'))
    for i in range(1,n):
        if st[i,4]<1500:z[l==i]=1
    V=np.stack([cv2.GaussianBlur(((k==i)&ok).astype('float32'),(0,0),2) for i in range(6)],-1);V[...,0]*=.8;c=V.argmax(-1);c[c==0]=1
    # donde no hay color (debajo de un rótulo), la clase más cercana
    flo=(V[...,1:].max(-1)<.12);_,idx=cv2.distanceTransformWithLabels(flo.astype('uint8'),2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.where(~flo);m=np.zeros(idx.max()+1,int);m[idx[ys,xs]]=c[ys,xs];c=np.where(flo,m[idx],c)
    return c,z>0
NOM='''Nanqom 260 112|Municipal 455 152|Juan Domingo Perón 435 177|Nuestra Señora de Luján 398 188|7 de Mayo 517 175|Simón Bolívar 559 191|Antenor Gauna 565 148|20 de Julio 597 181|8 de Marzo 622 175|6 de Enero 618 201|8 de Octubre bis 609 215|El Quebranto 612 234|Eva Perón 563 230|República Argentina 509 227|El Porvenir 466 222|1° de Mayo 418 230|San Isidro 371 247|Maradona 510 254|El Palomar 547 283|Las Orquídeas 600 272|Villa Belgrano 493 293|La Floresta 444 289|Ricardo Balbín 437 298|Fachini 390 298|Facundo Quiroga 378 305|San Antonio 298 300|Lisbel Rivira 275 335|San Juan 362 319|El Resguardo 453 314|San Agustín 526 320|Villa Lourdes 416 330|Caja de Previsión Social 455 335|Federación 379 346|El Quebrachito 425 358|Fleming 479 348|Militar 500 346|Urbanización España 286 376|Virgen de Itatí 325 366|Juan Manuel de Rosas 348 374|Guayaibí 399 376|San Miguel 473 373|San Francisco de Asís 445 385|Las Delicias 515 367|2 de Abril 365 393|Flora S.A. 294 397|San Pedro 402 394|Libertad 365 421|Evita 356 399|Colucio 343 434|San Andrés 2 296 424|Procrear 254 417|Lote 111 205 416|Independencia 447 425|San Martín 502 432|Divino Niño 263 444|Fontana 413 444|San Cayetano 357 450|7 de Noviembre 361 457|12 de Octubre 220 460|Covifol 396 463|Virgen del Pilar 417 472|Don Bosco 463 467|Norte 347 473|Liborsi 277 487|Irigoyen 310 486|Mariano Moreno 379 498|Obrero 424 492|San José Obrero 520 495|Medalla Milagrosa 504 503|Villa Hermosa 485 510|Bernardino Rivadavia 555 512|Santa Rosa 432 515|Villa Jardín 594 505|El Quebracho 236 502|Laguna Siam 388 524|Virgen del Rosario 336 513|El Pucú 288 517|16 de Julio 238 536|Laura Vicuña 283 545|La Palomita 309 557|Parque Industrial 348 563|San Jorge 315 585|Nueva Formosa 177 550|Nueva Italia 109 548|Lote 15 bis 590 571|Centro 492 412'''
if __name__=='__main__':
    c,z=leer();import re,base64
    F=json.load(open('bak7/foto.json'));NX,NZ=F['nx'],F['nz'];h=np.frombuffer(base64.b64decode(F['h']),'uint8').reshape(NZ+1,NX+1)/15-1
    # relieve anterior de adentro del anillo (puntos de control a mano), solo para lo que el mapa no cubre
    s=open('bak7/ciudad.js').read();U=70;R=eval(re.search(r'const R=(\[\[.*?\]\]);',s).group(1));IN=eval(re.search(r'const IN=(\[\[.*?\]\])\.map',s).group(1))
    lo=np.linspace(-58.25,-58.1,NX+1);la=np.linspace(-26.115,-26.235,NZ+1);LO,LA=np.meshgrid(lo,la);PX=902+(LO+58.162)*7667;PY=700-(LA+26.1832)*8491
    poly=np.array([r[:2] for r in R],'float32');ins=np.array([[cv2.pointPolygonTest(poly,(float(PX[i,j]),float(PY[i,j])),False)>=0 for j in range(NX+1)] for i in range(NZ+1)])
    sm=np.zeros_like(PX);w=np.zeros_like(PX)
    for p in IN:
        d=1/(np.hypot((PX-p[0])/U,(PY-p[1])/U)+.08)**3;sm+=p[2]*d;w+=d
    old=np.where(ins,sm/w,h)
    xi=np.round(X(LO)).astype(int);yi=np.round(Y(LA)).astype(int);good=(xi>0)&(xi<c.shape[1])&(yi>0)&(yi<c.shape[0]);xi=np.clip(xi,0,c.shape[1]-1);yi=np.clip(yi,0,c.shape[0]-1)
    cov=z[yi,xi]&good;k=c[yi,xi];med=np.array(MED)[k]
    # dentro de cada franja, una pendiente suave; nunca se sale de los límites del mapa
    g=cv2.GaussianBlur(np.where(cov,med,0).astype('float32'),(0,0),1.6)/np.maximum(cv2.GaussianBlur(cov.astype('float32'),(0,0),1.6),.01)
    lo_,hi_=np.array(LIM)[k].T.reshape(2,*k.T.shape).transpose(0,2,1);g=np.where(k<=1,np.minimum(np.minimum(old,g),9.55),g);new=np.clip(np.where(k<=1,np.maximum(g,np.where(ins,8.2,5)),g),lo_,hi_)
    H=np.where(cov,new,old);d=cv2.distanceTransform((~cov).astype('uint8'),2,5);t=np.clip(1-d/5,0,1);ed=cv2.GaussianBlur(np.where(cov,new,0).astype('float32'),(0,0),2.5)/np.maximum(cv2.GaussianBlur(cov.astype('float32'),(0,0),2.5),1e-3)
    mix=(~cov)&(t>0)&(old>9.6)&(ed>5);H=np.where(mix,old*(1-t)+np.maximum(ed,9.6)*t,H)
    F['h']=base64.b64encode(np.clip(np.round((H+1)*15),0,255).astype('uint8').tobytes()).decode()
    q=np.where(cov,k,0).astype('uint8');F['c']=base64.b64encode(q.tobytes()).decode();json.dump(F,open('foto.json','w'),separators=(',',':'))
    out=[]
    for t in NOM.split('|'):
        *n,x,y=t.split(' ');x,y=int(x),int(y);n=' '.join(n);yy,xx=np.mgrid[:c.shape[0],:c.shape[1]];m=(np.hypot(xx-x,yy-y)<11)&z;s=[round(100*float((c[m]==i).mean())) for i in range(1,6)];out.append([n,round(LAT(y),4),round(LON(x),4),s]);print(n,s)
    json.dump(out,open('cotas.json','w'),ensure_ascii=False,separators=(',',':'))
    B=json.load(open('inundacion.json'))['barrios'];nm={o[0] for o in out}
    for b in B:
        if b.get('p') and b['n'] not in nm:
            x,y=X(b['p'][1]),Y(b['p'][0]);m=(np.hypot(xx-x,yy-y)<11)&z;print('*',b['n'],b['c'],[round(100*float((c[m]==i).mean())) for i in range(1,6)] if m.sum()>50 else 'sin cota')
    print('cubierto',cov.mean(),'adentro cubierto',cov[ins].mean(),'cambio medio adentro',np.abs(H-old)[ins].mean())
    P=np.array([(255,255,255)]+CM[1:])[:,::-1].astype('uint8');o=P[q];o=cv2.resize(o,None,fx=6,fy=6*1.09,interpolation=0)
    for i,r in enumerate(R):
        r2=R[(i+1)%len(R)];f=lambda r:(int((-58.162+(r[0]-902)/7667+58.25)/.15*o.shape[1]),int((-26.115-(-26.1832-(r[1]-700)/8491))/.12*o.shape[0]));cv2.line(o,f(r),f(r2),(0,0,0),2)
    hv=cv2.applyColorMap((np.clip((H-6)/8,0,1)*255).astype('uint8'),cv2.COLORMAP_VIRIDIS);hv[H<10.04]=(110,60,20);cv2.imwrite('gefor/v.png',np.hstack([o,cv2.resize(hv,(o.shape[1],o.shape[0]),interpolation=0)]))
