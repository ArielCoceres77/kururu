import{LOC,ST,FLOW,QUIET,W,norm,wmo,lvl,flow,pron,fm,fd,VB,MODELS,dateAt,dow,longd}from'./data.js';
const m2=v=>{const c=Math.round(v*100),m=Math.floor(c/100),r=c%100;return r?`${m} metros con ${r} centímetros`:`${m} metros`};
const viejo=a=>a<=0?'de hoy':a===1?'de ayer':`de hace ${a} días`;const cap=s=>s[0].toUpperCase()+s.slice(1);
export function findPlace(q){const s=' '+norm(q)+' ';let b=-1,L=0;LOC.forEach((l,i)=>{const n=norm(l.n);if(s.includes(' '+n+' ')&&n.length>L){b=i;L=n.length}});
 if(b<0){const al=[['juarez','Ingeniero Juárez'],['lomitas','Las Lomitas'],['fontana','Comandante Fontana'],['laishi','San Francisco de Laishí'],['escolar','Villa Escolar'],['capital','Formosa'],['naineck','Laguna Naineck'],['tacaagle','Misión Tacaaglé'],['belgrano','General Belgrano'],['colorado','El Colorado'],['potrillo','El Potrillo'],['yema','Laguna Yema'],['estanislao','Estanislao del Campo'],['villafane','Mayor Villafañe'],['213','Villa Dos Trece'],['he he','Riacho He-Hé']];for(const[k,n]of al)if(s.includes(' '+k+' '))b=LOC.findIndex(l=>l.n===n)}return b}
// día pedido: {d} un día, {n} un rango desde hoy, {fuera} más allá de 15 días
const NUM={dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,doce:12,quince:15,veinte:20};
export function when(q){const s=' '+norm(q)+' ';const num=x=>NUM[x]||+x;const N='(\\d+|'+Object.keys(NUM).join('|')+')';let m;
 if((m=s.match(new RegExp(`(?:proximos|siguientes|estos|hasta|por) (?:los )?(?:proximos )?${N} dias`)))){const n=num(m[1]);return n>15?{n:15}:{n}}
 if((m=s.match(new RegExp(`(?:en|dentro de) ${N} dias`)))){const d=num(m[1]);return d>14?{fuera:1}:{d}}
 if(s.includes(' semana que viene ')||s.includes(' proxima semana '))return{n:12,from:Math.max(1,(8-new Date(dateAt(0)+'T12:00').getDay())%7||7)};
 if(s.includes(' fin de semana ')){const w=new Date(dateAt(0)+'T12:00').getDay();const f=w===0?0:6-w;return{n:f+(w===0?1:2),from:f}}
 if(s.includes(' quincena ')||s.includes(' proximos dias ')&&0)return{n:15};if(s.includes(' semana ')||s.includes(' proximos dias ')||s.includes(' que dias '))return{n:s.includes(' semana ')?7:10};
 if(s.includes(' pasado manana '))return{d:2};
 const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
 if((m=s.match(new RegExp(`(\\d{1,2}) de (${MES.join('|')})`)))||(m=s.match(/ (?:el|dia) (?:dia )?(\d{1,2}) /))){for(let i=0;i<15;i++){const[,mo,da]=dateAt(i).split('-');if(+da===+m[1]&&(!m[2]||MES[mo-1]===m[2]))return{d:i}}return{fuera:1}}
 const D=['domingo','lunes','martes','miercoles','jueves','viernes','sabado'];for(const x of D)if(s.includes(' '+x+' ')){for(let i=0;i<7;i++)if(norm(dow(dateAt(i)))===x)return{d:i<=1&&s.includes(' que viene ')?i+7:i}}
 if(s.includes(' manana ')&&!s.includes(' esta manana '))return{d:1};return{d:0,def:!s.includes(' hoy ')}}
export function rain(i,d){if(W.modelsFor!==i)return null;const a=MODELS.map(m=>W.models[m[0]]).filter(Boolean).map(x=>x.precipitation_sum[d]).filter(v=>v!=null);return a.length?[a.filter(v=>v>=1).length,a.length]:null}
// Confianza: cuántos modelos coinciden y qué tan lejos está el día
export function conf(i,d){const r=rain(i,d);const ag=r?Math.max(r[0],r[1]-r[0])/r[1]:0;let k=0;if(r){if(d<=3&&r[1]>=4&&ag>=.8)k=2;else if(d<=7&&r[1]>=3&&ag>=.65)k=1}else k=d<=3?1:0;return{k,r,t:['baja','media','alta'][k]}}
function prTxt(s,d,def){const p=pron(s);if(!p)return'';const L=p.r[p.r.length-1];let x=L,out='';if(!def){const f=p.r.find(r=>r[0]===dateAt(d));if(f)x=f;else out=`El pronóstico oficial llega solo hasta el ${fd(L[0]).replace('/',' del ')}. `}
 const i=[...Array(16).keys()].find(k=>dateAt(k)===x[0]);const v=lvl(s).v,t=x[2]>v+.05?'seguiría subiendo':x[2]<v-.05?'estaría bajando':'quedaría parecido';return` ${out}El INA pronostica que ${t}: ${longd(i)} estaría entre ${m2(x[1])} y ${m2(x[3])}.`}
