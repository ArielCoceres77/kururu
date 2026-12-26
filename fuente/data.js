import LOC0 from './loc.json';
const fix={'Pirane':'Pirané','Pilagas':'Pilagás','Laishi':'Laishí','Ramon Lista':'Ramón Lista'};
export const LOC=LOC0.map(l=>({n:l[0],la:l[1],lo:l[2],d:fix[l[3]]||l[3]}));
export const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
// Medidores del INA/Prefectura. Valores guardados: consultados el 25/12/2026, para que haya algo sin conexión.
const D0='2026-12-';const ser=(a)=>a.map((v,i)=>[D0+String(10+i).padStart(2,'0'),v]);
export const ST=[
 {id:55,n:'Puerto Pilcomayo',zona:'Clorinda',rio:'Paraguay',la:-25.3667,lo:-57.65,al:5.35,ev:6,s:ser([6.39,6.55,6.86,7.03,7.2,7.53,7.73,7.94,8.09,8.39,8.66,8.83,8.99,9.13,9.24])},
 {id:57,n:'Puerto Formosa',zona:'Formosa capital',rio:'Paraguay',la:-26.1833,lo:-58.1833,al:7.8,ev:8.3,s:ser([6.6,6.74,6.9,7.08,7.27,7.54,7.77,8,8.2,8.56,8.78,9.06,9.3,9.54,9.76])},
 {id:58,n:'Puerto Bermejo',zona:'desembocadura, lado chaqueño',rio:'Paraguay',la:-26.9263,lo:-58.5062,al:6.5,ev:7,s:ser([5.7,5.8,5.87,5.98,6.06,6.45,6.63,6.75,6.93,7.31,7.52,7.72,7.86,8,8.13])}];
ST.forEach(s=>{s.saved=true});
export const QUIET=[{id:2046,n:'El Colorado',rio:'Bermejo'},{id:1978,n:'Misión La Paz',rio:'Pilcomayo'}];
export const FLOW=[
 {k:'Bermejo',n:'Bermejo en El Colorado',la:-26.334,lo:-59.362,q:null},
 {k:'Pilcomayo',n:'Pilcomayo en Misión La Paz',la:-22.378,lo:-62.523,q:null}];
export const MODELS=[['ecmwf_ifs025','ECMWF','Europa'],['gfs_seamless','GFS','Estados Unidos'],['icon_seamless','ICON','Alemania'],['gem_seamless','GEM','Canadá'],['meteofrance_seamless','Météo-France','Francia'],['ukmo_seamless','Met Office','Reino Unido']];
export const W={now:null,at:0,models:{},modelsFor:null};
export const status={ina:'espera',clima:'espera',caudal:'espera',modelos:'espera'};
const LS='kururu1';
const save=()=>{try{localStorage.setItem(LS,JSON.stringify({now:W.now,at:W.at,st:ST.map(s=>({s:s.s,t:s.t,p:s.p})),fl:FLOW.map(f=>({q:f.q,t:f.t}))}))}catch(e){}};
try{const j=JSON.parse(localStorage.getItem(LS)||'null');if(j){W.now=j.now;W.at=j.at;j.st&&j.st.forEach((o,i)=>{if(o.s&&o.s.length&&o.s[o.s.length-1][0]>=ST[i].s[ST[i].s.length-1][0])ST[i].s=o.s;if(o.p)ST[i].p=o.p});j.fl&&j.fl.forEach((o,i)=>Object.assign(FLOW[i],o))}}catch(e){}
async function get(u,ms=20000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{signal:c.signal,cache:'no-store'});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}}
const iso=d=>d.toLocaleDateString('sv-SE',{timeZone:'America/Argentina/Cordoba'});
const day=n=>iso(new Date(Date.now()+n*864e5));
const ina=id=>`https://alerta.ina.gob.ar/pub/datos/datos&timeStart=${day(-15)}&timeEnd=${day(1)}&siteCode=${id}&varId=2&format=json`;
// Pronóstico oficial de altura del INA. La API da 5 valores por día sin rotular: se muestran como rango (menor a mayor).
const KNOWN={55:[1525,312],57:[3127,312]};
const findSer=o=>{if(!o||typeof o!=='object')return null;if(o.seriesid&&o.calid)return o;for(const k in o){const r=findSer(o[k]);if(r)return r}return null};
async function prono(s){if(!KNOWN[s.id])return;let k=KNOWN[s.id];try{const o=findSer((await get(`https://alerta.ina.gob.ar/pub/datos/seriesProno&siteCode=${s.id}&varId=2&format=json`)));if(o)k=[o.seriesid,o.calid]}catch(e){}
 try{const j=await get(`https://alerta.ina.gob.ar/pub/datos/datosProno&timeStart=${day(0)}&timeEnd=${day(16)}&seriesId=${k[0]}&calId=${k[1]}&siteCode=${s.id}&varId=2&format=json`);const m={};(j.data||[]).forEach(r=>{const v=parseFloat(r.valor),d=String(r.timestart).slice(0,10);if(isFinite(v))(m[d]=m[d]||[]).push(v)});
  const r=Object.keys(m).sort().map(d=>{const a=m[d].sort((x,y)=>x-y);return[d,a[0],a[a.length>>1],a[a.length-1]]});if(r.length)s.p={r,e:String((j.responseHeader||{}).forecastdate||'').slice(0,10)}}catch(e){}}
