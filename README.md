# Kururú

El sapo que sabe del tiempo y los ríos de Formosa. Aplicación 3D con voz, en un solo archivo: `index.html`.

**Abrir:** https://arielcoceres77.github.io/kururu/

Versión de prueba. No es un servicio de emergencia: las alertas las emite el Servicio Meteorológico Nacional y las evacuaciones las decide Defensa Civil (103).

## De dónde salen los datos

| Dato | Fuente | Tipo |
|---|---|---|
| Altura del río Paraguay | INA y Prefectura Naval | Medición oficial |
| Caudal del Bermejo y el Pilcomayo | GloFAS, vía Open-Meteo | Estimación de un modelo |
| Tiempo actual y pronóstico | Open-Meteo | Modelos mundiales |
| Comparación de lluvia | ECMWF, GFS, ICON, GEM, Météo-France, Met Office | Modelos mundiales |
| Departamentos | mgaitan/departamentos_argentina | Mapa |

Las localidades tienen coordenadas aproximadas.

## Cambiar la app

El código está en `fuente/`. Los enlaces de "Voces de Formosa" están en la lista `VOCES` de `app.js`.

```
cd fuente
npm install
python3 build.py
```

Eso vuelve a crear `index.html`.
