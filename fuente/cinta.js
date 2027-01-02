// Cartel del menú principal: va pasando ríos, localidades y barrios, siempre en un renglón y del mismo tamaño.
import{INF,ST,PA,lvl,rioInfo,fm,fd,reciente,noof}from'./data.js';import{notis}from'./notis.js';
const SEG=4800,NIV=['bajo alerta','en alerta','sobre evacuación'],DIR={sube:'crecería en 5 días',baja:'bajaría en 5 días',estable:'seguiría parecido',pico:'llegaría al pico'};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const extra=(s,lug)=>{const n=noof(s);return n?{k:'no'+s.id,c:2,h:`<b>${lug} ${fm(n.v)} m, ${n.of?'Prefectura':'no oficial'}</b> ${fd(n.t)}, ${+n.t.slice(11,13)} h`,go:'rios'}:null};
const alt=(s,rio,lug)=>{const l=lvl(s),n=noof(s);return{k:'rio'+s.id,c:l.st,h:n?`<b>${lug} ${fm(l.v)} m, ${n.of?'INA':'oficial'}</b> ${fd(l.when)}`:`<b>Río ${rio} ${NIV[l.st]}</b> ${lug} ${fm(l.v)} m, ${fd(l.when)}`,go:'rios'}};
const mod=n=>{const x=rioInfo(n);return x.dir?{k:n,c:0,h:`<b>Río ${n}</b> ${DIR[x.dir]}, según un modelo`,go:'rios'}:null};
// Una placa de cada grupo por vuelta. Sin fecha no se muestra nada, y lo que no es de hoy o de ayer sale del cartel.
export function placas(){
 const a=lvl(ST[0]).st>=lvl(ST[1]).st;const pg=[alt(ST[0],'Paraguay','Clorinda'),alt(ST[1],'Paraguay','Formosa')];if(!a)pg.reverse();
 const R=[extra(ST[1],'Formosa'),extra(ST[0],'Clorinda'),pg[0],pg[1],alt(PA[0],'Paraná','Corrientes'),mod('Bermejo'),mod('Pilcomayo')].filter(Boolean);
 const L=INF.lugares.filter(o=>reciente(o.f)).map(o=>({k:'l'+o.n,c:o.g==='grave'?2:1,h:`<b>${esc(o.rn||o.n)}:</b> ${esc(o.r||'mirá las novedades')}, ${fd(o.f)}`,go:'otros'}));
 const B=INF.barrios.map((b,i)=>({b,i})).filter(({b})=>reciente(b.f)&&(b.c==='agua'||b.r)).sort((x,y)=>y.b.f.localeCompare(x.b.f)).map(({b,i})=>({k:'b'+b.n,c:b.c==='agua'?2:1,h:`<b>${esc(b.rn||b.n.replace(/ \(.*/,''))}:</b> ${esc(b.r||'hay agua informada')}, ${fd(b.f)}`,go:'barrio',i}));
 const V=(INF.calles||[]).map((c,i)=>({c,i})).filter(({c})=>reciente(c.f)&&c.e!=='abierta').map(({c,i})=>({k:'v'+c.n,c:c.e==='cortada'?2:1,h:`<b>${esc(c.rn||c.n)}:</b> ${esc(c.r)}, ${fd(c.f)}`,go:'calle',i}));
 const N=notis().filter(n=>n.r).map((n,i)=>({k:'n'+i+n.r,c:{buena:0,dato:0,alerta:1,grave:2}[n.g]||0,h:`<b>${esc(n.n||'Noticias')}:</b> ${esc(n.r)}, ${fd(n.f)}`,go:'noticias'}));
 const G=[N,R,V,L,B].filter(g=>g.length),n=Math.max(...G.map(g=>g.length)),o=[];for(let i=0;i<n;i++)for(const g of G)o.push(g[i%g.length]);return o}
export function cinta(el,{quieta,abrir}){
 let P=[],i=0,at=Date.now(),toca=false,x0=null,mov=false;const quieto=matchMedia('(prefers-reduced-motion:reduce)');
 const nodo=p=>{const s=document.createElement('span');s.innerHTML=p.h;return s};
 const pone=(d=0)=>{const p=P[i];if(!p)return;const viejo=[...el.children];const s=nodo(p);el.className='s'+p.c;el.append(s);
  if(!d||quieto.matches||!s.animate||!viejo.length){viejo.forEach(v=>v.remove());return}
  viejo.slice(0,-1).forEach(v=>v.remove());const v=viejo[viejo.length-1],o={duration:420,easing:'cubic-bezier(.3,.7,.2,1)',fill:'both'};
  s.animate([{transform:`translateX(${d*100}%)`},{transform:'none'}],o);const q=v.animate([{transform:'none'},{transform:`translateX(${-d*100}%)`}],o);q.onfinish=q.oncancel=()=>v.remove()};
 const va=d=>{if(!P.length)return;i=(i+d+P.length)%P.length;at=Date.now();pone(d)};
 const pausa=()=>toca||document.hidden||quieta()||el.matches(':focus-visible')||(matchMedia('(hover:hover)').matches&&el.matches(':hover'));
 setInterval(()=>{if(pausa()){at=Date.now();return}if(Date.now()-at>=SEG)va(1)},250);
 el.addEventListener('pointerdown',e=>{toca=true;x0=e.clientX;mov=false});
 addEventListener('pointerup',e=>{if(!toca)return;toca=false;at=Date.now();const d=e.clientX-x0;if(Math.abs(d)>28){mov=true;va(d<0?1:-1);setTimeout(()=>mov=false,60)}});
 addEventListener('pointercancel',()=>{toca=false});
 el.onclick=()=>{if(mov){mov=false;return}P[i]&&abrir(P[i])};
 // Datos nuevos: se queda en la misma placa y le cambia el texto sin moverla
 return{pinta(){const k=P[i]&&P[i].k,h=P[i]&&P[i].h,c=P[i]&&P[i].c,j=i;P=placas();if(P[j]&&P[j].k===k)i=j;else i=Math.max(0,P.findIndex(p=>p.k===k));const p=P[i];if(p&&(p.h!==h||p.c!==c))pone()},va,get n(){return P.length}}}
