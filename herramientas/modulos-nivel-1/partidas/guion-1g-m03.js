// 1G-M03 «En el camalotal · El viaje de Itá»: partida completa con aciertos y errores (ver herramientas/probar_partida_1g_m03.js).
// Las seis paradas del viaje: peces, ranitas, patitos (con las tres explicaciones), la libreta, las mariposas y la niebla.
// En los peces se pide de menos (faltan) y después de más (sobran); en la juntada se tocan dos grupitos seguidos que juntos
// se pasan (el segundo no tiene que entrar) y un grupito que se pasa solo; se toca AYUDA y VOZ.
module.exports.pasos = [
  ['portada → JUGAR', async () => { await T.hasta(() => T.boton('JUGAR'), 60000, 'JUGAR'); await T.quieto(300); T.boton('JUGAR').click(); }],
  ['la orilla y los peces: 7 semillas (faltan), VOZ, AYUDA y dos grupitos que se pasan', async () => {
    await T.elegir(7, 240000, true);
    await T.juntar({ ayuda: true, apuro: true });
    await T.elegir(2);                                   // ¿cuántas más? faltaba 1: con 2 sobran
    await T.juntar({ apuro: true });
    await T.hasta(() => T.dijo('cinco más tres es igual a ocho'), 120000, 'la suma de los peces'); }],
  ['las ranitas: 9 flores', async () => {
    await T.elegir(9, 240000); await T.juntar({ pasarse: true });
    await T.hasta(() => T.dijo('seis más tres es igual a nueve'), 120000, 'la suma de las ranitas'); }],
  ['los patitos: 4 lentejitas (faltan) y 7 más', async () => {
    await T.elegir(4, 240000); await T.juntar();
    await T.elegir(7); await T.juntar();
    await T.hasta(() => T.dijo('cuatro más siete es igual a once'), 120000, 'la suma de los patitos'); }],
  ['¿cómo pensó cada uno? Itá (no), sólo Kapi (falta otra) y Kapi y Tatarendy', async () => {
    const carta = q => document.querySelector(`.carta[data-q="${q}"]`);
    const listo = async () => { await T.hasta(() => T.boton('LISTO'), 300000, 'LISTO'); await T.quieto(300); T.boton('LISTO').click(); await T.z(400); await T.quieto(300); };
    await T.hasta(() => T.boton('LISTO'), 300000, 'LISTO de las explicaciones'); await T.quieto(300);
    carta('ita').click(); await listo();
    carta('kapi').click(); await listo();
    carta('tata').click(); await listo();
    await T.hasta(() => T.dijo('Guardarse el número más grande'), 120000, 'el cierre de mamá pata'); }],
  ['la libreta: LISTO sin completar, un mensaje equivocado y los tres bien', async () => {
    const cuadros = [['5', '+', '3', '=', '8'], ['6', '+', '3', '=', '9'], ['7', '+', '4', '=', '11']];
    for (let i = 0; i < 3; i++) {
      await T.hasta(() => document.querySelector('.fichas .ficha') && T.boton('LISTO'), 300000, 'las fichas del cuadro ' + (i + 1)); await T.quieto(300);
      if (i === 0) {
        T.boton('LISTO').click(); await T.z(400); await T.quieto(300);           // faltan casilleros
        await T.escribir(['8', '+', '3', '=', '5']); await T.hasta(() => T.boton('LISTO'), 60000); T.boton('LISTO').click(); await T.z(400); await T.quieto(300);
      }
      await T.escribir(cuadros[i]); await T.hasta(() => T.boton('LISTO'), 60000); T.boton('LISTO').click(); await T.z(400);
      await T.hasta(() => T.dijo('¡Lo escribiste! ' + ['Cinco', 'Seis', 'Siete'][i]), 120000, 'lo escribiste ' + (i + 1));
    } }],
  ['las mariposas: la suma, 10 (no) y 9; 12 (no) y 11', async () => {
    await T.hasta(() => document.querySelector('.fichas .ficha[data-v="9"]') && T.boton('LISTO'), 300000, 'las fichas de las mariposas'); await T.quieto(300);
    await T.escribir(['3', '+', '6', '=', '9']); T.boton('LISTO').click(); await T.z(400);
    await T.elegir(10, 120000); await T.elegir(9);
    await T.elegir(12, 120000); await T.elegir(11);
    await T.hasta(() => T.dijo('¡A la misión final!'), 120000, 'a la misión final'); }],
  ['la niebla: nueve saltos, 7 (no) y 6', async () => {
    for (let n = 1; n <= 9; n++) { const c = await T.hasta(() => document.querySelector('.camN.siguiente'), 240000, 'el camalote ' + n); await T.z(200); c.click(); await T.hasta(() => !c.classList.contains('siguiente'), 20000); }
    await T.elegir(7, 120000); await T.elegir(6, 120000);
    await T.hasta(() => T.dijo('Nueve más seis es igual a quince'), 120000, 'llegamos'); }],
  ['el final: la botella y la libreta', async () => { await T.hasta(() => T.boton('VIAJAR OTRA VEZ'), 180000, 'VIAJAR OTRA VEZ'); await T.quieto(); }]
];
module.exports.esperadas = [
  '¡Con esas nos pasamos!', 'Mirá la bolsita', '¡Faltaron semillas!', '¡Sobraron semillas!', 'cinco más tres es igual a ocho',
  'seis más tres es igual a nueve', '¡Faltaron lentejitas!', 'cuatro más siete es igual a once',
  '¡Contó el siete dos veces!', 'Hay otra explicación que también le sirve', 'Faltan casilleros', 'Volvamos a mirar el cuadro',
  'Ninguna llegó y ninguna se fue', 'son los mismos números, solo cambiaron de lugar', 'con siete saltos nos pasamos',
  'Nueve más seis es igual a quince', 'Mirá todas las sumas que escribiste'
];