export function stTxt(s,d=0,def=true){const l=lvl(s);const e=['por debajo del nivel de alerta','en nivel de alerta','por encima del nivel de evacuación'][l.st];
 let t=`En ${s.n}, el río Paraguay marca ${m2(l.v)}, ${e}. `;if(l.d!=null)t+=l.d>.005?`Subió ${Math.round(l.d*100)} centímetros en un día. `:l.d<-.005?`Bajó ${Math.round(-l.d*100)} centímetros en un día. `:'No cambió en el último día. ';
 return t+`El dato es ${viejo(l.age)}${s.saved?', guardado, porque no pude actualizarlo':''}.`+prTxt(s,d,def)}
const stSrc=s=>`INA y Prefectura, medido el ${fd(lvl(s).when)}${pron(s)?`. Pronóstico INA del ${fd(pron(s).e||dateAt(0))}`:''}`;
function flTxt(k){const f=FLOW.find(x=>x.k===k),r=flow(f),q=QUIET.find(x=>x.rio===k);let t='';
 if(q.s){const a=q.s[q.s.length-1];t=`El medidor de ${q.n} marca ${m2(a[1])}, dato del ${fd(a[0])}. `}else t=`Del ${k} no tengo una medición oficial al día: el medidor de ${q.n} no está informando. `;
 if(r)t+=`Según un modelo mundial, el caudal ${VB(r)}. ${r.far?`A diez días, la tendencia es que ${{sube:'esté más alto que hoy',baja:'esté más bajo que hoy','se mantiene':'siga parecido'}[r.far]}. `:''}Es una estimación, no una medición. `;else t+='Tampoco pude traer la estimación del modelo. ';
 return t+(k==='Bermejo'?'Consultá el parte de la COREBE.':'Consultá el alerta de la Comisión del Pilcomayo.')}
