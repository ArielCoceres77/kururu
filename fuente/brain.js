import{LOC,ST,FLOW,QUIET,W,norm,wmo,lvl,flow,fm,fd,dn,VB,MODELS}from'./data.js';
const m2=v=>{const c=Math.round(v*100);const m=Math.floor(c/100),r=c%100;return r?`${m} metros ${r}`:`${m} metros`};
const viejo=a=>a<=0?'de hoy':a===1?'de ayer':`de hace ${a} días`;
export function findPlace(q){const s=' '+norm(q)+' ';let b=-1,L=0;LOC.forEach((l,i)=>{const n=norm(l.n);if(s.includes(' '+n+' ')&&n.length>L){b=i;L=n.length}});
 if(b<0){const al=[['juarez','Ingeniero Juárez'],['lomitas','Las Lomitas'],['fontana','Comandante Fontana'],['laishi','San Francisco de Laishí'],['escolar','Villa Escolar'],['capital','Formosa'],['naineck','Laguna Naineck'],['tacaagle','Misión Tacaaglé'],['214',''],['belgrano','General Belgrano'],['colorado','El Colorado'],['potrillo','El Potrillo'],['yema','Laguna Yema'],['estanislao','Estanislao del Campo'],['villafane','Mayor Villafañe'],['213','Villa Dos Trece'],['he he','Riacho He-Hé']];for(const[k,n]of al)if(n&&s.includes(' '+k+' '))b=LOC.findIndex(l=>l.n===n)}return b}
export function stTxt(s){const l=lvl(s);const e=['por debajo del nivel de alerta','en nivel de alerta','por encima del nivel de evacuación'][l.st];
 let t=`En ${s.n}, el río Paraguay marca ${m2(l.v)}, ${e}. `;if(l.d!=null)t+=l.d>.005?`Subió ${Math.round(l.d*100)} centímetros en un día. `:l.d<-.005?`Bajó ${Math.round(-l.d*100)} centímetros en un día. `:'No cambió en el último día. ';
 return t+`El dato es ${viejo(l.age)}${s.saved?', guardado, porque no pude actualizarlo':''}.`}
function flTxt(k){const f=FLOW.find(x=>x.k===k),r=flow(f),q=QUIET.find(x=>x.rio===k);let t='';
 if(q.s){const a=q.s[q.s.length-1];t=`El medidor de ${q.n} marca ${m2(a[1])}, dato del ${fd(a[0])}. `}else t=`Del ${k} no tengo una medición oficial al día: el medidor de ${q.n} no está informando. `;
 if(r)t+=`Según un modelo mundial, el caudal ${VB(r)}. Es una estimación, no una medición. `;else t+='Tampoco pude traer la estimación del modelo. ';
 return t+(k==='Bermejo'?'Consultá el parte de la COREBE.':'Consultá el alerta de la Comisión del Pilcomayo.')}
