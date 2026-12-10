// 2G-M01 «¡Cuidado con el tronco que respira!»: partida completa con aciertos y errores (ver jugar.js)
module.exports.pasos = [
  ['portada → COMENZAR', async () => { await T.pantalla('portada'); await T.tocar('COMENZAR'); }],
  ['P1-01 → ESCUCHAR', async () => { await T.pantalla('P1-01'); await T.tocar('ESCUCHAR'); }],
  ['P1-02 · los cuatro momentos para tocar', async () => {
    await T.pantalla('P1-02');
    for (let i = 0; i < 4; i++) { const c = await T.hasta(() => document.querySelector('#escena .captura'), 60000, 'momento ' + (i + 1)); await T.z(300); c.click(); await T.z(500); } }],
  ['P1-03', async () => { await T.seguir('P1-03'); }],
  ['P2-01', async () => { await T.seguir('P2-01'); }],
  ['P2-02 · LISTO incompleto, una tarjeta que no pasó, dos al revés y en orden', async () => {
    await T.pantalla('P2-02'); await T.quieto(400);
    const carta = id => document.querySelector(`.carta[data-id="${id}"]`), lugar = i => [...document.querySelectorAll('.casillero')].find(c => c.textContent.trim() === String(i + 1));
    const poner = async (id, i) => { carta(id).click(); await T.z(120); lugar(i).click(); await T.z(250); };
    const listo = async () => { await T.tocar('LISTO'); await T.quieto(400); };
    await listo();                                                  // faltan lugares
    await poner('d1', 0); for (let i = 1; i < 9; i++) await poner('c' + i, i);
    await listo(); await T.tocar('REINTENTAR');                      // ¿me subí a un árbol?
    await poner('c0', 0);
    carta('c2').click(); await T.z(120); carta('c1').click(); await T.z(250);   // dos tarjetas al revés
    await listo(); await T.tocar('REINTENTAR');
    carta('c1').click(); await T.z(120); carta('c2').click(); await T.z(250);
    await listo(); await T.tocar('CONTINUAR'); }],
  ['P3-01', async () => { await T.seguir('P3-01'); }],
  ['P3-02 · escuchar, Mbyja y Tatarendy (no) e Yrupe', async () => {
    await T.pantalla('P3-02'); await T.quieto(300);
    const oye = n => document.querySelector(`.oye[aria-label="Escuchar a ${n}"]`), elegir = i => [...document.querySelectorAll('#escena .accion')].filter(b => b.dataset.boton === 'ELEGIR')[i];
    oye('MBYJA').click(); await T.quieto(); document.querySelector('.parl').click(); await T.quieto();   // el parlante también hace escuchar
    oye('TATARENDY').click(); await T.quieto();
    await T.hasta(() => !elegir(0).disabled); elegir(0).click(); await T.quieto(500);
    await T.hasta(() => !elegir(1).disabled); elegir(1).click(); await T.quieto(500);
    oye('YRUPE').click(); await T.quieto();
    await T.hasta(() => !elegir(2).disabled); elegir(2).click(); await T.tocar('CONTINUAR'); }],
  ['P4-01', async () => { await T.seguir('P4-01'); }],
  ['P4-02 · LISTO incompleto, el mensaje en «algo pasó», Mbyja en «algo pasó» y bien', async () => {
    await T.pantalla('P4-02'); await T.quieto(400);
    const carta = id => document.querySelector(`.carta[data-id="${id}"]`), col = k => document.querySelector(`.columna.c${k}`);
    const poner = async (id, k) => { carta(id).click(); await T.z(120); col(k).click(); await T.z(250); };
    const listo = async () => { await T.tocar('LISTO'); await T.quieto(400); };
    await listo();
    for (const e of ESCENAS) await poner(e.id, e.id === 'c8' ? 0 : e.parte);
    await listo(); await T.tocar('REINTENTAR');
    await poner('c8', 2); await poner('c3', 0);
    await listo(); await T.tocar('REINTENTAR');
    await poner('c3', 1);
    await T.tocar('LISTO'); await T.pantalla('P4-03'); }],
  ['P4-03', async () => { await T.seguir('P4-03'); }],
  ['P5-01 → Tatarendy', async () => {
    await T.pantalla('P5-01'); const t = await T.hasta(() => document.querySelector('.tarjeton[aria-label="Tatarendy"]')); await T.quieto(300); t.click(); }],
  ['P5-02 · sin frase, frase en otra parte, CONTAR incompleto, final que no arregla y bien', async () => {
    await T.pantalla('P5-02'); await T.quieto(300);
    const op = (k, i) => document.querySelector(`.opcion[data-k="${k}"][data-i="${i}"]`), caja = k => document.querySelector(`.caja5[data-k="${k}"]`);
    caja(0).click(); await T.quieto(300);                                   // primero tocá una frase
    op(0, 0).click(); await T.z(150); caja(1).click(); await T.quieto(300); // esa frase no va en esa parte
    caja(0).click(); await T.z(250);
    await T.tocar('CONTAR'); await T.quieto(300);                           // falta una parte
    op(1, 0).click(); await T.z(150); caja(1).click(); await T.z(200);
    op(2, 1).click(); await T.z(150); caja(2).click(); await T.z(200);
    await T.tocar('CONTAR'); await T.quieto(300);                           // ese final no arregla la complicación
    op(2, 0).click(); await T.z(150); caja(2).click(); await T.z(200);
    await T.tocar('CONTAR'); await T.pantalla('P5-03'); }],
  ['P5-03', async () => { await T.seguir('P5-03'); }],
  ['P5-04', async () => { await T.seguir('P5-04'); }],
  ['fin', async () => { await T.pantalla('fin'); await T.hasta(() => T.boton('REINICIAR'), 30000, 'REINICIAR'); document.querySelector('#ayuda').click(); await T.quieto(); }]
];
module.exports.esperadas = [
  'Faltan lugares por completar.', '¿Me subí a un árbol? ¡Eso nunca pasó!', 'Esa tarjeta, ¿pasó antes o después', '¡Eso! Así fue, tal cual.',
  'Mbyja contó solo una parte', '¡Qué imaginación, Tatarendy!', 'Yrupe la contó tal como pasó',
  'Faltan escenas por ubicar.', 'El mensaje en mi espalda', 'Cuando el tronco resultó ser Mbyja', 'Eso es una anécdota bien contada',
  'Primero tocá una frase de abajo.', 'esa frase no va en esa parte', '¡Epa! Falta una parte.', 'Perdió el rumbo. ¿Cómo volvió?', '¡Qué anécdota! Escuchala completa.',
  '¡Gracias por ayudarnos!'
];