export const SAFE='Si estás en zona de riesgo, seguí a Defensa Civil, teléfono 103. No cruces agua en movimiento, ni a pie ni en auto.';
const has0=(s,a)=>a.some(x=>s.includes(x));
export const isWeather=q=>has0(norm(q),['llov','lluev','lluvia','tormenta','paraguas','manana','pronostico','semana','modelo','dias','lunes','martes','miercoles','jueves','viernes','sabado','domingo','enero','diciembre']);
export function answer(q,sel){const s=norm(q);const p=findPlace(q);const i=p>=0?p:sel;const L=LOC[i];const has=(...a)=>has0(s,a);const R=(text,view,src,mood)=>({sel:p>=0?p:null,text,view:view||null,src:src||'',mood:mood||'ok'});
 if(has('evacu','ayuda','emergencia','auxilio','inunda','socorro')&&!has('va a evacu'))return R(`${SAFE} Emergencia médica es el 107, bomberos el 100 y Prefectura el 106.`,'ayuda','Defensa Civil','grave');
 const W1=when(q);
 if(has('rio ','crecida','creciente','altura','agua subi','pilcomayo','paraguay','bermejo','hidrometr')||/ rio$|^rio$/.test(' '+s)){
  const st=k=>{const l=lvl(ST[k]);return R(stTxt(ST[k],W1.d??Math.min(14,(W1.n||1)-1),!!W1.def||W1.n!=null||!!W1.fuera),null,stSrc(ST[k]),l.st?'grave':'ok')};const fl=(k,x='')=>R(flTxt(k)+x,null,'GloFAS, modelo mundial','duda');
  if(has('puerto bermejo'))return st(2);if(has('bermejo'))return fl('Bermejo');if(has('puerto pilcomayo'))return st(0);if(has('pilcomayo'))return fl('Pilcomayo',' Y ojo: el medidor de Puerto Pilcomayo mide el río Paraguay.');
  if(p>=0){if(L.n==='Clorinda')return st(0);if(L.n==='Formosa')return st(1);if(['El Colorado','Villa Dos Trece','Laguna Yema','Mayor Villafañe'].includes(L.n))return fl('Bermejo');if(L.n==='El Potrillo')return fl('Pilcomayo');
   const o=st(1);o.text=(['Herradura','Villa Escolar'].includes(L.n)?`En ${L.n} no hay medidor al día. El más cercano aguas arriba: `:`En ${L.n} no tengo un medidor de río. `)+o.text;return o}
  return st(1)}
 const w=W.now&&W.now[i];const old=W.at&&Date.now()-W.at>36e5?` Ojo, este dato tiene ${Math.round((Date.now()-W.at)/36e5)} horas.`:'';
 if(has('alerta','aviso'))return R('Las alertas oficiales las emite el Servicio Meteorológico Nacional. Te dejo el botón para abrirlas. Yo no las invento ni las adivino.','fuentes','','duda');
 if(has('quien sos','como te llam','tu nombre','que sos'))return R('Soy Kururú, sapo en guaraní. Vivo en Formosa, miro el cielo y cuido los ríos. Preguntame por el tiempo de tu pueblo.');
 if(has('que podes','que sabes','ayudas'))return R('Preguntame, por ejemplo: ¿va a llover el domingo en Pirané? O: ¿cómo está el río en Clorinda?');
 if(has('croa','canta'))return R('¡Croá, croá!',null,'','lluvia');if(has('gracias','genial'))return R('¡De nada! Croá.');
 if(isWeather(q)||has('agua')){if(!w)return R('Todavía no pude traer el pronóstico. Revisá la conexión y tocá actualizar.',null,'','duda');
  if(W1.fuera)return R('Más allá de quince días nadie puede decirlo con seriedad, y yo tampoco. Preguntame por una fecha más cercana.',null,'','duda');
  const nm=(d=0)=>{const r=rain(i,d);return r?`${r[1]} ${r[1]===1?'modelo mundial':'modelos mundiales'}`:'Open-Meteo'};
  if(W1.n){const to=Math.min(W1.n,w.d.time.length),fr=W1.from||0;const A=[],B=[];for(let d=fr;d<to;d++){const pr=w.d.precipitation_probability_max[d],r=rain(i,d);const wet=(pr!=null&&pr>=50)||(r&&r[0]/r[1]>=.6);if(wet)(d<=6&&conf(i,d).k>0?A:B).push(longd(d))}
   let t=`En ${L.n}, ${fr?'en esos días':`en los próximos ${to} días`}: `;t+=A.length?`lo más firme es lluvia ${A.join(', ')}. `:'no veo ninguna lluvia firme. ';if(B.length)t+=`Con menos seguridad, podría llover ${B.join(', ')}. `;if(to>7)t+='Después de una semana es solo una tendencia, así que volvé a preguntarme.';return R(t+old,null,nm(),A.length?'lluvia':'ok')}
  const di=Math.min(W1.d,w.d.time.length-1),pr=w.d.precipitation_probability_max[di],mm=w.d.precipitation_sum[di],c=conf(i,di);
  let t=`${cap(longd(di))} en ${L.n}, ${pr==null?'no tengo la probabilidad de lluvia':`la probabilidad de lluvia es del ${pr} por ciento`}, con máxima de ${Math.round(w.d.temperature_2m_max[di])} y mínima de ${Math.round(w.d.temperature_2m_min[di])} grados.`;if(mm>=1)t+=` Se esperan unos ${Math.round(mm)} milímetros.`;
  if(c.r)t+=(c.r[0]===c.r[1]&&c.r[1]>1?` Los ${c.r[1]} modelos dan lluvia.`:` De ${c.r[1]} modelos, ${c.r[0]===0?'ninguno da':c.r[0]===1?'uno da':c.r[0]+' dan'} lluvia.`)+` Confianza ${c.t}.`;if(di>7)t+=' Tan lejos es solo una tendencia.';if(pr>=60&&c.k)t+=' Yo ya estoy cantando.';return R(t+old,null,nm(di),pr>=60?'lluvia':'ok')}
 if(has('hola','buen dia','buenas','kururu')&&s.split(' ').length<4&&p<0)return R(hello(sel));
 if(has('calor','frio','temperatura','grados','tiempo','clima','viento','humedad','sensacion','hace','afuera')||p>=0){if(!w)return R(`Todavía no pude traer el tiempo de ${L.n}. Revisá la conexión y tocá actualizar.`,null,'','duda');const c=w.c;
  if(has('viento'))return R(`En ${L.n} el viento es de ${Math.round(c.wind_speed_10m)} kilómetros por hora, con ráfagas de ${Math.round(c.wind_gusts_10m)}.${old}`,null,'Open-Meteo');
  let t=`En ${L.n} hay ${Math.round(c.temperature_2m)} grados y está ${wmo(c.weather_code)}. La sensación es de ${Math.round(c.apparent_temperature)}, con ${c.relative_humidity_2m} por ciento de humedad.`;if(c.apparent_temperature>=38)t+=' Tomá agua, buscá la sombra y cuidá a los chicos y a los mayores.';return R(t+old,null,'Open-Meteo',c.weather_code>=50?'lluvia':'ok')}
 return R('Eso no lo sé: yo entiendo de tiempo y de ríos. Probá con: ¿va a llover mañana en El Colorado?',null,'','duda')}
export function hello(i){const w=W.now&&W.now[i];const r=lvl(ST[1]);let t=`¡Hola! Soy Kururú. `;if(w)t+=`En ${LOC[i].n} hay ${Math.round(w.c.temperature_2m)} grados. `;if(r.st===2)t+='El río Paraguay está por encima del nivel de evacuación. ';return t+'¿Qué querés saber?'}