export const SAFE='Si estás en zona de riesgo, seguí a Defensa Civil, teléfono 103. No cruces agua en movimiento, ni a pie ni en auto.';
export function answer(q,sel){const s=norm(q);const p=findPlace(q);const i=p>=0?p:sel;const L=LOC[i];const has=(...a)=>a.some(x=>s.includes(x));const o={sel:p>=0?p:null,view:null};const R=(t,v)=>({...o,text:t,view:v||o.view});
 const pueblo=has('pueblo','puerto','ciudad');
 if(has('evacu','ayuda','emergencia','auxilio','inunda','socorro'))return R(`${SAFE} Emergencia médica es el 107, bomberos el 100 y Prefectura el 106.`,'ayuda');
 if(has('rio','crecida','creciente','altura','agua subi','pilcomayo','paraguay','bermejo','hidrometr')){
  if(has('bermejo')&&!has('puerto bermejo'))return R(flTxt('Bermejo'),'rios');
  if(has('puerto bermejo'))return R(stTxt(ST[2]),'rios');
  if(has('puerto pilcomayo'))return R(stTxt(ST[0]),'rios');
  if(has('pilcomayo'))return R(flTxt('Pilcomayo')+' Y ojo: el medidor de Puerto Pilcomayo mide el río Paraguay.','rios');
  if(p>=0){if(L.n==='Clorinda')return R(stTxt(ST[0]),'rios');if(L.n==='Formosa')return R(stTxt(ST[1]),'rios');if(['El Colorado','Villa Dos Trece','Laguna Yema','Mayor Villafañe'].includes(L.n))return R(flTxt('Bermejo'),'rios');if(L.n==='El Potrillo')return R(flTxt('Pilcomayo'),'rios');
   if(['Herradura','Villa Escolar'].includes(L.n))return R(`En ${L.n} no hay medidor al día. El más cercano aguas arriba: ${stTxt(ST[1])}`,'rios');
   return R(`En ${L.n} no tengo un medidor de río. ${stTxt(ST[1])}`,'rios')}
  return R(`${stTxt(ST[1])} ${stTxt(ST[0])}`,'rios')}
 const w=W.now&&W.now[i];const old=W.at&&Date.now()-W.at>36e5?` Ojo, este dato tiene ${Math.round((Date.now()-W.at)/36e5)} horas.`:'';
 if(has('alerta','aviso'))return R('Las alertas oficiales las emite el Servicio Meteorológico Nacional. Te dejo el botón para abrirlas. Yo no las invento ni las adivino.','fuentes');
 if(has('quien sos','como te llam','tu nombre','que sos'))return R('Soy Kururú, sapo en guaraní. Vivo en Formosa, miro el cielo y cuido los ríos. Preguntame por el tiempo de tu pueblo.');
 if(has('que podes','que sabes','ayudas'))return R('Preguntame, por ejemplo: ¿va a llover mañana en Pirané? O: ¿cómo está el río en Clorinda?');
 if(has('gracias','genial'))return R('¡De nada! Croá.');
 const mod=has('modelo','pronostico','semana','seguro');
 const di=has('pasado manana')?2:has('manana')&&!has('esta manana')?1:0;
 if(has('llov','lluev','lluvia','tormenta','paraguas','agua','manana','pronostico','semana','modelo')){if(!w)return R('Todavía no pude traer el pronóstico. Revisá la conexión y tocá actualizar.');
  if(has('semana')){const n=w.d.time.map((t,k)=>[k<2?dn(t,k).toLowerCase():{dom:'domingo',lun:'lunes',mar:'martes','mié':'miércoles',jue:'jueves',vie:'viernes','sáb':'sábado'}[dn(t,k)],w.d.precipitation_probability_max[k]]).filter(x=>x[1]>=50).map(x=>x[0]);return R((n.length?`En ${L.n}, los días con más chance de lluvia son: ${n.join(', ')}.`:`En ${L.n} no veo días con mucha chance de lluvia esta semana.`)+old,'dias')}
  const pr=w.d.precipitation_probability_max[di],mm=w.d.precipitation_sum[di],dd=['hoy','mañana','pasado mañana'][di];let t=`${dd[0].toUpperCase()+dd.slice(1)} en ${L.n}, ${pr==null?'no tengo la probabilidad de lluvia':`la probabilidad de lluvia es del ${pr} por ciento`}, con máxima de ${Math.round(w.d.temperature_2m_max[di])} y mínima de ${Math.round(w.d.temperature_2m_min[di])} grados.`;if(mm>=1)t+=` Se esperan unos ${Math.round(mm)} milímetros.`;
  const r=rain(i,di);if(r)t+=` De ${r[1]} modelos, ${r[0]} ${r[0]===1?'da':'dan'} lluvia.`;if(pr>=60)t+=' Yo ya estoy cantando.';return R(t+old,'dias')}
 if(has('hola','buen dia','buenas','kururu')&&s.split(' ').length<4&&p<0)return R(hello(sel));
 if(has('calor','frio','temperatura','grados','tiempo','clima','viento','humedad','sensacion','hace','afuera')||p>=0){if(!w)return R(`Todavía no pude traer el tiempo de ${L.n}. Revisá la conexión y tocá actualizar.`);const c=w.c;
  if(has('viento'))return R(`En ${L.n} el viento es de ${Math.round(c.wind_speed_10m)} kilómetros por hora, con ráfagas de ${Math.round(c.wind_gusts_10m)}.${old}`);
  let t=`En ${L.n} hay ${Math.round(c.temperature_2m)} grados y está ${wmo(c.weather_code)}. La sensación es de ${Math.round(c.apparent_temperature)}, con ${c.relative_humidity_2m} por ciento de humedad.`;if(c.apparent_temperature>=38)t+=' Tomá agua, buscá la sombra y cuidá a los chicos y a los mayores.';return R(t+old)}
 return R('Eso no lo sé: yo entiendo de tiempo y de ríos. Probá con: ¿va a llover mañana en El Colorado?')}
export function rain(i,d){if(W.modelsFor!==i)return null;const a=MODELS.map(m=>W.models[m[0]]).filter(Boolean).map(x=>x.precipitation_sum[d]).filter(v=>v!=null);return a.length?[a.filter(v=>v>=1).length,a.length]:null}
export function hello(i){const w=W.now&&W.now[i];const r=lvl(ST[1]);let t=`¡Hola! Soy Kururú. `;if(w)t+=`En ${LOC[i].n} hay ${Math.round(w.c.temperature_2m)} grados. `;if(r.st===2)t+='El río Paraguay está por encima del nivel de evacuación. ';return t+'¿Qué querés saber?'}
