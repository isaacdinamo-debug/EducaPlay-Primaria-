// Yvy y la garza para 2.º M03: los mismos dibujos de los vecinos del piloto (integracion-2/vecinos.js), al doble de tamaño.
// En este juego Yvy acompaña a Kapi en todas las escenas y la copia de 141 × 215 del piloto se veía blanda.
//   node herramientas/rediseno-2026-12-16/rearmado-2g-m03/elenco.js
const { exportar } = require('../integracion-2/taller')
const { ave, tortuga } = require('../integracion-2/vecinos')
exportar([['modulos/recursos-2g-m03/img/yvy', 128, 196, tortuga, 2, 86], ['modulos/recursos-2g-m03/img/garza', 110, 196, ave(false), 2, 86]])
