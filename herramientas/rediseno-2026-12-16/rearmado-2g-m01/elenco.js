// Yrupe para 2.º M01: el mismo dibujo de la garza del piloto (integracion-2/vecinos.js), al doble de tamaño.
// En este juego Yrupe mide hasta 270 px de alto y la copia de 121 × 215 del piloto se veía blanda.
//   node herramientas/rediseno-2026-12-16/rearmado-2g-m01/elenco.js
const { exportar } = require('../integracion-2/taller')
const { ave } = require('../integracion-2/vecinos')
exportar([['modulos/recursos-2g-m01/img/yrupe', 110, 196, ave(false), 2.2, 86]])
