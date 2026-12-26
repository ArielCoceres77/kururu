import cv2,numpy as np,json,base64,re
c=cv2.imread('limpia_full.png');h=cv2.imread('hls.png');K='/home/claude/kururu/'
# foto limpia más luminosa
f=np.clip(255*(c/255.)**.72*1.08,0,255).astype('uint8')
cv2.imwrite('limpia.jpg',cv2.resize(f,(1536,1368),interpolation=cv2.INTER_AREA),[1,76])
H,W=h.shape[:2];val=cv2.erode((h.max(2)>6).astype('uint8'),np.ones((9,9)))
# faltante del oeste: solo la parte a la izquierda de la franja
nd=np.zeros((H,W),'uint8')
for y in range(H):
    x=np.where(h[y].max(1)>10)[0];nd[y,:(x[0]+4 if len(x) else W)]=1
g=cv2.resize(f,(W,H),interpolation=cv2.INTER_AREA);gr=cv2.cvtColor(cv2.cvtColor(g,cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR);o=(gr*.35+g*.25+45).astype('uint8')
hb=np.clip(255*(h/255.)**.85*1.12,0,255).astype('uint8');m=nd[...,None];comp=np.where(m,o,hb).astype('uint8')
cv2.imwrite('agua.jpg',comp,[1,82])
# agua del 23/12 (río a 9,54 m)
b,gg,r=[h[...,i].astype(int) for i in range(3)];lum=(b+gg+r)/3
wat=((r>=gg-4)&(lum<118)&(lum<130))|(lum<38);wat=wat&(nd==0)
wat=cv2.morphologyEx(wat.astype('uint8'),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(11,11)))
urb=cv2.cvtColor(cv2.resize(f,(W,H),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2HSV)
wat=cv2.morphologyEx(wat,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(5,5)))
cv2.imwrite('mask.jpg',np.hstack([hb,cv2.cvtColor(wat*255,cv2.COLOR_GRAY2BGR)]))
np.save('wat.npy',wat);np.save('nd.npy',nd)
im=cv2.imread('f18.png')[1:979,51:1149];b18=np.clip(255*(im/255.)**.85*1.12,0,255).astype('uint8');cv2.imwrite('f18.jpg',b18,[1,82])
g8=cv2.cvtColor(cv2.cvtColor(b18,cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR);o=np.clip(g8*.5+b18*.3+50,0,255).astype('uint8')
cv2.imwrite('agua.jpg',np.where(m,o,hb).astype('uint8'),[1,82])
