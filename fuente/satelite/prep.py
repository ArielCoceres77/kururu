import cv2,numpy as np,glob,sys
D=sys.argv[1]
def g(k):
    im=cv2.imread(glob.glob(f'{D}/*{k}*.png')[0]);assert im.shape[:2]==(980,1200),im.shape;return im[1:979,51:1149]
c=np.vstack([np.hstack([g('cqldqo'),g('uupz0k')]),np.hstack([g('g9dloy'),g('bfvddq')])]);print(c.shape)
h=g('l9xyei')
cv2.imwrite('limpia_full.png',c);cv2.imwrite('hls.png',h)
# contorno del anillo sobre la foto
import re
s=open('/home/claude/kururu/ciudad.js').read();R=eval(re.search(r'const R=(\[\[.*?\]\]);',s).group(1))
def P(X,Y):
    lo=-58.162+(X-902)/7667;la=-26.1832-(Y-700)/8491;return int((lo+58.25)/.15*2196),int((-26.115-la)/.12*1956)
o=np.clip(c.astype(int)*1.5,0,255).astype('uint8')
for i,r in enumerate(R):
    a=P(*r[:2]);b=P(*R[(i+1)%len(R)][:2]);cv2.line(o,a,b,(0,220,255) if r[2] else (255,0,255),4);cv2.putText(o,str(i),a,0,.8,(255,255,255),2)
cv2.imwrite('ring.jpg',cv2.resize(o,(1400,1247),interpolation=cv2.INTER_AREA))