export const pron=s=>{if(!s.p||!s.p.r)return null;const h=day(0);const r=s.p.r.filter(x=>x[0]>=h);if(!r.length)return null;return{r,e:s.p.e}};
export async function loadRivers(){let ok=0;await Promise.all(ST.map(prono));
 await Promise.all(ST.map(async s=>{try{const j=await get(ina(s.id));const a=(j.data||[]).map(r=>[String(r.timestart).slice(0,16).replace(' ','T'),parseFloat(r.valor)]).filter(r=>isFinite(r[1])).sort((a,b)=>a[0]<b[0]?-1:1);if(a.length){s.s=a;s.saved=false;s.t=Date.now();ok++}}catch(e){}}));
 await Promise.all(QUIET.map(async s=>{try{const j=await get(ina(s.id));const a=(j.data||[]).map(r=>[String(r.timestart).slice(0,16).replace(' ','T'),parseFloat(r.valor)]).filter(r=>isFinite(r[1])).sort((a,b)=>a[0]<b[0]?-1:1);s.s=a.length?a:null}catch(e){s.s=null}}));
 status.ina=ok===ST.length?'ok':ok?'parcial':'error';save()}
export async function loadFlow(){let ok=0;await Promise.all(FLOW.map(async f=>{try{const la=[],lo=[];for(const a of[-.05,0,.05])for(const b of[-.05,0,.05]){la.push((f.la+a).toFixed(3));lo.push((f.lo+b).toFixed(3))}
 const j=await get(`https://flood-api.open-meteo.com/v1/flood?latitude=${la}&longitude=${lo}&daily=river_discharge&past_days=7&forecast_days=16`);
 let best=null,m=-1;(Array.isArray(j)?j:[j]).forEach(o=>{const v=o.daily.river_discharge;const x=Math.max(...v.filter(y=>y!=null));if(x>m){m=x;best=o}});
 if(best&&m>20){f.q=best.daily.time.map((t,i)=>[t,best.daily.river_discharge[i]]).filter(r=>r[1]!=null);f.t=Date.now();ok++}else f.q=null}catch(e){}}));status.caudal=ok===2?'ok':ok?'parcial':'error';save()}
export async function loadWeather(){try{const j=await get(`https://api.open-meteo.com/v1/forecast?latitude=${LOC.map(l=>l.la)}&longitude=${LOC.map(l=>l.lo)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&forecast_days=15&timezone=America%2FArgentina%2FCordoba`);
 W.now=j.map(o=>({c:o.current,d:o.daily}));W.at=Date.now();status.clima='ok';save()}catch(e){status.clima=W.now?'guardado':'error'}}
export async function loadModels(i){const l=LOC[i];const out={};W.modelsFor=null;await Promise.all(MODELS.map(async([m])=>{try{const j=await get(`https://api.open-meteo.com/v1/forecast?latitude=${l.la}&longitude=${l.lo}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&forecast_days=15&timezone=America%2FArgentina%2FCordoba&models=${m}`);out[m]=j.daily}catch(e){}}));
 W.models=out;W.modelsFor=i;const n=Object.keys(out).length;status.modelos=n===6?'ok':n?'parcial':'error'}
export const wmo=c=>c==null?'sin dato':c===0?'despejado':c<3?'algo nublado':c===3?'nublado':c<50?'con niebla':c<58?'con llovizna':c<68?'con lluvia':c<78?'con aguanieve':c<83?'con chaparrones':c<95?'con chaparrones fuertes':'con tormenta';
export const icon=(c,d=1)=>c==null?'·':c===0?(d?'☀️':'🌙'):c<3?'⛅':c===3?'☁️':c<50?'🌫️':c<83?'🌧️':'⛈️';
export const lvl=s=>{const a=s.s[s.s.length-1],p=s.s[s.s.length-2];
 let dl=null;if(p){for(let i=s.s.length-2;i>=0;i--){const h=(new Date(a[0])-new Date(s.s[i][0]))/36e5;if(h>=20){if(h<=30)dl=a[1]-s.s[i][1];break}}}
 const age=Math.round((new Date(iso(new Date())+'T00:00')-new Date(a[0].slice(0,10)+'T00:00'))/864e5);
 return{v:a[1],when:a[0],d:dl,age,st:a[1]>=s.ev?2:a[1]>=s.al?1:0}};
export const flow=f=>{if(!f.q||f.q.length<5)return null;const h=day(0);let i=f.q.findIndex(r=>r[0]>=h);if(i<0)return null;const now=f.q[i][1],b=f.q[Math.max(0,i-3)][1],e=f.q[Math.min(f.q.length-1,i+5)][1];const r=(x,y)=>x>y*1.1?'sube':x<y*.9?'baja':'se mantiene';const z=f.q[i+10];return{now,past:r(now,b),next:r(e,now),far:z?r(z[1],now):null,q:f.q,i}};
export const fm=(v,d=2)=>v.toFixed(d).replace('.',',');
export const fd=s=>{const[y,m,d]=s.slice(0,10).split('-');return`${+d}/${+m}`};
export const dn=(s,i)=>i===0?'Hoy':i===1?'Mañana':['dom','lun','mar','mié','jue','vie','sáb'][new Date(s+'T12:00').getDay()];
export const VB=r=>r.past===r.next?{sube:'sube y seguiría subiendo',baja:'baja y seguiría bajando','se mantiene':'se mantiene estable'}[r.past]:`ahora ${r.past} y en cinco días ${{sube:'estaría más alto',baja:'estaría más bajo','se mantiene':'seguiría parecido'}[r.next]}`;
export const dateAt=i=>day(i);
export const dow=(s)=>['domingo','lunes','martes','miércoles','jueves','viernes','sábado'][new Date(s+'T12:00').getDay()];
export const longd=i=>{const s=day(i);const[y,m,d]=s.split('-');return i===0?'hoy':i===1?'mañana':`el ${dow(s)} ${+d}`};
