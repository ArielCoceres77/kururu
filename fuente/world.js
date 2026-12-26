import * as T from 'three';import{OrbitControls}from'three/examples/jsm/controls/OrbitControls.js';import{RoomEnvironment}from'three/examples/jsm/environments/RoomEnvironment.js';
import G from './geo.json';import{makeFrog}from'./frog.js';import{LOC,ST,FLOW,W,lvl,flow,fm}from'./data.js';
const S=2.05,X=lo=>(lo+59.95)*S*.905,Z=la=>-(la+24.75)*S,V=(lo,la,y=0)=>new T.Vector3(X(lo),y,Z(la));
const HERO=new T.Vector3(0,0,15);
export function makeWorld(cv,onPick){
 const r=new T.WebGLRenderer({canvas:cv,antialias:devicePixelRatio<2,powerPreference:'high-performance'});let pr=Math.min(devicePixelRatio,1.6);r.setPixelRatio(pr);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.1,220);sc.fog=new T.Fog('#0d2f33',34,90);
 const pm=new T.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.55;
 const ctl=new OrbitControls(cam,cv);ctl.enableDamping=true;ctl.enablePan=false;ctl.maxPolarAngle=1.5;ctl.minPolarAngle=.15;
 const sun=new T.DirectionalLight('#ffe2b0',2.4);sc.add(sun,sun.target);const hemi=new T.HemisphereLight('#bfe6e0','#4a3a22',1.1);sc.add(hemi);const rimL=new T.DirectionalLight('#f2b021',.8);rimL.position.set(-6,4,6);sc.add(rimL);
 // cielo
 const sky=new T.Mesh(new T.SphereGeometry(110,24,16),new T.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()},f:{value:0},sd:{value:new T.Vector3(0,.3,-1)}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b,c,sd;uniform float f;varying vec3 p;void main(){float h=clamp(p.y,0.,1.);vec3 k=mix(b,a,pow(h,.55));float s=max(dot(normalize(p),normalize(sd)),0.);k+=c*(pow(s,6.)*.35+pow(s,220.)*1.6);k+=f*vec3(.7,.8,.9);gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'}));sc.add(sky);
 const sg=new T.BufferGeometry(),sp=[];for(let i=0;i<500;i++){const u=new T.Vector3().randomDirection();u.y=Math.abs(u.y)+.05;u.normalize().multiplyScalar(100);sp.push(u.x,u.y,u.z)}sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));const stars=new T.Points(sg,new T.PointsMaterial({color:'#fff4d6',size:1.5,sizeAttenuation:false,transparent:true,fog:false,depthWrite:false}));sc.add(stars);
 // agua
 const wu={t:{value:0},a:{value:new T.Color()},b:{value:new T.Color()},fc:{value:new T.Color()},sd:sky.material.uniforms.sd,rain:{value:0}};
 const water=new T.Mesh(new T.PlaneGeometry(220,220),new T.ShaderMaterial({uniforms:wu,vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`uniform float t,rain;uniform vec3 a,b,fc,sd;varying vec3 w;
 float n(vec2 p){return sin(p.x*1.3+t*.7)*sin(p.y*1.7-t*.5)+.5*sin(p.x*3.1-p.y*2.3+t*1.1)+.25*sin(p.x*6.+p.y*7.+t*1.7);}
 void main(){vec2 p=w.xz;float e=.08;vec3 N=normalize(vec3(n(p)-n(p+vec2(e,0.)),1.1,n(p)-n(p+vec2(0.,e))));float dd=length(cameraPosition-w);N=normalize(mix(N,vec3(0.,1.,0.),smoothstep(7.,24.,dd)*.93));vec3 v=normalize(cameraPosition-w);float F=pow(1.-max(dot(N,v),0.),3.);vec3 c=mix(a,b,clamp(F*1.1+.08,0.,1.));float s=pow(max(dot(reflect(-v,N),normalize(sd)),0.),90.);c+=s*vec3(1.,.8,.45)*(1.-rain);
 float d=length(cameraPosition-w);c=mix(c,fc,smoothstep(34.,90.,d));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));water.rotation.x=-Math.PI/2;water.position.y=-.02;sc.add(water);
 // provincia
 const prov=new T.Group();prov.position.y=.12;sc.add(prov);const H=.34;
 const tones=['#6f8a3e','#839a48','#5f7d3a','#94a052','#74903f','#5b7a41','#8a9446','#6b8642','#7f8f4a'];const deps=[];
 G.d.forEach((d,i)=>{const s=new T.Shape(d.p.map(([a,b])=>new T.Vector2(X(a),-Z(b))));const g=new T.ExtrudeGeometry(s,{depth:H,bevelEnabled:false});g.rotateX(-Math.PI/2);const m=new T.Mesh(g,[new T.MeshStandardMaterial({color:tones[i%9],roughness:.95}),new T.MeshStandardMaterial({color:'#6b4526',roughness:1})]);prov.add(m);deps.push(m);
  prov.add(new T.Line(new T.BufferGeometry().setFromPoints(d.p.map(([a,b])=>V(a,b,H+.012))),new T.LineBasicMaterial({color:'#f5e2b0',transparent:true,opacity:.5})))});
 // monte: palmeras caranday
 const pg=new T.CylinderGeometry(.016,.022,.3,5);pg.translate(0,.15,0);const cg=new T.IcosahedronGeometry(.075,0);cg.scale(1,.8,1);cg.translate(0,.33,0);
 const inside=(lo,la)=>{let c=false;const b=G.b;for(let i=0,j=b.length-1;i<b.length;j=i++){if((b[i][1]>la)!=(b[j][1]>la)&&lo<(b[j][0]-b[i][0])*(la-b[i][1])/(b[j][1]-b[i][1])+b[i][0])c=!c}return c};
 const NP=260,t1=new T.InstancedMesh(pg,new T.MeshStandardMaterial({color:'#7d6241'}),NP),t2=new T.InstancedMesh(cg,new T.MeshStandardMaterial({color:'#fff',flatShading:true,roughness:.9}),NP);let k=0;const M=new T.Matrix4();let guard=0;while(k<NP&&guard++<20000){const lo=-62.3+Math.random()*4.8,la=-26.85+Math.random()*4.4;if(!inside(lo,la)||LOC.some(l=>Math.hypot(l.la-la,l.lo-lo)<.1))continue;const s=.45+Math.random()*.45;M.makeScale(s,s,s);M.setPosition(X(lo),H,Z(la));t1.setMatrixAt(k,M);t2.setMatrixAt(k,M);t2.setColorAt(k,new T.Color(['#3f6a35','#4d7a3a','#2f5a35','#6b8a3c'][k%4]));k++}prov.add(t1,t2);
 // ríos
 const n=G.b.length,sl=(a,b)=>{const o=[];for(let i=a;i!==b;i=(i+1)%n)o.push(G.b[i]);o.push(G.b[b]);return o};
 const riv={};const mk=(name,pts,col)=>{const c=new T.CatmullRomCurve3(pts.filter((_,i)=>i%4===0||i===pts.length-1).map(([a,b])=>V(a,b,.3)));const g=new T.TubeGeometry(c,Math.min(420,pts.length*2),.075,7);g.scale(1,1,1);const u={t:{value:0},c:{value:new T.Color(col)},h:{value:0},w:{value:1}};
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:'uniform float w;varying vec2 q;void main(){q=uv;vec3 p=position+normal*(.075*(w-1.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform float t,h;uniform vec3 c;varying vec2 q;void main(){float f=.5+.5*sin(q.x*70.-t*3.2);f=f*f*f;vec3 k=c*(.85+.3*f)+f*.09+h*(.25+.25*sin(t*5.))*vec3(1.,.25,.1);gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'}));prov.add(m);riv[name]=u;return c};
 const cP=mk('Paraguay',sl(G.i.conf,G.i.boca),'#2f9fc4');mk('Bermejo',sl(G.i.boca,G.i.SO).reverse(),'#d9823b');mk('Pilcomayo',sl(G.i.NO,G.i.conf),'#c9a266');
 // etiquetas
 function label(){const c=document.createElement('canvas');c.width=512;c.height=128;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,fog:false}));s.scale.set(3.1,.775,1);s.renderOrder=5;s.userData={c,t};return s}
 function draw(s,txt,fg,bg,b){const{c,t}=s.userData,x=c.getContext('2d');x.clearRect(0,0,512,128);x.font=`${b?750:600} 50px Kururu,sans-serif`;const w=Math.min(500,x.measureText(txt).width+44);if(bg){x.fillStyle=bg;x.beginPath();x.roundRect(256-w/2,24,w,80,40);x.fill()}x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';if(!bg){x.strokeStyle='rgba(10,30,30,.8)';x.lineWidth=10;x.lineJoin='round';x.strokeText(txt,256,66)}x.fillText(txt,256,66,480);t.needsUpdate=true}
 const pins=LOC.map((l,i)=>{const g=new T.Group();g.position.copy(V(l.lo,l.la,H));const d=new T.Mesh(new T.CylinderGeometry(.07,.07,.05,16),new T.MeshStandardMaterial({color:'#f5e9cf',emissive:'#f2b021',emissiveIntensity:.3}));d.position.y=.03;const h=new T.Mesh(new T.SphereGeometry(.3,8,6),new T.MeshBasicMaterial({visible:false}));h.userData.i=i;const lb=label();lb.position.y=.62;g.add(d,h,lb);prov.add(g);return{g,d,h,lb}});
 const BIG=['Formosa','Clorinda','El Colorado','Pirané','Las Lomitas','Ingeniero Juárez','Comandante Fontana'];
 // reglas hidrométricas
 const gauges=ST.map(s=>{const g=new T.Group();const p=V(s.lo,s.la,0);const q=cP.getPoint(0);let best=q,bd=9;for(let i=0;i<=80;i++){const a=cP.getPoint(i/80),d=a.distanceTo(new T.Vector3(p.x,.3,p.z));if(d<bd){bd=d;best=a}}g.position.copy(best).add(new T.Vector3(.32,0,0));
  const post=new T.Mesh(new T.BoxGeometry(.2,2,.05),new T.MeshStandardMaterial({color:'#f5e9cf',roughness:.7}));post.position.y=1;g.add(post);const col=new T.Mesh(new T.BoxGeometry(.21,1,.09),new T.MeshStandardMaterial({color:'#2f9fc4',emissive:'#2f9fc4',emissiveIntensity:.35}));g.add(col);
  for(const[v,c]of[[s.al,'#f2b021'],[s.ev,'#e4483a']]){const m=new T.Mesh(new T.BoxGeometry(.36,.035,.13),new T.MeshBasicMaterial({color:c}));m.position.y=v/12*2;g.add(m)}
  const lb=label();lb.position.set(.1,2.35,0);g.add(lb);prov.add(g);return{s,g,col,lb}});
 // rincón de Kururú
 const nest=new T.Group();sc.add(nest);const lp=new T.Shape();lp.absarc(0,0,2.5,.18,Math.PI*2-.18,false);lp.lineTo(0,0);const lg=new T.ExtrudeGeometry(lp,{depth:.08,bevelEnabled:true,bevelSize:.05,bevelThickness:.04,bevelSegments:2,curveSegments:40});lg.rotateX(-Math.PI/2);lg.rotateY(.9);const leaf=new T.Mesh(lg,new T.MeshStandardMaterial({color:'#4f8a3a',roughness:.6}));nest.add(leaf);
 const vein=new T.LineBasicMaterial({color:'#9cc46a',transparent:true,opacity:.55});for(let i=1;i<14;i++){const a=.9+i*Math.PI*2/14;nest.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0,.135,0),new T.Vector3(Math.cos(a)*2.3,.135,-Math.sin(a)*2.3)]),vein))}
 nest.position.copy(HERO);
 const rg=new T.CylinderGeometry(.018,.035,2.6,5);rg.translate(0,1.3,0);const hg=new T.CapsuleGeometry(.075,.36,4,8);hg.translate(0,2.65,0);const NR=54,r1=new T.InstancedMesh(rg,new T.MeshStandardMaterial({color:'#6d8a3a'}),NR),r2=new T.InstancedMesh(hg,new T.MeshStandardMaterial({color:'#6b3f1d',roughness:1}),NR);const e=new T.Euler(),qq=new T.Quaternion();for(let i=0;i<NR;i++){const sd=i%2?1:-1;const p=new T.Vector3(HERO.x+sd*(2.7+Math.random()*3.2),-.1,HERO.z-1.6-Math.random()*3.5);e.set((Math.random()-.5)*.22,0,(Math.random()-.5)*.25);qq.setFromEuler(e);const s=.65+Math.random()*.6;M.compose(p,qq,new T.Vector3(s,s,s));r1.setMatrixAt(i,M);r2.setMatrixAt(i,M)}sc.add(r1,r2);
 // flor de irupé
 const fl=new T.Group();for(let ring=0;ring<3;ring++)for(let i=0;i<10-ring*2;i++){const m=new T.Mesh(new T.SphereGeometry(.2,10,8),fl.userData.m||(fl.userData.m=new T.MeshStandardMaterial({color:'#f6c9cf',roughness:.6})));m.scale.set(.42,1.3-ring*.15,.16);const a=i/(10-ring*2)*Math.PI*2+ring*.3,ti=1.05-ring*.35;m.position.set(Math.sin(a)*.24*ti,.18,Math.cos(a)*.24*ti);m.rotation.set(ti*.8,0,0);const w=new T.Group();w.rotation.y=a;m.position.set(0,.16,.2*ti);w.add(m);fl.add(w)}fl.position.set(2.75,.02,HERO.z+1.2);sc.add(fl);
 const frog=makeFrog();sc.add(frog.g);frog.g.position.copy(HERO).setY(.12);
 const shC=document.createElement('canvas');shC.width=shC.height=64;const sx=shC.getContext('2d');const gr=sx.createRadialGradient(32,32,6,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');sx.fillStyle=gr;sx.fillRect(0,0,64,64);const sh=new T.Mesh(new T.PlaneGeometry(4,3.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(shC),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.035;frog.g.add(sh);
 // nubes, lluvia, luciérnagas
 const pc=document.createElement('canvas');pc.width=pc.height=128;const px=pc.getContext('2d');const g2=px.createRadialGradient(64,64,4,64,64,64);g2.addColorStop(0,'rgba(255,255,255,.9)');g2.addColorStop(.5,'rgba(255,255,255,.4)');g2.addColorStop(1,'rgba(255,255,255,0)');px.fillStyle=g2;px.fillRect(0,0,128,128);const pt=new T.CanvasTexture(pc);const cm=new T.SpriteMaterial({map:pt,transparent:true,depthWrite:false,fog:false,opacity:.5});const clouds=new T.Group();for(let i=0;i<13;i++){const g=new T.Group();for(let j=0;j<4;j++){const s=new T.Sprite(cm);s.position.set((j-1.5)*4+Math.random()*2,Math.random()*1.8,Math.random()*2);const z=6+Math.random()*5;s.scale.set(z,z*.6,1);g.add(s)}g.position.set(-55+Math.random()*110,13+Math.random()*13,-52+Math.random()*24);clouds.add(g)}sc.add(clouds);
 const NR2=700,rp=new Float32Array(NR2*6),rs=[];for(let i=0;i<NR2;i++)rs.push([(Math.random()-.5)*22,Math.random()*14,(Math.random()-.5)*22,11+Math.random()*6]);const rgeo=new T.BufferGeometry();rgeo.setAttribute('position',new T.BufferAttribute(rp,3));const rain=new T.LineSegments(rgeo,new T.LineBasicMaterial({color:'#cfe8ea',transparent:true,opacity:.42}));rain.frustumCulled=false;sc.add(rain);
 const fp=[];for(let i=0;i<60;i++)fp.push((Math.random()-.5)*13,.4+Math.random()*3.4,HERO.z-5+Math.random()*8);const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(fp,3));const fly=new T.Points(fg,new T.PointsMaterial({color:'#ffd35a',size:.13,map:pt,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sc.add(fly);
 const st={rain:0,cloud:.3,storm:false,view:'hero',flash:0,nb:3,t:0};
 const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
 function setSky(code,isDay,cl){const h=+new Date().toLocaleString('en-GB',{timeZone:'America/Argentina/Cordoba',hour:'2-digit',hour12:false})%24;const d=isDay==null?(h>=6&&h<20):!!isDay;const dusk=(h>=18&&h<21)||(h>=5&&h<7);
  const wet=code>=50;st.rain=code>=95?1:code>=80?.75:code>=60?.7:code>=50?.35:0;st.storm=code>=95;st.cloud=cl==null?.25:cl/100;const g=wet?.75:st.cloud*.4;
  let a=d?'#2f86ad':'#071a26',b=d?'#cfe3cf':'#1c4a4c',c='#ffd68a';if(dusk){a=d?'#345f86':'#122a40';b='#f0a35c';c='#ff9a4a'}
  const u=sky.material.uniforms;u.a.value.copy(mix(a,d?'#5b6f74':'#0a171c',g));u.b.value.copy(mix(b,d?'#a7b3ab':'#22383a',g));u.c.value.copy(new T.Color(c)).multiplyScalar(d||dusk?1-g:.12);u.sd.value.set(-.45,d&&!dusk?.55:.16,-1);sun.position.set(-7,d?11:7,HERO.z+9);sun.target.position.copy(HERO);
  sun.color.set(d?(dusk?'#ffbf80':'#fff0d2'):'#9cc3d6');sun.intensity=d?2.5-g*1.2:1.35;hemi.intensity=d?1.15:.75;stars.material.opacity=d?0:.9*(1-st.cloud);fly.visible=!d;cm.opacity=.1+st.cloud*.5;cm.color.set(wet?(d?'#8d999a':'#33454a'):(d?'#ffffff':'#5a7076'));sc.fog.color.copy(u.b.value);wu.fc.value.copy(u.b.value);wu.a.value.copy(mix(d?'#1d5550':'#082220','#0b1c1c',g*.5));wu.b.value.copy(mix(b,a,.25).lerp(new T.Color('#4d5f60'),g*.4)).multiplyScalar(.85);wu.rain.value=st.rain;rain.visible=st.rain>0;rain.geometry.setDrawRange(0,Math.floor(NR2*st.rain)*2)}
 let selI=0;
 function data(sel){selI=sel;pins.forEach((p,i)=>{const w=W.now&&W.now[i],on=i===sel;const show=on||BIG.includes(LOC[i].n);p.show=show;draw(p.lb,LOC[i].n+(w?` ${Math.round(w.c.temperature_2m)}°`:''),on?'#2a1b12':'#f5e9cf',on?'#f2b021':null,on);const q=w?w.c.temperature_2m:null;p.d.material.color.set(q==null?'#f5e9cf':q>=38?'#e4483a':q>=30?'#f2902b':q>=22?'#f2d06a':'#7cc4c9');p.d.scale.setScalar(on?1.7:1);p.lb.renderOrder=on?9:5});
  let worst=0;gauges.forEach(g=>{const l=lvl(g.s);worst=Math.max(worst,l.st);const h=Math.max(.05,Math.min(11.8,l.v)/12*2);g.col.scale.y=h;g.col.position.y=h/2;const c=['#2f9fc4','#f2b021','#e4483a'][l.st];g.col.material.color.set(c);g.col.material.emissive.set(c);draw(g.lb,fm(l.v)+' m',l.st===1?'#2a1b12':'#fff',c,true)});
  riv.Paraguay.h.value=worst===2?1:worst*.4;riv.Paraguay.w.value=1+worst*.45;FLOW.forEach(f=>{const x=flow(f);riv[f.k].w.value=x&&x.next==='sube'?1.45:1});
  const w=W.now&&W.now[sel];setSky(w?w.c.weather_code:0,w?w.c.is_day:null,w?w.c.cloud_cover:null)}
 // cámara y vistas
 let tw=null,jump=null;const asp=()=>innerWidth/innerHeight;
 function pose(v){const a=asp();if(v==='hero'){const d=a<.75?11.4:a<1.2?9:8.6;return[new T.Vector3(1.2,2.7,HERO.z+d),new T.Vector3(0,a<.75?1.2:1.35,HERO.z)]}
  const d=a<.75?13.2/a:13.5;const tg=new T.Vector3(.45,0,a<.75?1.2:.6);return[new T.Vector3(.45,d*.84,tg.z+d*.55),tg]}
 function go(v){st.view=v;const[p,t]=pose(v);tw={a:cam.position.clone(),b:p,c:ctl.target.clone(),d:t,k:0};ctl.enabled=false;hop(v==='hero'?-1:selI);ctl.minDistance=v==='hero'?6:5;ctl.maxDistance=v==='hero'?15:46}
 function hop(i){const map=i>=0;const b=map?V(LOC[i].lo,LOC[i].la,H+.12):HERO.clone().setY(.12);jump={a:frog.g.position.clone(),b,s0:frog.g.scale.x,s1:map?.36:1,k:0,h:map?1.6:3}}
 const rc=new T.Raycaster(),mp=new T.Vector2();let dn=null;cv.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);cv.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>9)return;mp.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);rc.setFromCamera(mp,cam);
  if(rc.intersectObject(frog.g,true).length)return onPick('frog');if(st.view!=='map')return;let best=-1,bd=46;const v=new T.Vector3();pins.forEach((p,i)=>{p.g.getWorldPosition(v);v.project(cam);const d=Math.hypot((v.x+1)/2*innerWidth-e.clientX,(1-v.y)/2*innerHeight-e.clientY);if(d<bd){bd=d;best=i}});if(best>=0)onPick(best)});
 function size(){r.setSize(innerWidth,innerHeight,false);cam.aspect=asp();cam.updateProjectionMatrix();if(!tw){const[p,t]=pose(st.view);cam.position.copy(p);ctl.target.copy(t)}}addEventListener('resize',size);
 const ez=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;let slow=0,fr=0;
 function step(dt){st.t+=dt;const t=st.t;wu.t.value=t;for(const n in riv)riv[n].t.value=t;
  if(tw){tw.k=Math.min(1,tw.k+dt/1.7);const e=ez(tw.k);cam.position.lerpVectors(tw.a,tw.b,e);ctl.target.lerpVectors(tw.c,tw.d,e);if(tw.k===1){tw=null;ctl.enabled=true}}
  if(jump){jump.k=Math.min(1,jump.k+dt/1.25);const e=jump.k;frog.g.position.lerpVectors(jump.a,jump.b,e);frog.g.position.y+=Math.sin(e*Math.PI)*jump.h;frog.g.scale.setScalar(jump.s0+(jump.s1-jump.s0)*e);if(e===1)jump=null}else if(st.view==='hero')frog.g.position.y=.12+Math.sin(t*1.1)*.025;
  nest.position.y=Math.sin(t*1.1)*.025;frog.g.rotation.y=st.view==='hero'?.12:Math.atan2(cam.position.x-frog.g.position.x,cam.position.z-frog.g.position.z);
  frog.update(dt,t);ctl.update();clouds.children.forEach((c,i)=>{c.position.x+=dt*(.25+i*.02);if(c.position.x>60)c.position.x=-60});
  if(rain.visible){const o=ctl.target;for(let i=0;i<NR2*st.rain;i++){const q=rs[i];q[1]-=q[3]*dt;if(q[1]<0)q[1]+=14;const j=i*6;rp[j]=rp[j+3]=o.x+q[0];rp[j+3]+=.05;rp[j+1]=q[1];rp[j+4]=q[1]+.42;rp[j+2]=rp[j+5]=o.z+q[2]}rgeo.attributes.position.needsUpdate=true}
  if(fly.visible){fly.material.opacity=.55+.45*Math.sin(t*2.2);fly.position.y=Math.sin(t*.6)*.2}
  if(st.storm){st.nb-=dt;if(st.nb<0){st.nb=4+Math.random()*7;st.flash=.55;onPick('trueno')}}st.flash=Math.max(0,st.flash-dt*1.6);sky.material.uniforms.f.value=st.flash;
  const mv=st.view==='map';pins.forEach(p=>{p.lb.visible=mv&&p.show;p.lb.position.y=.62});gauges.forEach(g=>g.g.visible=mv);pins[selI].lb.position.y=1.75;
  r.render(sc,cam);
  fr++;slow+=dt;if(fr===70){if(slow/70>.036&&pr>.8){pr=Math.max(.8,pr*.82);r.setPixelRatio(pr);r.setSize(innerWidth,innerHeight,false)}fr=0;slow=0}}
 size();data(0);{const[p,t]=pose('hero');cam.position.copy(p);ctl.target.copy(t);ctl.minDistance=6;ctl.maxDistance=15}
 return{step,go,hop,data,frog,st,setSky,cam,ctl,r,sc}}
