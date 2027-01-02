"""Controla inundacion.json antes de publicar. Uso: python3 fuente/valida.py (desde la raíz del repo)."""
import json,re,sys
a=open('inundacion.json',encoding='utf8').read();j=json.loads(a);E=[]
D=r'^20\d\d-\d\d-\d\d$'
def ok(c,m):
    if not c:E.append(m)
for k in ['fecha','hora','medidas','medidasFuente','barrios','textos','ayuda','centros','defensa','lugares','prono','fotos']:ok(k in j,'falta '+k)
ok(re.match(D,j['fecha']),'fecha');ok(re.match(r'^\d\d:\d\d$',j['hora']),'hora')
for i,L in j['medidas'].items():
    t=[x[0] for x in L];ok(t==sorted(t),'medidas sin orden '+i)
    for f,v in L:ok(re.match(r'^20\d\d-\d\d-\d\dT\d\d:\d\d$',f) and 0<v<13,f'medida rara {i} {f} {v}')
for b in j['barrios']:
    ok(b['c'] in('agua','lluvia','borde','alto','fuera'),'categoría '+b['n'])
    if b['c'] in('agua','lluvia'):ok(all(b.get(x) for x in 'ftsu') and re.match(D,b['f']) and b['u'].startswith('https://'),'faltan fecha, texto o fuente en '+b['n'])
    if 'p' in b:ok(-26.3<b['p'][0]<-26.05 and -58.35<b['p'][1]<-58.05,'punto raro '+b['n'])
for l in j['lugares']:
    ok(re.match(D,l['f']) and l['u'].startswith('https://'),'lugar '+l['n'])
    a=l.get('ad');ok(not a or re.match(D,a['f']) and a['t'] and a['s'] and a['u'].startswith('https://'),'ad (adónde van) sin fecha, texto o fuente en '+l['n'])
for x in j['barrios']+j['lugares']:ok(len(x.get('r','')+x.get('rn',x['n'].split(' (')[0]))<=48 or 'r' not in x,'frase larga para el cartel: '+x['n'])
for x in j.get('noticias',[]):
    n=x.get('tt','sin título');ok(re.match(D,x['f']) and x['t'] and x['s'] and x.get('g') in('buena','alerta','grave','dato'),'noticia '+n);ok(x.get('u','https://').startswith('https://') and ('u' in x or x.get('no')),'noticia sin enlace: solo si es no oficial: '+n)
    ok(len(x.get('n','Noticias')+x.get('r',''))<=48,'frase larga para el cartel: '+n);ok(all(len(r) in(2,3) and isinstance(r[1],int) and abs(r[1])<100 for r in x.get('L',[])),'filas de la noticia '+n)
for f in j['fotos']:ok(re.match(D,f['f']) and f['capa'] in('HLS_S30_Nadir_BRDF_Adjusted_Reflectance','HLS_L30_Nadir_BRDF_Adjusted_Reflectance'),'foto '+f['f'])
S=j.get('serie') or {}
for k in('ina','ina55','pref'):
    L=S.get(k,[]);t=[x[0] for x in L];ok(t==sorted(set(t)),'serie.'+k+' sin orden o con días repetidos')
    for x in L:ok(re.match(D,x[0]) and 0<x[2 if k=='pref' else 1]<13,f'serie.{k} {x[0]}')
for x in S.get('pref',[]):ok(re.match(r'^(\d\d:\d\d)?$',x[1]) and x[3] and x[4].startswith('https://'),'serie.pref sin hora válida o sin fuente '+x[0])
P=j.get('parana') or {}
if P.get('largo'):
    L=P['largo'];ok(re.match(D,L['f']) and re.match(D,L['hasta']) and L['id'] in(19,20) and 4<L['v']<11 and L['s'] and L['u'].startswith('https://'),'parana.largo')
if P.get('informe'):
    L=P['informe'];ok(re.match(D,L['f']) and L['t'] and L['u'].startswith('https://'),'parana.informe')
C=j.get('cuenca')
if C:
    ok(re.match(D,C['f']) and C['s'] and C['u'].startswith('https://'),'cuenca');ok('Asunción' in [x[0] for x in C['l']],'cuenca sin Asunción')
    for n,z,f,v,d in C['l']:ok(n and z and re.match(D,f) and f<=C['f'] and -2<v<13 and isinstance(d,int) and abs(d)<100,'cuenca: '+n)
for b in j.get('barreras',[]):
    n=b.get('n','sin nombre');ok(b.get('e') in('rota','riesgo','obra','contiene','duda'),'estado de barrera '+n);H=b.get('h',[]);ok(H,'barrera sin historial '+n)
    ok([x['f'] for x in H]==sorted([x['f'] for x in H],reverse=True),'historial sin orden, va lo nuevo primero: '+n)
    for x in H:ok(re.match(D,x['f']) and x['t'] and x['q'] in('a','m','v') and x['s'] and (x['u'].startswith('https://') if 'u' in x else b['e']=='duda'),'historial de barrera '+n)
    if 'p' in b:ok(-26.3<b['p'][0]<-26.05 and -58.35<b['p'][1]<-58.05,'punto raro en barrera '+n)
for i,n in (j.get('noof') or {}).items():ok(i in('57','55') and re.match(r'^20\d\d-\d\d-\d\dT\d\d:\d\d$',n['t']) and 0<n['v']<13 and n['s'] and n['u'].startswith('https://'),'marca no oficial '+i)
for c in j.get('calles',[]):
    ok(c.get('e') in('cortada','riesgo','abierta') and re.match(D,c['f']) and all(c.get(k) for k in('n','l','r','t','s','v')),'calle '+c.get('n','?'))
    ok(len(c.get('c',[]))>1 and all(-26.235<=p[0]<=-26.115 and -58.25<=p[1]<=-58.1 for p in c.get('c',[])),'trazado de '+c['n']);ok(len(c['v'])==3 and len(c['l'])<=26,'vista o cartel de '+c['n'])
    if 'u' in c:ok(c['u'].startswith('https://'),'enlace de '+c['n'])
ok('—' not in a,'hay rayas largas');ok('<' not in a,'hay etiquetas HTML')
if E:print('\n'.join(E));sys.exit(1)
print('OK',j['fecha'],j['hora'],len(j['barrios']),'barrios')
