# Kururú

El sapo que sabe del tiempo y los ríos de Formosa. Aplicación 3D con voz, en un solo archivo: `index.html`.

**Abrir:** https://arielcoceres77.github.io/kururu/

Versión de prueba. No es un servicio de emergencia: las alertas las emite el Servicio Meteorológico Nacional y las evacuaciones las decide Defensa Civil (103).

## De dónde salen los datos

| Dato | Fuente | Tipo |
|---|---|---|
| Altura del río Paraguay | INA y Prefectura Naval | Medición oficial |
| Pronóstico de altura en Puerto Formosa y Puerto Pilcomayo | INA | Pronóstico oficial, se muestra como rango |
| Altura y pronóstico del Paraná en Corrientes y Barranqueras | INA y Prefectura Naval | Medición y pronóstico oficial |
| Caudal que larga Yacyretá | INA | Medición |
| Caudal del Bermejo y el Pilcomayo | GloFAS, vía Open-Meteo | Estimación de un modelo |
| Tiempo actual y pronóstico a 15 días | Open-Meteo | Modelos mundiales |
| Comparación de lluvia | ECMWF, GFS, ICON, GEM, Météo-France, Met Office | Modelos mundiales |
| Departamentos | mgaitan/departamentos_argentina | Mapa |

La confianza de cada día (alta, media o baja) sale de dos cosas: qué tan lejos está y cuántos modelos coinciden.

Se puede instalar en el celular o la computadora (`manifest.webmanifest` y `sw.js`). Sin internet muestra los últimos datos guardados.

Las localidades tienen coordenadas aproximadas.

## A los saltos

El botón "A los saltos" hace nacer el mapa y Kururú salta por la provincia. Tiene modo automático y modo manual. Cada localidad tiene su escenario en `fuente/lugares.js`; el orden está en `ORDEN`. Los escenarios son recreaciones, no réplicas exactas.

El sapo cambia de ánimo con el tiempo real: tereré con más de 32 °C, abanico con más de 38 °C, paraguas de camalote si llueve, bufanda con 14 °C o menos.

## El Paraná y Formosa

El Paraná no toca la provincia, pero la afecta por el efecto de remanso: cuando viene alto, frena la salida del Paraguay y el agua se acumula frente a Formosa. La app lo explica en el panel Ríos, con los informes del INA y los estudios que lo respaldan (lista `ESTUDIOS` en `fuente/data.js`). Lo que se dice sobre el Bermejo y el Pilcomayo es una deducción hidráulica, y así figura.

## Ríos y frases

Tocar un río (en el mapa o en el panel Ríos) lleva a su escenario, con una regla que muestra si va a crecer o bajar. El Paraguay usa el pronóstico del INA; el Bermejo y el Pilcomayo, un modelo de caudal.

Las frases del sapo están en `fuente/frases.js`: se puede sumar cualquiera a cada lista. No repite una hasta haberlas dicho todas.

## Cambiar la app

El código está en `fuente/`. Los enlaces de "Voces de Formosa" están en la lista `VOCES` de `app.js`.

```
cd fuente
npm install
python3 build.py
```

Eso vuelve a crear `index.html`.

## Inundación

El botón «Inundación» abre un instructivo 3D de diez pasos sobre la ciudad de Formosa: altura de hoy, comparación con 1983 y 2016, defensa, bombas y lluvia, barrios, avenidas y accesos, causas, proyección día por día y qué hacer. Suma otros lugares (Clorinda, Herradura, Banco Payaguá y más) y la imagen satelital de inundación de la NASA.

**Se actualiza solo:** altura y pronóstico del INA, lluvia (Open-Meteo) e imagen VIIRS de la NASA.

**Simulador «¿Hasta dónde llega el agua?»:** sube o baja el río entre 6 y 13 metros, con o sin la defensa. El agua avanza desde el río solo hacia celdas vecinas más bajas (`sim` en `fuente/ciudad.js`). Es una cuenta simple: no incluye lluvia, olas ni filtraciones, y no es un pronóstico.

**De dónde viene el agua:** el Paraguay desde Cáceres hasta Pilar, con datos de la Dirección de Meteorología e Hidrología de Paraguay (campo `cuenca`).

**Lluvia:** lo caído y lo esperado en tres días (Open-Meteo), comparado con los 55 a 60 mm en dos a cuatro horas que informó la Municipalidad de Formosa en [El Monterizo](https://elmonterizo.com/formosa-se-blinda-ante-el-nino-los-7-kilometros-que-ya-limpiaron-y-el-limite-que-admiten).

**Reconocimiento:** la idea del simulador, del recorrido del río y de la lluvia en tres días viene de [Crecida Formosa](https://crecida-formosa.vercel.app/), de Diego Nicolás Olmedo, Redimu Estudio. El código y los textos de Kururú son propios.

**Barrios y localidades:** están en `inundacion.json`. Un asistente revisa las fuentes dos veces por día y carga solo lo que tiene fecha y fuente. Las reglas están en `ACTUALIZAR.md` y el control en `fuente/valida.py`.

**Altura del terreno por barrio:** sale de los mapas «Aptitud del terreno» y «Cotas del terreno» de GEFOR, Asociación de Geógrafos de Formosa (24 de diciembre de 2026), que usan el modelo digital de la ciudad y puntos de nivelación del IGN. `fuente/cotas.py` lee las franjas de color de la imagen y arma el relieve y la tabla `fuente/cotas.json`. Los mapas originales son de GEFOR y no se incluyen en el repositorio.

La maqueta (`fuente/ciudad.js`) es orientativa: el terraplén y las bombas siguen de forma aproximada el Plano 5 de la Ordenanza Municipal 6959, y el relieve fuera de los barrios es aproximado. No sirve para saber si una casa se va a inundar.

**Fotos satelitales de la maqueta:**

- Base: Sentinel-2 cloudless 2024, de EOX IT Services (https://s2maps.eu), con datos modificados de Copernicus Sentinel. Licencia CC BY-NC-SA 4.0, sin uso comercial.
- 13, 18 y 23 de diciembre de 2026: NASA HLS, con datos de Copernicus Sentinel-2, por NASA GIBS.
- Barrios: © colaboradores de OpenStreetMap, licencia ODbL.

El relieve de afuera de la defensa se ajustó al agua visible el 23/12/2026, con el río a 9,54 m. Al oeste, donde esa foto no llega, es aproximado.

## Cuándo baja el agua

Si le preguntan cuándo baja el Paraná o cuándo va a poder correr el Paraguay, Kururú arma la respuesta en el momento con la medición y el pronóstico del INA para los dos ríos. Si el dato tiene más de diez minutos, lo vuelve a pedir antes de contestar. Con la app abierta, se actualiza sola cada quince minutos. La perspectiva a varias semanas está en `parana`, dentro de `inundacion.json`. Nunca da una fecha segura: depende de las lluvias.

## Imagen de cine

`fuente/cine3d.js` suma relieve, rugosidad y humedad procedurales, sombras suaves, oclusión ambiental, luz que atraviesa la piel y las hojas, reflejo en el agua, cáusticas, borde Fresnel, niebla y nubes volumétricas, resplandor, desenfoque de movimiento, cielo con dispersión atmosférica y tonos ACES.

- El cielo sigue la hora real del sol en Formosa. Las nubes, la niebla y la lluvia salen de los datos del tiempo.
- La app mide los cuadros por segundo y elige sola entre cuatro niveles: 3 cine, 2 cine liviano, 1 simple y 0 básico. El botón de la claqueta permite fijar uno.
- La maqueta de Inundación queda sin corrección de color ni niebla, para que los colores de los datos se lean igual.
