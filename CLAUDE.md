# Kururú

- Informe de inundación y noticias: seguir `ACTUALIZAR.md`.
- **Todo cambio de esta app pasa también a Kururú humano digital** (pedido de Ariel, 2/1/2027), repo `ArielCoceres77/kururu-humano-digital`:
  - Cambios en `inundacion.json`: no hay que hacer nada, el vivo lo lee de acá cada 5 minutos.
  - Cambios en los archivos del núcleo (`data.js`, `brain.js`, `frog.js`, `world.js`, `lugares.js`, `notis.js` y los que importan): los trae solo el flujo «Traer los cambios de Kururú» de ese repo. Si se trabaja con los dos repos, conviene correr ahí `fuente/sincronizar.py` y `fuente/build.py`, y publicar en el momento.
  - Funciones nuevas de la interfaz (`app.js`, `inu.js`, `barr.js`, `cinta.js`, `tpl.html`): no pasan solas, hay que adaptarlas a mano al vivo y al control.
  - **Un campo nuevo en `inundacion.json`** (un tipo de dato que antes no existía) llega al vivo, pero Kururú no sabe contarlo solo: en el mismo trabajo hay que sumarlo a `fuente/cerebro.js` del vivo, como tema y como respuesta, y al control.
- El trabajo no está terminado hasta que el cambio está en los dos repos.
