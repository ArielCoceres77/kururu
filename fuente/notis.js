// Noticias: tarjetas de hoy o de ayer, en carrusel. Salen de «noticias», en inundacion.json. Las usan el cartel, el panel, Inundación y el vivo.
import{INF,reciente,fd,fm}from'./data.js';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const G={buena:['#2f6b3a','Buena noticia'],alerta:['#a86f00','Atención'],grave:['#b32a20','Importante'],dato:['#1c6a87','Dato']};
export const mapa=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
export const notis=()=>(INF.noticias||[]).filter(n=>reciente(n.f));
const mv=c=>c>0?`subió ${c} ${c===1?'centímetro':'centímetros'}`:c<0?`bajó ${-c} ${c===-1?'centímetro':'centímetros'}`:'quedó igual';
const filas=n=>n.L&&n.L.length?` ${n.L.map(x=>`${x[0]} ${mv(x[1])}`).join(', ').replace(/, ([^,]*)$/,' y $1')}.`:'';
const aviso=n=>n.no?' Es un parte que no es oficial.':'';
// Lo que se dice en voz alta
export const notiTxt=(n,corto)=>`${n.tt}.${filas(n)} ${n.t}${corto?'':aviso(n)}`;
export const notisTxt=(L=notis())=>L.length?`Estas son las noticias. ${L.map((n,i)=>notiTxt(n,L[i+1]&&L[i+1].no)).join(' ')}`:'No tengo noticias cargadas de hoy ni de ayer.';
export const pideNotis=q=>/\b(noticias?|noticiero|novedades)\b/i.test(q);
export function notisH(){const L=notis();if(!L.length)return'<p>No tengo noticias cargadas de hoy ni de ayer.</p>';
 return`<div class="nt"><div class="nts" tabindex="0" role="group" aria-label="Noticias. Deslizá para ver la siguiente">${L.map((n,i)=>`<article style="--c:${(G[n.g]||G.dato)[0]}"><header><b>${(G[n.g]||G.dato)[1]}</b><span>${i+1} de ${L.length}</span></header><h3>${esc(n.tt)}</h3>${n.L&&n.L.length?`<ul>${n.L.map(x=>`<li><b>${esc(x[0])}</b>${x[2]?`<span>${fm(x[2])} m</span>`:''}<i class="${x[1]>0?'su':x[1]<0?'ba':''}">${x[1]>0?'▲ +':x[1]<0?'▼ −':'● '}${Math.abs(x[1])} cm</i></li>`).join('')}</ul>`:''}<p>${esc(n.t)}</p>${n.mp?`<a class="mp" href="${mapa(n.mp)}" target="_blank" rel="noopener">Ver en el mapa</a>`:''}<small>${fd(n.f)}${n.m?', '+esc(n.m):''}. ${n.no?'<b>No oficial.</b> ':''}${n.u?`<a href="${esc(n.u)}" target="_blank" rel="noopener">${esc(n.s)}</a>`:esc(n.s)}</small></article>`).join('')}</div><div class="ntb"><button data-ng="-1" aria-label="Noticia anterior">‹</button><button data-nt>Que las cuente Kururú</button><button data-ng="1" aria-label="Noticia siguiente">›</button></div></div>`}
