import cv2,numpy as np,json,base64
c=cv2.imread('limpia_full.png');wat=np.load('wat.npy');nd=np.load('nd.npy');H,W=wat.shape
g=cv2.resize(c,(W,H),interpolation=cv2.INTER_AREA).astype(float);lum=g.mean(2);b,gg,r=g[...,0],g[...,1],g[...,2]
var=cv2.GaussianBlur((lum-cv2.GaussianBlur(lum,(0,0),6))**2,(0,0),7)**.5
urb=((cv2.GaussianBlur(lum,(0,0),5)>62)&(var>11)).astype('uint8');urb=cv2.morphologyEx(cv2.morphologyEx(urb,cv2.MORPH_OPEN,np.ones((9,9))),cv2.MORPH_CLOSE,np.ones((17,17)))
wat=wat.copy();wat[cv2.dilate(urb,np.ones((5,5)))>0]=0
n,l,s,_=cv2.connectedComponentsWithStats(wat);
for i in range(1,n):
    if s[i,4]<500:wat[l==i]=0
n,l,s,_=cv2.connectedComponentsWithStats(((wat==0)&(nd==0)).astype('uint8'))
for i in range(1,n):
    if s[i,4]<900:wat[l==i]=1
# unidades de la maqueta
U=70;XX=lambda x:((902+(x/W*.15-.088)*7667)-760)/U;ZZ=lambda y:((700+(y/H*.12-.0682)*8491)-715)/U
# oeste sin foto: puntos de control (agua hasta ~9,5 m según relieve satelital)
OUT=[[700,960,6],[800,980,5.4],[650,1010,6.5],[640,1130,6],[640,900,7],[700,900,6],[800,890,6],[760,395,7.4],[680,440,8.2],[560,468,8.6],[396,160,14.5],[772,275,13.6],[640,300,13.6],[391,961,12.6],[300,600,14],[450,500,13.4],[560,330,12.8],[370,760,13.4],[480,1020,11.8],[430,1130,12],[500,945,9.2],[640,240,13.8],[340,300,14],[250,900,13.4],[260,1100,12.8],[560,1090,10.5],[520,420,10.5]]
yy,xx=np.mgrid[0:H,0:W];X=XX(xx);Z=ZZ(yy);s=np.zeros((H,W));w=np.zeros((H,W))
for a,b2,h in OUT:
    d=1/((X-(a-760)/U)**2+(Z-(b2-715)/U)**2+.02)**1.4;s+=h*d;w+=d
west=s/w
di=cv2.distanceTransform(wat,2,5);do=cv2.distanceTransform(((wat==0)).astype('uint8'),2,5)
east=np.where(wat>0,9.35-np.minimum(di*.09,4.5),9.75+np.minimum(do*.035,3.6))
east=np.where((wat==0)&(urb>0),np.maximum(east,10.6),east)
# cauce del Paraguay más hondo
riv=((r>gg+8)&(lum<75)&(lum>30)).astype('uint8');riv=cv2.morphologyEx(cv2.morphologyEx(riv,cv2.MORPH_OPEN,np.ones((15,15))),cv2.MORPH_CLOSE,np.ones((25,25)));dr=cv2.distanceTransform(riv,2,5)
east=np.where(riv>0,np.minimum(east,6-np.minimum(dr*.25,6)),east)
west=np.where(urb>0,np.maximum(west,10.8),west)
edge=cv2.distanceTransform(nd,2,5);k=np.clip(edge/60,0,1)
hh=np.where(nd>0,k*west+(1-k)*np.minimum(west,12),east);hh=cv2.GaussianBlur(hh,(0,0),3)
se=cv2.distanceTransform((1-cv2.morphologyEx(nd,cv2.MORPH_GRADIENT,np.ones((3,3),'uint8'))),2,5);kk=np.clip(1-se/70,0,1);hh=hh*(1-kk)+cv2.GaussianBlur(hh,(0,0),22)*kk
NX,NZ=164,146;hg=cv2.resize(hh,(NX+1,NZ+1),interpolation=cv2.INTER_AREA);q=np.clip(np.round((hg+1)/17*255),0,255).astype('uint8')
# casas: puntos claros dentro de la zona urbana, con su color real
F=np.clip(255*(c/255.)**.72*1.08,0,255);HF,WF=c.shape[:2];uf=cv2.resize(urb,(WF,HF),interpolation=cv2.INTER_NEAREST);L=cv2.GaussianBlur(F,(0,0),1.2);lf=L.mean(2);hsv=cv2.cvtColor(L.astype('uint8'),cv2.COLOR_BGR2HSV)
rng=np.random.default_rng(4);cand=np.argwhere((uf>0)&(lf>118));rng.shuffle(cand);occ=np.zeros((HF//11+1,WF//11+1),bool);out=[]
for y,x in cand:
    a,bb=y//11,x//11
    if occ[a,bb]:continue
    occ[a,bb]=1;out.append((x,y,*L[y,x][::-1]))
    if len(out)>=3600:break
print('casas',len(out),'agua %',wat.mean());B=bytearray()
for x,y,R,G,Bb in out:
    u=int(x/WF*65535);v=int(y/HF*65535);B+=bytes([u&255,u>>8,v&255,v>>8,int(R),int(G),int(Bb)])
J={'nx':NX,'nz':NZ,'h':base64.b64encode(q.tobytes()).decode(),'casas':base64.b64encode(bytes(B)).decode(),'limpia':'data:image/jpeg;base64,'+base64.b64encode(open('limpia.jpg','rb').read()).decode(),'f18':'data:image/jpeg;base64,'+base64.b64encode(open('f18.jpg','rb').read()).decode(),'agua':'data:image/jpeg;base64,'+base64.b64encode(open('agua.jpg','rb').read()).decode()}
json.dump(J,open('/home/claude/kururu/foto.json','w'),separators=(',',':'))
v=cv2.applyColorMap((np.clip(hh/15,0,1)*255).astype('uint8'),cv2.COLORMAP_VIRIDIS);v[(hh<9.54)]=v[(hh<9.54)]//2+np.array([110,60,20],'uint8')
u3=cv2.cvtColor(urb*200,cv2.COLOR_GRAY2BGR);cv2.imwrite('hv.jpg',cv2.resize(np.hstack([v,u3]),(1500,668)))
